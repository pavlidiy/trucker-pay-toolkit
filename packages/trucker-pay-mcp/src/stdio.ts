#!/usr/bin/env node
/**
 * stdio binding: newline-delimited JSON-RPC on stdin/stdout. Logs go to stderr only.
 * Usage in an MCP client config: { "command": "npx", "args": ["-y", "trucker-pay-mcp"] }
 */
import { createInterface } from 'node:readline';
import { handleMessage, errorOutcome, isRequestShape, ERR } from './server.js';

const attribution = !process.argv.includes('--no-attribution');
const write = (body: unknown) => { if (body !== null) process.stdout.write(JSON.stringify(body) + '\n'); };

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg: unknown;
  try { msg = JSON.parse(line); } catch { write(errorOutcome(null, ERR.parse, 'Parse error').body); return; }
  if (Array.isArray(msg)) {
    const out = msg.map((m) => (isRequestShape(m) ? handleMessage(m, { attribution }) : errorOutcome(null, ERR.invalidRequest, 'Invalid request')).body).filter((b) => b !== null);
    if (out.length) write(out);
    return;
  }
  if (!isRequestShape(msg)) {
    // Responses from the client are ignored (this server never sends requests); other junk with an id gets an error.
    const m = msg as { id?: string | number; result?: unknown; error?: unknown } | null;
    if (m && m.id !== undefined && m.result === undefined && m.error === undefined) write(errorOutcome(m.id, ERR.invalidRequest, 'Invalid request').body);
    return;
  }
  write(handleMessage(msg, { attribution }).body);
});
rl.on('close', () => process.exit(0));
process.stderr.write('trucker-pay MCP server ready on stdio\n');
