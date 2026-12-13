import fs from 'node:fs';

const snapshot = JSON.parse(fs.readFileSync(new URL('../src/data/snapshot.json', import.meta.url), 'utf8'));
const SITE_URL = 'https://www.resatesisat.com';
const paths = [
  '/',
  '/hizmetler',
  '/bolgeler',
  '/blog',
  '/hakkimizda',
  '/iletisim',
  ...snapshot.services.map((s) => `/hizmet/${s.slug}`),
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
