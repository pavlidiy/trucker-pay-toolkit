# How to calculate detention pay

**Short answer:** detention pay = (hours at the facility − free hours) × hourly rate. Free time is often 2 hours, and billing is often in quarter hours, but the rate confirmation decides both. Arrive 8:00, leave 13:48, 2 free hours, $50/hour: 3.75 billable hours = $187.50.

## Formula

```text
billable hours = (departure − arrival) − free hours, rounded down to the billing increment
detention pay  = billable hours × hourly rate   (capped if the contract has a maximum)
```

## Worked example

| Item | Value |
| --- | --- |
| Arrival (check-in) | 08:00 |
| Departure (check-out) | 13:48 |
| Time on site | 5.8 hours |
| Free time | 2 hours |
| Over free time | 3.8 hours |
| Billable, quarter-hour increments | 3.75 hours |
| Rate | $50/hour |
| **Detention** | **$187.50** |

With full-hour increments the same stop bills 3 hours = $150.

## How company drivers and percentage drivers get it

The broker or shipper pays detention to the carrier. What reaches the driver depends on the carrier: a flat hourly amount, your percent of the detention billed, or nothing. Ask for the written policy.

## How to prove detention

1. Record arrival time at check-in, not when you reach the door.
2. Get in and out times written on the bill of lading (BOL) or signed by the facility.
3. Tell dispatch or the broker when free time is about to end. Many brokers require notice to approve detention.
4. Keep timestamped photos or GPS records as backup.

## Check it in code

```js
import { detentionPay, hoursBetween } from 'trucker-pay';
const hours = hoursBetween('2026-03-02T08:00:00Z', '2026-03-02T13:48:00Z'); // 5.8
detentionPay({ hoursOnSite: hours, freeHours: 2, hourlyRate: 50, incrementHours: 0.25 });
// { billableHours: 3.75, pay: 187.5 }
```

## Related

- [Layover pay](layover-pay.md) · [TONU](tonu.md) · [Stop pay](stop-pay.md)
- Online calculator: [detention calculator](https://tdh.amplyfai1.com/en/tools/detention/?utm_source=github&utm_medium=docs&utm_campaign=detention-pay)
- Long read: [How to calculate detention pay](https://tdh.amplyfai1.com/en/blog/how-to-calculate-detention-pay/?utm_source=github&utm_medium=docs&utm_campaign=detention-pay)

<!-- app-links:detention-pay -->
---

**Do this for every load automatically.** [Truck Driver Helper](https://tdh.amplyfai1.com/en/?utm_source=github&utm_medium=docs&utm_campaign=detention-pay) calculates pay per load (percent, per mile or per km), keeps detention and other extras, and checks your settlement. Get it on the [App Store](https://apps.apple.com/app/id6758424243?ct=github-detention-pay) or [Google Play](https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Ddocs%26utm_campaign%3Ddetention-pay).
<!-- /app-links -->
