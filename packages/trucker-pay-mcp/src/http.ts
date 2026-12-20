/**
 * Streamable HTTP binding on the Fetch API (Request -> Response), so the same code runs on
 * Cloudflare Workers, Deno, Bun and Node 18+. Stateless: every POST is answered with one JSON response.
 */
import { handleMessage, errorOutcome, isRequestShape, requestedVersion, ERR, type ServerOptions, type Outcome } from './server.js';

export interface HttpOptions extends ServerOptions {
  /**
   * Browser origins allowed to call the endpoint (requests without an Origin header, i.e. from servers, are always allowed).
   * Entries are exact origins ("https://chatgpt.com") or "localhost" for any local port. Default: DEFAULT_ALLOWED_ORIGINS.
   */
  allowedOrigins?: string[];
  /** Largest accepted request body in bytes. Default 65536. */
  maxBodyBytes?: number;
}

export const DEFAULT_ALLOWED_ORIGINS = [
  'https://chatgpt.com', 'https://chat.openai.com', 'https://claude.ai', 'https://tdh.amplyfai1.com', 'localhost',
];

const ALLOW_HEADERS = 'Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID';

function originAllowed(origin: string | null, allowed: string[]): boolean {
  if (!origin) return true;
  let url: URL;
  try { url = new URL(origin); } catch { return false; }
  if (allowed.includes('localhost') && (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]')) return true;
  return allowed.includes(url.origin);
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': ALLOW_HEADERS,
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function respond(o: Outcome, origin: string | null): Response {
  const headers: Record<string, string> = { ...corsHeaders(origin), 'Cache-Control': 'no-store' };
  if (o.body === null) return new Response(null, { status: o.status, headers });
  headers['Content-Type'] = 'application/json';
  return new Response(JSON.stringify(o.body), { status: o.status, headers });
}

/** Decode the "=?base64?...?=" sentinel used for non-ASCII header values. */
function decodeHeader(v: string | null): string | null {
  if (v === null) return null;
  const m = /^=\?base64\?(.*)\?=$/.exec(v);
  if (!m) return v;
  try { return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return null; }
}

/** Modern requests mirror body fields in headers; a mismatch must be rejected (400, HeaderMismatch). */
function headerMismatch(req: Request, method: string, version: string, params: Record<string, unknown> | undefined): string | null {
  const pv = req.headers.get('MCP-Protocol-Version');
  if (pv !== version) return `MCP-Protocol-Version header ${pv === null ? 'is missing' : `'${pv}' does not match body '${version}'`}`;
  const mm = req.headers.get('Mcp-Method');
  if (mm !== method) return `Mcp-Method header ${mm === null ? 'is missing' : `'${mm}' does not match body '${method}'`}`;
  if (method === 'tools/call' || method === 'resources/read' || method === 'prompts/get') {
    const expected = String(params?.name ?? params?.uri ?? '');
    const raw = req.headers.get('Mcp-Name');
    const got = decodeHeader(raw);
    if (got !== expected) return `Mcp-Name header ${raw === null ? 'is missing' : 'does not match body'}`;
  }
  return null;
}

/** Handle one HTTP request to the MCP endpoint. */
export async function handleHttp(req: Request, options: HttpOptions = {}): Promise<Response> {
  const origin = req.headers.get('Origin');
  if (!originAllowed(origin, options.allowedOrigins ?? DEFAULT_ALLOWED_ORIGINS)) {
    return respond(errorOutcome(null, ERR.invalidRequest, 'Origin not allowed', 403), null);
  }
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== 'POST') {
    return new Response('This MCP endpoint accepts POST (Streamable HTTP, stateless).', {
      status: 405, headers: { ...corsHeaders(origin), Allow: 'POST, OPTIONS', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const max = options.maxBodyBytes ?? 65_536;
  const text = await req.text();
  if (new TextEncoder().encode(text).length > max) return respond(errorOutcome(null, ERR.invalidRequest, 'Request too large', 413), origin);

  let msg: unknown;
  try { msg = JSON.parse(text); } catch { return respond(errorOutcome(null, ERR.parse, 'Parse error', 400), origin); }

  // JSON-RPC batches were allowed in 2025-03-26 only; answer them item by item.
  if (Array.isArray(msg)) {
    if (!msg.length) return respond(errorOutcome(null, ERR.invalidRequest, 'Empty batch', 400), origin);
    const out = msg.map((m) => (isRequestShape(m) ? handleMessage(m, options) : errorOutcome(null, ERR.invalidRequest, 'Invalid request')).body).filter((b) => b !== null);
    if (!out.length) return new Response(null, { status: 202, headers: corsHeaders(origin) });
    return new Response(JSON.stringify(out), { status: 200, headers: { ...corsHeaders(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }

  if (!isRequestShape(msg)) return respond(errorOutcome(null, ERR.invalidRequest, 'Invalid request', 400), origin);
  if (msg.id === undefined) return respond({ status: 202, body: null }, origin);

  const version = requestedVersion(msg);
  if (version !== undefined) {
    const mismatch = headerMismatch(req, msg.method, version, msg.params);
    if (mismatch) return respond(errorOutcome(msg.id, ERR.headerMismatch, `Header mismatch: ${mismatch}`, 400), origin);
  }
  return respond(handleMessage(msg, options), origin);
}
