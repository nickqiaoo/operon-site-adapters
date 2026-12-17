import { execFileSync } from "node:child_process"
import { createHash, sign } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import path from "node:path"

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim()
if (git("status", "--porcelain")) throw Error("Commit the reviewed source before signing")
const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex")
const { version } = JSON.parse(readFileSync("package.json", "utf8"))
const manifest = {
  protocol: 1,
  version,
  revision: git("rev-parse", "HEAD"),
  module: sha("dist/site-adapters.mjs"),
  skill: sha("dist/SKILL.md"),
}
const key =
  process.env.OPERON_ADAPTER_SIGNING_KEY ||
  path.join(homedir(), ".config/operon-site-adapters/signing-key.pem")
const signature = sign(null, Buffer.from(JSON.stringify(manifest)), readFileSync(key)).toString("base64")
writeFileSync("dist/manifest.json", JSON.stringify({ manifest, signature }, null, 2) + "\n")
