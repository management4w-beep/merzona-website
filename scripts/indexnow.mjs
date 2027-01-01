// IndexNow: يخبر Bing (ومحركات البحث المشاركة) بالصفحات الجديدة والمعدّلة بعد كل نشر.
// المفتاح علني بطبيعته: هو نفسه ملف منشور بجذر الموقع لإثبات الملكية (build.mjs يكتبه).
// التشغيل اليدوي (workflow_dispatch) يبعت كل الصفحات، وباقي المرات يلي تعدّلت بآخر يومين.
export const INDEXNOW_KEY = '95000633e3356e50940d82f3173c3e95';

async function main() {
  const origin = (process.env.SITE_URL || 'https://merzona.ae').replace(/\/$/, '');
  const all = process.env.INDEXNOW_ALL === '1';
  const xml = await (await fetch(`${origin}/sitemap.xml?t=${Date.now()}`)).text();
  const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].filter((m) => all || (m[2] || '') >= since).map((m) => m[1]);
  if (!urlList.length) return console.log('IndexNow: no changed pages');
  const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
  const live = (await (await fetch(keyLocation)).text()).trim();
  if (live !== INDEXNOW_KEY) throw new Error('IndexNow key file is not live yet');
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation, urlList }) });
  console.log(`IndexNow: ${urlList.length} pages, HTTP ${r.status} ${await r.text()}`);
  if (!r.ok) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].split('/').pop())) await main();
