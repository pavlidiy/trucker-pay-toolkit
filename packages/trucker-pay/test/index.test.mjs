import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../dist/index.js';

test('percentagePay: line haul only by default', () => {
  const r = p.percentagePay({ lineHaul: 3000, percent: 25, fuelSurcharge: 400, accessorials: 150 });
  assert.deepEqual(r, { base: 3000, pay: 750, loadTotal: 3550 });
});

test('percentagePay: percent of fuel surcharge and accessorials', () => {
  const r = p.percentagePay({
    lineHaul: 3000, percent: 25, fuelSurcharge: 400, accessorials: 150,
    percentOfFuelSurcharge: true, percentOfAccessorials: true,
  });
  assert.equal(r.base, 3550);
  assert.equal(r.pay, 887.5);
});

test('percentagePay rejects bad input', () => {
  assert.throws(() => p.percentagePay({ lineHaul: -1, percent: 25 }), RangeError);
  assert.throws(() => p.percentagePay({ lineHaul: 100, percent: 120 }), RangeError);
});

test('mileage and conversions', () => {
  assert.equal(p.mileagePay(2500, 0.62), 1550);
  assert.equal(p.milesToKm(100), 160.93);
  assert.equal(p.kmToMiles(1000), 621.37);
  assert.equal(p.perMileToPerKm(0.7), 0.43);
  assert.equal(p.perKmToPerMile(0.5), 0.8);
});

test('equivalent percent and rate per mile', () => {
  assert.equal(p.equivalentPercent(2400, 1000, 0.6), 25);
  assert.equal(p.equivalentRatePerMile(2400, 25, 1000), 0.6);
});

test('detentionPay: 2 free hours, quarter-hour increments', () => {
  assert.deepEqual(p.detentionPay({ hoursOnSite: 5.8, hourlyRate: 50 }), { billableHours: 3.75, pay: 187.5 });
  assert.deepEqual(p.detentionPay({ hoursOnSite: 1.5, hourlyRate: 50 }), { billableHours: 0, pay: 0 });
});

test('detentionPay: full hours and cap', () => {
  assert.deepEqual(
    p.detentionPay({ hoursOnSite: 9.9, hourlyRate: 40, incrementHours: 1, maxBillableHours: 6 }),
    { billableHours: 6, pay: 240 },
  );
});

test('hoursBetween', () => {
  assert.equal(p.hoursBetween('2026-03-02T08:00:00Z', '2026-03-02T13:45:00Z'), 5.75);
});

test('ratePerMile with deadhead', () => {
  assert.deepEqual(p.ratePerMile(2000, 800, 200), { loadedRatePerMile: 2.5, allInRatePerMile: 2, totalMiles: 1000 });
});

test('deadheadCost', () => {
  assert.equal(p.deadheadCost(150, 1.85), 277.5);
});

test('fuelSurcharge', () => {
  assert.deepEqual(p.fuelSurcharge({ dieselPrice: 3.85, basePrice: 1.25, mpg: 6, miles: 1000 }), {
    perMile: 0.43, total: 430,
  });
  assert.deepEqual(p.fuelSurcharge({ dieselPrice: 1.1, basePrice: 1.25, mpg: 6 }), { perMile: 0, total: 0 });
});

test('weeklyPay', () => {
  assert.deepEqual(p.weeklyPay({ loads: [750, 620.5, 910], extras: [100], deductions: [75, 40] }), {
    gross: 2380.5, totalDeductions: 115, net: 2265.5,
  });
});

test('compareSettlement finds short pay and missing loads', () => {
  const diff = p.compareSettlement(
    [{ id: 'L1', amount: 750 }, { id: 'L2', amount: 620.5 }, { id: 'L3', amount: 910 }],
    [{ id: 'L1', amount: 750 }, { id: 'L2', amount: 580.5 }],
  );
  assert.deepEqual(diff, [
    { id: 'L2', expected: 620.5, paid: 580.5, difference: -40 },
    { id: 'L3', expected: 910, paid: null, difference: -910 },
  ]);
});

test('costPerMile', () => {
  assert.deepEqual(p.costPerMile({ fixedPerWeek: 1200, variablePerMile: 0.95, milesPerWeek: 2400 }), {
    fixedPerMile: 0.5, costPerMile: 1.45, costPerWeek: 3480,
  });
});

test('breakEvenRate', () => {
  assert.deepEqual(p.breakEvenRate({ costPerMile: 1.45, loadedMiles: 600, deadheadMiles: 100 }), {
    minimumRate: 1015, minimumRatePerLoadedMile: 1.69,
  });
  assert.deepEqual(
    p.breakEvenRate({ costPerMile: 1.45, loadedMiles: 600, deadheadMiles: 100, targetProfitPerMile: 0.3 }),
    { minimumRate: 1225, minimumRatePerLoadedMile: 2.04 },
  );
});

test('compareLeases sorts by net', () => {
  const r = p.compareLeases(6000, [
    { label: '88% you pay fuel', percent: 88, weeklyCosts: 2600 },
    { label: '65% carrier pays fuel', percent: 65, weeklyCosts: 900 },
  ]);
  assert.deepEqual(r.map((x) => [x.label, x.net]), [['65% carrier pays fuel', 3000], ['88% you pay fuel', 2680]]);
});

test('equivalentHourly', () => {
  assert.equal(p.equivalentHourly(2500, 0.6, 60), 25);
});
