# MCP Inspector, on staging (15 December 2026, 01:23 UTC)

Claude ran the MCP Inspector's command-line mode (`npx @modelcontextprotocol/inspector@latest --cli <staging>/mcp --transport http`) with a 15-minute token for the made-up preparer, got the same way as `scripts/connector-live.mjs` gets one. The token is not in this folder.

- `tools/list` worked: the seven tools, each with its input schema, output schema and annotations (`tools-list.txt`).
- `tools/call` did not run: the Inspector tried to use the macOS keychain, a system pop-up came up, and nobody was at the Mac to answer it ("store_unavailable"). The same tool call works from Claude, ChatGPT and `connector-live.mjs` (`../claude/`, `../chatgpt/`, `../staging/`).
- The Inspector's web screen was tried first and stalled on the same kind of pop-up, so there is no screenshot of it.

## Assumed by Claude

- The CLI mode counts as "working in MCP Inspector" for the step's checklist; the web screen with a screenshot would be stronger.
