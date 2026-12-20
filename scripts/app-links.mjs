#!/usr/bin/env node
// Fills the block between <!-- app-links:<slug> --> and <!-- /app-links --> in every Markdown file
// with the same short footer: one line about the Truck Driver Helper app and two store links,
// tagged with the page slug so installs from each page can be counted.
//
//   node scripts/app-links.mjs          rewrite files
//   node scripts/app-links.mjs --check  exit 1 if any file is out of date (used in CI)

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const APP_STORE_ID = '6758424243';
const PLAY_ID = 'science.AmplifAI.myapp';
const SITE = 'https://tdh.amplyfai1.com/en/';
const SOURCE = 'github';

export function links(slug) {
  const ct = `${SOURCE}-${slug}`.slice(0, 40); // App Store campaign tokens are limited to 40 characters
  const referrer = encodeURIComponent(`utm_source=${SOURCE}&utm_medium=docs&utm_campaign=${slug}`);
  return {
    site: `${SITE}?utm_source=${SOURCE}&utm_medium=docs&utm_campaign=${slug}`,
    ios: `https://apps.apple.com/app/id${APP_STORE_ID}?ct=${ct}`,
    android: `https://play.google.com/store/apps/details?id=${PLAY_ID}&referrer=${referrer}`,
  };
}

export function footer(slug) {
  const l = links(slug);
  return [
    '---',
    '',
    `**Do this for every load automatically.** [Truck Driver Helper](${l.site}) calculates pay per load ` +
      `(percent, per mile or per km), keeps detention and other extras, and checks your settlement. ` +
      `Get it on the [App Store](${l.ios}) or [Google Play](${l.android}).`,
  ].join('\n');
}

const BLOCK = /<!-- app-links:([a-z0-9-]+) -->[\s\S]*?<!-- \/app-links -->/g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (extname(p) === '.md') out.push(p);
  }
  return out;
}

const check = process.argv.includes('--check');
let stale = 0;
for (const file of walk(process.cwd())) {
  const src = readFileSync(file, 'utf8');
  const next = src.replace(BLOCK, (_, slug) => `<!-- app-links:${slug} -->\n${footer(slug)}\n<!-- /app-links -->`);
  if (next !== src) {
    stale++;
    if (check) console.error(`out of date: ${file}`);
    else writeFileSync(file, next);
  }
}
if (check && stale) {
  console.error(`${stale} file(s) need "node scripts/app-links.mjs"`);
  process.exit(1);
}
if (!check) console.log(`updated ${stale} file(s)`);
