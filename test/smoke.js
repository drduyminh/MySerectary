import assert from 'node:assert/strict';
import { startMock } from './mock.js';
import { startWorker } from './worker.js';

const mock = await startMock();
const W = await startWorker(mock.base, { PUBLIC_URL: 'http://app.test', AI_DAILY_LIMIT: '4' });
const base = W.base;

let ok = 0;
const t = async (name, fn) => { try { await fn(); ok++; console.log('  ✓', name); } catch (e) { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };

class Client {
  constructor(b) { this.jar = {}; this.base = b || base; }
  async f(method, url, body, headers = {}) {
    const r = await fetch(this.base + url, {
      method, redirect: 'manual',
      headers: { cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '), ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    for (const c of r.headers.getSetCookie()) {
      const [kv] = c.split(';'); const i = kv.indexOf('=');
      const k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1));
      if (/Max-Age=0/.test(c)) delete this.jar[k]; else this.jar[k] = v;
    }
    return r;
  }
  api(method, url, body) { return this.f(method, url, body, { 'x-app': '1' }); }
  async login() {
    const r = await this.f('GET', '/auth/google');
    assert.equal(r.status, 302);
    const loc = new URL(r.headers.get('location'));
    const state = loc.searchParams.get('state');
    const cb = await this.f('GET', `/auth/callback?code=abc&state=${state}`);
    return { authLoc: loc, cb };
  }
}

console.log('Kiểm thử máy chủ');
const A = new Client(), B = new Client();

await t('chưa đăng nhập → 401', async () => {
  const r = await A.api('GET', '/api/me'); assert.equal(r.status, 401);
});

await t('đăng nhập Google: URL xin đúng scope, callback đặt cookie', async () => {
  const { authLoc, cb } = await A.login();
  const sc = authLoc.searchParams.get('scope');
  assert.match(sc, /calendar/); assert.match(sc, /drive\.file/); assert.match(sc, /drive\.readonly/);
  assert.equal(authLoc.searchParams.get('access_type'), 'offline');
  assert.equal(authLoc.searchParams.get('redirect_uri'), 'http://app.test/auth/callback');
  assert.equal(cb.status, 302); assert.ok(A.jar.sid);
  const me = await (await A.api('GET', '/api/me')).json();
  assert.equal(me.email, 'bs.a@example.com'); assert.equal(me.ai, true);
});

await t('callback sai state bị từ chối', async () => {
  const c = new Client(); await c.f('GET', '/auth/google');
  const r = await c.f('GET', '/auth/callback?code=abc&state=sai'); assert.equal(r.status, 400);
});

await t('refresh token được mã hoá trong CSDL', async () => {
  const r = await W.query('SELECT refresh_token FROM users WHERE id=?', 'u1');
  assert.ok(r[0].refresh_token); assert.ok(!r[0].refresh_token.includes('RT-u1'));
});

await t('CSRF: POST thiếu header x-app bị chặn', async () => {
  const r = await A.f('PUT', '/api/db/doc?path=tasks/x', { data: { a: 1 } }); assert.equal(r.status, 400);
});

await t('db: ghi, đọc, liệt kê, xoá', async () => {
  let r = await A.api('PUT', '/api/db/doc?path=' + encodeURIComponent('tasks/t1'), { data: { title: 'Việc 1', pri: 2 } }); assert.equal(r.status, 200);
  await A.api('PUT', '/api/db/doc?path=' + encodeURIComponent('tasks/gc_a@b+c~d'), { data: { title: 'id lạ' } });
  await A.api('PUT', '/api/db/doc?path=' + encodeURIComponent('meta/pm'), { data: { sel: ['x'] } });
  r = await (await A.api('GET', '/api/db/list?prefix=' + encodeURIComponent('tasks/'))).json();
  assert.deepEqual(r.docs.map((d) => d.id).sort(), ['gc_a@b+c~d', 't1']);
  assert.equal(r.docs.find((d) => d.id === 't1').data.title, 'Việc 1');
  r = await (await A.api('GET', '/api/db/doc?path=meta/pm')).json(); assert.deepEqual(r, { exists: true, data: { sel: ['x'] } });
  r = await (await A.api('GET', '/api/db/doc?path=meta/none')).json(); assert.equal(r.exists, false);
  r = await (await A.api('GET', '/api/db/all?cols=tasks,meta,notes')).json();
  assert.deepEqual(Object.keys(r.cols), ['tasks', 'meta', 'notes']);
  assert.deepEqual(r.cols.tasks.map((d) => d.id).sort(), ['gc_a@b+c~d', 't1']);
  assert.equal(r.cols.tasks.find((d) => d.id === 't1').data.title, 'Việc 1');
  assert.ok(r.cols.meta.some((d) => d.id === 'pm')); assert.deepEqual(r.cols.notes, []);
  assert.equal((await A.api('GET', '/api/db/all?cols=tasks,../x')).status, 400);
  await A.api('DELETE', '/api/db/doc?path=tasks/t1');
  r = await (await A.api('GET', '/api/db/list?prefix=' + encodeURIComponent('tasks/'))).json(); assert.equal(r.docs.length, 1);
});

await t('db: ghi đè toàn bộ (set), không trộn', async () => {
  await A.api('PUT', '/api/db/doc?path=notes/n1', { data: { text: 'a', pin: true } });
  await A.api('PUT', '/api/db/doc?path=notes/n1', { data: { text: 'b' } });
  const r = await (await A.api('GET', '/api/db/doc?path=notes/n1')).json(); assert.deepEqual(r.data, { text: 'b' });
});

await t('db: path sai bị từ chối', async () => {
  for (const p of ['../x', 'a/b/c', 'tasks/a b', '']) {
    const r = await A.api('PUT', '/api/db/doc?path=' + encodeURIComponent(p), { data: {} }); assert.equal(r.status, 400, p);
  }
});

await t('người dùng thứ hai không thấy dữ liệu của người thứ nhất', async () => {
  mock.setUser({ sub: 'u2', email: 'bs.b@example.com', name: 'BS B' });
  await B.login();
  const r = await (await B.api('GET', '/api/db/list?prefix=tasks/')).json(); assert.equal(r.docs.length, 0);
  assert.deepEqual((await (await B.api('GET', '/api/db/all?cols=tasks')).json()).cols.tasks, []);
  const d = await (await B.api('GET', '/api/db/doc?path=meta/pm')).json(); assert.equal(d.exists, false);
  await B.api('PUT', '/api/db/doc?path=tasks/t1', { data: { title: 'của B' } });
  const a = await (await A.api('GET', '/api/db/doc?path=tasks/t1')).json(); assert.equal(a.exists, false);
});

await t('Calendar: list_calendars, list_events (offset giờ VN), create_event cả ngày, delete', async () => {
  mock.setUser({ sub: 'u1', email: 'bs.a@example.com', name: 'BS A' });
  const m = async (server, tool, args) => (await (await A.api('POST', '/api/mcp', { server, tool, args })).json());
  let j = await m('Google Calendar', 'list_calendars', {});
  assert.equal(j.payload.calendars.length, 2); assert.equal(j.payload.calendars.find((c) => c.primary).id, 'bs.a@example.com');
  j = await m('Google Calendar', 'create_event', { summary: 'Trực ĐK', startTime: '2026-12-10T00:00:00', endTime: '2026-12-11T00:00:00', allDay: true });
  assert.equal(j.payload.id, 'ev1');
  const post = mock.calls.filter((c) => c.method === 'POST' && c.path.includes('/events')).pop();
  assert.deepEqual(JSON.parse(post.body).start, { date: '2026-12-10' }); assert.deepEqual(JSON.parse(post.body).end, { date: '2026-12-11' });
  assert.match(post.auth, /^Bearer AT-u1/);
  j = await m('Google Calendar', 'list_events', { startTime: '2026-12-01T00:00:00', endTime: '2026-12-31T00:00:00', orderBy: 'startTime', pageSize: 100 });
  assert.equal(j.payload.events.length, 1);
  const get = mock.calls.filter((c) => c.method === 'GET' && c.path.includes('/events')).pop();
  assert.equal(get.q.timeMin, '2026-12-01T00:00:00+07:00'); assert.equal(get.q.singleEvents, 'true');
  j = await m('Google Calendar', 'delete_event', { eventId: 'ev1' }); assert.equal(j.payload.deleted, true);
  const bad = await A.api('POST', '/api/mcp', { server: 'Google Calendar', tool: 'delete_event', args: { eventId: 'khong-co' } });
  assert.equal(bad.status, 404); // 404 từ Google → not_found
  const e = await bad.json(); assert.equal(e.error.code, 'not_found');
});

await t('Drive: tạo thư mục, tải file base64, tìm kiếm (dịch truy vấn)', async () => {
  const m = async (tool, args) => (await (await A.api('POST', '/api/mcp', { server: 'Google Drive', tool, args })).json());
  let j = await m('create_file', { title: 'Trợ lý cá nhân', mimeType: 'application/vnd.google-apps.folder' });
  assert.equal(j.payload.id, 'f1');
  const folderCall = mock.calls.filter((c) => c.path === '/drive/v3/files' && c.method === 'POST').pop();
  assert.equal(JSON.parse(folderCall.body).mimeType, 'application/vnd.google-apps.folder');
  const b64 = Buffer.from('PDFDATA\x00\x01\x02', 'latin1').toString('base64');
  j = await m('create_file', { title: 'a.pdf', base64Content: b64, contentMimeType: 'application/pdf', parentId: 'f1', disableConversionToGoogleType: true });
  assert.equal(j.payload.id, 'f2');
  const up = mock.calls.filter((c) => c.path === '/upload/drive/v3/files').pop();
  assert.match(up.ct, /^multipart\/related; boundary=/);
  const text = up.body.toString('latin1');
  assert.match(text, /"parents":\["f1"\]/); assert.match(text, /Content-Type: application\/pdf/); assert.ok(text.includes('PDFDATA\x00\x01\x02'));
  await m('search_files', { query: "title = 'Trợ lý cá nhân' and mimeType = 'application/vnd.google-apps.folder' and owner = 'me' and trashed = false", pageSize: 5 });
  const s = mock.calls.filter((c) => c.path === '/drive/v3/files' && c.method === 'GET').pop();
  assert.equal(s.q.q, "name = 'Trợ lý cá nhân' and mimeType = 'application/vnd.google-apps.folder' and 'me' in owners and trashed = false");
});

await t('access token hết hạn được làm mới bằng refresh token (đã giải mã)', async () => {
  const C = new Client();
  mock.setUser({ sub: 'u3', email: 'c@example.com', name: 'C' });
  mock.setExpires(30); // token cấp ra đã coi như hết hạn
  await C.login();
  const before = mock.calls.filter((c) => c.path === '/token').length;
  const r = await C.api('POST', '/api/mcp', { server: 'Google Calendar', tool: 'list_calendars', args: {} });
  assert.equal(r.status, 200);
  assert.equal(mock.calls.filter((c) => c.path === '/token').length, before + 1);
  mock.setExpires(3600);
  // refresh token sai (bị thu hồi) → not_granted để app hiện "cần đăng nhập lại"
  mock.setUser({ sub: 'khac', email: 'c@example.com', name: 'C' });
  mock.setExpires(30);
  const r2 = await C.api('POST', '/api/mcp', { server: 'Google Calendar', tool: 'list_calendars', args: {} });
  assert.equal(r2.status, 401); assert.equal((await r2.json()).error.code, 'not_granted');
  mock.setUser({ sub: 'u3', email: 'c@example.com', name: 'C' }); mock.setExpires(3600);
});

await t('PubMed: search_articles + get_article_metadata đúng định dạng app dùng', async () => {
  const m = async (tool, args) => (await (await A.api('POST', '/api/mcp', { server: 'PubMed', tool, args })).json());
  let j = await m('search_articles', { query: 'hernia', sort: 'pub_date', datetype: 'edat', date_from: '2026/10/01', date_to: '2026/12/10', max_results: 5 });
  assert.deepEqual(j.payload.pmids, ['111', '222']);
  const es = mock.calls.filter((c) => c.path === '/eutils/esearch.fcgi').pop();
  assert.equal(es.q.mindate, '2026/10/01'); assert.equal(es.q.datetype, 'edat'); assert.equal(es.q.sort, 'pub_date');
  j = await m('get_article_metadata', { pmids: ['111', '222'] });
  const [a, b] = j.payload.articles;
  assert.equal(a.identifiers.pmid, '111'); assert.equal(a.identifiers.doi, '10.1/abc');
  assert.equal(a.title, 'TAPP versus TEP & outcomes');
  assert.deepEqual(a.authors[0], { last_name: 'Nguyen', initials: 'M' });
  assert.equal(a.journal.iso_abbreviation, 'Surg Endosc');
  assert.deepEqual(a.publication_date, { year: '2026', month: 'Dec', day: '03' });
  assert.equal(a.abstract, 'BACKGROUND: Hernia repair.\nRESULTS: No difference.');
  assert.equal(b.identifiers.pmid, '222'); assert.equal(b.abstract, '');
});

await t('AI: một lượt, ảnh, chọn model, giới hạn mỗi ngày', async () => {
  const Cl = new Client(); mock.setUser({ sub: 'u9', email: 'z@example.com', name: 'Z' }); await Cl.login();
  const ai = async (b) => (await Cl.api('POST', '/api/ai', b));
  let r = await (await ai({ messages: [{ role: 'user', content: 'xin chào' }] })).json();
  assert.equal(r.text, 'model=gemini-3.5-flash-lite;images=0;n=1');
  r = await (await ai({ messages: [{ role: 'user', content: 'đọc ảnh' }], images: [{ media_type: 'image/jpeg', data: 'AAAA' }], tier: 'complex' })).json();
  assert.equal(r.text, 'model=gemini-3.5-flash-lite;images=1;n=1');
  r = await (await ai({ messages: [{ role: 'user', content: 'thêm việc' }], tools: [{ name: 'add_task', description: 'd', input_schema: { type: 'object', additionalProperties: false, properties: { title: { type: 'string' } } } }] })).json();
  assert.equal(r.stop_reason, 'tool_use'); assert.equal(r.content[1].name, 'add_task'); assert.equal(r.content[1].sig, 'sig1');
  const r2 = await (await ai({ messages: [{ role: 'user', content: 'thêm việc' }, { role: 'assistant', content: r.content }, { role: 'user', content: [{ type: 'tool_result', tool_use_id: r.content[1].id, content: '{"ok":true}' }] }], tools: [{ name: 'add_task', description: 'd', input_schema: { type: 'object' } }] })).json();
  assert.match(r2.text, /fr=\{"id":"g1","name":"add_task","response":\{"ok":true\}\};sig="sig1"/);
  await ai({ messages: [{ role: 'user', content: '4' }] });
  const over = await ai({ messages: [{ role: 'user', content: '5' }] });
  assert.equal(over.status, 429); assert.equal((await over.json()).error.code, 'rate_limited');
});

await t('xoá tài khoản: xoá hết dữ liệu và thu hồi token', async () => {
  const E = new Client(); mock.setUser({ sub: 'u5', email: 'e@example.com', name: 'E' }); await E.login();
  await E.api('PUT', '/api/db/doc?path=tasks/x', { data: { a: 1 } });
  const before = mock.calls.filter((c) => c.path === '/revoke').length;
  const r = await E.api('DELETE', '/api/account'); assert.equal(r.status, 200);
  assert.equal(mock.calls.filter((c) => c.path === '/revoke').length, before + 1);
  assert.equal((await E.api('GET', '/api/me')).status, 401);
  assert.equal((await W.query('SELECT count(*) AS n FROM docs WHERE user_id=?', 'u5'))[0].n, 0);
  assert.equal((await W.query('SELECT count(*) AS n FROM users WHERE id=?', 'u5'))[0].n, 0);
});

await t('đăng xuất xoá cookie phiên', async () => {
  const r = await A.api('POST', '/auth/logout'); assert.equal(r.status, 200);
  assert.equal((await A.api('GET', '/api/me')).status, 401);
});

await t('tệp tĩnh: index.html và runtime.js được phục vụ', async () => {
  const r = await fetch(base + '/'); assert.equal(r.status, 200);
  assert.match(await r.text(), /runtime\.js/);
  assert.equal((await fetch(base + '/runtime.js')).status, 200);
});

await t('tệp tĩnh MySerectary: sport.js, office.js, office3d.js nạp sau app.js, ảnh staff/ được phục vụ', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /<script src="runtime\.js" data-after="sport\.js bantin\.js office\.js office3d\.js"><\/script>/);
  assert.doesNotMatch(html, /<script src="(app|sport|bantin|office|office3d)\.js">/);
  for (const f of ['sport.js', 'bantin.js', 'office.js', 'office.css', 'office3d.js', 'office3d.css', 'office3d-world.js', 'three-0.160.0.min.js']) {
    assert.equal((await fetch(base + '/' + f)).status, 200, f);
  }
  const img = await fetch(base + '/staff/nckh.webp'); assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/webp');
});

await t('PubMed: thẻ lồng trong tiêu đề/tóm tắt, ngày MedlineDate, bỏ DOI của tài liệu tham khảo', async () => {
  mock.setPubmedXml(`<?xml version="1.0"?><PubmedArticleSet><PubmedArticle><MedlineCitation><PMID Version="1">333</PMID><Article PubModel="Print"><Journal><Title>Ann Surg</Title><ISOAbbreviation>Ann Surg</ISOAbbreviation><JournalIssue><PubDate><MedlineDate>2025 Nov-Dec</MedlineDate></PubDate></JournalIssue></Journal><ArticleTitle>Use of <i>H. pylori</i>&#160;eradication &#x2264; 14 days</ArticleTitle><Abstract><AbstractText>Plain <sup>2</sup> text.</AbstractText></Abstract><AuthorList><Author><CollectiveName>Group</CollectiveName></Author><Author><LastName>Lê</LastName><Initials>B</Initials></Author></AuthorList><ArticleDate DateType="Electronic"><Year>2025</Year><Month>10</Month><Day>01</Day></ArticleDate></Article><CommentsCorrectionsList><CommentsCorrections><PMID Version="1">999</PMID></CommentsCorrections></CommentsCorrectionsList></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="pubmed">333</ArticleId></ArticleIdList><ReferenceList><Reference><ArticleIdList><ArticleId IdType="doi">10.9/ref</ArticleId></ArticleIdList></Reference></ReferenceList></PubmedData></PubmedArticle></PubmedArticleSet>`);
  mock.setUser({ sub: 'u1', email: 'bs.a@example.com', name: 'BS A' });
  const P = new Client(); await P.login();
  const j = await (await P.api('POST', '/api/mcp', { server: 'PubMed', tool: 'get_article_metadata', args: { pmids: ['333'] } })).json();
  const a = j.payload.articles[0];
  assert.equal(a.identifiers.pmid, '333'); assert.equal(a.doi, '');
  assert.equal(a.title, 'Use of H. pylori eradication \u2264 14 days');
  assert.equal(a.abstract, 'Plain 2 text.');
  assert.deepEqual(a.authors, [{ last_name: 'Lê', initials: 'B' }]);
  assert.equal(a.publication_date.year, '2025');
  assert.deepEqual(a.electronic_publication_date, { year: '2025', month: '10', day: '01' });
  mock.setPubmedXml(null);
});

await t('PWA: manifest, service worker và biểu tượng được phục vụ', async () => {
  const m = await fetch(base + '/manifest.webmanifest'); assert.equal(m.status, 200);
  const mj = JSON.parse(await m.text()); assert.equal(mj.display, 'standalone'); assert.ok(mj.icons.length >= 2);
  for (const i of mj.icons) assert.equal((await fetch(base + '/' + i.src.replace(/^\//, ''))).status, 200, i.src);
  const sw = await fetch(base + '/sw.js'); assert.equal(sw.status, 200); assert.match(await sw.text(), /\/api\//);
  assert.equal((await fetch(base + '/apple-touch-icon.png')).status, 200);
  const h = await fetch(base + '/'); assert.equal(h.headers.get('x-content-type-options'), 'nosniff');
});

await t('bảng xếp hạng: đọc trang FotMob, cần đăng nhập, có nhớ tạm', async () => {
  assert.equal((await fetch(base + '/api/pl')).status, 401);
  const G = new Client(); mock.setUser({ sub: 'u9', email: 'g@example.com', name: 'G' }); await G.login();
  const j = await (await G.api('GET', '/api/pl')).json();
  assert.equal(j.src, 'FotMob'); assert.equal(j.rows.length, 20);
  assert.deepEqual(j.rows[0], { k: 'ARS', n: 'Arsenal', w: 19, d: 0, l: 0, gf: 19, ga: 0, pt: 57, z: 'cl', f: 'WDLWW' });
  assert.equal(j.rows[19].z, 'rl'); assert.equal(j.rows[5].n, 'Team [5]');
  await G.api('GET', '/api/pl');
  assert.equal(mock.calls.filter((c) => c.path === '/leagues/47/table/premier-league').length, 1);
});

await W.close();

/* Phiên bản thứ hai: danh sách email được phép + giới hạn tốc độ thấp */
const W2 = await startWorker(mock.base, { PUBLIC_URL: 'http://app.test', ALLOWED_EMAILS: 'bs.a@example.com', RATE_PER_MIN: '5' });
await t('ALLOWED_EMAILS chặn tài khoản lạ', async () => {
  const D = new Client(W2.base); mock.setUser({ sub: 'u7', email: 'la@example.com', name: 'Lạ' });
  const { cb } = await D.login();
  assert.equal(cb.status, 302); assert.match(cb.headers.get('location'), /login=denied/); assert.ok(!D.jar.sid);
});

await t('bảng xếp hạng: FotMob chặn thì lấy ESPN', async () => {
  const H = new Client(W2.base); mock.setUser({ sub: 'u10', email: 'bs.a@example.com', name: 'H' }); await H.login();
  mock.setFotmob(false);
  const j = await (await H.api('GET', '/api/pl')).json(); mock.setFotmob(true);
  assert.equal(j.src, 'ESPN'); assert.equal(j.rows[0].k, 'ARS'); assert.equal(j.rows[0].pt, 57); assert.equal(j.rows[19].z, 'rl');
});

await t('giới hạn tốc độ theo người dùng', async () => {
  const F = new Client(W2.base); mock.setUser({ sub: 'u6', email: 'bs.a@example.com', name: 'F' }); await F.login();
  let last; for (let i = 0; i < 8; i++) last = await F.api('GET', '/api/me');
  assert.equal(last.status, 429);
});

await W2.close();

/* Phiên bản thứ ba: chưa khai báo ALLOWED_EMAILS và không bật ALLOW_ANYONE → không ai đăng nhập được */
const W3 = await startWorker(mock.base, { PUBLIC_URL: 'http://app.test', ALLOW_ANYONE: '' });
await t('chưa đặt ALLOWED_EMAILS thì chặn mọi tài khoản', async () => {
  const E = new Client(W3.base); mock.setUser({ sub: 'u8', email: 'bs.a@example.com', name: 'E' });
  const { cb } = await E.login();
  assert.equal(cb.status, 302); assert.match(cb.headers.get('location'), /login=denied/); assert.ok(!E.jar.sid);
});
await W3.close();
console.log(`\n${ok} bài kiểm tra đạt`);
mock.close();
setTimeout(() => process.exit(process.exitCode || 0), 100);
