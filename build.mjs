// سكربت بناء موقع ميرزونا — بدون أي مكتبات خارجية. تشغيل: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { projectDetails } from './src/project-details.mjs';
import { SITE_URL, company, branches } from './src/config.mjs';
import { services, ui as ui0, pages } from './src/content.mjs';
import { checklists, extraUi, aboutPage, guidePage } from './src/content2.mjs';
import { arTitles, seoExtra, branchSeo } from './src/seo.mjs';
const sa = (b, lang) => (b.streetAddress && typeof b.streetAddress === 'object' ? b.streetAddress[lang] : b.streetAddress);
import { extra } from './src/services-extra.mjs';
import { projects, projectsPage, IG_REEL } from './src/projects.mjs';
import { INDEXNOW_KEY } from './scripts/indexnow.mjs';
import { sameProject, mergedPages, projectsForService, similarProjects, projectsInBranch, inSyria, inUae } from './src/project-links.mjs';
import { syriaDayPage, syriaBanner } from './src/syria-day.mjs';
import { labels as artUi, articlesIndex, articles, glossaryPage } from './src/articles.mjs';
import { infographicsPage } from './src/infographics.mjs';
for (const e of extra) { services.push(e.svc); checklists[e.svc.slug] = e.check; seoExtra[e.svc.slug] = e.seo; arTitles[e.svc.slug] = e.arTitle; }
for (const s of services) if (arTitles[s.slug]) s.ar.title = arTitles[s.slug];

const ui = { ar: { ...ui0.ar, ...extraUi.ar, nav: { ...ui0.ar.nav, ...extraUi.ar.nav } }, en: { ...ui0.en, ...extraUi.en, nav: { ...ui0.en.nav, ...extraUi.en.nav } } };

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const BRAND_SVG = fs.readFileSync(path.join(ROOT, 'src/logo-header.svg'), 'utf8').trim();
const DIST = path.join(ROOT, 'dist');
const U = new URL(SITE_URL);
const ORIGIN = U.origin;
const BASE = U.pathname.replace(/\/+$/, '');
const BUILD_DATE = new Date().toISOString().slice(0, 10);
// تاريخ آخر تعديل حقيقي لكل صفحة (لخريطة الموقع وdateModified): بيتغيّر بس لما يتغيّر نص الصفحة.
// قسم الصور (gal-h) مستثنى لأنه بينضاف وقت النشر على GitHub بس.
// البناء المحلي بيحدّث src/lastmod.json، فلازم ينحفظ مع التعديل.
const LASTMOD_FILE = path.join(ROOT, 'src', 'lastmod.json');
const LASTMOD = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const LASTMOD_MARK = '__LASTMOD__';
function pageLastmod(key, html) {
  const pick = (re) => (html.match(re) || ['', ''])[1];
  const text = [pick(/<title>([\s\S]*?)<\/title>/), pick(/<meta name="description" content="([^"]*)"/), pick(/<main[^>]*>([\s\S]*?)<\/main>/).replace(/<section[^>]*aria-labelledby="gal-h"[\s\S]*?<\/section>/, ' ').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')].join('|').replace(/\s+/g, ' ');
  const hash = crypto.createHash('md5').update(text).digest('hex').slice(0, 10);
  if (!LASTMOD[key] || LASTMOD[key][0] !== hash) LASTMOD[key] = [hash, BUILD_DATE];
  return LASTMOD[key][1];
}
const YEAR = new Date().getFullYear();
const LANGS = ['ar', 'en'];

// ---------- مساعدات ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (lang, p) => `${BASE}${lang === 'en' ? '/en' : ''}${p}`;
const abs = (lang, p) => `${ORIGIN}${href(lang, p)}`;
const asset = (p) => `${BASE}/assets/${p}`;
const absAsset = (p) => `${ORIGIN}${asset(p)}`;
const hashOf = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'assets', f))).digest('hex').slice(0, 8);
const CSS_V = hashOf('css/site.css');
const JS_V = hashOf('js/site.js');
const waLink = (b, text) => `https://wa.me/${b.wa}?text=${encodeURIComponent(text)}`;
const T = (o, lang) => o[lang];
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch { return null; } };
const gallery = readJson('data/gallery.json') || {}; // يكتبه scripts/fetch-gallery.mjs
// صور الشركة المحلية (من مجلد assets/img): تُدمج أولاً قبل صور الكتالوج وما بتتأثر بتحديث الكتالوج
const localGallery = readJson('data/local-gallery.json') || {};
for (const [k, c] of Object.entries(localGallery)) gallery[k] = { name: gallery[k]?.name || c.name, items: [...c.items, ...(gallery[k]?.items || [])] };

const WA_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
const PHONE_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25c1.1.37 2.3.57 3.6.57a1 1 0 011 1V20a1 1 0 01-1 1C10.6 21 3 13.4 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1z"/></svg>';

// ---------- بيانات الصفحات ----------
const svcBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
const PAGES = [
  { key: 'home', path: '/', copy: pages.home, wa: null },
  { key: 'servicesIndex', path: '/services/', copy: pages.servicesIndex, wa: null },
  ...services.map((s) => ({ key: 'svc', svc: s, path: `/services/${s.slug}/`, copy: s, wa: null })),
  { key: 'about', path: '/about/', copy: aboutPage, wa: null },
  { key: 'guide', path: '/guide/', copy: guidePage, wa: null },
  { key: 'articlesIndex', path: '/articles/', copy: articlesIndex, wa: null },
  ...articles.map((a) => ({ key: 'article', art: a, path: `/articles/${a.slug}/`, copy: a, wa: null })),
  { key: 'glossary', path: '/glossary/', copy: glossaryPage, wa: null },
  { key: 'infographics', path: '/infographics/', copy: infographicsPage, wa: null },
  { key: 'projects', path: '/projects/', copy: projectsPage, wa: null },
  ...Object.entries(projectDetails).map(([id, d]) => ({ key: 'project', pid: id, det: d, path: `/projects/${d.slug}/`, copy: d, wa: null })),
  { key: 'damascus', path: '/damascus/', copy: pages.damascus, wa: 'sy' },
  { key: 'uae', path: '/uae/', copy: pages.uae, wa: 'ae' },
  { key: 'contact', path: '/contact/', copy: pages.contact, wa: null },
  { key: 'syriaDay', path: '/syria/', copy: syriaDayPage, wa: null, noindex: true, noSitemap: true },
];

// ---------- الرأس والتذييل ----------
function navLinks(lang, activeKey) {
  const t = ui[lang].nav;
  const items = [
    ['about', '/about/', t.about],
    ['servicesIndex', '/services/', t.svcNav],
    ['projects', '/projects/', t.projNav],
    ['articlesIndex', '/articles/', artUi[lang].nav],
    ['contact', '/contact/', t.contact],
  ];
  return items.map(([k, p, label]) => `<a href="${href(lang, p)}"${activeKey === k || (k === 'servicesIndex' && activeKey === 'svc') || (k === 'projects' && activeKey === 'project') || (k === 'about' && (activeKey === 'damascus' || activeKey === 'uae')) || (k === 'articlesIndex' && (activeKey === 'article' || activeKey === 'glossary' || activeKey === 'infographics')) ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('');
}

// علم الثورة السورية: أخضر وأبيض وأسود وثلاث نجوم حمراء على الشريط الأبيض (SVG مرسوم بالكود)
function flagWave() {
  const star = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.382 : R; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  // الشرائح تمتد على عرض الهيرو كله، والنجوم الثلاث دائرية بالوسط. الرفرفة: تشويه خفيف متحرك + ظل موجي
  return `<div class="hflag" id="hflag" hidden aria-hidden="true"><svg viewBox="0 0 1280 340" preserveAspectRatio="xMidYMid slice"><defs><filter id="fw" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.0025 0.012" numOctaves="1" seed="3" result="t"><animate attributeName="baseFrequency" dur="9s" values="0.0025 0.012;0.005 0.018;0.0025 0.012" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="t" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#fw)"><g transform="translate(640 170) scale(1.08) translate(-640 -170)"><rect width="1280" height="114" fill="#007a3d"/><rect y="113" width="1280" height="114" fill="#fff"/><rect y="226" width="1280" height="114" fill="#000"/>${[430, 640, 850].map((x) => `<polygon points="${star(x, 170, 52)}" fill="#ce1126"/>`).join('')}</g></g></svg><i class="hf-shade"></i></div>`;
}
function flagSvg(cls, w) {
  const star = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.382 : R; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
  return `<svg class="${cls}" viewBox="0 0 90 60" width="${w}" height="${Math.round(w * 2 / 3)}" role="img" aria-label="Syria"><rect width="90" height="20" fill="#007a3d"/><rect y="20" width="90" height="20" fill="#fff"/><rect y="40" width="90" height="20" fill="#000"/>${[25, 45, 65].map((x) => `<polygon points="${star(x, 30, 7.2)}" fill="#ce1126"/>`).join('')}</svg>`;
}
function header(lang, page) {
  const t = ui[lang];
  const other = lang === 'ar' ? 'en' : 'ar';
  const brandName = company.nameEn; // الاسم جانب الشعار يبقى Merzona بكل اللغات
  const links = navLinks(lang, page.key);
  const sb = syriaBanner[lang];
  const banner = `<div class="nd" id="nd" hidden><a href="${href(lang, '/syria/')}">${flagSvg('nd-f', 36)} ${esc(sb.text)} <b>${esc(sb.link)}</b></a></div>`;
  return `<a class="skip" href="#main">${esc(t.skip)}</a>
${banner}
<header class="hd"><div class="wrap hd-in">
<a class="brand" href="${href(lang, '/')}" aria-label="${esc(company.fullEn)}">${BRAND_SVG}</a>
<nav class="nav" aria-label="${esc(t.menu)}">${links}</nav>
<div class="hd-end"><a class="lang" href="${href(other, page.path)}" hreflang="${other}" lang="${other}">${esc(t.otherName)}</a>
<details class="m-menu"><summary aria-label="${esc(t.menu)}"><span class="burger" aria-hidden="true"></span></summary><nav class="m-nav" aria-label="${esc(t.menu)}">${links}</nav></details></div>
</div></header>`;
}

function fab(lang, page) {
  const t = ui[lang];
  const what = pageWhat(lang, page);
  const msg = what ? t.waMsg(what) : t.waMsgGeneral;
  if (page.wa) {
    const b = branches[page.wa];
    return `<a class="fab fab-one" href="${waLink(b, msg)}" rel="noopener" aria-label="${esc(page.wa === 'sy' ? t.waSy : t.waAe)}">${WA_ICON}</a>`;
  }
  return `<details class="fab"><summary aria-label="${esc(t.whatsapp)}">${WA_ICON}</summary>
<div class="fab-panel"><a href="${waLink(branches.sy, msg)}" rel="noopener">${esc(t.waSy)}</a><a href="${waLink(branches.ae, msg)}" rel="noopener">${esc(t.waAe)}</a></div></details>`;
}

// ---------- مكوّنات المحتوى ----------
function ctaButtons(lang, msgWhat, cls = '') {
  const t = ui[lang];
  const msg = msgWhat ? t.waMsg(msgWhat) : t.waMsgGeneral;
  return `<div class="cta ${cls}"><a class="btn btn-wa" href="${waLink(branches.sy, msg)}" rel="noopener">${WA_ICON}${esc(t.waSy)}</a><a class="btn btn-wa" href="${waLink(branches.ae, msg)}" rel="noopener">${WA_ICON}${esc(t.waAe)}</a></div>`;
}

const beforeAfter = readJson('data/before-after.json') || {};
function beforeAfterBlock(lang, slug) {
  const list = beforeAfter[slug]; if (!list || !list.length) return '';
  const L = lang === 'ar' ? { h: 'قبل وبعد', b: 'قبل التنفيذ', a: 'بعد التنفيذ', p: 'المكان نفسه قبل تركيب الغرفة الزجاجية وبعده.' } : { h: 'Before and after', b: 'Before', a: 'After', p: 'The same space before and after the glass room was installed.' };
  const alt = (k) => `${k} - ${lang === 'ar' ? company.nameAr : company.nameEn}`;
  const rows = list.map((r) => `<div class="ba"><figure><img src="${asset(r.before)}" width="${r.bw}" height="${r.bh}" alt="${esc(alt(L.b))}" loading="lazy" decoding="async"><figcaption>${esc(L.b)}</figcaption></figure><figure><img src="${asset(r.after)}" width="${r.aw}" height="${r.ah}" alt="${esc(alt(L.a))}" loading="lazy" decoding="async"><figcaption>${esc(L.a)}</figcaption></figure></div>`).join('');
  return `<section class="sec" aria-labelledby="ba-h"><div class="wrap"><h2 id="ba-h">${esc(L.h)}</h2><p class="muted">${esc(L.p)}</p>${rows}</div></section>`;
}
const catKey = (name) => String(name).trim().toLowerCase();
const catLabel = (lang, cat) => { const s = services.find((x) => x.cats.some((c) => catKey(c) === catKey(cat))); return s ? s[lang].name : ''; };
const photos = (cat) => gallery[catKey(cat)]?.items || [];
const photoUrl = (f) => (f.includes('/') ? asset(f) : asset('gallery/' + f));
// يقصّ الوصف عند آخر كلمة كاملة ليبقى ضمن حدود عرض جوجل
function shortDesc(d) {
  if (!d || d.length <= 160) return d;
  const cut = d.slice(0, 157);
  const sp = cut.lastIndexOf(' ');
  return (sp > 100 ? cut.slice(0, sp) : cut).replace(/[\s,.;:،]+$/, '') + '…';
}
function coverOf(cats) { for (const c of cats) { const p = photos(c)[0]; if (p) return p; } return null; }

function tile(lang, s, span) {
  const cov = coverOf(s.cats);
  const img = cov ? `<img src="${photoUrl(cov.thumb)}" width="${cov.w}" height="${cov.h}" alt="" loading="lazy" decoding="async">` : '';
  return `<a class="tile s${span}${cov ? ' has-img' : ''}" href="${href(lang, `/services/${s.slug}/`)}"><span class="tile-bg">${img}</span><span class="tile-t">${esc(s[lang].name)}</span></a>`;
}
function mosaic(lang, limit = services.length) {
  return `<div class="mosaic">${services.slice(0, limit).map((s, i) => tile(lang, s, i < 2 ? 3 : 2)).join('')}</div>`;
}

function galleryBlock(lang, cats, { per = 8, limit = 12, heading } = {}) {
  const t = ui[lang];
  const figs = [];
  let n = 0;
  for (const c of cats) {
    for (const it of photos(c).slice(0, per)) {
      if (n >= limit) break;
      n++;
      const label = `${catLabel(lang, c) || t.ourWork} - ${lang === 'ar' ? company.nameAr : company.nameEn}`;
      figs.push(`<figure><button type="button" class="g-it" data-full="${photoUrl(it.file)}" aria-label="${esc(label)}"><img src="${photoUrl(it.thumb)}" width="${it.w}" height="${it.h}" alt="${esc(label)}" loading="lazy" decoding="async"></button></figure>`);
    }
  }
  if (!figs.length) return '';
  return `<section class="sec sec-alt" aria-labelledby="gal-h"><div class="wrap"><h2 id="gal-h">${esc(heading || t.ourWork)}</h2><p class="muted">${esc(t.galleryNote)}</p><div class="gal">${figs.join('')}</div></div></section>`;
}

function igLink(lang, key, cls = '') {
  const b = branches[key];
  const label = `${t_(lang).instagram} ${key === 'sy' ? (lang === 'ar' ? 'سوريا' : 'Syria') : (lang === 'ar' ? 'الإمارات' : 'UAE')}`;
  return `<a${cls ? ` class="${cls}"` : ''} href="${b.instagram}" rel="noopener me" target="_blank">${esc(label)}</a>`;
}
const t_ = (lang) => ui[lang];

function branchBlock(lang, key) {
  const t = ui[lang];
  const b = branches[key];
  const name = key === 'sy' ? t.branchSy : t.branchAe;
  const areas = (lang === 'ar' ? b.areasAr : b.areasEn).join(lang === 'ar' ? '، ' : ', ');
  const wa = waLink(b, t.waMsgGeneral);
  const rows = [];
  const dist = b.district ? b.district[lang] : null;
  if (b.addressFull) rows.push([t.addressLabel, sa(b, lang)]);
  if (b.office) rows.push([lang === 'ar' ? 'مكتب الزيارة' : 'Visiting office', b.office[lang]]);
  rows.push([t.areasLabel, areas]);
  if (b.hoursText) rows.push([lang === 'ar' ? 'ساعات الدوام' : 'Hours', b.hoursText[lang]]);
  else if (b.hours) rows.push([lang === 'ar' ? 'ساعات الدوام' : 'Hours', b.hours.join(' | ')]);
  const dl = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const gbp = b.gbpUrl ? `<a href="${esc(b.gbpUrl)}" rel="noopener">${lang === 'ar' ? 'الموقع على خرائط جوجل' : 'Find us on Google Maps'}</a> ` : '';
  return `<article class="branch"><h3><a href="${href(lang, key === 'sy' ? '/damascus/' : '/uae/')}">${esc(name)}</a></h3>
<dl class="facts">${dl}</dl>
<p class="phone"><a dir="ltr" href="tel:${b.tel}">${b.phoneDisplay}</a></p>
<div class="cta"><a class="btn btn-line" href="tel:${b.tel}">${PHONE_ICON}${esc(key === 'sy' ? t.callSy : t.callAe)}</a></div>
<p class="links">${gbp}${igLink(lang, key)}</p></article>`;
}

function faqBlock(lang, heading, items) {
  return `<section class="sec" aria-labelledby="faq-h"><div class="wrap narrow"><h2 id="faq-h">${esc(heading)}</h2>${items.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`;
}

function crumbs(lang, trail) {
  const t = ui[lang];
  const all = [[t.breadcrumbHome, '/'], ...trail];
  return `<nav class="crumbs" aria-label="breadcrumb">${all.map(([n, p], i) => i === all.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${href(lang, p)}">${esc(n)}</a>`).join('<i aria-hidden="true">/</i>')}</nav>`;
}
function crumbTrail(lang, page) {
  const t = ui[lang];
  if (page.key === 'svc') return [[t.allServices, '/services/'], [page.copy[lang].name, page.path]];
  if (page.key === 'servicesIndex') return [[t.allServices, page.path]];
  if (page.key === 'home') return [];
  if (page.key === 'articlesIndex') return [[artUi[lang].breadcrumb, page.path]];
  if (page.key === 'article') return [[artUi[lang].breadcrumb, '/articles/'], [page.copy[lang].h1, page.path]];
  if (page.key === 'project') return [[projectsPage[lang].breadcrumb, '/projects/'], [page.copy[lang].h1, page.path]];
  if (page.key === 'projects') return [[projectsPage[lang].breadcrumb, page.path]];
  if (page.key === 'glossary') return [[artUi[lang].breadcrumb, '/articles/'], [artUi[lang].breadcrumbGlossary, page.path]];
  if (page.key === 'infographics') return [[artUi[lang].breadcrumb, '/articles/'], [infographicsPage[lang].h1, page.path]];
  const label = { syriaDay: syriaDayPage[lang].breadcrumb, damascus: t.nav.damascus, uae: t.nav.uae, contact: t.nav.contact, about: t.breadcrumbAbout, guide: t.breadcrumbGuide }[page.key];
  return [[label, page.path]];
}

function pageWhat(lang, page) {
  if (page.key === 'svc') return page.copy[lang].name;
  if (page.key === 'damascus') return lang === 'ar' ? 'خدماتكم في دمشق' : 'your services in Damascus';
  if (page.key === 'uae') return lang === 'ar' ? 'خدماتكم في الإمارات' : 'your services in the UAE';
  return null;
}

function heroVisual() {
  const prefer = ['glass handrail', 'curtain wall design', 'cast aluminum handrails', 'pergolas', 'glass majlis'];
  for (const c of prefer) {
    const p = photos(c)[0];
    if (p) return `<div class="hero-v"><i class="pane p1" aria-hidden="true"></i><div class="hero-photo"><img src="${photoUrl(p.file)}" width="${p.w}" height="${p.h}" alt="" fetchpriority="high"></div></div>`;
  }
  return `<div class="panes" aria-hidden="true"><i class="pane p1"></i><i class="pane p2"></i><i class="pane p3"></i></div>`;
}

function footer(lang) {
  const t = ui[lang];
  const sy = branches.sy, ae = branches.ae;
  const nameOf = (s) => s[lang].name;
  return `<footer class="ft"><div class="wrap ft-in">
<div class="ft-brand"><img src="${asset('img/logo-light.webp')}" width="120" height="113" alt="${esc(company.fullEn)}" loading="lazy"><p>${esc(t.footerBlurb)}</p><p class="links">${igLink(lang, 'sy')}<br>${igLink(lang, 'ae')}</p></div>
<div><h2>${esc(t.nav.services)}</h2><ul>${services.map((s) => `<li><a href="${href(lang, `/services/${s.slug}/`)}">${esc(nameOf(s))}</a></li>`).join('')}</ul></div>
<div><h2>${esc(t.nav.contact)}</h2>
<p><a href="${href(lang, '/damascus/')}">${esc(t.branchSy)}</a><br><a dir="ltr" href="tel:${sy.tel}">${sy.phoneDisplay}</a></p>
<p><a href="${href(lang, '/uae/')}">${esc(t.branchAe)}</a><br><a dir="ltr" href="tel:${ae.tel}">${ae.phoneDisplay}</a></p>
<p><a dir="ltr" href="mailto:${company.email}">${esc(company.email)}</a></p>
<p><a href="${href(lang, '/about/')}">${esc(t.nav.about)}</a><br><a href="${href(lang, '/guide/')}">${esc(t.nav.guide)}</a><br><a href="${href(lang, '/articles/')}">${esc(artUi[lang].nav)}</a><br><a href="${href(lang, '/glossary/')}">${esc(artUi[lang].glossaryNav)}</a><br><a href="${href(lang, '/projects/')}">${esc(projectsPage[lang].breadcrumb)}</a></p></div>
</div><div class="wrap ft-bot">© ${YEAR} ${esc(lang === 'ar' ? company.fullAr : company.fullEn)}. ${esc(t.rights)}. · <a href="${BASE}/system/" rel="nofollow">${lang === 'ar' ? '🔐 دخول الموظفين والشركاء' : '🔐 Staff &amp; partners login'}</a></div></footer>`;
}

// ---------- أجسام الصفحات ----------
function ctaBand(lang, h, p, what = null) {
  return `<section class="band"><div class="wrap band-in"><div><h2>${esc(h)}</h2><p>${esc(p)}</p></div>${ctaButtons(lang, what)}</div></section>`;
}
function phero(lang, page, c, extra = '') {
  return `<section class="phero"><div class="wrap">${crumbs(lang, crumbTrail(lang, page))}<h1>${esc(c.h1 || c.name)}</h1><p class="lead">${esc(c.lead)}</p>${extra}</div></section>`;
}

// شرائح خلفية الهيرو: أول صورة حقيقية من عدة أقسام، تتبدّل بالتتابع مع حركة بطيئة (CSS فقط)
function heroSlides() {
  const picks = ['Glass Handrail', 'Sliding', 'Curtain wall Design', 'Showers', 'pergolas', 'Door'].map((c) => photos(c)[0]).filter(Boolean).slice(0, 5);
  if (!picks.length) return '';
  const n = picks.length, per = 6, total = n * per;
  return `<div class="hs" style="--hn:${n};--ht:${total}s">${picks.map((p, i) => `<img src="${photoUrl(p.file)}" width="${p.w}" height="${p.h}" alt="" decoding="async"${i ? ' loading="lazy"' : ''} style="animation-delay:${i * per}s">`).join('')}</div>`;
}

function bodyHome(lang) {
  const t = ui[lang], c = pages.home[lang];
  return `<section class="hero hero-compact"><div class="hero-bg" aria-hidden="true">${heroSlides()}${flagWave()}<i class="gl g1"></i><i class="gl g2"></i><i class="gl g3"></i></div><div class="wrap hero-in"><div class="hero-t"><h1>${esc(c.h1)}</h1>${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ''}</div></div></section>
${homeAbout(lang)}
<section class="sec sec-alt" aria-labelledby="svc-h"><div class="wrap"><h2 id="svc-h">${esc(c.servicesH)}</h2><p class="muted">${esc(c.servicesLead)}</p>${mosaic(lang, 5)}<p class="more-c"><a href="${href(lang, '/services/')}">${esc(t.moreBtn)}</a></p></div></section>
${projectsTeaser(lang)}
<section class="sec" aria-labelledby="gd-h"><div class="wrap"><div class="guide-c"><h2 id="gd-h">${esc(t.homeGuideH)}</h2><p>${esc(t.homeGuideP)}</p></div>${guideVisuals(lang)}<p class="more-c"><a href="${href(lang, '/guide/')}">${esc(t.readGuide)}</a></p></div></section>


${articlesTeaser(lang)}
<section class="sec" aria-labelledby="br-h"><div class="wrap"><h2 id="br-h">${esc(c.branchesH)}</h2><div class="branches">${branchBlock(lang, 'sy')}${branchBlock(lang, 'ae')}</div></div></section>
<section class="sec sec-alt" aria-labelledby="st-h"><div class="wrap"><h2 id="st-h">${esc(c.stepsH)}</h2><ol class="steps">${c.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div></section>
${ctaBand(lang, c.ctaH, c.ctaP)}`;
}


const artImgUrl = (slug, lang) => asset(`img/articles/${slug}-${lang}.webp`);
function articleCard(lang, a) {
  const c = a[lang], img = artImgUrl(a.slug, lang);
  return `<a class="acard" href="${href(lang, `/articles/${a.slug}/`)}">${img ? `<div class="ac-img"><img src="${img}" width="800" height="600" alt="${esc(c.h1)}" loading="lazy" decoding="async"></div>` : ''}<div class="ac-t"><h3>${esc(c.h1)}</h3><p>${esc(c.lead)}</p><span class="more">${esc(artUi[lang].readMore)}</span></div></a>`;
}
const COVERED = new Set(['DfpTyo1AYmx', 'DfNDHIegNM4', 'DeKPGybATmP', 'DhQpIBgggjj']);
const COVER_HAS_LOGO = new Set(['DfNDHIegNM4', 'DhQpIBgggjj']); // الفيديو نفسه فيه لوغو فوق - ما منكرّره
function projectCard(lang, p) {
  const u = projectsPage[lang];
  const det = projectDetails[sameProject[p.id] || p.id];
  const link = det ? `href="${href(lang, `/projects/${det.slug}/`)}"` : `href="${IG_REEL(p.id)}" target="_blank" rel="noopener"`;
  return `<a class="pcard${COVERED.has(p.id) ? ' pcov' : ''}" ${link}><img src="${asset(`img/projects/${p.id}.webp`)}" width="408" height="545" alt="${esc(p[lang])}" loading="lazy">${COVERED.has(p.id) ? `<span class="pcv${COVER_HAS_LOGO.has(p.id) ? ' nl' : ''}" aria-hidden="true"><img src="${asset('img/logo-mark.webp')}" width="64" height="64" alt="" loading="lazy"><b>Merzona</b><em>${esc(p[lang])}</em></span>` : ''}<span class="pt">${esc(p[lang])}</span><span class="pw">${esc(det ? (lang === 'ar' ? 'تفاصيل المشروع' : 'Project details') : u.watch)}</span></a>`;
}
const GUIDE_VIS = [
  ['curtain-wall-section', { ar: 'مقطع كيرتن وول بقاطع حراري', en: 'Curtain wall section with thermal break' }],
  ['sliding-system', { ar: 'نظام ألمنيوم سحّاب', en: 'Aluminum sliding system' }],
  ['double-glazed-edge', { ar: 'زجاج مزدوج عازل', en: 'Double-glazed insulating glass' }],
  ['tempered-glass-edge', { ar: 'زجاج سيكوريت', en: 'Tempered glass' }],
  ['curtain-wall-frame', { ar: 'مقطع واجهة زجاجية مع زجاج مزدوج', en: 'Glass facade section with double glazing' }],
  ['double-glazed-corner', { ar: 'زاوية زجاج مزدوج بالسبيسر', en: 'Double-glazed corner with spacer' }],
];
function guideVisuals(lang) {
  const note = lang === 'ar' ? 'صور ثلاثية الأبعاد توضيحية' : 'Illustrative 3D renders';
  return `<div class="gvis">${GUIDE_VIS.map(([f, c]) => `<figure><div class="gv-img"><img src="${asset('img/guide/' + f + '.webp')}" width="640" height="640" alt="${esc(c[lang])}" loading="lazy" decoding="async"></div><figcaption>${esc(c[lang])}</figcaption></figure>`).join('')}</div>`;
}
function homeAbout(lang, noLink = false) {
  const t = ui[lang];
  return `<section class="sec about" aria-labelledby="ab-h"><div class="wrap about-in"><div class="about-t">${noLink ? '' : `<h2 id="ab-h">${esc(t.homeAboutH)}</h2>`}<p class="about-lead">${esc(t.aboutLead)}</p>${t.aboutP.map((x) => `<p>${esc(x)}</p>`).join('')}${noLink ? '' : `<p><a class="more" href="${href(lang, '/about/')}">${esc(t.moreAbout)}</a></p>`}</div><div class="about-s"><dl class="about-facts">${t.aboutFacts.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl></div></div>${t.aboutPillars.length ? `<div class="wrap"><ul class="about-pil">${t.aboutPillars.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ul></div>` : ''}</section>`;
}
function projectsTeaser(lang) {
  const u = projectsPage[lang];
  return `<section class="sec" aria-labelledby="pj-h"><div class="wrap"><h2 id="pj-h">${esc(u.home)}</h2><p class="muted">${esc(u.homeP)}</p><div class="pgrid">${projects.slice(0, 8).map((p) => projectCard(lang, p)).join('')}</div><p class="more-c"><a href="${href(lang, '/projects/')}">${esc(u.all)}</a></p></div></section>`;
}
function bodySyriaDay(lang) {
  const u = syriaDayPage[lang];
  const list = projects.filter((p) => /يعفور|Yafour/.test(p.ar + p.en)).slice(0, 4);
  return `<section class="phero sd-hero"><div class="wrap">${flagSvg('sd-f', 168)}<h1>${esc(u.h1)}</h1><p class="lead">${esc(u.lead)}</p></div></section>
<section class="sec"><div class="wrap"><h2>${esc(u.worksH)}</h2><p class="muted">${esc(u.worksP)}</p><div class="pgrid">${list.map((p) => projectCard(lang, p)).join('')}</div><p class="more-c"><a href="${href(lang, '/projects/')}">${esc(projectsPage[lang].all)}</a></p></div></section>
${ctaBand(lang, u.ctaH, u.ctaP, null)}`;
}
function bodyProjects(lang) {
  const u = projectsPage[lang];
  return `${phero(lang, { key: 'projects', path: '/projects/' }, u)}
<section class="sec"><div class="wrap"><div class="pgrid">${projects.map((p) => projectCard(lang, p)).join('')}</div><p class="links">${esc(u.follow)}: ${igLink(lang, 'sy')} &nbsp; ${igLink(lang, 'ae')}</p></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}
// صور المشروع (لمشاريع بصور بدل الريل)
function projectPhotos(lang, det, c) {
  if (!det.photos) return '';
  const figs = det.photos.map(([f, w, h], i) => { const a = `${c.h1} - ${lang === 'ar' ? 'صورة' : 'photo'} ${i + 1}`; return `<figure><button type="button" class="g-it" data-full="${asset(f)}" aria-label="${esc(a)}"><img src="${asset(f)}" width="${w}" height="${h}" alt="${esc(a)}" loading="lazy" decoding="async"></button></figure>`; }).join('');
  return `<section class="sec"><div class="wrap"><h2>${lang === 'ar' ? 'صور من المشروع' : 'Project photos'}</h2><p class="muted">${esc(ui[lang].galleryNote)}</p><div class="gal">${figs}</div></div></section>\n`;
}
function bodyProject(lang, page) {
  const c = page.copy[lang], p = projects.find((x) => x.id === page.pid), u = projectsPage[lang];
  const svc = page.det.services.map((s) => svcBySlug[s]).filter(Boolean);
  return `${phero(lang, page, c)}
<section class="sec"><div class="wrap two"><div><dl class="pfacts">${c.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p>${page.det.photos ? '' : `<a class="btn" href="${IG_REEL(p.id)}" target="_blank" rel="noopener">${esc(u.watch)}</a>`}${Object.keys(sameProject).filter((k) => sameProject[k] === p.id).map((k) => ` <a class="btn" href="${IG_REEL(k)}" target="_blank" rel="noopener">${lang === 'ar' ? 'فيديو ثانٍ من المشروع' : 'Second video of the project'}</a>`).join('')}</p></div><div><img class="pimg" src="${asset(`img/projects/${p.id}.webp`)}" width="408" height="545" alt="${esc(c.h1)}" loading="eager"></div></div></section>
${projectPhotos(lang, page.det, c)}<section class="sec sec-alt"><div class="wrap"><h2>${esc(ui[lang].nav.services)}</h2><p class="chips">${svc.map((s) => `<a href="${href(lang, `/services/${s.slug}/`)}">${esc(s[lang].name)}</a>`).join('')}${inSyria(p) ? `<a href="${href(lang, '/damascus/')}">${esc(ui[lang].branchSy)}</a>` : inUae(p) ? `<a href="${href(lang, '/uae/')}">${esc(ui[lang].branchAe)}</a>` : ''}<a href="${href(lang, '/projects/')}">${esc(u.all)}</a></p></div></section>
${projectsBlock(lang, lang === 'ar' ? 'مشاريع مشابهة' : 'Similar projects', similarProjects(p.id))}
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP, c.h1)}`;
}

// مشاريع ومقالات مرتبطة (ربط داخلي بين الخدمات والمشاريع والمقالات)
function projectsBlock(lang, h, list, alt = false) {
  if (!list.length) return '';
  return `<section class="sec${alt ? ' sec-alt' : ''}"><div class="wrap"><h2>${esc(h)}</h2><div class="pgrid">${list.map((p) => projectCard(lang, p)).join('')}</div><p class="more-c"><a href="${href(lang, '/projects/')}">${esc(projectsPage[lang].all)}</a></p></div></section>`;
}
// الأقرب موضوعاً: ترتيب الخدمة بالمقال يدل على أهميتها. التدوير حسب موقع المقال حتى توصل الروابط لكل المقالات
const articlesFor = (slug, n) => articles.filter((a) => a.services.includes(slug)).sort((a, b) => a.services.indexOf(slug) - b.services.indexOf(slug)).slice(0, n);
function relatedArticles(a, n = 3) {
  const at = articles.indexOf(a), len = articles.length;
  const score = (x) => a.services.reduce((t, s, i) => t + (x.services.includes(s) ? (a.services.length - i) * (x.services[0] === s ? 2 : 1) : 0), 0);
  return articles.filter((x) => x !== a).map((x) => [x, score(x), (articles.indexOf(x) - at + len) % len]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).slice(0, n).map((x) => x[0]);
}
function articlesBlock(lang, list, alt = false) {
  if (!list.length) return '';
  return `<section class="sec${alt ? ' sec-alt' : ''}"><div class="wrap"><h2>${esc(artUi[lang].alsoRead)}</h2><p class="chips">${list.map((a) => `<a href="${href(lang, `/articles/${a.slug}/`)}">${esc(a[lang].h1)}</a>`).join('')}<a class="chip-all" href="${href(lang, '/articles/')}">${esc(artUi[lang].allArticles)}</a></p></div></section>`;
}

function articlesTeaser(lang, n = 3) {
  const u = artUi[lang];
  return `<section class="sec" aria-labelledby="art-h"><div class="wrap"><h2 id="art-h">${esc(u.latestH)}</h2><p class="muted">${esc(u.latestP)}</p><div class="acards">${articles.slice(0, n).map((a) => articleCard(lang, a)).join('')}</div><p class="more-c"><a href="${href(lang, '/articles/')}">${esc(u.allArticles)}</a></p></div></section>`;
}
function bodyArticlesIndex(lang) {
  const c = articlesIndex[lang], u = artUi[lang];
  return `${phero(lang, { key: 'articlesIndex', path: '/articles/' }, c)}
<section class="sec"><div class="wrap"><div class="acards">${articles.map((a) => articleCard(lang, a)).join('')}</div></div></section>
<section class="sec"><div class="wrap"><div class="guide-c"><h2>${esc(infographicsPage[lang].h1)}</h2><p>${esc(infographicsPage[lang].lead)}</p></div><p class="more-c"><a href="${href(lang, '/infographics/')}">${esc(infographicsPage[lang].h1)}</a></p></div></section>
<section class="sec sec-alt"><div class="wrap"><h2>${esc(u.glossaryTeaserH)}</h2><p>${esc(u.glossaryTeaserP)}</p><p><a class="more" href="${href(lang, '/glossary/')}">${esc(u.glossaryLink)}</a></p></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}
function bodyArticle(lang, page) {
  const a = page.art, c = a[lang], u = artUi[lang];
  const svc = a.services.map((s) => svcBySlug[s]).filter(Boolean);
  const others = relatedArticles(a);
  const aimg = artImgUrl(a.slug, lang);
  return `${phero(lang, page, c)}
${aimg ? `<section class="sec sec-tight"><div class="wrap narrow"><figure class="a-hero"><img src="${aimg}" width="800" height="600" alt="${esc(c.h1)}" decoding="async"></figure></div></section>` : ''}
<section class="sec"><div class="wrap narrow prose">${c.sections.map(([h, ps]) => `<h2>${esc(h)}</h2>${ps.length > 2 || ps.every((p) => p.length < 90) ? `<ul class="ticks">${ps.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ps.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('')}</div></section>
${faqBlock(lang, u.faqH, c.faq)}
<section class="sec sec-alt"><div class="wrap"><h2>${esc(u.relatedServices)}</h2>${branchLine(lang)}<p class="chips">${svc.map((s) => `<a href="${href(lang, `/services/${s.slug}/`)}">${esc(s[lang].name)}</a>`).join('')}<a href="${href(lang, '/glossary/')}">${esc(u.glossaryNav)}</a></p><h2>${esc(u.alsoRead)}</h2><div class="acards">${others.map((x) => articleCard(lang, x)).join('')}</div></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP, c.h1)}`;
}
function bodyInfographics(lang) {
  const c = infographicsPage[lang];
  const cards = services.map((x) => `<a class="acard" href="${href(lang, `/services/${x.slug}/`)}"><div class="ac-img"><img src="${asset(`img/infographics/${x.slug}-${lang}.webp`)}" width="800" height="600" alt="${esc(x[lang].name)}" loading="lazy" decoding="async"></div><div class="ac-t"><h3>${esc(x[lang].name)}</h3><span class="more">${esc(c.open)}</span></div></a>`).join('');
  return `${phero(lang, { key: 'infographics', path: '/infographics/' }, c)}
<section class="sec"><div class="wrap"><div class="acards">${cards}</div></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}
function bodyGlossary(lang) {
  const c = glossaryPage[lang];
  return `${phero(lang, { key: 'glossary', path: '/glossary/' }, c)}
${c.sections.map(([h, items], i) => `<section class="sec${i % 2 ? ' sec-alt' : ''}"><div class="wrap"><h2>${esc(h)}</h2><dl class="defs">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></section>`).join('\n')}
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}

function bodyServicesIndex(lang) {
  const c = pages.servicesIndex[lang];
  return `${phero(lang, { key: 'servicesIndex', path: '/services/' }, c)}
<section class="sec"><div class="wrap">${mosaic(lang)}</div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}

// الأقرب موضوعاً أولاً، والباقي بالتدوير حسب موقع الخدمة حتى توصل الروابط لكل الخدمات (مش نفس السبعة بكل صفحة)
const CLOSE_SERVICES = {
  'windows-doors': ['madar-abajour', 'sliding-systems', 'folding-systems', 'shutters', 'maintenance'],
  'sliding-systems': ['windows-doors', 'folding-systems', 'madar-abajour', 'glass-partitions'],
  'folding-systems': ['sliding-systems', 'windows-doors', 'glass-majlis'],
  'madar-abajour': ['windows-doors', 'shutters', 'sliding-systems', 'maintenance'],
  shutters: ['madar-abajour', 'shopfronts', 'windows-doors', 'maintenance'],
  'aluminum-kitchens': ['windows-doors', 'mirrors', 'shower-cabins', 'glass-partitions'],
  maintenance: ['windows-doors', 'madar-abajour', 'sliding-systems', 'shower-cabins'],
  shopfronts: ['shutters', 'glass-partitions', 'curtain-wall', 'cladding'],
  'glass-partitions': ['shopfronts', 'sliding-systems', 'shower-cabins'],
  'shower-cabins': ['mirrors', 'glass-partitions', 'railings', 'aluminum-kitchens'],
  mirrors: ['shower-cabins', 'aluminum-kitchens', 'glass-partitions'],
  railings: ['shower-cabins', 'louver-privacy-screens', 'windows-doors'],
  'curtain-wall': ['cladding', 'shopfronts', 'windows-doors', 'skylights'],
  cladding: ['curtain-wall', 'shopfronts', 'sandwich-panel'],
  'sandwich-panel': ['cladding', 'skylights', 'pergolas-shades'],
  'glass-majlis': ['movable-aluminum-roof', 'pergolas-shades', 'skylights', 'folding-systems'],
  'pergolas-shades': ['movable-aluminum-roof', 'glass-majlis', 'louver-privacy-screens'],
  'movable-aluminum-roof': ['pergolas-shades', 'glass-majlis', 'skylights'],
  skylights: ['domes', 'movable-aluminum-roof', 'glass-majlis'],
  domes: ['skylights', 'stained-glass', 'glass-majlis'],
  'stained-glass': ['domes', 'mirrors', 'windows-doors'],
  'louver-privacy-screens': ['pergolas-shades', 'railings', 'movable-aluminum-roof'],
};
function relatedServices(slug, n = 7) {
  const at = services.findIndex((x) => x.slug === slug);
  const rest = [...services.slice(at + 1), ...services.slice(0, at)].map((x) => x.slug);
  return [...new Set([...(CLOSE_SERVICES[slug] || []), ...rest])].map((x) => svcBySlug[x]).filter(Boolean).slice(0, n);
}
// سطر الفروع ضمن النص: بيوصل كل خدمة ومقال بصفحة الفرع
function branchLine(lang, name) {
  const sy = `<a href="${href(lang, '/damascus/')}">${lang === 'ar' ? 'فرع ميرزونا في دمشق' : 'Merzona Damascus branch'}</a>`;
  const ae = `<a href="${href(lang, '/uae/')}">${lang === 'ar' ? 'فرع ميرزونا في الإمارات' : 'Merzona UAE branch'}</a>`;
  return lang === 'ar'
    ? `<p>${name ? `لطلب ${esc(name)}` : 'لطلب عمل أو عرض سعر'} في سوريا تواصل مع ${sy}، وفي الإمارات مع ${ae}.</p>`
    : `<p>${name ? `To order ${esc(name.toLowerCase())}` : 'To order work or get a quote'} in Syria, contact the ${sy}. In the UAE, contact the ${ae}.</p>`;
}
function bodyService(lang, page) {
  const t = ui[lang], s = page.svc, c = s[lang];
  const related = relatedServices(s.slug);
  const cl = checklists[s.slug][lang];
  const x = seoExtra[s.slug];
  const aka = x ? `<p class="muted aka">${esc(lang === 'ar' ? 'تُعرف أيضاً بـ: ' : 'Also called: ')}${esc(x.aka[lang].join(lang === 'ar' ? '، ' : ', '))}</p>` : '';
  const prose = x ? `<section class="sec"><div class="wrap narrow prose">${x.body[lang].map((p) => `<p>${esc(p)}</p>`).join('')}${aka}</div></section>` : '';
  const faqs = [...(x ? x.faq[lang] : []), ...t.faqSvc(c.name)];
  return `${phero(lang, page, c)}
${prose}
<section class="sec"><div class="wrap two"><div><h2>${esc(t.features)}</h2><ul class="ticks">${c.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div><div><h2>${esc(t.uses)}</h2><ul class="plain">${c.uses.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div></div></section>
${beforeAfterBlock(lang, s.slug)}
${galleryBlock(lang, s.cats, { per: 12, limit: 12, heading: `${t.ourWork}: ${c.name}` })}
${projectsBlock(lang, lang === 'ar' ? `مشاريع نفّذناها: ${c.name}` : `Projects we have carried out: ${c.name}`, projectsForService(s.slug))}
<section class="sec"><div class="wrap two"><div><h2>${esc(t.checklistH)}</h2><p>${esc(t.checklistP)}</p>${branchLine(lang, c.name)}</div><div><ul class="ticks">${cl.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div></div></section>
${faqBlock(lang, t.faq, faqs)}
${articlesBlock(lang, articlesFor(s.slug, 6))}
<section class="sec sec-alt"><div class="wrap"><h2>${esc(t.related)}</h2><p class="chips">${related.map((x) => `<a href="${href(lang, `/services/${x.slug}/`)}">${esc(x[lang].name)}</a>`).join('')}<a class="chip-all" href="${href(lang, '/services/')}">${esc(t.allServices)}</a></p></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP, c.name)}`;
}

const SYRIA_ARTICLES = ['choose-best-aluminum-company-syria', 'aluminum-windows-doors-damascus', 'request-quote-aluminum-glass-damascus', 'aluminum-glass-damascus-areas-mezzeh-yafour-malki', 'insulate-windows-winter-heating-syria', 'expats-renovate-home-syria-aluminum-glass'];
function bodyBranch(lang, page) {
  const t = ui[lang], c = page.copy[lang], key = page.key === 'damascus' ? 'sy' : 'ae';
  const b = branches[key];
  const svcList = services.map((s) => `<li><a href="${href(lang, `/services/${s.slug}/`)}">${esc(s[lang].name)}</a><p>${esc(s[lang].lead)}</p></li>`).join('');
  const mix = ['door', 'cast aluminum handrails', 'curtain wall design', 'glass handrail', 'showers', 'pergolas', 'sliding', 'glass majlis'];
  const seo = branchSeo[page.key] ? branchSeo[page.key][lang] : null;
  return `${phero(lang, page, c)}
<section class="sec"><div class="wrap two bpage"><div class="prose">${seo ? `<h2>${esc(seo.h)}</h2>${seo.ps.map((p) => `<p>${esc(p)}</p>`).join('')}` : ''}${c.areaP ? `<p class="area">${esc(c.areaP)}</p>` : ''}</div><div>${branchBlock(lang, key)}</div></div></section>
<section class="sec sec-alt"><div class="wrap"><h2>${esc(c.servicesH)}</h2><p class="muted">${esc(c.servicesLead)}</p><ul class="svc-list svc-cards">${svcList}</ul></div></section>
${projectsBlock(lang, key === 'sy' ? (lang === 'ar' ? 'من مشاريعنا في سوريا' : 'Our projects in Syria') : (lang === 'ar' ? 'من مشاريعنا في الإمارات' : 'Our projects in the UAE'), projectsInBranch(key))}
${galleryBlock(lang, mix, { per: 1, limit: 8, heading: t.ourWork })}
${faqBlock(lang, c.faqH, c.faq)}
${key === 'sy' ? articlesBlock(lang, SYRIA_ARTICLES.map((s) => articles.find((a) => a.slug === s)).filter(Boolean)) : ''}`;
}


function bodyContact(lang) {
  const t = ui[lang], c = pages.contact[lang];
  return `${phero(lang, { key: 'contact', path: '/contact/' }, c)}
<section class="sec"><div class="wrap"><div class="branches">${branchBlock(lang, 'sy')}${branchBlock(lang, 'ae')}</div>
<p class="mail"><span>${esc(t.email)}:</span> <a dir="ltr" href="mailto:${company.email}">${esc(company.email)}</a></p></div></section>`;
}

function bodyAbout(lang) {
  const c = aboutPage[lang];
  const drop = new Set(['فروعنا', 'Our branches']);
  return `${phero(lang, { key: 'about', path: '/about/' }, c)}
${homeAbout(lang, true)}
<section class="sec"><div class="wrap narrow prose">${c.sections.filter(([h]) => !drop.has(h)).map(([h, ps]) => `<h2>${esc(h)}</h2>${ps.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('')}</div></section>
${branchesSection(lang)}
<section class="sec sec-alt"><div class="wrap"><h2>${esc(ui[lang].nav.svcNav)}</h2><p class="chips">${services.map((x) => `<a href="${href(lang, `/services/${x.slug}/`)}">${esc(x[lang].name)}</a>`).join('')}</p></div></section>
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}
function branchesSection(lang) {
  return `<section class="sec"><div class="wrap"><h2>${esc(pages.home[lang].branchesH)}</h2><div class="branches">${branchBlock(lang, 'sy')}${branchBlock(lang, 'ae')}</div></div></section>`;
}

function bodyGuide(lang) {
  const c = guidePage[lang];
  return `${phero(lang, { key: 'guide', path: '/guide/' }, c)}
${c.sections.map(([h, items], i) => `<section class="sec${i % 2 ? ' sec-alt' : ''}"><div class="wrap"><h2>${esc(h)}</h2><dl class="defs">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></section>`).join('\n')}
${ctaBand(lang, pages.home[lang].ctaH, pages.home[lang].ctaP)}`;
}

// ---------- JSON-LD ----------
const orgId = `${ORIGIN}${BASE}/#organization`;
const faqNode = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const branchId = (key) => `${abs('ar', key === 'sy' ? '/damascus/' : '/uae/')}#branch`;
function areaList(key, lang) {
  if (key === 'sy') return [{ '@type': 'Country', name: lang === 'ar' ? 'سوريا' : 'Syria' }];
  return [{ '@type': 'Country', name: lang === 'ar' ? 'الإمارات العربية المتحدة' : 'United Arab Emirates' }];
}

function orgNode(lang) {
  const n = { '@type': 'Organization', '@id': orgId, name: company.nameEn, alternateName: [company.nameAr, company.fullEn, company.fullAr], url: abs('ar', '/'), logo: { '@type': 'ImageObject', url: absAsset('img/logo.webp') }, image: absAsset('img/og-image.jpg'), email: company.email };
  if (company.foundingYear) n.foundingDate = String(company.foundingYear);
  n.description = lang === 'ar' ? 'ميرزونا للألمنيوم والزجاج: شركة مقاولات ألمنيوم وزجاج بفرع في دمشق، سوريا وفرع في الشارقة، الإمارات.' : 'Merzona Aluminum & Glass: an aluminum and glass contracting company with branches in Damascus, Syria and Sharjah, UAE.';
  n.disambiguatingDescription = lang === 'ar' ? 'شركة مقاولات ألمنيوم وزجاج (شبابيك، واجهات زجاجية، درابزين، كبائن شاور، بيرغولا)، وليست متجر ألبسة أو أثاث بنفس الاسم.' : 'An aluminum and glass contractor (windows, glass facades, railings, shower cabins, pergolas), not a clothing or furniture shop with a similar name.';
  n.knowsAbout = ['Aluminum windows and doors', 'Curtain wall', 'Glass railings', 'Shower enclosures', 'Pergolas', 'Tempered glass', 'Double glazing'];
  n.areaServed = [{ '@type': 'Country', name: 'Syria' }, { '@type': 'Country', name: 'United Arab Emirates' }];
  if (company.sameAs.length) n.sameAs = company.sameAs;
  n.subOrganization = [{ '@id': branchId('sy') }, { '@id': branchId('ae') }];
  n.hasOfferCatalog = { '@type': 'OfferCatalog', name: lang === 'ar' ? 'خدمات الألمنيوم والزجاج' : 'Aluminum and glass services', itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[lang].name, url: abs(lang, `/services/${s.slug}/`) } })) };
  return n;
}
function branchNode(key, lang) {
  const b = branches[key], t = ui[lang];
  const addr = { '@type': 'PostalAddress', addressCountry: b.country };
  if (key === 'sy') { addr.addressLocality = lang === 'ar' ? 'عقربا' : 'Aqraba'; addr.addressRegion = lang === 'ar' ? 'ريف دمشق' : 'Rif Dimashq'; }
  const street = [b.district ? b.district[lang] : null, b.streetAddress ? sa(b, lang) : null].filter(Boolean).join(lang === 'ar' ? '، ' : ', ');
  if (street) addr.streetAddress = street;
  const n = { '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'], '@id': branchId(key), name: `${lang === 'ar' ? company.fullAr : company.fullEn} - ${key === 'sy' ? (lang === 'ar' ? 'دمشق' : 'Damascus') : (lang === 'ar' ? 'الإمارات' : 'UAE')}`, url: abs(lang, key === 'sy' ? '/damascus/' : '/uae/'), telephone: b.tel, email: company.email, image: absAsset('img/og-image.jpg'), logo: absAsset('img/logo.webp'), address: addr, areaServed: areaList(key, lang), parentOrganization: { '@id': orgId } };
  if (b.geo) n.geo = { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng };
  if (b.hours) n.openingHours = b.hours;
  if (b.gbpUrl) n.hasMap = b.gbpUrl;
  n.sameAs = [b.instagram];
  return n;
}
function breadcrumbNode(lang, page) {
  const t = ui[lang];
  const trail = [[t.breadcrumbHome, '/'], ...crumbTrail(lang, page)];
  return { '@type': 'BreadcrumbList', itemListElement: trail.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(lang, p) })) };
}
function jsonLd(lang, page) {
  const g = [];
  if (page.key === 'home') {
    g.push(orgNode(lang));
    g.push({ '@type': 'WebSite', '@id': `${ORIGIN}${BASE}/#website`, url: abs(lang, '/'), name: lang === 'ar' ? company.fullAr : company.fullEn, inLanguage: lang, publisher: { '@id': orgId } });
    g.push(branchNode('sy', lang), branchNode('ae', lang));
  } else {
    g.push(breadcrumbNode(lang, page));
    if (page.key === 'damascus') { g.push(branchNode('sy', lang)); g.push(faqNode(page.copy[lang].faq)); }
    if (page.key === 'uae') { g.push(branchNode('ae', lang)); if (page.copy[lang].faq) g.push(faqNode(page.copy[lang].faq)); }
    if (page.key === 'svc') {
      const c = page.svc[lang];
      g.push(faqNode([...(seoExtra[page.svc.slug] ? seoExtra[page.svc.slug].faq[lang] : []), ...ui[lang].faqSvc(c.name)]));
      g.push({ '@type': 'Service', '@id': `${abs(lang, page.path)}#service`, name: c.name, serviceType: c.name, description: c.desc, url: abs(lang, page.path), inLanguage: lang, provider: { '@id': orgId }, areaServed: [...areaList('sy', lang), ...areaList('ae', lang)] });
    }
    if (page.key === 'article') {
      const c = page.copy[lang];
      g.push({ '@type': 'Article', '@id': `${abs(lang, page.path)}#article`, headline: c.h1, description: c.desc, inLanguage: lang, url: abs(lang, page.path), dateModified: LASTMOD_MARK, author: { '@id': orgId }, publisher: { '@id': orgId }, mainEntityOfPage: abs(lang, page.path) });
      g.push({ '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
    }
    if (page.key === 'about') g.push({ '@type': 'AboutPage', url: abs(lang, page.path), name: page.copy[lang].title, about: { '@id': orgId } });
    if (page.key === 'contact') g.push({ '@type': 'ContactPage', url: abs(lang, page.path), name: page.copy[lang].title, isPartOf: { '@id': `${ORIGIN}${BASE}/#website` } });
  }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
}

// ---------- الصفحة الكاملة ----------
// عنوان الصفحة: إن زاد عن 62 حرفاً نحذف لاحقة الاسم (" | ...") حتى لا يقصّه غوغل.
const seoTitle = (t) => { const s = String(t); if (s.length <= 62) return s; const i = s.lastIndexOf(' | '); return i > 20 ? s.slice(0, i) : s; };
function head(lang, page, c) {
  const t = ui[lang], other = lang === 'ar' ? 'en' : 'ar';
  const canon = abs(lang, page.path);
  const og = absAsset('img/og-image.jpg');
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seoTitle(c.title))}</title>
<meta name="description" content="${esc(shortDesc(c.desc))}">
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="ar" href="${abs('ar', page.path)}">
<link rel="alternate" hreflang="en" href="${abs('en', page.path)}">
<link rel="alternate" hreflang="x-default" href="${abs('ar', page.path)}">
<meta name="robots" content="${page.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(lang === 'ar' ? company.fullAr : company.fullEn)}">
<meta property="og:title" content="${esc(seoTitle(c.title))}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">
<meta property="og:locale:alternate" content="${other === 'ar' ? 'ar_AR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="${asset('img/favicon-32.png')}">
<link rel="apple-touch-icon" href="${asset('img/apple-touch-icon.png')}">
<link rel="manifest" href="${BASE}/site.webmanifest">
<link rel="preload" href="${asset('fonts/cairo.woff')}" as="font" type="font/woff" crossorigin>
<link rel="preload" href="${asset('fonts/plex-arabic-regular.woff')}" as="font" type="font/woff" crossorigin>
<link rel="preload" href="${asset('fonts/plex-arabic-semibold.woff')}" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}?v=${CSS_V}">
${jsonLd(lang, page)}`;
}

function render(lang, page) {
  const c = page.copy[lang];
  let body;
  switch (page.key) {
    case 'home': body = bodyHome(lang); break;
    case 'servicesIndex': body = bodyServicesIndex(lang); break;
    case 'svc': body = bodyService(lang, page); break;
    case 'damascus': case 'uae': body = bodyBranch(lang, page); break;
    case 'contact': body = bodyContact(lang); break;
    case 'about': body = bodyAbout(lang); break;
    case 'guide': body = bodyGuide(lang); break;
    case 'articlesIndex': body = bodyArticlesIndex(lang); break;
    case 'article': body = bodyArticle(lang, page); break;
    case 'glossary': body = bodyGlossary(lang); break;
    case 'infographics': body = bodyInfographics(lang); break;
    case 'projects': body = bodyProjects(lang); break;
    case 'project': body = bodyProject(lang, page); break;
    case 'syriaDay': body = bodySyriaDay(lang); break;
  }
  const t = ui[lang];
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
${head(lang, page, c)}
</head>
<body>
${header(lang, page)}
<main id="main">
${body}
</main>
${footer(lang)}
${fab(lang, page)}
<script src="${asset('js/site.js')}?v=${JS_V}" defer></script>
</body>
</html>
`;
}

function render404() {
  const lang = 'ar', t = ui.ar, c = pages.notFound.ar;
  const page = { key: '404', path: '/', copy: pages.notFound };
  return `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(c.title)}</title>
<meta name="robots" content="noindex">
<link rel="icon" type="image/png" href="${asset('img/favicon-32.png')}">
<link rel="stylesheet" href="${asset('css/site.css')}?v=${CSS_V}"></head>
<body>${header(lang, page)}<main id="main"><section class="phero"><div class="wrap"><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p><div class="cta"><a class="btn btn-wa" href="${href('ar', '/')}">${esc(t.breadcrumbHome)}</a><a class="btn btn-line-d" href="${href('ar', '/services/')}">${esc(t.allServices)}</a></div></div></section></main>${footer(lang)}</body></html>
`;
}


// صفحة مراجعة الصور (مخفية، noindex، خارج الـsitemap): اضغط على الصورة لاستبعادها ثم انسخ القائمة
function renderReview() {
  const sections = Object.entries(gallery).map(([k, c]) => `<h2>${esc(c.name)}</h2><div class="rv">${(c.items || []).map((it) => `<figure data-id="${esc(it.id || '')}"><img src="${photoUrl(it.thumb)}" alt="" loading="lazy"><figcaption>${esc(String(it.id || '').slice(0, 8))}</figcaption></figure>`).join('')}</div>`).join('');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>مراجعة الصور</title>
<style>body{font-family:system-ui,Tahoma,sans-serif;margin:0;padding:1rem 1rem 6rem;background:#fff;color:#000}h1{font-size:1.3rem}h2{font-size:1.1rem;margin:1.5rem 0 .5rem}.rv{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:.5rem}figure{margin:0;position:relative;cursor:pointer;border:3px solid transparent}figure img{width:100%;display:block;aspect-ratio:4/3;object-fit:cover}figcaption{font-size:.7rem;color:#555;text-align:center}figure.x{border-color:#d00}figure.x img{opacity:.35}figure.x:after{content:"✕";position:absolute;top:.2rem;inset-inline-start:.4rem;color:#d00;font-size:1.6rem;font-weight:700}#bar{position:fixed;inset-inline:0;bottom:0;background:#000;color:#fff;padding:.7rem 1rem;display:flex;gap:.7rem;align-items:center}#bar button{background:#3e9fd7;border:0;padding:.6rem 1rem;font-size:1rem;font-weight:700;border-radius:8px}</style></head>
<body><h1>اضغط على أي صورة تبدو خارج الدول العربية أو غير مناسبة لاستبعادها</h1>${sections}
<div id="bar"><span id="n">0</span> صورة مستبعدة <button id="cp" type="button">نسخ القائمة</button></div>
<script>var s=new Set();document.querySelectorAll('figure').forEach(function(f){f.onclick=function(){var i=f.dataset.id;if(!i)return;f.classList.toggle('x');f.classList.contains('x')?s.add(i):s.delete(i);document.getElementById('n').textContent=s.size}});document.getElementById('cp').onclick=function(){var t=JSON.stringify(Array.from(s));(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){alert('تم النسخ، الصقها في رسالتك')},function(){prompt('انسخ القائمة',t)})}</script></body></html>`;
}

// 🔐 merzona.ae/system (2026-12-03 - حمدي: "بدي ياه يكون merzona.ae/system"): بوابة دخول الموظفين والشركاء.
// الموقع ثابت، فما في كلمة سر هون أبدًا (أي حدا بيقدر يقرا كود الصفحة) - الصفحة بتنقل مباشرة لنظام ميرزونا،
// والدخول الحقيقي (اسم مستخدم + كلمة مرور + موافقة الجهاز) محمي بسيرفر النظام.
const SYSTEM_URL = 'https://management4w-beep.github.io/merzona-tool/Dashboard.html';
function renderSystem() {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>دخول الموظفين والشركاء — ميرزونا | Merzona Staff Login</title><meta name="robots" content="noindex,nofollow">
<meta http-equiv="refresh" content="1;url=${SYSTEM_URL}">
<link rel="icon" type="image/png" href="${asset('img/favicon-32.png')}">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a2233;color:#fff;font-family:'Cairo',system-ui,Tahoma,sans-serif;text-align:center}
.c{padding:2rem 1.5rem;max-width:420px}.c img{width:120px;height:auto;margin-bottom:1.2rem}h1{font-size:1.35rem;margin:.2rem 0}.en{opacity:.75;font-size:.95rem;margin:.2rem 0 1.4rem}
a.b{display:inline-block;background:#fff;color:#0a2233;font-weight:700;text-decoration:none;padding:.8rem 1.6rem;border-radius:10px}p.s{opacity:.6;font-size:.8rem;margin-top:1.2rem}</style></head>
<body><div class="c"><img src="${asset('img/logo-light.webp')}" alt="Merzona"><h1>🔐 دخول الموظفين والشركاء</h1><p class="en">Staff &amp; partners login</p>
<a class="b" href="${SYSTEM_URL}">فتح نظام ميرزونا · Open the system</a><p class="s">جارٍ تحويلك إلى النظام… · Redirecting…</p></div>
<script>setTimeout(function(){ location.replace(${JSON.stringify(SYSTEM_URL)}); }, 400);</script></body></html>`;
}

// 🔗 merzona.ae/techcat و merzona.ae/catalog (2026-12-13 - حمدي: "بدي الكتالوجات كلها الفني او الصور ما يكون الرابط تبعه
// كمان طويل... يكون مكتوب الموقع الإلكتروني تبع ميرزونا متل يللي عملناه للموظفين"): روابط قصيرة للزبون، الصفحة بتنقل للكتالوج
// نفسو بنظام ميرزونا مع نفس الخيارات (?s=… للأنظمة، ?c=… للون أو القسم، #p=… للصورة). معاينة واتساب بلوغو ميرزونا.
const TOOL = 'https://management4w-beep.github.io/merzona-tool/';
function renderGo(target, ar, en, desc) {
  const url = TOOL + target;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ar)} — ميرزونا | Merzona ${esc(en)}</title><meta name="robots" content="noindex,follow">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ميرزونا Merzona">
<meta property="og:title" content="${esc(ar)} — ميرزونا | Merzona"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ORIGIN}${asset('img/og-image.jpg')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${asset('img/favicon-32.png')}">
<script>(function(){ try{ location.replace(${JSON.stringify(url)} + location.search + location.hash); }catch(e){} })();</script>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a2233;color:#fff;font-family:'Cairo',system-ui,Tahoma,sans-serif;text-align:center}
.c{padding:2rem 1.5rem;max-width:420px}.c img{width:120px;height:auto;margin-bottom:1.2rem}h1{font-size:1.35rem;margin:.2rem 0}.en{opacity:.75;font-size:.95rem;margin:.2rem 0 1.4rem}
a.b{display:inline-block;background:#fff;color:#0a2233;font-weight:700;text-decoration:none;padding:.8rem 1.6rem;border-radius:10px}</style></head>
<body><div class="c"><img src="${asset('img/logo-light.webp')}" alt="Merzona"><h1>${esc(ar)}</h1><p class="en">${esc(en)}</p>
<a class="b" id="go" href="${url}">افتح · Open</a></div>
<script>document.getElementById('go').href = ${JSON.stringify(url)} + location.search + location.hash;</script></body></html>`;
}

// ---------- الكتابة ----------
function write(rel, data) {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, data);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });

const sitemapUrls = [];
for (const page of PAGES) {
  const lastmods = {};
  for (const lang of LANGS) {
    const html = render(lang, page);
    lastmods[lang] = pageLastmod(`${lang}${page.path}`, html);
    write(`${lang === 'en' ? 'en' : ''}${page.path}index.html`.replace(/^\//, ''), html.replaceAll(LASTMOD_MARK, lastmods[lang]));
  }
  const alt = (l, p) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(l, p)}"/>`;
  if (!page.noSitemap) for (const lang of LANGS) {
    sitemapUrls.push(`<url><loc>${abs(lang, page.path)}</loc><lastmod>${lastmods[lang]}</lastmod>${alt('ar', page.path)}${alt('en', page.path)}<xhtml:link rel="alternate" hreflang="x-default" href="${abs('ar', page.path)}"/></url>`);
  }
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapUrls.join('\n')}\n</urlset>\n`);
if (!process.env.CI) fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.entries(LASTMOD).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + '\n');
// صفحات اندمجت: تحويل فوري مع canonical للصفحة الجديدة (GitHub Pages ما بيدعم 301)
for (const [from, to] of Object.entries(mergedPages)) for (const lang of LANGS) {
  const url = abs(lang, `/projects/${to}/`);
  write(`${lang === 'en' ? 'en/' : ''}projects/${from}/index.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(projectDetails[Object.keys(projectDetails).find((k) => projectDetails[k].slug === to)][lang].h1)}</title><link rel="canonical" href="${url}"><meta http-equiv="refresh" content="0;url=${url}"></head><body><a href="${url}">${url}</a></body></html>`);
}
write('review/index.html', renderReview());
write('system/index.html', renderSystem());
write('techcat/index.html', renderGo('techcat.html', 'الكتالوج الفني', 'Technical Catalogue', 'أنظمة الألمنيوم والزجاج من ميرزونا: المقاطع، الأبعاد، الإكسسوارات والتشطيبات — Aluminium & glass systems by Merzona.'));
write('catalog/index.html', renderGo('catalog.html', 'كتالوج الأعمال', 'Projects Catalogue', 'صور أعمال ميرزونا للألمنيوم والزجاج — Merzona aluminium & glass works.'));
// ✍️ 2026-12-15 (حمدي: "التوقيع الإلكتروني الرابط تبعه... بدي ياه يكون مربوط بالموقع الالكتروني"): merzona.ae/sign/?ref=…&t=…
write('sign/index.html', renderGo('sign.html', 'توقيع العقد', 'Contract Signing', 'التوقيع الإلكتروني على عرض السعر والعقد من ميرزونا — Merzona e-signature.'));
// ملف التحقق من ملكية الموقع في Google Search Console (لا تحذفه)
write('googleeaa4937c2234d2e6.html', 'google-site-verification: googleeaa4937c2234d2e6.html');
write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY); // إثبات الملكية لـ IndexNow (Bing)
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /system/\n\n${['GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','PerplexityBot','Google-Extended','Applebot-Extended','Bingbot'].map((u) => `User-agent: ${u}\nAllow: /\nDisallow: /system/\n`).join('\n')}\nSitemap: ${ORIGIN}${BASE}/sitemap.xml\n`);
// llms.txt: ملخص منظّم للشركة لأدوات الذكاء الصناعي
{
  const L = [`# ${company.fullEn} (${company.fullAr})`, '', `> ${company.nameEn} (${company.nameAr}) is an aluminum and glass contracting company: windows and doors, glass facades and curtain wall, railings, shower cabins, pergolas and movable roofs, glass majlis and rooms, louver screens, shutters. Design, supply and installation. Branches in Damascus, Syria and Sharjah, UAE. Founded ${company.foundingYear}.`, '', '## Contact'];
  for (const b of Object.values(branches)) L.push(`- ${b.addressFull ? b.addressFull.en : b.country}: WhatsApp ${b.tel}${b.hoursText ? ' | ' + b.hoursText.en : ''}${b.office ? ' | ' + b.office.en : ''}`);
  L.push(`- Email: ${company.email}`, `- Website: ${ORIGIN}${BASE}/`, '', '## Services (Arabic first, English under /en/)');
  for (const x of services) L.push(`- [${x.ar.name} / ${x.en.name}](${abs('ar', `/services/${x.slug}/`)}): ${x.ar.lead}`);
  L.push('', '## Guides and articles');
  for (const a of articles) L.push(`- [${a.ar.title}](${abs('ar', `/articles/${a.slug}/`)}) | [EN](${abs('en', `/articles/${a.slug}/`)})`);
  L.push('', '## Other', `- Sitemap: ${ORIGIN}${BASE}/sitemap.xml`, `- Projects: ${abs('ar', '/projects/')}`, '');
  write('llms.txt', L.join('\n'));
}
write('404.html', render404());
write('.nojekyll', '');
write('site.webmanifest', JSON.stringify({ name: company.fullEn, short_name: company.nameEn, lang: 'ar', dir: 'rtl', start_url: `${BASE}/`, display: 'browser', theme_color: '#0a2233', background_color: '#ffffff', icons: [{ src: `${BASE}/assets/img/icon-192.png`, sizes: '192x192', type: 'image/png' }] }));
if (process.env.CUSTOM_DOMAIN) write('CNAME', process.env.CUSTOM_DOMAIN + '\n');

console.log(`built ${PAGES.length * 2} pages + 404 -> dist/  (SITE_URL=${SITE_URL})`);
