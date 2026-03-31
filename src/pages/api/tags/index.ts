import type { APIRoute } from 'astro';
import { db } from '../../../db';
import { posts } from '../../../db/schema';
import { ne } from 'drizzle-orm';

export const GET: APIRoute = async () => {
  const all = await db.select({ tags: posts.tags }).from(posts).where(ne(posts.draft, true));
  const tagCount: Record<string, number> = {};
  for (const p of all) {
    if (!p.tags) continue;
    try {
      const tags: string[] = JSON.parse(p.tags);
      for (const tag of tags) {
        tagCount[tag] = (tagCount[tag] || 0) + 1;
      }
    } catch {}
  }
  const sorted = Object.entries(tagCount)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
  return new Response(JSON.stringify(sorted), {
    headers: { 'Content-Type': 'application/json' },
  });
};
