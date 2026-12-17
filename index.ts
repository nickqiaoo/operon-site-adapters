/**
 * @operon/site-adapters
 *
 * Typed site functions and usage guides for Operon agents.
 * Import from operonrepl via `nodeRepl.env.OPERON_SITE_ADAPTERS_PATH`.
 *
 * Always pass `browser: globalThis.siteBrowser` for cookie/UI commands — adapters run
 * in the trusted import realm and do not share the agent sandbox's globalThis.
 */

/** Env key injected into operonrepl so skills never hard-code app install paths. */
export const OPERON_SITE_ADAPTERS_PATH_ENV = "OPERON_SITE_ADAPTERS_PATH"

export { SiteAdapterError } from "./errors.ts"
export { commandId, getCommand, guide, help, list, run, search } from "./registry.ts"
export type {
  AccessMode,
  ArgDef,
  BilibiliHotOptions,
  CommandContext,
  CommandDefinition,
  CommandInfo,
  HotVideo,
  InvokeOptions,
  SiteBrowser,
  SiteBrowserTab,
} from "./types.ts"

import * as legacy from "./legacy.ts"
import * as existingXhs from "./xiaohongshu/index.ts"
import * as upstream from "./upstream/catalog.ts"
export * from "./upstream/catalog.ts"
export const xiaohongshu = Object.freeze(Object.assign({}, existingXhs, upstream.xiaohongshu))
export const arxiv = Object.freeze(Object.assign({}, legacy.arxiv, upstream.arxiv))
export const bilibili = Object.freeze(Object.assign({}, legacy.bilibili, upstream.bilibili))
export const bluesky = Object.freeze(Object.assign({}, legacy.bluesky, upstream.bluesky))
export const github = Object.freeze(Object.assign({}, legacy.github, upstream.github))
export const hackernews = Object.freeze(Object.assign({}, legacy.hackernews, upstream.hackernews))
export const producthunt = Object.freeze(Object.assign({}, legacy.producthunt, upstream.producthunt))
export const reddit = Object.freeze(Object.assign({}, legacy.reddit, upstream.reddit))
export const stackoverflow = Object.freeze(Object.assign({}, legacy.stackoverflow, upstream.stackoverflow))
export const twitter = Object.freeze(Object.assign({}, legacy.twitter, upstream.twitter))
export const v2ex = Object.freeze(Object.assign({}, legacy.v2ex, upstream.v2ex))
export const wikipedia = Object.freeze(Object.assign({}, legacy.wikipedia, upstream.wikipedia))
export const youtube = Object.freeze(Object.assign({}, legacy.youtube, upstream.youtube))
export const zhihu = Object.freeze(Object.assign({}, legacy.zhihu, upstream.zhihu))
