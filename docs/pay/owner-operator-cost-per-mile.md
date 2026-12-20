# Owner-operator cost per mile

**Short answer:** cost per mile = fixed costs per week ÷ miles per week + variable costs per mile. With $1,200 a week in fixed costs, $0.95 per mile in variable costs and 2,400 miles a week, your cost is $1.45 per mile. Every load has to pay more than that per mile driven, deadhead included.

## Formula

```text
fixed per mile = fixed costs per week ÷ all miles per week (loaded + empty)
cost per mile  = fixed per mile + variable costs per mile
```

## What goes where

| Fixed (per week, whether you drive or not) | Variable (per mile driven) |
| --- | --- |
| Truck and trailer payments | Fuel |
| Insurance | Maintenance and repairs |
| Plates, permits, registrations | Tires |
| Phone, apps, ELD subscription | Tolls |
| Parking, accounting | Fees per load (factoring, if any) |

## Worked example (example numbers)

| Item | Value |
| --- | ---: |
| Fixed costs per week | $1,200 |
| Miles per week | 2,400 |
| Fixed per mile | $0.50 |
| Variable per mile (fuel $0.70 + maintenance $0.15 + tires $0.05 + tolls $0.05) | $0.95 |
| **Cost per mile** | **$1.45** |
| Cost per week | $3,480 |

Drive fewer miles and the fixed part per mile goes up: at 2,000 miles a week, the same truck costs $1.55 per mile.

## Check it in code

```js
import { costPerMile } from 'trucker-pay';
costPerMile({ fixedPerWeek: 1200, variablePerMile: 0.95, milesPerWeek: 2400 });
// { fixedPerMile: 0.5, costPerMile: 1.45, costPerWeek: 3480 }
```

## Related

- [Break-even rate](break-even-rate.md) · [Deadhead cost](deadhead.md) · [Lease percentages](lease-percentages.md)
- Long read: [Owner-operator cost per mile](https://tdh.amplyfai1.com/en/blog/owner-operator-cost-per-mile/?utm_source=github&utm_medium=docs&utm_campaign=owner-operator-cost-per-mile)

<!-- app-links:owner-operator-cost-per-mile -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=owner-operator-cost-per-mile) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-owner-operator-cost-per-mile) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Downer-operator-cost-per-mile).
<!-- /app-links -->
