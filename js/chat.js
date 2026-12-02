/* =========================================================
 * js/chat.js
 * 聊天 + 论坛
 * ---------------------------------------------------------
 * 重要：前端不保存任何 API Key，也不直接请求任何 AI 服务商。
 * 所有 AI 请求都发到 Netlify Function：/.netlify/functions/chat
 * 真正的模型调用写在 netlify/functions/chat.js（服务端，用环境变量存 key）
 * =======================================================*/
(function () {
  'use strict';

  /* ============ 1. 后端入口（唯一一处对接 AI 的地方） ============ */
  const AI_ENDPOINT = '/.netlify/functions/chat';

  /**
   * 发送对话给 Netlify Function
   * @param {Array<{role:'user'|'assistant', content:string}>} messages
   * @returns {Promise<string>} 回复文本
   */
  async function askAI(messages) {
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return (data && data.reply) || '（后端返回了空回复）';
    } catch (err) {
      /* 本地直接双击 index.html、或函数还没部署时会走这里，保证界面不卡死 */
      console.warn('[chat] Netlify Function 不可用：', err);
      return '（本地模式）后端还没连上，先回你一句：我在呢。';
    }
  }

  /* ============ 2. 聊天 ============ */
  const CHAT_KEY = 'chat.threads';

  const SEED = [
    {
      id: 'mira',
      name: 'Mira',
      tag: '一起看星星的人',
      tone: 'b',
      time: '21:04',
      messages: [
        { from: 'them', text: '今天也把窗纱拉开了吗', t: '20:58' },
        { from: 'me', text: '嗯，外面在下很小的雨', t: '21:00' },
        { from: 'them', text: '那正好，世界只剩下声音了 ✧', t: '21:04' }
      ]
    },
    {
      id: 'jun',
      name: '小珺',
      tag: '剧场的常驻观众',
      tone: 'a',
      time: '18:20',
      messages: [
        { from: 'them', text: '新的一集我看了三遍', t: '18:12' },
        { from: 'me', text: '第三遍是不是在看窗外的光', t: '18:16' },
        { from: 'them', text: '被你发现了 ㅇㅈㅇ', t: '18:20' }
      ]
    },
    {
      id: 'assistant',
      name: '小手机',
      tag: '需要后端中转的 AI',
      tone: 'b',
      time: '12:02',
      messages: [
        { from: 'them', text: '我住在 Netlify Function 里，部署好就能回你了。', t: '12:02' }
      ]
    }
  ];

  const loadThreads = () => Miya.store.get(CHAT_KEY, SEED);
  const saveThreads = (list) => Miya.store.set(CHAT_KEY, list);
  const lastText = (t) => (t.messages.length ? t.messages[t.messages.length - 1].text : '还没有消息');
  const nowText = () => Miya.hhmm(new Date());

  /* 会话列表 */
  function listView(host) {
    const threads = loadThreads();
    host.innerHTML = [
      '<p class="section-title">消息</p>',
      threads.map((t) => [
        '<button class="thread" type="button" data-thread="' + Miya.esc(t.id) + '">',
        '  <span class="avatar avatar-' + Miya.esc(t.tone || 'a') + '"></span>',
        '  <span class="thread-main">',
        '    <span class="thread-name">' + Miya.esc(t.name) + '</span>',
        '    <span class="thread-last">' + Miya.esc(lastText(t)) + '</span>',
        '  </span>',
        '  <span class="thread-time">' + Miya.esc(t.time || '') + '</span>',
        '</button>'
      ].join('')).join('')
    ].join('');

    Miya.$$('[data-thread]', host).forEach((btn) => {
      btn.addEventListener('click', () => threadView(host, btn.dataset.thread));
    });
  }

  /* 会话页 */
  function threadView(host, id) {
    const threads = loadThreads();
    const thread = threads.find((t) => t.id === id);
    if (!thread) { listView(host); return; }

    host.innerHTML = [
      '<div class="app-page chat-page">',
      '  <div class="chat-head">',
      '    <button class="link-back" type="button" data-back>‹ 消息</button>',
      '    <span class="chat-title">' + Miya.esc(thread.name) + '</span>',
      '    <span class="chat-tag">' + Miya.esc(thread.tag || '') + '</span>',
      '  </div>',
      '  <div class="chat-log">',
      thread.messages.map((m) => [
        '    <div class="msg ' + (m.from === 'me' ? 'me' : 'them') + '">',
        Miya.esc(m.text),
        '<span class="msg-time">' + Miya.esc(m.t || '') + '</span>',
        '</div>'
      ].join('')).join(''),
      '  </div>',
      '  <form class="chat-input" data-form>',
      '    <input type="text" name="text" placeholder="说点什么…" autocomplete="off" maxlength="200">',
      '    <button class="send-btn" type="submit" aria-label="发送">' + (Miya.ICONS.send || '') + '</button>',
      '  </form>',
      '</div>'
    ].join('');

    host.querySelector('[data-back]').addEventListener('click', () => listView(host));

    /* 把本地消息整理成 { role, content } 给后端 */
    function toApiMessages(list) {
      return list.slice(-12).map((m) => ({
        role: m.from === 'me' ? 'user' : 'assistant',
        content: m.text
      }));
    }

    let sending = false;

    const form = host.querySelector('[data-form]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;

      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) return;

      const time = nowText();
      thread.messages.push({ from: 'me', text: text, t: time });
      thread.time = time;
      saveThreads(threads);
      threadView(host, id);
      scrollBottom();

      /* 说话中 */
      const log = host.querySelector('.chat-log');
      if (log) {
        const tip = document.createElement('div');
        tip.className = 'msg them is-typing';
        tip.textContent = '对方正在输入…';
        log.appendChild(tip);
        scrollBottom();
      }

      sending = true;
      const reply = await askAI(toApiMessages(loadThreads().find((t) => t.id === id).messages));
      sending = false;

      if (!document.body.contains(host)) return;

      const fresh = loadThreads();
      const target = fresh.find((t) => t.id === id);
      if (!target) return;
      target.messages.push({ from: 'them', text: reply, t: nowText() });
      target.time = nowText();
      saveThreads(fresh);

      if (Miya.state.currentApp === 'chat') {
        threadView(host, id);
        scrollBottom();
      }
    });

    scrollBottom();
  }

  function scrollBottom() {
    const body = Miya.$('#app-view-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  Miya.register({
    id: 'chat',
    name: '聊天',
    icon: 'chat',
    subtitle: '消息与对话',
    render(host) { listView(host); }
  });

  /* ============ 3. 论坛 ============ */
  const POST_KEY = 'forum.posts';

  const POSTS = [
    {
      id: 'p1', author: '阿眠', time: '今天 09:12', tone: 'b',
      title: '把桌面删到只剩两块',
      body: '删掉了所有通知，只留两个胶囊。屏幕一下就安静了，像把房间的灯关掉一半。',
      likes: 12, liked: false
    },
    {
      id: 'p2', author: '小珺', time: '昨天 23:40', tone: 'a',
      title: '纪念日那个折线好像心电图',
      body: '两台手机并排放着，中间那条线连着，看着就觉得很安心。',
      likes: 27, liked: false
    },
    {
      id: 'p3', author: 'Mira', time: '昨天 20:05', tone: 'b',
      title: '夜间模式的灰要更冷一点',
      body: '试了三版，最后发现 #1a1b1d 这种带一点蓝的深灰最舒服。',
      likes: 8, liked: false
    }
  ];

  const loadPosts = () => Miya.store.get(POST_KEY, POSTS);
  const savePosts = (list) => Miya.store.set(POST_KEY, list);

  function postHTML(p) {
    return [
      '<article class="glass-card post" data-post="' + Miya.esc(p.id) + '">',
      '  <div class="post-head">',
      '    <span class="avatar avatar-' + Miya.esc(p.tone || 'a') + '"></span>',
      '    <span class="post-author">' + Miya.esc(p.author) + '</span>',
      '    <span class="post-time">' + Miya.esc(p.time) + '</span>',
      '  </div>',
      '  <h3 class="post-title">' + Miya.esc(p.title) + '</h3>',
      '  <p class="post-body">' + Miya.esc(p.body) + '</p>',
      '  <div class="post-foot">',
      '    <button class="like-btn' + (p.liked ? ' is-liked' : '') + '" type="button" data-like="' + Miya.esc(p.id) + '">',
      (Miya.ICONS.heart || ''),
      '      <span>' + p.likes + '</span>',
      '    </button>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function forumView(host) {
    const posts = loadPosts();
    host.innerHTML = [
      '<p class="section-title">广场</p>',
      posts.map(postHTML).join(''),
      '<form class="glass-card composer" data-composer>',
      '  <textarea name="body" placeholder="写点什么，让大家看看…" maxlength="200"></textarea>',
      '  <div class="row"><button class="primary-btn" type="submit">发布</button></div>',
      '</form>'
    ].join('');

    Miya.$$('[data-like]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = loadPosts();
        const target = list.find((p) => p.id === btn.dataset.like);
        if (!target) return;
        target.liked = !target.liked;
        target.likes += target.liked ? 1 : -1;
        savePosts(list);
        btn.classList.toggle('is-liked', target.liked);
        btn.querySelector('span').textContent = target.likes;
      });
    });

    const form = host.querySelector('[data-composer]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const area = form.querySelector('textarea');
      const text = area.value.trim();
      if (!text) { Miya.toast('先写点内容吧'); return; }

      const list = loadPosts();
      list.unshift({
        id: 'p' + Date.now(),
        author: '我',
        time: '刚刚',
        tone: 'b',
        title: text.length > 18 ? text.slice(0, 18) + '…' : text,
        body: text,
        likes: 0,
        liked: false
      });
      savePosts(list);
      Miya.toast('已发布');
      forumView(host);
    });
  }

  Miya.register({
    id: 'forum',
    name: '论坛',
    icon: 'forum',
    subtitle: '大家的碎片',
    render(host) { forumView(host); }
  });

  /* 方便控制台手动测试链路：Miya.askAI([{role:'user',content:'hi'}]) */
  Miya.askAI = askAI;
})();
