# Per kilometer pay (Canada and metric countries)

**Short answer:** pay = paid kilometers × rate per kilometer. 1,800 km at $0.45/km = $810. To compare with a US per-mile offer, multiply the per-km rate by 1.609344: $0.45/km ≈ $0.72/mile.

## Formulas

```text
pay = kilometers × rate per km
1 mile = 1.609344 km
rate per mile = rate per km × 1.609344
rate per km = rate per mile ÷ 1.609344
```

## Quick conversions

| Per km | Per mile |
| ---: | ---: |
| $0.40 | $0.64 |
| $0.45 | $0.72 |
| $0.50 | $0.80 |
| $0.55 | $0.89 |
| $0.60 | $0.97 |

Rounded to the cent. Compare rates in the same currency: a Canadian dollar offer and a US dollar offer are not the same money.

## Worked example

A 2,100 km run at $0.50/km pays $1,050. The same run is about 1,305 miles, and $1,050 ÷ 1,305 ≈ $0.80 per mile.

## Check it in code

```js
import { mileagePay, perKmToPerMile, kmToMiles } from 'trucker-pay';
mileagePay(1800, 0.45);  // 810 (the function works for km too)
perKmToPerMile(0.45);    // 0.72
kmToMiles(2100);         // 1304.88
```

## Related

- [Cents per mile](cents-per-mile.md) · [Weekly pay](weekly-pay.md)

<!-- app-links:per-kilometer-pay -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=per-kilometer-pay) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-per-kilometer-pay) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dper-kilometer-pay).
<!-- /app-links -->
