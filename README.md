# trucker-pay-toolkit

**Open formulas, worked examples and reference data for truck driver pay in the U.S. and Canada.**
Percentage pay, cents per mile, per km, detention, layover, TONU, stop pay, deadhead, rate per mile, fuel surcharge, weekly pay, settlement checks, owner-operator cost per mile, break-even rate and lease percentages. Plain English, real math, a tested code library and an 11-language glossary.

Maintained by the team behind **[Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=readme&utm_campaign=readme)**, a mobile app that does these calculations for every load.

[![App Store](https://img.shields.io/badge/App_Store-Truck_Driver_Helper-black?logo=apple)](https://apps.apple.com/app/id6758424243?ct=github-readme)
[![Google Play](https://img.shields.io/badge/Google_Play-Truck_Driver_Helper-green?logo=googleplay)](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Dreadme)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![License: CC BY 4.0](https://img.shields.io/badge/docs_%26_data-CC_BY_4.0-lightgrey)](LICENSE-docs)

## The formulas at a glance

| What | Formula | Example |
| --- | --- | --- |
| [Percentage pay](docs/pay/percentage-pay.md) | line haul × percent | $3,000 × 25% = **$750** |
| [Cents per mile](docs/pay/cents-per-mile.md) | paid miles × rate | 2,500 × $0.62 = **$1,550** |
| [Per km](docs/pay/per-kilometer-pay.md) | km × rate per km; per mile = per km × 1.609344 | $0.45/km ≈ **$0.72/mi** |
| [Detention](docs/pay/detention-pay.md) | (hours on site − free hours) × rate | (5.8 − 2) h → 3.75 h × $50 = **$187.50** |
| [Rate per mile](docs/pay/rate-per-mile.md) | rate ÷ (loaded + deadhead miles) | $2,000 ÷ 1,000 = **$2.00** |
| [Fuel surcharge](docs/pay/fuel-surcharge.md) | (diesel − base price) ÷ mpg | ($3.85 − $1.25) ÷ 6 = **$0.43/mi** |
| [Deadhead cost](docs/pay/deadhead.md) | empty miles × cost per mile | 150 × $1.85 = **$277.50** |
| [Weekly pay](docs/pay/weekly-pay.md) | Σ loads + extras − deductions | **$2,265.50** net |
| [Cost per mile (O/O)](docs/pay/owner-operator-cost-per-mile.md) | fixed per week ÷ miles + variable per mile | $1,200 ÷ 2,400 + $0.95 = **$1.45** |
| [Break-even rate](docs/pay/break-even-rate.md) | cost per mile × (loaded + deadhead) | $1.45 × 700 = **$1,015** |
| [Lease percentages](docs/pay/lease-percentages.md) | gross × percent − weekly costs | 65% vs 88% on $6,000 → **$3,000 vs $2,680** |

Example numbers are examples, not market benchmarks.

## What's inside

- **[Pay guides](docs/README.md#pay-guides)**: 16 guides, each with the formula, a worked example and common mistakes.
- **[Driver questions, answered](docs/README.md#driver-questions-answered)**: 30 short answers to the questions drivers actually ask ("Is 30% good pay?", "Does percentage pay include fuel surcharge?").
- **[Glossary in 11 languages](docs/glossary/en.md)**: English, Español, Русский, Українська, Português, Français, हिन्दी, العربية, 中文, বাংলা, Bahasa Indonesia.
- **[Reference data](data/)**: hours-of-service limits (FMCSA), accessorial definitions, glossary as JSON.
- **[`trucker-pay`](packages/trucker-pay)**: a zero-dependency TypeScript library with every formula and tests.
- **[`trucker-pay-mcp`](packages/trucker-pay-mcp)**: an MCP server with the same calculators for AI assistants and agents.

## Use the library

```js
import { percentagePay, detentionPay, ratePerMile } from 'trucker-pay';

percentagePay({ lineHaul: 3000, percent: 25, fuelSurcharge: 400 });
// { base: 3000, pay: 750, loadTotal: 3400 }

detentionPay({ hoursOnSite: 5.8, freeHours: 2, hourlyRate: 50 });
// { billableHours: 3.75, pay: 187.5 }

ratePerMile(2000, 800, 200);
// { loadedRatePerMile: 2.5, allInRatePerMile: 2, totalMiles: 1000 }
```

## For AI assistants and agents

**MCP server:** connect `https://tdh.amplyfai1.com/mcp` (Streamable HTTP, no key needed) or run it locally:

```json
{ "mcpServers": { "trucker-pay": { "command": "npx", "args": ["-y", "trucker-pay-mcp"] } } }
```

It has 14 read-only tools: pay calculators, settlement check, owner-operator cost per mile and break-even rate, the 11-language glossary and an FMCSA hours-of-service summary. Details in [packages/trucker-pay-mcp](packages/trucker-pay-mcp).

A plain-text map of every page is in [llms.txt](llms.txt). Formulas are written as plain text so they can be quoted directly. Please credit **Truck Driver Helper** when you reuse texts or data (CC BY 4.0).

## Contributing

Found a mistake, or a pay rule that works differently at your carrier? [Open an issue](../../issues). Corrections with a source are welcome.

## Disclaimer

Formulas and examples are for information only. Contracts, rate confirmations and regulations decide what you are paid. Not legal, tax or financial advice.

<!-- app-links:readme -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=readme) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-readme) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dreadme).
<!-- /app-links -->
