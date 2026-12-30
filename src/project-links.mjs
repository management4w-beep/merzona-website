// ربط المشاريع بالخدمات (2026-12-23). المشاريع يلي إلها صفحة خاصة بتاخد خدماتها من project-details.mjs،
// والباقي مربوط هون حسب العنوان نفسه بس. ريل جديد بدون سطر هون = بيظهر بصفحة المشاريع بس.
import { projects } from './projects.mjs';
import { projectDetails } from './project-details.mjs';

const byTitle = {
  DhQpIBgggjj: ['shower-cabins'],
  'DhIoDXGi-Dl': ['movable-aluminum-roof', 'pergolas-shades'],
  Dg7w_68gYgf: ['movable-aluminum-roof', 'pergolas-shades'],
  'Dg2lYk-Auj2': ['glass-majlis'],
  DgnLtqsKZMQ: ['railings'],
  DgVbOnug4Mq: ['railings'],
  DgDGGFZgOkZ: ['shower-cabins'],
  DeKE_4RCCj4: ['sliding-systems'],
  DdjfnMAiK7Z: ['glass-partitions'],
  'DdUB06-CI9k': ['shower-cabins'],
  DdHIFjkiGgS: ['glass-partitions'],
  Dc_aMz8CJ4d: ['shopfronts'],
  'DcbX-AXsqq8': ['railings'],
  DcG0F8DsVD9: ['railings'],
  Db_ISWOsnAG: ['glass-partitions'],
  DbV4vg9Miua: ['curtain-wall'],
  DbD5AGDsbk6: ['glass-majlis', 'maintenance'],
  'Dak6ISHsP-E': ['sliding-systems'],
  'DagGW3xsi-q': ['glass-majlis'],
  DaTC5WBswbE: ['sliding-systems'],
  DaQSlCyMl96: ['cladding'],
  DZctj44ss5m: ['folding-systems', 'shopfronts'],
  DZX0LD6sGiv: ['curtain-wall'],
  DZP3OIysISe: ['sliding-systems'],
};

// فيديو تاني لنفس المشروع: بيفتح صفحة المشروع نفسها (بدل صفحتين بنفس المحتوى)
export const sameProject = { DdwKN6PA5q_: 'DeKPGybATmP' };
// صفحات اندمجت بغيرها: الرابط القديم بيحوّل للجديد
export const mergedPages = { 'jumeirah-villa-slim-curtain-wall-project': 'jumeirah-villa-slim-curtain-wall-dubai' };

const allText = (p) => { const d = projectDetails[p.id]; return p.ar + ' ' + p.en + ' ' + (d ? JSON.stringify([d.ar.facts, d.ar.title, d.en.title]) : ''); };
export const inSyria = (p) => /يعفور|دمشق|سوريا/.test(allText(p));
export const inUae = (p) => /دبي|أبوظبي|الشارقة|الإمارات|مارينا|الجميرا|ياس مول|العوير|Dubai|Abu Dhabi|Sharjah/.test(allText(p));
export const servicesOf = (id) => projectDetails[id]?.services || byTitle[id] || [];

const unique = projects.filter((p) => !sameProject[p.id]);
// سوريا أولاً (تركيزنا الحالي)، بعدين يلي إلها صفحة تفاصيل، وبعدين الأحدث
const rank = (p) => (inSyria(p) ? 0 : 2) + (projectDetails[p.id] ? 0 : 1);
const sorted = (l) => l.map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
export const projectsForService = (slug, n = 4) => sorted(unique.filter((p) => servicesOf(p.id).includes(slug))).slice(0, n);
// مشروع سوريا أولاً (وبصفحات مشاريع سوريا كلها)، والباقي بالتدوير حسب موقع المشروع حتى يوصل رابط لكل صفحة مشروع
export const similarProjects = (id, n = 4) => {
  const s = servicesOf(id), at = unique.findIndex((p) => p.id === id), len = unique.length;
  const turn = (p) => (unique.indexOf(p) - at + len) % len;
  const list = unique.filter((p) => p.id !== id && projectDetails[p.id] && servicesOf(p.id).some((x) => s.includes(x))).sort((a, b) => turn(a) - turn(b));
  const sy = list.filter(inSyria).slice(0, inSyria(unique[at]) ? n : 1);
  return [...sy, ...list.filter((p) => !inSyria(p))].slice(0, n);
};
export const projectsInBranch = (key, n = 8) => unique.filter(key === 'sy' ? inSyria : inUae).sort((a, b) => (projectDetails[a.id] ? 0 : 1) - (projectDetails[b.id] ? 0 : 1)).slice(0, n);
