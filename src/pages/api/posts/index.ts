import type { APIRoute } from 'astro';
import { requireAuth } from '../../../lib/auth';
import { db } from '../../../db';
import { posts } from '../../../db/schema';
import { eq, desc } from 'drizzle-orm';

export const GET: APIRoute = async ({ url }) => {
  const draft = url.searchParams.get('draft');
  const all = await db.select().from(posts).orderBy(desc(posts.createdAt));
  const filtered = draft === null ? all.filter(p => !p.draft) : all;
  return new Response(JSON.stringify(filtered), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async (context) => {
  try { requireAuth(context.request); } catch {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const body = await context.request.json();
  const { title, slug, content, description, tags, coverImage, draft } = body;

  if (!title || !slug || !content) {
    return new Response(JSON.stringify({ error: '缺少必要字段' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const now = new Date();
  const [post] = await db.insert(posts).values({
    title, slug, content, description: description || null,
    tags: tags ? JSON.stringify(tags) : null,
    coverImage: coverImage || null,
    draft: draft ?? true,
    createdAt: now, updatedAt: now,
  }).returning();

  return new Response(JSON.stringify(post), { status: 201, headers: { 'Content-Type': 'application/json' } });
};
