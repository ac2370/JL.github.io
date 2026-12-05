/* =========================================================================
 * js/theater.js — 剧场 / 小剧场
 *
 * 一场戏是一个独立会话，不写进普通聊天，也不出现在联系人对话框里。
 * 演完可以把这一场收成一段回忆，落成角色名下的一篇日记（kind: 'theater'）。
 *
 * 存储：IndexedDB miya_theater_v1 / sessions
 * 模型：复用 Miya.askAI → /.netlify/functions/chat（就是设置里那套对话接口）
 * ========================================================================= */
(function () {
  'use strict';

  var Miya = window.Miya;
  if (!Miya || !Miya.register) return;

  var esc = Miya.esc || function (s) { return String(s == null ? '' : s); };
  var CONTACT_KEY = 'chat.contacts.v5';
  var WD = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  /* ======================= 图标 ======================= */
  function svg(d, w) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.6) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var IC = {
    back: svg('<path d="M15 5 8 12l7 7"/>', 2),
    more: svg('<circle cx="5.6" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="18.4" cy="12" r="1.35" fill="currentColor" stroke="none"/>'),
    send: svg('<path d="M5 12h13M12.5 6.5 18.5 12l-6 5.5"/>', 1.9),
    play: svg('<path d="M8.6 5.4v13.2L19 12z"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 1.9),
    restart: svg('<path d="M4.8 9.6A8 8 0 1 1 12 20a7.9 7.9 0 0 1-5.9-2.6"/><path d="M4.4 4.8v5h5"/>'),
    flag: svg('<path d="M6.4 20V4.6"/><path d="M6.4 5.4h10.8l-1.9 3.5 1.9 3.5H6.4"/>'),
    book: svg('<path d="M4.6 5.4A1.8 1.8 0 0 1 6.4 3.6H19v16.8H6.4a1.8 1.8 0 0 0-1.8 1.8z"/><path d="M4.6 17.4h14.4"/>'),
    arrow: svg('<path d="M9.5 5 16 12l-6.5 7"/>')
  };

  /* ======================= 时间 ======================= */
  function pad(n) { return String(n).padStart(2, '0'); }
  function dt(t) { return new Date(t || Date.now()); }
  function hm(t) { var d = dt(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dayLabel(t) {
    var now = Date.now();
    var d = dt(t), n = dt(now);
    var same = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
    if (same) return '今天 ' + hm(t);
    var y = new Date(now); y.setDate(y.getDate() - 1);
    if (d.getFullYear() === y.getFullYear() && d.getMonth() === y.getMonth() && d.getDate() === y.getDate()) {
      return '昨天 ' + hm(t);
    }
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  /* ======================= 存储 ======================= */
  var DB_NAME = 'miya_theater_v1';
  var STORE = 'sessions';
  var dbP = null;

  function openDB() {
    if (dbP) return dbP;
    dbP = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('浏览器不支持本地剧场')); return; }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var d = e.target.result;
        if (!d.objectStoreNames.contains(STORE)) {
          var s = d.createObjectStore(STORE, { keyPath: 'id' });
          s.createIndex('u', 'u', { unique: false });
        }
      };
      req.onsuccess = function () { res(req.result); };
      req.onerror = function () { rej(req.error || new Error('打开剧场失败')); };
    });
    return dbP;
  }
  function allRec() {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(STORE, 'readonly');
        var r = t.objectStore(STORE).getAll();
        r.onsuccess = function () { res(r.result || []); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function putRec(rec) {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(STORE, 'readwrite');
        var req = t.objectStore(STORE).put(rec);
        req.onsuccess = function () { res(rec); };
        req.onerror = function () { rej(req.error); };
      });
    });
  }
  function delRec(id) {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(STORE, 'readwrite');
        var req = t.objectStore(STORE).delete(id);
        req.onsuccess = function () { res(); };
        req.onerror = function () { rej(req.error); };
      });
    });
  }
  function newId() {
    return 'th' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ======================= 联系人 ======================= */
  function contacts() {
    return (Miya.store.get(CONTACT_KEY, []) || []).map(function (c) {
      return {
        id: c.id,
        name: c.name || '未命名',
        persona: (c.persona || '') + (c.personality ? '\n' + c.personality : ''),
        avatar: c.avatar || ''
      };
    });
  }
  function charOf(id) {
    var all = contacts();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function meName() {
    var m = Miya.settings && Miya.settings.get ? Miya.settings.get() : null;
    if (m && m.name) return m.name;
    try {
      var s = Miya.store.get('settings.v1', null) || {};
      if (s.name) return s.name;
    } catch (e) { /* 忽略 */ }
    return '我';
  }

  /* ======================= 剧本 ======================= */
  var PLAYS = [
    {
      id: 'rain',
      title: '雨夜便利店',
      subtitle: '十一点半，只剩你们俩和关东煮',
      lead: '雨',
      tags: ['夜色', '两个人'],
      turns: 0,
      opening: [
        '十一点半，便利店的自动门在你身后合上。',
        '外面的雨大得不讲道理，玻璃上全是水痕。关东煮的锅在小声咕嘟，头顶有一根灯管在闪。',
        '{{char}} 就坐在靠窗那排高脚凳上，手里捏着一罐还没开的汽水，看见你进来也没有很意外的样子。'
      ].join('\n\n'),
      instruction: [
        '场景：深夜的二十四小时便利店，外面下着大雨，没有别的客人。',
        '你和对方在这里碰上了，谁也没有急着走。',
        '节奏慢一些，靠小动作和环境推进：关东煮的热气、门口的风铃、玻璃上的水痕、手边的东西。',
        '你可以主动开口，也可以先沉默一会儿再说话。不要急着把话说透。'
      ].join('\n'),
      contract: [
        '每次 150~400 字。',
        '用 *星号* 包住动作、神态、环境，例如：*她把汽水罐贴在脸颊上*。',
        '人物对话直接写，不加额外标记。',
        '只写这一轮发生的事：不要总结，不要替对方说话、替对方做决定，不要问「你想怎么做」。'
      ].join('\n'),
      summary: '把这一场戏收成一段回忆，150 字以内，第一人称，只写你记住的那几个瞬间。'
    },
    {
      id: 'train',
      title: '末班地铁',
      subtitle: '车厢空了，只剩对面那个人',
      lead: '末',
      tags: ['深夜', '沉默'],
      turns: 0,
      opening: [
        '末班地铁，车厢里只剩下你们两个人。',
        '报站的女声刚刚念过一个你从没下过的站名。窗外的隧道一格一格往后退，灯光扫过来又扫过去。',
        '{{char}} 坐在你斜对面，背包放在脚边，一直在看手机，屏幕的光把脸照得有点白。'
      ].join('\n\n'),
      instruction: [
        '场景：深夜的末班地铁，一节空车厢。',
        '两个人一开始并不打算交谈，但这段路很长，安静本身会把人推到一起。',
        '用车厢里的细节推进：报站声、灯光、扶手、车窗倒影、对面人的小动作。',
        '话可以说得很少，停顿和眼神也算剧情。'
      ].join('\n'),
      contract: [
        '每次 150~400 字。',
        '用 *星号* 包住动作、神态、环境。',
        '人物对话直接写，不加额外标记。',
        '只写这一轮发生的事，不要总结，不要替对方说话，不要问「你想怎么做」。'
      ].join('\n'),
      summary: '把这一场戏收成一段回忆，150 字以内，第一人称，只写你记住的那几个瞬间。'
    },
    {
      id: 'bookshop',
      title: '旧书店的下午',
      subtitle: '一场雨把你们困在书架之间',
      lead: '旧',
      tags: ['下午', '旧物'],
      turns: 0,
      opening: [
        '雨是突然下的，没有一点预兆。',
        '你躲进街角这家旧书店的时候，头发已经湿了。店里比外面暗，有一股纸张受潮的味道，书架顶到天花板，过道窄得只能侧身。',
        '{{char}} 在最里面那排，正踮脚去够最高一层，听见门上的铃铛才回过头。'
      ].join('\n\n'),
      instruction: [
        '场景：街角一家旧书店，下午，外面下着大雨，短时间内谁都走不了。',
        '书架之间很窄，说话自然会放轻。',
        '用书和光线推进剧情：书脊上的字、翻页的声音、天窗外面的雨、灰尘在光里飘。',
        '可以让某一本书成为两个人的借口。'
      ].join('\n'),
      contract: [
        '每次 150~400 字。',
        '用 *星号* 包住动作、神态、环境。',
        '人物对话直接写，不加额外标记。',
        '只写这一轮发生的事，不要总结，不要替对方说话，不要问「你想怎么做」。'
      ].join('\n'),
      summary: '把这一场戏收成一段回忆，150 字以内，第一人称，只写你记住的那几个瞬间。'
    }
  ];

  function playOf(id) {
    for (var i = 0; i < PLAYS.length; i++) if (PLAYS[i].id === id) return PLAYS[i];
    return PLAYS[0];
  }

  /* ======================= 状态 ======================= */
  var S = {
    page: 'home',      // home | scene
    sessions: [],
    session: null,
    input: '',
    busy: '',
    ov: '',            // '' | 'pick' | 'menu' | 'ask'
    pickPlay: null,
    ask: null
  };

  var hostEl = null;

  function loadAll() {
    return allRec().then(function (rows) {
      S.sessions = (rows || []).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    });
  }

  function liveSessions() {
    return S.sessions.filter(function (s) { return s.status === 'active'; });
  }
  function sessionById(id) {
    for (var i = 0; i < S.sessions.length; i++) if (S.sessions[i].id === id) return S.sessions[i];
    return null;
  }

  /* ======================= 渲染工具 ======================= */
  function rich(text) {
    var s = esc(String(text || ''));
    s = s.replace(/\*([^*\n]{1,80})\*/g, '<em class="th-act">$1</em>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }

  function avatarOf(name) {
    return esc(String(name || '?').trim().slice(0, 1) || '?');
  }

  function turnsOf(s) {
    return s.msgs.filter(function (m) { return m.role === 'char'; }).length;
  }

  /* ======================= 首页 ======================= */
  function homeHTML() {
    var live = liveSessions();
    var head = [
      '<header class="th-head">',
      '  <button class="th-quit" type="button" data-quit aria-label="返回桌面">' + IC.back + '</button>',
      '  <div class="th-head-l">',
      '    <h1>剧场</h1>',
      '    <p>' + (live.length ? live.length + ' 场在演' : '挑一部，开场') + '</p>',
      '  </div>',
      '</header>'
    ].join('');

    var liveHTML = '';
    if (live.length) {
      liveHTML = [
        '<div class="th-sec">正在演</div>',
        live.slice(0, 4).map(function (s) {
          var p = playOf(s.playId);
          return [
            '<button class="th-live" type="button" data-continue="' + esc(s.id) + '">',
            '  <span class="th-live-bar"></span>',
            '  <span class="th-live-main">',
            '    <span class="th-live-top">',
            '      <b>《' + esc(p.title) + '》</b>',
            '      <i>第 ' + (turnsOf(s) + 1) + ' 轮</i>',
            '    </span>',
            '    <span class="th-live-sub">和 ' + esc(s.charName) + ' · ' + esc(dayLabel(s.updatedAt)) + '</span>',
            '  </span>',
            '  <span class="th-live-go">' + IC.arrow + '</span>',
            '</button>'
          ].join('');
        }).join('')
      ].join('');
    }

    var list = [
      '<div class="th-sec">剧单</div>',
      '<div class="th-plays">',
      PLAYS.map(function (p) {
        return [
          '<button class="th-play" type="button" data-play="' + esc(p.id) + '">',
          '  <span class="th-cover"><span>' + esc(p.lead) + '</span></span>',
          '  <span class="th-play-main">',
          '    <b>' + esc(p.title) + '</b>',
          '    <em>' + esc(p.subtitle) + '</em>',
          '    <span class="th-tags">' + p.tags.map(function (t) { return '<i>#' + esc(t) + '</i>'; }).join('') + '</span>',
          '  </span>',
          '</button>'
        ].join('');
      }).join(''),
      '</div>'
    ].join('');

    return [
      '<div class="th-app">',
      head,
      '<div class="th-scroll">',
      liveHTML,
      list,
      '<div class="th-foot">每场戏独立存档，不会写进聊天记录。</div>',
      '</div>',
      S.ov ? overlayHTML() : '',
      '</div>'
    ].join('');
  }

  /* ======================= 选角色层 ======================= */
  function overlayHTML() {
    if (S.ov === 'pick') {
      var p = S.pickPlay || PLAYS[0];
      var cs = contacts();
      var rows = cs.length
        ? cs.map(function (c) {
          return [
            '<button class="th-pick-row" type="button" data-cast="' + esc(c.id) + '">',
            '  <span class="th-pick-face">' + avatarOf(c.name) + '</span>',
            '  <span class="th-pick-txt">',
            '    <b>' + esc(c.name) + '</b>',
            '    <em>' + (c.persona ? '有人设，可以直接入戏' : '还没写人设，也能演') + '</em>',
            '  </span>',
            '</button>'
          ].join('');
        }).join('')
        : '<p class="th-pick-empty">还没有联系人。先在聊天里建一个人，再回来开场。</p>';

      return [
        '<div class="th-dim" data-close-ov></div>',
        '<div class="th-sheet">',
        '  <div class="th-grab"></div>',
        '  <div class="th-sheet-head">',
        '    <b>谁演《' + esc(p.title) + '》</b>',
        '    <em>选一个人，TA 会带着自己的人设入戏</em>',
        '  </div>',
        '  <div class="th-pick-list">' + rows + '</div>',
        '  <button class="th-sheet-cancel" type="button" data-close-ov>取消</button>',
        '</div>'
      ].join('');
    }

    if (S.ov === 'menu') {
      var s = S.session;
      return [
        '<div class="th-dim" data-close-ov></div>',
        '<div class="th-sheet">',
        '  <div class="th-grab"></div>',
        '  <button class="th-row" type="button" data-act="end"><span class="th-row-ic">' + IC.flag + '</span><span class="th-row-tt">结束这场<em>收成一段回忆，写进 TA 的日记</em></span></button>',
        '  <button class="th-row" type="button" data-act="restart"><span class="th-row-ic">' + IC.restart + '</span><span class="th-row-tt">重新开始<em>保留已写的日记，这场从头演</em></span></button>',
        '  <button class="th-row" type="button" data-act="leave"><span class="th-row-ic">' + IC.book + '</span><span class="th-row-tt">先放着<em>回到剧场，下次接着演</em></span></button>',
        '  <button class="th-sheet-cancel" type="button" data-close-ov>取消</button>',
        '</div>'
      ].join('');
    }

    if (S.ov === 'ask') {
      var a = S.ask || {};
      return [
        '<div class="th-dim"></div>',
        '<div class="th-ask">',
        '  <p>' + esc(a.text || '') + '</p>',
        '  <div class="th-ask-btns">',
        '    <button type="button" data-ask-no>再说</button>',
        '    <button type="button" class="is-danger" data-ask-yes>' + esc(a.ok || '确定') + '</button>',
        '  </div>',
        '</div>'
      ].join('');
    }

    return '';
  }

  /* ======================= 场景 ======================= */
  function sceneHTML() {
    var s = S.session;
    var p = playOf(s.playId);
    var turns = turnsOf(s);

    var msgs = s.msgs.map(function (m) {
      if (m.role === 'system') {
        return '<div class="th-open">' + rich(m.text) + '</div>';
      }
      if (m.role === 'me') {
        return [
          '<div class="th-line is-me">',
          '  <div class="th-bub">' + rich(m.text) + '</div>',
          '</div>'
        ].join('');
      }
      return [
        '<div class="th-line is-char">',
        '  <span class="th-face">' + avatarOf(s.charName) + '</span>',
        '  <div class="th-bub">' + rich(m.text) + '</div>',
        '</div>'
      ].join('');
    }).join('');

    var busy = S.busy
      ? '<div class="th-line is-char"><span class="th-face">' + avatarOf(s.charName) + '</span><div class="th-bub is-typing"><i></i><i></i><i></i></div></div>'
      : '';

    return [
      '<div class="th-app th-scene">',
      '  <header class="th-top">',
      '    <button class="th-top-btn" type="button" data-back aria-label="返回">' + IC.back + '</button>',
      '    <div class="th-top-mid">',
      '      <b>《' + esc(p.title) + '》</b>',
      '      <em>' + esc(s.charName) + ' · 第 ' + (turns + 1) + ' 轮</em>',
      '    </div>',
      '    <button class="th-top-btn" type="button" data-menu aria-label="更多">' + IC.more + '</button>',
      '  </header>',
      '  <div class="th-stage" data-stage>',
      msgs,
      busy,
      '  </div>',
      '  <div class="th-bar">',
      '    <textarea class="th-input" data-input rows="1" placeholder="写下你这一步做什么…">' + esc(S.input) + '</textarea>',
      '    <button class="th-send" type="button" data-send' + (S.input.trim() && !S.busy ? '' : ' disabled') + '>' + IC.send + '</button>',
      '  </div>',
      S.ov ? overlayHTML() : '',
      '</div>'
    ].join('');
  }

  function paint() {
    if (!hostEl) return;
    hostEl.innerHTML = S.page === 'scene' ? sceneHTML() : homeHTML();
    bind();
    if (S.page === 'scene') {
      var stage = hostEl.querySelector('[data-stage]');
      if (stage) stage.scrollTop = stage.scrollHeight;
      var ta = hostEl.querySelector('[data-input]');
      if (ta && !S.busy) {
        var n = ta.value.length;
        try { ta.setSelectionRange(n, n); } catch (e) { /* 忽略 */ }
      }
    }
  }

  /* ======================= 模型 ======================= */
  function errText(r) {
    var e = (r && r.error) || '';
    if (e === 'not_configured') return '还没配对话接口，先去设置里填';
    if (e === 'timeout' || e === 'http_504') return '想太久了，再来一次';
    if (e === 'upstream_unreachable' || e === 'offline') return '连不上接口，检查一下网络';
    if (r && r.message) return String(r.message).slice(0, 48);
    return '没接上，再试一次';
  }

  function askOnce(messages, opts) {
    if (typeof Miya.askAI !== 'function') {
      return Promise.reject(new Error('NO_CHAT'));
    }
    return Miya.askAI(messages, opts || {}).then(function (r) {
      if (!r || r.error) throw new Error(errText(r));
      var t = String(r.reply || '').trim();
      if (!t) throw new Error('模型没说话');
      return t;
    });
  }

  function sceneSystem(s) {
    var c = charOf(s.charId);
    var p = playOf(s.playId);
    var bits = [];
    bits.push('你在扮演「' + s.charName + '」，现在和「' + s.userName + '」一起演一场戏。这不是聊天，是演。');
    if (c && c.persona) bits.push('【人设】\n' + c.persona);
    bits.push('【剧名】《' + p.title + '》');
    bits.push('【剧情指令】\n' + p.instruction);
    bits.push('【输出契约】\n' + p.contract);
    return bits.join('\n\n');
  }

  function sceneMessages(s) {
    var out = [{ role: 'system', content: sceneSystem(s) }];

    var real = s.msgs.filter(function (m) { return m.role !== 'system'; });
    var opening = s.msgs.filter(function (m) { return m.role === 'system'; })[0];

    if (opening) out.push({ role: 'user', content: '【开场】\n' + opening.text });

    /* 只带最近 20 条，前端先裁一遍，别指望函数那边兜底 */
    real.slice(-20).forEach(function (m) {
      out.push({ role: m.role === 'char' ? 'assistant' : 'user', content: m.text });
    });

    if (out[out.length - 1].role === 'assistant') {
      out.push({ role: 'user', content: '（继续演，接着往下走。）' });
    }
    return out;
  }

  function askScene(s) {
    return askOnce(sceneMessages(s), { temperature: 0.85, maxTokens: 900 });
  }

  /* ======================= 开场 ======================= */
  function startSession(playId, charId) {
    var p = playOf(playId);
    var c = charOf(charId);
    if (!c) { Miya.toast('找不到这个人'); return; }

    /* 同一部戏、同一个角色已经有一场没演完：直接接着演，别开第二场 */
    for (var i = 0; i < S.sessions.length; i++) {
      var x = S.sessions[i];
      if (x.playId === p.id && x.charId === c.id && x.status === 'active') {
        resume(x.id);
        return;
      }
    }

    var now = Date.now();
    var s = {
      id: newId(),
      playId: p.id,
      playTitle: p.title,
      charId: c.id,
      charName: c.name,
      userName: meName(),
      status: 'active',
      msgs: [{
        role: 'system',
        text: String(p.opening).replace(/\{\{char\}\}/g, c.name),
        ts: now
      }],
      summary: '',
      startedAt: now,
      updatedAt: now,
      endedAt: 0
    };

    S.session = s;
    S.page = 'scene';
    S.input = '';
    S.ov = '';
    S.busy = '';
    paint();

    putRec(s).then(function () {
      S.sessions.unshift(s);
      runTurn(s);
    }).catch(function () {
      Miya.toast('存档失败，这场可能留不住');
      runTurn(s);
    });
  }

  /* ======================= 一轮 ======================= */
  function runTurn(s) {
    S.busy = '正在入戏…';
    paint();

    askScene(s).then(function (text) {
      s.msgs.push({ role: 'char', text: text, ts: Date.now() });
      s.updatedAt = Date.now();
      S.busy = '';
      paint();
      return putRec(s);
    }).catch(function (err) {
      S.busy = '';
      paint();
      if (err && err.message === 'NO_CHAT') { Miya.toast('聊天模块没加载，剧场用不了'); return; }
      Miya.toast(err && err.message ? err.message : '没接上，再试一次');
    });
  }

  function sendAction() {
    var s = S.session;
    if (!s || S.busy) return;
    var t = String(S.input || '').trim();
    if (!t) { Miya.toast('先写下你要做什么'); return; }

    s.msgs.push({ role: 'me', text: t, ts: Date.now() });
    s.updatedAt = Date.now();
    S.input = '';
    S.busy = s.charName + ' 正在想…';
    paint();

    putRec(s).then(function () {
      return askScene(s);
    }).then(function (text) {
      s.msgs.push({ role: 'char', text: text, ts: Date.now() });
      s.updatedAt = Date.now();
      S.busy = '';
      paint();
      return putRec(s);
    }).catch(function (err) {
      /* 没接上就把这一句退回去，别留半场 */
      var last = s.msgs[s.msgs.length - 1];
      if (last && last.role === 'me') s.msgs.pop();
      S.input = t;
      S.busy = '';
      paint();
      Miya.toast(err && err.message ? err.message : '没接上，再试一次');
    });
  }

  /* ======================= 结束 ======================= */
  function ask(text, okText, onOk) {
    S.ask = { text: text, ok: okText, onOk: onOk };
    S.ov = 'ask';
    paint();
  }

  function endScene() {
    var s = S.session;
    if (!s || S.busy) return;
    var p = playOf(s.playId);
    var body = s.msgs.filter(function (m) { return m.role !== 'system'; });
    if (!body.length) { Miya.toast('还没演，先写一句吧'); return; }

    S.ov = '';
    S.busy = '正在收场…';
    paint();

    var transcript = body.map(function (m) {
      return (m.role === 'me' ? s.userName : s.charName) + '：' + m.text;
    }).join('\n');

    var c = charOf(s.charId);
    var msgs = [
      {
        role: 'system',
        content: '你在扮演「' + s.charName + '」。' + (c && c.persona ? '你的人设：' + c.persona + '\n' : '') +
          '刚才你和「' + s.userName + '」演完了一场叫《' + p.title + '》的戏。\n' + p.summary + '\n只输出正文，不要标题，不要引号。'
      },
      { role: 'user', content: '这是刚才那一场：\n\n' + transcript + '\n\n现在写这段回忆。' }
    ];

    askOnce(msgs, { temperature: 0.35, maxTokens: 600 }).then(function (text) {
      s.summary = text;
      s.status = 'ended';
      s.endedAt = Date.now();
      s.updatedAt = Date.now();
      return putRec(s).then(function () { return writeDiary(s, text); });
    }).then(function (written) {
      S.busy = '';
      S.page = 'home';
      S.session = null;
      return loadAll().then(function () {
        paint();
        Miya.toast(written ? '收好了，写进 ' + written + ' 的日记里了' : '这场收好了');
      });
    }).catch(function (err) {
      S.busy = '';
      paint();
      Miya.toast(err && err.message ? err.message : '收场没成功，再试一次');
    });
  }

  /* 写成角色名下的一篇日记；日记模块不在就只留在这场里 */
  function writeDiary(s, text) {
    if (!Miya.Diary || typeof Miya.Diary.add !== 'function') return Promise.resolve(false);
    var p = playOf(s.playId);
    return Miya.Diary.add({
      title: '《' + p.title + '》',
      body: text,
      charId: s.charId,
      charName: s.charName,
      tags: ['剧场'],
      kind: 'theater'
    }).then(function () { return s.charName; }).catch(function () { return false; });
  }

  /* ======================= 交互 ======================= */
  function openPick(playId) {
    S.pickPlay = playOf(playId);
    S.ov = 'pick';
    paint();
  }

  function resume(id) {
    var s = sessionById(id);
    if (!s) { Miya.toast('这场找不到了'); return; }
    S.session = s;
    S.page = 'scene';
    S.input = '';
    S.ov = '';
    S.busy = '';
    paint();
    /* 只有开场白、还没有第一句台词：补一次 */
    var hasLine = s.msgs.some(function (m) { return m.role !== 'system'; });
    if (!hasLine) runTurn(s);
  }

  function restart() {
    var s = S.session;
    if (!s) return;
    var p = playOf(s.playId);
    var c = charOf(s.charId);
    var now = Date.now();
    S.ov = '';
    s.msgs = [{
      role: 'system',
      text: String(p.opening).replace(/\{\{char\}\}/g, s.charName),
      ts: now
    }];
    s.status = 'active';
    s.summary = '';
    s.endedAt = 0;
    s.updatedAt = now;
    S.page = 'scene';
    S.input = '';
    paint();
    putRec(s).then(function () { runTurn(s); });
  }

  function bind() {
    var root = hostEl;
    if (!root) return;

    /* 剧单 → 选角色 */
    Miya.$$('[data-play]', root).forEach(function (b) {
      b.addEventListener('click', function () { openPick(b.dataset.play); });
    });

    /* 继续一场 */
    Miya.$$('[data-continue]', root).forEach(function (b) {
      b.addEventListener('click', function () { resume(b.dataset.continue); });
    });

    /* 选角色 → 开场 */
    Miya.$$('[data-cast]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        if (!S.pickPlay) return;
        startSession(S.pickPlay.id, b.dataset.cast);
      });
    });

    /* 关层 */
    Miya.$$('[data-close-ov]', root).forEach(function (b) {
      b.addEventListener('click', function () { S.ov = ''; paint(); });
    });

    /* 首页返回桌面 */
    var quit = root.querySelector('[data-quit]');
    if (quit) quit.addEventListener('click', function () { Miya.closeApp(); });

    /* 场景顶栏 */
    var back = root.querySelector('[data-back]');
    if (back) back.addEventListener('click', function () {
      S.page = 'home';
      S.session = null;
      S.ov = '';
      loadAll().then(paint);
    });

    var menu = root.querySelector('[data-menu]');
    if (menu) menu.addEventListener('click', function () { S.ov = 'menu'; paint(); });

    /* 菜单动作 */
    Miya.$$('[data-act]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.act;
        if (a === 'end') {
          S.ov = '';
          ask('结束这一场，会写一篇日记留在 ' + S.session.charName + ' 名下。', '结束', endScene);
        }
        if (a === 'restart') {
          S.ov = '';
          ask('重新开始？这一场已经写好的对话会清掉，已经写进日记的不动。', '重来', restart);
        }
        if (a === 'leave') {
          S.page = 'home';
          S.session = null;
          S.ov = '';
          loadAll().then(paint);
        }
      });
    });

    /* 确认层 */
    var yes = root.querySelector('[data-ask-yes]');
    if (yes) yes.addEventListener('click', function () {
      var fn = S.ask && S.ask.onOk;
      S.ov = '';
      S.ask = null;
      paint();
      if (fn) fn();
    });
    var no = root.querySelector('[data-ask-no]');
    if (no) no.addEventListener('click', function () { S.ov = ''; S.ask = null; paint(); });

    /* 输入 */
    var ta = root.querySelector('[data-input]');
    var sendBtn = root.querySelector('[data-send]');
    if (ta) {
      ta.addEventListener('input', function () {
        S.input = ta.value;
        ta.style.height = 'auto';
        ta.style.height = Math.min(120, ta.scrollHeight) + 'px';
        if (sendBtn) sendBtn.disabled = !S.input.trim() || !!S.busy;
      });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          sendAction();
        }
      });
      ta.style.height = 'auto';
      ta.style.height = Math.min(120, Math.max(24, ta.scrollHeight)) + 'px';
    }
    if (sendBtn) sendBtn.addEventListener('click', sendAction);
  }

  /* ======================= 外壳 ======================= */
  function syncShell() {
    var shell = document.getElementById('app-view-container');
    if (!shell) return;
    /* 三个全屏 App 共用一套外壳：谁的页面自己标了 is-full，外壳才铺满。
       这里统一查三种页面，是为了让三个模块不管谁最后跑，结论都一样。 */
    var app = shell.querySelector('.dy-app, .mm-app, .th-app');
    var host = app ? app.parentElement : null;
    var full = !!host && host.classList.contains('is-full');
    shell.classList.toggle('is-full', full);
    shell.classList.toggle('is-theater', !!shell.querySelector('.th-app'));
  }

  var watched = false;
  function watchShell() {
    if (watched) return;
    var body = document.getElementById('app-view-body');
    if (!body || !window.MutationObserver) return;
    watched = true;
    new MutationObserver(syncShell).observe(body, { childList: true });
    window.addEventListener('hashchange', function () { setTimeout(syncShell, 60); });
  }

  /* ======================= 注册 ======================= */
  Miya.register({
    id: 'theater',
    name: '剧场',
    icon: 'theater',
    subtitle: PLAYS.length + ' 部剧，等你开场',
    render: function (host) {
      hostEl = host;
      host.classList.add('th-host', 'is-full');
      S.page = 'home';
      S.session = null;
      S.ov = '';
      S.busy = '';
      S.input = '';
      paint();

      loadAll().then(function () {
        paint();
      }).catch(function (err) {
        host.innerHTML = '<div class="th-app"><div class="th-empty"><p>剧场没打开</p><span>' +
          esc(err && err.message ? err.message : '未知错误') + '</span></div></div>';
      });

      watchShell();
      syncShell();
    }
  });

  Miya.Theater = {
    open: function () { Miya.openApp('theater'); },
    count: function () { return PLAYS.length; },
    playing: function () { return liveSessions().length; }
  };
})();
