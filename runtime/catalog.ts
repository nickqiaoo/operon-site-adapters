import { readFile, stat } from "node:fs/promises"
import { getRegistry, prepareCommandArgs, runCommand } from "../upstream/engine.js"
import { manifest } from "../upstream/manifest.js"
import { loaders } from "../upstream/loaders.js"
import { ArgumentError, CommandExecutionError, SiteAdapterError, errorMessage } from "../errors.ts"
import { registerCommand, type CommandRunner } from "../registry.ts"
import type { ArgDef, InvokeOptions } from "../types.ts"
import { siteAdapterBridge } from "./bridge.ts"
import { resolveOutputDir } from "./download.ts"
import { executionSignal, withSession } from "./driver.ts"
import { isRecord } from "./values.ts"

export interface Entry {
  site: string
  name: string
  domain: string
  description: string
  browser: boolean
  access: "read" | "write"
  siteSession?: string
  args: Array<Omit<ArgDef, "type"> & { type?: string }>
}

const terms: Record<string, string> = {
  douyin: "抖音",
  weibo: "微博",
  weixin: "微信公众号",
  wechatChannels: "微信视频号",
  taobao: "淘宝",
  jd: "京东",
  xianyu: "闲鱼",
  alibaba1688: "1688 阿里巴巴",
  pinduoduo: "拼多多",
  google: "谷歌",
  googleScholar: "谷歌学术",
  bloomberg: "彭博",
  reuters: "路透社",
  kr36: "36氪",
  xiaohongshu: "小红书 rednote xhs",
  twitter: "X 推特",
  ohpm: "鸿蒙",
}
function camel(key: string) {
  return key.replace(/[-_]([a-z])/g, (_, c: string) => c.toUpperCase())
}
function method(name: string) {
  return name === "package" ? "packageInfo" : camel(name)
}

const sortAliases: Record<string, string> = {
  general: "comprehensive",
  mostLiked: "most-liked",
  mostCommented: "most-commented",
  mostCollected: "most-collected",
}
function parameters(entry: Entry, options: InvokeOptions) {
  const args: Record<string, unknown> = {}
  for (const { name } of entry.args) {
    if (name === "execute") continue
    const value = options[camel(name)] ?? options[name]
    if (value == null) continue
    if (!["string", "number", "boolean"].includes(typeof value))
      throw new ArgumentError("Invalid argument " + name)
    args[name] = value
  }
  if (entry.site === "xiaohongshu" && entry.name === "search") {
    const sort = String(args.sort)
    if (Object.hasOwn(sortAliases, sort)) args.sort = sortAliases[sort]
    if (args["publish-time"] === "any") args["publish-time"] = "anytime"
    if (args["publish-time"] === "halfYear") args["publish-time"] = "half-year"
  }
  if (entry.name === "download") args.output = resolveOutputDir(args.output, entry.site)
  return args
}

async function invoke(entry: Entry, id: string, options: InvokeOptions) {
  executionSignal()?.throwIfAborted()
  const { browser, execute } = options
  const input = parameters(entry, options)
  await loaders[entry.site]!()
  const command = getRegistry().get(entry.site + "/" + entry.name)
  if (
    !command ||
    command.access !== entry.access ||
    command.browser !== entry.browser ||
    command.domain !== entry.domain
  ) {
    throw new CommandExecutionError("Bundled adapter does not match its manifest: " + id)
  }
  const args = prepareCommandArgs(command, input)
  if (entry.access === "write" && execute !== true) {
    return { status: "preview", command: id, domain: entry.domain, args }
  }
  if (!entry.browser && entry.access === "read") return runCommand(command, null, args, false)
  if (!browser) throw new ArgumentError(id + " requires the in-app browser or Chrome")
  const bridge = siteAdapterBridge()
  if (!bridge?.bind)
    throw new SiteAdapterError("BROWSER_REQUIRED", "Connect the Operon browser runtime first.")
  const binding = bridge.bind(browser)
  return withSession(
    entry,
    browser,
    bridge,
    binding,
    async (page) => {
      if (typeof command.navigateBefore === "string") await page.goto(command.navigateBefore)
      const result = await runCommand(command, page, args, false)
      if (id === "xiaohongshu.search" && Array.isArray(result)) {
        return result.map(({ author_url, published_at, ...row }) => ({
          ...row,
          authorUrl: author_url,
          publishedAt: published_at,
        }))
      }
      return result
    },
    args.manual === true,
    async () => {
      if (entry.access === "write") {
        if (id === "twitter.postThread" && typeof args.file === "string") {
          if (args.text != null) throw new ArgumentError("Choose text or file")
          // Confirm the exact bytes to send, even if the file changes while waiting.
          if (!(await stat(args.file)).isFile()) throw new ArgumentError("Expected a regular text file")
          args.text = new TextDecoder("utf-8", { fatal: true }).decode(await readFile(args.file))
          delete args.file
        }
        executionSignal()?.throwIfAborted()
        await bridge.confirmWrite(id, { browser: binding.type, domain: entry.domain, ...args })
        executionSignal()?.throwIfAborted()
        if (entry.name === "login" || args.manual === true) await binding.show?.()
        args.execute = true
      }
      if (entry.name === "download") await bridge.transfer("https://" + entry.domain, "download")
      if (id === "weixin.createSticker" || id === "douyin.publish") {
        await bridge.transfer("https://" + entry.domain, "upload")
      }
      executionSignal()?.throwIfAborted()
    },
  )
}

export function createSite(raw: string, site: string): Record<string, CommandRunner> {
  const methods: Record<string, CommandRunner> = Object.create(null)
  for (const entry of manifest.filter((c) => c.site === raw)) {
    const name = method(entry.name)
    const id = site + "." + name
    if (methods[name]) throw new Error("Duplicate adapter: " + id)
    const args: ArgDef[] = entry.args
      .filter((a) => a.name !== "execute")
      .map((a) => ({
        name: camel(a.name),
        default: a.default,
        required: a.required,
        choices: a.choices?.slice(),
        type: a.type === "bool" || a.type === "boolean" ? "bool" : a.type === "int" ? "int" : "string",
        help: a.help && !/[\u4e00-\u9fff]|opencli/i.test(a.help) ? a.help : undefined,
      }))
    if (entry.access === "write")
      args.push({
        name: "execute",
        type: "bool",
        default: false,
        help: "Request one-time confirmation. Omit for preview.",
      })
    const runner = (async (options: InvokeOptions = {}) => {
      try {
        return await invoke(entry, id, options)
      } catch (error) {
        if (error instanceof SiteAdapterError) throw error
        if (isRecord(error) && typeof error.code === "string")
          throw new SiteAdapterError(error.code, errorMessage(error))
        throw new CommandExecutionError(errorMessage(error))
      }
    }) as CommandRunner
    runner.definition = {
      name,
      site,
      domain: entry.domain,
      browser: entry.browser,
      access: entry.access,
      args,
      description: /[\u4e00-\u9fff]/.test(entry.description)
        ? site + " " + name.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())
        : entry.description,
      keywords: [terms[site] ?? site, entry.description],
      // The trusted driver must never be supplied by callers via definition.func.
      func: async () => {
        throw new ArgumentError("Use siteAdapters.run or the named function")
      },
    }
    methods[name] = registerCommand(runner)
  }
  return Object.freeze(methods)
}
