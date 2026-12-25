import fs from 'node:fs';

const snapshot = JSON.parse(fs.readFileSync(new URL('../src/data/snapshot.json', import.meta.url), 'utf8'));
const locations = JSON.parse(
  fs.readFileSync(new URL('../src/data/locations/index.json', import.meta.url), 'utf8')
);
const SITE_URL = 'https://www.resatesisat.com';
const paths = [
  '/',
  '/hizmetler',
  '/bolgeler',
  '/blog',
  '/hakkimizda',
  '/iletisim',
  ...snapshot.services.map((s) => `/hizmet/${s.slug}`),
  ...locations.flatMap((d) => [d.path, ...d.services.map((x) => x[1]), ...d.places.map((x) => x[1])]),
  ...snapshot.blogPosts.map((p) => `/blog/${p.slug}`)
];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) =>
      `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod><changefreq>${
        p === '/' ? 'weekly' : 'monthly'
      }</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
  )
  .join('\n')}
</urlset>
`;
// Wix platformu /sitemap.xml yolunu kendi servisine ayirip 404 donduruyor,
// bu yuzden site haritasini kendi yolumuzda sunuyoruz.
fs.writeFileSync(new URL('../public/sitemap-index.xml', import.meta.url), xml);
fs.writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log('sitemap.xml yazildi:', paths.length, 'adres');

// Blog yazilari icin ayri site haritasi (Search Console'a ayrica gonderilebilir)
const blogPaths = ['/blog', ...snapshot.blogPosts.map((p) => `/blog/${p.slug}`)];
const blogXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${blogPaths
  .map(
    (p) =>
      `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod><changefreq>${
        p === '/blog' ? 'weekly' : 'monthly'
      }</changefreq><priority>${p === '/blog' ? '0.8' : '0.7'}</priority></url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(new URL('../public/sitemap-blog.xml', import.meta.url), blogXml);
console.log('sitemap-blog.xml yazildi:', blogPaths.length, 'adres');
