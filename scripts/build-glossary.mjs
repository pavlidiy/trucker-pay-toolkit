#!/usr/bin/env node
// Builds docs/glossary/<lang>.md from data/glossary.json. Run after editing the JSON.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const g = JSON.parse(readFileSync('data/glossary.json', 'utf8'));
const langs = Object.keys(g.languages);
const titles = {
  en: 'Trucking pay glossary', es: 'Glosario de pago en el transporte', ru: 'Словарь терминов оплаты в траке',
  uk: 'Словник термінів оплати в траку', 'pt-br': 'Glossário de pagamento no transporte', fr: 'Glossaire de la paie dans le transport',
  hi: 'ट्रकिंग भुगतान शब्दावली', ar: 'مسرد مصطلحات أجور النقل بالشاحنات', zh: '卡车运输薪酬术语表', bn: 'ট্রাকিং পেমেন্ট শব্দকোষ', id: 'Glosarium bayaran truk',
};
const head = {
  en: ['Term', 'Meaning'], es: ['Término', 'Significado'], ru: ['Термин', 'Значение'], uk: ['Термін', 'Значення'],
  'pt-br': ['Termo', 'Significado'], fr: ['Terme', 'Signification'], hi: ['शब्द', 'अर्थ'], ar: ['المصطلح', 'المعنى'],
  zh: ['术语', '含义'], bn: ['শব্দ', 'অর্থ'], id: ['Istilah', 'Arti'],
};
mkdirSync('docs/glossary', { recursive: true });
const nav = langs.map((l) => `[${g.languages[l]}](${l}.md)`).join(' · ');
const esc = (s) => s.replace(/\|/g, '\\|');
for (const l of langs) {
  const rows = g.terms.map((t) => {
    const [term, def] = t[l];
    const en = t.en[0];
    const label = l === 'en' ? `**${term}**` : `**${en}**<br>${esc(term)}`;
    return `| ${label} | ${esc(def)} |`;
  });
  const md = [
    `# ${titles[l]}`,
    '',
    nav,
    '',
    `| ${head[l][0]} | ${head[l][1]} |`,
    '| --- | --- |',
    ...rows,
    '',
    `Source: [data/glossary.json](../../data/glossary.json) · CC BY 4.0, Truck Driver Helper team`,
    '',
    `<!-- app-links:glossary-${l} -->`,
    '<!-- /app-links -->',
    '',
  ].join('\n');
  writeFileSync(`docs/glossary/${l}.md`, md);
}
console.log(`glossary: ${langs.length} languages, ${g.terms.length} terms`);
