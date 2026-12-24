/* Lớp thay thế runtime Claude: cung cấp window.claude.use('db' | 'mcp' | 'sample' | 'user' | 'downloads')
   bằng các lệnh gọi tới máy chủ riêng. app.js không cần sửa gì để chạy. */
(function () {
  'use strict';
  // Các script của artifact phải chạy sau app.js (ví dụ office.js), do sync-artifact.mjs ghi vào data-after
  const AFTER = ((document.currentScript && document.currentScript.dataset.after) || '').split(/\s+/).filter(Boolean);

  const H = { 'content-type': 'application/json', 'x-app': '1' };

  function err(e, fallback) {
    const o = (e && e.error) || {};
    const x = new Error(o.message || fallback || 'Lỗi');
    x.code = o.code || 'error';
    return x;
  }

  async function api(method, url, body) {
    let r;
    try {
      r = await fetch(url, { method, headers: method === 'GET' ? { 'x-app': '1' } : H, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
    } catch (e) {
      const x = new Error('Mất kết nối mạng'); x.code = 'network'; throw x;
    }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { showLogin(); throw err(j, 'Chưa đăng nhập'); }
    if (!r.ok) throw err(j, 'Lỗi máy chủ');
    return j;
  }

  /* ---------- màn hình đăng nhập ---------- */
  function showLogin() {
    if (document.getElementById('lgBox')) return;
    const q = new URLSearchParams(location.search).get('login');
    const msg = q === 'denied' ? 'Tài khoản này chưa được cấp quyền dùng ứng dụng. Liên hệ quản trị viên.' : q ? 'Đăng nhập chưa thành công, hãy thử lại.' : '';
    document.body.innerHTML = `
      <div id="lgBox" style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#eef2fb;font-family:'Be Vietnam Pro',system-ui,sans-serif">
        <div style="max-width:360px;width:100%;background:#fff;border-radius:22px;padding:28px 22px;text-align:center;box-shadow:0 8px 30px rgba(30,40,90,.12)">
          <h1 style="font-size:22px;margin:0 0 6px;color:#1d2650">MySerectary 2.0</h1>
          <p style="margin:0 0 20px;color:#5b6486;font-size:14px;line-height:1.5">Việc cần làm, lịch trực, lịch mổ và tài liệu — dữ liệu riêng của từng người.</p>
          ${msg ? `<p style="margin:0 0 14px;color:#b3261e;font-size:13px">${msg}</p>` : ''}
          <a href="/auth/google" style="display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 14px;border:1px solid #d5daea;border-radius:12px;color:#1d2650;text-decoration:none;font-weight:600;font-size:15px">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.5 7l7.3 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.3 0 11.7-2.1 15.6-5.7l-7.3-5.7c-2 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
            Đăng nhập bằng Google
          </a>
          <p style="margin:16px 0 0;color:#8a92b0;font-size:12px;line-height:1.5">Ứng dụng sẽ xin quyền đọc và ghi Google Calendar, và quyền Google Drive để lưu và tìm tài liệu.</p>
        </div>
      </div>`;
  }

  /* ---------- db: giống Firestore (collection / doc / onSnapshot) ---------- */
  const rid = () => {
    const a = new Uint8Array(15); crypto.getRandomValues(a);
    return Array.from(a, (b) => (b % 36).toString(36)).join('');
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const cols = new Map();   // name -> { map: Map(id->data), subs:Set, loaded:bool }
  const docs = new Map();   // path -> { data|null, subs:Set, loaded:bool }
  const colOf = (n) => { if (!cols.has(n)) cols.set(n, { map: new Map(), subs: new Set(), loaded: false }); return cols.get(n); };
  const docOf = (p) => { if (!docs.has(p)) docs.set(p, { data: null, subs: new Set(), loaded: false }); return docs.get(p); };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const colSnap = (c) => ({
    docs: [...c.map].map(([id, data]) => ({ id, exists: true, data: () => clone(data) })),
    metadata: { fromCache: false },
  });
  const docSnap = (id, d) => ({ id, exists: d !== null, data: () => (d === null ? undefined : clone(d)) });

  const fire = (c) => { const s = colSnap(c); c.subs.forEach((f) => { try { f.ok(s); } catch (e) { console.error(e); } }); };
  const fireDoc = (p, d) => { const s = docSnap(p.split('/')[1], d.data); d.subs.forEach((f) => { try { f.ok(s); } catch (e) { console.error(e); } }); };

  /* Một yêu cầu cho nhiều collection (lúc mở app và khi đồng bộ định kỳ) */
  async function loadCols(names) {
    const j = await api('GET', '/api/db/all?cols=' + names.map(encodeURIComponent).join(','));
    for (const name of names) {
      const c = colOf(name);
      const next = new Map(j.cols[name].map((d) => [d.id, d.data]));
      const changed = !c.loaded || next.size !== c.map.size || [...next].some(([k, v]) => !same(c.map.get(k), v));
      c.map = next; c.loaded = true;
      if (changed) fire(c);
    }
  }
  /* gom các collection được yêu cầu trong cùng một nhịp thành một lần gọi */
  let batch = null;
  function loadCol(name) {
    if (!batch) {
      const b = { names: new Set() };
      b.done = new Promise((ok) => setTimeout(ok, 0)).then(() => { batch = null; return loadCols([...b.names]); });
      batch = b;
    }
    batch.names.add(name);
    return batch.done;
  }

  async function loadDoc(path) {
    const j = await api('GET', '/api/db/doc?path=' + encodeURIComponent(path));
    const d = docOf(path);
    const nd = j.exists ? j.data : null;
    const changed = !d.loaded || !same(d.data, nd);
    d.data = nd; d.loaded = true;
    if (changed) fireDoc(path, d);
  }

  function subscribeCol(name, ok, bad) {
    const c = colOf(name), sub = { ok, bad };
    c.subs.add(sub);
    if (c.loaded) queueMicrotask(() => ok(colSnap(c)));
    else loadCol(name).catch((e) => { try { bad && bad(e); } catch (_) { /* bỏ qua */ } });
    return () => c.subs.delete(sub);
  }

  function subscribeDoc(path, ok, bad) {
    const d = docOf(path), sub = { ok, bad };
    d.subs.add(sub);
    if (d.loaded) queueMicrotask(() => ok(docSnap(path.split('/')[1], d.data)));
    else loadDoc(path).catch((e) => { try { bad && bad(e); } catch (_) { /* bỏ qua */ } });
    return () => d.subs.delete(sub);
  }

  async function writeDoc(path, data) {
    const [col, id] = path.split('/');
    await api('PUT', '/api/db/doc?path=' + encodeURIComponent(path), { data });
    const c = cols.get(col); if (c && c.loaded) { c.map.set(id, clone(data)); fire(c); }
    const d = docs.get(path); if (d) { d.data = clone(data); d.loaded = true; fireDoc(path, d); }
  }

  async function removeDoc(path) {
    const [col, id] = path.split('/');
    await api('DELETE', '/api/db/doc?path=' + encodeURIComponent(path));
    const c = cols.get(col); if (c && c.loaded) { c.map.delete(id); fire(c); }
    const d = docs.get(path); if (d) { d.data = null; d.loaded = true; fireDoc(path, d); }
  }

  const docRef = (path) => {
    const id = path.split('/')[1];
    return {
      id, path,
      set: (data) => writeDoc(path, data),
      delete: () => removeDoc(path),
      get: async () => { await loadDoc(path); return docSnap(id, docOf(path).data); },
      onSnapshot: (ok, bad) => subscribeDoc(path, ok, bad),
    };
  };

  const db = {
    collection: (name) => ({
      doc: (id) => docRef(name + '/' + (id || rid())),
      onSnapshot: (ok, bad) => subscribeCol(name, ok, bad),
    }),
    doc: (path) => docRef(path),
  };

  /* đồng bộ giữa các thiết bị: hỏi lại máy chủ khi quay lại app và định kỳ 30 giây */
  let syncing = false;
  async function refreshAll() {
    if (syncing || document.hidden) return;
    syncing = true;
    try {
      const names = [...cols].filter(([, c]) => c.loaded && c.subs.size).map(([n]) => n);
      if (names.length) await loadCols(names);
      for (const [p, d] of docs) if (d.loaded && d.subs.size) await loadDoc(p);
    } catch (_) { /* thử lại lần sau */ } finally { syncing = false; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAll(); });
  setInterval(refreshAll, 30000);

  /* ---------- mcp: Google Calendar / Drive / PubMed qua máy chủ ---------- */
  const mcp = {
    callTool: async (server, tool, args) => {
      try {
        const j = await api('POST', '/api/mcp', { server, tool, args: args || {} });
        return { payload: j.payload };
      } catch (e) {
        if (e.code === 'not_found') e.code = 'tool_error'; // app.js dùng mã này để tự tìm lịch khác
        throw e;
      }
    },
  };

  /* ---------- sample: gọi Claude qua máy chủ ---------- */
  const toB64 = (f) => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => { const m = /^data:([^;]+);base64,(.*)$/.exec(String(r.result)); ok({ media_type: (m && m[1]) || f.type || 'image/jpeg', data: m ? m[2] : '' }); };
    r.onerror = () => no(r.error);
    r.readAsDataURL(f);
  });

  async function sample(input, opts) {
    opts = opts || {};
    let messages = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map((m) => ({ role: m.role, content: m.content }));
    const images = await Promise.all((opts.images || []).map(toB64));
    const tools = (opts.tools || []).map((t) => ({ name: t.name, description: t.description, input_schema: t.inputSchema }));
    let text = '';
    for (let round = 0; round < 6; round++) {
      const r = await api('POST', '/api/ai', { messages, images: round === 0 ? images : [], tools, tier: opts.modelTier });
      text += r.text || '';
      if (r.stop_reason === 'tool_use' && tools.length) {
        const results = [];
        for (const b of r.content.filter((x) => x.type === 'tool_use')) {
          const t = (opts.tools || []).find((x) => x.name === b.name);
          try {
            const out = t && t.execute ? await t.execute(b.input || {}) : { error: 'Công cụ không tồn tại' };
            results.push({ type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(out == null ? { ok: true } : out) });
          } catch (e) {
            results.push({ type: 'tool_result', tool_use_id: b.id, is_error: true, content: String((e && e.message) || e) });
          }
        }
        messages = [...messages, { role: 'assistant', content: r.content }, { role: 'user', content: results }];
        if (opts.onText) opts.onText({ text });
        continue;
      }
      break;
    }
    if (opts.onText) opts.onText({ text });
    return { text };
  }
  sample.limits = async () => ({ images: true });

  /* ---------- khởi động: kiểm tra đăng nhập rồi mới nạp app.js ---------- */
  let me = null;
  const user = { me: async () => ({ id: me.id, name: me.name, email: me.email, avatarUrl: me.avatarUrl }) };

  /* ---------- tải file về máy (thay cho capability downloads của Claude) ---------- */
  const downloads = {
    save: async ({ filename, data, mimeType } = {}) => {
      const blob = data instanceof Blob ? data : new Blob([data == null ? '' : data], { type: mimeType || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = String(filename || 'tai-ve').replace(/[\\/:*?"<>|]+/g, '-');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      return { ok: true };
    },
  };

  window.claude = {
    use: async (name) => {
      if (name === 'db') return db;
      if (name === 'mcp') return mcp;
      if (name === 'user') return user;
      if (name === 'downloads') return downloads;
      if (name === 'sample') return me && me.ai ? sample : null;
      throw new Error('Không hỗ trợ ' + name);
    },
  };

  (async function boot() {
    try {
      me = await api('GET', '/api/me');
    } catch (e) {
      if (e.code === 'network') document.body.innerHTML = '<p style="padding:24px;font-family:system-ui">Không kết nối được máy chủ. Hãy tải lại trang.</p>';
      return; // đã hiện màn hình đăng nhập nếu chưa đăng nhập
    }
    window.__ME = me;
    // Đồng bộ cài đặt (theme, font…) từ máy chủ TRƯỚC khi nạp app.js, để không bị về theme mặc định
    try {
      const px = await api('GET', '/api/db/doc?path=meta/prefs');
      const d = px && px.exists ? px.data : null;
      if (d && typeof d === 'object' && !Array.isArray(d)) {
        let cur = {}; try { cur = JSON.parse(localStorage.getItem('prefs') || '{}'); } catch {}
        const m = { ...cur, ...d };
        try { localStorage.setItem('prefs', JSON.stringify(m)); } catch {}
        if (m.hbg && m.hbg !== 'palm') document.documentElement.setAttribute('data-hbg', m.hbg);
        else document.documentElement.removeAttribute('data-hbg');
      }
    } catch { /* không có cài đặt trên máy chủ thì dùng mặc định */ }
    // Nạp app.js rồi lần lượt các script đi sau, đúng thứ tự như trong artifact
    for (const src of ['app.js', ...AFTER]) {
      await new Promise((ok) => {
        const s = document.createElement('script');
        s.src = src; s.onload = ok; s.onerror = ok;
        document.body.appendChild(s);
      });
    }
  })();
  /* ---------- PWA: đăng ký service worker để cài app lên màn hình chính ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  }
})();
