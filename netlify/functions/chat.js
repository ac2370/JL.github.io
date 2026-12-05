/**
 * netlify/functions/chat.js
 * ---------------------------------------------------------
 * AI 中转。前端只发对话内容，Key 只存在服务端。
 *
 * 需要的环境变量（Netlify → Site configuration → Environment variables）：
 *   AI_BASE_URL   例：https://ark.cn-beijing.volces.com/api/v3
 *   AI_API_KEY    服务商给的 key
 *   AI_MODEL      模型名 / 接入点 ID（各家不一样，填你控制台里那个）
 *
 * 只要是 OpenAI 格式的 /chat/completions 都能用（火山方舟、DeepSeek、
 * Moonshot、阿里百炼、OpenAI 官方…），换服务商只改这三个变量。
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const MAX_TURNS = 40;
const MAX_CHARS = 6000;
const TIMEOUT_MS = 9000;

function json(statusCode, payload) {
  return {
    statusCode: statusCode,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS),
    body: JSON.stringify(payload)
  };
}

/* 入参清洗：裁轮数、裁单条长度、裁总长度，防止把上下文撑爆 */
function cleanMessages(list) {
  const out = [];
  list.slice(-MAX_TURNS).forEach((m) => {
    if (!m || typeof m !== 'object') return;
    const role = m.role === 'assistant' || m.role === 'system' ? m.role : 'user';
    const content = (typeof m.content === 'string' ? m.content : '').slice(0, 2000).trim();
    if (!content) return;
    out.push({ role: role, content: content });
  });

  let total = 0;
  const kept = [];
  for (let i = out.length - 1; i >= 0; i--) {
    total += out[i].content.length;
    if (total > MAX_CHARS) break;
    kept.unshift(out[i]);
  }
  return kept;
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'method_not_allowed', message: '只接受 POST' });
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch (err) {
    return json(400, { error: 'bad_json', message: '请求体不是合法 JSON' });
  }

  const messages = cleanMessages(Array.isArray(body.messages) ? body.messages : []);
  if (!messages.length) {
    return json(400, { error: 'no_messages', message: 'messages 不能为空' });
  }

  const base = String(process.env.AI_BASE_URL || '').replace(/\/+$/, '');
  const key = String(process.env.AI_API_KEY || '');
  const model = String(process.env.AI_MODEL || '');

  if (!base || !key || !model) {
    return json(200, {
      error: 'not_configured',
      mode: 'unconfigured',
      message: '服务端还没配 AI_BASE_URL / AI_API_KEY / AI_MODEL'
    });
  }

  const url = /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';

  /* 采样参数由前端「提示词排版」页控制，这里只做取值与夹逼 */
  const clamp = (v, lo, hi, def) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);
  const temperature = clamp(body.temperature, 0, 2, 0.9);
  const maxTokens = Math.round(clamp(
    typeof body.maxTokens === 'number' ? body.maxTokens : body.max_tokens,
    80, 2000, 400
  ));

  const payload = {
    model: model,
    messages: messages,
    temperature: temperature,
    max_tokens: maxTokens
  };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

  let res;
  let data = null;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + key
      },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    data = await res.json().catch(() => null);
  } catch (err) {
    clearTimeout(timer);
    const aborted = err && err.name === 'AbortError';
    return json(504, {
      error: aborted ? 'timeout' : 'upstream_unreachable',
      message: String((err && err.message) || err).slice(0, 200)
    });
  }
  clearTimeout(timer);

  if (!res.ok) {
    const detail = data && data.error
      ? (data.error.message || JSON.stringify(data.error))
      : (typeof data === 'string' ? data : '');
    return json(502, {
      error: 'upstream_error',
      status: res.status,
      message: String(detail).slice(0, 300)
    });
  }

  const choice = data && data.choices && data.choices[0];
  const reply = choice && choice.message ? String(choice.message.content || '') : '';
  if (!reply.trim()) {
    return json(502, { error: 'empty_reply', message: '模型返回了空内容' });
  }

  return json(200, { reply: reply.trim(), mode: 'live' });
};
