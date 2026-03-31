import type { APIRoute } from 'astro';
import { requireAuth } from '../../../lib/auth';
import { db } from '../../../db';
import { posts } from '../../../db/schema';
import { eq } from 'drizzle-orm';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  const post = await db.select().from(posts).where(eq(posts.id, id)).get();
  if (!post) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(post), { headers: { 'Content-Type': 'application/json' } });
};

export const PUT: APIRoute = async (context) => {
  try { requireAuth(context.request); } catch {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const id = Number(context.params.id);
  const body = await context.request.json();
  const { title, slug, content, description, tags, coverImage, draft } = body;
  const [updated] = await db.update(posts).set({
    title, slug, content, description: description || null,
    tags: tags ? JSON.stringify(tags) : null,
    coverImage: coverImage || null,
    draft: draft ?? false,
    updatedAt: new Date(),
  }).where(eq(posts.id, id)).returning();
  if (!updated) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async (context) => {
  try { requireAuth(context.request); } catch {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const id = Number(context.params.id);
  await db.delete(posts).where(eq(posts.id, id));
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
