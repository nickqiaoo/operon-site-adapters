import { basename } from "node:path"
import { writeFile } from "node:fs/promises"
import { setTimeout as delay } from "node:timers/promises"
import { CDPBasePage, buildEvaluateExpression } from "../upstream/engine.js"
import { CommandExecutionError, SiteAdapterError } from "../errors.ts"
import type { SiteBrowser, SiteBrowserTab } from "../types.ts"
import type { SiteAdapterBridge } from "./bridge.ts"
import type { Entry } from "./catalog.ts"

type Binding = ReturnType<SiteAdapterBridge["bind"]>
type Capture = Awaited<ReturnType<SiteAdapterBridge["capture"]>>
type IdleTab = { owner: string; tab: SiteBrowserTab; url: string }

// Objects originate in the owning REPL context. Never list, claim or finalize a
// user's tabs. A second handle for the same backend still shares the write lock.
const idle = new WeakMap<SiteBrowser, Map<string, IdleTab>>()
const busy = new Set<string>()
const extraHosts: Record<string, string[]> = {
  jd: ["cart.jd.com"],
  taobao: ["www.taobao.com"],
  twitter: ["twitter.com"],
  youtube: ["youtube.com"],
  weibo: ["www.weibo.com"],
}

export function executionSignal(): AbortSignal | undefined {
  const get = Reflect.get(globalThis, Symbol.for("operon.execution.signal"))
  return typeof get === "function" ? get() : undefined
}

export class OperonPage extends CDPBasePage {
  private readonly owned = new Map<string, SiteBrowserTab>()
  private active?: string
  private downloads?: { job: string; wait(timeoutMs: number): Promise<string>; stop(): void }
  private frameIds: string[] = []
  private capture?: Capture
  private next = 0
  private closed = false
  private uploadFailed = false
  private readonly binding: Binding
  private readonly bridge: SiteAdapterBridge
  private readonly entry: Entry
  private readonly signal?: AbortSignal

  constructor(entry: Entry, bridge: SiteAdapterBridge, binding: Binding, signal?: AbortSignal) {
    super()
    this.entry = entry
    this.bridge = bridge
    this.binding = binding
    this.signal = signal
  }

  private check() {
    this.signal?.throwIfAborted()
    if (this.uploadFailed) throw new Error("File selection failed. Do not retry.")
    if (this.closed) throw new Error("Adapter session ended")
  }

  private own(tab: SiteBrowserTab) {
    this.active = String(++this.next)
    this.owned.set(this.active, tab)
    return this.active
  }

  async resume(saved?: IdleTab) {
    if (!saved || saved.owner !== this.binding.owner) return
    // A user may have closed the tab, or navigated away. In either case leave it alone.
    const url = await saved.tab.url?.().catch(() => undefined)
    this.check()
    if (url === saved.url) this.own(saved.tab)
  }

  async newTab(url?: string) {
    this.check()
    const tab = await this.binding.open()
    if (this.closed || this.signal?.aborted) {
      await tab.close?.().catch(() => {})
      throw new Error("Adapter session ended")
    }
    const id = this.own(tab)
    if (url) await this.goto(url)
    return id
  }

  private async current() {
    this.check()
    if (!this.active) await this.newTab()
    const tab = this.owned.get(this.active!)
    if (!tab) throw new Error("Adapter tab is unavailable")
    return tab
  }

  private allows(host: string) {
    return (
      host === this.entry.domain ||
      host.endsWith("." + this.entry.domain) ||
      extraHosts[this.entry.site]?.includes(host)
    )
  }

  private async target() {
    const tab = await this.current()
    if (this.entry.access === "write" && this.entry.name !== "login") {
      const url = new URL((await tab.url?.()) || "about:blank")
      if (url.protocol !== "https:" || url.port || !this.allows(url.hostname)) {
        throw new CommandExecutionError(
          "The write destination changed. Check the selected account and website.",
        )
      }
    }
    this.check()
    return tab
  }

  getActivePage() {
    return this.active
  }
  setActivePage(id?: string) {
    this.check()
    if (id && !this.owned.has(id)) throw new Error("Unowned adapter tab")
    this.active = id
  }
  async selectTab(id: string | number) {
    const key = typeof id === "number" ? [...this.owned.keys()][id] : id
    if (!key) throw new Error("Unknown adapter tab")
    this.setActivePage(key)
  }
  async tabs() {
    return Promise.all(
      [...this.owned].map(async ([id, tab], index) => ({
        id,
        page: id,
        title: await tab.title?.(),
        index,
        url: await tab.url?.(),
        active: id === this.active,
      })),
    )
  }
  async closeTab(id: string | number | undefined = this.active) {
    const key = typeof id === "number" ? [...this.owned.keys()][id] : id
    if (!key) return
    const tab = this.owned.get(key)
    if (!tab) throw new Error("Unowned adapter tab")
    this.owned.delete(key)
    if (key === this.active) this.active = undefined
    await tab.close?.()
  }
  async closeWindow() {
    this.downloads?.stop()
    this.downloads = undefined
    this.capture?.stop()
    this.capture = undefined
    await Promise.allSettled([...this.owned.keys()].map((id) => this.closeTab(id)))
  }
  async finish(keep: boolean) {
    this.closed = true
    const tab = this.active && this.owned.get(this.active)
    let saved: IdleTab | undefined
    if (keep && tab) {
      const url = await tab.url?.().catch(() => undefined)
      if (url && !this.signal?.aborted) {
        this.owned.delete(this.active!)
        saved = { tab, url, owner: this.binding.owner }
      }
    }
    await this.closeWindow()
    return saved
  }

  async goto(url: string, options?: { waitUntil?: string; settleMs?: number }) {
    const target = new URL(url)
    if (target.protocol !== "https:" || target.username || target.password || target.port) {
      throw new Error("Expected a secure site URL")
    }
    if (this.entry.access === "write" && this.entry.name !== "login" && !this.allows(target.hostname)) {
      throw new Error("Unexpected write destination")
    }
    await (await this.current()).goto(url, { timeoutMs: 30000 })
    if (options?.settleMs) await this.sleep(options.settleMs / 1000)
  }
  async getCurrentUrl() {
    return (await (await this.current()).url?.()) ?? null
  }
  async evaluate(script: string | ((...args: never[]) => unknown), ...args: unknown[]) {
    return this.bridge.evaluate(await this.target(), buildEvaluateExpression(script, args))
  }
  // Never replay a script after navigation. A lost acknowledgement may follow a successful post.
  evaluateOnce(script: string) {
    return this.evaluate(script)
  }
  async readCookies({ url, domain }: { url?: string; domain?: string }) {
    return this.bridge.getCookies(await this.current(), [url || "https://" + domain])
  }
  async cdp(method: string, params: Record<string, unknown> = {}) {
    return this.bridge.input(await this.target(), method, params)
  }
  async insertText(text: string) {
    await this.cdp("Input.insertText", { text })
  }
  async sleep(seconds: number) {
    this.check()
    await delay(seconds * 1000, undefined, { signal: this.signal })
    this.check()
  }
  waitForTimeout(ms: number) {
    return this.sleep(ms / 1000)
  }
  keys(key: string) {
    return this.pressKey(key)
  }
  async locatorClick({ css, timeoutMs }: { css: string; timeoutMs?: number }) {
    const locator = (await this.target()).playwright.locator?.(css)
    if (!locator) throw new Error("Browser locator unavailable")
    await locator.click({ timeoutMs })
  }
  async frames() {
    type Tree = { frame: { id: string; url: string; name?: string }; childFrames?: Tree[] }
    const { frameTree } = (await this.cdp("Page.getFrameTree")) as { frameTree: Tree }
    const flatten = (node: Tree): Tree["frame"][] => [
      node.frame,
      ...(node.childFrames ?? []).flatMap(flatten),
    ]
    const frames = flatten(frameTree)
    this.frameIds = frames.map((f) => f.id)
    return frames
  }
  async evaluateInFrame(expression: string, index: number) {
    const id = this.frameIds[index]
    if (
      !id ||
      !this.bridge.frameText ||
      expression !== 'document.body?.innerText || document.body?.textContent || ""'
    )
      throw new Error("Unsupported frame probe")
    return this.bridge.frameText(await this.target(), id)
  }
  async prepareDownload(job: string) {
    if (!this.bridge.trackDownload || this.entry.site !== "midjourney" || this.entry.name !== "download")
      throw new Error("Update Operon to track this download")
    this.downloads?.stop()
    const tracker = await this.bridge.trackDownload(await this.target(), job)
    this.downloads = { job, ...tracker }
    if (this.closed || this.signal?.aborted) {
      tracker.stop()
      this.check()
    }
  }
  async waitForDownload(job: string, timeoutMs: number) {
    if (this.downloads?.job !== job) throw new Error("No pending download for this job")
    try {
      const filename = await this.downloads.wait(timeoutMs)
      this.check()
      return { downloaded: true, state: "complete", filename }
    } finally {
      this.downloads.stop()
    }
  }
  async uploadFiles(selector: string, files: string[]) {
    await this.setFileInput(files, selector)
    const names = await this.evaluate(
      `Array.from(document.querySelector(${JSON.stringify(selector)})?.files || [], f=>f.name)`,
    )
    if (
      !Array.isArray(names) ||
      names.length !== files.length ||
      files.some((f, i) => names[i] !== basename(f))
    )
      throw new Error("Could not verify file selection")
    return { uploaded: true, target: selector, files: names.length, file_names: names, matches_n: 1 }
  }
  async setFileInput(files: string[], selector = 'input[type="file"]') {
    if (this.entry.access !== "write") throw new Error("Uploads require a confirmed write")
    const tab = await this.target()
    const target = new URL((await tab.url?.()) ?? "about:blank")
    if (target.protocol !== "https:" || target.port || !this.allows(target.hostname))
      throw new Error("Unexpected upload destination")
    try {
      await this.bridge.upload(tab, target.origin, files, selector)
    } catch {
      // Adapters can fall back to inline file contents after a failed CDP call.
      // A denied upload ends this invocation, including any such fallback.
      this.uploadFailed = true
      throw new CommandExecutionError("File selection failed or was declined. Do not retry.")
    }
  }
  async screenshot(options?: { fullPage?: boolean; path?: string }) {
    const bytes = await (await this.current()).screenshot?.({ fullPage: options?.fullPage })
    if (!bytes) throw new Error("Screenshot unavailable")
    if (options?.path && this.entry.site === "geogebra") {
      await this.bridge.transfer("https://" + this.entry.domain, "download")
      await writeFile(options.path, bytes, { flag: "wx", mode: 0o600 })
    }
    return Buffer.from(bytes).toString("base64")
  }
  async startNetworkCapture(pattern: string) {
    this.capture?.stop()
    const tab = await this.current()
    if ((await tab.url?.()) !== "about:blank") await this.target()
    const capture = await this.bridge.capture(tab, pattern)
    if (this.closed || this.signal?.aborted) {
      capture.stop()
      this.check()
    }
    this.capture = capture
    return true
  }
  async readNetworkCapture(options?: { retainIncomplete?: boolean }) {
    return this.capture?.read(Boolean(options?.retainIncomplete)) ?? []
  }
}

export async function withSession<T>(
  entry: Entry,
  browser: SiteBrowser,
  bridge: SiteAdapterBridge,
  binding: Binding,
  action: (page: OperonPage) => Promise<T>,
  manual = false,
  beforeOpen?: () => Promise<void>,
): Promise<T> {
  const write = entry.access === "write"
  const persistent = entry.siteSession === "persistent"
  const keys = []
  if (write) keys.push(JSON.stringify([binding.backend, entry.site]))
  if (persistent) keys.push(JSON.stringify([binding.backend, entry.site, binding.owner]))
  if (keys.some((key) => busy.has(key)))
    throw new SiteAdapterError("SESSION_BUSY", "A site command is already in progress.")
  for (const key of keys) busy.add(key)
  const cache = idle.get(browser) ?? new Map<string, IdleTab>()
  idle.set(browser, cache)
  const signal = executionSignal()
  const page = new OperonPage(entry, bridge, binding, signal)
  const cancel = () => {
    void page.finish(false)
  }
  signal?.addEventListener("abort", cancel, { once: true })
  let succeeded = false
  try {
    signal?.throwIfAborted()
    // Keep existing tabs and their leases untouched if the user declines.
    await beforeOpen?.()
    signal?.throwIfAborted()
    if (persistent) {
      const saved = cache.get(entry.site)
      cache.delete(entry.site)
      await page.resume(saved)
    }
    const result = await action(page)
    signal?.throwIfAborted()
    succeeded = true
    return result
  } finally {
    signal?.removeEventListener("abort", cancel)
    try {
      const saved = await page.finish(succeeded && (persistent || manual) && !signal?.aborted)
      if (saved) {
        // Mark only this tab. Finalizing the entire browser here would affect
        // other tools running in the same conversation.
        await bridge.mark?.(saved.tab, manual ? "deliverable" : "handoff").catch(() => {})
        if (persistent && !manual) cache.set(entry.site, saved)
      }
    } finally {
      for (const key of keys) busy.delete(key)
    }
  }
}
