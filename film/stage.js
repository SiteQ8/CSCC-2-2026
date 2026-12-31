// The film as a function of time: draw(t) paints the picture at t seconds, and film.mjs photographs it.
// Only the middle part is live. It is the register itself, opened on its example.
import { monthsFor } from '/docs/assets/core.js';

const q = new URLSearchParams(location.search);
const ar = q.get('lang') !== 'en'; const W = Number(q.get('w')); const H = Number(q.get('h')); const tall = H > W;
const B = await (await fetch('/docs/data/bundle.json')).json();
const LENGTH = 24;

const say = ar ? {
  name: B.project.name_ar, year: 'سنة نظام واحد متصل بالإنترنت', tasks: 'مهمة في السنة', app: 'سجل ما أنجزته اليوم فيتغير موعده', end: ['86 متطلبا لكل نظام', 'ومواعيدها في تقويم واحد'],
} : {
  name: 'Critical systems toolkit', year: 'One internet-facing system, one year', tasks: 'tasks a year', app: 'Mark a task done today, and its date moves', end: ['86 requirements for each system', 'and every deadline on one calendar'],
};
const link = B.project.site.replace(/^https:\/\/|\/$/g, '');

const INK = '#eef1f3'; const SOFT = '#aeb9c0'; const LINE = '#3a444c'; const BLUE = '#6fb9dc';
const clamp = (x) => Math.min(1, Math.max(0, x));
const out = (x) => 1 - (1 - clamp(x)) ** 4;
const both = (x) => { const c = clamp(x); return c < 0.5 ? 4 * c ** 3 : 1 - (-2 * c + 2) ** 3 / 2; };
const span = (t, a, b) => (t - a) / (b - a);
const mix = (a, b, k) => a + (b - a) * k;

const art = document.querySelector('#art'); art.setAttribute('viewBox', `0 0 ${W} ${H}`); art.setAttribute('width', W); art.setAttribute('height', H);
const text = (s, x, y, size, { fill = INK, weight = 500, anchor = 'middle', o = 1, ltr = false } = {}) => (o <= 0 ? '' : `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" direction="${ar && !ltr ? 'rtl' : 'ltr'}" opacity="${o}">${s}</text>`);
const box = (x, y, w, h, r, fill, o = 1) => (o <= 0 ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" opacity="${o}"/>`);

/* the year, as rows of tasks and columns of months */
const rows = B.duties.filter((d) => monthsFor(d, 'internet') <= 12);
const G = tall
  ? { side: 44, label: ar ? 262 : 326, top: 398, row: 40, size: 20, mark: ar ? 17 : 15, countX: W / 2, countY: 196, big: 132 }
  : { side: 110, label: 425, top: 214, row: 47, size: 25, mark: 23, countX: 0, countY: 0, big: 190 };
const gridW = tall ? W - 2 * G.side - G.label : 640;
const step = gridW / 12;
const colX = (m) => { const x = G.side + G.label + step * (m + 0.5); return ar ? W - x : x; };
const side = (x) => (ar ? W - x : x);

/* the mark */
const M = tall ? { x: W / 2, y: 380, s: 6.4 } : { x: W / 2, y: 340, s: 7.4 };
const tick = (i) => { const r = (i * 30 - 90) * Math.PI / 180; return { x: M.x + 21 * M.s * Math.cos(r), y: M.y + 21 * M.s * Math.sin(r), deg: i * 30, len: 7 * M.s, w: 3.6 * M.s }; };
function bar({ x, y, deg, len, w }, fill, grow = 1, o = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${deg})" opacity="${o}"><rect x="${-w / 2}" y="${-(len + w) / 2}" width="${w}" height="${(len + w) * grow}" rx="${w / 2}" fill="${fill}"/></g>`;
}
function mark(t, o) {
  const k = out(span(t, 0, 0.7)); const c = 17 * M.s * mix(0.8, 1, k);
  let s = box(M.x - c / 2, M.y - c / 2, c, c, 3 * M.s, INK, k * o);
  for (let i = 0; i < 12; i++) { const g = out(span(t, 0.35 + i * 0.07, 0.8 + i * 0.07)); if (g > 0.02) s += bar(tick(i), i === 1 && t > 1.45 ? BLUE : SOFT, g, o); }
  return s;
}
function year(t) {
  const leave = 1 - both(span(t, 11.1, 11.6)); if (leave <= 0) return '';
  const fly = both(span(t, 3.7, 4.7)); const seen = out(span(t, 4.3, 5)) * leave;
  let s = '';
  // the 12 ticks of the mark lie down as the 12 months
  for (let i = 0; i < 12; i++) {
    const a = tick(i); const turn = a.deg > 180 ? a.deg - 360 : a.deg; const to = { x: colX(i), y: G.top - G.row * 0.62, len: 3, w: 5 };
    s += bar({ x: mix(a.x, to.x, fly), y: mix(a.y, to.y, fly), deg: mix(turn, 90, fly), len: mix(a.len, step * 0.6, fly), w: mix(a.w, to.w, fly) }, i === 1 && fly < 0.5 ? BLUE : SOFT, 1, leave);
  }
  let n = 0;
  rows.forEach((d, r) => {
    const y = G.top + r * G.row; const every = monthsFor(d, 'internet');
    s += text(ar ? d.ar : d.en, side(G.side), y + G.size * 0.36, G.size, { anchor: 'start', fill: INK, weight: 400, o: out(span(t, 4.3 + r * 0.035, 4.9 + r * 0.035)) * leave });
    for (let m = 0; m < 12; m++) {
      const due = (m + 1) % every === 0; const at = 5.2 + m * 0.36 + r * 0.02; const k = due ? out(span(t, at, at + 0.28)) : 0;
      s += box(colX(m) - 2.5, y - 2.5, 5, 5, 2.5, LINE, seen * (1 - k));
      if (k > 0) { n += 1; const z = G.mark * mix(0.6, 1, k); s += box(colX(m) - z / 2, y - z / 2, z, z, z * 0.2, BLUE, k * leave); }
    }
  });
  if (tall) {
    s += text(say.year, W / 2, 74, 32, { o: seen, weight: 600 }) + text(n, W / 2, 230, G.big, { o: seen, weight: 600, fill: BLUE }) + text(say.tasks, W / 2, 292, 30, { o: seen, fill: SOFT });
  } else {
    const x = side(G.side + G.label + gridW + (W - 2 * G.side - G.label - gridW) / 2 + 50);
    s += text(say.year, side(G.side), 110, 42, { anchor: 'start', o: seen, weight: 600 }) + text(n, x, 520, G.big, { o: seen, weight: 600, fill: BLUE }) + text(say.tasks, x, 584, 32, { o: seen, fill: SOFT });
  }
  return s;
}
const title = (o) => (tall
  ? text(B.project.framework, W / 2, 690, 72, { weight: 600, o, ltr: true }) + text(say.name, W / 2, 762, 40, { fill: SOFT, o })
  : text(B.project.framework, W / 2, 660, 84, { weight: 600, o, ltr: true }) + text(say.name, W / 2, 736, 44, { fill: SOFT, o }));

/* the register */
const app = document.querySelector('#app'); const frame = document.querySelector('iframe'); const hand = document.querySelector('#hand'); const ring = document.querySelector('#ring');
const A = tall ? { x: 30, y: 150, w: 660, h: 780, inner: 390 } : { x: 100, y: 130, w: 1400, h: 720, inner: 1180 };
A.k = A.w / A.inner;
Object.assign(app.style, { left: `${A.x}px`, top: `${A.y}px`, width: `${A.w}px`, height: `${A.h}px` });
Object.assign(frame.style, { width: `${A.inner}px`, height: `${A.h / A.k}px`, transform: `scale(${A.k})` });
const TASK = '2-8-2'; const button = () => frame.contentDocument.querySelector(`[data-act=today][data-id="${TASK}"]`);
const place = (el) => { const r = el.getBoundingClientRect(); return { x: r.x * A.k, y: r.y * A.k, w: r.width * A.k, h: r.height * A.k }; };
let from = 0; let done = false; let to = 0;
function live(t) {
  const o = both(span(t, 11.4, 12)) * (1 - both(span(t, 19.6, 20.1))); app.style.opacity = o; hand.style.opacity = 0; ring.style.opacity = 0;
  if (o <= 0) return '';
  const win = frame.contentWindow; const doc = frame.contentDocument;
  if (!done && t >= 14.6) { button().click(); doc.activeElement.blur(); done = true; from = win.scrollY; const r = button().closest('tr').getBoundingClientRect(); to = Math.max(0, from + r.y + r.height / 2 - A.h / A.k / 2); }
  if (done) win.scrollTo(0, mix(from, to, both(span(t, 15.3, 16.5))));
  const b = place(button()); const k = both(span(t, 12.6, 14.1)); const press = t > 14.45 && t < 14.75 ? 0.86 : 1;
  if (!done || t < 15) Object.assign(hand.style, { opacity: o * (1 - out(span(t, 14.8, 15))), transform: `scale(${press})`, left: `${A.x + mix(A.w * 0.5, done ? hand.at.x : b.x + b.w / 2, k)}px`, top: `${A.y + mix(A.h * 0.86, done ? hand.at.y : b.y + b.h / 2, k)}px` });
  if (!done) hand.at = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  if (done) { const r = place(button().closest('tr')); Object.assign(ring.style, { opacity: out(span(t, 16.3, 16.7)), left: `${r.x + 2}px`, top: `${r.y}px`, width: `${r.w - 12}px`, height: `${r.h - 8}px` }); }
  return text(say.app, W / 2, tall ? 92 : 82, tall ? 33 : 40, { o, weight: 600 });
}
function draw(t) {
  let s = '';
  if (t < 3.7) s += mark(t, 1);
  if (t >= 3.7 && t < 4.3) { const o = 1 - out(span(t, 3.7, 4.1)); const c = 17 * M.s; s += box(M.x - c / 2, M.y - c / 2, c, c, 3 * M.s, INK, o); }
  if (t < 4.2) s += title(out(span(t, 1.1, 1.8)) * (1 - both(span(t, 3.6, 4))));
  if (t >= 3.7) s += year(t);
  s += live(t);
  if (t > 19.9) {
    const u = t - 20; s += mark(u, 1); const o = out(span(u, 0.9, 1.5)); const y = tall ? 670 : 640; const z = tall ? 36 : 44;
    s += text(say.end[0], W / 2, y, z, { weight: 600, o }) + text(say.end[1], W / 2, y + z * 1.5, z, { weight: 600, o }) + text(link, W / 2, y + z * 1.5 + (tall ? 86 : 84), tall ? 28 : 32, { fill: BLUE, o: out(span(u, 1.3, 1.9)), ltr: true });
  }
  art.innerHTML = s;
}

frame.src = `/docs/?lang=${ar ? 'ar' : 'en'}#example`;
await new Promise((ok) => { frame.onload = ok; });
const doc = frame.contentDocument;
while (!doc.querySelector('#notice[open]')) await new Promise((ok) => setTimeout(ok, 50));
doc.querySelector('#notice .main').click(); doc.querySelector('#tab-deadlines').click(); doc.activeElement.blur();
const y = doc.querySelector(tall ? '.year + .sheet' : '.year').getBoundingClientRect().y; frame.contentWindow.scrollTo(0, y - (tall ? 60 : 20));
await Promise.all([document.fonts.ready, ...[400, 500, 600].flatMap((w) => [`${w} 20px "Plex Arabic"`]).map((f) => document.fonts.load(f, 'ابA1'))]);
draw(0);
window.film = { draw, LENGTH };
