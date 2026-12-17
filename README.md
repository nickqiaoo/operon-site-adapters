# Operon Site Adapters

Standalone site commands for Operon's in-app browser, Chrome and public HTTP APIs. Operon supplies the trusted browser bridge, the conversation identity and the approval dialog. The npm package contains its own command index and agent skill. No Chrome extension is needed for in-app browser calls.

## Usage

See [the skill](skill/site-adapters/SKILL.md) for the REPL bootstrap and API. Search with `siteAdapters.search("小红书")`, then inspect `siteAdapters.help("xiaohongshu.publish")`. Writes return a preview unless `execute: true` is passed. Execution still requires an interactive, one-time decision. A missing decision, a failed login or a lost receipt is never a reason to switch browsers or repeat the action.

Use the same browser handle within one conversation. Login and identity commands can reuse owned tabs. Site accounts follow the selected browser profile. Different conversations have separate tab ownership and can still share the profile's cookies.

## Coverage and requirements

Every site command in the pinned OpenCLI catalog is available by its original key, including aliases. Use `siteAdapters.help("twitter/post")` or `siteAdapters.run("twitter/post", { text: "Example" })`. The latter returns a preview. Original parameter names and camelCase both work. Where an existing Operon read has a different contract, its name stays unchanged and the upstream function has an `opencli` prefix. For example, `twitter/search` calls `twitter.opencliSearch`. The catalog covers site adapters. OpenCLI's own shell, daemon, plugin manager and browser profiles remain outside this package.

The tests check discovery, argument mapping, permission boundaries and representative browser responses. They do not certify signed-in operations on every site.

- Browser commands need an enabled Operon browser backend. Some sites require an account, subscription, region or interactive login. A browser handle is scoped to a conversation. Only owned tabs are enumerated. Login state belongs to the selected profile.
- API integrations may require host configuration. Examples include Atlassian credentials for Jira and Confluence, ONES_BASE_URL, a MiniMax API key and Spotify credentials. Spotify authorization uses the selected browser and a local callback on port 8888.
- Local file transfers need host permission. Some video downloads use yt-dlp. Some Instagram media conversions use macOS tools such as Swift and sips. Rendered Midjourney downloads require browser download events and a local path. Use an updated Operon host for frame text and download tracking.
- Upstream writes, including API-only actions, and local archives with an explicit execute flag require a one-time confirmation. Site-specific checks such as paid download flags still apply. Raw access tokens and passwords should stay in host configuration.

## Development

Use Node 24 and run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. The build checks snapshot integrity, exported methods, command metadata and the page calls used by the snapshot. Offline fixture tests do not prove that live sites still work.

## OpenCLI updates

[OpenCLI](https://github.com/jackwener/OpenCLI) is pinned in [upstream.lock.json](upstream.lock.json). [The importer](scripts/sync.mjs) reads every entry in the pinned [upstream manifest](upstream/cli-manifest.json). The build checks the full inventory, including aliases, against the loaded implementations and the public functions. Any missing command, argument or required page method fails verification. Site modules are copied with their local dependencies. The shared engine is built from upstream TypeScript. Operon supplies the host driver, file handlers and permission policy. Keep local changes outside `upstream/` or in the ordered [patches](patches/).

- Run `npm run sync` to propose an update or pass `-- --ref <commit>` to select one.
- Run `npm run sync -- --locked --check` to reproduce the pin. Add `--source /path/to/OpenCLI` to work offline.
- Review the diff including permissions, all new writes, browser methods, network and file access. Patch conflicts require human review. The weekly workflow pushes a review branch and includes a link to create a PR in its job summary. It does not publish packages.

## npm distribution

Install a pinned version with `npm install --save-exact operon-site-adapters`. The package exports a self-contained ESM entry and `operon-site-adapters/SKILL.md`. The host copies both at build time and authorizes the module in its own execution environment. Running the app requires no registry access or separate adapter installer.

```js
import * as adapters from "operon-site-adapters"

console.log(adapters.help("twitter/post"))
console.log(await adapters.twitter.post({ text: "Preview only" }))
```

For a release, bump the version and lockfile, run the checks above, then run `npm pack`. The prepack hook verifies the snapshot and builds the package. Inspect and test the tarball before publishing it with `npm publish <tarball> --access public`. Update the consuming app's exact version and lockfile together. A package release has no effect on already installed applications.

## License

Operon code is [AGPL-3.0](LICENSE). The OpenCLI snapshot and adapted portions retain the [Apache-2.0 license](upstream/LICENSE). Changes to upstream sources are recorded by the sync script and patches. The runtime includes third-party licenses.
