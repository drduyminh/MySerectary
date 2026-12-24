// Chạy app với dịch vụ giả để thử trên trình duyệt: node test/dev.js  → http://127.0.0.1:8787
import { startMock } from './mock.js';
import { startWorker } from './worker.js';
const PORT = +process.env.PORT || 8787;
process.env.TEST_APP_BASE = `http://127.0.0.1:${PORT}`;
const mock = await startMock();
mock.setUser({ sub: 'dev1', email: process.env.DEV_EMAIL || 'owner@example.com', name: 'Duy Minh', picture: '' });
const W = await startWorker(mock.base, { ALLOWED_EMAILS: ',', ALLOW_ANYONE: '1', PUBLIC_URL: process.env.TEST_APP_BASE, OWNER_EMAIL: process.env.DEV_EMAIL || 'owner@example.com' }, PORT);
console.log('dev server', W.base);
process.on('SIGINT', async () => { await W.close(); mock.close(); process.exit(0); });
