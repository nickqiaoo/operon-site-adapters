# Operon Site Adapters

Standalone site commands for Operon's in-app browser, Chrome and public HTTP APIs. Operon supplies the trusted browser bridge, the conversation identity and the approval dialog. The signed distribution contains its own command index and agent skill. No Chrome extension is needed for in-app browser calls.

## Usage

See [the skill](skill/site-adapters/SKILL.md) for the REPL bootstrap and API. Search with `siteAdapters.search("小红书")`, then inspect `siteAdapters.help("xiaohongshu.publish")`. Writes return a preview unless `execute: true` is passed. Execution still requires an interactive, one-time decision. A missing decision, a failed login or a lost receipt is never a reason to switch browsers or repeat the action.

Use the same browser handle within one conversation. Login and identity commands can reuse owned tabs. Site accounts follow the selected browser profile. Different conversations have separate tab ownership and can still share the profile's cookies.

## Development

Use Node 24 and run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. The build checks snapshot integrity, exported methods, command metadata and the page calls used by the snapshot. Offline fixture tests do not prove that live sites still work.

## OpenCLI updates

[OpenCLI](https://github.com/jackwener/OpenCLI) is pinned in [upstream.lock.json](upstream.lock.json). The site selection and additional commands live in [scripts/sync.mjs](scripts/sync.mjs). Site modules are copied with their local dependencies. The shared engine is built from upstream TypeScript. Operon supplies the host driver, file handlers and permission policy. Keep local changes outside `upstream/` or in the ordered [patches](patches/).

- Run `npm run sync` to propose an update or pass `-- --ref <commit>` to select one.
- Run `npm run sync -- --locked --check` to reproduce the pin. Add `--source /path/to/OpenCLI` to work offline.
- Review the diff including permissions, all new writes, browser methods, network and file access. Patch conflicts require human review. The weekly workflow pushes a review branch and includes a link to create a PR in its job summary. It cannot sign releases.

## Signed distribution

Use a fresh version in package.json and its lockfile, commit the reviewed source, and run `npm run prepare:release`. The Ed25519 private key is supplied as a file via OPERON_ADAPTER_SIGNING_KEY or the maintainer's local configuration. Never commit it. Publish only the three files in dist/ at the root of the **dist-v1** branch. Keep that branch fast-forward only. The signed manifest covers the source commit, version, protocol and both SHA-256 hashes. The corresponding public key is pinned in Operon.

Operon checks the channel when a browser backend is enabled. A failed download or invalid signature leaves the last verified installation available. A running REPL keeps its current module until the kernel is restarted. To restore older code, review it and sign it under a new, higher version.

## License

Operon code is [AGPL-3.0](LICENSE). The OpenCLI snapshot and adapted portions retain the [Apache-2.0 license](upstream/LICENSE). Changes to upstream sources are recorded by the sync script and patches. The runtime includes third-party licenses.
