import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://churrascobrasaeoficio.online';
const SEED_PATH = path.resolve('src/data/seedArticles.ts');
const AUTO_JSON_PATH = path.resolve('src/data/autoArticles.json');
const OUTPUT_PATH = path.resolve('public/sitemap.xml');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getSeedEntries() {
  if (!fs.existsSync(SEED_PATH)) return [];
  const raw = fs.readFileSync(SEED_PATH, 'utf8');
  const slugMatches = [...raw.matchAll(/slug:\s*'([^']+)'/g)];
  const dateMatches = [...raw.matchAll(/publishedAt:\s*'([^']+)'/g)];
  return slugMatches.map((m, idx) => ({
    slug: m[1],
    lastmod: (dateMatches[idx]?.[1] || new Date().toISOString()).slice(0, 10),
  }));
}

function getAutoEntries() {
  if (!fs.existsSync(AUTO_JSON_PATH)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(AUTO_JSON_PATH, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((a) => a && a.slug)
      .map((a) => ({
        slug: a.slug,
        lastmod: String(a.publishedAt || new Date().toISOString()).slice(0, 10),
      }));
  } catch {
    return [];
  }
}

export function generateSitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const staticRoutes = [
    { loc: '/', changefreq: 'daily', priority: '1.0', lastmod: today },
    { loc: '/cortes', changefreq: 'weekly', priority: '0.9', lastmod: today },
    { loc: '/receitas', changefreq: 'weekly', priority: '0.9', lastmod: today },
    { loc: '/dicas', changefreq: 'weekly', priority: '0.9', lastmod: today },
    { loc: '/sobre', changefreq: 'monthly', priority: '0.6', lastmod: today },
    { loc: '/contato', changefreq: 'monthly', priority: '0.6', lastmod: today },
    { loc: '/privacidade', changefreq: 'yearly', priority: '0.4', lastmod: today },
    { loc: '/termos', changefreq: 'yearly', priority: '0.4', lastmod: today },
    { loc: '/oferta', changefreq: 'weekly', priority: '0.8', lastmod: today },
  ];

  const seen = new Set();
  const articleRoutes = [...getAutoEntries(), ...getSeedEntries()]
    .filter((entry) => {
      if (seen.has(entry.slug)) return false;
      seen.add(entry.slug);
      return true;
    })
    .map((entry) => ({
      loc: `/artigo/${entry.slug}`,
      changefreq: 'monthly',
      priority: '0.8',
      lastmod: entry.lastmod,
    }));

  const urls = [...staticRoutes, ...articleRoutes]
    .map(
      (u) => `  <url>
    <loc>${escapeXml(SITE_URL + u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, xml, 'utf8');
  console.log(`Sitemap atualizado: ${staticRoutes.length + articleRoutes.length} URLs em public/sitemap.xml`);
}

import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  generateSitemap();
}
