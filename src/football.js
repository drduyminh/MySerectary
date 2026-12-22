import process from 'node:process';
import { GErr } from './google.js';

/* Bảng xếp hạng Premier League. Nguồn chính: trang công khai của FotMob (robots.txt cấm /api/ nên chỉ đọc trang).
   FotMob lỗi hoặc đổi cấu trúc thì lấy ESPN (không có 5 trận gần nhất).
   Chỉ JSON.parse hai đoạn cần dùng, không parse cả trang ~1,3 MB, vì Workers gói free giới hạn CPU. */
const FOTMOB = () => (process.env.FOTMOB_BASE || 'https://www.fotmob.com') + '/leagues/47/table/premier-league';
const ESPN = () => (process.env.ESPN_BASE || 'https://site.api.espn.com') + '/apis/v2/sports/soccer/eng.1/standings';
const TTL = 60 * 1000;
let cache = null;

const AB = {
  Arsenal: 'ARS', 'Aston Villa': 'AVL', 'AFC Bournemouth': 'BOU', Brentford: 'BRE', 'Brighton & Hove Albion': 'BHA', Chelsea: 'CHE',
  'Coventry City': 'COV', 'Crystal Palace': 'CRY', Everton: 'EVE', Fulham: 'FUL', 'Hull City': 'HUL', 'Ipswich Town': 'IPS',
  'Leeds United': 'LEE', Liverpool: 'LIV', 'Manchester City': 'MCI', 'Manchester United': 'MUN', 'Newcastle United': 'NEW',
  'Nottingham Forest': 'NFO', Sunderland: 'SUN', 'Tottenham Hotspur': 'TOT',
};
const zoneOf = (s) => (/champions league/i.test(s) ? 'cl' : /europa/i.test(s) ? 'el' : /conference/i.test(s) ? 'co' : /relegation/i.test(s) ? 'rl' : '');

/* đọc giá trị JSON (mảng hoặc đối tượng) nằm ngay sau `key`, tính từ vị trí `from` */
export function jsonAfter(s, key, from = 0) {
  const k = s.indexOf(key, from);
  if (k < 0) throw new Error('thiếu ' + key);
  const a = k + key.length;
  let depth = 0, str = false;
  for (let i = a; i < s.length; i++) {
    const c = s[i];
    if (str) { if (c === '\\') i++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === '[' || c === '{') depth++;
    else if ((c === ']' || c === '}') && --depth === 0) return JSON.parse(s.slice(a, i + 1));
  }
  throw new Error('JSON dở dang sau ' + key);
}

/* số liệu phải khớp với nhau, sai thì coi như nguồn hỏng: không bao giờ trả bảng sai */
export function check(rows) {
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  const ok = rows.length === 20 && new Set(rows.map((r) => r.k)).size === 20
    && rows.every((r) => ['w', 'd', 'l', 'gf', 'ga', 'pt'].every((k) => Number.isInteger(r[k])))
    && sum('w') === sum('l') && sum('gf') === sum('ga');
  if (!ok) throw new Error('số liệu không khớp');
  return rows;
}

export function parseFotmob(html) {
  const at = html.indexOf('"table":[{"data"');
  if (at < 0) throw new Error('trang đổi cấu trúc');
  const legend = jsonAfter(html, '"legend":', at);
  const all = jsonAfter(html, '"all":', at);
  let form = {};
  try { form = jsonAfter(html, '"teamForm":', at); } catch { /* không có thì bỏ cột này */ }
  return check(all.map((t, i) => {
    const [gf, ga] = String(t.scoresStr).split('-').map(Number);
    const lg = legend.find((x) => x.indices.includes(i));
    return {
      k: AB[t.name] || String(t.name), n: String(t.name), w: t.wins, d: t.draws, l: t.losses, gf, ga, pt: t.pts,
      z: lg ? zoneOf(lg.title) : '',
      f: (form[t.id] || []).map((m) => m.resultString).filter((x) => /^[WDL]$/.test(x)).slice(-5).join(''),
    };
  }));
}

export function parseEspn(j) {
  const rows = j.children[0].standings.entries.map((e) => {
    const s = Object.fromEntries(e.stats.map((x) => [x.name, x.value]));
    const n = e.team.displayName;
    return { rank: s.rank, r: { k: AB[n] || n, n, w: s.wins, d: s.ties, l: s.losses, gf: s.pointsFor, ga: s.pointsAgainst, pt: s.points, z: zoneOf((e.note && e.note.description) || ''), f: '' } };
  });
  return check(rows.sort((a, b) => a.rank - b.rank).map((x) => x.r));
}

async function get(url) {
  const r = await fetch(url, { headers: { 'accept-language': 'en' }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r;
}

export async function standings() {
  if (cache && Date.now() - cache.at < TTL) return cache;
  let src = 'FotMob', rows;
  try {
    rows = parseFotmob(await (await get(FOTMOB())).text());
  } catch (e) {
    console.error('fotmob', e.message);
    src = 'ESPN';
    try { rows = parseEspn(await (await get(ESPN())).json()); } catch (e2) {
      console.error('espn', e2.message);
      throw new GErr('football_error', 'Chưa lấy được bảng xếp hạng, hãy thử lại sau', 502);
    }
  }
  cache = { at: Date.now(), src, rows };
  return cache;
}
