// Puts data/ together into docs/data/bundle.json, the one file the page and the MCP server read, and writes the page
// titles from data/project.json. Run with --check to fail when the committed files are behind the data.
import { readFileSync, writeFileSync } from 'node:fs';
import { controls } from '../data/controls.mjs';
import { domains, subdomains, laterPage, parents, tightens, shared } from '../data/structure.mjs';
import { duties } from '../data/duties.mjs';
import { changes } from '../data/changes.mjs';
import { crosswalk } from '../data/crosswalk.mjs';
import { sources } from '../data/sources.mjs';
import { ui } from '../data/ui.mjs';
import { pages } from './pages.mjs';

const root = new URL('../', import.meta.url);
const project = JSON.parse(readFileSync(new URL('data/project.json', root), 'utf8'));
const later = new Map(Object.entries(laterPage).flatMap(([p, ids]) => ids.map((id) => [id, Number(p)])));
const pageOf = new Map(subdomains.map((s) => [s.id, s.page]));

export const bundle = {
  schema: 'cscc-register/1', project, domains, subdomains,
  groups: Object.entries(parents).map(([id, ecc]) => ({ id, ecc })),
  controls: controls.map(([id, en, ar, proof_en, proof_ar]) => {
    const p = id.split('-');
    const subdomain = `${p[0]}-${p[1]}`;
    return { id, domain: p[0], subdomain, group: p.length === 4 ? p.slice(0, 3).join('-') : null, ecc: tightens[id] || null,
      page: later.get(id) || pageOf.get(subdomain), shared: shared.includes(id), en, ar, proof_en, proof_ar };
  }),
  duties, changes, crosswalk, sources, ui,
};

const files = { 'docs/data/bundle.json': `${JSON.stringify(bundle)}\n`, ...pages(bundle) };
const check = process.argv.includes('--check');
let behind = 0;
for (const [name, text] of Object.entries(files)) {
  const url = new URL(name, root);
  if (!check) { writeFileSync(url, text); continue; }
  let now = ''; try { now = readFileSync(url, 'utf8'); } catch { /* missing */ }
  if (now !== text) { behind += 1; console.error(`${name} is behind the data, run npm run build`); }
}
if (behind) process.exit(1);
console.log(`${check ? 'up to date' : 'written'}: ${bundle.controls.length} requirements, ${bundle.duties.length} dated tasks, ${Object.keys(files).length} files`);
