// Check the snapshot before evaluating any upstream modules.
import ts from "typescript"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const dir = fileURLToPath(new URL("../upstream/", import.meta.url))
const lock = JSON.parse(readFileSync(path.join(dir, "../upstream.lock.json"), "utf8"))
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
const seen = new Set()
for (const file of files) {
  if (file.isDirectory()) continue
  assert(file.isFile(), "Unexpected linked entry " + file.name)
  const filename = path.join(file.parentPath, file.name)
  const key = path.relative(dir, filename).split(path.sep).join("/")
  const hash = createHash("sha256").update(readFileSync(filename)).digest("hex")
  assert.equal(hash, lock.hashes[key], "Unreviewed snapshot file " + key)
  seen.add(key)
}
assert.deepEqual(seen, new Set(Object.keys(lock.hashes)), "Missing snapshot files")

const raw = readFileSync(path.join(dir, "cli-manifest.json"))
assert.equal(createHash("sha256").update(raw).digest("hex"), lock.manifestHash)
const { manifest } = await import("../upstream/manifest.js")
const { loaders } = await import("../upstream/loaders.js")
const { getRegistry } = await import("../upstream/engine.js")
const api = await import("../index.ts")
for (const load of Object.values(loaders)) await load()
const registry = getRegistry()
assert.deepEqual(manifest, JSON.parse(raw))
assert.deepEqual(new Set(manifest.map((c) => c.site + "/" + c.name)), new Set(Object.keys(lock.commands)))
assert.deepEqual(
  new Set(registry.keys()),
  new Set(manifest.flatMap((c) => [c.name, ...(c.aliases ?? [])].map((name) => c.site + "/" + name))),
)
const exposed = new Set()
for (const entry of manifest) {
  const key = entry.site + "/" + entry.name
  const command = registry.get(key)
  const runner = api.getCommand(key)
  assert(runner && !exposed.has(runner), "Missing or duplicate public runner " + key)
  exposed.add(runner)
  if (entry.access === "write" || entry.args.some((a) => a.name === "execute"))
    assert.equal(runner.definition.access, "write", key)
  for (const arg of entry.args) {
    const name = arg.name.replace(/[-_]([a-z])/g, (_, letter) => letter.toUpperCase())
    assert(
      runner.definition.args.some((a) => a.name === name),
      "Missing " + key + " argument " + arg.name,
    )
  }
  assert.equal(api[runner.definition.site][runner.definition.name], runner, key)
  for (const alias of entry.aliases ?? []) {
    assert.equal(registry.get(entry.site + "/" + alias), command)
    assert.equal(api.getCommand(entry.site + "/" + alias), runner)
  }
  assert(command?.func || command?.pipeline, "Missing command " + key)
  for (const prop of ["access", "browser", "domain", "siteSession"]) {
    assert.equal(command[prop], entry[prop], key + " " + prop)
  }
  assert.deepEqual(
    command.args.map((a) => a.name),
    entry.args.map((a) => a.name),
    key,
  )
  assert.deepEqual(lock.commands[key].slice(0, 3), [entry.access, entry.browser, entry.domain ?? null])
}
// Surface new browser primitives at sync time, including optional calls.
const { OperonPage } = await import("../runtime/driver.ts")
const methods = new Set()
for (const file of seen) {
  if (!file.startsWith("clis/") || !file.endsWith(".js")) continue
  const ast = ts.createSourceFile(file, readFileSync(path.join(dir, file), "utf8"), ts.ScriptTarget.Latest)
  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.expression.getText(ast) === "page"
    )
      methods.add(node.expression.name.text)
    ts.forEachChild(node, visit)
  }
  visit(ast)
}
for (const method of methods)
  assert.equal(typeof OperonPage.prototype[method], "function", "Unsupported page." + method)
console.log(methods.size, "page methods checked")
const commands = api.list()
const guides = new Map()
for (const c of commands) {
  if (!guides.has(c.site)) guides.set(c.site, api.guide(c.site))
  assert.equal(api[c.site][c.name], api.getCommand(c.id), c.id)
  assert(guides.get(c.site).includes(c.id), c.id)
}
console.log(
  lock.revision,
  guides.size,
  "sites,",
  registry.size - manifest.length,
  "aliases,",
  manifest.length,
  "upstream commands,",
  commands.length,
  "total,",
  commands.filter((c) => c.access === "write").length,
  "writes",
)
