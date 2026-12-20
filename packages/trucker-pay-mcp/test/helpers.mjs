import { createServer } from 'node:http';
import { handleHttp } from '../dist/index.js';

/** Serve handleHttp on a random local port through Node's http module (Fetch Request/Response adapter). */
export async function serve(options = {}) {
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
    const request = new Request(`http://127.0.0.1${req.url}`, { method: req.method, headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body });
    const response = await handleHttp(request, options);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { url: new URL(`http://127.0.0.1:${port}/mcp`), close: () => new Promise((r) => server.close(r)) };
}

/** One sample call per tool, with the value the result must contain. */
export const SAMPLES = {
  calculate_percentage_pay: [{ lineHaul: 3000, percent: 25 }, { pay: 750 }],
  calculate_mileage_pay: [{ distance: 2500, rate: 0.62 }, { pay: 1550 }],
  compare_percentage_and_mileage_pay: [{ lineHaul: 2400, miles: 1000, percent: 30, ratePerMile: 0.6 }, { better: 'percent', ratePerMileEqualToPercent: 0.72 }],
  calculate_detention_pay: [{ hoursOnSite: 5.8, hourlyRate: 50 }, { billableHours: 3.75, pay: 187.5 }],
  calculate_rate_per_mile: [{ rate: 2000, loadedMiles: 800, deadheadMiles: 200 }, { loadedRatePerMile: 2.5, allInRatePerMile: 2 }],
  calculate_fuel_surcharge: [{ dieselPrice: 3.85, basePrice: 1.25, mpg: 6, miles: 1000 }, { perMile: 0.43, total: 430 }],
  calculate_weekly_pay: [{ loads: [750, 900], extras: [100], deductions: [150] }, { gross: 1750, net: 1600 }],
  check_settlement: [{ expected: [{ id: 'A1', amount: 750 }, { id: 'A2', amount: 600 }], paid: [{ id: 'A1', amount: 700 }] }, { totalDifference: -650 }],
  calculate_cost_per_mile: [{ fixedPerWeek: 1500, variablePerMile: 0.75, milesPerWeek: 2500 }, { costPerMile: 1.35 }],
  calculate_break_even_rate: [{ costPerMile: 1.5, loadedMiles: 800, deadheadMiles: 200 }, { minimumRate: 1500, minimumRatePerLoadedMile: 1.88 }],
  compare_lease_options: [{ weeklyGross: 8000, options: [{ label: 'A', percent: 75, weeklyCosts: 3500 }, { label: 'B', percent: 88, weeklyCosts: 4800 }] }, {}],
  convert_pay_units: [{ value: 0.62, from: 'per_mile' }, { result: 0.39, to: 'per_km' }],
  lookup_trucking_term: [{ term: 'detention', language: 'es' }, { language: 'es' }],
  get_hours_of_service_limits: [{}, { authority: 'FMCSA, 49 CFR Part 395' }],
};
