// Only a developer/CI checkout reads Git. The app runs the reviewed snapshot offline.
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import ts from "typescript"

const root = fileURLToPath(new URL("../", import.meta.url))
const repo = "https://github.com/jackwener/OpenCLI.git"
const aliases = {
  12306: "rail12306",
  "1point3acres": "onePointThreeAcres",
  "51job": "job51",
  1688: "alibaba1688",
  "36kr": "kr36",
  "google-scholar": "googleScholar",
  "wechat-channels": "wechatChannels",
}
const destination = path.join(root, "upstream")
const tmp = mkdtempSync(path.join(root, ".sync-"))
const stage = path.join(tmp, "upstream")
const read = (file) => readFileSync(file, "utf8")
const json = (data) => JSON.stringify(data, null, 2) + "\n"
const sha = (data) => createHash("sha256").update(data).digest("hex")
const git = (dir, ...args) =>
  execFileSync("git", args, { cwd: dir, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })
const lock = path.join(root, "upstream.lock.json")
const old = existsSync(lock) ? JSON.parse(read(lock)) : { commands: {} }
const args = process.argv.slice(2)
const arg = (key) => (args.includes(key) ? args[args.indexOf(key) + 1] : undefined)
function write(file, text) {
  const output = path.resolve(stage, file)
  if (!output.startsWith(stage + path.sep)) throw Error("Invalid snapshot path")
  mkdirSync(path.dirname(output), { recursive: true })
  writeFileSync(output, text)
}
function snapshot() {
  const ref = arg("--ref") || (args.includes("--locked") ? old.revision : "HEAD")
  if (!/^[\w./-]+$/.test(ref) || ref.startsWith("-")) throw Error("Invalid ref")
  const checkout = arg("--source") || path.join(tmp, "checkout")
  if (!arg("--source")) {
    git(tmp, "init", "-q", checkout)
    git(checkout, "fetch", "--quiet", "--depth=1", repo, ref)
  }
  const revision = git(checkout, "rev-parse", (arg("--source") ? ref : "FETCH_HEAD") + "^{commit}").trim()
  const source = path.join(tmp, "source")
  mkdirSync(source)
  // Always read the requested Git tree, ignoring local edits and untracked files.
  const archive = execFileSync(
    "git",
    ["archive", revision, "clis", "src", "cli-manifest.json", "LICENSE", "package.json"],
    { cwd: checkout, maxBuffer: 128 * 1024 * 1024 },
  )
  execFileSync("tar", ["-xf", "-", "-C", source], { input: archive })
  return { revision, source }
}
async function generate() {
  const { revision, source } = snapshot()
  const src = (file) => read(path.join(source, file))
  const rawManifest = src("cli-manifest.json")
  const manifest = JSON.parse(rawManifest)
  // Preserve the entire Git blob as a separate, independently checkable inventory.
  write("cli-manifest.json", rawManifest)
  const manifestHash = sha(rawManifest)
  const commands = {},
    modules = new Set(),
    deps = new Set()
  function copy(file) {
    if (!file.startsWith("clis/") || !file.endsWith(".js")) throw Error("Unsupported dependency " + file)
    if (modules.has(file)) return
    modules.add(file)
    const code = src(file)
    const imports = ts.preProcessFile(code, true, true).importedFiles
    for (const { fileName } of imports) {
      if (fileName.startsWith(".")) copy(path.posix.join(path.posix.dirname(file), fileName))
    }
    write(file, code)
  }
  for (const c of manifest) {
    if (!["read", "write"].includes(c.access) || c.type !== "js") throw Error("Review " + c.name)
    if (Object.hasOwn(commands, c.site + "/" + c.name)) throw Error("Duplicate " + c.site + "/" + c.name)
    commands[c.site + "/" + c.name] = [
      c.access,
      c.browser,
      c.domain,
      sha(JSON.stringify(c) + src("clis/" + c.modulePath)),
    ]
    copy("clis/" + c.modulePath)
  }
  write("LICENSE", src("LICENSE"))
  for (const file of modules) {
    const license = file.replace(/\.js$/, ".LICENSE")
    if (existsSync(path.join(source, license))) write(license, src(license))
  }
  // Patches must apply cleanly. No automatic conflict resolution for permission-sensitive code.
  for (const patch of readdirSync(path.join(root, "patches")).sort()) {
    git(stage, "apply", "--no-index", "--whitespace=nowarn", path.join(root, "patches", patch))
  }
  for (const file of modules) {
    const imports = ts.preProcessFile(read(path.join(stage, file)), true, true).importedFiles
    for (const { fileName } of imports) if (!fileName.startsWith(".")) deps.add(fileName)
  }
  const paths = {
    registry: "registry",
    errors: "errors",
    logger: "logger",
    "browser/utils": "browser/utils",
    utils: "utils",
    download: "download/index",
    "download/progress": "download/progress",
    "download/media-download": "download/media-download",
  }
  const entries = Object.values(paths).map((p) => 'export * from "./src/' + p + '.ts"')
  const execution = src("src/execution.ts")
  const functions = ts
    .createSourceFile("execution.ts", execution, ts.ScriptTarget.Latest, true)
    .statements.filter(
      (x) =>
        ts.isFunctionDeclaration(x) &&
        ["coerceAndValidateArgs", "prepareCommandArgs", "runCommand", "runCommandFunc"].includes(x.name.text),
    )
  if (functions.length !== 4) throw Error("Review execution contract")
  entries.push(
    'import { ArgumentError, CommandExecutionError } from "./src/errors.ts"',
    'import { fullName } from "./src/registry.ts"',
    'import { executePipeline } from "./src/pipeline/executor.ts"',
    'export { CDPBasePage } from "./src/browser/base-page.ts"',
    ...functions.map((f) => f.getText()),
    "export { runCommand }",
  )
  const bundle = await build({
    absWorkingDir: source,
    stdin: { contents: entries.join("\n"), resolveDir: source, loader: "ts" },
    write: false,
    bundle: true,
    platform: "node",
    target: "node20",
    format: "esm",
    packages: "external",
    metafile: true,
    plugins: [
      {
        name: "operon-fetch",
        setup(ctx) {
          // Use the host fetch implementation. Never resolve an unpinned package from the cache directory.
          ctx.onLoad({ filter: /node-network\.ts$/ }, () => ({
            contents: "export const fetchWithNodeNetwork = (...args) => fetch(...args)",
            loader: "ts",
          }))
        },
      },
    ],
  })
  for (const { path: dep } of Object.values(bundle.metafile.outputs)[0].imports) deps.add(dep)
  write(
    "engine.js",
    "// Generated from OpenCLI " +
      revision +
      " (Apache-2.0).\n" +
      bundle.outputFiles[0].text.split(source).join("upstream"),
  )
  const mapping = Object.fromEntries(Object.keys(paths).map((k) => ["./" + k, "./engine.js"]))
  // Preserve the redirect and CDN restrictions of the 1688 adapter.
  mapping["./download/media-download"] = "./media.js"
  write(
    "media.js",
    'import { downloadMedia as upstream } from "./engine.js"\nimport { downloadMedia as restricted } from "../runtime/download.ts"\nexport const downloadMedia = (items, options) => (options?.allowedHosts ? restricted : upstream)(items, options)\n',
  )
  for (const k of ["article"]) {
    mapping["./download/" + k + "-download"] = "./" + k + ".js"
    write(k + ".js", 'export { downloadArticle } from "../runtime/article-download.ts"\n')
  }
  for (const dep of deps) {
    if (
      !dep.startsWith("node:") &&
      !["fs", "os", "path", "http", "child_process"].includes(dep) &&
      !["acorn", "turndown"].includes(dep) &&
      !mapping[dep.replace("@jackwener/opencli/", "./")]
    )
      throw Error("Review new dependency: " + dep)
  }
  write("package.json", json({ name: "@jackwener/opencli", private: true, type: "module", exports: mapping }))
  const loader = [],
    namespaces = []
  for (const site of [...new Set(manifest.map((c) => c.site))]) {
    const rows = manifest.filter((c) => c.site === site)
    const name = aliases[site] || site.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
    if (!/^[a-z][A-Za-z0-9]*$/.test(name)) throw Error("Invalid site name " + name)
    const imports = [...new Set(rows.map((c) => 'import "./clis/' + c.modulePath + '"'))]
    namespaces.push(
      "export const " + name + " = createSite(" + JSON.stringify(site) + ", " + JSON.stringify(name) + ")",
    )
    write(name + ".js", imports.join("\n") + "\n")
    loader.push('  "' + site + '": () => import("./' + name + '.js"),')
  }
  write("loaders.js", "export const loaders = {\n" + loader.join("\n") + "\n}\n")
  write("catalog.ts", 'import { createSite } from "../runtime/catalog.ts"\n' + namespaces.join("\n") + "\n")
  write("manifest.js", "export const manifest = " + json(manifest) + "\n")
  write("manifest.d.ts", 'export const manifest: import("../runtime/catalog.ts").Entry[]\n')
  write("loaders.d.ts", "export const loaders: Record<string, () => Promise<unknown>>\n")
  write("engine.d.ts", read(path.join(root, "scripts/engine.d.ts")))
  const hashes = Object.fromEntries(
    readdirSync(stage, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => path.relative(stage, path.join(f.parentPath, f.name)).split(path.sep).join("/"))
      .sort()
      .map((f) => [f, sha(readFileSync(path.join(stage, f)))]),
  )
  const next = {
    repo,
    revision,
    manifestHash,
    version: JSON.parse(src("package.json")).version,
    dependencies: [...deps].sort(),
    commands,
    hashes,
  }
  for (const [key, value] of Object.entries(commands)) {
    if (JSON.stringify(old.commands[key]) !== JSON.stringify(value))
      console.log(old.commands[key] ? "Changed" : "Added", value[0], key)
  }
  for (const key in old.commands) if (!commands[key]) console.log("Removed", key)
  console.log(revision, manifest.length, "commands", modules.size, "modules")
  const skillFile = path.join(root, "skill/site-adapters/SKILL.md")
  const skill = read(skillFile)
  const index = namespaces.map((line) => line.split(" ")[2]).join(", ")
  const nextSkill = skill.replace(
    /<!-- generated-sites -->[\s\S]*?<!-- \/generated-sites -->/,
    "<!-- generated-sites -->\n" + index + "\n<!-- /generated-sites -->",
  )
  if (args.includes("--check")) {
    if (skill !== nextSkill) throw Error("Skill index differs")
    if (json(next) !== json(old)) throw Error("Snapshot differs")
    return
  }
  if (existsSync(destination)) {
    for (const file of readdirSync(destination, { recursive: true, withFileTypes: true }).filter((f) =>
      f.isFile(),
    )) {
      const key = path.relative(destination, path.join(file.parentPath, file.name)).split(path.sep).join("/")
      if (old.hashes?.[key] !== sha(readFileSync(path.join(destination, key))))
        throw Error("Local upstream edit: " + key)
    }
    renameSync(destination, path.join(tmp, "previous"))
  }
  try {
    renameSync(stage, destination)
    writeFileSync(lock, json(next))
    writeFileSync(skillFile, nextSkill)
  } catch (err) {
    if (existsSync(destination)) renameSync(destination, stage)
    if (existsSync(path.join(tmp, "previous"))) renameSync(path.join(tmp, "previous"), destination)
    throw err
  }
}
try {
  await generate()
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
