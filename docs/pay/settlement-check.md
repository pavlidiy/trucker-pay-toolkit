# How to check your trucking settlement

**Short answer:** list what you expected for each load (from the rate con and your pay rule), list what the settlement paid, and compare line by line. Then check every deduction. Most short pays are a missing load, a wrong base for the percent, wrong miles, or an extra that was never billed.

## Steps

1. **Collect** every load delivered in the pay period: load number, rate con, miles, extras.
2. **Calculate** your expected pay for each load with your pay rule ([percent](percentage-pay.md) or [per mile](cents-per-mile.md)).
3. **Match** each settlement line to a load by load number.
4. **Flag** any line that differs by more than a cent, and any load that is missing on either side.
5. **Check deductions** against your contract: escrow, insurance, advances, equipment, fees.
6. **Ask in writing** about every flag, with the rate con attached.

## Worked example

| Load | Expected | Paid | Difference | Likely reason |
| --- | ---: | ---: | ---: | --- |
| L1 | $750.00 | $750.00 | $0.00 | OK |
| L2 | $620.50 | $580.50 | −$40.00 | Detention not passed on |
| L3 | $910.00 | missing | −$910.00 | Paperwork not received, or next period |

## Deductions worth a second look

- Escrow: the weekly amount and the balance you have built up.
- Fuel and cash advances: each one should match a receipt or a comcheck.
- Insurance, ELD, trailer, plate and permit charges: each should be in the lease or pay agreement.
- Chargebacks: ask for the reason and the document behind each one.

## Check it in code

```js
import { compareSettlement } from 'trucker-pay';
compareSettlement(
  [{ id: 'L1', amount: 750 }, { id: 'L2', amount: 620.5 }, { id: 'L3', amount: 910 }],
  [{ id: 'L1', amount: 750 }, { id: 'L2', amount: 580.5 }],
);
// [ { id: 'L2', expected: 620.5, paid: 580.5, difference: -40 },
//   { id: 'L3', expected: 910, paid: null, difference: -910 } ]
```

## Related

- [Weekly pay](weekly-pay.md) · [Detention pay](detention-pay.md)
- Long reads: [How to check your trucking settlement](https://tdh.amplyfai1.com/en/blog/how-to-check-your-trucking-settlement/?utm_source=github&utm_medium=docs&utm_campaign=settlement-check), [Owner-operator escrow explained](https://tdh.amplyfai1.com/en/blog/owner-operator-escrow-explained/?utm_source=github&utm_medium=docs&utm_campaign=settlement-check)

<!-- app-links:settlement-check -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=settlement-check) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-settlement-check) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Dsettlement-check).
<!-- /app-links -->
