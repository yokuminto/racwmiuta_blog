import type { APIRoute } from 'astro';
import { db } from '../db';
import { posts, pages } from '../db/schema';

export const GET: APIRoute = async () => {
  const siteUrl = 'http://98.142.241.173:4321';

  const allPosts = await db.select().from(posts);
  const publishedPosts = allPosts.filter(p => !p.draft);

  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/archive', priority: '0.8', changefreq: 'weekly' },
    { url: '/tags', priority: '0.8', changefreq: 'weekly' },
    { url: '/about', priority: '0.6', changefreq: 'monthly' },
    { url: '/friends', priority: '0.6', changefreq: 'monthly' },
  ];

  const postUrls = publishedPosts.map(p => ({
    url: `/posts/${p.slug}`,
    lastmod: new Date(p.updatedAt).toISOString().split('T')[0],
    priority: '0.9',
    changefreq: 'monthly',
  }));

  const allUrls = [...staticPages, ...postUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${siteUrl}${u.url}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
