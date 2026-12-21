import process from 'node:process';
import { GErr } from './google.js';

const BASE = () => process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com';

export const limits = () => ({ images: true });

const MODEL = (tier) =>
  tier === 'complex'
    ? process.env.GEMINI_MODEL_COMPLEX || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
    : process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

/* JSON Schema -> tập con OpenAPI mà Gemini nhận: bỏ khoá lạ, kiểu viết hoa */
const SCHEMA_KEYS = new Set(['type', 'format', 'description', 'nullable', 'enum', 'properties', 'required', 'items', 'minItems', 'maxItems', 'minimum', 'maximum']);
function cleanSchema(s) {
  if (!s || typeof s !== 'object') return { type: 'OBJECT' };
  if (Array.isArray(s)) return s.map(cleanSchema);
  const o = {};
  for (const [k, v] of Object.entries(s)) {
    if (!SCHEMA_KEYS.has(k)) continue;
    if (k === 'type') {
      const t = Array.isArray(v) ? v.find((x) => x !== 'null') : v;
      o.type = String(t || 'object').toUpperCase();
      if (Array.isArray(v) && v.includes('null')) o.nullable = true;
    } else if (k === 'properties') {
      o.properties = Object.fromEntries(Object.entries(v || {}).map(([n, p]) => [n, cleanSchema(p)]));
    } else if (k === 'items') o.items = cleanSchema(v);
    else o[k] = v;
  }
  if (!o.type) o.type = 'OBJECT';
  if (o.type === 'OBJECT' && !o.properties) o.properties = {};
  return o;
}

/* Gemini 3.x đòi kết quả công cụ mang đúng id của lệnh gọi. Id tự đặt (fc_…) thì không gửi. */
const callId = (id) => (id && !String(id).startsWith('fc_') ? { id } : {});

/* Hợp đồng với trình duyệt giữ dạng khối nội dung (text / tool_use / tool_result); đổi sang Gemini ở đây. */
function toContents(messages, images) {
  const names = new Map(); // id lệnh gọi -> tên công cụ, để ghép kết quả
  const out = [];
  messages.forEach((m, idx) => {
    const role = m.role === 'assistant' ? 'model' : 'user';
    const blocks = typeof m.content === 'string' ? [{ type: 'text', text: m.content }] : Array.isArray(m.content) ? m.content : [];
    const parts = [];
    for (const b of blocks) {
      if (b.type === 'text' && b.text) parts.push({ text: b.text });
      else if (b.type === 'tool_use') {
        names.set(b.id, b.name);
        const p = { functionCall: { name: b.name, args: b.input || {}, ...callId(b.id) } };
        if (b.sig) p.thoughtSignature = b.sig;
        parts.push(p);
      } else if (b.type === 'tool_result') {
        let resp;
        try { resp = JSON.parse(b.content); } catch { resp = { result: String(b.content ?? '') }; }
        if (resp === null || typeof resp !== 'object' || Array.isArray(resp)) resp = { result: resp };
        parts.push({ functionResponse: { ...callId(b.tool_use_id), name: names.get(b.tool_use_id) || 'tool', response: b.is_error ? { error: String(b.content) } : resp } });
      }
    }
    if (idx === messages.length - 1 && Array.isArray(images) && images.length) {
      const imgs = images.slice(0, 4).map((i) => ({
        inlineData: { mimeType: /^image\/(jpeg|png|webp|gif)$/.test(i.media_type) ? i.media_type : 'image/jpeg', data: i.data },
      }));
      parts.unshift(...imgs);
    }
    if (parts.length) out.push({ role, parts });
  });
  return out;
}

/* Một lượt gọi Gemini. Vòng lặp công cụ do trình duyệt điều khiển: nhận lại stop_reason="tool_use". */
export async function messages({ messages, images, tools, tier, max_tokens }) {
  if (!process.env.GEMINI_API_KEY) throw new GErr('ai_off', 'Máy chủ chưa cấu hình GEMINI_API_KEY', 503);
  if (!Array.isArray(messages) || !messages.length) throw new GErr('bad_request', 'Thiếu nội dung');
  const model = MODEL(tier);
  const body = {
    contents: toContents(messages, images),
    generationConfig: { maxOutputTokens: Math.min(+max_tokens || 4096, 16000) },
  };
  if (Array.isArray(tools) && tools.length) {
    body.tools = [{ functionDeclarations: tools.map((t) => ({ name: t.name, description: t.description || '', parameters: cleanSchema(t.input_schema) })) }];
  }
  const r = await fetch(`${BASE()}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const code = r.status === 429 || r.status === 503 ? 'rate_limited' : 'ai_error';
    throw new GErr(code, (j.error && j.error.message) || 'Gemini lỗi ' + r.status, r.status === 429 ? 429 : 502);
  }
  const cand = (j.candidates || [])[0];
  if (!cand) {
    const why = j.promptFeedback && j.promptFeedback.blockReason;
    throw new GErr('ai_error', why ? 'Gemini từ chối nội dung (' + why + ')' : 'Gemini không trả kết quả', 502);
  }
  const content = [];
  let n = 0;
  for (const p of (cand.content && cand.content.parts) || []) {
    if (p.thought) continue;
    if (p.functionCall) {
      const b = { type: 'tool_use', id: p.functionCall.id || `fc_${Date.now().toString(36)}_${n++}`, name: p.functionCall.name, input: p.functionCall.args || {} };
      if (p.thoughtSignature) b.sig = p.thoughtSignature;
      content.push(b);
    } else if (typeof p.text === 'string' && p.text) content.push({ type: 'text', text: p.text });
  }
  const text = content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const stop_reason = content.some((b) => b.type === 'tool_use') ? 'tool_use' : cand.finishReason === 'MAX_TOKENS' ? 'max_tokens' : 'end_turn';
  return { text, content, stop_reason };
}
