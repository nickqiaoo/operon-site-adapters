import type { CommandDefinition, CommandInfo, InvokeOptions } from "./types.ts"

export type CommandRunner<Result = unknown> = ((options?: InvokeOptions) => Promise<Result>) & {
  definition: CommandDefinition<Result>
}

const commands = new Map<string, CommandRunner>()
const aliases = new Map<string, string>()
const guides = new Map<string, string>()

export function registerGuide(site: string, text: string): void {
  guides.set(site, text)
}

/** Task selection, input formats and pitfalls for a site. */
export function guide(site: string): string {
  const text = guides.get(site)
  const entries = list().filter((c) => c.site === site && !text?.includes(c.id + "("))
  if (entries.length === 0 && text) return text
  if (entries.length) {
    return [
      text ?? "# " + site,
      "",
      "## Available functions",
      ...entries.map(
        (c) =>
          "- " +
          c.id +
          "(" +
          c.args
            .filter((a) => a.required)
            .map((a) => a.name)
            .join(", ") +
          ") — " +
          (c.access === "write" ? "confirmation required" : c.browser ? "selected browser" : "no browser"),
      ),
      "",
      "Use siteAdapters.help(id) for exact arguments. Pass browser for browser commands.",
      "Writes default to preview. execute: true requests confirmation for this invocation only.",
      "Do not repeat a write if the outcome is uncertain.",
    ].join("\n")
  }
  const sites = [...new Set(list().map((c) => c.site))].sort().join(", ")
  throw new Error(`No guide for "${site}". Sites with guides: ${sites}`)
}

export function commandId(site: string, name: string): string {
  return `${site}.${name}`
}

export function registerCommand<Result>(
  runner: CommandRunner<Result>,
  keys: string[] = [],
): CommandRunner<Result> {
  const id = commandId(runner.definition.site, runner.definition.name)
  if (commands.has(id)) throw new Error("Duplicate command " + id)
  for (const key of keys) {
    if (aliases.has(key)) throw new Error("Duplicate command alias " + key)
    aliases.set(key, id)
  }
  commands.set(id, runner)
  return runner
}

export function getCommand(id: string): CommandRunner | undefined {
  return commands.get(aliases.get(id) ?? id)
}

export function list(): CommandInfo[] {
  return [...commands.values()]
    .map((runner) => toInfo(runner.definition))
    .sort((a, b) => a.id.localeCompare(b.id))
}

export function search(query: string): CommandInfo[] {
  const q = query.trim().toLowerCase()
  if (!q) return list()
  return list().filter((info) => {
    const hay = `${info.id} ${info.description} ${info.domain ?? ""} ${info.keywords.join(" ")}`.toLowerCase()
    return hay.includes(q) || info.site.includes(q) || info.name.includes(q)
  })
}

export function help(id: string): string {
  const runner = getCommand(id)
  if (!runner) {
    const suggestions = search(id)
      .slice(0, 8)
      .map((c) => c.id)
    const hint = suggestions.length > 0 ? ` Did you mean: ${suggestions.join(", ")}?` : ""
    throw new Error(`Unknown command "${id}".${hint} Use siteAdapters.list() or search(query).`)
  }
  const d = runner.definition
  const lines = [
    `# ${commandId(d.site, d.name)}`,
    "",
    d.description,
    "",
    `- access: ${d.access ?? "read"}`,
    `- needs browser: ${d.browser ? "yes" : "no"}`,
  ]
  if (d.domain) lines.push(`- domain: ${d.domain}`)
  lines.push("", "## Args")
  if (!d.args?.length) {
    lines.push("- (none besides browser when required)")
  } else {
    for (const arg of d.args) {
      const bits = [
        arg.type ?? "string",
        arg.required ? "required" : "optional",
        arg.default !== undefined ? `default=${JSON.stringify(arg.default)}` : null,
        arg.choices?.length ? "choices=" + arg.choices.join("|") : null,
        arg.help ?? null,
      ].filter(Boolean)
      lines.push(`- \`${arg.name}\`: ${bits.join(" · ")}`)
    }
  }
  lines.push(
    "",
    "## Call",
    "```js",
    d.browser === false
      ? `await siteAdapters.${d.site}.${d.name}({ /* args */ })`
      : `await siteAdapters.${d.site}.${d.name}({ browser /*, other arguments */ })`,
    // also show run form
    `// or: await siteAdapters.run("${commandId(d.site, d.name)}", { browser /*, other arguments */ })`,
    "```",
    "",
    `Site guide: siteAdapters.guide("${d.site}")`,
  )
  return lines.join("\n")
}

export async function run(id: string, options: InvokeOptions = {}): Promise<unknown> {
  const runner = getCommand(id)
  if (!runner) {
    throw new Error(`Unknown command "${id}". Use siteAdapters.list() or search(query).`)
  }
  return runner(options)
}

function toInfo(d: CommandDefinition): CommandInfo {
  const browser = d.browser
  return {
    id: commandId(d.site, d.name),
    site: d.site,
    name: d.name,
    description: d.description,
    access: d.access ?? "read",
    domain: d.domain,
    browser,
    args: d.args ?? [],
    keywords: d.keywords ?? [],
  }
}

/** Test helper */
export function _resetRegistryForTests(): void {
  commands.clear()
  aliases.clear()
}
