/**
 * netlify/functions/chat.js
 * ---------------------------------------------------------
 * 占位版 AI 中转：不调任何外部接口，直接回一句模拟回复，
 * 用来先验证「前端 → Function → 前端」这条链路是否通。
 *
 * 部署后验证：
 *   curl -X POST https://<你的站点>/.netlify/functions/chat \
 *     -H "Content-Type: application/json" \
 *     -d '{"messages":[{"role":"user","content":"hi"}]}'
 *
 * 接真实模型时：
 *   1. Netlify 面板 → Site settings → Environment variables
 *      添加例如 AI_API_KEY（前端永远拿不到它）
 *   2. 把下面「真实调用」注释块打开，换成你的服务商地址
 *   3. 前端一行都不用改
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(statusCode, payload) {
  return {
    statusCode: statusCode,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS),
    body: JSON.stringify(payload)
  };
}

exports.handler = async (event) => {
  /* 预检 */
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'method_not_allowed', message: '只接受 POST' });
  }

  /* 解析入参 */
  let messages = [];
  try {
    const body = JSON.parse(event.body || '{}');
    messages = Array.isArray(body.messages) ? body.messages : [];
  } catch (err) {
    return json(400, { error: 'bad_json', message: '请求体不是合法 JSON' });
  }

  if (!messages.length) {
    return json(400, { error: 'no_messages', message: 'messages 不能为空' });
  }

  /* ---------- 真实调用（默认关闭，占位阶段返回模拟回复） ---------- */
  // const AI_BASE = process.env.AI_BASE_URL || 'https://api.example.com/v1/chat/completions';
  // const AI_KEY  = process.env.AI_API_KEY;          // 只存在于服务端环境变量
  // const r = await fetch(AI_BASE, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AI_KEY },
  //   body: JSON.stringify({ model: process.env.AI_MODEL || 'your-model', messages })
  // });
  // const data = await r.json();
  // return json(200, { reply: data.choices[0].message.content });

  /* ---------- 占位回复 ---------- */
  const lastUser = messages.slice().reverse().find((m) => m.role === 'user');
  const echo = lastUser && lastUser.content ? String(lastUser.content).slice(0, 40) : '';

  return json(200, {
    reply: '这是来自 Netlify Function 的测试回复',
    echo: echo ? '收到了你的「' + echo + '」' : '',
    count: messages.length,
    mode: 'mock',
    time: new Date().toISOString()
  });
};
