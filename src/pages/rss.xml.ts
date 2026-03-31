import type { APIRoute } from 'astro';
import { db } from '../db';
import { posts } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

export const GET: APIRoute = async () => {
  const allPosts = await db.select().from(posts).orderBy(desc(posts.createdAt));
  const published = allPosts.filter(p => !p.draft);

  const siteUrl = 'http://98.142.241.173:4321';
  const siteTitle = '长夜巡灯';
  const siteDescription = '记录生活中的点滴，留下回忆与怀恋。';
  const buildDate = new Date().toUTCString();

  const items = published.map(post => {
    const postUrl = `${siteUrl}/posts/${post.slug}`;
    const pubDate = post.createdAt ? new Date(post.createdAt).toUTCString() : buildDate;
    const description = post.description || post.content.replace(/<[^>]+>/g, '').slice(0, 200) + '...';
    const tags = post.tags ? JSON.parse(post.tags) : [];
    const categories = Array.isArray(tags) ? tags.join(', ') : '';

    return `    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <description><![CDATA[${description}]]></description>
      <pubDate>${pubDate}</pubDate>
      ${categories ? `<category><![CDATA[${categories}]]></category>` : ''}
    </item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteTitle}</title>
    <link>${siteUrl}</link>
    <description>${siteDescription}</description>
    <language>zh-cn</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <generator>Astro</generator>
    <image>
      <url>${siteUrl}/og-default.png</url>
      <title>${siteTitle}</title>
      <link>${siteUrl}</link>
    </image>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
