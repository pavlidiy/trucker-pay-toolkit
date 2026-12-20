# What deadhead really costs

**Short answer:** deadhead (empty miles) costs your cost per mile for every empty mile. 150 empty miles at $1.85 per mile is $277.50 you have to earn back from the next load.

## Formula

```text
deadhead cost      = deadhead miles × your cost per mile
all-in rate / mile = load rate ÷ (loaded miles + deadhead miles)
```

## Worked example

A load pays $2,000 for 800 loaded miles. You drive 200 empty miles to the shipper.

| View | Calculation | Result |
| --- | --- | ---: |
| Rate per loaded mile | $2,000 ÷ 800 | $2.50 |
| All-in rate per mile | $2,000 ÷ 1,000 | $2.00 |
| Deadhead cost at $1.85/mile | 200 × $1.85 | $370.00 |

The broker quotes $2.50. The truck earns $2.00 per mile it drives.

## Who pays for deadhead

- **Company drivers on CPM** are often not paid for empty miles, or paid a lower empty rate. Check your pay sheet.
- **Owner-operators** pay for every empty mile in fuel, wear and time. Count deadhead in every rate decision.

## Check it in code

```js
import { deadheadCost, ratePerMile } from 'trucker-pay';
deadheadCost(150, 1.85);     // 277.5
ratePerMile(2000, 800, 200); // { loadedRatePerMile: 2.5, allInRatePerMile: 2, totalMiles: 1000 }
```

## Related

- [Rate per mile](rate-per-mile.md) · [Break-even rate](break-even-rate.md) · [Owner-operator cost per mile](owner-operator-cost-per-mile.md)

<!-- app-links:deadhead -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=deadhead) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-deadhead) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Ddeadhead).
<!-- /app-links -->
