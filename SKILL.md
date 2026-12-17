---
name: operon-site-adapters
description: Ready-made site functions in the Operon in-app browser, Chrome, and public APIs. Search, read, download, manage drafts, post and comment with confirmation. Includes Xiaohongshu, Douyin, Weibo, WeChat, shopping, Google, news, X, YouTube and more.
---

<!-- OPERON_MANAGED_SITE_ADAPTERS_SKILL -->

# Operon Site Adapters

Use in any conversation, project, or assistant with Browser Use or Chrome Use.
Prefer a matching site function over manually driving the page.
Keep the user's selected browser and account. When unspecified, prefer the in-app browser.
If it is unavailable, use Chrome only when it is the enabled browser. Never switch to
another account or browser after a login or permission failure.

## Connect (once per JS session)

Run through the `operonrepl` MCP `js` tool only.

```js
if (globalThis.agent?.browsers == null) {
  const clientPath = nodeRepl.env?.OPERON_BROWSER_CLIENT_PATH;
  if (typeof clientPath !== "string" || clientPath.length === 0) {
    throw new Error("Operon Browser client is unavailable");
  }
  const { setupBrowserRuntime } = await import(clientPath);
  await setupBrowserRuntime({ globals: globalThis });
}

const adaptersPath = nodeRepl.env?.OPERON_SITE_ADAPTERS_PATH;
if (typeof adaptersPath !== "string" || adaptersPath.length === 0) {
  throw new Error("Operon site adapters are unavailable");
}
if (globalThis.siteAdapters == null) {
  globalThis.siteAdapters = await import(adaptersPath);
}
```

Public functions work without a browser. For browser functions select the backend explicitly.
Use "chrome" in place of "iab" when Chrome is requested. Reuse this handle in this conversation.
When switching intentionally, select the new handle before the next call.

```js
globalThis.siteBrowser = await agent.browsers.get("iab");
```

Pass `browser: globalThis.siteBrowser` to browser functions. Do not use the host CLI or copy cookies.
No command may claim an unrelated tab. For login, let the user enter credentials in the selected browser.

## Writes

Check the exact arguments with `siteAdapters.help(id)`. Without `execute`, writes return a preview.
Use `execute: true` only when the user asked to perform the operation. The host then requests one-time
confirmation with the destination and payload. A preview is never a receipt. If declined, unattended,
busy or unverified, stop. Never fall back to another tool or automatically repeat a write.

```js
const preview = await siteAdapters.xiaohongshu.publish({
  browser: globalThis.siteBrowser, title, content, images: absoluteImagePaths.join(",")
});
nodeRepl.write(preview);
```

## Before using a site

Read its guide first for input formats, which function fits the task, and pitfalls:

```js
nodeRepl.write(siteAdapters.guide("xiaohongshu"));
```

## Bundled sites

<!-- generated-sites -->
alibaba1688, kr36, bbc, bloomberg, douyin, duckduckgo, google, googleScholar, jd, ohpm, pinduoduo, proton, reuters, taobao, twitter, wechatChannels, weibo, weixin, xianyu, xiaohongshu, youtube
<!-- /generated-sites -->

## What to call

| Task | Call | Browser |
|------|------|--------|
| Xiaohongshu captions / video transcripts | `xiaohongshu.getNote({url})` | no (optional fallback) |
| Xiaohongshu search / comments / author / feed | `xiaohongshu.search({query})` `xiaohongshu.getComments({url})` `xiaohongshu.userNotes({user})` `xiaohongshu.feed()` | yes |
| Xiaohongshu save requested media | `xiaohongshu.downloadMedia({note})` | no |
| Bilibili hot / ranking | `bilibili.hot({limit})` `bilibili.ranking({limit})` | yes |
| Bilibili search, a video, an uploader's videos | `bilibili.search({query})` `bilibili.video({bvid})` `bilibili.userVideos({uid})` | yes |
| Bilibili my history / following feed | `bilibili.history()` `bilibili.dynamic()` `bilibili.feed()` `bilibili.following()` `bilibili.me()` | yes |
| Zhihu hot list / search / recommend | `zhihu.hot()` `zhihu.search({query})` `zhihu.recommend()` | yes |
| Zhihu question with answers, one answer, its comments | `zhihu.question({id})` `zhihu.answerDetail({id})` `zhihu.answerComments({id})` | yes |
| Zhihu user profile and content | `zhihu.user({user})` `zhihu.userAnswers({user})` `zhihu.userArticles({user})` `zhihu.pins({user})` `zhihu.followers({user})` `zhihu.following({user})` `zhihu.collections()` | yes |
| Twitter/X search, a user's tweets, a thread | `twitter.search({query})` `twitter.tweets({username})` `twitter.thread({url})` | yes |
| Twitter/X trends, profile, home timeline | `twitter.trending()` `twitter.profile({username})` `twitter.timeline()` | yes |
| Reddit subreddit / search / a user | `reddit.subreddit({name})` `reddit.search({query})` `reddit.userPosts({username})` `reddit.userComments({username})` `reddit.subredditInfo({name})` | yes |
| Reddit feeds and my account | `reddit.hot()` `reddit.frontpage()` `reddit.popular()` `reddit.home()` `reddit.saved()` `reddit.upvoted()` `reddit.subscribed()` `reddit.whoami()` | yes |
| YouTube search, a video, its comments, my feed | `youtube.search({query})` `youtube.video({url})` `youtube.comments({url})` `youtube.feed()` | yes |
| GitHub trending repos | `github.trending({since, language})` | no |
| Wikipedia lookup | `wikipedia.summary({title})` `wikipedia.page({title})` `wikipedia.search({query})` | no |
| arXiv papers | `arxiv.search({query})` `arxiv.paper({id})` `arxiv.recent({category})` `arxiv.author({author})` | no |
| Stack Overflow | `stackoverflow.search({query})` `stackoverflow.read({id})` `stackoverflow.tag({tag})` `stackoverflow.hot()` | no |
| Bluesky | `bluesky.search({query})` `bluesky.profile({actor})` `bluesky.feed({actor})` `bluesky.thread({uri})` | no |
| Hacker News | `hackernews.top()` `hackernews.newest()` `hackernews.search({query})` `hackernews.user({username})` | no |
| V2EX | `v2ex.hot()` `v2ex.latest()` `v2ex.topic({id})` `v2ex.replies({id})` | no |
| Product Hunt | `producthunt.today()` `producthunt.hot()` `producthunt.posts()` | no |

Most list functions take `limit`. For a function's exact arguments and
defaults, ask instead of guessing:

```js
nodeRepl.write(siteAdapters.help("zhihu.question"));
nodeRepl.write(JSON.stringify(siteAdapters.search("小红书"), null, 2));
nodeRepl.write(JSON.stringify(siteAdapters.list(), null, 2));
```

## Errors

Adapter errors carry a `code`:

| code | Meaning | Do |
|------|---------|----|
| `AUTH_REQUIRED` | Not logged in to the site in the selected browser | Ask the user to log in, then retry |
| `SECURITY_BLOCK` | The site's risk control kicked in | Stop; tell the user to wait. Retrying makes it worse |
| `EMPTY_RESULT` | Legitimately nothing there | Report it; not a failure |
| `ARGUMENT` | Bad input (e.g. a note URL without `xsec_token`) | Fix the input |
| `COMMAND_EXEC` | Request or payload failed | Report the failure; consult the site guide |
| `TIMEOUT` | The site did not finish in time | Report it; consult the site guide |

Use `siteAdapters.search(query)` or `siteAdapters.list()` for the complete current command index.

## Fallbacks

| Intent | Skill |
|--------|-------|
| A function above fits | this skill |
| Unknown site / free-form UI work | `operon-browser-use` or `operon-chrome` for the selected browser |
| Mac desktop apps | `operon-computer-use` |
