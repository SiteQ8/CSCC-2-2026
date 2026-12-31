#!/usr/bin/env node
// MCP server for CSCC-2:2026 over stdio. No dependencies, no network, and nothing is written.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import * as core from '../docs/assets/core.js';

const B = JSON.parse(readFileSync(new URL('../docs/data/bundle.json', import.meta.url), 'utf8'));
const subs = new Map(B.subdomains.map((s) => [s.id, s]));
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
class Refused extends Error {}

const lang = { type: 'string', enum: ['en', 'ar'], description: 'Language of the answer. English when left out.' };
const assessment = { type: 'object', description: 'The JSON file saved from the Report tab of the register.' };
const system = { type: 'string', description: 'Name or id of one system in the assessment. The first one when left out.' };
const today = { type: 'string', description: 'The day to count from, as YYYY-MM-DD. Today when left out.' };
const schema = (properties = {}, required = []) => ({ type: 'object', properties: { ...properties, lang }, required, additionalProperties: false });

const day = (v) => { if (v === undefined) return new Date().toISOString().slice(0, 10); if (!core.isDate(v)) throw new Refused(`"${v}" is not a date. Use YYYY-MM-DD.`); return v; };
const requirement = (c, l) => {
  const duty = B.duties.find((d) => d.id === c.id); const group = B.groups.find((g) => g.id === c.group);
  return { id: c.id, requirement: c[l], evidence: c[`proof_${l}`], subdomain: `${c.subdomain} ${subs.get(c.subdomain)[l]}`, official_page: c.page,
    ecc_reference: group?.ecc || c.ecc, interval_months: duty ? duty.months : null, answered_once_for_all_systems: c.shared };
};
function opened(args) {
  if (args.assessment?.schema !== core.SCHEMA) throw new Refused(`This is not a saved assessment. Its schema should be "${core.SCHEMA}".`);
  const a = core.clean(B, args.assessment);
  if (!a.systems.length) throw new Refused('The assessment holds no system yet.');
  const sys = args.system === undefined ? a.systems[0] : a.systems.find((s) => s.id === args.system || s.name === args.system);
  if (!sys) throw new Refused(`No system "${args.system}". The assessment holds: ${a.systems.map((s) => s.name).join(', ')}.`);
  return { a, sys };
}

const tools = {
  cscc_overview: ['The domains and subdomains of CSCC-2:2026 with their counts, and the official sources. Start here.', schema(), (_, l) => ({
    framework: B.project.framework, requirements: B.controls.length,
    domains: B.domains.map((d) => ({ id: d.id, title: d[l], subdomains: B.subdomains.filter((s) => s.id.startsWith(`${d.id}-`)).map((s) => ({ id: s.id, title: s[l], requirements: B.controls.filter((c) => c.subdomain === s.id).length, builds_on_ecc: s.ecc })) })),
    sources: B.sources.map((s) => ({ title: s[l], url: s.url })), wording: 'Numbers, titles and pages are official. The wording of requirements and evidence is not, so quote the NCA document for compliance.',
  })],
  cscc_get: ['One requirement by number, such as 2-8-2: what it asks, the evidence for it, its page, interval and ECC reference. The number of a main control or subdomain returns all under it.', schema({ id: { type: 'string', description: 'A number such as 2-8-2, 2-8-1 or 2-8.' } }, ['id']), (x, l) => {
    const id = String(x.id).trim().replace(/[.\s]+/g, '-'); const hit = B.controls.filter((c) => c.id === id || c.id.startsWith(`${id}-`));
    if (!hit.length) throw new Refused(`CSCC-2:2026 has no control ${x.id}. Use cscc_search to find one by word.`);
    return { requirements: hit.map((c) => requirement(c, l)) };
  }],
  cscc_search: ['Requirements that hold every word given, in English or Arabic.', schema({ query: { type: 'string' } }, ['query']), (x, l) => { const hit = core.search(B, x.query); return { found: hit.length, requirements: hit.map((c) => requirement(c, l)) }; }],
  cscc_duties: ['The 14 tasks that repeat at a stated interval, and how many times a year they fall for a system.', schema({ exposure: { type: 'string', enum: core.EXPOSURES, description: 'internet for an external or connected system, internal for the rest.' } }, ['exposure']), (x, l) => {
    if (!core.EXPOSURES.includes(x.exposure)) throw new Refused('exposure is internet or internal.');
    return { exposure: x.exposure, times_a_year: core.perYear(B, x.exposure), tasks: B.duties.map((d) => ({ id: d.id, task: d[l], every_months: core.monthsFor(d, x.exposure) })) };
  }],
  cscc_changes: ['What differs between the 2019 and 2026 editions, and whether the document lists the change itself.', schema(), (_, l) => ({ changes: B.changes.map((c) => ({ id: c.id, title: c[`title_${l}`], edition_2019: c[`before_${l}`], edition_2026: c[`after_${l}`], what_to_do: c[`do_${l}`], listed_in_annex_d: c.annex })) })],
  cscc_crosswalk: ['ISO 27001, NIST CSF 2.0 and ECC references of a subdomain, or the subdomains behind one of those references. The ISO and NIST mapping is not official.', schema({ id: { type: 'string', description: 'A CSCC subdomain such as 2-8, or a reference such as A.8.13 or PR.DS.' } }, ['id']), (x, l) => {
    const id = String(x.id).trim().toUpperCase();
    const hit = B.subdomains.filter((s) => s.id === id || [...B.crosswalk[s.id].iso, ...B.crosswalk[s.id].csf].includes(id));
    if (!hit.length) throw new Refused(`Nothing is mapped to ${x.id}.`);
    return { subdomains: hit.map((s) => ({ id: s.id, title: s[l], ecc: s.ecc, iso27001: B.crosswalk[s.id].iso, csf2: B.crosswalk[s.id].csf })) };
  }],
  cscc_report: ['Where one system stands in a saved assessment: the count in place, each domain, and the gaps with their evidence.', schema({ assessment, system }, ['assessment']), (x, l) => {
    const { a, sys } = opened(x);
    return { system: sys.name, ...core.tally(B, a, sys), domains: core.byDomain(B, a, sys).map((d) => ({ title: d[l], in_place: d.done, applicable: d.applicable, percent: d.percent })),
      gaps: B.controls.flatMap((c) => { const st = core.holder(c, a, sys).status[c.id] || 'unset'; return st === 'done' || st === 'na' ? [] : [{ id: c.id, status: st, requirement: c[l], evidence: c[`proof_${l}`] }]; }) };
  }],
  cscc_deadlines: ['The dated work of one system in a saved assessment, the most urgent first.', schema({ assessment, system, today }, ['assessment']), (x, l) => {
    const { a, sys } = opened(x); const now = day(x.today);
    return { system: sys.name, today: now, tasks: core.schedule(B, a, sys, now).sort((p, q) => (p.days ?? 1e6) - (q.days ?? 1e6)).map((r) => ({ id: r.id, task: r[l], every_months: r.months, last_done: r.last, due: r.next, days_left: r.days, state: { none: 'no date yet', late: 'overdue', soon: 'due soon', ok: 'on time' }[r.state] })) };
  }],
};

export function answer(msg) {
  const ok = (result) => ({ jsonrpc: '2.0', id: msg.id, result }); const no = (code, message) => ({ jsonrpc: '2.0', id: msg?.id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return no(-32600, 'Invalid request');
  if (msg.id === undefined) return null;
  switch (msg.method) {
    case 'initialize': return ok({ protocolVersion: VERSIONS.includes(msg.params?.protocolVersion) ? msg.params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'cscc', version: B.project.version } });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: Object.entries(tools).map(([name, [description, inputSchema]]) => ({ name, description, inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } })) });
    case 'tools/call': {
      const tool = Object.hasOwn(tools, msg.params?.name ?? '') ? tools[msg.params.name] : null;
      if (!tool) return no(-32602, `Unknown tool ${msg.params?.name}`);
      const args = msg.params.arguments || {};
      try {
        for (const k of tool[1].required) if (args[k] === undefined) throw new Refused(`${k} is required.`);
        const out = tool[2](args, args.lang === 'ar' ? 'ar' : 'en');
        return ok({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out });
      } catch (e) {
        if (!(e instanceof Refused)) throw e;
        return ok({ content: [{ type: 'text', text: e.message }], isError: true });
      }
    }
    default: return no(-32601, `Unknown method ${msg.method}`);
  }
}

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { process.stdout.write('{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Parse error"}}\n'); return; }
  const out = answer(msg); if (out) process.stdout.write(`${JSON.stringify(out)}\n`);
});
