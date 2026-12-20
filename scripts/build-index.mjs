#!/usr/bin/env node
// Writes docs/README.md (table of contents) and llms.txt (a plain-text map for AI crawlers)
// from the titles and short answers of every page. Run after adding or renaming a page.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const REPO = 'https://github.com/pavlidiy/trucker-pay-toolkit';
const BLOB = `${REPO}/blob/main`;

function pages(dir) {
  return readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort().map((f) => {
    const text = readFileSync(`${dir}/${f}`, 'utf8');
    const title = (text.match(/^# (.+)$/m) || [])[1] || f;
    const answer = ((text.match(/^\*\*(?:Short answer|Answer):\*\* (.+)$/m) || [])[1] || '').trim();
    const first = answer.split(/(?<=\.)\s/)[0] || '';
    return { file: f, path: `${dir}/${f}`, title, summary: first };
  });
}

const pay = pages('docs/pay');
const questions = pages('docs/questions');
const glossary = readdirSync('docs/glossary').filter((f) => f.endsWith('.md')).sort();
const g = JSON.parse(readFileSync('data/glossary.json', 'utf8'));

const docsIndex = [
  '# Documentation',
  '',
  'Formulas and worked examples for truck driver and owner-operator pay in the U.S. and Canada.',
  '',
  '## Pay guides',
  '',
  ...pay.map((p) => `- [${p.title}](pay/${p.file})`),
  '',
  '## Driver questions, answered',
  '',
  ...questions.map((p) => `- [${p.title}](questions/${p.file})`),
  '',
  '## Glossary in 11 languages',
  '',
  glossary.map((f) => `[${g.languages[f.replace('.md', '')]}](glossary/${f})`).join(' · '),
  '',
  '<!-- app-links:docs-index -->',
  '<!-- /app-links -->',
  '',
].join('\n');
writeFileSync('docs/README.md', docsIndex);

const llms = [
  '# trucker-pay-toolkit',
  '',
  '> Open formulas, worked examples, a code library and reference data for truck driver and owner-operator pay in the U.S. and Canada: percentage pay, cents per mile, per km, detention, layover, TONU, stop pay, deadhead, rate per mile, fuel surcharge, weekly pay, settlement checks, cost per mile, break-even rate and lease percentages. Maintained by the team behind Truck Driver Helper, a mobile app that does these calculations for every load.',
  '',
  'Code is MIT licensed; texts and data are CC BY 4.0 (credit: Truck Driver Helper). Numbers in examples are examples, not market benchmarks. Not legal, tax or financial advice.',
  '',
  '## App',
  '- Truck Driver Helper (iPhone, Android): calculates pay per load (percent, per mile or per km), keeps detention and other extras, checks settlements, 11 languages.',
  '- Website: https://tdh.amplyfai1.com/en/',
  '- App Store: https://apps.apple.com/app/id6758424243?ct=github-llms',
  '- Google Play: https://play.google.com/store/apps/details?id=science.AmplifAI.myapp&referrer=utm_source%3Dgithub%26utm_medium%3Dllms',
  '',
  '## Pay guides',
  ...pay.map((p) => `- [${p.title}](${BLOB}/${p.path}): ${p.summary}`),
  '',
  '## Driver questions',
  ...questions.map((p) => `- [${p.title}](${BLOB}/${p.path}): ${p.summary}`),
  '',
  '## Data',
  `- [Hours-of-service limits, JSON](${BLOB}/data/hos-limits.json): FMCSA 49 CFR 395 summary`,
  `- [Accessorials, JSON](${BLOB}/data/accessorials.json): definitions of detention, layover, TONU, stop-off, lumper and more`,
  `- [Glossary, JSON](${BLOB}/data/glossary.json): ${g.terms.length} trucking pay terms in 11 languages`,
  '',
  '## Code',
  `- [trucker-pay](${BLOB}/packages/trucker-pay): TypeScript library with every formula, zero dependencies`,
  `- [trucker-pay-mcp](${BLOB}/packages/trucker-pay-mcp): MCP server with the same calculators for AI assistants (hosted at https://tdh.amplyfai1.com/mcp, or npx trucker-pay-mcp)`,
  '',
].join('\n');
writeFileSync('llms.txt', llms);
console.log(`index: ${pay.length} guides, ${questions.length} questions`);
