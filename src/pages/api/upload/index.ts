import type { APIRoute } from 'astro';
import { requireAuth } from '../../../lib/auth';
import { db } from '../../../db';
import { uploads } from '../../../db/schema';
import { writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
import { randomUUID } from 'crypto';

export const POST: APIRoute = async (context) => {
  let user;
  try {
    user = requireAuth(context.request);
  } catch {
    return new Response(JSON.stringify({ error: '未登录' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  const formData = await context.request.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return new Response(JSON.stringify({ error: '没有文件' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  if (!allowedTypes.includes(file.type)) {
    return new Response(JSON.stringify({ error: '不支持的文件类型' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const ext = extname(file.name) || '.' + file.type.split('/')[1];
  const filename = `${randomUUID()}${ext}`;
  const uploadDir = join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });
  const filepath = join(uploadDir, filename);

  const buffer = await file.arrayBuffer();
  await writeFile(filepath, Buffer.from(buffer));

  const record = {
    filename,
    originalName: file.name,
    path: `/uploads/${filename}`,
    mimeType: file.type,
    size: file.size,
    createdAt: new Date(),
  };

  const [inserted] = await db.insert(uploads).values(record).returning();
  return new Response(JSON.stringify({
    success: true,
    url: record.path,
    id: inserted.id,
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
