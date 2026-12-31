// The HTML of the site. Names and addresses come from data/project.json, so renaming the tool is one edit.
import { mark } from './mark.mjs';
import * as core from '../docs/assets/core.js';

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; media-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";
// Arabic text keeps its numbers together: 2-8-2 would otherwise be laid out from the right.
const n = (s) => s.replace(/(\d+(?:-\d+)+)/g, '<bdi>$1</bdi>');

function head({ p, title, about, path, up, image, lang, alt }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${title}</title>
<meta name="description" content="${about}">
<meta name="author" content="Ali AlEnezi">
<meta name="theme-color" content="#1d242a">
<link rel="canonical" href="${p.site}${path}">
${alt || ''}<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:url" content="${p.site}${path}">
<meta property="og:image" content="${p.site}${image}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_SA' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/fonts.css">
<link rel="stylesheet" href="${up}assets/styles.css">`;
}

function register(b) {
  const p = b.project; const tabs = ['register', 'deadlines', 'changes', 'crosswalk', 'report', 'about'];
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
${head({ p, title: `${p.name_ar} | ${p.framework}`, about: b.ui.tagline[1], path: '', up: '', image: 'about/share-ar.jpg', lang: 'ar' })}
<script type="module" src="assets/app.js"></script>
</head>
<body class="loading">
<a class="skip" id="skip" href="#panel">${b.ui.skip[1]}</a>
<header class="top"><div class="wrap">
  <div class="id">${mark({ size: 56, tile: '', attrs: ' aria-hidden="true"' })}<div><h1 id="name">${p.name_ar}</h1><p id="tagline">${b.ui.tagline[1]}</p></div></div>
  <div class="tools"><a class="bare" id="how" href="about/">${b.ui.howLink[1]}</a><button type="button" id="theme"></button><button type="button" id="lang" lang="en">English</button></div>
</div></header>
<div class="sys" id="sys" hidden><div class="wrap" id="systems" role="group"></div></div>
<nav class="tabs"><div class="wrap" id="tablist" role="tablist">
${tabs.map((k, i) => `  <button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-controls="panel" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${b.ui[`tab.${k}`][1]}</button>`).join('\n')}
</div></nav>
<div class="note" id="banner" role="status" hidden></div>
<main class="wrap">
  <p id="failed" hidden>${b.ui.loadError[1]} <span lang="en" dir="ltr">${b.ui.loadError[0]}</span></p>
  <noscript><p>يحتاج السجل إلى تفعيل JavaScript في المتصفح. <span lang="en" dir="ltr">The register needs JavaScript.</span></p></noscript>
  <section id="panel" role="tabpanel" tabindex="-1" aria-labelledby="tab-register"></section>
</main>
<footer class="foot"><div class="wrap" id="foot"></div></footer>
<dialog id="notice" aria-labelledby="nt"></dialog>
<dialog id="editor" aria-labelledby="et"></dialog>
<input type="file" id="file" accept="application/json,.json" hidden>
<div class="flash" id="flash" role="status" hidden></div>
</body>
</html>
`;
}

const words = {
  en: {
    title: 'The year of a critical system in Saudi Arabia', skip: 'Skip to the dates', open: 'Open the register', other: 'العربية', code: 'Code', by: 'Tools by Ali AlEnezi', home: 'https://github.3li.info/',
    h1: 'Critical systems, and the work that keeps coming back',
    ask: (y) => `Saudi Arabia’s controls for critical systems ask 86 things of each system. Many of them have to be done again every month, quarter or year. For one system on the internet that is ${y} tasks a year, and this register keeps the date of each.`,
    film: 'The film shows the year of one internet-facing system, then an invented organisation in the register: it marks a restore test as done, and its deadline moves.',
    label: 'A short film of the register',
    datesH: (y, i) => `${y} tasks a year for one system on the internet, ${i} for an internal one`,
    datesP: 'Each mark is one time in the year. The difference comes from updates and vulnerabilities, which an internal system may handle every 3 months.',
    task: 'Task', total: 'Total', three: 'Every 3 years', month: 'Month',
    under: 'The intervals are the longest that the controls allow. Marks stand in the last month allowed when the count starts in January.',
    newH: 'What is new in the 2026 edition', newP: 'The two editions were compared control by control. These changes matter most.', was: '2019', now: '2026',
    startH: 'How to start', start: ['Check your systems against the criteria on Haseen, the NCA portal, and add the ones that meet them.', 'Answer the requirements of the first system. Under each is the evidence to prepare.', 'Enter when each repeated task was last done, then save the deadlines to your calendar.', 'Print the report, or save the assessment and open it on another device.'],
    notH: 'What it does not do', not: ['It does not show the official wording. Each requirement gives the page to read in the NCA document.', 'It does not decide whether your system is critical. The criteria are on Haseen.', 'It does not send your answers anywhere. If you clear the browser without saving a file, they are gone.', 'It does not replace the Essential Cybersecurity Controls, which come first.'],
    eccH: 'The controls underneath', ecc: 'The critical systems controls are added to the Essential Cybersecurity Controls. <a href="https://rawshan.3li.info/">Rawshan</a>, my register for those, covers all 108 of them.',
    bookH: 'In the book', book: 'The Saudi control sets, this edition among them, are part of the chapters on governance and on laws in my textbook, <a href="https://cyberingulf.3li.info/">Cybersecurity in the Gulf</a>.',
    foot: 'The work of <a href="https://3li.info">Ali AlEnezi</a>. Independent, and not endorsed by the National Cybersecurity Authority. For compliance, rely on the official text.',
  },
  ar: {
    title: 'سنة النظام الحساس في السعودية', skip: 'انتقل إلى المواعيد', open: 'افتح السجل', other: 'English', code: 'الشيفرة', by: 'أدوات علي العنزي', home: 'https://github.3li.info/ar/',
    h1: 'النظام الحساس وما يعود من عمله كل شهر وكل سنة',
    ask: (y) => `في ضوابط الأنظمة الحساسة السعودية 86 متطلبا لكل نظام، وكثير منها يعاد كل شهر أو كل ربع أو كل سنة، فإن كان النظام متصلا بالإنترنت بلغت ${y} مهمة في السنة، وهذا السجل يحفظ موعد كل واحدة منها.`,
    film: 'في الفيلم سنة نظام واحد متصل بالإنترنت، ثم جهة مختلقة تسجل في السجل أنها أنجزت اختبار الاستعادة فيتغير موعده.',
    label: 'فيلم قصير عن السجل',
    datesH: (y, i) => `${y} مهمة في السنة لنظام متصل بالإنترنت و${i} للنظام الداخلي`,
    datesP: 'كل علامة مرة في السنة، والفرق بين النظامين في التحديثات والثغرات، فللنظام الداخلي أن يعالجها كل 3 أشهر.',
    task: 'المهمة', total: 'المجموع', three: 'كل 3 سنوات', month: 'الشهر',
    under: 'المدد هي أطول ما تسمح به الضوابط، والعلامة في آخر شهر مسموح إذا بدأ العد من يناير.',
    newH: 'الجديد في إصدار 2026', newP: 'قورن الإصداران ضابطا ضابطا، وهذه أهم التغييرات.', was: '2019', now: '2026',
    startH: 'كيف تبدأ', start: ['افحص أنظمتك على المعايير المنشورة في بوابة حصين التابعة للهيئة وأضف ما تنطبق عليه.', 'أجب عن متطلبات النظام الأول، وتحت كل متطلب الدليل الذي تجهزه.', 'اكتب متى أنجزت كل مهمة متكررة آخر مرة ثم احفظ المواعيد في تقويمك.', 'اطبع التقرير، أو احفظ التقييم في ملف وافتحه على جهاز آخر.'],
    notH: 'ما لا يفعله', not: ['لا يعرض النص الرسمي، ومع كل متطلب رقم الصفحة التي تقرؤها في وثيقة الهيئة.', 'لا يقرر إن كان نظامك حساسا، فالمعايير في بوابة حصين.', 'لا يرسل إجاباتك إلى أي مكان، وإذا مسحت بيانات المتصفح قبل أن تحفظ ملفا ذهبت.', 'لا يغني عن الضوابط الأساسية للأمن السيبراني فهي قبله.'],
    eccH: 'الضوابط التي تحته', ecc: 'تضاف ضوابط الأنظمة الحساسة إلى الضوابط الأساسية للأمن السيبراني، وسجلي لتلك هو <a href="https://rawshan.3li.info/">روشن</a> وفيه ضوابطها كلها وعددها 108.',
    bookH: 'في الكتاب', book: 'الضوابط السعودية ومنها هذا الإصدار من موضوعات فصلي الحوكمة والأنظمة في كتابي الإنجليزي <a href="https://cyberingulf.3li.info/" lang="en">Cybersecurity in the Gulf</a>.',
    foot: 'من عمل <a href="https://3li.info">علي العنزي</a>، وهو عمل مستقل لم تعتمده الهيئة الوطنية للأمن السيبراني، والمرجع في الالتزام هو النص الرسمي.',
  },
};

function about(b, lang) {
  const p = b.project; const w = words[lang]; const up = lang === 'ar' ? '../' : '../../'; const here = lang === 'ar' ? '' : '../';
  const y = core.perYear(b, 'internet'); const i = core.perYear(b, 'internal');
  const path = lang === 'ar' ? 'about/' : 'about/en/';
  const months = Array.from({ length: 12 }, (_, k) => k + 1);
  const rows = b.duties.map((d) => {
    const m = core.monthsFor(d, 'internet'); const times = Math.floor(12 / m);
    return `<tr><th scope="row">${n(d.id)} <span>${d[lang]}</span></th>${times ? months.map((k) => `<td>${k % m ? '' : '<i></i>'}</td>`).join('') : `<td colspan="12" class="long">${w.three}</td>`}<td class="sum">${times || ''}</td></tr>`;
  }).join('\n');
  const per = months.map((k) => b.duties.filter((d) => core.monthsFor(d, 'internet') <= 12 && k % core.monthsFor(d, 'internet') === 0).length);
  const alt = `<link rel="alternate" hreflang="ar" href="${p.site}about/">\n<link rel="alternate" hreflang="en" href="${p.site}about/en/">\n`;
  return `<!doctype html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
${head({ p, title: `${w.title} | ${p.framework}`, about: b.ui.tagline[lang === 'ar' ? 1 : 0], path, up, image: `about/share-${lang}.jpg`, lang, alt })}
<link rel="stylesheet" href="${up}assets/about.css">
<script src="${up}assets/film.js" defer></script>
</head>
<body>
<a class="skip" href="#dates">${w.skip}</a>
<header class="top"><div class="wrap strip"><a class="who" href="${w.home}">${w.by}</a><nav><a href="https://github.com/${p.owner}/${p.repo}">${w.code}</a><a href="${lang === 'ar' ? 'en/' : '../'}" lang="${lang === 'ar' ? 'en' : 'ar'}" hreflang="${lang === 'ar' ? 'en' : 'ar'}">${w.other}</a></nav></div>
<div class="wrap open"><div><h1>${w.h1}</h1><p>${w.ask(y)}</p><a class="btn light" href="${up}${lang === 'en' ? '?lang=en' : ''}">${w.open}</a></div>${mark({ size: 240, tile: '', attrs: ' aria-hidden="true"' })}</div>
<figure class="wrap film"><video src="${here}film-${lang}.mp4" poster="${here}film-${lang}.jpg" data-phone="${here}film-${lang}-phone" width="1600" height="900" muted loop playsinline preload="metadata" aria-label="${w.label}"></video><button type="button" hidden></button><figcaption>${w.film}</figcaption></figure></header>
<main class="wrap story">
<section id="dates"><h2>${w.datesH(y, i)}</h2><p>${w.datesP}</p>
<div class="scroll" tabindex="0" role="region" aria-label="${w.datesH(y, i)}"><table class="dates"><thead><tr><th scope="col">${w.task}</th>${months.map((k) => `<th scope="col"><span class="hear">${w.month} </span>${k}</th>`).join('')}<th scope="col" class="sum">${w.total}</th></tr></thead><tbody>
${rows}
</tbody><tfoot><tr><th scope="row">${w.total}</th>${per.map((k) => `<td>${k}</td>`).join('')}<td class="sum">${y}</td></tr></tfoot></table></div><p class="small">${w.under}</p></section>
<section><h2>${w.newH}</h2><p>${w.newP}</p>
<table class="new"><thead><tr><th></th><th scope="col">${w.was}</th><th scope="col">${w.now}</th></tr></thead><tbody>${b.changes.filter((c) => c.id !== '2-6-1').map((c) => `<tr><th scope="row">${/^\d/.test(c.id) ? `${n(c.id)} ` : ''}${c[`title_${lang}`]}</th><td data-k="${w.was}">${n(c[`before_${lang}`])}</td><td data-k="${w.now}">${n(c[`after_${lang}`])}</td></tr>`).join('\n')}</tbody></table></section>
<section class="pair"><div><h2>${w.startH}</h2><ol>${w.start.map((s) => `<li>${s}</li>`).join('')}</ol></div><div><h2>${w.notH}</h2><ul>${w.not.map((s) => `<li>${s}</li>`).join('')}</ul></div></section>
<section class="pair"><div><h2>${w.eccH}</h2><p>${w.ecc}</p></div><div><h2>${w.bookH}</h2><p>${w.book}</p></div></section>
</main>
<footer class="foot"><div class="wrap"><p>${w.foot}</p></div></footer>
</body>
</html>
`;
}

export function pages(b) {
  const s = b.project.site;
  return {
    'docs/index.html': register(b), 'docs/about/index.html': about(b, 'ar'), 'docs/about/en/index.html': about(b, 'en'),
    'docs/favicon.svg': `${mark()}\n`, 'docs/.nojekyll': '',
    'docs/robots.txt': `User-agent: *\nAllow: /\nSitemap: ${s}sitemap.xml\n`,
    'docs/sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'about/', 'about/en/'].map((x) => `<url><loc>${s}${x}</loc></url>`).join('')}</urlset>\n`,
  };
}
