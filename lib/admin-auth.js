import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from './http.js';

const COOKIE = 'arena_admin';
const SESSION_MS = 8 * 60 * 60 * 1000;

function secret() {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is missing');
  return process.env.SESSION_SECRET;
}

function sign(payload) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function setAdminCookie(res) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_MS, nonce: randomBytes(16).toString('hex') })).toString('base64url');
  res.setHeader('Set-Cookie', `${COOKIE}=${payload}.${sign(payload)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_MS / 1000}`);
}

export function clearAdminCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
}

export function isAdmin(req) {
  try {
    const token = cookies(req)[COOKIE];
    if (!token) return false;
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return false;
    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number(session.exp) > Date.now();
  } catch { return false; }
}

export function passwordMatches(value) {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || typeof value !== 'string') return false;
  const expected = createHash('sha256').update(configured).digest();
  const received = createHash('sha256').update(value).digest();
  return timingSafeEqual(expected, received);
}

