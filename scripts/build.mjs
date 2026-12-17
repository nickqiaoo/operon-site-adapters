import { build } from "esbuild"
import { copyFileSync, mkdirSync, readFileSync } from "node:fs"
import { isBuiltin } from "node:module"
import assert from "node:assert/strict"

// A single module lets Operon verify the entire dependency tree before import.
// esbuild keeps the site registration functions lazy inside this file.
const notices = [
  "LICENSE",
  "upstream/LICENSE",
  ...["acorn", "turndown", "turndown-plugin-gfm", "@mixmark-io/domino"].map(
    (name) => "node_modules/" + name + "/LICENSE",
  ),
]
const licenses = notices.map((name) => name + "\n" + readFileSync(name, "utf8")).join("\n\n")
mkdirSync("dist", { recursive: true })
const result = await build({
  entryPoints: ["index.ts"],
  outfile: "dist/site-adapters.mjs",
  platform: "node",
  target: "node20",
  format: "esm",
  bundle: true,
  metafile: true,
  legalComments: "inline",
  banner: {
    js:
      "// Source: https://github.com/nickqiaoo/operon-site-adapters\n/*\n" +
      licenses.replaceAll("*/", "* /") +
      "\n*/",
  },
})
for (const entry of Object.values(result.metafile.outputs)) {
  for (const imp of entry.imports) assert(isBuiltin(imp.path), "External import " + imp.path)
}
copyFileSync("skill/site-adapters/SKILL.md", "dist/SKILL.md")
const api = await import("../dist/site-adapters.mjs")
assert.equal(api.list().length, (await import("../index.ts")).list().length)
assert.equal((await api.xiaohongshu.comment({ note: "sample", text: "test" })).status, "preview")
