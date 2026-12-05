/**
 * netlify/functions/bridge.js
 * ---------------------------------------------------------
 * iOS 现实桥中继。iPhone 上没有原生壳，只能靠「快捷指令」主动推、主动拉。
 *
 *   入站：快捷指令 POST { type, payload } + Authorization: Bearer <bridge_token>
 *   出站：快捷指令 GET  ?action=wake&token=...（可选，叫醒小手机立刻拉一次）
 *   回收：小手机 POST { action:'pull'|'ack', token, ids }
 *
 * 数据落在 Netlify Blobs（站点自带的 KV，不用另开账号）。
 * 令牌只认 16~80 位的字母数字，每个令牌一个独立信箱，互不干扰。
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

const MAX_EVENTS = 120;
const MAX_PAYLOAD = 4000;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,80}$/;

function json(statusCode, payload) {
  return {
    statusCode: statusCode,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS),
    body: JSON.stringify(payload)
  };
}

function plain(statusCode, body) {
  return {
    statusCode: statusCode,
    headers: Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, CORS),
    body: body
  };
}

function getStore() {
  /* 运行时由 Netlify 注入，本地 netlify dev 也能用 */
  const { getStore: create } = require('@netlify/blobs');
  return create({ name: 'reality-bridge', consistency: 'strong' });
}

function readToken(event, body) {
  const h = event.headers || {};
  const auth = h.authorization || h.Authorization || '';
  let t = '';
  if (/^Bearer\s+/i.test(String(auth))) t = String(auth).replace(/^Bearer\s+/i, '').trim();
  if (!t && body && body.token) t = String(body.token);
  if (!t && event.queryStringParameters && event.queryStringParameters.token) {
    t = String(event.queryStringParameters.token);
  }
  return t.trim();
}

function makeId() {
  return 'ev_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

async function loadInbox(store, token) {
  const d = await store.get('inbox/' + token, { type: 'json' });
  if (d && Array.isArray(d.items)) {
    return { items: d.items, wakeAt: Number(d.wakeAt) || 0 };
  }
  return { items: [], wakeAt: 0 };
}

async function saveInbox(store, token, data) {
  await store.setJSON('inbox/' + token, {
    items: data.items.slice(-MAX_EVENTS),
    wakeAt: Number(data.wakeAt) || 0,
    updatedAt: Date.now()
  });
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  const q = event.queryStringParameters || {};
  let store;
  try {
    store = getStore();
  } catch (err) {
    return json(503, {
      error: 'store_unavailable',
      message: '这台的 Netlify 还没开 Blobs，重新部署一次站点再试'
    });
  }

  /* ---------- 入站：快捷指令上传一条信号 ---------- */
  if (event.httpMethod === 'POST') {
    let body = {};
    try {
      body = JSON.parse(event.body || '{}');
    } catch (err) {
      return json(400, { error: 'bad_json', message: '请求体不是合法 JSON' });
    }

    const token = readToken(event, body);
    if (!TOKEN_RE.test(token)) {
      return json(401, {
        error: 'bad_token',
        message: '缺令牌，或者令牌格式不对（16~80 位字母数字，走 Authorization: Bearer）'
      });
    }

    const action = String(body.action || 'push');

    if (action === 'pull') {
      try {
        const box = await loadInbox(store, token);
        const items = box.items.slice(0, 60);
        return json(200, {
          ok: true,
          items: items,
          total: box.items.length,
          wakeAt: box.wakeAt,
          serverTime: Date.now()
        });
      } catch (err) {
        return json(502, { error: 'store_read_failed', message: String(err && err.message || err).slice(0, 200) });
      }
    }

    if (action === 'ack') {
      const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
      try {
        const box = await loadInbox(store, token);
        const kill = new Set(ids);
        box.items = box.items.filter((x) => !kill.has(String(x.id)));
        await saveInbox(store, token, box);
        return json(200, { ok: true, total: box.items.length });
      } catch (err) {
        return json(502, { error: 'store_write_failed', message: String(err && err.message || err).slice(0, 200) });
      }
    }

    if (action === 'clear') {
      try {
        await saveInbox(store, token, { items: [], wakeAt: 0 });
        return json(200, { ok: true, total: 0 });
      } catch (err) {
        return json(502, { error: 'store_write_failed', message: String(err && err.message || err).slice(0, 200) });
      }
    }

    /* 默认就是 push */
    const raw = body.payload;
    let payload = '';
    if (typeof raw === 'string') payload = raw;
    else if (raw && typeof raw === 'object') payload = JSON.stringify(raw);
    payload = payload.slice(0, MAX_PAYLOAD);

    const item = {
      id: makeId(),
      type: String(body.type || 'signal').slice(0, 40),
      payload: payload,
      at: Date.now()
    };

    try {
      const box = await loadInbox(store, token);
      box.items.push(item);
      await saveInbox(store, token, box);
      return json(200, { ok: true, id: item.id, total: box.items.length });
    } catch (err) {
      return json(502, { error: 'store_write_failed', message: String(err && err.message || err).slice(0, 200) });
    }
  }

  /* ---------- 唤醒：快捷指令上传完顺手 GET 一下 ---------- */
  if (event.httpMethod === 'GET') {
    const token = readToken(event, null);
    if (!TOKEN_RE.test(token)) {
      return plain(401, 'bad token');
    }

    if (String(q.action || 'wake') === 'wake') {
      try {
        const box = await loadInbox(store, token);
        box.wakeAt = Date.now();
        await saveInbox(store, token, box);
        return plain(200, 'ok ' + box.items.length);
      } catch (err) {
        return plain(502, 'store failed');
      }
    }

    return plain(404, 'unknown action');
  }

  return json(405, { error: 'method_not_allowed', message: '只接受 GET / POST' });
};
