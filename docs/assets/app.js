// The register. Everything typed here stays in the browser.
import * as core from './core.js';
import { example } from './example.js';

const KEY = 'cscc-register';
const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = {
  get(k) { try { return localStorage.getItem(`${KEY}:${k}`); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(`${KEY}:${k}`, v); } catch { /* storage is off, so nothing is kept */ } },
};
// the reader's own day, not the one in Greenwich
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

let B; let byId;
let lang = 'ar'; let tab = 'register'; let filter = 'all'; let query = '';
let a = core.emptyAssessment(); let sysId = null; let mine = null; // mine holds the reader's answers while the example is open
const openRecords = new Set();

const ar = () => lang === 'ar';
const pick = (o, k) => (k ? o[`${k}_${lang}`] : o[lang]);
const t = (key, v = {}) => Object.entries(v).reduce((s, [k, x]) => s.replaceAll(`{${k}}`, x), B.ui[key][ar() ? 1 : 0]);
const comma = () => (ar() ? '، ' : ', ');
const num = (s) => `<bdi>${esc(s)}</bdi>`;
const sys = () => a.systems.find((s) => s.id === sysId) || null;
const save = () => { if (!mine) store.set('answers', JSON.stringify(a)); };

/* ---------- words that change with a number ---------- */
const AR = { month: ['شهر', 'شهرين', 'أشهر', 'شهرا'], day: ['يوم', 'يومين', 'أيام', 'يوما'] };
function count(n, unit) {
  if (!ar()) return n === 1 ? `1 ${unit}` : `${n} ${unit}s`;
  const w = AR[unit]; const r = n % 100;
  if (n === 1) return w[0]; if (n === 2) return w[1];
  return `${n} ${r >= 3 && r <= 10 ? w[2] : r > 10 ? w[3] : w[0]}`;
}
function every(m) {
  if (m % 12 === 0) { const y = m / 12; return ar() ? (y === 1 ? 'كل سنة' : `كل ${y} سنوات`) : y === 1 ? 'Every year' : `Every ${y} years`; }
  return ar() ? `كل ${count(m, 'month')}` : m === 1 ? 'Every month' : `Every ${m} months`;
}
const dateText = (iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(ar() ? 'ar-KW-u-ca-gregory-nu-latn' : 'en-GB', { ...o, timeZone: 'UTC' }).format(new Date(iso));
function dueText(r) {
  if (r.state === 'none') return t('due.none');
  if (r.days === 0) return t('due.today');
  const n = count(Math.abs(r.days), 'day');
  if (ar()) return r.days < 0 ? `متأخرة ${n}` : `بعد ${n}`;
  return r.days < 0 ? `${n} late` : `In ${n}`;
}

/* ---------- the frame ---------- */
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14z"/></svg>';
const dark = () => document.documentElement.dataset.theme === 'dark';
function paintTheme() { const b = $('#theme'); b.innerHTML = dark() ? SUN : MOON; b.setAttribute('aria-label', t(dark() ? 'toLight' : 'toDark')); }

function paintFrame() {
  const root = document.documentElement;
  root.lang = lang; root.dir = ar() ? 'rtl' : 'ltr';
  document.title = `${B.project[`name_${lang}`]} | ${B.project.framework}`;
  $('#name').textContent = B.project[`name_${lang}`];
  $('#tagline').textContent = t('tagline');
  $('#skip').textContent = t('skip');
  $('#lang').textContent = t('langTo'); $('#lang').lang = ar() ? 'en' : 'ar'; $('#lang').setAttribute('aria-label', `${t('langTo')}${comma()}${t('langLabel')}`);
  $('#how').textContent = t('howLink'); $('#how').href = ar() ? 'about/' : 'about/en/';
  $('#tablist').setAttribute('aria-label', t('tabs'));
  $$('#tablist button').forEach((b) => { b.textContent = t(`tab.${b.dataset.tab}`); });
  $('#foot').innerHTML = `<p>${esc(t('licence'))}</p><span><a href="https://github.com/${B.project.owner}/${B.project.repo}">${esc(t('code'))}</a> ${esc(t('version', { v: B.project.version }))}</span>`;
  $('#notice').innerHTML = `<form method="dialog" class="form"><h2 id="nt">${esc(t('noteTitle'))}</h2><p>${esc(t('note1'))}</p><p>${esc(t('note2'))}</p><div class="acts"><button class="btn main">${esc(t('noteOk'))}</button></div></form>`;
  paintTheme();
}
function paintSystems() {
  $('#sys').hidden = !a.systems.length;
  $('#systems').setAttribute('aria-label', t('systems'));
  $('#systems').innerHTML = a.systems.map((s) => `<button type="button" data-sys="${s.id}" aria-pressed="${s.id === sysId}">${esc(s.name)}<small>${esc(t(`${s.exposure}Short`))}</small></button>`).join('')
    + (sys() ? `<button type="button" class="add" data-act="edit">${esc(t('editSystem'))}<span class="hear"> ${esc(sys().name)}</span></button>` : '')
    + `<button type="button" class="add" data-act="add">${esc(t('addSystem'))}</button>`;
  $('#banner').hidden = !mine;
  $('#banner').innerHTML = mine ? `<div class="wrap"><p>${esc(t('exampleOn'))}</p><button type="button" class="link" data-act="example-off">${esc(t('exampleOff'))}</button></div>` : '';
}
const needSystem = () => `<div class="sheet first"><h2>${esc(t('firstTitle'))}</h2><p>${esc(t('firstText'))}</p><div class="acts"><button type="button" class="btn main" data-act="add">${esc(t('addSystem'))}</button><button type="button" class="btn" data-act="example">${esc(t('example'))}</button></div></div>`;

// what can be read before there is a system to answer for
function toRead() {
  const block = (d) => `<div><h3>${esc(pick(d))}</h3>${B.subdomains.filter((s) => s.id.startsWith(`${d.id}-`)).map((s) => {
    const list = B.controls.filter((c) => c.subdomain === s.id);
    return `<details><summary><span>${num(s.id)} ${esc(pick(s))}</span><b>${list.length}</b></summary><ul>${list.map((c) => `<li><bdi>${c.id}</bdi><p>${esc(pick(c))}</p></li>`).join('')}</ul></details>`;
  }).join('')}</div>`;
  const of = (id) => B.domains.filter((d) => id.includes(d.id)).map(block).join('');
  return `<section class="read"><h2>${esc(t('readTitle', { n: B.controls.length }))}</h2><p>${esc(t('readText', { d: B.domains.length, s: B.subdomains.length }))}</p><div class="sheet"><div>${of('134')}</div><div>${of('2')}</div></div></section>`;
}
function plan() {
  const two = (d) => core.monthsFor(d, 'internet') !== core.monthsFor(d, 'internal');
  return `<section class="read"><h2>${esc(t('planTitle'))}</h2><p>${esc(t('planText', { n: B.duties.length }))}</p><div class="sheet"><table class="tab stack"><thead><tr><th scope="col">${esc(t('dlTask'))}</th><th scope="col">${esc(t('dlEvery'))}</th></tr></thead><tbody>${B.duties.map((d) => `<tr><th scope="row">${esc(pick(d))}<small>${num(d.id)}</small></th><td data-k="${esc(t('dlEvery'))}"><div>${esc(every(core.monthsFor(d, 'internet')))}${two(d) ? `<small>${esc(t('internalShort'))}: ${esc(every(core.monthsFor(d, 'internal')))}</small>` : ''}</div></td></tr>`).join('')}</tbody></table></div></section>`;
}

/* ---------- the register ---------- */
const stateOf = (c) => core.holder(c, a, sys()).status[c.id] || 'unset';
function paintStand() {
  const n = core.tally(B, a, sys());
  const rows = core.schedule(B, a, sys(), today()).filter((r) => r.next).sort((x, y) => x.days - y.days);
  const next = rows[0];
  const map = B.domains.map((d) => {
    const list = B.controls.filter((c) => c.domain === d.id);
    return `<div><h3>${esc(pick(d))}</h3><div class="cells">${list.map((c, i) => `<a href="#r-${c.id}" class="${stateOf(c)}${list[i + 1] && list[i + 1].subdomain !== c.subdomain ? ' end' : ''}" title="${c.id}${comma()}${esc(t(`st.${stateOf(c)}`))}" aria-label="${c.id}${comma()}${esc(t(`st.${stateOf(c)}`))}" tabindex="-1"></a>`).join('')}</div></div>`;
  }).join('');
  $('#stand').innerHTML = `<div class="stand-top"><h2>${esc(t('inPlace', { n: n.done, total: n.applicable }))}</h2><p>${next ? `${esc(t('nextUp'))}: ${esc(pick(next))}${comma()}<b class="due ${next.state}">${esc(dueText(next))}</b>` : esc(t('noDates'))} <button type="button" class="link" data-goto="deadlines">${esc(t('seeDeadlines'))}</button></p></div>`
    + `<div class="map" role="group" aria-label="${esc(t('mapLabel'))}">${map}</div>`
    + `<div class="key">${[...core.STATUSES, 'unset'].map((s) => `<span><span class="cells"><a class="${s}"></a></span>${esc(t(`st.${s}`))} ${n[s]}</span>`).join('')}</div>`;
}
const seg = (c) => `<div class="seg" role="group" aria-label="${esc(t('statusOf', { id: c.id }))}">${core.STATUSES.map((s) => `<button type="button" data-id="${c.id}" data-st="${s}" aria-pressed="${stateOf(c) === s}">${esc(t(`st.${s}`))}</button>`).join('')}</div>`;
function requirement(c) {
  const h = core.holder(c, a, sys()); const duty = B.duties.find((d) => d.id === c.id);
  const has = h.notes[c.id] || h.owners[c.id]; const open = openRecords.has(c.id);
  return `<article class="req" id="r-${c.id}"><bdi class="num">${c.id}</bdi><div><p class="ask">${esc(pick(c))}</p><p class="proof"><b>${esc(t('proof'))}</b> ${esc(pick(c, 'proof'))}</p>`
    + `<p class="more">${duty ? `<span class="when">${esc(every(core.monthsFor(duty, sys().exposure)))}</span>` : ''}${c.shared ? `<span>${esc(t('sharedTag'))}</span>` : ''}<span>${esc(t('page', { n: c.page }))}</span>${c.ecc && !c.group ? `<span>${t('tightens', { ref: num(c.ecc) })}</span>` : ''}`
    + `<button type="button" class="link" data-act="record" data-id="${c.id}" aria-expanded="${open}">${esc(t(has ? 'recorded' : 'record'))}<span class="hear"> ${c.id}</span></button></p></div>${seg(c)}`
    + (open ? `<div class="rec"><label>${esc(t('noteLabel'))}<textarea data-field="notes" data-id="${c.id}" maxlength="4000">${esc(h.notes[c.id] || '')}</textarea></label><label>${esc(t('ownerLabel'))}<input type="text" data-field="owners" data-id="${c.id}" maxlength="120" value="${esc(h.owners[c.id] || '')}"></label></div>` : '') + '</article>';
}
function paintRows() {
  const dated = new Set(B.duties.map((d) => d.id));
  const keep = (c) => filter === 'all' || (filter === 'dated' ? dated.has(c.id) : filter === 'unset' ? stateOf(c) === 'unset' : ['open', 'partial', 'unset'].includes(stateOf(c)));
  const list = core.search(B, query).filter(keep);
  const refs = new Map(B.groups.map((g) => [g.id, g.ecc]));
  let html = '';
  for (const d of B.domains) {
    let inner = '';
    for (const s of B.subdomains.filter((x) => x.id.startsWith(`${d.id}-`))) {
      const rows = list.filter((c) => c.subdomain === s.id);
      if (!rows.length) continue;
      let last = null;
      inner += `<section class="sheet sub"><header><h3>${num(s.id)} ${esc(pick(s))}</h3>${s.ecc ? '' : `<p>${esc(t('onlyHere'))}</p>`}</header>`;
      for (const c of rows) {
        if (c.group && c.group !== last && refs.get(c.group)) inner += `<p class="grp">${num(c.group)} ${t('adds', { ref: num(refs.get(c.group)) })}</p>`;
        last = c.group; inner += requirement(c);
      }
      inner += '</section>';
    }
    if (inner) html += `<section class="dom"><h2>${esc(pick(d))}</h2>${inner}</section>`;
  }
  $('#rows').innerHTML = html || `<p class="sheet none">${esc(t('none'))}</p>`;
}
function paintFilters() { $$('#filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === filter)); }
function register(el) {
  if (!sys()) { el.innerHTML = needSystem() + toRead(); return; }
  el.innerHTML = `<div class="sheet stand" id="stand"></div><div class="find"><input type="search" id="q" value="${esc(query)}" placeholder="${esc(t('searchHint'))}" aria-label="${esc(t('search'))}"><div class="seg" id="filters" role="group" aria-label="${esc(t('filter'))}">${['all', 'gaps', 'unset', 'dated'].map((f) => `<button type="button" data-filter="${f}">${esc(t(`f.${f}`))}</button>`).join('')}</div></div><div id="rows"></div>`;
  paintFilters(); paintStand(); paintRows();
}

/* ---------- deadlines ---------- */
function deadlines(el) {
  if (!sys()) { el.innerHTML = needSystem() + plan(); return; }
  const now = today(); const rows = core.schedule(B, a, sys(), now);
  const months = core.yearAhead(rows, now);
  const order = [...rows].sort((x, y) => (x.next ? x.days : 1e6 + x.months) - (y.next ? y.days : 1e6 + y.months));
  const mark = (ids, cls) => ids.map(() => `<i${cls}></i>`).join('');
  el.innerHTML = `<div class="head"><div><h2>${esc(t('dlTitle'))}</h2><p>${esc(t('dlIntro', { n: B.duties.length }))}</p></div><div class="acts"><button type="button" class="btn" data-act="ics">${esc(t('dlIcs'))}</button></div></div>`
    + `<figure class="sheet year"><ul class="months">${months.map((m) => `<li><div class="col" aria-hidden="true">${mark(m.dated, '')}${mark(m.undated, ' class="w"')}</div><b>${m.dated.length + m.undated.length}</b><span>${esc(dateText(`${m.month}-01`, { month: ar() ? 'long' : 'short' }))}</span></li>`).join('')}</ul><p>${esc(t('dlHollow'))}</p></figure>`
    + `<div class="sheet"><table class="tab stack"><thead><tr><th scope="col">${esc(t('dlTask'))}</th><th scope="col">${esc(t('dlEvery'))}</th><th scope="col">${esc(t('dlLast'))}</th><th scope="col">${esc(t('dlNext'))}</th></tr></thead><tbody>`
    + order.map((r) => `<tr><th scope="row">${esc(pick(r))}<small>${num(r.id)}${r.shared ? ` ${esc(t('sharedTag'))}` : ''}</small></th><td class="fit" data-k="${esc(t('dlEvery'))}">${esc(every(r.months))}</td><td class="fit" data-k="${esc(t('dlLast'))}"><div class="set"><input type="date" max="${now}" data-last="${r.id}" value="${r.last || ''}" aria-label="${esc(t('lastFor', { task: pick(r) }))}"><button type="button" class="link" data-act="today" data-id="${r.id}">${esc(t('dlToday'))}<span class="hear">${comma()}${esc(pick(r))}</span></button></div></td><td class="due ${r.state}" data-k="${esc(t('dlNext'))}"><div>${esc(dueText(r))}${r.next ? `<small>${esc(dateText(r.next))}</small>` : ''}</div></td></tr>`).join('') + '</tbody></table></div>';
}

/* ---------- what changed ---------- */
function changes(el) {
  el.innerHTML = `<div class="head"><div><h2>${esc(t('chTitle'))}</h2><p>${esc(t('chIntro'))}</p></div></div>` + B.changes.map((c) => `<article class="sheet chg"><h3>${/^\d/.test(c.id) ? `${num(c.id)} ` : ''}${esc(pick(c, 'title'))}</h3><p>${esc(t(c.annex ? 'chAnnex' : 'chFound'))}</p><dl><div><dt>${esc(t('chBefore'))}</dt><dd>${esc(pick(c, 'before'))}</dd></div><div><dt>${esc(t('chAfter'))}</dt><dd>${esc(pick(c, 'after'))}</dd></div><div><dt>${esc(t('chDo'))}</dt><dd>${esc(pick(c, 'do'))}</dd></div></dl></article>`).join('');
}

/* ---------- crosswalk ---------- */
function crosswalk(el) {
  const refs = (l) => `<div class="refs">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
  el.innerHTML = `<div class="head"><div><h2>${esc(t('cwTitle'))}</h2><p>${esc(t('cwIntro'))}</p></div></div><div class="sheet"><table class="tab stack"><thead><tr><th scope="col">${esc(t('cwSub'))}</th><th scope="col">${esc(t('cwEcc'))}</th><th scope="col">ISO 27001</th><th scope="col">NIST CSF 2.0</th></tr></thead><tbody>`
    + B.subdomains.map((s) => `<tr><th scope="row">${num(s.id)} ${esc(pick(s))}</th><td class="fit" data-k="${esc(t('cwEcc'))}">${s.ecc ? num(s.ecc) : esc(t('onlyHere'))}</td><td data-k="ISO 27001">${refs(B.crosswalk[s.id].iso)}</td><td data-k="NIST CSF 2.0">${refs(B.crosswalk[s.id].csf)}</td></tr>`).join('') + '</tbody></table></div>';
}

/* ---------- report ---------- */
function report(el) {
  if (!sys()) { el.innerHTML = needSystem() + `<div class="acts"><button type="button" class="btn" data-act="load">${esc(t('rpOpen'))}</button></div>`; return; }
  const now = today(); const gaps = B.controls.filter((c) => ['open', 'partial', 'unset'].includes(stateOf(c)));
  const bar = (p) => `<span class="bar"><i data-w="${p ?? 0}"></i></span>`;
  const line = (name, n, late) => `<tr><th scope="row">${name}</th><td class="fit" data-k="${esc(t('rpPercent'))}">${n.percent === null ? esc(t('st.na')) : `<bdi>${n.percent}%</bdi> ${esc(t('inPlace', { n: n.done, total: n.applicable }))}`}</td><td>${bar(n.percent)}</td>${late === undefined ? '' : `<td class="fit" data-k="${esc(t('rpLate'))}">${late}</td>`}</tr>`;
  el.innerHTML = `<div class="head"><div><h2>${esc(t('rpTitle'))}</h2><p>${esc(t('rpIntro'))}</p></div><div class="acts"><button type="button" class="btn main" data-act="print">${esc(t('rpPrint'))}</button><button type="button" class="btn" data-act="csv">${esc(t('rpCsv'))}</button><button type="button" class="btn" data-act="save">${esc(t('rpSave'))}</button><button type="button" class="btn" data-act="load">${esc(t('rpOpen'))}</button></div></div>`
    + `<div class="sheet rep"><p>${esc(t('rpDate', { d: dateText(now) }))}</p><table class="tab stack"><thead><tr><th scope="col">${esc(t('rpSystem'))}</th><th scope="col">${esc(t('rpPercent'))}</th><th></th><th scope="col">${esc(t('rpLate'))}</th></tr></thead><tbody>${a.systems.map((s) => line(`${esc(s.name)}<small>${esc(t(`${s.exposure}Short`))}</small>`, core.tally(B, a, s), core.schedule(B, a, s, now).filter((r) => r.state === 'late').length)).join('')}</tbody></table>`
    + `<h3>${esc(sys().name)}${comma()}${esc(ar() ? t('rpDomains') : t('rpDomains').toLowerCase())}</h3><table class="tab stack"><tbody>${core.byDomain(B, a, sys()).map((d) => line(esc(pick(d)), d)).join('')}</tbody></table>`
    + `<h3>${esc(t('rpGaps', { name: sys().name }))} (${gaps.length})</h3>${gaps.length ? `<table class="tab stack"><tbody>${gaps.map((c) => `<tr><th scope="row"><bdi>${c.id}</bdi> ${esc(pick(c))}<small>${esc(t('rpNeedsProof'))}: ${esc(pick(c, 'proof'))}</small></th><td class="fit">${esc(t(`st.${stateOf(c)}`))}</td></tr>`).join('')}</tbody></table>` : `<p>${esc(t('rpNoGaps'))}</p>`}</div>`;
  $$('.bar i', el).forEach((i) => { i.style.width = `${i.dataset.w}%`; });
}

function about(el) {
  const part = (k, body) => `<div><h3>${esc(t(k))}</h3><p>${esc(t(body))}</p></div>`;
  el.innerHTML = `<div class="about"><h2>${esc(t('abTitle'))}</h2><p class="lead">${esc(t('abWhat'))}</p>${part('abCountTitle', 'abCount')}${part('abTextTitle', 'abText')}${part('abPrivacyTitle', 'abPrivacy')}<div><h3>${esc(t('abSources'))}</h3><ul>${B.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(pick(s))}</a></li>`).join('')}</ul></div></div>`;
}

const VIEWS = { register, deadlines, changes, crosswalk, report, about };
function show(name = tab) {
  tab = name;
  $$('#tablist button').forEach((b) => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const p = $('#panel'); p.setAttribute('aria-labelledby', `tab-${tab}`);
  VIEWS[tab](p); paintSystems();
}

/* ---------- dialogs ---------- */
function editSystem(s) {
  const box = $('#editor'); const kind = s?.exposure || 'internet';
  box.innerHTML = `<form method="dialog" class="form"><h2 id="et">${esc(t(s ? 'editSystem' : 'addSystem'))}${s ? ` ${esc(s.name)}` : ''}</h2><label>${esc(t('sysName'))}<input type="text" name="name" required maxlength="80" placeholder="${esc(t('sysNameHint'))}" value="${esc(s?.name || '')}"></label><fieldset><legend>${esc(t('sysKind'))}</legend>${core.EXPOSURES.map((e) => `<label><input type="radio" name="kind" value="${e}"${e === kind ? ' checked' : ''}>${esc(t(e))}</label>`).join('')}</fieldset><p>${esc(t('sysKindWhy'))}</p><div class="acts"><button class="btn main" value="save">${esc(t('save'))}</button><button class="btn" value="" formnovalidate>${esc(t('cancel'))}</button>${s ? `<button class="link" value="remove" formnovalidate>${esc(t('remove'))}</button>` : ''}</div></form>`;
  box.onclose = async () => {
    const f = new FormData($('form', box)); const name = String(f.get('name')).trim();
    if (box.returnValue === 'remove') {
      if (await sure(t('removeSure', { name: s.name }), t('removeYes'))) { a.systems = a.systems.filter((x) => x !== s); sysId = a.systems[0]?.id || null; save(); show(); }
    } else if (box.returnValue === 'save' && name) {
      if (s) Object.assign(s, { name, exposure: f.get('kind') });
      else { sysId = `s${Date.now().toString(36)}`; a.systems.push(core.newSystem(sysId, name, f.get('kind'))); if (!['register', 'deadlines', 'report'].includes(tab)) tab = 'register'; }
      save(); show();
    }
  };
  box.returnValue = ''; box.showModal(); $('[name=name]', box).focus();
}
function sure(text, yes) {
  const box = $('#editor');
  box.innerHTML = `<form method="dialog" class="form"><h2 id="et">${esc(text)}</h2><div class="acts"><button class="btn warn" value="yes">${esc(yes)}</button><button class="btn" value="" autofocus>${esc(t('cancel'))}</button></div></form>`;
  return new Promise((done) => { box.onclose = () => done(box.returnValue === 'yes'); box.returnValue = ''; box.showModal(); });
}
let flashing;
function flash(text) { const f = $('#flash'); f.textContent = text; f.hidden = false; clearTimeout(flashing); flashing = setTimeout(() => { f.hidden = true; }, 4000); }
function give(name, text, type) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); flash(t('saved'));
}

function openExample() { if (!mine) mine = { a, sysId }; a = core.clean(B, example(today(), lang)); sysId = a.systems[0].id; filter = 'all'; query = ''; openRecords.clear(); show(tab === 'about' ? 'register' : tab); }
function closeExample() { if (!mine) return; ({ a, sysId } = mine); mine = null; openRecords.clear(); show(); if (location.hash === '#example') history.replaceState(null, '', location.pathname); }

const ACTS = {
  add: () => editSystem(null),
  edit: () => editSystem(sys()),
  example: openExample,
  'example-off': closeExample,
  record(b) { const id = b.dataset.id; const open = !openRecords.has(id); openRecords[open ? 'add' : 'delete'](id); paintRows(); (open ? $(`#r-${id} textarea`) : $(`#r-${id} [data-act=record]`))?.focus(); },
  today(b) { setLast(b.dataset.id, today()); $(`[data-act=today][data-id="${b.dataset.id}"]`)?.focus(); },
  ics: () => give('cscc-deadlines.ics', core.toIcs(B, a, lang, today()), 'text/calendar'),
  csv: () => give('cscc-register.csv', core.toCsv(B, a, lang, { head: [t('rpSystem'), ar() ? 'الرقم' : 'Number', ar() ? 'المتطلب' : 'Requirement', ar() ? 'الحالة' : 'Status', t('noteLabel'), t('ownerLabel'), t('dlLast')], status: Object.fromEntries([...core.STATUSES, 'unset'].map((s) => [s, t(`st.${s}`)])) }), 'text/csv'),
  save: () => give('cscc-assessment.json', JSON.stringify(a, null, 2), 'application/json'),
  load: () => $('#file').click(),
  print: () => print(),
};
function setLast(id, v) { const d = core.holder(byId.get(id), a, sys()).done; if (v) d[id] = v; else delete d[id]; save(); show(); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('button, .cells a[href]');
  if (!b) return;
  if (b.matches('.cells a')) { // a filter may be hiding the row, so it is lifted first
    e.preventDefault(); const row = b.getAttribute('href');
    if (!$(row)) { filter = 'all'; query = ''; $('#q').value = ''; paintFilters(); paintRows(); }
    $(row).scrollIntoView({ block: 'center' }); $(`${row} button`).focus({ preventScroll: true }); return;
  }
  if (b.dataset.tab) { show(b.dataset.tab); return; }
  if (b.dataset.goto) { show(b.dataset.goto); $(`#tab-${b.dataset.goto}`).focus({ preventScroll: true }); scrollTo(0, 0); return; }
  if (b.dataset.sys) { sysId = b.dataset.sys; openRecords.clear(); if (!mine) store.set('system', sysId); show(); $(`[data-sys="${sysId}"]`).focus({ preventScroll: true }); return; }
  if (b.dataset.filter) { filter = b.dataset.filter; paintFilters(); paintRows(); return; }
  if (b.dataset.st) {
    const { id, st } = b.dataset; const h = core.holder(byId.get(id), a, sys()).status;
    if (h[id] === st) delete h[id]; else h[id] = st;
    // only the row and the map change, so the list does not jump under the reader's hand
    $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', h[id] === x.dataset.st));
    save(); paintStand(); return;
  }
  ACTS[b.dataset.act]?.(b);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'q') { query = el.value; paintRows(); }
  if (el.dataset.field) { const h = core.holder(byId.get(el.dataset.id), a, sys())[el.dataset.field]; if (el.value.trim()) h[el.dataset.id] = el.value; else delete h[el.dataset.id]; save(); }
});
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.last) { if (!el.value || (core.isDate(el.value) && el.value <= today())) { setLast(el.dataset.last, el.value); $(`[data-last="${el.dataset.last}"]`)?.focus(); } return; }
  if (el.id !== 'file' || !el.files[0]) return;
  let got = null;
  try { got = JSON.parse(await el.files[0].text()); } catch { /* said below */ }
  el.value = '';
  if (got?.schema !== core.SCHEMA) { flash(t('badFile')); return; }
  if (!mine && a.systems.length && !(await sure(t('replaceSure'), t('replaceYes')))) return;
  mine = null; a = core.clean(B, got); sysId = a.systems[0]?.id || null; openRecords.clear(); save(); show(); flash(t('opened'));
});
$('#tablist').addEventListener('keydown', (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
  const all = $$('#tablist button'); const b = all[(all.indexOf(document.activeElement) + (ar() ? -step : step) + all.length) % all.length];
  show(b.dataset.tab); b.focus();
});
$('#lang').addEventListener('click', () => { lang = ar() ? 'en' : 'ar'; store.set('lang', lang); if (mine) { const at = a.systems.findIndex((s) => s.id === sysId); const names = example(today(), lang).systems; a.systems.forEach((s, i) => { if (names[i]) s.name = names[i].name; }); sysId = a.systems[at]?.id; } paintFrame(); show(); });
$('#theme').addEventListener('click', () => { document.documentElement.dataset.theme = dark() ? 'light' : 'dark'; store.set('theme', document.documentElement.dataset.theme); paintTheme(); });

async function start() {
  const theme = store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  try { const r = await fetch('data/bundle.json'); if (!r.ok) throw new Error(r.status); B = await r.json(); } catch { document.body.classList.remove('loading'); $('#failed').hidden = false; return; }
  byId = new Map(B.controls.map((c) => [c.id, c]));
  const asked = new URLSearchParams(location.search).get('lang') || store.get('lang');
  if (asked === 'en') lang = 'en';
  try { a = core.clean(B, JSON.parse(store.get('answers') || '{}')); } catch { /* a damaged copy starts empty */ }
  sysId = a.systems.some((s) => s.id === store.get('system')) ? store.get('system') : a.systems[0]?.id || null;
  paintFrame(); show();
  if (location.hash === '#example') openExample();
  document.body.classList.remove('loading');
  $('#notice').showModal();
}
start();
