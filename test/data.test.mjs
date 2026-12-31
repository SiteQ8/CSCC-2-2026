import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const B = JSON.parse(read('docs/data/bundle.json'));
const ids = B.controls.map((c) => c.id);

test('the committed files match the data', () => execFileSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: root }));

test('the counts are those of the tables in the document', () => {
  assert.equal(B.domains.length, 4); assert.equal(B.subdomains.length, 21);
  assert.equal(ids.filter((i) => i.split('-').length === 4).length, 73, 'subcontrols');
  assert.equal(ids.filter((i) => i.split('-').length === 3).length + B.groups.length, 33, 'main controls');
  assert.equal(new Set(ids).size, 86);
});

test('no number is skipped inside a list, except where the document skips it', () => {
  const kids = {};
  for (const id of [...ids, ...B.groups.map((g) => g.id)]) { const p = id.split('-'); const last = Number(p.pop()); (kids[p.join('-')] ||= []).push(last); }
  for (const [k, l] of Object.entries(kids)) assert.deepEqual(l.sort((a, b) => a - b), k === '2-3' ? [1, 4] : l.map((_, i) => i + 1), k);
});

test('every ECC subdomain but eight is built on, and 2-13 is new', () => {
  assert.equal(new Set(B.subdomains.map((s) => s.ecc).filter(Boolean)).size, 20);
  assert.deepEqual(B.subdomains.filter((s) => !s.ecc).map((s) => s.id), ['2-13']);
  for (const g of B.groups) { const s = B.subdomains.find((x) => g.id.startsWith(`${x.id}-`)); if (g.ecc) assert.ok(`${g.ecc}-`.startsWith(`${s.ecc}-`), g.id); }
});

test('pages run in order, from 12 to 20', () => {
  const p = B.controls.map((c) => c.page);
  assert.deepEqual(p, [...p].sort((a, b) => a - b)); assert.equal(p[0], 12); assert.equal(p.at(-1), 20);
});

test('the interval of each duty is written in its requirement', () => {
  const say = { 1: ['once a month', 'مرة كل شهر'], 3: ['every 3 months', 'كل 3 أشهر'], 6: ['every 6 months', 'كل 6 أشهر'], 12: ['year', 'كل سنة'], 36: ['every 3 years', 'كل 3 سنوات'] };
  for (const d of B.duties) { const c = B.controls.find((x) => x.id === d.id); for (const m of typeof d.months === 'number' ? [d.months] : Object.values(d.months)) { assert.ok(c.en.includes(say[m][0]), `${d.id} en`); assert.ok(c.ar.includes(say[m][1]), `${d.id} ar`); } }
  // and the other way round: nothing with an interval is missing from the duties
  const dated = B.controls.filter((c) => /every \d+ (months|years)|once a (month|year)|every year/.test(c.en)).map((c) => c.id).sort();
  assert.deepEqual(dated, B.duties.map((d) => d.id).sort());
});

// every pair of texts in the register
const pairs = [
  ...B.controls.flatMap((c) => [[c.id, c.en, c.ar], [`${c.id} evidence`, c.proof_en, c.proof_ar]]),
  ...B.changes.flatMap((c) => ['before', 'after', 'do'].map((k) => [`${c.id} ${k}`, c[`${k}_en`], c[`${k}_ar`]])),
  ...B.duties.map((d) => [`duty ${d.id}`, d.en, d.ar]),
  ...Object.entries(B.ui).map(([k, v]) => [`ui ${k}`, v[0], v[1]]),
];
test('both languages are there and carry the same numbers', () => {
  const nums = (s) => (s.match(/\d+/g) || []).sort();
  for (const [k, en, ar] of pairs) { assert.ok(en?.trim() && ar?.trim(), k); assert.deepEqual(nums(ar), nums(en), k); }
});
test('the Arabic follows the house style', () => {
  for (const [k, , ar] of pairs) {
    assert.ok(!/[\u064B-\u0652]/.test(ar), `${k}: diacritics`);
    assert.ok(!/[,;؛\u2013\u2014]/.test(ar), `${k}: punctuation`);
    const body = ar.trim().replace(/\d\.\d/g, '');
    assert.ok(!body.slice(0, -1).includes('.'), `${k}: a full stop inside the sentence`);
  }
  for (const c of B.controls) for (const s of [c.ar, c.proof_ar, c.en, c.proof_en]) assert.ok(s.endsWith('.'), c.id);
});
test('no long dashes in the pages or the data', () => {
  for (const f of ['docs/index.html', 'docs/about/index.html', 'docs/about/en/index.html', 'docs/data/bundle.json', 'README.md', 'NOTICE.md']) assert.ok(!/[\u2012-\u2015]/.test(read(f)), f);
});
test('the pages run nothing from outside and hold no inline code', () => {
  for (const f of ['docs/index.html', 'docs/about/index.html', 'docs/about/en/index.html']) {
    const h = read(f); assert.match(h, /default-src 'none'/); assert.ok(!/\son\w+=|\sstyle=|<script(?![^>]*src=)/.test(h), f); assert.ok(!/(src|href)="http[^"]+\.(js|css|woff2?)"/.test(h), f);
  }
});
