import { pages, canonicalFor } from '../lib/site.js';
// Recovery rebuild Dec 2026: 21 indexable pages (privacy noindex, out).
export async function GET() {
  const urls = pages.filter((p) => !p.noindex).map((p) =>
    `  <url>\n    <loc>${canonicalFor(p.slug)}</loc>\n    <lastmod>${p.lastmod || '2026-12-18'}</lastmod>\n  </url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } });
}
