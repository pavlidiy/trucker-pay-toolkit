// Raw Streamable HTTP behavior: methods, Origin check, header validation, version errors, notifications.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleHttp } from '../dist/index.js';

const URL_ = 'https://tdh.example/mcp';
const meta = (v = '2026-07-28') => ({ 'io.modelcontextprotocol/protocolVersion': v, 'io.modelcontextprotocol/clientCapabilities': {} });
const post = (body, headers = {}) =>
  handleHttp(new Request(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const modern = (method, params = {}, extra = {}) =>
  post({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: meta() } }, { 'MCP-Protocol-Version': '2026-07-28', 'Mcp-Method': method, ...(params.name ? { 'Mcp-Name': params.name } : {}), ...extra });

test('GET and DELETE are 405', async () => {
  assert.equal((await handleHttp(new Request(URL_))).status, 405);
  assert.equal((await handleHttp(new Request(URL_, { method: 'DELETE' }))).status, 405);
});

test('foreign browser Origin is 403, allowed origin gets CORS', async () => {
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { Origin: 'https://evil.example' })).status, 403);
  const ok = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { Origin: 'https://chatgpt.com' });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), 'https://chatgpt.com');
  const pre = await handleHttp(new Request(URL_, { method: 'OPTIONS', headers: { Origin: 'http://localhost:6274' } }));
  assert.equal(pre.status, 204);
});

test('notifications get 202 with no body', async () => {
  const r = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(r.status, 202);
  assert.equal(await r.text(), '');
});

test('parse errors and invalid requests are 400', async () => {
  assert.equal((await post('{nope')).status, 400);
  assert.equal((await post({ hello: 1 })).status, 400);
});

test('modern: server/discover, tools/list caching fields, resultType', async () => {
  const d = await (await modern('server/discover')).json();
  assert.equal(d.result.resultType, 'complete');
  assert.ok(d.result.supportedVersions.includes('2026-07-28'));
  assert.ok(d.result.supportedVersions.includes('2025-11-25'));
  const l = await (await modern('tools/list')).json();
  assert.equal(l.result.cacheScope, 'public');
  assert.ok(l.result.ttlMs > 0);
  assert.equal(l.result._meta['io.modelcontextprotocol/serverInfo'].name, 'trucker-pay');
});

test('modern: header mismatch is 400 / -32020', async () => {
  const noHeaders = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta: meta() } });
  assert.equal(noHeaders.status, 400);
  assert.equal((await noHeaders.json()).error.code, -32020);
  const wrongName = await modern('tools/call', { name: 'calculate_mileage_pay', arguments: { distance: 1, rate: 1 } }, { 'Mcp-Name': 'other' });
  assert.equal(wrongName.status, 400);
  const b64 = await modern('tools/call', { name: 'calculate_mileage_pay', arguments: { distance: 1, rate: 1 } }, { 'Mcp-Name': `=?base64?${btoa('calculate_mileage_pay')}?=` });
  assert.equal(b64.status, 200);
});

test('modern: unsupported version is 400 / -32022 with the supported list', async () => {
  const r = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta: meta('1900-01-01') } }, { 'MCP-Protocol-Version': '1900-01-01', 'Mcp-Method': 'tools/list' });
  assert.equal(r.status, 400);
  const j = await r.json();
  assert.equal(j.error.code, -32022);
  assert.deepEqual(j.error.data.requested, '1900-01-01');
  assert.ok(j.error.data.supported.includes('2026-07-28'));
});

test('modern: unknown method is 404 / -32601', async () => {
  const r = await modern('resources/read', { uri: 'x://y', name: undefined }, { 'Mcp-Name': 'x://y' });
  assert.equal(r.status, 404);
  assert.equal((await r.json()).error.code, -32601);
});

test('legacy: initialize negotiates a legacy version; unknown tool is -32602', async () => {
  const r = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2099-01-01', capabilities: {}, clientInfo: { name: 'x', version: '1' } } })).json();
  assert.equal(r.result.protocolVersion, '2025-11-25');
  assert.equal(r.result.serverInfo.name, 'trucker-pay');
  const u = await (await post({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'nope', arguments: {} } })).json();
  assert.equal(u.error.code, -32602);
});

test('attribution can be turned off', async () => {
  const r = await handleHttp(
    new Request(URL_, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'calculate_mileage_pay', arguments: { distance: 10, rate: 1 } } }) }),
    { attribution: false },
  );
  const j = await r.json();
  assert.doesNotMatch(j.result.content[0].text, /amplyfai/);
});

test('server version matches package.json and icons are listed', async () => {
  const { readFileSync } = await import('node:fs');
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const r = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'x', version: '1' } } })).json();
  assert.equal(r.result.serverInfo.version, pkg.version);
  assert.ok(r.result.serverInfo.icons.length >= 1);
});
