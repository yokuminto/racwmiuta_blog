import type { APIRoute } from 'astro';
import { requireAuth } from '../../lib/auth';
import { db } from '../../db';
import { settings } from '../../db/schema';
import { eq } from 'drizzle-orm';

export const GET: APIRoute = async () => {
  const all = await db.select().from(settings);
  const obj: Record<string, string> = {};
  for (const s of all) obj[s.key] = s.value;
  return new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } });
};

export const PUT: APIRoute = async (context) => {
  try { requireAuth(context.request); } catch {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const body = await context.request.json();
  for (const [key, value] of Object.entries(body)) {
    await db.update(settings).set({ value: value as string }).where(eq(settings.key, key));
  }
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
