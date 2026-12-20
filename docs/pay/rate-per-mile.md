# How to calculate rate per mile on a load (including deadhead)

**Short answer:** rate per mile = load rate ÷ miles. Use loaded miles to compare with what brokers quote, and loaded + deadhead miles to see what the truck really earns. $2,000 for 800 loaded miles with 200 empty miles: $2.50 per loaded mile, $2.00 all-in.

## Formulas

```text
loaded rate per mile = rate ÷ loaded miles
all-in rate per mile = rate ÷ (loaded miles + deadhead miles)
```

## Worked example: two loads compared

| | Load A | Load B |
| --- | ---: | ---: |
| Rate | $2,000 | $1,700 |
| Loaded miles | 800 | 700 |
| Deadhead miles | 200 | 20 |
| Loaded rate per mile | $2.50 | $2.43 |
| All-in rate per mile | $2.00 | $2.36 |

Load A looks better on the board. Load B earns more per mile driven.

## Which rate to use

- **Fuel surcharge:** compare loads either both with or both without fuel surcharge.
- **Miles:** use the same mile source for every load (your routing app or practical miles), not the broker's number for one and yours for another.
- **Your floor:** compare the all-in rate with your [break-even rate](break-even-rate.md).

## Check it in code

```js
import { ratePerMile } from 'trucker-pay';
ratePerMile(1700, 700, 20); // { loadedRatePerMile: 2.43, allInRatePerMile: 2.36, totalMiles: 720 }
```

## Related

- [Deadhead cost](deadhead.md) · [Break-even rate](break-even-rate.md)
- Long read: [How to calculate rate per mile](https://tdh.amplyfai1.com/en/blog/how-to-calculate-rate-per-mile/?utm_source=github&utm_medium=docs&utm_campaign=rate-per-mile)

<!-- app-links:rate-per-mile -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=rate-per-mile) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-rate-per-mile) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Drate-per-mile).
<!-- /app-links -->
