import { cookies } from 'next/headers';
import crypto from 'crypto';
import { readData, type User } from './data';

const SESSION_COOKIE = 'sidara_session';
const SESSION_SECRET = 'sidara-admin-secret-2026';

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function generateToken(userId: string): string {
  const payload = `${userId}:${Date.now()}:${SESSION_SECRET}`;
  return Buffer.from(payload).toString('base64');
}

export function parseToken(token: string): { userId: string } | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId] = decoded.split(':');
    if (!userId) return null;
    return { userId };
  } catch {
    return null;
  }
}

export async function createSession(userId: string): Promise<string> {
  const token = generateToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return token;
}

export async function verifySession(): Promise<{ user: User } | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const parsed = parseToken(token);
    if (!parsed) return null;

    const users = await readData<User[]>('users.json');
    const user = users.find((u) => u.id === parsed.userId);
    if (!user) return null;

    return { user };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function authenticateUser(
  username: string,
  password: string
): Promise<User | null> {
  const users = await readData<User[]>('users.json');
  const user = users.find((u) => u.username === username);
  if (!user) return null;

  if (!verifyPassword(password, user.password)) return null;
  return user;
}
