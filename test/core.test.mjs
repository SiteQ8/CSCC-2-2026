import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as core from '../docs/assets/core.js';
import { example } from '../docs/assets/example.js';

const B = JSON.parse(readFileSync(new URL('../docs/data/bundle.json', import.meta.url), 'utf8'));
const NOW = '2026-12-31';
const one = (exposure = 'internet') => { const a = core.emptyAssessment(); a.systems.push(core.newSystem('s1', 'One', exposure)); return [a, a.systems[0]]; };

test('months are added to the calendar, not in blocks of 30 days', () => {
  assert.equal(core.addMonths('2026-12-31', 1), '2027-01-31'); assert.equal(core.addMonths('2026-12-31', 2), '2027-02-28');
  assert.equal(core.addMonths('2028-01-31', 1), '2028-02-29'); assert.equal(core.addMonths('2026-08-31', 6), '2027-02-28'); assert.equal(core.addMonths('2026-05-15', 36), '2029-05-15');
  assert.ok(!core.isDate('2026-02-30')); assert.ok(!core.isDate('')); assert.ok(core.isDate('2028-02-29'));
});
test('a system on the internet has 66 dated tasks a year, an internal one 50', () => { assert.equal(core.perYear(B, 'internet'), 66); assert.equal(core.perYear(B, 'internal'), 50); });

test('only what is in place counts, and what does not apply is left out', () => {
  const [a, s] = one();
  assert.deepEqual([core.tally(B, a, s).percent, core.tally(B, a, s).unset], [0, 86]);
  s.status['2-1-1-1'] = 'done'; s.status['2-1-1-2'] = 'partial'; s.status['2-4-1-7'] = 'na';
  const n = core.tally(B, a, s); assert.deepEqual([n.done, n.applicable, n.percent], [1, 85, 1]);
  for (const c of B.controls) core.holder(c, a, s).status[c.id] = 'done';
  assert.equal(core.tally(B, a, s).percent, 100);
  s.status['2-8-2'] = 'partial'; assert.equal(core.tally(B, a, s).percent, 98, 'never rounded up to 100');
  for (const c of B.controls) core.holder(c, a, s).status[c.id] = 'na';
  assert.equal(core.tally(B, a, s).percent, null);
});
test('shared answers reach every system', () => {
  const [a] = one(); a.systems.push(core.newSystem('s2', 'Two')); a.org.status['1-1-1'] = 'done';
  for (const s of a.systems) assert.equal(core.tally(B, a, s).done, 1);
});
test('deadlines follow the kind of system', () => {
  for (const [kind, due] of [['internet', '2027-01-15'], ['internal', '2027-03-15']]) { const [a, s] = one(kind); s.done['2-3-1-3'] = '2026-12-15'; assert.equal(core.schedule(B, a, s, NOW).find((r) => r.id === '2-3-1-3').next, due); }
  const [a, s] = one(); const state = (d) => { s.done['2-8-2'] = d; return core.schedule(B, a, s, NOW).find((r) => r.id === '2-8-2').state; };
  assert.equal(state('2026-09-30'), 'late'); assert.equal(state('2026-10-01'), 'soon'); assert.equal(state('2026-12-01'), 'ok'); assert.equal(state(undefined), 'none');
  s.status['2-8-2'] = 'na'; assert.ok(!core.schedule(B, a, s, NOW).some((r) => r.id === '2-8-2'), 'no deadline for what does not apply');
});
test('the year ahead has 12 months and holds every repeat', () => {
  const [a, s] = one(); const m = core.yearAhead(core.schedule(B, a, s, '2026-12-01'), '2026-12-01');
  assert.equal(m.length, 12); assert.equal(m[0].month, '2026-12'); assert.equal(m[11].month, '2027-11');
  assert.equal(m.reduce((x, y) => x + y.undated.length, 0), 67, 'the 66 and the review every 3 years');
});
test('a file from outside brings in only what the register knows', () => {
  const a = core.clean(B, { org: { status: { '1-1-1': 'done', '2-8-2': 'done' } }, systems: [{ id: '"><b>', name: ' X ', exposure: 'space', status: { '2-8-2': 'done', '9-9-9': 'done', '2-9-2': 'maybe', '1-1-1': 'open' }, done: { '2-8-2': '2026-02-30', '2-9-2': '2026-12-01', '2-7-1-1': '2026-12-01' }, notes: { '2-8-2': 5 } }, null, { id: 's1' }, { id: 's1' }] });
  assert.deepEqual(a.org.status, { '1-1-1': 'done' }); const [s] = a.systems;
  assert.deepEqual([s.id, s.name, s.exposure, s.status, s.done, s.notes], ['s1', 'X', 'internet', { '2-8-2': 'done' }, { '2-9-2': '2026-12-01' }, {}]);
  assert.equal(new Set(a.systems.map((x) => x.id)).size, 3); assert.deepEqual(core.clean(B, null).systems, []);
});
test('the example is a valid assessment in both languages, with something overdue', () => {
  for (const l of ['ar', 'en']) { const a = core.clean(B, example(NOW, l)); assert.equal(a.systems.length, 2); assert.equal(core.schedule(B, a, a.systems[0], NOW).filter((r) => r.state === 'late').length, 2);
    for (const [i, s] of example(NOW, l).systems.entries()) assert.deepEqual(a.systems[i].status, s.status); }
});
test('search takes numbers, both languages and Arabic digits', () => {
  assert.deepEqual(core.search(B, '٢-٨-٢').map((c) => c.id), ['2-8-2']); assert.equal(core.search(B, '2-8-1').length, 3); assert.equal(core.search(B, '2-1').length, 2, 'not 2-10 or 2-11');
  assert.ok(core.search(B, 'الاحتياطيه').length >= 3); assert.ok(core.search(B, 'restore').some((c) => c.id === '2-8-2')); assert.equal(core.search(B, 'zzz').length, 0);
});
test('the calendar file repeats on the last day of short months and folds long lines', () => {
  const [a, s] = one(); s.name = 'A, B; C'; s.done['2-9-2'] = '2026-12-31';
  const ics = core.toIcs(B, a, 'ar', NOW);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 14); assert.match(ics, /DTSTART;VALUE=DATE:20270131\r\nRRULE:FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=28,29,30,31;BYSETPOS=-1/);
  for (const l of ics.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, l); assert.match(ics.replace(/\r\n /g, ''), /A\\, B\\; C/);
  a.systems.push(core.newSystem('s2', 'Two')); assert.equal(core.toIcs(B, a, 'en', NOW).match(/BEGIN:VEVENT/g).length, 25, 'the 3 shared duties are written once');
});
test('a table opens safely in a spreadsheet', () => {
  const [a, s] = one(); s.notes['2-8-2'] = '=HYPERLINK("x")\nline';
  const csv = core.toCsv(B, a, 'en', { head: ['a'], status: { unset: 'Not answered' } });
  assert.ok(csv.startsWith('\uFEFF')); assert.ok(csv.includes('"\'=HYPERLINK(""x"")\nline"'));
});
