// Films the stage and writes the clips, posters, share pictures and README pictures.
// Needs playwright and ffmpeg. Neither is needed to use or test the tool.
//   node film/film.mjs            everything
//   node film/film.mjs stills       the share pictures, screenshots and logo only
//   node film/film.mjs ar 4,9,15  only these seconds, as pictures in film/out
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mark } from '../scripts/mark.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url)); const about = join(root, 'docs/about'); const FPS = 25; const POSTER = 10.6;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  let f = normalize(new URL(req.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html';
  try { const body = await readFile(join(root, f)); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(body); } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const open = (lang, w, h, scale = 1) => browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, locale: lang === 'ar' ? 'ar-KW' : 'en-GB', colorScheme: 'light' }).then((c) => c.newPage());
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...a]);

async function stage(lang, w, h) {
  const page = await open(lang, w, h); page.on('pageerror', (e) => { throw e; });
  await page.goto(`${base}/film/stage.html?lang=${lang}&w=${w}&h=${h}`); await page.waitForFunction(() => window.film);
  return page;
}
async function clip(lang, w, h, name) {
  const page = await stage(lang, w, h); const total = await page.evaluate(() => film.LENGTH) * FPS;
  const enc = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(about, `${name}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => film.draw(t), i / FPS);
    const shot = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!enc.stdin.write(shot)) await new Promise((ok) => enc.stdin.once('drain', ok));
    if (i === Math.round(POSTER * FPS)) await writeFile(join(about, `${name}.jpg`), await page.screenshot({ type: 'jpeg', quality: 86 }));
  }
  enc.stdin.end(); await new Promise((ok) => enc.once('close', ok)); await page.context().close(); console.log(name);
}
async function register(lang) {
  const page = await open(lang, 1280, 900, 2);
  await page.goto(`${base}/docs/?lang=${lang}#example`); await page.click('#notice .main'); await page.waitForTimeout(200);
  await page.screenshot({ path: join(root, `media/register-${lang}.png`) });
  await page.click('#tab-deadlines'); await page.waitForTimeout(200); await page.screenshot({ path: join(root, `media/deadlines-${lang}.png`) });
  await page.context().close();
}
async function share(lang) {
  const p = JSON.parse(await readFile(join(root, 'data/project.json'))); const ar = lang === 'ar';
  const page = await open(lang, 1200, 630); await page.goto(`${base}/film/stage.html?lang=${lang}&w=1200&h=630`); await page.waitForFunction(() => window.film);
  await page.evaluate(({ svg, h, s, dir }) => { document.body.innerHTML = `<div dir="${dir}" style="width:1200px;height:630px;box-sizing:border-box;padding:0 90px;display:flex;align-items:center;gap:80px;color:#eef1f3"><div style="flex:1"><div dir="ltr" style="font-size:34px;color:#6fb9dc;font-weight:500;text-align:${dir === 'rtl' ? 'right' : 'left'}">CSCC-2:2026</div><div style="font-size:64px;font-weight:600;line-height:1.35;margin:14px 0 20px">${h}</div><div style="font-size:31px;line-height:1.6;color:#aeb9c0">${s}</div></div>${svg}</div>`; },
    { svg: mark({ size: 320, tile: '', attrs: ' style="position:static;flex:none"' }), dir: ar ? 'rtl' : 'ltr', h: ar ? p.name_ar : 'Saudi critical systems controls', s: ar ? '86 متطلبا لكل نظام<br>ومواعيدها في تقويم واحد' : '86 requirements for each system,<br>and every deadline on one calendar' });
  await page.screenshot({ path: join(about, `share-${lang}.jpg`), type: 'jpeg', quality: 90 }); await page.context().close();
}

const [only, seconds] = process.argv.slice(2);
if (seconds) {
  await mkdir(join(root, 'film/out'), { recursive: true });
  for (const [w, h, tag] of [[1600, 900, 'wide'], [720, 960, 'phone']]) {
    const page = await stage(only, w, h);
    for (const t of seconds.split(',').map(Number)) { await page.evaluate((x) => film.draw(x), t); await page.screenshot({ path: join(root, `film/out/${only}-${tag}-${t}.png`) }); }
    await page.context().close();
  }
} else {
  const stills = only === 'stills';
  await mkdir(join(root, 'media'), { recursive: true });
  if (!stills) await Promise.all(['ar', 'en'].flatMap((l) => [clip(l, 1600, 900, `film-${l}`), clip(l, 720, 960, `film-${l}-phone`)]));
  for (const l of ['ar', 'en']) {
    if (!stills) ffmpeg('-i', join(about, `film-${l}.mp4`), '-vf', 'fps=10,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', join(root, `media/film-${l}.gif`));
    await share(l); await register(l);
  }
  for (const [name, o] of [['mark', {}], ['mark-on-dark', { tile: '' }], ['mark-on-light', { tile: '', core: '#1d242a', tick: '#75808a', due: '#0b5f86' }]]) {
    const svg = mark({ size: 512, ...o }); await writeFile(join(root, `media/${name}.svg`), `${svg}\n`);
    const page = await open('en', 512, 512, 2); await page.setContent(`<body style="margin:0">${svg.replace('<svg', '<svg style="display:block"')}`); await page.screenshot({ path: join(root, `media/${name}.png`), omitBackground: true }); await page.context().close();
  }
}
await browser.close(); server.close();
