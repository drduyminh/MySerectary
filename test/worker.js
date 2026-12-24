// Chạy Worker cục bộ bằng `wrangler dev` (workerd + D1 thật trên SQLite), trỏ các dịch vụ ngoài về máy chủ giả.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export async function startWorker(mockBase, vars = {}, port = 8800 + Math.floor(Math.random() * 900)) {
  const persist = fs.mkdtempSync(path.join(os.tmpdir(), 'mysec-d1-'));
  const all = {
    SESSION_SECRET: 'test-secret-test-secret-test-secret',
    GOOGLE_CLIENT_ID: 'cid', GOOGLE_CLIENT_SECRET: 'csec',
    GOOGLE_AUTH_BASE: mockBase, GOOGLE_OAUTH_BASE: mockBase, GOOGLE_INFO_BASE: mockBase, GOOGLE_API_BASE: mockBase,
    NCBI_BASE: mockBase + '/eutils', GEMINI_BASE: mockBase, FOTMOB_BASE: mockBase, ESPN_BASE: mockBase, GEMINI_API_KEY: 'k',
    ALLOWED_EMAILS: ',', ALLOW_ANYONE: '1',
    ...vars,
  };
  const args = ['wrangler', 'dev', '--ip', '127.0.0.1', '--port', String(port), '--persist-to', persist,
    '--show-interactive-dev-session=false', '--log-level', 'error', '--inspector-port', String(port + 1000)];
  for (const [k, v] of Object.entries(all)) args.push('--var', `${k}:${v}`);
  const child = spawn('npx', args, {
    cwd: path.resolve(import.meta.dirname, '..'),
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', NO_PROXY: '127.0.0.1,localhost', no_proxy: '127.0.0.1,localhost', CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true, // nhóm tiến trình riêng để close() tắt được cả wrangler và workerd
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d; });
  child.stderr.on('data', (d) => { log += d; });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode != null) throw new Error('wrangler dev dừng:\n' + log);
    try { if ((await fetch(base + '/healthz')).ok) break; } catch { /* chưa sẵn sàng */ }
    if (i === 119) throw new Error('wrangler dev không khởi động:\n' + log);
  }
  const sqlite = () => {
    const dir = path.join(persist, 'v3', 'd1', 'miniflare-D1DatabaseObject');
    const f = fs.readdirSync(dir).find((x) => x.endsWith('.sqlite') && x !== 'metadata.sqlite');
    return path.join(dir, f);
  };
  return {
    base, log: () => log,
    query: async (sql, ...params) => {
      const { DatabaseSync } = await import('node:sqlite'); // Node ≥ 22.13
      const d = new DatabaseSync(sqlite(), { readOnly: true });
      try { return d.prepare(sql).all(...params); } finally { d.close(); }
    },
    close: () => new Promise((r) => { child.once('exit', r); const kill = (s) => { try { process.kill(-child.pid, s); } catch { /* đã tắt */ } }; kill('SIGTERM'); setTimeout(() => { kill('SIGKILL'); r(); }, 4000).unref(); }),
  };
}
