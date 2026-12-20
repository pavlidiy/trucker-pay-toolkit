# How to find your break-even rate as an owner-operator

**Short answer:** break-even rate for a load = your cost per mile × (loaded miles + deadhead miles). At $1.45 per mile, a 600-mile load with 100 empty miles must pay at least $1,015, which is $1.69 per loaded mile. Add the profit you want per mile on top.

## Formula

```text
minimum rate               = (cost per mile + target profit per mile) × (loaded + deadhead miles)
minimum per loaded mile    = minimum rate ÷ loaded miles
```

## Worked example

| | Break-even | With $0.30/mile profit |
| --- | ---: | ---: |
| Cost per mile | $1.45 | $1.45 |
| Profit per mile | $0 | $0.30 |
| Loaded + deadhead miles | 600 + 100 | 600 + 100 |
| **Minimum rate** | **$1,015** | **$1,225** |
| Per loaded mile | $1.69 | $2.04 |

When a broker offers $1.90 per loaded mile on this lane, you cover costs but miss your profit target.

## Tips

- Recalculate your [cost per mile](owner-operator-cost-per-mile.md) every month; fuel and miles change it.
- A low-paying load can still make sense if it moves you to a much better lane. Look at the two loads together.

## Check it in code

```js
import { breakEvenRate } from 'trucker-pay';
breakEvenRate({ costPerMile: 1.45, loadedMiles: 600, deadheadMiles: 100, targetProfitPerMile: 0.3 });
// { minimumRate: 1225, minimumRatePerLoadedMile: 2.04 }
```

## Related

- [Owner-operator cost per mile](owner-operator-cost-per-mile.md) · [Rate per mile](rate-per-mile.md)

<!-- app-links:break-even-rate -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=break-even-rate) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-break-even-rate) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dbreak-even-rate).
<!-- /app-links -->
