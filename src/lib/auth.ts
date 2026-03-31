import jwt from 'jsonwebtoken';
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'changyexundeng-secret-2026';
const JWT_EXPIRES = '7d';

export interface JWTPayload {
  userId: number;
  username: string;
  nickname: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function validateCredentials(
  username: string,
  password: string
): Promise<JWTPayload | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.username, username),
  });

  if (!user) return null;

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return null;

  return {
    userId: user.id,
    username: user.username,
    nickname: user.nickname,
  };
}

export function getUserFromRequest(request: Request): JWTPayload | null {
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/auth_token=([^;]+)/);
  if (!match) return null;
  return verifyToken(decodeURIComponent(match[1]));
}

export function requireAuth(request: Request): JWTPayload {
  const user = getUserFromRequest(request);
  if (!user) {
    throw new Response(null, { status: 401, statusText: 'Unauthorized' });
  }
  return user;
}
