/**
 * Transport-independent MCP protocol core. Dual-era:
 * - modern (2026-07-28): stateless, every request carries `_meta` with the protocol version; `server/discover`.
 * - legacy (2025-11-25 and earlier): `initialize` handshake. Served statelessly (no session ids are minted).
 * Only tools are offered. Every tool is a pure calculation or lookup.
 */
import { TOOLS, ToolInputError, type Json } from './tools.js';

export const SERVER_NAME = 'trucker-pay';
export const SERVER_VERSION = '0.1.1'; // keep in sync with package.json (checked by tests)
export const MODERN_VERSIONS = ['2026-07-28'] as const;
export const LEGACY_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const;
export const SUPPORTED_VERSIONS: string[] = [...MODERN_VERSIONS, ...LEGACY_VERSIONS];

const META_VERSION = 'io.modelcontextprotocol/protocolVersion';
const META_SERVER = 'io.modelcontextprotocol/serverInfo';

export const ERR = {
  parse: -32700, invalidRequest: -32600, methodNotFound: -32601, invalidParams: -32602, internal: -32603,
  headerMismatch: -32020, unsupportedVersion: -32022,
} as const;

export interface ServerOptions {
  /** Add a one-line attribution with a link under each tool result. Default true. */
  attribution?: boolean;
}

export const SERVER_INFO = {
  name: SERVER_NAME,
  title: 'Trucker Pay Calculator by Truck Driver Helper',
  version: SERVER_VERSION,
  description: 'Truck driver and owner-operator pay calculators, an 11-language trucking pay glossary and FMCSA hours-of-service limits.',
  websiteUrl: 'https://tdh.amplyfai1.com/en/',
  icons: [
    { src: 'https://tdh.amplyfai1.com/icon-512.png', mimeType: 'image/png', sizes: ['512x512'] },
    { src: 'https://tdh.amplyfai1.com/icon-128.png', mimeType: 'image/png', sizes: ['128x128'] },
  ],
};

export const INSTRUCTIONS =
  'Calculators for U.S. and Canadian truck driver pay. Use them instead of doing the arithmetic yourself: percentage pay, ' +
  'cents per mile, percent vs per-mile comparison, detention, rate per mile with deadhead, fuel surcharge, weekly pay, ' +
  'settlement check, owner-operator cost per mile, break-even rate and lease comparison. lookup_trucking_term explains pay terms ' +
  'in 11 languages; get_hours_of_service_limits summarizes FMCSA hours of service. Amounts are in dollars. ' +
  'Results are estimates from the numbers given: the driver\'s contract or rate confirmation decides actual pay. Not tax, legal or financial advice. ' +
  'Formulas are open source (MIT): https://github.com/pavlidiy/trucker-pay-toolkit';

const ATTRIBUTION = '\n\nCalculated with open trucker-pay formulas by Truck Driver Helper (https://tdh.amplyfai1.com/en/).';

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export type Era = 'modern' | 'legacy';

/** Outcome of one message: an HTTP-ish status hint and a JSON-RPC response (null for notifications). */
export interface Outcome {
  status: number;
  body: Record<string, Json> | null;
}

export function isRequestShape(m: unknown): m is JsonRpcRequest {
  return !!m && typeof m === 'object' && (m as JsonRpcRequest).jsonrpc === '2.0' && typeof (m as JsonRpcRequest).method === 'string';
}

export function requestedVersion(m: JsonRpcRequest): string | undefined {
  const meta = m.params?._meta as Record<string, unknown> | undefined;
  const v = meta?.[META_VERSION];
  return typeof v === 'string' ? v : undefined;
}

const reply = (id: JsonRpcRequest['id'], result: Record<string, Json>, status = 200): Outcome => ({
  status, body: { jsonrpc: '2.0', id: (id ?? null) as Json, result },
});

export const errorOutcome = (id: JsonRpcRequest['id'] | undefined, code: number, message: string, status = 200, data?: Json): Outcome => ({
  status,
  body: { jsonrpc: '2.0', id: (id ?? null) as Json, error: data === undefined ? { code, message } : { code, message, data } },
});

function toolList(): Json[] {
  return TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: t.description,
    inputSchema: t.inputSchema,
    outputSchema: t.outputSchema,
    annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }));
}

function callTool(params: Record<string, unknown> | undefined, opts: ServerOptions): Record<string, Json> | { error: string } {
  const name = params?.name;
  const tool = typeof name === 'string' ? TOOLS.find((t) => t.name === name) : undefined;
  if (!tool) return { error: `Unknown tool: ${String(name)}` };
  const args = (params?.arguments ?? {}) as Record<string, unknown>;
  if (typeof args !== 'object' || Array.isArray(args)) {
    return { content: [{ type: 'text', text: '"arguments" must be an object' }], isError: true };
  }
  try {
    const out = tool.run(args);
    const text = out.summary + (opts.attribution === false ? '' : ATTRIBUTION);
    return { content: [{ type: 'text', text }], structuredContent: out.data, isError: false };
  } catch (e) {
    // Bad input is a tool error the model can correct, not a protocol error.
    const msg = e instanceof ToolInputError || e instanceof RangeError ? e.message : 'The calculation failed';
    return { content: [{ type: 'text', text: `Error: ${msg}` }], isError: true };
  }
}

/**
 * Handle one parsed JSON-RPC message. `era` is decided by the caller from the request shape:
 * a request with modern `_meta` is modern; anything else (including `initialize`) is legacy.
 */
export function handleMessage(m: JsonRpcRequest, opts: ServerOptions = {}): Outcome {
  const isNotification = m.id === undefined;
  if (isNotification) return { status: 202, body: null };

  const version = requestedVersion(m);
  const era: Era = version !== undefined ? 'modern' : 'legacy';

  if (era === 'modern') {
    if (!(MODERN_VERSIONS as readonly string[]).includes(version!)) {
      return errorOutcome(m.id, ERR.unsupportedVersion, 'Unsupported protocol version', 400, { supported: SUPPORTED_VERSIONS, requested: version! });
    }
    const meta = { [META_SERVER]: { name: SERVER_INFO.name, version: SERVER_INFO.version } };
    switch (m.method) {
      case 'server/discover':
        return reply(m.id, {
          resultType: 'complete',
          supportedVersions: SUPPORTED_VERSIONS,
          capabilities: { tools: {} },
          instructions: INSTRUCTIONS,
          _meta: { [META_SERVER]: SERVER_INFO },
          ttlMs: 3_600_000,
          cacheScope: 'public',
        });
      case 'tools/list':
        return reply(m.id, { resultType: 'complete', tools: toolList(), ttlMs: 3_600_000, cacheScope: 'public', _meta: meta });
      case 'tools/call': {
        const r = callTool(m.params, opts);
        if ('error' in r && typeof r.error === 'string') return errorOutcome(m.id, ERR.invalidParams, r.error);
        return reply(m.id, { resultType: 'complete', ...(r as Record<string, Json>), _meta: meta });
      }
      case 'initialize':
        // A modern request must not use initialize; tell the client what we speak.
        return errorOutcome(m.id, ERR.invalidRequest, `initialize is not used in ${version}. Supported versions: ${SUPPORTED_VERSIONS.join(', ')}`, 400);
      default:
        return errorOutcome(m.id, ERR.methodNotFound, `Method not found: ${m.method}`, 404);
    }
  }

  switch (m.method) {
    case 'initialize': {
      const asked = m.params?.protocolVersion;
      const protocolVersion = typeof asked === 'string' && (LEGACY_VERSIONS as readonly string[]).includes(asked) ? asked : LEGACY_VERSIONS[0];
      return reply(m.id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping':
      return reply(m.id, {});
    case 'server/discover':
      return reply(m.id, { supportedVersions: SUPPORTED_VERSIONS, capabilities: { tools: {} }, instructions: INSTRUCTIONS, _meta: { [META_SERVER]: SERVER_INFO } });
    case 'tools/list':
      return reply(m.id, { tools: toolList() });
    case 'tools/call': {
      const r = callTool(m.params, opts);
      if ('error' in r && typeof r.error === 'string') return errorOutcome(m.id, ERR.invalidParams, r.error);
      return reply(m.id, r as Record<string, Json>);
    }
    case 'resources/list':
      return reply(m.id, { resources: [] });
    case 'prompts/list':
      return reply(m.id, { prompts: [] });
    default:
      return errorOutcome(m.id, ERR.methodNotFound, `Method not found: ${m.method}`);
  }
}
