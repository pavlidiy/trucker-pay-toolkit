# ChatGPT plugin package

Files for submitting the trucker-pay MCP server to the ChatGPT plugin directory
(platform.openai.com → Plugins → Upload new or existing plugin).

- `plugin.json`: Agent Plugins manifest with the OpenAI listing, review and publication settings.
- `mcp.json`: the remote MCP server, `https://tdh.amplyfai1.com/chatgpt/mcp` (no auth; tool results without the attribution line).
- `assets/logo.png`: 512×512 icon.

Build the ZIP from this folder: `cd chatgpt-plugin && zip -r ../truck-driver-helper-chatgpt.zip plugin.json mcp.json assets`.
`demo_recording_url` must be filled before the MCP review.
