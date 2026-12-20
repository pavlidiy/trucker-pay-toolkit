# How to calculate weekly trucker pay

**Short answer:** weekly gross = pay for every load delivered in the pay period + extras (detention, layover, stop pay, tarp pay). Net = gross − deductions. Three loads paying $750, $620.50 and $910 plus $100 detention is $2,380.50 gross; minus $115 in deductions, $2,265.50 net.

## Formula

```text
gross = Σ load pay + Σ extras
net   = gross − Σ deductions
```

## Worked example

Write each load's pay once, the way your carrier calculates it, then add the week.

| Line | Amount |
| --- | ---: |
| Load 1 | $750.00 |
| Load 2 | $620.50 |
| Load 3 | $910.00 |
| Detention | $100.00 |
| **Gross** | **$2,380.50** |
| Escrow | −$75.00 |
| Occupational accident insurance | −$40.00 |
| **Net** | **$2,265.50** |

## Things that shift a week

- **Pay period cut-off.** A load delivered after the cut-off moves to next week's settlement.
- **Paperwork.** Many carriers pay a load only after the BOL is turned in.
- **Advances.** Cash or fuel advances come back as deductions.

## Check it in code

```js
import { weeklyPay } from 'trucker-pay';
weeklyPay({ loads: [750, 620.5, 910], extras: [100], deductions: [75, 40] });
// { gross: 2380.5, totalDeductions: 115, net: 2265.5 }
```

## Related

- [Settlement check](settlement-check.md) · [Percentage pay](percentage-pay.md) · [Cents per mile](cents-per-mile.md)
- Long read: [How to calculate weekly trucker pay](https://tdh.amplyfai1.com/en/blog/how-to-calculate-trucker-weekly-pay/?utm_source=github&utm_medium=docs&utm_campaign=weekly-pay)

<!-- app-links:weekly-pay -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=weekly-pay) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-weekly-pay) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dweekly-pay).
<!-- /app-links -->
