import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { example } from '../docs/assets/example.js';

const server = new URL('../mcp/server.mjs', import.meta.url).pathname;
function talk(...msgs) {
  const r = spawnSync(process.execPath, [server], { input: msgs.map((m) => (typeof m === 'string' ? m : JSON.stringify({ jsonrpc: '2.0', ...m }))).join('\n'), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); return r.stdout.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
}
const call = (name, args = {}) => talk({ id: 1, method: 'tools/call', params: { name, arguments: args } })[0].result;

test('it shakes hands, lists its tools and stays quiet on notifications', () => {
  const out = talk({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, { method: 'notifications/initialized' }, { id: 2, method: 'tools/list' }, 'not json', { id: 3, method: 'nope' });
  assert.equal(out.length, 4); assert.equal(out[0].result.protocolVersion, '2025-06-18'); assert.equal(out[1].result.tools.length, 8); assert.equal(out[2].error.code, -32700); assert.equal(out[3].error.code, -32601);
});
test('it finds one requirement, or all of a subdomain', () => {
  assert.equal(call('cscc_get', { id: '2.8.2' }).structuredContent.requirements[0].ecc_reference, '2-9-3-3');
  assert.equal(call('cscc_get', { id: '2-8' }).structuredContent.requirements.length, 4);
  assert.ok(call('cscc_get', { id: '9-9' }).isError); assert.ok(call('cscc_get').isError);
});
test('the other tools answer', () => {
  assert.equal(call('cscc_overview').structuredContent.requirements, 86); assert.equal(call('cscc_duties', { exposure: 'internal' }).structuredContent.times_a_year, 50);
  assert.equal(call('cscc_changes', { lang: 'ar' }).structuredContent.changes.length, 6); assert.equal(call('cscc_crosswalk', { id: 'a.8.13' }).structuredContent.subdomains[0].id, '2-8'); assert.ok(call('cscc_search', { query: 'hashing' }).structuredContent.found >= 1);
});
test('it reads a saved assessment', () => {
  const assessment = example('2026-12-31', 'en');
  assert.equal(call('cscc_report', { assessment, system: 'Services portal' }).structuredContent.done, 58);
  const d = call('cscc_deadlines', { assessment, today: '2026-12-31' }).structuredContent.tasks; assert.equal(d[0].id, '2-8-2'); assert.equal(d[0].state, 'overdue');
  assert.ok(call('cscc_report', { assessment: {} }).isError); assert.ok(call('cscc_deadlines', { assessment, today: 'soon' }).isError); assert.ok(call('cscc_report', { assessment, system: 'x' }).isError);
});
