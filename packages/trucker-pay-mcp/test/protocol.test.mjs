// End-to-end tests with the official MCP TypeScript clients: v1 (legacy initialize) and v2 (legacy, auto-probe and modern 2026-07-28),
// over Streamable HTTP and stdio. The clients validate every structuredContent against the tool's outputSchema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Client as ClientV1 } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport as HttpV1 } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { StdioClientTransport as StdioV1 } from '@modelcontextprotocol/sdk/client/stdio.js';
import { Client as ClientV2, StreamableHTTPClientTransport as HttpV2 } from '@modelcontextprotocol/client';
import { StdioClientTransport as StdioV2 } from '@modelcontextprotocol/client/stdio';
import { serve, SAMPLES } from './helpers.mjs';
import { TOOLS } from '../dist/index.js';

const bin = fileURLToPath(new URL('../dist/stdio.js', import.meta.url));
const info = { name: 'trucker-pay-test', version: '1.0.0' };

async function exercise(client, label) {
  const { tools } = await client.listTools();
  assert.equal(tools.length, TOOLS.length, `${label}: tool count`);
  for (const t of tools) {
    assert.equal(t.annotations?.readOnlyHint, true, `${label}: ${t.name} readOnlyHint`);
    assert.ok(SAMPLES[t.name], `${label}: sample for ${t.name}`);
  }
  for (const [name, [args, expected]] of Object.entries(SAMPLES)) {
    const r = await client.callTool({ name, arguments: args });
    assert.equal(r.isError, false, `${label}: ${name} failed: ${JSON.stringify(r.content)}`);
    for (const [k, v] of Object.entries(expected)) assert.deepEqual(r.structuredContent[k], v, `${label}: ${name}.${k}`);
    assert.match(r.content[0].text, /tdh\.amplyfai1\.com/, `${label}: ${name} attribution`);
  }
  const bad = await client.callTool({ name: 'calculate_percentage_pay', arguments: { lineHaul: 3000, percent: 150 } });
  assert.equal(bad.isError, true, `${label}: out-of-range percent is a tool error`);
}

test('v1 client over HTTP (legacy initialize)', async () => {
  const s = await serve();
  const client = new ClientV1(info);
  await client.connect(new HttpV1(s.url));
  assert.equal(client.getServerVersion().name, 'trucker-pay');
  await exercise(client, 'v1/http');
  await client.close();
  await s.close();
});

test('v2 client over HTTP: legacy, auto and pinned 2026-07-28', async () => {
  const s = await serve();
  for (const mode of ['legacy', 'auto', { pin: '2026-07-28' }]) {
    const client = new ClientV2(info, { versionNegotiation: { mode } });
    await client.connect(new HttpV2(s.url));
    const label = `v2/http/${JSON.stringify(mode)}`;
    if (mode !== 'legacy') assert.ok(client.getDiscoverResult(), `${label}: modern era`);
    await exercise(client, label);
    await client.close();
  }
  await s.close();
});

test('v1 and v2 clients over stdio', async () => {
  const c1 = new ClientV1(info);
  await c1.connect(new StdioV1({ command: process.execPath, args: [bin] }));
  await exercise(c1, 'v1/stdio');
  await c1.close();
  for (const mode of ['legacy', 'auto']) {
    const c2 = new ClientV2(info, { versionNegotiation: { mode } });
    await c2.connect(new StdioV2({ command: process.execPath, args: [bin] }));
    await exercise(c2, `v2/stdio/${mode}`);
    await c2.close();
  }
});
