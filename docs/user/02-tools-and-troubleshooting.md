# Tools and troubleshooting

## Tool inputs, responses, and limits

| Tool | Inputs | Response |
| --- | --- | --- |
| `comins_resolve` | Required `version`. Optional `package` defaults to `comins-table` and `framework` to `react`. Each field accepts up to 100 characters. | `status`, `available` and, on success, `contextId`. |
| `comins_search` | Required `contextId` (up to 200 characters) and `query` (1–500 characters). Use a task, symptom, or API name as the query. | `status` and up to five matches with `id`, `title`, and `excerpt`. |
| `comins_read` | Required `contextId` (up to 200 characters) and `id` (1–300 characters). Use a search result ID, API name, or prop name. | `status` and, on success, `body` with the section or declaration. Guide sections include `source`. Declarations include the file and line in the body. |

Read the matching section before using an API. Search results can include similar matches, and the read response can point to other sections with required setup.

Long bodies are cut to keep each rendered text response and serialized structured payload within 20,000 characters. If a response is cut, search for a narrower topic.

## `contextId` rules

- Pass the exact installed version, such as `0.2.7`. Ranges, tags, and paths cannot select a documentation bundle.
- Pass only the `contextId` string returned by `comins_resolve` to `comins_search` and `comins_read`.
- Omitting `package` selects `comins-table`, and omitting `framework` selects `react`.

## Example: Sortable in Vue

For Sortable in Vue, pass these inputs to the three tools, using the `contextId` returned by the first call.

1. `comins_resolve` → `{"package":"comins-sortable","version":"0.1.10","framework":"vue"}`
2. `comins_search` → `{"contextId":"comins-sortable@0.1.10/vue","query":"SortableRoot"}`
3. `comins_read` → `{"contextId":"comins-sortable@0.1.10/vue","id":"SortableRoot"}`

## Status troubleshooting

- **`NEEDS_VERSION`.** Replace a range, tag, path, or empty value with the installed package's exact `version`.
- **`VERSION_NOT_INDEXED`.** Check `available`. For an unlisted version, use that version's own documentation or declarations. The server does not fall back to another version.
- **`UNSUPPORTED`.** The response identifies a feature marked unavailable in that version. Tell the user it is unsupported and avoid inventing a prop or import. The response may include results for other parts of the question.
- **`NO_EVIDENCE`.** If resolve returned it, check the package and framework against `available`. If search or read returned it, try different wording or an exact API name, or use the ID returned by search.
- **Invalid input or unknown `contextId`.** Supply the required `version` if it was omitted. If the context is invalid, call `comins_resolve` again with the same `package`, installed `version`, and `framework`, then copy its `contextId` string. For example: `comins_resolve({ package: "comins-sortable", version: "0.1.10", framework: "vue" })`. If you omit `package` and `framework`, the call selects Table for React.

## Connection troubleshooting

- **Server missing or disconnected.** Run `node --version` and `npx --version` in the environment that launches the host. Check the configuration scope and any project approval, then restart the host. If the host cannot find `npx`, make it available on the host's `PATH` or configure its absolute path. For native Windows, see the [host-specific command](01-connect-a-host.md#windows).
- **Tool missing or skipped.** Check the server in the host, then ask explicitly for the Comins lookup in the [Quick Start example](https://github.com/kim1124/comins-mcp/blob/main/README.md#quick-start).
