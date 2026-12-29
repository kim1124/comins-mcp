# Connect a host

## Requirements

You need Node.js 22 or later, npm with `npx`, and an AI coding host that can launch a local stdio MCP server.

Open a terminal in your app and follow the instructions for your host. Each command registers a server named `comins`. The host launches it when it connects.

## Register and configure by host

### Claude Code

```sh
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list
```

The default scope is local to your project. Look for `comins` in the list. Open Claude Code in the same project and use `/mcp` to check its connection.

For manual project configuration, add the entry to `.mcp.json` at the project root and approve it when prompted.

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

Official docs: [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)

### Codex

```sh
codex mcp add comins -- npx -y comins-mcp
codex mcp list
```

The list confirms that `comins` is configured. Open a new Codex session and use `/mcp` to check the server and its tools.

For manual configuration, add this table to `~/.codex/config.toml` or to `.codex/config.toml` in a trusted project.

```toml
[mcp_servers.comins]
command = "npx"
args = ["-y", "comins-mcp"]
```

Official docs: [Codex MCP docs](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

### OpenCode 2.x

```sh
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

Run the list command from the same project and look for `comins` and its connection status.

For manual configuration, add the entry to the project's `opencode.json` or `opencode.jsonc`. OpenCode 1.x users can follow the configuration mapping in the migration guide.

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

Official docs: [OpenCode MCP docs](https://opencode.ai/docs/mcp-servers#local) · [OpenCode migration guide](https://opencode.ai/docs/migrate-v1/#mcp-servers)

## Configuration scope and merging

- **Claude Code:** The default CLI scope is local to your project; manual project configuration uses `.mcp.json` at the project root and requires approval when prompted.
- **Codex:** Manual configuration goes in `~/.codex/config.toml` or `.codex/config.toml` in a trusted project.
- **OpenCode 2.x:** Manual configuration goes in `opencode.json` or `opencode.jsonc` in the project.

When editing a configuration file that already exists, merge the `comins` entry into it. In every host, the first successful tool call confirms that the server can answer.

## Windows

If the host cannot find `npx`, make it available on the host's `PATH` or configure its absolute path. On native Windows, if the host cannot launch `npx` directly, use `cmd.exe` with the arguments `["/c", "npx", "-y", "comins-mcp"]`. In OpenCode 2.x, set `"command": ["cmd.exe", "/c", "npx", "-y", "comins-mcp"]`.

## Pin and update the server version

The examples leave the server version out, so `npx` can reuse a copy already installed in the project. Write `comins-mcp@latest` to request the latest release, or a published version such as `comins-mcp@0.2.2` to keep every machine on the same one. The README Quick Start needs server 0.2.3 or later because 0.2.2 does not include Table 0.2.7. This is the server version. The version sent to `comins_resolve` is the library version in your app.

To update a pinned server, change that version in the host configuration. Restart the host, check the connection, and repeat the first lookup for your app's version.

The documentation bundles ship with the server package. npm shows the README from the published package, so repository README edits reach npm with a new release. [npm package README docs](https://docs.npmjs.com/about-package-readme-files/)
