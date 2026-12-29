# Comins MCP

[한국어 가이드](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/README.md) · [English guide](https://github.com/kim1124/comins-mcp/blob/main/docs/user/01-connect-a-host.md) · [Changelog](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md) · [Comins website](https://comins-website.vercel.app/ko/)

<a href="https://comins-website.vercel.app/ko/"><img src="https://raw.githubusercontent.com/kim1124/comins-layout/main/example/public/comins-symbol.svg" width="64" height="64" alt="Comins brand website" /></a>

[![npm version](https://img.shields.io/npm/v/comins-mcp.svg)](https://www.npmjs.com/package/comins-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/kim1124/comins-mcp/blob/main/LICENSE)

`comins-mcp` is a local stdio MCP server for looking up Korean guides and API declarations for the Comins version installed in your app. It ships bundled documentation for `comins-table`, `comins-sortable`, `comins-grid-layout`, and `comins-capture`.

**Keywords:** MCP, Model Context Protocol, stdio, Comins, Korean guides, API declarations, comins-table, comins-sortable, comins-grid-layout, comins-capture, Claude Code, Codex, OpenCode

## What's new in 0.2.3

- Add guides and API declarations for Table 0.2.7, Grid Layout 0.3.2, Sortable 0.1.10, and Capture 0.0.3 while keeping earlier versions available.
- Explain in Grid Layout React and Vue guides (0.3.1, 0.3.2) that `fitWidgetToColumns` keeps the resulting width within `maxW` and shrinks wider widgets.
- List React Server Components as unsupported for Table 0.2.7 (`UNSUPPORTED` for "RSC" and "서버 컴포넌트"; SSR searches return the guide).
- Narrow the Capture 0.0.3 note on a missing `window` to raster output and rebuilt SVG output; unchanged SVG is returned without a `window`.
- Return the Capture browser support section for the installed version, noting raster crop, watermarks, limited element exclusion, and tiled rendering only for certain raster downscales in 0.0.3.

See the [Changelog](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md).

## Installation

You need Node.js 22 or later, npm with `npx`, and an AI coding host that can launch a local stdio MCP server. Open a terminal in your app and register the `comins` server for your host.

```sh
# Claude Code — then open Claude Code in the project and run /mcp
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list

# Codex — then open a new Codex session and run /mcp
codex mcp add comins -- npx -y comins-mcp
codex mcp list

# OpenCode 2.x — check comins and its connection status in the list
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

For manual JSON/TOML configuration, scopes, Windows setup, and version pinning, see [Connect a host](https://github.com/kim1124/comins-mcp/blob/main/docs/user/01-connect-a-host.md).

## Quick Start

Check the installed version of `comins-table` in its `package.json`, or run:

```sh
npm ls comins-table
```

This example looks up **0.2.7**. Use the version installed in your app, and send this prompt in your host:

> Use the comins MCP server to look up comins-table 0.2.7 for React. Search for “컬럼 왼쪽 고정”, read the matching section, and tell me how to pin a column on the left. Include the source. Do not edit any files.

The structured responses below are shortened from local stdio calls (your host may display them as text).

1. `comins_resolve` with `{"version":"0.2.7"}`:

   ```json
   { "status": "OK", "contextId": "comins-table@0.2.7/react" }
   ```

2. `comins_search` with `{"contextId":"comins-table@0.2.7/react","query":"컬럼 왼쪽 고정"}`:

   ```json
   { "status": "OK", "items": [{ "id": "22-column-pinning#column-pinning", "title": "Column Pinning" }] }
   ```

3. `comins_read` with `{"contextId":"comins-table@0.2.7/react","id":"22-column-pinning#column-pinning"}`:

   ```json
   {
     "status": "OK",
     "version": "comins-table@0.2.7",
     "source": "docs/ko/22-column-pinning.md:1 (커밋 aabcc4a)",
     "body": "# Column Pinning > Column Pinning\n\nColumn Pinning은 Body, Header와 Summary가 수평 Scroll될 때 configured Column을 계속 표시합니다. Column 또는 2단계 Header Group에 `pinned: \"left\"` 또는 `pinned: \"right\"`를 지정합니다."
   }
   ```

The `source` path is relative to the `comins-table` repository at that commit. See the [original 0.2.7 guide](https://github.com/kim1124/comins-table/blob/aabcc4a51f4acf2f1d6a53239d92922fc6b3d29f/docs/ko/22-column-pinning.md).

## Supported packages

The table lists what 0.2.3 bundles. Versions up to 0.1.1 include only Table for React.

| npm | version | framework |
| --- | --- | --- |
| `comins-table` | `0.2.3`, `0.2.5`, `0.2.6`, `0.2.7` | `react` |
| `comins-sortable` | `0.1.8`, `0.1.9`, `0.1.10` | `vanilla`, `react`, `vue`, `svelte`, `core` |
| `comins-grid-layout` | `0.3.1`, `0.3.2` | `react`, `vue`, `core` |
| `comins-capture` | `0.0.2`, `0.0.3` | `vanilla`, `react`, `vue`, `svelte` |

The defaults are `comins-table` and `react`. Capture shares one root API across frameworks with different integration examples.

## Tools

| Tool | Inputs | Response |
| --- | --- | --- |
| `comins_resolve` | Required `version`; optional `package`, `framework` | `status`, `available`, and `contextId` on success |
| `comins_search` | Required `contextId`, `query` | `status` and up to five matches (`id`, `title`, `excerpt`) |
| `comins_read` | Required `contextId`, `id` | `status`, `body` on success, and `source` for guide sections |

For field limits, a Vue Sortable example, `contextId` rules, and status or connection troubleshooting, see [Tools and troubleshooting](https://github.com/kim1124/comins-mcp/blob/main/docs/user/02-tools-and-troubleshooting.md).

## Network and privacy

- `npx` can contact the configured npm registry to resolve or download the package and its dependencies. [npm exec docs](https://docs.npmjs.com/cli/v11/commands/npm-exec/)
- The MCP server runs locally over stdio and reads its bundled documentation and declarations. It makes no network requests and does not read or write your app files. The host or user supplies the installed version.
- Your coding host can send prompts, tool arguments, and responses to its configured model provider. The host and provider policies govern that processing.

## Documentation

- Connect a host: [English](https://github.com/kim1124/comins-mcp/blob/main/docs/user/01-connect-a-host.md) · [한국어](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/01-connect-a-host.md)
- Tools and troubleshooting: [English](https://github.com/kim1124/comins-mcp/blob/main/docs/user/02-tools-and-troubleshooting.md) · [한국어](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/02-tools-and-troubleshooting.md)
- Maintainer notes (Korean): [Design](https://github.com/kim1124/comins-mcp/blob/main/docs/design.md) · [Evaluation record](https://github.com/kim1124/comins-mcp/blob/main/docs/evaluation.md)

## Development

Use Node.js 24 or later from a repository checkout. To run the checkout from a host, replace `npx` and its arguments with `node /absolute/path/to/src/server.ts`.

```sh
npm ci
node src/server.ts          # waits for MCP messages on stdio
npm run typecheck
npm test
npm run check:package       # packs, installs into a temp project, and starts the server
```

To run the evaluation self-check, install fixture dependencies and Chromium first:

```sh
npm ci --prefix eval/template && npx playwright install chromium && npm run eval:selfcheck
```

Maintainer commands: `npm run check:latest` compares versions and integrity against npm for all four products; `npm run eval:products` runs 12 questions against `comins-eval-gemma4` in Ollama and saves answers to `.local/eval/products.json` (read the answers directly; pattern matching is only a first pass); rebuild a bundle with `COMINS_ROOT=/path/to/comins npm run bundle -- comins-sortable@0.1.10`.

## License and support

[MIT](https://github.com/kim1124/comins-mcp/blob/main/LICENSE). Bundled documentation and declarations for all four packages are also MIT licensed; notices live in each bundle's `docs/LICENSE` under [bundles](https://github.com/kim1124/comins-mcp/tree/main/bundles).

Report security vulnerabilities privately by following [SECURITY.md](https://github.com/kim1124/comins-mcp/blob/main/SECURITY.md). Only the latest published `0.x` version receives security fixes.
