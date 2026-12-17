/**
 * Reader for the privileged page bridge the Operon browser runtime installs on
 * the kernel realm (see packages/browser-use/sdk/adapter-bridge.ts).
 *
 * Deliberately not re-exported from the package index: the bridge is for the
 * commands shipped here, not for model code that imports this package.
 */

import type { SiteBrowserTab } from "../types.ts"

export const SITE_ADAPTER_BRIDGE_KEY = Symbol.for("operon.browser-use.site-adapter-bridge")

export interface BridgeCookie {
  name: string
  value: string
  domain: string
  path: string
  httpOnly?: boolean
  secure?: boolean
  expires?: number
}

export interface SiteAdapterBridge {
  trackDownload?(
    tab: SiteBrowserTab,
    job: string,
  ): Promise<{ wait(timeoutMs: number): Promise<string>; stop(): void }>
  frameText?(tab: SiteBrowserTab, frameId: string): Promise<string>
  mark?(tab: SiteBrowserTab, status: "handoff" | "deliverable"): Promise<void>
  confirmWrite(command: string, details: Record<string, unknown>): Promise<void>
  upload(tab: SiteBrowserTab, origin: string, paths: string[], selector: string): Promise<void>
  insertText(tab: SiteBrowserTab, text: string): Promise<void>
  bind(browser: object): {
    owner: string
    backend: string
    type: string
    show?(): Promise<void>
    open(): Promise<SiteBrowserTab>
  }
  input(tab: SiteBrowserTab, method: string, params: Record<string, unknown>): Promise<unknown>
  transfer(origin: string, direction: "upload" | "download"): Promise<void>
  capture(tab: SiteBrowserTab, pattern: string): Promise<{ read(retain: boolean): unknown[]; stop(): void }>
  evaluate<T = unknown>(
    tab: SiteBrowserTab,
    expression: string,
    options?: { timeoutMs?: number },
  ): Promise<T | undefined>
  addInitScript(tab: SiteBrowserTab, source: string): Promise<string>
  removeInitScript(tab: SiteBrowserTab, id: string): Promise<void>
  getCookies(tab: SiteBrowserTab, urls: string[]): Promise<BridgeCookie[]>
}

export function siteAdapterBridge(): SiteAdapterBridge | null {
  const value = (globalThis as unknown as Record<symbol, unknown>)[SITE_ADAPTER_BRIDGE_KEY]
  if (value == null || typeof value !== "object") return null
  const bridge = value as Partial<SiteAdapterBridge>
  if (typeof bridge.evaluate !== "function" || typeof bridge.addInitScript !== "function") return null
  return bridge as SiteAdapterBridge
}
