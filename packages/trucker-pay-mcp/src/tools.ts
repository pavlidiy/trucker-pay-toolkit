/**
 * Tool definitions: each tool has a JSON Schema for its input and output, MCP annotations,
 * and a pure handler that returns structured data plus a short plain-English summary.
 * Every tool is a read-only calculation or lookup: nothing is stored and nothing is sent anywhere.
 */
import {
  percentagePay, mileagePay, equivalentPercent, equivalentRatePerMile, detentionPay, hoursBetween,
  ratePerMile, fuelSurcharge, weeklyPay, compareSettlement, costPerMile, breakEvenRate, compareLeases,
  milesToKm, kmToMiles, perMileToPerKm, perKmToPerMile,
} from 'trucker-pay';
import { GLOSSARY, HOS_LIMITS } from './data.js';

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
type Schema = { [k: string]: Json };
type Args = Record<string, unknown>;

export interface ToolOutput {
  data: { [k: string]: Json };
  summary: string;
}

export interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: Schema;
  outputSchema: Schema;
  run(args: Args): ToolOutput;
}

/** Thrown for bad arguments; reported to the model as a tool error it can fix. */
export class ToolInputError extends Error {}

const usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

function need(args: Args, key: string): number {
  const v = args[key];
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new ToolInputError(`"${key}" must be a number`);
  return v;
}
function opt(args: Args, key: string): number | undefined {
  return args[key] === undefined || args[key] === null ? undefined : need(args, key);
}
function bool(args: Args, key: string): boolean | undefined {
  const v = args[key];
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'boolean') throw new ToolInputError(`"${key}" must be true or false`);
  return v;
}
function str(args: Args, key: string, required = true): string | undefined {
  const v = args[key];
  if (v === undefined || v === null) {
    if (required) throw new ToolInputError(`"${key}" is required`);
    return undefined;
  }
  if (typeof v !== 'string' || !v.trim()) throw new ToolInputError(`"${key}" must be a non-empty string`);
  return v.trim();
}
function numbers(args: Args, key: string, required = true): number[] {
  const v = args[key];
  if (v === undefined || v === null) {
    if (required) throw new ToolInputError(`"${key}" is required`);
    return [];
  }
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'number' || !Number.isFinite(x))) {
    throw new ToolInputError(`"${key}" must be a list of numbers`);
  }
  return v as number[];
}
function lines(args: Args, key: string): { id: string; amount: number }[] {
  const v = args[key];
  if (!Array.isArray(v)) throw new ToolInputError(`"${key}" must be a list of {id, amount}`);
  return v.map((l, i) => {
    const o = l as Args;
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || typeof o.amount !== 'number' || !Number.isFinite(o.amount)) {
      throw new ToolInputError(`"${key}[${i}]" must be {"id": string, "amount": number}`);
    }
    return { id: o.id, amount: o.amount };
  });
}

const money = (description: string): Schema => ({ type: 'number', minimum: 0, description });
const obj = (properties: Schema, required: string[] = []): Schema => ({
  type: 'object', properties, required, additionalProperties: false,
});

const LANGS = Object.keys(GLOSSARY.languages);

export const TOOLS: ToolDefinition[] = [
  {
    name: 'calculate_percentage_pay',
    title: 'Percentage pay for a load',
    description:
      'Calculate a truck driver\'s or owner-operator\'s pay for one load when paid a percent of the load. ' +
      'pay = (line haul [+ fuel surcharge] [+ accessorials]) x percent / 100. Use when the driver gets e.g. 25% or 30% of the load.',
    inputSchema: obj({
      lineHaul: money('Line haul in dollars: the load rate without fuel surcharge and extras.'),
      percent: { type: 'number', minimum: 0, maximum: 100, description: 'Driver percent, e.g. 25 for 25%.' },
      fuelSurcharge: money('Fuel surcharge on the load in dollars. Default 0.'),
      accessorials: money('Accessorials on the load in dollars (detention, stops, layover...). Default 0.'),
      percentOfFuelSurcharge: { type: 'boolean', description: 'True if the driver also gets the percent of the fuel surcharge. Default false.' },
      percentOfAccessorials: { type: 'boolean', description: 'True if the driver also gets the percent of accessorials. Default false.' },
    }, ['lineHaul', 'percent']),
    outputSchema: obj({
      pay: { type: 'number', description: 'Driver pay for the load.' },
      base: { type: 'number', description: 'Amount the percent was applied to.' },
      loadTotal: { type: 'number', description: 'Line haul + fuel surcharge + accessorials.' },
    }, ['pay', 'base', 'loadTotal']),
    run(a) {
      const percent = need(a, 'percent');
      const r = percentagePay({
        lineHaul: need(a, 'lineHaul'), percent, fuelSurcharge: opt(a, 'fuelSurcharge'), accessorials: opt(a, 'accessorials'),
        percentOfFuelSurcharge: bool(a, 'percentOfFuelSurcharge'), percentOfAccessorials: bool(a, 'percentOfAccessorials'),
      });
      return { data: { ...r }, summary: `Pay: ${usd(r.pay)} (${num(percent)}% of ${usd(r.base)}). Load total: ${usd(r.loadTotal)}.` };
    },
  },
  {
    name: 'calculate_mileage_pay',
    title: 'Mileage pay (cents per mile or per km)',
    description:
      'Calculate pay for miles (or kilometers) driven at a rate per mile (or per km): pay = distance x rate. ' +
      'Use for CPM (cents per mile) drivers, e.g. 2,500 miles at $0.62 per mile.',
    inputSchema: obj({
      distance: { type: 'number', minimum: 0, description: 'Paid miles, or kilometers if unit is "km".' },
      rate: { type: 'number', minimum: 0, description: 'Rate in dollars per mile (or per km), e.g. 0.62.' },
      unit: { type: 'string', enum: ['mile', 'km'], description: 'Distance unit. Default "mile".' },
    }, ['distance', 'rate']),
    outputSchema: obj({
      pay: { type: 'number' }, distance: { type: 'number' }, rate: { type: 'number' }, unit: { type: 'string', enum: ['mile', 'km'] },
    }, ['pay', 'distance', 'rate', 'unit']),
    run(a) {
      const unit = (str(a, 'unit', false) ?? 'mile') as string;
      if (unit !== 'mile' && unit !== 'km') throw new ToolInputError('"unit" must be "mile" or "km"');
      const distance = need(a, 'distance');
      const rate = need(a, 'rate');
      const pay = mileagePay(distance, rate);
      return { data: { pay, distance, rate, unit }, summary: `Pay: ${usd(pay)} (${num(distance)} ${unit}s x ${usd(rate)} per ${unit}).` };
    },
  },
  {
    name: 'compare_percentage_and_mileage_pay',
    title: 'Compare percentage pay with per-mile pay',
    description:
      'For one load, find the percent that pays the same as a per-mile rate, and the per-mile rate that pays the same as a percent. ' +
      'Give lineHaul and miles, plus percent and/or ratePerMile. Use to answer "is 30% better than 60 cents a mile on this load?".',
    inputSchema: obj({
      lineHaul: { type: 'number', exclusiveMinimum: 0, description: 'Line haul of the load in dollars.' },
      miles: { type: 'number', exclusiveMinimum: 0, description: 'Paid miles of the load.' },
      percent: { type: 'number', minimum: 0, maximum: 100, description: 'Percent offer, e.g. 30.' },
      ratePerMile: { type: 'number', minimum: 0, description: 'Per-mile offer in dollars, e.g. 0.60.' },
    }, ['lineHaul', 'miles']),
    outputSchema: obj({
      percentPay: { type: ['number', 'null'], description: 'Pay at the given percent.' },
      mileagePay: { type: ['number', 'null'], description: 'Pay at the given rate per mile.' },
      ratePerMileEqualToPercent: { type: ['number', 'null'], description: 'Per-mile rate that equals the percent on this load.' },
      percentEqualToRatePerMile: { type: ['number', 'null'], description: 'Percent that equals the per-mile rate on this load.' },
      better: { type: 'string', enum: ['percent', 'mileage', 'equal', 'unknown'] },
    }, ['percentPay', 'mileagePay', 'ratePerMileEqualToPercent', 'percentEqualToRatePerMile', 'better']),
    run(a) {
      const lineHaul = need(a, 'lineHaul');
      const miles = need(a, 'miles');
      const percent = opt(a, 'percent');
      const rpm = opt(a, 'ratePerMile');
      if (percent === undefined && rpm === undefined) throw new ToolInputError('Give "percent", "ratePerMile" or both');
      const percentPay = percent === undefined ? null : percentagePay({ lineHaul, percent }).pay;
      const milePay = rpm === undefined ? null : mileagePay(miles, rpm);
      const rpmEq = percent === undefined ? null : equivalentRatePerMile(lineHaul, percent, miles);
      const pctEq = rpm === undefined ? null : equivalentPercent(lineHaul, miles, rpm);
      let better = 'unknown';
      if (percentPay !== null && milePay !== null) better = percentPay > milePay ? 'percent' : percentPay < milePay ? 'mileage' : 'equal';
      const parts: string[] = [];
      if (percentPay !== null) parts.push(`${num(percent!)}% pays ${usd(percentPay)} (= ${usd(rpmEq!)} per mile).`);
      if (milePay !== null) parts.push(`${usd(rpm!)} per mile pays ${usd(milePay)} (= ${num(pctEq!)}% of line haul).`);
      if (better === 'percent' || better === 'mileage') parts.push(`On this load ${better === 'percent' ? 'the percent' : 'the per-mile rate'} pays more by ${usd(Math.abs(percentPay! - milePay!))}.`);
      if (better === 'equal') parts.push('Both pay the same on this load.');
      return {
        data: { percentPay, mileagePay: milePay, ratePerMileEqualToPercent: rpmEq, percentEqualToRatePerMile: pctEq, better },
        summary: parts.join(' '),
      };
    },
  },
  {
    name: 'calculate_detention_pay',
    title: 'Detention pay',
    description:
      'Calculate detention pay for waiting at a shipper or receiver: (hours on site - free hours), rounded down to the billing increment, x hourly rate. ' +
      'Give hoursOnSite, or arrival and departure date-times. The rate confirmation decides free time and rate; common free time is 2 hours.',
    inputSchema: obj({
      hoursOnSite: { type: 'number', minimum: 0, description: 'Total hours at the facility. Or give arrival and departure.' },
      arrival: { type: 'string', description: 'Arrival date-time, ISO 8601, e.g. 2026-03-02T08:00.' },
      departure: { type: 'string', description: 'Departure date-time, ISO 8601, e.g. 2026-03-02T13:45.' },
      hourlyRate: { type: 'number', minimum: 0, description: 'Detention rate per hour in dollars.' },
      freeHours: { type: 'number', minimum: 0, description: 'Free hours before detention starts. Default 2.' },
      incrementHours: { type: 'number', exclusiveMinimum: 0, description: 'Billing increment in hours (0.25 = quarter hours, 1 = full hours). Default 0.25.' },
      maxBillableHours: { type: 'number', minimum: 0, description: 'Cap on billable hours, if the contract has one.' },
    }, ['hourlyRate']),
    outputSchema: obj({ hoursOnSite: { type: 'number' }, billableHours: { type: 'number' }, pay: { type: 'number' } }, ['hoursOnSite', 'billableHours', 'pay']),
    run(a) {
      let hours = opt(a, 'hoursOnSite');
      if (hours === undefined) {
        const arrival = str(a, 'arrival', false);
        const departure = str(a, 'departure', false);
        if (!arrival || !departure) throw new ToolInputError('Give "hoursOnSite", or both "arrival" and "departure"');
        try { hours = hoursBetween(arrival, departure); } catch { throw new ToolInputError('"departure" must be a valid date-time after "arrival"'); }
      }
      const r = detentionPay({
        hoursOnSite: hours, hourlyRate: need(a, 'hourlyRate'), freeHours: opt(a, 'freeHours'),
        incrementHours: opt(a, 'incrementHours'), maxBillableHours: opt(a, 'maxBillableHours'),
      });
      return { data: { hoursOnSite: hours, ...r }, summary: `Detention: ${usd(r.pay)} for ${num(r.billableHours)} billable hours (${num(hours)} hours on site).` };
    },
  },
  {
    name: 'calculate_rate_per_mile',
    title: 'Rate per mile of a load (with deadhead)',
    description:
      'Calculate a load\'s rate per loaded mile and its all-in rate per mile including deadhead (empty) miles. ' +
      'Use to judge a broker offer, e.g. $2,000 for 800 loaded miles with 200 miles deadhead.',
    inputSchema: obj({
      rate: money('Total rate of the load in dollars.'),
      loadedMiles: { type: 'number', exclusiveMinimum: 0, description: 'Loaded miles.' },
      deadheadMiles: { type: 'number', minimum: 0, description: 'Empty miles to the pickup. Default 0.' },
    }, ['rate', 'loadedMiles']),
    outputSchema: obj({ loadedRatePerMile: { type: 'number' }, allInRatePerMile: { type: 'number' }, totalMiles: { type: 'number' } }, ['loadedRatePerMile', 'allInRatePerMile', 'totalMiles']),
    run(a) {
      const r = ratePerMile(need(a, 'rate'), need(a, 'loadedMiles'), opt(a, 'deadheadMiles') ?? 0);
      return { data: { ...r }, summary: `${usd(r.loadedRatePerMile)} per loaded mile, ${usd(r.allInRatePerMile)} per mile all-in over ${num(r.totalMiles)} miles.` };
    },
  },
  {
    name: 'calculate_fuel_surcharge',
    title: 'Fuel surcharge',
    description:
      'Calculate a fuel surcharge with the common formula (diesel price - base price) / mpg per mile, times miles. ' +
      'Zero when diesel is at or below the base price. Contracts may use their own table instead.',
    inputSchema: obj({
      dieselPrice: money('Current diesel price per gallon, often the weekly average named in the contract.'),
      basePrice: money('Base (peg) price per gallon from the contract.'),
      mpg: { type: 'number', exclusiveMinimum: 0, description: 'Miles per gallon used by the formula, e.g. 6.' },
      miles: { type: 'number', minimum: 0, description: 'Miles on the load. Default 1 (per-mile surcharge only).' },
    }, ['dieselPrice', 'basePrice', 'mpg']),
    outputSchema: obj({ perMile: { type: 'number' }, total: { type: 'number' } }, ['perMile', 'total']),
    run(a) {
      const miles = opt(a, 'miles') ?? 1;
      const r = fuelSurcharge({ dieselPrice: need(a, 'dieselPrice'), basePrice: need(a, 'basePrice'), mpg: need(a, 'mpg'), miles });
      return { data: { ...r }, summary: `Fuel surcharge: ${usd(r.perMile)} per mile, ${usd(r.total)} for ${num(miles)} miles.` };
    },
  },
  {
    name: 'calculate_weekly_pay',
    title: 'Weekly gross and net pay',
    description: 'Add up a week: gross = pay for each load + extras (detention, layover, stop pay...), net = gross - deductions (escrow, insurance, advances...).',
    inputSchema: obj({
      loads: { type: 'array', items: { type: 'number' }, description: 'Pay for each load this week, in dollars.' },
      extras: { type: 'array', items: { type: 'number' }, description: 'Extras paid this week, in dollars.' },
      deductions: { type: 'array', items: { type: 'number' }, description: 'Deductions this week as positive numbers, in dollars.' },
    }, ['loads']),
    outputSchema: obj({ gross: { type: 'number' }, totalDeductions: { type: 'number' }, net: { type: 'number' } }, ['gross', 'totalDeductions', 'net']),
    run(a) {
      const r = weeklyPay({ loads: numbers(a, 'loads'), extras: numbers(a, 'extras', false), deductions: numbers(a, 'deductions', false) });
      return { data: { ...r }, summary: `Gross ${usd(r.gross)}, deductions ${usd(r.totalDeductions)}, net ${usd(r.net)}.` };
    },
  },
  {
    name: 'check_settlement',
    title: 'Check a settlement for short pay',
    description:
      'Compare what the driver expected for each load with what the settlement paid. Returns only lines that differ (or are missing on either side), ' +
      'with paid - expected (negative = paid less).',
    inputSchema: obj({
      expected: { type: 'array', items: obj({ id: { type: 'string' }, amount: { type: 'number' } }, ['id', 'amount']), description: 'Expected pay per load: [{"id": "load number", "amount": 750}].' },
      paid: { type: 'array', items: obj({ id: { type: 'string' }, amount: { type: 'number' } }, ['id', 'amount']), description: 'Amounts on the settlement, same ids.' },
      tolerance: { type: 'number', minimum: 0, description: 'Ignore differences up to this many dollars. Default 0.01.' },
    }, ['expected', 'paid']),
    outputSchema: obj({
      differences: {
        type: 'array',
        items: obj({ id: { type: 'string' }, expected: { type: ['number', 'null'] }, paid: { type: ['number', 'null'] }, difference: { type: 'number' } }, ['id', 'expected', 'paid', 'difference']),
      },
      totalDifference: { type: 'number', description: 'Sum of differences. Negative = paid less overall.' },
    }, ['differences', 'totalDifference']),
    run(a) {
      const diffs = compareSettlement(lines(a, 'expected'), lines(a, 'paid'), opt(a, 'tolerance') ?? 0.01);
      const total = Math.round(diffs.reduce((s, d) => s + d.difference, 0) * 100) / 100;
      const summary = diffs.length
        ? `${diffs.length} line(s) differ, total ${total < 0 ? '-' : ''}${usd(Math.abs(total))}: ` +
          diffs.map((d) => `${d.id}: expected ${d.expected === null ? 'none' : usd(d.expected)}, paid ${d.paid === null ? 'none' : usd(d.paid)}`).join('; ') + '.'
        : 'Every line matches.';
      return { data: { differences: diffs as unknown as Json[], totalDifference: total }, summary };
    },
  },
  {
    name: 'calculate_cost_per_mile',
    title: 'Owner-operator cost per mile',
    description: 'Calculate an owner-operator\'s cost per mile: fixed costs per week / miles per week + variable costs per mile (fuel, maintenance, tires, tolls).',
    inputSchema: obj({
      fixedPerWeek: money('Fixed costs per week: truck payment, insurance, permits, phone, parking...'),
      variablePerMile: money('Variable costs per mile: fuel, maintenance, tires, tolls...'),
      milesPerWeek: { type: 'number', exclusiveMinimum: 0, description: 'All miles per week, loaded + empty.' },
    }, ['fixedPerWeek', 'variablePerMile', 'milesPerWeek']),
    outputSchema: obj({ fixedPerMile: { type: 'number' }, costPerMile: { type: 'number' }, costPerWeek: { type: 'number' } }, ['fixedPerMile', 'costPerMile', 'costPerWeek']),
    run(a) {
      const r = costPerMile({ fixedPerWeek: need(a, 'fixedPerWeek'), variablePerMile: need(a, 'variablePerMile'), milesPerWeek: need(a, 'milesPerWeek') });
      return { data: { ...r }, summary: `Cost per mile ${usd(r.costPerMile)} (fixed ${usd(r.fixedPerMile)} per mile), ${usd(r.costPerWeek)} per week.` };
    },
  },
  {
    name: 'calculate_break_even_rate',
    title: 'Break-even rate for a load',
    description:
      'Calculate the lowest rate that covers costs on a load: (cost per mile + target profit per mile) x (loaded + deadhead miles). ' +
      'Also returns it per loaded mile to compare with a broker\'s offer.',
    inputSchema: obj({
      costPerMile: money('All-in cost per mile in dollars.'),
      loadedMiles: { type: 'number', exclusiveMinimum: 0, description: 'Loaded miles.' },
      deadheadMiles: { type: 'number', minimum: 0, description: 'Empty miles. Default 0.' },
      targetProfitPerMile: money('Profit wanted per mile driven. Default 0 = pure break-even.'),
    }, ['costPerMile', 'loadedMiles']),
    outputSchema: obj({ minimumRate: { type: 'number' }, minimumRatePerLoadedMile: { type: 'number' } }, ['minimumRate', 'minimumRatePerLoadedMile']),
    run(a) {
      const r = breakEvenRate({ costPerMile: need(a, 'costPerMile'), loadedMiles: need(a, 'loadedMiles'), deadheadMiles: opt(a, 'deadheadMiles'), targetProfitPerMile: opt(a, 'targetProfitPerMile') });
      return { data: { ...r }, summary: `Minimum rate ${usd(r.minimumRate)} (${usd(r.minimumRatePerLoadedMile)} per loaded mile).` };
    },
  },
  {
    name: 'compare_lease_options',
    title: 'Compare owner-operator lease options',
    description: 'Compare lease-on options on the same weekly gross: net = gross x percent kept - weekly costs under that lease. Sorted best first.',
    inputSchema: obj({
      weeklyGross: money('Weekly gross revenue of the truck in dollars.'),
      options: {
        type: 'array', minItems: 1,
        items: obj({
          label: { type: 'string', description: 'Name of the option, e.g. "Carrier A".' },
          percent: { type: 'number', minimum: 0, maximum: 100, description: 'Percent of the load the owner-operator keeps.' },
          weeklyCosts: { type: 'number', minimum: 0, description: 'Weekly costs the owner-operator pays under this lease.' },
        }, ['label', 'percent', 'weeklyCosts']),
      },
    }, ['weeklyGross', 'options']),
    outputSchema: obj({
      ranked: { type: 'array', items: obj({ label: { type: 'string' }, revenue: { type: 'number' }, weeklyCosts: { type: 'number' }, net: { type: 'number' } }, ['label', 'revenue', 'weeklyCosts', 'net']) },
    }, ['ranked']),
    run(a) {
      const raw = a.options;
      if (!Array.isArray(raw) || !raw.length) throw new ToolInputError('"options" must be a non-empty list');
      const options = raw.map((o, i) => {
        const x = o as Args;
        if (!x || typeof x.label !== 'string') throw new ToolInputError(`"options[${i}].label" must be a string`);
        return { label: x.label, percent: need(x, 'percent'), weeklyCosts: need(x, 'weeklyCosts') };
      });
      const r = compareLeases(need(a, 'weeklyGross'), options);
      return { data: { ranked: r as unknown as Json[] }, summary: r.map((o, i) => `${i + 1}. ${o.label}: net ${usd(o.net)} per week`).join('; ') + '.' };
    },
  },
  {
    name: 'convert_pay_units',
    title: 'Convert miles/km and per-mile/per-km rates',
    description: 'Convert distances between miles and kilometers, and pay rates between per mile and per km (1 mile = 1.609344 km).',
    inputSchema: obj({
      value: { type: 'number', minimum: 0, description: 'The number to convert.' },
      from: { type: 'string', enum: ['miles', 'km', 'per_mile', 'per_km'], description: 'What the value is: a distance in miles or km, or a rate per mile or per km.' },
    }, ['value', 'from']),
    outputSchema: obj({ value: { type: 'number' }, from: { type: 'string' }, result: { type: 'number' }, to: { type: 'string' } }, ['value', 'from', 'result', 'to']),
    run(a) {
      const value = need(a, 'value');
      const from = str(a, 'from') as string;
      const table: Record<string, [string, (n: number) => number]> = {
        miles: ['km', milesToKm], km: ['miles', kmToMiles], per_mile: ['per_km', perMileToPerKm], per_km: ['per_mile', perKmToPerMile],
      };
      const t = table[from];
      if (!t) throw new ToolInputError('"from" must be one of miles, km, per_mile, per_km');
      const result = t[1](value);
      const label = (u: string, n: number) => (u.startsWith('per_') ? `${usd(n)} ${u.replace('_', ' ')}` : `${num(n)} ${u}`);
      return { data: { value, from, result, to: t[0] }, summary: `${label(from, value)} = ${label(t[0], result)}.` };
    },
  },
  {
    name: 'lookup_trucking_term',
    title: 'Look up a trucking pay term',
    description:
      `Explain a trucking pay term (line haul, fuel surcharge, detention, layover, TONU, deadhead, CPM, escrow, chargeback, lumper...) in one of 11 languages: ${LANGS.join(', ')}. ` +
      'Returns the English term, the local term and a short definition. Leave "term" empty to list all terms.',
    inputSchema: obj({
      term: { type: 'string', description: 'Term to look up, in English or the local language, e.g. "TONU" or "detention". Empty = list all.' },
      language: { type: 'string', enum: LANGS, description: 'Language code for the answer. Default "en".' },
    }),
    outputSchema: obj({
      language: { type: 'string' },
      matches: { type: 'array', items: obj({ slug: { type: 'string' }, english: { type: 'string' }, term: { type: 'string' }, definition: { type: 'string' } }, ['slug', 'english', 'term', 'definition']) },
    }, ['language', 'matches']),
    run(a) {
      const language = str(a, 'language', false) ?? 'en';
      if (!LANGS.includes(language)) throw new ToolInputError(`"language" must be one of ${LANGS.join(', ')}`);
      const q = (str(a, 'term', false) ?? '').toLowerCase();
      type Term = { slug: string } & Record<string, readonly [string, string] | string>;
      const terms = GLOSSARY.terms as unknown as Term[];
      const hit = (t: Term) =>
        !q || t.slug.includes(q) || LANGS.some((l) => (t[l] as readonly [string, string])[0].toLowerCase().includes(q));
      const matches = terms.filter(hit).map((t) => {
        const [term, definition] = t[language] as readonly [string, string];
        return { slug: t.slug, english: (t.en as readonly [string, string])[0], term, definition };
      });
      const summary = matches.length
        ? matches.map((m) => `${m.term}${m.term === m.english ? '' : ` (${m.english})`}: ${m.definition}`).join('\n')
        : `No term matches "${q}". Known terms: ${terms.map((t) => (t.en as readonly [string, string])[0]).join(', ')}.`;
      return { data: { language, matches }, summary };
    },
  },
  {
    name: 'get_hours_of_service_limits',
    title: 'U.S. hours-of-service limits (FMCSA)',
    description:
      'Return a summary of U.S. FMCSA hours-of-service limits for property-carrying CMV drivers (11-hour driving, 14-hour window, 30-minute break, 60/70-hour, 34-hour restart, sleeper berth), with official sources. ' +
      'For quick reference only: the regulation (49 CFR 395) is the authority.',
    inputSchema: obj({}),
    outputSchema: obj({
      authority: { type: 'string' }, checked: { type: 'string' }, note: { type: 'string' },
      sources: { type: 'array', items: { type: 'string' } },
      rules: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, rule: { type: 'string' } }, required: ['id', 'rule'] } },
    }, ['authority', 'checked', 'note', 'sources', 'rules']),
    run() {
      const h = HOS_LIMITS as unknown as { authority: string; checked: string; note: string; sources: string[]; rules: { id: string; rule: string }[] };
      return {
        data: { authority: h.authority, checked: h.checked, note: h.note, sources: h.sources, rules: h.rules as unknown as Json[] },
        summary: h.rules.map((r) => `- ${r.rule}`).join('\n') + `\n${h.note} Sources: ${h.sources.join(' ')}`,
      };
    },
  },
];
