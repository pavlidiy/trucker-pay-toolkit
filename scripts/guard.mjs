#!/usr/bin/env node
// Fails if the repository contains anything that looks like a secret or like internal details
// of a private product. This repo must stay a standalone public toolkit.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const FORBIDDEN = [
  /supabase/i, /\bsbp_[a-z0-9]/i, /service_role/i, /eyJhbGci/, /revenuecat/i, /appsflyer/i, /posthog/i,
  /myapp33/i, /sk-ant-/i, /\bAKIA[0-9A-Z]{12}/, /\bghp_[A-Za-z0-9]{20}/, /\bgithub_pat_/, /xox[bp]-/,
  /@gmail\.com/i, /BEGIN (RSA |EC )?PRIVATE KEY/, /api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{16,}/i,
];
const SKIP = new Set(['node_modules', '.git', 'dist', 'package-lock.json']);
const self = 'scripts/guard.mjs';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

let bad = 0;
for (const file of walk(process.cwd())) {
  const rel = relative(process.cwd(), file);
  if (rel === self) continue;
  const text = readFileSync(file, 'utf8');
  text.split('\n').forEach((line, i) => {
    for (const re of FORBIDDEN) {
      if (re.test(line)) { console.error(`${rel}:${i + 1}: matches ${re}`); bad++; }
    }
  });
}
if (bad) { console.error(`guard: ${bad} problem(s)`); process.exit(1); }
console.log('guard: clean');
