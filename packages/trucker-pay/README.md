# trucker-pay

Zero-dependency TypeScript formulas for truck driver and owner-operator pay: percentage pay, cents per mile, per km, detention, rate per mile with deadhead, deadhead cost, fuel surcharge, weekly pay, settlement comparison, cost per mile, break-even rate, lease comparison.

```bash
npm install trucker-pay
```

```js
import { percentagePay, mileagePay, detentionPay, ratePerMile, fuelSurcharge, compareSettlement } from 'trucker-pay';

percentagePay({ lineHaul: 3000, percent: 25 });                       // { base: 3000, pay: 750, loadTotal: 3000 }
mileagePay(2500, 0.62);                                                // 1550
detentionPay({ hoursOnSite: 5.8, freeHours: 2, hourlyRate: 50 });      // { billableHours: 3.75, pay: 187.5 }
ratePerMile(2000, 800, 200);                                           // { loadedRatePerMile: 2.5, allInRatePerMile: 2, totalMiles: 1000 }
fuelSurcharge({ dieselPrice: 3.85, basePrice: 1.25, mpg: 6, miles: 1000 }); // { perMile: 0.43, total: 430 }
```

| Function | What it returns |
| --- | --- |
| `percentagePay` | Pay for one load at a percent, with or without fuel surcharge and accessorials |
| `mileagePay` | Miles (or km) × rate |
| `equivalentPercent`, `equivalentRatePerMile` | Convert between percent and per-mile pay on a load |
| `milesToKm`, `kmToMiles`, `perMileToPerKm`, `perKmToPerMile` | Unit conversions |
| `detentionPay`, `hoursBetween` | Billable detention hours and pay |
| `ratePerMile`, `deadheadCost` | Loaded and all-in rate per mile, cost of empty miles |
| `fuelSurcharge` | (diesel − base) ÷ mpg, per mile and per load |
| `weeklyPay` | Gross, deductions, net |
| `compareSettlement` | Lines that were short-paid or missing |
| `costPerMile`, `breakEvenRate`, `compareLeases` | Owner-operator economics |
| `equivalentHourly` | Mileage week as an hourly rate |

Every formula is explained with a worked example in the [docs](https://github.com/pavlidiy/trucker-pay-toolkit/tree/main/docs).

Want this done for every load, on your phone? **[Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=npm&utm_medium=readme&utm_campaign=trucker-pay)**: [App Store](https://apps.apple.com/app/id6758424243?ct=npm) · [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dnpm%26utm_medium%3Dreadme).

MIT © Amplyfai One LLC. Not legal, tax or financial advice.
