// The rules of the register, shared by the page and the MCP server. Pure functions over the data, no DOM.

export const SCHEMA = 'cscc-register/1';
export const STATUSES = ['done', 'partial', 'open', 'na'];
export const EXPOSURES = ['internet', 'internal'];
export const SOON_DAYS = 14;
const DAY = 86400000;

/* ---------- dates, always as YYYY-MM-DD ---------- */
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
// The end of a month is held: a month after 31 January is the last day of February.
export function addMonths(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

/* ---------- the assessment ---------- */
const blank = () => ({ status: {}, notes: {}, owners: {}, done: {} });
export const newSystem = (id, name, exposure = 'internet') => ({ id, name, exposure, ...blank() });
export const emptyAssessment = () => ({ schema: SCHEMA, org: blank(), systems: [] });

// Keeps what the register knows and drops the rest, so a file from outside cannot bring anything else in.
export function clean(bundle, input) {
  const known = new Map(bundle.controls.map((c) => [c.id, c]));
  const dated = new Set(bundle.duties.map((d) => d.id));
  const part = (src, shared) => {
    const out = blank();
    const mine = (id) => known.has(id) && known.get(id).shared === shared;
    for (const [id, v] of Object.entries(src?.status || {})) if (mine(id) && STATUSES.includes(v)) out.status[id] = v;
    for (const k of ['notes', 'owners']) {
      for (const [id, v] of Object.entries(src?.[k] || {})) if (mine(id) && typeof v === 'string' && v.trim()) out[k][id] = v.slice(0, 4000);
    }
    for (const [id, v] of Object.entries(src?.done || {})) if (mine(id) && dated.has(id) && isDate(v)) out.done[id] = v;
    return out;
  };
  const seen = new Set();
  const systems = (Array.isArray(input?.systems) ? input.systems : []).slice(0, 100).flatMap((s, i) => {
    if (!s || typeof s !== 'object') return [];
    let id = /^[a-z0-9-]{1,40}$/.test(s.id || '') ? s.id : `s${i + 1}`;
    while (seen.has(id)) id += '-2';
    seen.add(id);
    return [{ id, name: String(s.name || '').trim().slice(0, 80) || `System ${i + 1}`, exposure: EXPOSURES.includes(s.exposure) ? s.exposure : 'internet', ...part(s, false) }];
  });
  return { schema: SCHEMA, org: part(input?.org, true), systems };
}

// Four controls are answered once for the organisation, so they are read and written there.
export const holder = (control, a, sys) => (control.shared ? a.org : sys);

/* ---------- where a system stands ---------- */
// A control counts when it is in place. A partial one earns nothing, and one not answered yet counts as not in place.
export function tally(bundle, a, sys, controls = bundle.controls) {
  const n = { done: 0, partial: 0, open: 0, na: 0, unset: 0 };
  for (const c of controls) n[holder(c, a, sys)?.status[c.id] || 'unset'] += 1;
  const applicable = controls.length - n.na;
  return { ...n, total: controls.length, applicable, percent: applicable ? Math.floor((n.done / applicable) * 100) : null };
}
export const byDomain = (bundle, a, sys) => bundle.domains.map((d) => ({ ...d, ...tally(bundle, a, sys, bundle.controls.filter((c) => c.domain === d.id)) }));

/* ---------- the dated work ---------- */
export const monthsFor = (duty, exposure) => (typeof duty.months === 'number' ? duty.months : duty.months[exposure]);

// How many times a year the dated work comes round for one system. The review every 3 years is left out.
export const perYear = (bundle, exposure) => bundle.duties.reduce((sum, d) => sum + Math.floor(12 / monthsFor(d, exposure)), 0);

// One row for each duty: when it was last done, when it is next due and how that looks today.
export function schedule(bundle, a, sys, today) {
  const ix = new Map(bundle.controls.map((c) => [c.id, c]));
  return bundle.duties.filter((d) => holder(ix.get(d.id), a, sys)?.status[d.id] !== 'na').map((d) => {
    const months = monthsFor(d, sys.exposure);
    const last = holder(ix.get(d.id), a, sys).done[d.id] || null;
    const next = last ? addMonths(last, months) : null;
    const days = next ? daysBetween(today, next) : null;
    const state = !next ? 'none' : days < 0 ? 'late' : days <= SOON_DAYS ? 'soon' : 'ok';
    return { ...d, months, shared: ix.get(d.id).shared, last, next, days, state };
  });
}

// The coming 12 months, with what falls in each. Overdue work, and work with no date yet, falls in the first.
export function yearAhead(rows, today) {
  const first = today.slice(0, 7);
  const months = Array.from({ length: 12 }, (_, i) => ({ month: addMonths(`${first}-01`, i).slice(0, 7), dated: [], undated: [] }));
  const at = new Map(months.map((m) => [m.month, m]));
  for (const r of rows) {
    const from = r.next && r.next > today ? r.next : today;
    for (let i = 0; i * r.months < 13; i += 1) at.get(addMonths(from, i * r.months).slice(0, 7))?.[r.next ? 'dated' : 'undated'].push(r.id);
  }
  return months;
}

/* ---------- search ---------- */
export const fold = (s) => String(s || '').normalize('NFKC').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().trim();
export function search(bundle, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return bundle.controls;
  const subs = new Map(bundle.subdomains.map((s) => [s.id, s]));
  if (words.length === 1 && /^\d[\d-]*$/.test(words[0])) return bundle.controls.filter((c) => c.id === words[0] || c.id.startsWith(`${words[0].replace(/-$/, '')}-`));
  return bundle.controls.filter((c) => {
    const s = subs.get(c.subdomain);
    const hay = fold([c.id, c.en, c.ar, c.proof_en, c.proof_ar, s.en, s.ar].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- files ---------- */
const cell = (v) => { const s = String(v ?? ''); const safe = /^[=+\-@\t\r]/.test(s) && !/^[\d-]+$/.test(s) ? `'${s}` : s; return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
export function toCsv(bundle, a, lang, words) {
  const rows = [words.head];
  for (const sys of a.systems) for (const c of bundle.controls) {
    const h = holder(c, a, sys);
    // the space keeps a spreadsheet from reading 2-1-1 as a date
    rows.push([sys.name, ` ${c.id}`, c[lang], words.status[h.status[c.id] || 'unset'], h.notes[c.id] || '', h.owners[c.id] || '', h.done[c.id] || '']);
  }
  return `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}

const esc = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
// Calendar lines are at most 75 bytes, and Arabic letters take two each.
function wrap(line) {
  const out = []; let cur = ''; let size = 0; const enc = new TextEncoder();
  for (const ch of line) { const n = enc.encode(ch).length; if (size + n > 73) { out.push(cur); cur = ' '; size = 1; } cur += ch; size += n; }
  return [...out, cur].join('\r\n');
}
// A calendar file with one repeating entry for each duty. Shared duties are written once.
export function toIcs(bundle, a, lang, today) {
  const stamp = `${today.replace(/-/g, '')}T000000Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiteQ8//CSCC register//EN', 'CALSCALE:GREGORIAN'];
  const written = new Set();
  for (const sys of a.systems) for (const r of schedule(bundle, a, sys, today)) {
    const uid = `${r.shared ? 'org' : sys.id}-${r.id}@cscc-register`;
    if (written.has(uid)) continue;
    written.add(uid);
    const c = bundle.controls.find((x) => x.id === r.id);
    const start = r.next || today;
    const day = Number(start.slice(8));
    // a month with no 31st takes its last day instead of being skipped
    const end = day > 28 ? `;BYMONTHDAY=${Array.from({ length: day - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : '';
    lines.push('BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start.replace(/-/g, '')}`,
      `RRULE:FREQ=MONTHLY;INTERVAL=${r.months}${end}`, `SUMMARY:${esc(r.shared ? r[lang] : `${r[lang]} | ${sys.name}`)}`, `DESCRIPTION:${esc(`CSCC ${r.id}\n${c[lang]}`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  return `${[...lines, 'END:VCALENDAR'].map(wrap).join('\r\n')}\r\n`;
}
