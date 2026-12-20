# trucker-pay-mcp

An [MCP](https://modelcontextprotocol.io) server that gives AI assistants exact truck driver pay math: percentage pay, cents per mile, percent vs per-mile comparison, detention, rate per mile with deadhead, fuel surcharge, weekly pay, settlement check, owner-operator cost per mile, break-even rate and lease comparison. It also explains 24 trucking pay terms in 11 languages and summarizes FMCSA hours-of-service limits.

Every tool is a read-only calculation or lookup. Nothing is stored, and no account or API key is needed.

## Use it

**Hosted (no install):** `https://tdh.amplyfai1.com/mcp` (Streamable HTTP, stateless). Add it as a custom connector or remote MCP server in your assistant.

**Local (stdio):** add this to your MCP client config (Claude Desktop, Cursor, VS Code, Windsurf...):

```json
{
  "mcpServers": {
    "trucker-pay": { "command": "npx", "args": ["-y", "trucker-pay-mcp"] }
  }
}
```

**MCP Registry:** listed as `io.github.pavlidiy/trucker-pay` in the official [MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.pavlidiy/trucker-pay) (metadata in [`server.json`](server.json)).

Then ask things like "I get 28% of a $3,400 load with $420 fuel surcharge, what do I make?" or "Is 30% better than 62 cents a mile on a 1,150-mile load paying $2,600?".

## Tools

| Tool | What it does |
| --- | --- |
| `calculate_percentage_pay` | Percentage pay for a load |
| `calculate_mileage_pay` | Mileage pay (cents per mile or per km) |
| `compare_percentage_and_mileage_pay` | Compare percentage pay with per-mile pay |
| `calculate_detention_pay` | Detention pay |
| `calculate_rate_per_mile` | Rate per mile of a load (with deadhead) |
| `calculate_fuel_surcharge` | Fuel surcharge |
| `calculate_weekly_pay` | Weekly gross and net pay |
| `check_settlement` | Check a settlement for short pay |
| `calculate_cost_per_mile` | Owner-operator cost per mile |
| `calculate_break_even_rate` | Break-even rate for a load |
| `compare_lease_options` | Compare owner-operator lease options |
| `convert_pay_units` | Convert miles/km and per-mile/per-km rates |
| `lookup_trucking_term` | Look up a trucking pay term |
| `get_hours_of_service_limits` | U.S. hours-of-service limits (FMCSA) |

Results come back as plain text and as `structuredContent` that matches each tool's `outputSchema`.

## Protocol support

Dual-era: MCP **2026-07-28** (stateless, per-request `_meta`, `server/discover`, header validation) and the `initialize`-based revisions **2025-11-25, 2025-06-18, 2025-03-26** and 2024-11-05. Tested with the official TypeScript clients v1 and v2 over Streamable HTTP and stdio.

## Host it yourself

`handleHttp` works on any Fetch API runtime (Cloudflare Workers, Deno, Bun, Node 18+):

```js
import { handleHttp } from 'trucker-pay-mcp';

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/mcp') return handleHttp(request);
    return new Response('Not found', { status: 404 });
  },
};
```

Options: `allowedOrigins` (browser origins allowed to call the endpoint; server-to-server calls without an `Origin` header are always allowed), `maxBodyBytes` (default 64 KB) and `attribution: false` to drop the one-line credit under each result. The stdio binary takes `--no-attribution`.

## Notes

- Amounts are in dollars. Results are estimates from the numbers given: the contract or rate confirmation decides actual pay. Not tax, legal or financial advice.
- Hours-of-service data is a summary of 49 CFR 395 with links to FMCSA. The regulation is the authority.
- Formulas: [trucker-pay](https://www.npmjs.com/package/trucker-pay). Source, guides and data: [github.com/pavlidiy/trucker-pay-toolkit](https://github.com/pavlidiy/trucker-pay-toolkit). Code MIT, data CC BY 4.0.

---

Want this done for every load, on your phone? **[Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=npm&utm_medium=readme&utm_campaign=trucker-pay-mcp)**: [App Store](https://apps.apple.com/app/id6758424243?ct=npm-mcp) · [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dnpm%26utm_medium%3Dreadme%26utm_campaign%3Dtrucker-pay-mcp).
