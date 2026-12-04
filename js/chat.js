/* =========================================================
 * js/chat.js
 * 聊天模块（老版手机 QQ）：消息 / 联系人 / 动态 + 对话框
 * ---------------------------------------------------------
 * 联系人是一等公民：聊天记录和动态都挂在联系人身上，
 * 所以在「联系人」里点 + 新增一个人，消息列表和动态页会同时出现他。
 *
 * 路由：
 *   #/app/chat            三页（消息 / 联系人 / 动态）
 *   #/app/chat/new        新建联系人（独立页面）
 *   #/app/chat/<id>       和某人的对话框
 *
 * 前端不保存任何 API Key，也不直接请求任何 AI 服务商。
 * 所有 AI 请求都发到 Netlify Function：/.netlify/functions/chat
 * =======================================================*/
(function () {
  'use strict';

  /* ============ 0. 后端入口 ============ */
  const AI_ENDPOINT = '/.netlify/functions/chat';

  async function askAI(messages) {
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return (data && data.reply) || '';
    } catch (err) {
      console.warn('[chat] Netlify Function 不可用：', err);
      return '';
    }
  }

  /* ============ 1. 数据 ============ */
  const KEY = 'chat.contacts.v5';
  const esc = (s) => Miya.esc(s == null ? '' : s);
  const nowText = () => Miya.hhmm(new Date());

  const load = () => Miya.store.get(KEY, []);
  const save = (list) => Miya.store.set(KEY, list);
  const findContact = (list, id) => list.filter((c) => c.id === id)[0];

  /* ============ 2. 小工具 ============ */
  const initial = (name) => {
    const s = String(name || '?').trim();
    return s ? s.slice(0, 1) : '?';
  };

  function hash(s) {
    let h = 0;
    s = String(s || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  /* 头像灰度：三档，按 id 固定分配，同一个人每次都一样 */
  function faceOf(c) {
    const raw = String((c && c.cls) || '');
    if (/^is-[abc]$/.test(raw)) return raw;
    return 'is-' + 'abc'[hash(c && c.id) % 3];
  }

  function summary(c) {
    const list = c.messages || [];
    if (!list.length) return '还没有聊过';
    const m = list[list.length - 1];
    if (m.type === 'voice') return '[语音] ' + (m.dur || '') + '"';
    if (m.type === 'transfer') return '[转账] ' + m.amount;
    return m.text;
  }

  const lastTime = (c) => {
    const list = c.messages || [];
    return list.length ? list[list.length - 1].t : '';
  };

  function sorted(list) {
    return list.slice().sort((a, b) => {
      const am = (a.messages || []).length ? 1 : 0;
      const bm = (b.messages || []).length ? 1 : 0;
      if (bm !== am) return bm - am;
      return (b.ts || 0) - (a.ts || 0);
    });
  }

  function emptyBox(title, hint) {
    return [
      '<div class="oq-empty">',
      '  <div>' + esc(title) + '</div>',
      '  <div>' + esc(hint) + '</div>',
      '</div>'
    ].join('');
  }

  function avatar(c, extra) {
    return '<span class="oq-face ' + faceOf(c) + (extra ? ' ' + extra : '') + '">' +
      esc(initial(c ? c.name : '?')) + '</span>';
  }

  /* ============ 3. 三页骨架 ============ */
  let currentTab = 'chat';
  let newFrom = 'contacts';

  function enterFull() {
    const c = Miya.$('#app-view-container');
    if (c) c.classList.add('is-chat-full');
  }

  function headHTML(tab) {
    if (tab === 'chat') {
      return [
        '<header class="oq-head">',
        '  <span class="oq-face is-a">我</span>',
        '  <div class="oq-me">',
        '    <div class="oq-me-info">',
        '      <span class="oq-me-name">(^_^)<i class="oq-dot is-off"></i></span>',
        '      <span class="oq-me-state">离线</span>',
        '    </div>',
        '  </div>',
        '  <button class="oq-plus" type="button" data-new aria-label="添加联系人">' + plusIcon() + '</button>',
        '</header>'
      ].join('');
    }
    return [
      '<header class="oq-head">',
      '  <span class="oq-head-title">' + (tab === 'contacts' ? '联系人' : '动态') + '</span>',
      '  <button class="oq-plus" type="button" data-new aria-label="添加联系人">' + plusIcon() + '</button>',
      '</header>'
    ].join('');
  }

  function tabbarHTML(tab) {
    const item = (key, icon, label) =>
      '<button class="oq-tab' + (tab === key ? ' is-on' : '') + '" type="button" data-tab="' + key + '">' +
      icon + '<span>' + label + '</span></button>';
    return [
      '<nav class="oq-tabbar">',
      item('chat', msgIcon(), '消息'),
      item('contacts', contactIcon(), '联系人'),
      item('moments', starIcon(), '动态'),
      '</nav>'
    ].join('');
  }

  function shell(host) {
    enterFull();
    host.className = 'app-page oq-host';
    host.innerHTML = [
      '<div class="oq-app">',
      headHTML(currentTab),
      currentTab === 'chat'
        ? '<div class="oq-search" data-search>' + searchIcon() + '<span>搜索</span></div>'
        : '',
      '<div class="oq-body" data-list></div>',
      tabbarHTML(currentTab),
      '</div>'
    ].join('');

    Miya.$$('[data-tab]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentTab === btn.dataset.tab) return;
        currentTab = btn.dataset.tab;
        shell(host);
      });
    });

    host.querySelector('[data-new]').addEventListener('click', () => {
      newFrom = currentTab;
      location.hash = '#/app/chat/new';
    });

    const search = host.querySelector('[data-search]');
    if (search) search.addEventListener('click', () => Miya.toast('搜索还没接'));

    paint(host);
  }

  function paint(host) {
    const list = host.querySelector('[data-list]');
    if (!list) return;
    if (currentTab === 'moments') { momentsView(host, list); return; }
    if (currentTab === 'contacts') { contactsView(list); return; }
    chatView(list);
  }

  /* ---------- 3.1 消息 ---------- */
  function chatView(list) {
    const all = sorted(load());
    list.innerHTML = all.length
      ? all.map((c) => [
        '<button class="oq-item" type="button" data-open="' + esc(c.id) + '">',
        avatar(c),
        '  <span class="oq-item-main">',
        '    <span class="oq-item-top">',
        '      <span class="oq-item-name">' + esc(c.name) + '</span>',
        '      <span class="oq-item-time">' + esc(lastTime(c)) + '</span>',
        '    </span>',
        '    <span class="oq-item-sub">' + esc(summary(c)) + '</span>',
        '  </span>',
        '</button>'
      ].join('')).join('')
      : emptyBox('还没有聊天', '点右上角的 +，先加一个人');

    bindOpen(list);
  }

  /* ---------- 3.2 联系人 ---------- */
  function contactsView(list) {
    const all = load();
    list.innerHTML = all.length
      ? all.map((c) => [
        '<button class="oq-item" type="button" data-open="' + esc(c.id) + '">',
        avatar(c),
        '  <span class="oq-item-main">',
        '    <span class="oq-item-top">',
        '      <span class="oq-item-name">' + esc(c.name) + '</span>',
        '      <span class="oq-item-time">' + esc(lastTime(c)) + '</span>',
        '    </span>',
        '    <span class="oq-item-sub">' + esc(c.note || ((c.messages || []).length ? ('最近：' + summary(c)) : '这个人很安静，什么也没写')) + '</span>',
        '  </span>',
        '  <span class="oq-item-arrow">' + chevronRight() + '</span>',
        '</button>'
      ].join('')).join('')
      : emptyBox('还没有联系人', '点右上角的 +，进入新建联系人');

    bindOpen(list);
  }

  /* ---------- 3.3 动态 ---------- */
  function momentsView(host, list) {
    const all = [];
    list.classList.add('is-feed');
    load().forEach((c) => {
      (c.moments || []).forEach((m) => all.push({ who: c, m: m }));
    });
    all.sort((a, b) => (b.m.ts || 0) - (a.m.ts || 0));

    list.innerHTML = [
      '<div class="oq-feed">',
      '  <form class="oq-compose-card" data-post>',
      '    <input type="text" name="text" placeholder="这一刻想留下什么…" maxlength="120" autocomplete="off">',
      '    <button type="submit">发布</button>',
      '  </form>',
      all.length
        ? all.map((it) => postHTML(it.who, it.m)).join('')
        : emptyBox('还没有动态', '添加联系人之后，他发的东西会出现在这里'),
      '</div>'
    ].join('');

    Miya.$$('[data-like]', list).forEach((btn) => {
      btn.addEventListener('click', () => {
        const arr = load();
        const owner = findContact(arr, btn.dataset.who);
        if (!owner) return;
        const one = (owner.moments || []).filter((x) => x.id === btn.dataset.like)[0];
        if (!one) return;
        one.liked = !one.liked;
        one.likes += one.liked ? 1 : -1;
        save(arr);
        btn.classList.toggle('is-on', one.liked);
        btn.querySelector('span').textContent = one.likes;
      });
    });

    const form = list.querySelector('[data-post]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) { Miya.toast('先写点内容吧'); return; }

      const arr = load();
      if (!findContact(arr, 'me')) {
        arr.push({ id: 'me', name: '我', cls: 'is-a', note: '', messages: [], moments: [], ts: Date.now() });
      }
      findContact(arr, 'me').moments.unshift({
        id: 'my' + Date.now(),
        ts: Date.now(),
        time: '刚刚',
        text: text,
        likes: 0,
        liked: false
      });
      save(arr);
      Miya.toast('已发布');
      paint(host);
    });
  }

  function postHTML(who, m) {
    return [
      '<article class="oq-post">',
      '  <div class="oq-post-top">',
      '    <span class="oq-face ' + faceOf(who) + '">' + esc(initial(who.name)) + '</span>',
      '    <span class="oq-post-name">' + esc(who.name) + '</span>',
      '    <span class="oq-post-time">' + esc(m.time || '') + '</span>',
      '  </div>',
      '  <p class="oq-post-text">' + esc(m.text) + '</p>',
      m.system ? '' : [
        '  <div class="oq-post-foot">',
        '    <button class="oq-post-act' + (m.liked ? ' is-on' : '') + '" type="button" data-like="' + esc(m.id) + '" data-who="' + esc(who.id) + '">',
        heartIcon(),
        '      <span>' + (m.likes || 0) + '</span>',
        '    </button>',
        '  </div>'
      ].join(''),
      '</article>'
    ].join('');
  }

  function bindOpen(root) {
    Miya.$$('[data-open]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        location.hash = '#/app/chat/' + btn.dataset.open;
      });
    });
  }

  /* ============ 4. 新建联系人（独立页面） ============ */
  function newView(host) {
    enterFull();
    host.className = 'app-page oq-host';
    const pool = ['is-a', 'is-b', 'is-c'];
    const cls = pool[hash(String(Date.now())) % 3];

    host.innerHTML = [
      '<div class="oq-app oq-new">',
      '  <header class="oq-nav">',
      '    <button class="oq-nav-btn" type="button" data-cancel>取消</button>',
      '    <div class="oq-nav-mid"><span class="oq-nav-name">新建联系人</span></div>',
      '    <button class="oq-nav-btn is-end" type="button" data-save>保存</button>',
      '  </header>',
      '  <div class="oq-new-body">',
      '    <div class="oq-face oq-new-face ' + cls + '" data-preview>?</div>',
      '    <div class="oq-new-card">',
      '      <label class="oq-field-row"><span>昵称</span>',
      '        <input type="text" name="name" maxlength="12" placeholder="必填" autocomplete="off">',
      '      </label>',
      '      <label class="oq-field-row"><span>备注</span>',
      '        <input type="text" name="note" maxlength="18" placeholder="比如：哥哥" autocomplete="off">',
      '      </label>',
      '    </div>',
      '    <p class="oq-hint">保存之后，<b>消息</b>、<b>联系人</b>、<b>动态</b> 里都会出现这个人，点开就能开始聊天。</p>',
      '  </div>',
      '</div>'
    ].join('');

    const nameInput = host.querySelector('input[name="name"]');
    const noteInput = host.querySelector('input[name="note"]');
    const preview = host.querySelector('[data-preview]');
    const card = host.querySelector('.oq-new-card');

    nameInput.addEventListener('input', () => {
      preview.textContent = nameInput.value.trim() ? initial(nameInput.value.trim()) : '?';
    });

    setTimeout(() => nameInput.focus(), 60);

    host.querySelector('[data-cancel]').addEventListener('click', () => {
      currentTab = newFrom;
      location.hash = '#/app/chat';
    });

    function submit() {
      const name = nameInput.value.trim();
      if (!name) {
        card.classList.remove('oq-new-shake');
        void card.offsetWidth;
        card.classList.add('oq-new-shake');
        Miya.toast('先写个昵称吧');
        nameInput.focus();
        return;
      }
      const arr = load();
      if (arr.some((c) => c.name === name)) { Miya.toast('已经有这个人了'); return; }

      arr.push({
        id: 'c' + Date.now(),
        name: name,
        note: noteInput.value.trim(),
        cls: cls,
        online: true,
        ts: Date.now(),
        messages: [],
        moments: [{
          id: 'sys' + Date.now(),
          ts: Date.now(),
          time: '刚刚',
          text: '加入了小手机',
          system: true,
          likes: 0,
          liked: false
        }]
      });
      save(arr);
      Miya.toast('已添加 ' + name);
      currentTab = 'contacts';
      location.hash = '#/app/chat';
    }

    host.querySelector('[data-save]').addEventListener('click', submit);
    host.querySelectorAll('input').forEach((el) => {
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    });
  }

  /* ============ 5. 对话框 ============ */
  function threadView(host, id) {
    enterFull();
    const c = findContact(load(), id);
    if (!c) { location.hash = '#/app/chat'; return; }

    host.className = 'app-page oq-host';
    host.innerHTML = [
      '<div class="oq-app oq-thread">',
      '  <header class="oq-nav">',
      '    <button class="oq-nav-btn" type="button" data-back aria-label="返回">' + chevronLeft() + '</button>',
      '    <div class="oq-nav-mid">',
      '      <span class="oq-nav-name">' + esc(c.name) + '</span>',
      '      <span class="oq-nav-state"><i class="oq-dot' + (c.online === false ? ' is-off' : '') + '"></i>' + (c.online === false ? '离线' : '在线') + '</span>',
      '    </div>',
      '    <button class="oq-nav-btn is-end" type="button" data-menu aria-label="更多">' + menuIcon() + '</button>',
      '  </header>',
      '  <div class="oq-log" data-log></div>',
      '  <div class="oq-compose">',
      '    <form class="oq-field" data-form>',
      '      <input type="text" name="text" placeholder="发消息…" autocomplete="off" maxlength="200">',
      '      <button class="oq-send" type="submit" aria-label="发送">' + sendIcon() + '</button>',
      '    </form>',
      '    <div class="oq-tools">',
      '      <button class="oq-tool" type="button" data-tool="语音" aria-label="语音">' + micIcon() + '</button>',
      '      <button class="oq-tool" type="button" data-tool="图片" aria-label="图片">' + imageIcon() + '</button>',
      '      <button class="oq-tool" type="button" data-tool="相机" aria-label="相机">' + cameraIcon() + '</button>',
      '      <button class="oq-tool" type="button" data-tool="表情" aria-label="表情">' + stickerIcon() + '</button>',
      '      <button class="oq-tool" type="button" data-tool="更多" aria-label="更多">' + plusCircle() + '</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');

    const log = host.querySelector('[data-log]');

    function renderLog() {
      const fresh = findContact(load(), id);
      if (!fresh) return;
      const msgs = fresh.messages || [];
      const parts = [];
      if (!msgs.length) {
        parts.push('<div class="oq-day">还没有消息，说点什么吧</div>');
      } else {
        parts.push('<div class="oq-day">今天</div>');
        let prev = null;
        msgs.forEach((m) => {
          if (prev && gapMinutes(prev, m.t) >= 10) parts.push('<div class="oq-day">' + esc(m.t) + '</div>');
          parts.push(rowHTML(fresh, m));
          prev = m.t;
        });
      }
      log.innerHTML = parts.join('');
      log.scrollTop = log.scrollHeight;
    }

    host.querySelector('[data-back]').addEventListener('click', () => {
      currentTab = 'chat';
      location.hash = '#/app/chat';
    });

    host.querySelector('[data-menu]').addEventListener('click', () => {
      Miya.toast('聊天设置还没接');
    });

    Miya.$$('[data-tool]', host).forEach((btn) => {
      btn.addEventListener('click', () => Miya.toast(btn.dataset.tool + '功能正在做'));
    });

    log.addEventListener('click', (e) => {
      const voice = e.target.closest('[data-voice]');
      if (voice) Miya.toast('语音 ' + voice.dataset.voice + '" · 播放中…');
    });

    const form = host.querySelector('[data-form]');
    let sending = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;

      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) return;

      const arr = load();
      const target = findContact(arr, id);
      if (!target) return;
      target.messages.push({ from: 'me', type: 'text', text: text, t: nowText() });
      target.ts = Date.now();
      save(arr);
      input.value = '';
      renderLog();

      if (!target.auto) return;

      sending = true;
      const typing = document.createElement('div');
      typing.className = 'oq-row them';
      typing.innerHTML = avatar(target) +
        '<div class="oq-cell"><div class="oq-bubble">对方正在输入…</div></div>';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;

      const history = target.messages.slice(-12).map((m) => ({
        role: m.from === 'me' ? 'user' : 'assistant',
        content: m.type === 'text' ? m.text : ('[' + m.type + ']')
      }));
      const reply = await askAI(history);
      sending = false;

      if (typing.parentNode) typing.parentNode.removeChild(typing);
      if (!document.body.contains(log)) return;

      if (!reply) { Miya.toast('对方还没上线'); return; }

      const arr2 = load();
      const target2 = findContact(arr2, id);
      if (!target2) return;
      target2.messages.push({ from: 'them', type: 'text', text: reply, t: nowText() });
      target2.ts = Date.now();
      save(arr2);
      renderLog();
    });

    renderLog();
  }

  function rowHTML(c, m) {
    const side = m.from === 'me' ? 'me' : 'them';
    const ava = side === 'me'
      ? '<span class="oq-face is-a">我</span>'
      : avatar(c);

    let inner = '';
    if (m.type === 'voice') {
      inner = [
        '<div class="oq-bubble is-voice" data-voice="' + esc(m.dur) + '" style="min-width:' + Math.min(200, 90 + (m.dur || 0) * 5) + 'px">',
        '  <span class="oq-wave">' + '<i></i>'.repeat(6) + '</span>',
        '  <span class="oq-dur">' + esc(m.dur) + '"</span>',
        '</div>'
      ].join('');
    } else if (m.type === 'transfer') {
      inner = [
        '<div class="oq-bubble is-transfer">',
        '  <span class="oq-tr-icon">' + bankIcon() + '</span>',
        '  <span class="oq-tr-body">',
        '    <span class="oq-tr-title">' + esc(m.note || '转账') + '</span>',
        '    <span class="oq-tr-amt">' + esc(m.amount) + '</span>',
        '  </span>',
        '</div>'
      ].join('');
    } else {
      const en = /^[\x20-\x7E]+$/.test(m.text || '');
      inner = '<div class="oq-bubble' + (en ? ' is-en' : '') + '">' + esc(m.text) + '</div>';
    }

    return [
      '<div class="oq-row ' + side + '">',
      ava,
      '  <div class="oq-cell">',
      inner,
      '  </div>',
      '</div>'
    ].join('');
  }

  function gapMinutes(a, b) {
    const pa = String(a || '').split(':');
    const pb = String(b || '').split(':');
    if (pa.length < 2 || pb.length < 2) return 0;
    const d = ((+pb[0]) * 60 + (+pb[1])) - ((+pa[0]) * 60 + (+pa[1]));
    return d < 0 ? 0 : d;
  }

  /* ============ 6. 图标 ============ */
  const S = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';

  const chevronLeft = () => S('<path d="M15 4.5 7.5 12 15 19.5"/>');
  const chevronRight = () => S('<path d="M9.5 5 16 12l-6.5 7"/>');
  const plusIcon = () => S('<path d="M12 5v14M5 12h14"/>');
  const plusCircle = () => S('<circle cx="12" cy="12" r="8.6"/><path d="M12 8.4v7.2M8.4 12h7.2"/>');
  const searchIcon = () => S('<circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.6 15.6 4 4"/>');
  const menuIcon = () => S('<path d="M4 7h16M4 12h16M4 17h16"/>');
  const sendIcon = () => S('<path d="M5 12h13M12.5 6.5 18.5 12l-6 5.5"/>');
  const msgIcon = () => S('<path d="M20 12.3c0 3.6-3.6 6.5-8 6.5-.9 0-1.8-.1-2.6-.4L5.2 20l1.1-3.1C5 15.6 4 14.1 4 12.3 4 8.7 7.6 5.8 12 5.8s8 2.9 8 6.5z"/>');
  const contactIcon = () => S('<circle cx="12" cy="8.6" r="3.8"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>');
  const starIcon = () => '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="m12 3.6 2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.6 6.8 19.5 8 13.7l-4.4-4 5.9-.7z"/></svg>';
  const heartIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.4-4.6-7.4-9.3A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.4 2.7C19.4 15.4 12 20 12 20z"/></svg>';
  const micIcon = () => S('<rect x="9" y="3.2" width="6" height="10.6" rx="3"/><path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21"/>');
  const imageIcon = () => S('<rect x="3.4" y="4.8" width="17.2" height="14.4" rx="2.6"/><circle cx="8.8" cy="9.6" r="1.5"/><path d="m4.6 17.2 5-5 3.4 3.4 2.2-2.2 4.2 4.2"/>');
  const cameraIcon = () => S('<path d="M4.4 8.6h2.6l1.4-2.2h7.2l1.4 2.2h2.6a1.6 1.6 0 0 1 1.6 1.6v7.4a1.6 1.6 0 0 1-1.6 1.6H4.4a1.6 1.6 0 0 1-1.6-1.6v-7.4a1.6 1.6 0 0 1 1.6-1.6z"/><circle cx="12" cy="13.8" r="3.1"/>');
  const stickerIcon = () => S('<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.2"/><path d="M8.4 10.2h.01M15.6 10.2h.01"/><path d="M8.8 14.6c.9 1 1.9 1.5 3.2 1.5s2.3-.5 3.2-1.5"/>');
  const bankIcon = () => S('<rect x="3" y="6" width="18" height="12" rx="2.4"/><path d="M3 10.4h18M6.6 14.6h3.2"/>');

  /* ============ 7. 注册 ============ */
  Miya.register({
    id: 'chat',
    name: '聊天',
    icon: 'chat',
    subtitle: '消息 · 联系人 · 动态',
    render(host, ctx) {
      const param = ctx && ctx.param ? ctx.param : '';
      if (param === 'new') { newView(host); return; }
      if (param) { threadView(host, param); return; }
      shell(host);
    }
  });

  Miya.askAI = askAI;
})();
