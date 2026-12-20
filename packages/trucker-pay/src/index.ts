/**
 * trucker-pay: plain formulas for truck driver and owner-operator pay.
 *
 * Every function is pure, has no dependencies and returns numbers rounded to cents
 * (or to two decimals for rates). Nothing here is legal, tax or financial advice:
 * always check the numbers against your contract and your rate confirmation.
 *
 * Docs and worked examples: https://github.com/pavlidiy/trucker-pay-toolkit
 * Want this done for every load automatically? Truck Driver Helper: https://tdh.amplyfai1.com/en/
 */

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

function assertNonNegative(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0 (got ${value})`);
  }
}

/** 1 mile = 1.609344 km (exact, international mile). */
export const KM_PER_MILE = 1.609344;

export const milesToKm = (miles: number) => round2(miles * KM_PER_MILE);
export const kmToMiles = (km: number) => round2(km / KM_PER_MILE);

/** A per-mile rate expressed per kilometer, and back. $0.70/mi = $0.43/km. */
export const perMileToPerKm = (ratePerMile: number) => round2(ratePerMile / KM_PER_MILE);
export const perKmToPerMile = (ratePerKm: number) => round2(ratePerKm * KM_PER_MILE);

export interface PercentagePayInput {
  /** Line haul (the freight rate without fuel surcharge and extras), in dollars. */
  lineHaul: number;
  /** Driver's percentage, e.g. 28 for 28%. */
  percent: number;
  /** Fuel surcharge on the load, in dollars. Default 0. */
  fuelSurcharge?: number;
  /** Accessorials (detention, stop pay, TONU...) billed on the load, in dollars. Default 0. */
  accessorials?: number;
  /** Does the driver's percent apply to the fuel surcharge too? Depends on the contract. Default false. */
  percentOfFuelSurcharge?: boolean;
  /** Does the driver's percent apply to accessorials? Default false. */
  percentOfAccessorials?: boolean;
}

export interface PercentagePayResult {
  /** The amount the percent is applied to. */
  base: number;
  /** Driver pay for the load. */
  pay: number;
  /** Total the customer pays for the load (line haul + fuel surcharge + accessorials). */
  loadTotal: number;
}

/**
 * Percentage pay for one load.
 * pay = (line haul [+ fuel surcharge] [+ accessorials]) x percent / 100
 */
export function percentagePay(input: PercentagePayInput): PercentagePayResult {
  const fsc = input.fuelSurcharge ?? 0;
  const acc = input.accessorials ?? 0;
  assertNonNegative('lineHaul', input.lineHaul);
  assertNonNegative('percent', input.percent);
  assertNonNegative('fuelSurcharge', fsc);
  assertNonNegative('accessorials', acc);
  if (input.percent > 100) throw new RangeError('percent must be <= 100');
  const base =
    input.lineHaul + (input.percentOfFuelSurcharge ? fsc : 0) + (input.percentOfAccessorials ? acc : 0);
  return {
    base: round2(base),
    pay: round2((base * input.percent) / 100),
    loadTotal: round2(input.lineHaul + fsc + acc),
  };
}

/** Mileage pay: miles x rate per mile. Works for kilometers too (km x rate per km). */
export function mileagePay(miles: number, ratePerMile: number): number {
  assertNonNegative('miles', miles);
  assertNonNegative('ratePerMile', ratePerMile);
  return round2(miles * ratePerMile);
}

/**
 * The percent that pays the same as a per-mile rate on a given load.
 * percent = (miles x rate per mile) / line haul x 100
 */
export function equivalentPercent(lineHaul: number, miles: number, ratePerMile: number): number {
  assertNonNegative('lineHaul', lineHaul);
  if (lineHaul === 0) throw new RangeError('lineHaul must be > 0');
  return round2(((miles * ratePerMile) / lineHaul) * 100);
}

/**
 * The per-mile rate that pays the same as a percent on a given load.
 * rate per mile = line haul x percent / 100 / miles
 */
export function equivalentRatePerMile(lineHaul: number, percent: number, miles: number): number {
  assertNonNegative('miles', miles);
  if (miles === 0) throw new RangeError('miles must be > 0');
  return round2((lineHaul * percent) / 100 / miles);
}

export interface DetentionInput {
  /** Total hours at the facility (arrival to departure). */
  hoursOnSite: number;
  /** Free hours before detention starts. Often 2, but the rate con decides. Default 2. */
  freeHours?: number;
  /** Detention rate per hour, in dollars. */
  hourlyRate: number;
  /**
   * Billing increment in hours. 0.25 = quarter hours, 1 = only full hours.
   * Billable time is rounded DOWN to the increment. Default 0.25.
   */
  incrementHours?: number;
  /** Maximum billable hours, if the contract caps detention. Default no cap. */
  maxBillableHours?: number;
}

export interface DetentionResult {
  billableHours: number;
  pay: number;
}

/** Detention pay: (hours on site - free hours), rounded down to the increment, x hourly rate. */
export function detentionPay(input: DetentionInput): DetentionResult {
  const free = input.freeHours ?? 2;
  const inc = input.incrementHours ?? 0.25;
  assertNonNegative('hoursOnSite', input.hoursOnSite);
  assertNonNegative('freeHours', free);
  assertNonNegative('hourlyRate', input.hourlyRate);
  if (!(inc > 0)) throw new RangeError('incrementHours must be > 0');
  let billable = Math.max(0, input.hoursOnSite - free);
  billable = Math.floor(billable / inc + 1e-9) * inc;
  if (input.maxBillableHours !== undefined) billable = Math.min(billable, input.maxBillableHours);
  return { billableHours: round2(billable), pay: round2(billable * input.hourlyRate) };
}

/** Hours between two ISO date-times, e.g. hoursBetween('2026-03-02T08:00', '2026-03-02T13:45') = 5.75. */
export function hoursBetween(startIso: string, endIso: string): number {
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError('end must be after start');
  return round2(ms / 3_600_000);
}

export interface RatePerMileResult {
  /** Rate divided by loaded miles only. */
  loadedRatePerMile: number;
  /** Rate divided by loaded + deadhead miles: what the truck really earns per mile driven. */
  allInRatePerMile: number;
  totalMiles: number;
}

/** Rate per mile of a load, with and without deadhead. */
export function ratePerMile(rate: number, loadedMiles: number, deadheadMiles = 0): RatePerMileResult {
  assertNonNegative('rate', rate);
  assertNonNegative('loadedMiles', loadedMiles);
  assertNonNegative('deadheadMiles', deadheadMiles);
  if (loadedMiles === 0) throw new RangeError('loadedMiles must be > 0');
  const total = loadedMiles + deadheadMiles;
  return {
    loadedRatePerMile: round2(rate / loadedMiles),
    allInRatePerMile: round2(rate / total),
    totalMiles: total,
  };
}

/** What empty miles cost: deadhead miles x your cost per mile. */
export function deadheadCost(deadheadMiles: number, costPerMile: number): number {
  assertNonNegative('deadheadMiles', deadheadMiles);
  assertNonNegative('costPerMile', costPerMile);
  return round2(deadheadMiles * costPerMile);
}

export interface FuelSurchargeInput {
  /** Current diesel price per gallon (often the EIA weekly average named in the contract). */
  dieselPrice: number;
  /** Base (peg) price per gallon from the fuel surcharge table in the contract. */
  basePrice: number;
  /** Miles per gallon used by the table, e.g. 6. */
  mpg: number;
  /** Miles on the load (to get the surcharge for the whole load). Default 1 = per mile. */
  miles?: number;
}

export interface FuelSurchargeResult {
  perMile: number;
  total: number;
}

/**
 * Common fuel surcharge formula: (diesel price - base price) / mpg per mile.
 * Zero when diesel is at or below the base price. Contracts may use their own table instead.
 */
export function fuelSurcharge(input: FuelSurchargeInput): FuelSurchargeResult {
  const miles = input.miles ?? 1;
  assertNonNegative('dieselPrice', input.dieselPrice);
  assertNonNegative('basePrice', input.basePrice);
  assertNonNegative('miles', miles);
  if (!(input.mpg > 0)) throw new RangeError('mpg must be > 0');
  const perMileRaw = Math.max(0, (input.dieselPrice - input.basePrice) / input.mpg);
  // Surcharge tables usually quote per-mile surcharge to the cent, so the total uses the rounded rate.
  const perMile = round2(perMileRaw);
  return { perMile, total: round2(perMile * miles) };
}

export interface WeekInput {
  /** Pay for each load (already calculated). */
  loads: number[];
  /** Extras paid to the driver this week (detention, layover, stop pay...). */
  extras?: number[];
  /** Deductions this week (escrow, insurance, fuel advances, equipment...). Positive numbers. */
  deductions?: number[];
}

export interface WeekResult {
  gross: number;
  totalDeductions: number;
  net: number;
}

/** Weekly gross and net: sum of loads + extras - deductions. */
export function weeklyPay(input: WeekInput): WeekResult {
  const sum = (xs: number[] = []) => xs.reduce((a, b) => a + b, 0);
  const gross = sum(input.loads) + sum(input.extras);
  const ded = sum(input.deductions);
  return { gross: round2(gross), totalDeductions: round2(ded), net: round2(gross - ded) };
}

export interface SettlementLine {
  /** Load number, trip number or a short label. */
  id: string;
  amount: number;
}

export interface SettlementDifference {
  id: string;
  expected: number | null;
  paid: number | null;
  /** paid - expected. Negative = you were paid less. */
  difference: number;
}

/**
 * Compare what you expected for each load with what the settlement paid.
 * Returns only the lines that differ by more than `tolerance` dollars (default 0.01),
 * plus lines that are missing on either side.
 */
export function compareSettlement(
  expected: SettlementLine[],
  paid: SettlementLine[],
  tolerance = 0.01,
): SettlementDifference[] {
  const exp = new Map(expected.map((l) => [l.id, l.amount]));
  const got = new Map(paid.map((l) => [l.id, l.amount]));
  const ids = [...new Set([...exp.keys(), ...got.keys()])];
  const out: SettlementDifference[] = [];
  for (const id of ids) {
    const e = exp.has(id) ? exp.get(id)! : null;
    const p = got.has(id) ? got.get(id)! : null;
    const diff = round2((p ?? 0) - (e ?? 0));
    if (e === null || p === null || Math.abs(diff) > tolerance) {
      out.push({ id, expected: e, paid: p, difference: diff });
    }
  }
  return out;
}

export interface CostPerMileInput {
  /** Fixed costs per week: truck payment, insurance, permits, phone, parking... */
  fixedPerWeek: number;
  /** Variable costs per mile: fuel, maintenance, tires, tolls... */
  variablePerMile: number;
  /** All miles driven per week, loaded + empty. */
  milesPerWeek: number;
}

export interface CostPerMileResult {
  fixedPerMile: number;
  costPerMile: number;
  costPerWeek: number;
}

/** Owner-operator cost per mile: fixed per week / miles per week + variable per mile. */
export function costPerMile(input: CostPerMileInput): CostPerMileResult {
  assertNonNegative('fixedPerWeek', input.fixedPerWeek);
  assertNonNegative('variablePerMile', input.variablePerMile);
  if (!(input.milesPerWeek > 0)) throw new RangeError('milesPerWeek must be > 0');
  const fixedPerMile = input.fixedPerWeek / input.milesPerWeek;
  return {
    fixedPerMile: round2(fixedPerMile),
    costPerMile: round2(fixedPerMile + input.variablePerMile),
    costPerWeek: round2(input.fixedPerWeek + input.variablePerMile * input.milesPerWeek),
  };
}

export interface BreakEvenInput {
  /** Your all-in cost per mile (see costPerMile). */
  costPerMile: number;
  loadedMiles: number;
  deadheadMiles?: number;
  /** Profit you want per mile driven. Default 0 = pure break-even. */
  targetProfitPerMile?: number;
}

export interface BreakEvenResult {
  /** The lowest total rate for the load that covers costs (+ target profit). */
  minimumRate: number;
  /** The same, per loaded mile: compare with the rate per mile a broker offers. */
  minimumRatePerLoadedMile: number;
}

/** Break-even rate for a load: cost per mile x (loaded + deadhead miles), plus optional profit. */
export function breakEvenRate(input: BreakEvenInput): BreakEvenResult {
  const dh = input.deadheadMiles ?? 0;
  const profit = input.targetProfitPerMile ?? 0;
  assertNonNegative('costPerMile', input.costPerMile);
  assertNonNegative('deadheadMiles', dh);
  assertNonNegative('targetProfitPerMile', profit);
  if (!(input.loadedMiles > 0)) throw new RangeError('loadedMiles must be > 0');
  const total = (input.costPerMile + profit) * (input.loadedMiles + dh);
  return { minimumRate: round2(total), minimumRatePerLoadedMile: round2(total / input.loadedMiles) };
}

export interface LeaseOption {
  label: string;
  /** Percent of the load the owner-operator keeps, e.g. 75. */
  percent: number;
  /** Costs the owner-operator pays per week under this lease (fuel, insurance, trailer...). */
  weeklyCosts: number;
}

export interface LeaseComparison {
  label: string;
  revenue: number;
  weeklyCosts: number;
  net: number;
}

/** Compare lease options on the same weekly gross: gross x percent - weekly costs. Sorted best first. */
export function compareLeases(weeklyGross: number, options: LeaseOption[]): LeaseComparison[] {
  assertNonNegative('weeklyGross', weeklyGross);
  return options
    .map((o) => {
      const revenue = round2((weeklyGross * o.percent) / 100);
      return { label: o.label, revenue, weeklyCosts: round2(o.weeklyCosts), net: round2(revenue - o.weeklyCosts) };
    })
    .sort((a, b) => b.net - a.net);
}

/** Hourly pay that equals a mileage week: (miles x rate) / hours worked. */
export function equivalentHourly(miles: number, ratePerMile: number, hoursWorked: number): number {
  if (!(hoursWorked > 0)) throw new RangeError('hoursWorked must be > 0');
  return round2((miles * ratePerMile) / hoursWorked);
}
