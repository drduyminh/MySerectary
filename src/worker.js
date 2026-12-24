import process from 'node:process';
/* MySerectary 2.0 — máy chủ trên Cloudflare Workers + D1.
   Tệp tĩnh (public/) do Workers Static Assets phục vụ; Worker chỉ xử lý /auth/*, /api/* và /healthz. */
import { init, upsertUser, getUser, listDocs, listCols, getDoc, setDoc, delDoc, bumpUsage, deleteUser } from './db.js';
import { signSession, readSession, encrypt, parseCookies, rand } from './security.js';
import { authUrl, exchangeCode, userInfo, primeToken, callGoogle, revokeToken, forgetToken, GErr } from './google.js';
import { callPubMed } from './pubmed.js';
import { standings } from './football.js';
import * as ai from './ai.js';

const list = (s) => String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const PATH_RE = /^[A-Za-z0-9_-]{1,40}(\/[^/\s]{1,200})?$/;
const okPath = (p) => typeof p === 'string' && PATH_RE.test(p);
const MAX_BODY = 14 * 1024 * 1024;
const MAX_DOC = 1900 * 1024; // D1: mỗi dòng tối đa ~2 MB

const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "frame-ancestors 'none'",
};

/* biến môi trường & secret của Worker → process.env (code dùng chung đọc process.env) */
function syncEnv(env) {
  for (const [k, v] of Object.entries(env)) if (typeof v === 'string' && process.env[k] !== v) process.env[k] = v;
}

class Res {
  constructor(secure) { this.h = new Headers(SEC); this.secure = secure; }
  cookie(name, val, maxAge) {
    this.h.append('Set-Cookie', `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${this.secure ? '; Secure' : ''}`);
    return this;
  }
  json(o, status = 200) { this.h.set('content-type', 'application/json; charset=utf-8'); return new Response(JSON.stringify(o), { status, headers: this.h }); }
  text(s, status = 200) { this.h.set('content-type', 'text/plain; charset=utf-8'); return new Response(s, { status, headers: this.h }); }
  redirect(loc) { this.h.set('location', loc); return new Response(null, { status: 302, headers: this.h }); }
}

const bad = (msg) => new GErr('bad_request', msg, 400);

async function body(req) {
  const n = +req.headers.get('content-length') || 0;
  if (n > MAX_BODY) throw new GErr('too_large', 'Dữ liệu gửi lên quá lớn', 413);
  try { return await req.json(); } catch { throw bad('JSON không hợp lệ'); }
}

const hits = new Map();
function rateOk(uid) {
  const now = Date.now(), lim = +process.env.RATE_PER_MIN || 300;
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.t > 120000) hits.delete(k);
  const w = hits.get(uid) || { t: now, n: 0 };
  if (now - w.t > 60000) { w.t = now; w.n = 0; }
  w.n++; hits.set(uid, w);
  return w.n <= lim;
}

async function route(req, env, url, R) {
  const db = env.DB;
  const p = url.pathname, m = req.method;
  const base = (process.env.PUBLIC_URL || url.origin).replace(/\/$/, '');

  if (p === '/healthz') return R.text('ok');

  /* ---------- đăng nhập Google ---------- */
  if (p === '/auth/google' && m === 'GET') {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return R.text('Máy chủ chưa cấu hình GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET.', 500);
    }
    const state = rand(18);
    return R.cookie('ost', state, 600).redirect(authUrl(base + '/auth/callback', state));
  }

  if (p === '/auth/callback' && m === 'GET') {
    try {
      const q = url.searchParams, code = q.get('code'), state = q.get('state'), error = q.get('error');
      if (error) return R.redirect('/?login=' + encodeURIComponent(error));
      const ck = parseCookies(req.headers.get('cookie'));
      if (!code || !state || state !== ck.ost) return R.text('Phiên đăng nhập không hợp lệ, hãy thử lại.', 400);
      const tok = await exchangeCode(code, base + '/auth/callback');
      const info = await userInfo(tok.access_token);
      const email = String(info.email || '').toLowerCase();
      if (!info.sub || !email || info.email_verified === false) return R.text('Email Google chưa xác minh.', 403);
      const allowed = list(process.env.ALLOWED_EMAILS), dom = list(process.env.ALLOWED_DOMAINS);
      // Chưa khai báo ALLOWED_EMAILS/ALLOWED_DOMAINS thì chặn hết, trừ khi đặt ALLOW_ANYONE=1 (repo công khai nên email không ghi trong mã)
      const open = process.env.ALLOW_ANYONE === '1' && !allowed.length && !dom.length;
      if (!open && !allowed.includes(email) && !dom.includes(email.split('@')[1])) {
        return R.cookie('ost', '', 0).redirect('/?login=denied');
      }
      await upsertUser(db, {
        id: info.sub, email, name: info.name, picture: info.picture,
        refresh_token: tok.refresh_token ? encrypt(tok.refresh_token) : null,
      });
      primeToken(info.sub, tok);
      return R.cookie('sid', signSession(info.sub), 30 * 86400).cookie('ost', '', 0).redirect('/');
    } catch (e) {
      console.error('auth callback', e.message);
      return R.text('Đăng nhập thất bại: ' + e.message, 500);
    }
  }

  if (p === '/auth/logout' && m === 'POST') return R.cookie('sid', '', 0).json({ ok: true });

  if (!p.startsWith('/api/')) return null;

  /* ---------- xác thực cho /api ---------- */
  if (m !== 'GET' && req.headers.get('x-app') !== '1') throw bad('Thiếu header');
  const uid = readSession(parseCookies(req.headers.get('cookie')).sid);
  const user = uid && (await getUser(db, uid));
  if (!user) return R.json({ error: { code: 'unauthenticated', message: 'Chưa đăng nhập' } }, 401);
  if (!rateOk(user.id)) return R.json({ error: { code: 'rate_limited', message: 'Quá nhiều yêu cầu, thử lại sau ít giây' } }, 429);

  if (p === '/api/me' && m === 'GET') {
    return R.json({
      id: user.id, name: user.name, email: user.email, avatarUrl: user.picture, tz: user.tz,
      owner: list(process.env.OWNER_EMAIL).includes(String(user.email).toLowerCase()),
      ai: !!process.env.GEMINI_API_KEY,
    });
  }

  /* ---------- kho dữ liệu riêng từng người (collection/doc) ---------- */
  if (p === '/api/db/list' && m === 'GET') {
    const prefix = url.searchParams.get('prefix') || '';
    if (!/^[A-Za-z0-9_-]{1,40}\/$/.test(prefix)) throw bad('prefix sai');
    return R.json({ docs: await listDocs(db, user.id, prefix.slice(0, -1)) });
  }
  if (p === '/api/db/all' && m === 'GET') {
    const cols = [...new Set((url.searchParams.get('cols') || '').split(','))];
    if (cols.length > 30 || !cols.every((c) => /^[A-Za-z0-9_-]{1,40}$/.test(c))) throw bad('cols sai');
    return R.json({ cols: await listCols(db, user.id, cols) });
  }
  if (p === '/api/db/doc') {
    const path = url.searchParams.get('path');
    if (!okPath(path)) throw bad('path sai');
    const [c, i] = path.split('/');
    if (m === 'GET') { const d = await getDoc(db, user.id, c, i); return R.json({ exists: d !== null, data: d }); }
    if (m === 'DELETE') { await delDoc(db, user.id, c, i); return R.json({ ok: true }); }
    if (m === 'PUT') {
      if (!path.includes('/')) throw bad('path sai');
      const b = await body(req), data = b && b.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw bad('data sai');
      if (JSON.stringify(data).length > MAX_DOC) throw new GErr('too_large', 'Mục dữ liệu quá lớn (tối đa khoảng 2 MB)', 413);
      await setDoc(db, user.id, c, i, data);
      return R.json({ ok: true });
    }
  }

  /* ---------- Google Calendar, Google Drive, PubMed ---------- */
  if (p === '/api/mcp' && m === 'POST') {
    const { server, tool, args } = (await body(req)) || {};
    const payload = server === 'PubMed' ? await callPubMed(tool, args) : await callGoogle(db, user, server, tool, args);
    return R.json({ payload });
  }

  /* ---------- bảng xếp hạng Premier League ---------- */
  if (p === '/api/pl' && m === 'GET') return R.json(await standings());

  /* ---------- AI (Gemini) ---------- */
  if (p === '/api/ai' && m === 'POST') {
    const b = await body(req);
    const cap = +process.env.AI_DAILY_LIMIT || 150;
    if (!(await bumpUsage(db, user.id, cap))) throw new GErr('rate_limited', `Đã dùng hết ${cap} lượt AI hôm nay`, 429);
    return R.json(await ai.messages(b || {}));
  }

  /* ---------- xoá tài khoản và toàn bộ dữ liệu của chính mình ---------- */
  if (p === '/api/account' && m === 'DELETE') {
    if (user.refresh_token) await revokeToken(user.refresh_token);
    forgetToken(user.id);
    await deleteUser(db, user.id);
    return R.cookie('sid', '', 0).json({ ok: true });
  }

  return R.json({ error: { code: 'not_found', message: 'Không có API này' } }, 404);
}

export default {
  async fetch(req, env) {
    syncEnv(env);
    const url = new URL(req.url);
    const R = new Res(url.protocol === 'https:');
    try {
      if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 24) {
        if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) {
          return R.text('Máy chủ chưa cấu hình SESSION_SECRET (chuỗi ngẫu nhiên, ít nhất 24 ký tự).', 500);
        }
      }
      await init(env.DB);
      const out = await route(req, env, url, R);
      if (out) return out;
      return env.ASSETS ? env.ASSETS.fetch(req) : R.text('Not found', 404);
    } catch (err) {
      const code = err && typeof err.code === 'string' ? err.code : 'server_error';
      const status = err instanceof GErr ? err.status : 500;
      if (status >= 500) console.error(req.method, url.pathname, err && err.message);
      return R.json({ error: { code, message: (err && err.message) || 'Lỗi máy chủ' } }, status);
    }
  },
};
