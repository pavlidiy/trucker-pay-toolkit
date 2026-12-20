# Line haul vs fuel surcharge, and how fuel surcharge is calculated

**Short answer:** a load's rate has two main parts: line haul (pay for moving the freight) and fuel surcharge (FSC, pay for fuel above a base price). A common FSC formula is (diesel price − base price) ÷ truck mpg, per mile. With diesel at $3.85, a $1.25 base and 6 mpg, FSC is $0.43 per mile, or $430 on a 1,000-mile load.

## Formulas

```text
fuel surcharge per mile = (diesel price − base price) ÷ mpg     (0 if diesel ≤ base)
fuel surcharge on load  = fuel surcharge per mile × miles
load total              = line haul + fuel surcharge + accessorials
```

Contracts usually name the diesel price source (often the weekly U.S. or regional average from the U.S. Energy Information Administration, EIA) and the day of the week it is read. Many use a printed table instead of the formula.

## Worked example

| Item | Value |
| --- | ---: |
| Diesel price (weekly average) | $3.85 |
| Base (peg) price | $1.25 |
| MPG in the table | 6 |
| FSC per mile | $0.43 |
| Miles | 1,000 |
| **FSC on the load** | **$430** |

## Why percentage drivers should care

If your percent applies to line haul only, a load booked as "$3,000 all-in" may be split by the carrier into, say, $2,570 line haul + $430 FSC. At 25% that is $642.50 instead of $750. Ask how loads are split, and see the rate con.

## Check it in code

```js
import { fuelSurcharge } from 'trucker-pay';
fuelSurcharge({ dieselPrice: 3.85, basePrice: 1.25, mpg: 6, miles: 1000 }); // { perMile: 0.43, total: 430 }
```

## Sources

- [EIA weekly retail on-highway diesel prices](https://www.eia.gov/petroleum/gasdiesel/)

## Related

- [Percentage pay](percentage-pay.md) · [Rate per mile](rate-per-mile.md)
- Long read: [Line haul vs fuel surcharge](https://tdh.amplyfai1.com/en/blog/line-haul-vs-fuel-surcharge/?utm_source=github&utm_medium=docs&utm_campaign=fuel-surcharge)

<!-- app-links:fuel-surcharge -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=fuel-surcharge) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-fuel-surcharge) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dfuel-surcharge).
<!-- /app-links -->
