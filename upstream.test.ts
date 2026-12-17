// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest"
import * as sa from "./index.ts"
import { SITE_ADAPTER_BRIDGE_KEY, type SiteAdapterBridge } from "./runtime/bridge.ts"
import { OperonPage, withSession } from "./runtime/driver.ts"
import { CDPBasePage } from "./upstream/engine.js"
import { manifest } from "./upstream/manifest.js"

function harness(owner = "chat-A", backend = "iab") {
  const tabs: ReturnType<typeof freshTab>[] = []
  function freshTab() {
    let url = "about:blank"
    return {
      goto: vi.fn(async (next: string) => {
        url = next
      }),
      url: vi.fn(async () => url),
      close: vi.fn(async () => {
        url = ""
      }),
      playwright: { evaluate: vi.fn() },
    }
  }
  const open = vi.fn(async () => {
    const tab = freshTab()
    tabs.push(tab)
    return tab
  })
  const browser = { tabs: { new: open } }
  const binding = { owner, backend, type: backend, open }
  const bridge: SiteAdapterBridge = {
    bind: () => binding,
    mark: vi.fn(async () => {}),
    evaluate: vi.fn(),
    addInitScript: vi.fn(),
    removeInitScript: vi.fn(),
    capture: vi.fn(),
    transfer: vi.fn(),
    getCookies: vi.fn(),
    input: vi.fn(),
    upload: vi.fn(),
    insertText: vi.fn(),
    confirmWrite: vi.fn(async () => {
      throw Error("Declined")
    }),
  }
  vi.stubGlobal(SITE_ADAPTER_BRIDGE_KEY, bridge)
  return { browser, bridge, binding, open, tabs }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("OpenCLI invocation", () => {
  it("runs a public pipeline without a browser", async () => {
    const { open } = harness()
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<item><title>News</title><link>https://36kr.com/1</link></item>")),
    )
    expect(await sa.kr36.news()).toMatchObject([{ title: "News" }])
    expect(open).not.toHaveBeenCalled()
  })

  it.each(sa.list().filter((c) => c.access === "write"))(
    "$id needs an explicit decision before page access",
    async (c) => {
      const { browser, bridge, open } = harness()
      const input = Object.fromEntries(
        c.args
          .filter((a) => a.required)
          .map((a) => [a.name, a.choices?.[0] ?? (a.type === "int" ? 1 : "test")]),
      )
      await expect(sa.run(c.id, { ...input, execute: "true" })).resolves.toMatchObject({
        status: "preview",
        command: c.id,
      })
      expect(bridge.confirmWrite).not.toHaveBeenCalled()
      await expect(sa.run(c.id, { ...input, browser, execute: true })).rejects.toThrow("Declined")
      expect(bridge.confirmWrite).toHaveBeenCalledOnce()
      expect(open).not.toHaveBeenCalled()
      expect(bridge.evaluate).not.toHaveBeenCalled()
      expect(bridge.transfer).not.toHaveBeenCalled()
    },
  )

  it.each(["iab", "extension"])("posts exactly once after approval on %s", async (backend) => {
    const { browser, bridge, tabs } = harness("project-1", backend)
    vi.spyOn(CDPBasePage.prototype, "wait").mockResolvedValue()
    const note = "1234567890abcdef12345678"
    vi.mocked(bridge.confirmWrite).mockResolvedValueOnce()
    vi.mocked(bridge.evaluate)
      .mockResolvedValueOnce({ pageUrl: "https://www.xiaohongshu.com/explore/" + note })
      .mockResolvedValueOnce({ ok: true, comment_id: "example" })
    const args = { note, text: "sample", execute: true, browser }
    await expect(sa.xiaohongshu.comment(args)).resolves.toMatchObject([
      { verified: true, comment_id: "example" },
    ])
    expect(bridge.confirmWrite).toHaveBeenCalledWith(
      "xiaohongshu.comment",
      expect.objectContaining({ browser: backend, note, text: "sample" }),
    )
    expect(bridge.evaluate).toHaveBeenCalledTimes(2)
    expect(tabs[0].close).toHaveBeenCalledOnce()
    await expect(sa.xiaohongshu.comment(args)).rejects.toThrow("Declined")
    expect(bridge.evaluate).toHaveBeenCalledTimes(2)
  })
})

describe("adapter tab ownership", () => {
  const persistent = manifest.find((c) => c.site === "xiaohongshu" && c.name === "whoami")!
  const login = manifest.find((c) => c.site === "xiaohongshu" && c.name === "login")!
  const url = "https://creator.xiaohongshu.com/new/home"
  it("reuses an owned tab, leaving navigated and closed tabs alone", async () => {
    const { browser, bridge, binding, open, tabs } = harness()
    const run = () => withSession(persistent, browser, bridge, binding, (page) => page.goto(url))
    await run()
    await run()
    expect(open).toHaveBeenCalledOnce()
    await tabs[0].goto("https://example.org")
    await run()
    expect(tabs[0].close).not.toHaveBeenCalled()
    await tabs[1].close()
    await run()
    expect(open).toHaveBeenCalledTimes(3)
    await expect(
      withSession(persistent, browser, bridge, binding, async () => {
        throw Error("failed")
      }),
    ).rejects.toThrow("failed")
    expect(tabs[2].close).toHaveBeenCalledOnce()
  })

  it("isolates concurrent conversations and refuses overlapping login and writes", async () => {
    const a = harness()
    const b = harness("chat-B")
    await withSession(login, a.browser, a.bridge, a.binding, async (page) => {
      await page.goto(url)
      await expect(
        withSession(persistent, a.browser, a.bridge, a.binding, (p) => p.goto(url)),
      ).rejects.toMatchObject({ code: "SESSION_BUSY" })
      await expect(
        withSession(login, b.browser, b.bridge, b.binding, (p) => p.goto(url)),
      ).rejects.toMatchObject({ code: "SESSION_BUSY" })
      await withSession(persistent, b.browser, b.bridge, b.binding, (p) => p.goto(url))
      expect(b.open).toHaveBeenCalledOnce()
      await expect(page.selectTab("unknown")).rejects.toThrow("Unowned")
    })
    expect(a.open).toHaveBeenCalledOnce()
  })

  it("leaves the identity tab alone when login is declined and hands manual work to the user", async () => {
    const { browser, bridge, binding, tabs, open } = harness()
    const run = () => withSession(persistent, browser, bridge, binding, (page) => page.goto(url))
    await run()
    expect(bridge.mark).toHaveBeenCalledWith(tabs[0], "handoff")
    await expect(sa.xiaohongshu.login({ browser, execute: true })).rejects.toThrow("Declined")
    expect(tabs[0].close).not.toHaveBeenCalled()
    await run()
    expect(open).toHaveBeenCalledOnce()
    await withSession(persistent, browser, bridge, binding, (page) => page.goto(url), true)
    expect(bridge.mark).toHaveBeenLastCalledWith(tabs[0], "deliverable")
    await run()
    expect(open).toHaveBeenCalledTimes(2)
    expect(tabs[0].close).not.toHaveBeenCalled()
  })

  it("closes on cancellation and never evaluates on a redirected write target", async () => {
    const { browser, bridge, binding, tabs } = harness()
    const controller = new AbortController()
    vi.stubGlobal(Symbol.for("operon.execution.signal"), () => controller.signal)
    await expect(
      withSession({ ...persistent, access: "write" }, browser, bridge, binding, async (page) => {
        await page.goto(url)
        await tabs[0].goto("https://example.com/")
        await expect(page.evaluate("1")).rejects.toThrow("destination changed")
        controller.abort()
        await page.evaluate("2")
      }),
    ).rejects.toThrow()
    expect(tabs[0].close).toHaveBeenCalledOnce()
    expect(bridge.evaluate).not.toHaveBeenCalled()
  })
})

describe("Full OpenCLI catalog", () => {
  it("keeps native read contracts and routes original names to distinct upstream runners", () => {
    expect(sa.getCommand("twitter/search")).toBe(sa.twitter.opencliSearch)
    expect(sa.twitter.opencliSearch).not.toBe(sa.twitter.search)
    expect(sa.getCommand("autohome/series")).toBe(sa.autohome.brand)
    expect(sa.getCommand("xiaohongshu/publish")).toBe(sa.xiaohongshu.publish)
    expect(sa.getCommand("twitter/reply")).toBe(sa.twitter.reply)
    expect(sa.getCommand("twitter/post")).toBe(sa.twitter.post)
    expect(sa.help("twitter/post")).toContain("siteAdapters.twitter.post(")
  })
  it.each(["post", "reply", "quote"])(
    "verifies a single X %s including the intended target",
    async (mode) => {
      const { browser, bridge, tabs } = harness()
      vi.spyOn(OperonPage.prototype, "sleep").mockResolvedValue()
      vi.mocked(bridge.confirmWrite).mockResolvedValueOnce()
      const url = "https://x.com/example/status/1234567890123456789"
      const text = "example message"
      const variables = {
        tweet_text: text,
        reply: mode === "reply" ? { in_reply_to_tweet_id: "1234567890123456789" } : undefined,
        attachment_url: mode === "quote" ? url : undefined,
      }
      const receipt = { rest_id: "456", legacy: { full_text: text } }
      const stop = vi.fn()
      vi.mocked(bridge.capture).mockResolvedValue({
        read: (retain) =>
          retain
            ? [
                {
                  url: "https://x.com/i/api/graphql/test/CreateTweet",
                  method: "POST",
                  timestamp: 101,
                  responseStatus: 200,
                  requestBodyPreview: JSON.stringify({ variables }),
                  responsePreview: JSON.stringify({
                    data: { create_tweet: { tweet_results: { result: receipt } } },
                  }),
                },
              ]
            : [],
        stop,
      })
      vi.mocked(bridge.evaluate)
        .mockResolvedValueOnce({ ok: true })
        .mockResolvedValueOnce({ ok: true, clickedAt: 100 })
      await expect(sa.run("twitter/" + mode, { browser, execute: true, text, url })).resolves.toMatchObject([
        { status: "success", id: "456" },
      ])
      expect(bridge.evaluate).toHaveBeenCalledTimes(2)
      expect(bridge.confirmWrite).toHaveBeenCalledOnce()
      expect(bridge.confirmWrite).toHaveBeenCalledWith(
        "twitter." + mode,
        expect.objectContaining({ text, domain: "x.com" }),
      )
      expect(bridge.input).toHaveBeenCalledWith(tabs[0], "Input.insertText", { text })
      expect(stop).toHaveBeenCalledOnce()
      expect(tabs[0].close).toHaveBeenCalledOnce()
    },
  )
  it("redacts secrets in both previews and one-time requests", async () => {
    const { browser, bridge } = harness()
    const input = { browser, password: "hidden-test-value", email: "test@example.org" }
    const preview = await sa.ones.login(input)
    expect(JSON.stringify(preview)).not.toContain(input.password)
    await expect(sa.ones.login({ ...input, execute: true })).rejects.toThrow("Declined")
    expect(JSON.stringify(vi.mocked(bridge.confirmWrite).mock.calls)).not.toContain(input.password)
  })
  it("requires confirmation for non-browser writes without opening a tab", async () => {
    const { bridge, open } = harness()
    await expect(sa.spotify.pause({ execute: true })).rejects.toThrow("Declined")
    expect(bridge.confirmWrite).toHaveBeenCalledOnce()
    expect(open).not.toHaveBeenCalled()
  })
  it("does not fetch files when the user declines the upload", async () => {
    const { browser, bridge, open } = harness()
    vi.mocked(bridge.transfer).mockRejectedValueOnce(new Error("Transfer declined"))
    await expect(
      sa.twitter.postThread({ browser, execute: true, file: "/nonexistent/thread.txt" }),
    ).rejects.toThrow("Transfer declined")
    expect(bridge.confirmWrite).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
  })
})
