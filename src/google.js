import process from 'node:process';
import { Buffer } from 'node:buffer';
import { decrypt } from './security.js';
import { getUser } from './db.js';

const B = {
  auth: () => process.env.GOOGLE_AUTH_BASE || 'https://accounts.google.com',
  oauth: () => process.env.GOOGLE_OAUTH_BASE || 'https://oauth2.googleapis.com',
  info: () => process.env.GOOGLE_INFO_BASE || 'https://openidconnect.googleapis.com',
  api: () => process.env.GOOGLE_API_BASE || 'https://www.googleapis.com',
};

export class GErr extends Error {
  constructor(code, message, status) { super(message); this.code = code; this.status = status || 400; }
}

export function scopes() {
  const s = [
    'openid', 'email', 'profile',
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/drive.file',
  ];
  // drive.readonly cho phép tìm file bất kỳ trong Drive. Đặt DRIVE_SEARCH_ALL=0 để chỉ tìm file do app tạo.
  if (process.env.DRIVE_SEARCH_ALL !== '0') s.push('https://www.googleapis.com/auth/drive.readonly');
  return s;
}

export function authUrl(redirectUri, state) {
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes().join(' '),
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  });
  return `${B.auth()}/o/oauth2/v2/auth?${q}`;
}

async function form(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new GErr('not_granted', j.error_description || j.error || 'Google từ chối', 401);
  return j;
}

export function exchangeCode(code, redirectUri) {
  return form(`${B.oauth()}/token`, {
    code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri, grant_type: 'authorization_code',
  });
}

export async function userInfo(accessToken) {
  const r = await fetch(`${B.info()}/v1/userinfo`, { headers: { authorization: 'Bearer ' + accessToken } });
  if (!r.ok) throw new GErr('not_granted', 'Không đọc được hồ sơ Google', 401);
  return r.json();
}

/* ----- access token theo từng người dùng (làm mới bằng refresh token) ----- */
const cache = new Map();

export function primeToken(userId, tok) {
  cache.set(userId, { token: tok.access_token, exp: Date.now() + (tok.expires_in || 3600) * 1000 - 60000 });
}

export async function accessToken(db, userId) {
  const c = cache.get(userId);
  if (c && c.exp > Date.now()) return c.token;
  const u = await getUser(db, userId);
  if (!u || !u.refresh_token) throw new GErr('not_granted', 'Cần đăng nhập lại Google', 401);
  let rt;
  try { rt = decrypt(u.refresh_token); } catch { throw new GErr('not_granted', 'Cần đăng nhập lại Google', 401); }
  const t = await form(`${B.oauth()}/token`, {
    client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET,
    refresh_token: rt, grant_type: 'refresh_token',
  });
  primeToken(userId, t);
  return t.access_token;
}

async function api(db, userId, method, path, { query, json, raw, headers } = {}) {
  const tok = await accessToken(db, userId);
  const url = new URL(B.api() + path);
  for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  const r = await fetch(url, {
    method,
    headers: { authorization: 'Bearer ' + tok, ...(json ? { 'content-type': 'application/json' } : {}), ...(headers || {}) },
    body: json ? JSON.stringify(json) : raw,
  });
  if (r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (j.error && (j.error.message || j.error)) || 'Lỗi Google';
    const code = r.status === 401 || r.status === 403 ? 'not_granted' : r.status === 404 ? 'not_found' : r.status === 429 ? 'rate_limited' : 'google_error';
    throw new GErr(code, String(msg), r.status);
  }
  return j;
}

/* "2026-12-10T00:00:00" (giờ địa phương) -> RFC3339 có offset */
export function withOffset(s, tz) {
  if (/[zZ]$|[+-]\d\d:?\d\d$/.test(s)) return s;
  const t = Date.parse(s + 'Z');
  if (Number.isNaN(t)) return s;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(t)).map((x) => [x.type, x.value])
  );
  const local = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);
  const mins = Math.round((local - t) / 60000);
  const sign = mins < 0 ? '-' : '+', a = Math.abs(mins);
  return `${s}${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
}

/* ===== Google Calendar ===== */
const cal = {
  async list_calendars(db, uid) {
    const j = await api(db, uid, 'GET', '/calendar/v3/users/me/calendarList', { query: { maxResults: 250 } });
    return { calendars: (j.items || []).map((c) => ({ id: c.id, summary: c.summary, primary: !!c.primary, accessRole: c.accessRole })) };
  },
  async list_events(db, uid, a, tz) {
    const j = await api(db, uid, 'GET', `/calendar/v3/calendars/${encodeURIComponent(a.calendarId || 'primary')}/events`, {
      query: {
        timeMin: a.startTime ? withOffset(a.startTime, tz) : undefined,
        timeMax: a.endTime ? withOffset(a.endTime, tz) : undefined,
        singleEvents: 'true', orderBy: a.orderBy || 'startTime',
        maxResults: Math.min(+a.pageSize || 50, 250), pageToken: a.pageToken, timeZone: tz,
      },
    });
    return { events: j.items || [], nextPageToken: j.nextPageToken };
  },
  async create_event(db, uid, a, tz) {
    const day = (s) => String(s).slice(0, 10);
    const body = { summary: a.summary, description: a.description, location: a.location };
    if (a.allDay) { body.start = { date: day(a.startTime) }; body.end = { date: day(a.endTime) }; }
    else {
      body.start = { dateTime: withOffset(a.startTime, tz), timeZone: tz };
      body.end = { dateTime: withOffset(a.endTime, tz), timeZone: tz };
    }
    return api(db, uid, 'POST', `/calendar/v3/calendars/${encodeURIComponent(a.calendarId || 'primary')}/events`, { json: body });
  },
  async delete_event(db, uid, a) {
    await api(db, uid, 'DELETE', `/calendar/v3/calendars/${encodeURIComponent(a.calendarId || 'primary')}/events/${encodeURIComponent(a.eventId)}`);
    return { deleted: true };
  },
};

/* ===== Google Drive ===== */
const FIELDS = 'id,name,mimeType,modifiedTime,webViewLink,parents';

function toDriveQuery(q) {
  return String(q || '')
    .replace(/(^|[\s(])title(\s+(?:=|!=|contains)\s)/g, '$1name$2')
    .replace(/owner\s*=\s*'me'/g, "'me' in owners");
}

const drive = {
  async create_file(db, uid, a) {
    const name = a.title || a.name;
    if (!name) throw new GErr('bad_request', 'Thiếu tên file');
    const meta = { name };
    if (a.parentId) meta.parents = [a.parentId];
    const isFolder = a.mimeType === 'application/vnd.google-apps.folder';
    if (isFolder) meta.mimeType = a.mimeType;
    const hasContent = a.base64Content != null || a.textContent != null || a.content != null;
    if (!hasContent) {
      return api(db, uid, 'POST', '/drive/v3/files', { query: { fields: FIELDS }, json: meta });
    }
    const data = a.textContent != null ? Buffer.from(String(a.textContent), 'utf8') : Buffer.from(String(a.base64Content ?? a.content), 'base64');
    const ct = a.contentMimeType || 'application/octet-stream';
    const b = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2);
    const body = Buffer.concat([
      Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${ct}\r\n\r\n`),
      data,
      Buffer.from(`\r\n--${b}--`),
    ]);
    return api(db, uid, 'POST', '/upload/drive/v3/files', {
      query: { uploadType: 'multipart', fields: FIELDS },
      raw: body,
      headers: { 'content-type': `multipart/related; boundary=${b}` },
    });
  },
  async search_files(db, uid, a) {
    const j = await api(db, uid, 'GET', '/drive/v3/files', {
      query: {
        q: toDriveQuery(a.query), pageSize: Math.min(+a.pageSize || 20, 50), pageToken: a.pageToken,
        orderBy: a.orderBy === 'modifiedTime' ? 'modifiedTime desc' : undefined,
        fields: `nextPageToken,files(${FIELDS})`, spaces: 'drive',
      },
    });
    return { files: j.files || [], nextPageToken: j.nextPageToken };
  },
};

const TOOLS = { 'Google Calendar': cal, 'Google Drive': drive };

export async function callGoogle(db, user, server, tool, args) {
  const fn = TOOLS[server] && TOOLS[server][tool];
  if (!fn) throw new GErr('bad_request', `Không hỗ trợ ${server}/${tool}`);
  return fn(db, user.id, args || {}, user.tz || 'Asia/Ho_Chi_Minh');
}

export async function revokeToken(encrypted) {
  try {
    const rt = decrypt(encrypted);
    await fetch(`${B.oauth()}/revoke`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token: rt }),
    });
  } catch { /* thu hồi là cố gắng tối đa; dữ liệu vẫn bị xoá */ }
}

export function forgetToken(userId) { cache.delete(userId); }
