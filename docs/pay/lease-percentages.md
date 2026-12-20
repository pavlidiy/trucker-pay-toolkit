# Leased owner-operator percentages: 65% vs 75% vs 88%

**Short answer:** a higher percentage is not automatically better. Compare what you keep after the costs each lease puts on you: net = weekly gross × percent − your weekly costs under that lease. On a $6,000 week, 88% with $2,600 of costs nets $2,680, while 65% with $900 of costs nets $3,000.

## Formula

```text
your revenue = weekly gross × percent ÷ 100
your net     = your revenue − weekly costs you pay under this lease
```

## Worked example (example costs)

| Lease | You pay | Weekly costs | Revenue on $6,000 | Net |
| --- | --- | ---: | ---: | ---: |
| 65% | Truck costs only, carrier pays fuel and trailer | $900 | $3,900 | **$3,000** |
| 75% | Truck costs + trailer rental | $1,600 | $4,500 | $2,900 |
| 88% | Truck costs + fuel + trailer + insurance | $2,600 | $5,280 | $2,680 |

Change the costs to yours. The answer flips easily when fuel prices or weekly miles change.

## Questions to ask before signing

- Is the percent on line haul only, or on fuel surcharge and accessorials too?
- Who pays fuel, trailer, insurance, permits, tolls, ELD, and how much is each deduction?
- How much escrow, and when is it returned?
- Can you see every rate confirmation?

## Check it in code

```js
import { compareLeases } from 'trucker-pay';
compareLeases(6000, [
  { label: '65%', percent: 65, weeklyCosts: 900 },
  { label: '75%', percent: 75, weeklyCosts: 1600 },
  { label: '88%', percent: 88, weeklyCosts: 2600 },
]);
// sorted best first: 65% → 3000, 75% → 2900, 88% → 2680
```

## Related

- [Owner-operator cost per mile](owner-operator-cost-per-mile.md) · [Percentage pay](percentage-pay.md) · [Settlement check](settlement-check.md)

<!-- app-links:lease-percentages -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=lease-percentages) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-lease-percentages) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dlease-percentages).
<!-- /app-links -->
