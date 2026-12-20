# How to calculate percentage pay in trucking

**Short answer:** percentage pay = the amount your percent applies to × your percent. On a $3,000 line haul at 25%, you earn $750. The important part is *what* the percent applies to: line haul only, or line haul plus fuel surcharge and accessorials. Your contract decides.

## Formula

```text
pay = base × percent ÷ 100
base = line haul [+ fuel surcharge] [+ accessorials]   (brackets = only if your contract says so)
```

## Worked example

A load pays $3,000 line haul, $400 fuel surcharge and $150 detention. Your percent is 25%.

| What your percent applies to | Base | Your pay |
| --- | ---: | ---: |
| Line haul only | $3,000 | $750.00 |
| Line haul + fuel surcharge | $3,400 | $850.00 |
| Line haul + fuel surcharge + detention | $3,550 | $887.50 |

Same load, same percent, a $137.50 difference. Ask which row is yours before you sign.

## Common mistakes

- **Using the load total from a load board instead of the line haul.** Many carriers pay the percent on line haul only.
- **Not seeing the rate confirmation.** If you never see the rate con, you cannot check the base. Ask for it or for a line-by-line settlement.
- **Forgetting accessorials.** Detention, layover, stop pay and TONU may be paid at your percent, as a flat amount, or not at all.

## Check it in code

```js
import { percentagePay } from 'trucker-pay';
percentagePay({ lineHaul: 3000, percent: 25, fuelSurcharge: 400, accessorials: 150 });
// { base: 3000, pay: 750, loadTotal: 3550 }
```

## Related

- [Percentage pay vs cents per mile](cents-per-mile.md)
- [Line haul vs fuel surcharge](fuel-surcharge.md)
- Online calculator: [percentage pay calculator](https://tdh.amplyfai1.com/en/tools/percentage-pay/?utm_source=github&utm_medium=docs&utm_campaign=percentage-pay)
- Long read: [How to calculate percentage pay](https://tdh.amplyfai1.com/en/blog/how-to-calculate-percentage-pay-trucking/?utm_source=github&utm_medium=docs&utm_campaign=percentage-pay)

<!-- app-links:percentage-pay -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=percentage-pay) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-percentage-pay) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dpercentage-pay).
<!-- /app-links -->
