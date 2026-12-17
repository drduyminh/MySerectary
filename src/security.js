import process from 'node:process';
import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';

const SECRET = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 24) throw new Error('SESSION_SECRET phải có ít nhất 24 ký tự');
  return s;
};

const b64u = (b) => Buffer.from(b).toString('base64url');

/* ----- cookie phiên: userId + hạn, ký HMAC ----- */
export function signSession(userId, ttlMs = 30 * 864e5) {
  const body = b64u(JSON.stringify({ u: userId, e: Date.now() + ttlMs }));
  const sig = crypto.createHmac('sha256', SECRET()).update(body).digest('base64url');
  return body + '.' + sig;
}

export function readSession(token) {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const want = crypto.createHmac('sha256', SECRET()).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const o = JSON.parse(Buffer.from(body, 'base64url').toString());
    return o.e > Date.now() ? o.u : null;
  } catch { return null; }
}

/* ----- mã hoá refresh token trong CSDL (AES-256-GCM) ----- */
const key = () => crypto.createHash('sha256').update('rt:' + (process.env.TOKEN_KEY || SECRET())).digest();

export function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map((x) => x.toString('base64url')).join('.');
}

export function decrypt(blob) {
  const [iv, tag, enc] = String(blob).split('.').map((x) => Buffer.from(x, 'base64url'));
  const d = crypto.createDecipheriv('aes-256-gcm', key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
}

export function parseCookies(h) {
  const out = {};
  for (const p of String(h || '').split(';')) {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  }
  return out;
}

export const rand = (n = 16) => crypto.randomBytes(n).toString('base64url');
