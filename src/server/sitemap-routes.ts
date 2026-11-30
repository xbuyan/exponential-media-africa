import express from 'express';
import { PUBLIC_ARTICLE_SLUGS, PUBLIC_SERVICE_SLUGS, PUBLIC_WORK_SLUGS } from '../data/sitemapSlugs.ts';
import { escapeXml, resolveSafeBaseUrl } from '../lib/server-security.ts';

const STATIC_PUBLIC_ROUTES = [
  '/',
  '/about',
  '/ecosystem',
  '/services',
  '/work',
  '/insights',
  '/faq',
  '/team',
  '/contact',
  '/privacy-policy',
  '/terms',
];

export const ALL_PUBLIC_ROUTES = [
  ...STATIC_PUBLIC_ROUTES,
  ...PUBLIC_SERVICE_SLUGS.map((slug) => `/services/${slug}`),
  ...PUBLIC_WORK_SLUGS.map((slug) => `/work/${slug}`),
  ...PUBLIC_ARTICLE_SLUGS.map((slug) => `/insights/${slug}`),
];

export function createSeoRouter(): express.Router {
  const router = express.Router();

  router.get('/robots.txt', (req, res) => {
    const baseUrl = resolveSafeBaseUrl(req);
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  router.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveSafeBaseUrl(req);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ALL_PUBLIC_ROUTES.map(
  (route) => `  <url>
    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>
    <changefreq>${route === '/' || route === '/insights' || route === '/work' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${route === '/' ? '1.0' : route.startsWith('/services/') ? '0.85' : route.startsWith('/work/') || route.startsWith('/insights/') ? '0.7' : '0.8'}</priority>
  </url>`
).join('\n')}
</urlset>`;
    res.type('application/xml');
    res.send(xml);
  });

  return router;
}
