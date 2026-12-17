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

// Side-effect: register all commands when the package is imported.
export * as arxiv from "./arxiv/index.ts"
export * as bilibili from "./bilibili/index.ts"
export * as bluesky from "./bluesky/index.ts"
export * as github from "./github/index.ts"
export * as hackernews from "./hackernews/index.ts"
export * as producthunt from "./producthunt/index.ts"
export * as reddit from "./reddit/index.ts"
export * as stackoverflow from "./stackoverflow/index.ts"
import * as existingTwitter from "./twitter/index.ts"
export * as v2ex from "./v2ex/index.ts"
export * as wikipedia from "./wikipedia/index.ts"
import * as existingXhs from "./xiaohongshu/index.ts"
import * as existingYoutube from "./youtube/index.ts"
export * as zhihu from "./zhihu/index.ts"

import * as upstream from "./upstream/catalog.ts"
export * from "./upstream/catalog.ts"
export const xiaohongshu = { ...existingXhs, ...upstream.xiaohongshu }
export const twitter = { ...existingTwitter, ...upstream.twitter }
export const youtube = { ...existingYoutube, ...upstream.youtube }
