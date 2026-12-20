# Cents per mile (CPM) pay: how to calculate it and compare it with percentage pay

**Short answer:** CPM pay = paid miles × rate per mile. 2,500 paid miles at $0.62 = $1,550. To compare with a percent offer, turn one into the other on the same load.

## Formulas

```text
pay = paid miles × rate per mile
percent that pays the same = (miles × rate per mile) ÷ line haul × 100
rate per mile that pays the same = line haul × percent ÷ 100 ÷ miles
```

## Worked example

A load: 1,000 miles, $2,400 line haul.

- At $0.60 per mile you earn $600.
- $600 is 25% of $2,400, so on this load 25% and $0.60/mile pay the same.
- On a load that pays $3,000 for the same 1,000 miles, 25% pays $750 and $0.60 still pays $600.

Percentage pay rises and falls with the freight rate. CPM pay stays the same per mile whatever the load pays.

## Which miles are paid

Carriers pay on different mile types. The same trip can be:

| Mile type | Example trip | Pay at $0.60 |
| --- | ---: | ---: |
| Practical (route) miles | 1,000 | $600.00 |
| Household Goods (HHG / short) miles | 940 | $564.00 |

A 6% gap like this costs $36 on one load. Ask which mile type the carrier uses, and compare with your odometer or GPS.

## Check it in code

```js
import { mileagePay, equivalentPercent } from 'trucker-pay';
mileagePay(2500, 0.62);              // 1550
equivalentPercent(2400, 1000, 0.6);  // 25
```

## Related

- [Percentage pay](percentage-pay.md) · [Per kilometer pay](per-kilometer-pay.md) · [Weekly pay](weekly-pay.md)
- Online calculator: [cents per mile calculator](https://tdh.amplyfai1.com/en/tools/cents-per-mile/?utm_source=github&utm_medium=docs&utm_campaign=cents-per-mile)
- Long reads: [Percentage pay vs cents per mile](https://tdh.amplyfai1.com/en/blog/percentage-pay-vs-cents-per-mile/?utm_source=github&utm_medium=docs&utm_campaign=cents-per-mile), [Practical vs short miles](https://tdh.amplyfai1.com/en/blog/practical-miles-vs-short-miles/?utm_source=github&utm_medium=docs&utm_campaign=cents-per-mile)

<!-- app-links:cents-per-mile -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=cents-per-mile) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-cents-per-mile) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dcents-per-mile).
<!-- /app-links -->
