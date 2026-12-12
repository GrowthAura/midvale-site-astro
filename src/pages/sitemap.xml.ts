import { pages } from '../lib/site.js';
import { canonicalFor } from '../lib/site.js';

// Consolidation round 2026-12-12: sitemap lists the 21 kept pages
// only (23 redirected URLs removed). lastmod is per page: the 17
// content-updated pages carry 2026-12-12, the 4 kept blogs keep
// 2026-11-21. loc + lastmod only, no priority (standing rule).
export async function GET() {
  const urls = pages
    .map((p) => {
      const loc = canonicalFor(p.slug);
      const lastmod = p.lastmod || '2026-11-21';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
