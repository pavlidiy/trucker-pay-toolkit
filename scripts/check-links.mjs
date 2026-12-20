#!/usr/bin/env node
// Fails if a relative Markdown link points to a file that does not exist.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', 'dist'].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else if (extname(p) === '.md') out.push(p);
  }
  return out;
}
let bad = 0;
for (const file of walk('.')) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target) || target.startsWith('../../issues')) continue;
    const path = join(dirname(file), target.split('#')[0]);
    if (!existsSync(path)) { console.error(`${file}: broken link ${target}`); bad++; }
  }
}
if (bad) process.exit(1);
console.log('links: ok');
