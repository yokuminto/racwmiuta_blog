import type { APIRoute } from 'astro';
import { sqlite } from '../../../../db';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!id) return new Response(JSON.stringify({ view_count: 0 }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const row = sqlite.prepare('SELECT view_count FROM posts WHERE id = ?').get(id) as { view_count: number } | undefined;
  return new Response(JSON.stringify({ view_count: row?.view_count ?? 0 }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};

export const POST: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (!id) return new Response(JSON.stringify({ error: 'Invalid id' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  sqlite.prepare('UPDATE posts SET view_count = view_count + 1 WHERE id = ?').run(id);
  const row = sqlite.prepare('SELECT view_count FROM posts WHERE id = ?').get(id) as { view_count: number } | undefined;

  return new Response(JSON.stringify({ view_count: row?.view_count ?? 0 }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
