# comins-mcp

[npm](https://www.npmjs.com/package/comins-mcp)
· [한국어](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/README.md)
· [Comins website](https://comins-website.vercel.app/ko/)
· [Changelog](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md)

## Contents

- [Overview and requirements](#overview-and-requirements)
- [Install and verify the connection](#install-and-verify-the-connection)
- [First question and actual responses](#first-question-and-actual-responses)
- [Tool inputs, responses, and limits](#tool-inputs-responses-and-limits)
- [Troubleshooting](#troubleshooting)
- [Pin and update the server version](#pin-and-update-the-server-version)
- [Network and privacy](#network-and-privacy)
- [Development and verification](#development-and-verification)
- [License](#license)

## Overview and requirements

comins-mcp is a local stdio MCP server for looking up Korean guides and API declarations for the Comins version installed in your app. The table lists what 0.2.3 bundles. Versions up to 0.1.1 include only Table for React.

| npm | version | framework |
| --- | --- | --- |
| `comins-table` | `0.2.3`, `0.2.5`, `0.2.6`, `0.2.7` | `react` |
| `comins-sortable` | `0.1.8`, `0.1.9`, `0.1.10` | `vanilla`, `react`, `vue`, `svelte`, `core` |
| `comins-grid-layout` | `0.3.1`, `0.3.2` | `react`, `vue`, `core` |
| `comins-capture` | `0.0.2`, `0.0.3` | `vanilla`, `react`, `vue`, `svelte` |

The defaults are Table and React. Capture shares one root API across frameworks with different integration examples. For Sortable in Vue, pass these inputs to the three tools, using the context ID returned by the first call.

1. `comins_resolve` → `{"package":"comins-sortable","version":"0.1.10","framework":"vue"}`
2. `comins_search` → `{"contextId":"comins-sortable@0.1.10/vue","query":"SortableRoot"}`
3. `comins_read` → `{"contextId":"comins-sortable@0.1.10/vue","id":"SortableRoot"}`

You need Node.js 22 or later, npm with `npx`, and an AI coding host that can launch a local stdio MCP server.

## Install and verify the connection

Open a terminal in your app and follow the instructions for your host. Each command registers a server named `comins`. The host launches it when it connects.

### Claude Code

```sh
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list
```

The default scope is local to your project. Look for `comins` in the list. Open Claude Code in the same project and use `/mcp` to check its connection. For manual project configuration, add the entry to `.mcp.json` at the project root and approve it when prompted. [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)

```json
{
  "mcpServers": {
    "comins": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "comins-mcp"]
    }
  }
}
```

### Codex

```sh
codex mcp add comins -- npx -y comins-mcp
codex mcp list
```

The list confirms that `comins` is configured. Open a new Codex session and use `/mcp` to check the server and its tools. For manual configuration, add this table to `~/.codex/config.toml` or to `.codex/config.toml` in a trusted project. [Codex MCP docs](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

```toml
[mcp_servers.comins]
command = "npx"
args = ["-y", "comins-mcp"]
```

### OpenCode 2.x

```sh
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

Run the list command from the same project and look for `comins` and its connection status. For manual configuration, add the entry to the project's `opencode.json` or `opencode.jsonc`. OpenCode 1.x users can follow the configuration mapping in the migration guide. [OpenCode MCP docs](https://opencode.ai/docs/mcp-servers#local) · [OpenCode migration guide](https://opencode.ai/docs/migrate-v1/#mcp-servers)

```json
{
  "mcp": {
    "servers": {
      "comins": {
        "type": "local",
        "command": ["npx", "-y", "comins-mcp"]
      }
    }
  }
}
```

When editing a configuration file that already exists, merge the `comins` entry into it. In every host, the first successful tool call confirms that the server can answer.

## First question and actual responses

In your app, check the installed version of `comins-table`. Read the `version` in its installed `package.json`, or use the following command if you use npm.

```sh
npm ls comins-table
```

This example looks up **0.2.7**. Use the version installed in your app when asking for implementation advice. To try a lookup, send this message in the host:

> Use the comins MCP server to look up comins-table 0.2.7 for React. Search for “컬럼 왼쪽 고정”, read the matching section, and tell me how to pin a column on the left. Include the source. Do not edit any files.

The following structured responses are shortened from calls to the local stdio server. Your host may display them as text.

1. Call `comins_resolve` with `{"version":"0.2.7"}`. Copy the returned `contextId` string.

   ```json
   {
     "status": "OK",
     "contextId": "comins-table@0.2.7/react"
   }
   ```

2. Call `comins_search` with `{"contextId":"comins-table@0.2.7/react","query":"컬럼 왼쪽 고정"}`. Take the `id` of the matching section.

   ```json
   {
     "status": "OK",
     "items": [
       {
         "id": "22-column-pinning#column-pinning",
         "title": "Column Pinning"
       }
     ]
   }
   ```

3. Call `comins_read` with `{"contextId":"comins-table@0.2.7/react","id":"22-column-pinning#column-pinning"}`. The guide shows that you can set `pinned: "left"` on the column definition.

   ```json
   {
     "status": "OK",
     "version": "comins-table@0.2.7",
     "source": "docs/ko/22-column-pinning.md:1 (커밋 aabcc4a)",
     "body": "# Column Pinning > Column Pinning\n\nColumn Pinning은 Body, Header와 Summary가 수평 Scroll될 때 configured Column을 계속 표시합니다. Column 또는 2단계 Header Group에 `pinned: \"left\"` 또는 `pinned: \"right\"`를 지정합니다."
   }
   ```

The `source` path is relative to the comins-table repository at that commit. See the [original 0.2.7 guide](https://github.com/kim1124/comins-table/blob/aabcc4a51f4acf2f1d6a53239d92922fc6b3d29f/docs/ko/22-column-pinning.md).

## Tool inputs, responses, and limits

| Tool | Inputs | Response |
| --- | --- | --- |
| `comins_resolve` | Required `version`. Optional `package` defaults to `comins-table` and `framework` to `react`. Each field accepts up to 100 characters. | `status`, `available` and, on success, `contextId`. |
| `comins_search` | Required `contextId` (up to 200 characters) and `query` (1–500 characters). Use a task, symptom, or API name as the query. | `status` and up to five matches with `id`, `title`, and `excerpt`. |
| `comins_read` | Required `contextId` (up to 200 characters) and `id` (1–300 characters). Use a search result ID, API name, or prop name. | `status` and, on success, `body` with the section or declaration. Guide sections include `source`. Declarations include the file and line in the body. |

Pass the exact installed version, such as `0.2.7`. Ranges, tags, and paths cannot select a documentation bundle. Pass only the `contextId` string returned by `comins_resolve` to the next tool.

Read the matching section before using an API. Search results can include similar matches, and the read response can point to other sections with required setup. Long bodies are cut to keep each rendered text response and serialized structured payload within 20,000 characters. If a response is cut, search for a narrower topic.

## Troubleshooting

- **Server missing or disconnected.** Run `node --version` and `npx --version` in the environment that launches the host. Check the configuration scope and any project approval, then restart the host. If the host cannot find `npx`, make it available on the host's `PATH` or configure its absolute path. On native Windows, if the host cannot launch `npx` directly, use `cmd.exe` with the arguments `["/c", "npx", "-y", "comins-mcp"]`.
- **Tool missing or skipped.** Check the server in the host, then ask explicitly for the Comins lookup in the example above.
- **Invalid input or unknown `contextId`.** Supply the required `version` if it was omitted. If the context is invalid, call `comins_resolve` again with the same `package`, installed `version`, and `framework`, then copy its `contextId` string. For example: `comins_resolve({ package: "comins-sortable", version: "0.1.10", framework: "vue" })`. If you omit `package` and `framework`, the call selects Table for React.
- **`NEEDS_VERSION`.** Replace a range, tag, path, or empty value with the installed package's exact `version`.
- **`VERSION_NOT_INDEXED`.** Check `available`. For an unlisted version, use that version's own documentation or declarations. The server does not fall back to another version.
- **`UNSUPPORTED`.** The response identifies a feature marked unavailable in that version. Tell the user it is unsupported and avoid inventing a prop or import. The response may include results for other parts of the question.
- **`NO_EVIDENCE`.** If resolve returned it, check the package and framework against `available`. If search or read returned it, try different wording or an exact API name, or use the ID returned by search.

## Pin and update the server version

The examples leave the server version out, so `npx` can reuse a copy already installed in the project. Write `comins-mcp@latest` to request the latest release, or a version such as `comins-mcp@0.2.3` to keep every machine on the same one. This is the server version. The version sent to `comins_resolve` is the library version in your app.

To update a pinned server, change that version in the host configuration. Restart the host, check the connection, and repeat the first lookup for your app's version. The documentation bundles ship with the server package. npm shows the README from the published package, so repository README edits reach npm with a new release. [npm package README docs](https://docs.npmjs.com/about-package-readme-files/)

## Network and privacy

- `npx` can contact the configured npm registry to resolve or download the package and its dependencies. [npm exec docs](https://docs.npmjs.com/cli/v11/commands/npm-exec/)
- The MCP server runs locally over stdio and reads its bundled documentation and declarations. It makes no network requests and does not read or write your app files. The host or user supplies the installed version.
- Your coding host can send prompts, tool arguments, and responses to its configured model provider. The host and provider policies govern that processing.

## Development and verification

From a checkout of this repository, use Node.js 24 or later.

```sh
npm ci
node src/server.ts
```

The server waits for MCP messages on stdio. To use the checkout in a host, replace the `npx` command and its arguments with `node /absolute/path/to/src/server.ts`.

```sh
npm run typecheck
npm test
npm run check:package
```

The package check packs the project, installs it into a temporary project, and starts the installed server. To run the evaluation self-check, install the fixture dependencies and Chromium first.

```sh
npm ci --prefix eval/template
npx playwright install chromium
npm run eval:selfcheck
```

The [design](https://github.com/kim1124/comins-mcp/blob/main/docs/design.md) and [evaluation record](https://github.com/kim1124/comins-mcp/blob/main/docs/evaluation.md) are in Korean.

For maintainers, `npm run check:latest` contacts npm to compare versions and integrity values for all four products. To rebuild a bundle, point to the directory containing the product repositories.

The local LLM check asks the `comins-eval-gemma4` model in Ollama 12 questions across the four products. It saves the full answers to `.local/eval/products.json`. The pattern match is only a first pass, so read the answers.

```sh
npm run eval:products
```

```sh
COMINS_ROOT=/path/to/comins npm run bundle -- comins-sortable@0.1.10
```

## License

[MIT](https://github.com/kim1124/comins-mcp/blob/main/LICENSE). The bundled documentation for all four packages and declarations are also MIT licensed. The notices are in each bundle's `docs/LICENSE` file. [comins-table 0.2.6 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-table/0.2.6/docs/LICENSE), [comins-table 0.2.7 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-table/0.2.7/docs/LICENSE) · [comins-sortable 0.1.8 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.8/docs/LICENSE), [comins-sortable 0.1.9 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.9/docs/LICENSE), [comins-sortable 0.1.10 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.10/docs/LICENSE) · [comins-grid-layout 0.3.1 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-grid-layout/0.3.1/docs/LICENSE), [comins-grid-layout 0.3.2 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-grid-layout/0.3.2/docs/LICENSE) · [comins-capture 0.0.2 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-capture/0.0.2/docs/LICENSE), [comins-capture 0.0.3 notice](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-capture/0.0.3/docs/LICENSE)
