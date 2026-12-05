/* =========================================================
 * main.js 鈥斺€?鍐呮牳 / 妗岄潰 / 鍒嗛〉 / 鍐呯疆灏忓簲鐢?
 * 渚濇鍖呭惈锛欼CONS 路 APP_CONFIG 路 Miya 鍐呮牳 路 鍒嗛〉 路 鍐呯疆搴旂敤娉ㄥ唽
 * ======================================================= */


/* ================= js\core\icons.js ================= */

/* =========================================================
 * js/core/icons.js
 * 鍏ㄩ儴鍥炬爣涓哄唴鑱?SVG 绾挎潯锛堝崟鑹诧級锛屾柊澧炲簲鐢ㄥ湪杩欓噷鍔犱竴鏉″嵆鍙?
 * 鐢ㄦ硶锛欼CONS.chat  鈫?杩斿洖 svg 瀛楃涓?
 * =======================================================*/
(function () {
  'use strict';

  const S = (inner, sw) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.3) +
    '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';

  window.ICONS = {
    /* 妗岄潰 / Dock 搴旂敤鍥炬爣 */
    diary: S('<path d="M6 3.6h10.4a1.6 1.6 0 0 1 1.6 1.6v13.6a1.6 1.6 0 0 1-1.6 1.6H6z"/><path d="M6 3.6v17.2"/><path d="M9.6 8h4.8M9.6 11.4h4.8M9.6 14.8h3"/>'),
    theater: S('<path d="M3.6 8.4a2 2 0 0 1 2-2h12.8a2 2 0 0 1 2 2v1.1a2.6 2.6 0 0 0 0 5.1v1.1a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2v-1.1a2.6 2.6 0 0 0 0-5.1z"/><path d="M12 8.6v9.2" stroke-dasharray="1 2.4"/>'),
    mcp: S('<circle cx="12" cy="5.2" r="2.4"/><circle cx="5.4" cy="17.6" r="2.4"/><circle cx="18.6" cy="17.6" r="2.4"/><path d="M10.9 7.4 6.6 15.3M13.1 7.4l4.3 7.9M7.9 17.6h8.2"/>'),
    music: S('<path d="M9.4 17.2V6.4l9.2-2.1v10.6"/><circle cx="6.9" cy="17.3" r="2.5"/><circle cx="16.1" cy="14.9" r="2.5"/>'),
    nest: S('<path d="M4 10.6 12 4l8 6.6v7.9a1.7 1.7 0 0 1-1.7 1.7H5.7A1.7 1.7 0 0 1 4 18.5z"/><path d="M9.8 20.2v-4.9h4.4v4.9"/>'),
    bridge: S('<path d="M3.2 15.4h17.6"/><path d="M3.2 15.4v3.2M20.8 15.4v3.2"/><path d="M4.6 15.4c0-4 3.3-7.2 7.4-7.2s7.4 3.2 7.4 7.2"/><path d="M9 15.4v-4.6M12 15.4V8.2M15 15.4v-4.6"/>'),
    beautify: S('<path d="M12 3.4l1.9 4.6 4.6 1.9-4.6 1.9L12 16.4l-1.9-4.6L5.5 9.9l4.6-1.9z"/><path d="M18.4 15.2l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>'),
    calendar: S('<rect x="3.8" y="5.4" width="16.4" height="14.4" rx="3.2"/><path d="M8 3.6v3.4M16 3.6v3.4M3.8 10.2h16.4"/><path d="M7.8 13.6h2.2M13.8 13.6h2.2M7.8 16.6h2.2"/>'),
    weather: S('<circle cx="9.6" cy="9" r="3.2"/><path d="M9.6 3.4v1.4M9.6 13.2v1.4M4 9H2.6M16.6 9h-1.4M5.6 4.9 4.6 3.9M14.6 3.9l-1 1M5.6 13.1l-1 1"/><path d="M9.4 19.6h7.2a3 3 0 0 0 .2-6 4.2 4.2 0 0 0-7.6-1.1 3.2 3.2 0 0 0 .2 7.1z"/>'),
    market: S('<path d="M4.6 8.4h14.8l-1.3 10.2a1.8 1.8 0 0 1-1.8 1.6H7.7a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M8.8 8.4V6.6a3.2 3.2 0 0 1 6.4 0v1.8"/>'),
    device: S('<rect x="7.4" y="2.8" width="9.2" height="18.4" rx="2.6"/><path d="M10.6 5.4h2.8"/><path d="M11.2 18.4h1.6" stroke-width="1.9"/>'),
    moments: S('<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3"/><path d="M12 3.8v5.2M12 15v5.2M3.8 12h5.2M15 12h5.2"/>'),
    memo: S('<rect x="5.4" y="3.6" width="13.2" height="16.8" rx="3"/><path d="M9 8.4h6M9 12h6M9 15.6h3.4"/>'),

    worldbook: S('<circle cx="12" cy="12" r="8.2"/><ellipse cx="12" cy="12" rx="3.5" ry="8.2"/><path d="M4.2 9.4h15.6M4.2 14.6h15.6"/>'),
    chat: S('<path d="M4.4 12c0-3.6 3.4-6.4 7.6-6.4S19.6 8.4 19.6 12s-3.4 6.4-7.6 6.4c-.9 0-1.7-.12-2.5-.34L5.4 19.4l.9-2.9A6.1 6.1 0 0 1 4.4 12z"/><path d="M9 12h.01M12 12h.01M15 12h.01" stroke-width="1.8"/>'),
    photos: S('<rect x="3.6" y="5" width="16.8" height="14" rx="3.4"/><circle cx="8.6" cy="9.6" r="1.4"/><path d="M4.4 16.4 9.4 12l3.9 3.4 2.6-2.2 3.7 3.2"/>'),
    settings: S('<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2.1" fill="#f6f7f8" fill-opacity=".95"/><circle cx="15" cy="12" r="2.1" fill="#f6f7f8" fill-opacity=".95"/><circle cx="10" cy="17" r="2.1" fill="#f6f7f8" fill-opacity=".95"/>'),
    forum: S('<path d="M4 6.5h16v9.2H9.4L5.2 19v-3.3H4z"/><path d="M8 10h8M8 12.8h5"/>'),

    /* 鐣岄潰鐢ㄥ浘鏍?*/
    back: S('<path d="M15 5 8 12l7 7"/>', 1.5),
    plus: S('<path d="M12 5v14M5 12h14"/>', 1.5),
    send: S('<path d="M4.5 12 20 4.5 15.5 20 12 13.5z"/>', 1.4),
    heart: S('<path d="M12 20s-7-4.4-7-9.2A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.8C19 15.6 12 20 12 20z"/>'),
    search: S('<circle cx="11" cy="11" r="6.4"/><path d="M16 16l4 4"/>', 1.4),
    chevron: S('<path d="M9 6l6 6-6 6"/>', 1.4),
    star: S('<path d="M12 4.5l2.3 4.9 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 10l5.2-.7z"/>', 1.2),

    /* 鎾斁鍣ㄦ帶鍒?*/
    repeat: S('<path d="M6.4 8h9.8a2.4 2.4 0 0 1 2.4 2.4v1.3"/><path d="M16.2 5.4 19 8l-2.8 2.6"/><path d="M17.6 16H7.8a2.4 2.4 0 0 1-2.4-2.4v-1.3"/><path d="M7.8 18.6 5 16l2.8-2.6"/>', 1.1),
    prev: S('<path d="M17.5 6.2v11.6L9.2 12z"/><path d="M6.8 6.2v11.6"/>', 1.2),
    next: S('<path d="M6.5 6.2v11.6L14.8 12z"/><path d="M17.2 6.2v11.6"/>', 1.2),
    play: S('<path d="M8.4 5.8 18 12l-9.6 6.2z" fill="currentColor" stroke="none"/>', 1.2),
    pause: S('<path d="M9 5.8v12.4M15 5.8v12.4"/>', 1.8),
    list: S('<path d="M4 7h16M4 12h16M4 17h10"/>', 1.2),

    /* 鍏滃簳 */
    app: S('<rect x="4.5" y="4.5" width="15" height="15" rx="4"/>')
  };
})();


/* ================= js\core\config.js ================= */

/* =========================================================
 * js/core/config.js
 * 妗岄潰鏁版嵁閰嶇疆锛氬皬缁勪欢鍐呭銆佹闈㈠浘鏍囬『搴忋€丏ock 椤哄簭銆佹秷鎭兌鍥?
 * 鎯虫敼妗岄潰锛堟崲澶╂暟銆佹崲鏂囨銆佽皟鍥炬爣椤哄簭锛夊彧鍔ㄨ繖閲岋紝涓嶇敤纰扮粨鏋勪唬鐮?
 * =======================================================*/
window.APP_CONFIG = {

  /* ---------- 绾康鏃ュ皬缁勪欢 ---------- */
  widget: {
    since: '2026.07.27',          // 妯嚎涓婃柟鐨勬棩鏈?
    days: 34,                     // 澶у彿鏁板瓧锛涙兂鑷姩绠楀彲浠ユ敼鎴愯绠楀嚱鏁?
    note: '璇风户缁垚涓烘垜鐢熷懡涓璡n涓嶅彲鎴栫己鐨勫瓨鍦ㄣ€?  // \n 浼氭崲鎴愭崲琛?
  },

  /* ---------- 妗岄潰鍥炬爣锛堟寜 id 寮曠敤宸叉敞鍐岀殑搴旂敤锛岄『搴忓嵆鏄剧ず椤哄簭锛?---------- */
  desktopApps: ['diary', 'theater', 'bridge', 'music', 'nest', 'market'],

  /* ---------- 妗岄潰绗簩鎺掞紙鍥涘垪灏忓浘鏍囷級 ---------- */
  desktopApps2: ['calendar', 'weather', 'memo', 'device'],

  /* ---------- Dock 鍥炬爣 ---------- */
  dockApps: ['worldbook', 'chat', 'photos', 'settings'],

  /* ---------- 椤堕儴/搴曢儴娑堟伅鑳跺泭锛坰ide: left / right锛?---------- */
  notices: [
    {
      side: 'left',
      avatar: 'a',
      main: '鉁?./ 鎴戝湪涓€钀鏄熸槦涓壘鍒颁簡浣?鉁?./',
      sub: '鉁?stay close to me'
    },
    {
      side: 'right',
      avatar: 'b',
      main: '鎴戝€戠殑涓栫晫涓嶆噳瑭插彧鍓╀笅褰兼浜嗗棊 銋囥厛銋?,
      sub: '鉁?鎴戜滑鐨?.. 馃馃枻'
    }
  ]
};


/* ================= js\core\boot.js ================= */

/* =========================================================
 * js/core/boot.js
 * 鍐呮牳锛氬懡鍚嶇┖闂?/ 鏈湴瀛樺偍 / 搴旂敤娉ㄥ唽琛?/ 璺敱 / 妗岄潰娓叉煋 / 鏃堕挓
 * ---------------------------------------------------------
 * 鏂板涓€涓?App 鐨勫畬鏁存祦绋嬶細
 *   1. 鍐欎竴涓?js/modules/xxx.js
 *   2. 鍦ㄩ噷闈㈣皟鐢?Miya.register({ id, name, icon, subtitle, render(host, ctx) })
 *   3. 鍦?index.html 閲屽姞涓€琛?<script src="js/modules/xxx.js"></script>
 *   4. 鎯冲嚭鐜板湪妗岄潰/Dock锛屽氨鍦?js/core/config.js 鐨勬暟缁勯噷鍔犱笂瀹冪殑 id
 * =======================================================*/
(function () {
  'use strict';

  const CFG = window.APP_CONFIG || {};
  const ICONS = window.ICONS || {};
  const PREFIX = 'miya.';

  /* ---------------- 鏈湴瀛樺偍 ---------------- */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) {}
    },
    del(key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) {}
    },
    clearAll() {
      try {
        Object.keys(localStorage)
          .filter((k) => k.indexOf(PREFIX) === 0)
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) {}
    }
  };

  /* ---------------- 灏忓伐鍏?---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  const hhmm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());

  /* ---------------- 璁剧疆椤?---------------- */
  const SETTINGS_DEFAULT = {
    hour12: true,          // 12 灏忔椂鍒?
    showNotices: true,     // 妗岄潰娑堟伅鑳跺泭
    opaque: false,         // 闄嶄綆閫忔槑搴︼紙鍏虫瘺鐜荤拑锛?
    typewriter: true,      // 鍥炲閫愬瓧鏄剧ず锛堣鑹茬骇鍙鐩栵級
    showStatus: true,      // 鐘舵€佷笌鍐呭績锛堣鑹茬骇鍙鐩栵級
    showThink: false,      // 鎬濈淮閾撅紙瑙掕壊绾у彲瑕嗙洊锛?
    timeAware: true,       // 鎶婂綋鍓嶆椂闂村啓杩涙彁绀鸿瘝
    historyChars: 3200,    // 姣忚疆鍙戠粰妯″瀷鐨勫墠鏂囧瓧鏁颁笂闄?
    wall: ''               // 妗岄潰澹佺焊 dataURL
  };
  const settings = Object.assign({}, SETTINGS_DEFAULT, store.get('settings', {}));
  function saveSettings() { store.set('settings', settings); }

  function applySettings() {
    document.body.classList.toggle('is-opaque', !!settings.opaque);

    /* 澹佺焊锛氭湁灏遍摵鍒板澹充笂锛屾病鏈夊氨杩樺師鎴愬師鏉ョ殑纾ㄧ爞娓愬彉 */
    const wall = settings.wall || '';
    document.body.classList.toggle('has-wall', !!wall);
    if (wall) {
      document.body.style.setProperty('--wall-img', 'url("' + wall + '")');
      detectWallTone(wall);
    } else {
      document.body.style.removeProperty('--wall-img');
      document.body.classList.remove('wall-dark');
    }

    const ampm = $('#ampm');
    if (ampm) ampm.style.display = settings.hour12 ? '' : 'none';
    renderClock();
  }

  /* 澹佺焊鏄繁鏄祬锛屽喅瀹氭枃瀛楃敤榛戣繕鏄櫧锛堢缉鍒?8脳8 鍙栧钩鍧囦寒搴︼級 */
  function detectWallTone(src) {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 8;
        c.height = 8;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0, 8, 8);
        const d = g.getImageData(0, 0, 8, 8).data;
        let sum = 0;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) {
          sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          n++;
        }
        document.body.classList.toggle('wall-dark', n > 0 && sum / n < 142);
      } catch (e) {
        document.body.classList.remove('wall-dark');
      }
    };
    img.onerror = () => document.body.classList.remove('wall-dark');
    img.src = src;
  }

  /* ---------------- 鏃堕挓 ---------------- */
  const WEEK = ['鏄熸湡鏃?, '鏄熸湡涓€', '鏄熸湡浜?, '鏄熸湡涓?, '鏄熸湡鍥?, '鏄熸湡浜?, '鏄熸湡鍏?];
  function renderClock() {
    const d = new Date();
    const $clock = $('#clock');
    if (!$clock) return;
    let h = d.getHours();
    let text;
    if (settings.hour12) {
      const suffix = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      $('#ampm').textContent = suffix;
      text = h + ':' + pad(d.getMinutes());
    } else {
      $('#ampm').textContent = '';
      text = pad(h) + ':' + pad(d.getMinutes());
    }
    $clock.textContent = text;
    $('#ymd').textContent = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
    $('#weekday').textContent = WEEK[d.getDay()];

    /* 妗岄潰椤跺睆鏃堕挓锛氬ぇ鍙锋暟瀛?+ 鏈堟棩鏄熸湡 */
    const big = $('#hc-time');
    if (big) big.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    const bigDate = $('#hc-date');
    if (bigDate) {
      bigDate.textContent = (d.getMonth() + 1) + '鏈? + d.getDate() + '鏃?' + WEEK[d.getDay()].replace('鏄熸湡', '鍛?);
    }
  }

  /* ---------------- 鎺ュ彛閰嶇疆锛堝璇?/ 鐢熷浘 / 璇煶锛?----------------
     瀛樺湪鏈満 localStorage锛屽墠绔彲浠ョ洿鎺ユ敼锛涚暀绌哄氨鐢?Netlify 鐜鍙橀噺閭ｅ銆?
     chat 鐨勮姹備細鎶婂畠甯﹀湪 body.api 閲岋紝鐢卞悗绔嚱鏁拌鐩栫幆澧冨彉閲忋€?*/
  const API_KEYS = { chat: 'api.chat', image: 'api.image', voice: 'api.voice' };

  const api = {
    get(kind) {
      const d = store.get(API_KEYS[kind] || API_KEYS.chat, null);
      return (d && typeof d === 'object') ? d : {};
    },
    set(kind, val) {
      store.set(API_KEYS[kind] || API_KEYS.chat, val || {});
    },
    clear(kind) {
      store.del(API_KEYS[kind] || API_KEYS.chat);
    },
    /* 涓夐」閮藉～浜嗘墠绠椾竴娆″畬鏁撮厤缃?*/
    ready(kind) {
      const c = api.get(kind);
      return !!(String(c.baseUrl || '').trim() && String(c.apiKey || '').trim());
    }
  };

  /* ---------------- 搴旂敤娉ㄥ唽琛?---------------- */
  const registry = new Map();
  const state = { currentApp: null };

  const Miya = {
    version: '1.0.0',
    store,
    api,
    state,
    settings,
    saveSettings,
    $, $$, esc, pad, hhmm,
    ICONS,

    register(app) {
      if (!app || !app.id || typeof app.render !== 'function') {
        console.warn('[Miya] register 澶辫触锛氱己灏?id 鎴?render', app);
        return;
      }
      registry.set(app.id, app);
    },
    getApp(id) { return registry.get(id); },
    listApps() { return Array.from(registry.values()); },
    unregister(id) { registry.delete(id); },

    openApp(id, back) {
      /* back锛氭墦寮€鍚庢寜杩斿洖閿洖鍒板摢涓€椤碉紝渚嬪浠庡簲鐢ㄥ競鍦鸿繘灏忕▼搴忓氨鍥炲競鍦?*/
      Miya._backTo = (typeof back === 'string' && back) ? back : '';
      const next = '#/app/' + id;
      if (location.hash === next) mountApp(id, '');
      else location.hash = next;
    },
    closeApp() {
      const back = Miya._backTo || '';
      Miya._backTo = '';
      const home = back || '#/';
      if (location.hash && location.hash !== home) location.hash = home;
      else unmountApp();
    },
    refreshDesktop() { renderDesktop(); },
    applySettings,
    toast
  };
  window.Miya = Miya;

  /* ---------------- 杞绘彁绀?---------------- */
  let toastTimer = null;
  function toast(text, ms) {
    const box = $('#global-modal-container');
    if (!box) return;
    let node = $('.toast', box);
    if (!node) {
      node = document.createElement('div');
      node.className = 'toast';
      box.appendChild(node);
    }
    node.textContent = text;
    requestAnimationFrame(() => node.classList.add('is-show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('is-show'), ms || 1600);
  }

  /* ---------------- 妗岄潰娓叉煋 ---------------- */
  /* ---------------- 妗岄潰鍗＄墖锛氭湰鍦板唴瀹?+ 绾康鏃?---------------- */
  const HOME_KEY = 'home.card.v1';

  function ymdOf(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function homeCard() {
    const raw = store.get(HOME_KEY, null) || {};
    const out = {
      since: typeof raw.since === 'string' ? raw.since : '',
      note: typeof raw.note === 'string' ? raw.note : '',
      line: typeof raw.line === 'string' && raw.line ? raw.line : 'Be with you',
      photoA: '',
      photoB: '',
      shot1: '',
      shot2: '',
      shot3: '',
      face: '',
      cap1: '',
      cap2: '',
      cap3: ''
    };
    ['photoA', 'photoB', 'shot1', 'shot2', 'shot3', 'face', 'cap1', 'cap2', 'cap3'].forEach((k) => {
      if (typeof raw[k] === 'string') out[k] = raw[k];
    });
    return out;
  }

  function saveHomeCard(patch) {
    const next = Object.assign(homeCard(), patch || {});
    store.set(HOME_KEY, next);
    return next;
  }

  /* 鏃ュ巻閲屽嬀浜嗐€屾樉绀哄湪涓诲睆骞曘€嶇殑绾康鏃ワ細鍙栫浠婂ぉ鏈€杩戠殑涓€鏉¤繃鍘绘棩鏈燂紝娌℃湁灏卞彇鏈€杩戠殑灏嗘潵 */
  function annivOf() {
    const all = store.get('calendar.plans.v1', null);
    if (!all || typeof all !== 'object') return null;
    const today = ymdOf(new Date());
    let past = null;
    let future = null;
    Object.keys(all).forEach((owner) => {
      const weeks = all[owner];
      if (!weeks || typeof weeks !== 'object') return;
      Object.keys(weeks).forEach((ws) => {
        const box = weeks[ws];
        const items = Array.isArray(box) ? box : (box && Array.isArray(box.items) ? box.items : null);
        if (!items) return;
        items.forEach((it) => {
          if (!it || it.kind !== 'anniv' || it.show === false || !it.date) return;
          if (it.date <= today) {
            if (!past || it.date > past.date) past = it;
          } else if (!future || it.date < future.date) future = it;
        });
      });
    });
    return past || future || null;
  }

  function daysSince(dateStr) {
    const a = new Date(String(dateStr) + 'T00:00:00');
    if (isNaN(a.getTime())) return 0;
    const b = new Date();
    b.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function annivDays() {
    const a = annivOf();
    if (a && a.date) return daysSince(a.date);
    return Number((CFG.widget && CFG.widget.days) || 0);
  }

  function widgetHTML() {
    const w = CFG.widget || {};
    const card = homeCard();
    const anniv = annivOf();
    const since = (anniv && anniv.date) ? anniv.date : (card.since || w.since || '');
    const note = esc(card.note || w.note || '').split('\\n').join('<br>').split('\n').join('<br>');
    const photoA = card.photoA ? '<img src="' + card.photoA.replace(/"/g, '&quot;') + '" alt="">' : '';
    const photoB = card.photoB ? '<img src="' + card.photoB.replace(/"/g, '&quot;') + '" alt="">' : '';
    return [
      '<article class="glass-card widget-anniv">',
      '  <div class="anniv-top">',
      '    <span class="avatar avatar-a' + (card.photoA ? ' has-photo' : '') + '" role="button" tabindex="0" data-photo="photoA" aria-label="鎹㈡垚浣犻€夌殑鍥剧墖">' + photoA + '</span>',
      '    <div class="wave">',
      '      <span class="since' + (anniv ? ' is-locked' : '') + '"' + (anniv ? '' : ' data-edit="since"') + '>' + esc(since) + '</span>',
      '      <svg viewBox="0 0 80 20" preserveAspectRatio="none" aria-hidden="true">',
      '        <path d="M1 10 H30 l3 -7 l4.5 14 l4 -11 l3 4 H79" fill="none" stroke="#9aa0a6" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>',
      '        <circle cx="1" cy="10" r="1.4" fill="#b9bec3"/>',
      '        <circle cx="79" cy="10" r="1.4" fill="#b9bec3"/>',
      '      </svg>',
      '    </div>',
      '    <span class="avatar avatar-b' + (card.photoB ? ' has-photo' : '') + '" role="button" tabindex="0" data-photo="photoB" aria-label="鎹㈡垚浣犻€夌殑鍥剧墖">' + photoB + '</span>',
      '  </div>',
      '  <div class="anniv-count">',
      '    <span class="num" data-days>0</span>',
      '    <span class="unit">Days<br>Together</span>',
      '  </div>',
      '  <p class="anniv-note" data-edit="note">' + note + '</p>',
      '</article>'
    ].join('');
  }

  function iconHTML(app) {
    const key = app.icon || app.id;
    /* 鑷畾涔?App 鐨勫浘鏍囨槸 dataURL锛堣鐨勬椂鍊欎粠鍖呴噷鍙栨垨鐢熸垚鐨勶級锛岀洿鎺ュ綋鍥剧墖鐢?*/
    if (typeof key === 'string' && key.indexOf('data:') === 0) {
      return '<img class="icon-img" src="' + String(key).replace(/"/g, '&quot;') + '" alt="">';
    }
    return ICONS[key] || ICONS.app;
  }

  function appButtonHTML(app, variant) {
    const cls = variant === 'dock' ? 'dock-item' : 'app';
    const labelCls = variant === 'dock' ? 'dock-label' : 'label';
    return [
      '<button class="' + cls + '" type="button" data-app="' + esc(app.id) + '" aria-label="' + esc(app.name) + '">',
      '  <span class="icon">' + iconHTML(app) + '</span>',
      '  <span class="' + labelCls + '">' + esc(app.name) + '</span>',
      '</button>'
    ].join('');
  }

  function collectApps(ids) {
    return (ids || [])
      .map((id) => registry.get(id))
      .filter(Boolean);
  }

  function noticesHTML() {
    return (CFG.notices || []).map((n) => {
      const right = n.side === 'right';
      return [
        '<div class="capsule' + (right ? ' flip' : '') + '" data-app="' + esc(n.app || 'chat') + '" role="button" tabindex="0">',
        '  <span class="avatar avatar-' + esc(n.avatar || 'a') + '"></span>',
        '  <span class="cap-text">',
        '    <span class="cap-main">' + esc(n.main) + '</span>',
        '    <span class="cap-sub">' + esc(n.sub) + '</span>',
        '  </span>',
        '</div>'
      ].join('');
    }).join('');
  }

  function renderDesktop() {
    const widgetArea = $('#widget-area');
    const grid = $('#app-grid');
    const dock = $('#dock');
    const noticeArea = $('#notice-area');
    if (!grid || !dock) return;

    if (widgetArea) widgetArea.innerHTML = widgetHTML();
    const line = $('#hc-line');
    if (line && !line.isContentEditable) line.textContent = homeCard().line;
    grid.innerHTML = collectApps(CFG.desktopApps).map((a) => appButtonHTML(a, 'app')).join('');
    const grid2 = $('#app-grid-2');
    if (grid2) grid2.innerHTML = collectApps(CFG.desktopApps2).map((a) => appButtonHTML(a, 'app')).join('');
    dock.innerHTML = collectApps(CFG.dockApps).map((a) => appButtonHTML(a, 'dock')).join('');
    if (noticeArea) {
      noticeArea.innerHTML = settings.showNotices ? noticesHTML() : '';
    }

    animateDays();
  }

  /* 鏁板瓧浠?0 婊氬埌鐩爣鍊?*/
  function animateDays() {
    const node = $('[data-days]');
    if (!node) return;
    const target = annivDays();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.textContent = target;
      return;
    }
    let startTime = null;
    function frame(t) {
      if (startTime === null) startTime = t;
      const p = Math.min(1, (t - startTime) / 1100);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(frame);
      else node.textContent = target;
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- App 鎸傝浇 / 鍗歌浇 ---------------- */
  /* 鎵撳紑 App 鏃舵妸銆屽垎椤?+ Dock + 鍦嗙偣銆嶆暣浣撳帇鏆楀悗绉?*/
  function setShellBehind(on) {
    ['#pager', '#dock', '#pager-dots'].forEach(function (sel) {
      const node = $(sel);
      if (node) node.classList.toggle('behind', on);
    });
  }

  function mountApp(id, param) {
    const app = registry.get(id);
    if (!app) {
      toast('杩欎釜搴旂敤杩樻病瀹夎');
      return;
    }
    state.currentApp = id;

    /* 鍒囧埌鍒殑 App 鏃讹紝鎶娿€岃亰澶╂暣灞忔帴绠°€嶇殑鐘舵€佹竻鎺?*/
    const appShell = $('#app-view-container');
    if (appShell) appShell.classList.remove('is-chat-full');

    $('#app-view-title').textContent = app.name || id;
    $('#app-view-sub').textContent = app.subtitle || '';
    $('#app-view-actions').innerHTML = '';

    const body = $('#app-view-body');
    body.innerHTML = '';
    body.scrollTop = 0;

    const host = document.createElement('div');
    host.className = 'app-page';
    body.appendChild(host);

    try {
      app.render(host, { param: param || '', app: app, body: body });
    } catch (err) {
      console.error('[Miya] 搴旂敤娓叉煋鍑洪敊锛? + id, err);
      host.innerHTML = '<p class="empty-hint">椤甸潰鍔犺浇澶辫触浜嗏€?/p>';
    }

    const container = $('#app-view-container');
    container.classList.add('is-open');
    container.setAttribute('aria-hidden', 'false');
    setShellBehind(true);
  }

  function unmountApp() {
    state.currentApp = null;
    const container = $('#app-view-container');
    container.classList.remove('is-open');
    container.setAttribute('aria-hidden', 'true');
    setShellBehind(false);
    setTimeout(() => {
      if (!state.currentApp) $('#app-view-body').innerHTML = '';
    }, 340);
  }

  /* ---------------- 璺敱锛?/ 鈫愨啋 #/app/<id> ---------------- */
  function route() {
    const hash = location.hash || '#/';
    const m = hash.match(/^#\/app\/([A-Za-z0-9_-]+)(?:\/(.*))?$/);
    if (m) mountApp(m[1], decodeURIComponent(m[2] || ''));
    else unmountApp();
  }

  function bindEvents() {
    /* 鍥炬爣 / 鑳跺泭鐐瑰嚮锛堜簨浠跺鎵橈紝鏃犻渶缁欐瘡涓寜閽粦瀹氾級 */
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-app]');
      if (trigger) {
        e.preventDefault();
        Miya.openApp(trigger.dataset.app);
      }
    });

    /* 閿洏鍙闂?*/
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.app) {
        Miya.openApp(document.activeElement.dataset.app);
      }
      if (e.key === 'Escape' && state.currentApp) Miya.closeApp();
    });

    const back = $('#app-back');
    if (back) back.addEventListener('click', () => Miya.closeApp());

    bindHomeEditing();
    window.addEventListener('hashchange', route);
  }

  /* ---------------- 妗岄潰鍗＄墖锛氭崲鍥?/ 闀挎寜鏀瑰瓧 ---------------- */
  /* 鍥剧墖鍘嬪埌 320px 姝ｆ柟褰紝瀛樻垚 dataURL锛岄伩鍏嶆妸 localStorage 鍗犳弧 */
  function shrinkImage(file, size) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const g = c.getContext('2d');
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          g.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          try {
            resolve(c.toDataURL('image/jpeg', 0.86));
          } catch (err) {
            reject(err);
          }
        };
        img.src = String(fr.result);
      };
      fr.readAsDataURL(file);
    });
  }

  function pickPhoto(key) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.addEventListener('change', () => {
      const f = input.files && input.files[0];
      if (!f) return;
      const big = key === 'shot1' || key === 'shot2' || key === 'shot3' || key === 'face';
      shrinkImage(f, big ? 640 : 320).then((data) => {
        const patch = {};
        patch[key] = data;
        saveHomeCard(patch);
        refreshHome();
        toast('鎹㈠ソ浜?);
      }).catch(() => toast('杩欏紶鍥捐涓嶅嚭鏉?));
    });
    input.click();
  }

  /* 绗簩椤电殑鍥撅紙鎷嶇珛寰?/ 澶уご鍍忥級鏄潤鎬佽妭鐐癸紝鎹㈠浘鍚庢妸 src 椤朵笂鍘?*/
  function applyHomePhotos() {
    const card = homeCard();
    $$('[data-photo]').forEach((el) => {
      const key = el.dataset.photo;
      if (!key || key === 'photoA' || key === 'photoB') return;
      const val = card[key];
      if (!val) return;
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (img) img.src = val;
      el.classList.add('has-photo');
    });
    ['cap1', 'cap2', 'cap3'].forEach((k) => {
      const el = $('[data-edit="' + k + '"]');
      if (el && card[k] && !el.isContentEditable) el.textContent = card[k];
    });
  }

  /* 鏀瑰畬妗岄潰鍗＄墖鍙噸鐢昏繖涓€鍧楋紝鍒暣椤甸棯 */
  function refreshHome() {
    const widgetArea = $('#widget-area');
    if (widgetArea) widgetArea.innerHTML = widgetHTML();
    const days = $('[data-days]');
    if (days) days.textContent = annivDays();
    const line = $('#hc-line');
    if (line && !line.isContentEditable) line.textContent = homeCard().line;
    applyHomePhotos();
  }

  /* 闀挎寜 480ms 杩涘叆鍘熷湴缂栬緫锛屽洖杞︽垨澶辩劍淇濆瓨 */
  function startEdit(node) {
    const field = node.dataset.edit;
    if (!field) return;
    if (node.isContentEditable) return;
    node.classList.add('is-editing');
    node.setAttribute('contenteditable', 'plaintext-only');
    node.focus();
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    const finish = (save) => {
      node.removeEventListener('keydown', onKey);
      node.removeEventListener('blur', onBlur);
      node.removeAttribute('contenteditable');
      node.classList.remove('is-editing');
      if (!save) { refreshHome(); return; }
      /* 鐭彞閭ｈ鏈?text-transform:uppercase锛宨nnerText 浼氳杞垚澶у啓锛屽彧鏈夊琛岀殑 note 鎵嶇敤 innerText */
      const raw = field === 'note' ? (node.innerText || '') : (node.textContent || '');
      const text = raw.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      const patch = {};
      patch[field] = text;
      if (field === 'line' && !text) patch.line = 'Be with you';
      saveHomeCard(patch);
      refreshHome();
      toast('鏀瑰ソ浜?);
    };
    const onKey = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    };
    const onBlur = () => finish(true);
    node.addEventListener('keydown', onKey);
    node.addEventListener('blur', onBlur);
  }

  function bindHomeEditing() {
    let timer = null;
    let longPressed = false;
    const host = $('#desktop');

    document.addEventListener('pointerdown', (e) => {
      const node = e.target.closest && e.target.closest('[data-edit]');
      if (!node || node.isContentEditable) return;
      longPressed = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        longPressed = true;
        startEdit(node);
      }, 480);
    });

    document.addEventListener('pointerup', () => clearTimeout(timer));
    document.addEventListener('pointercancel', () => clearTimeout(timer));

    document.addEventListener('click', (e) => {
      if (longPressed) { longPressed = false; return; }
      const photo = e.target.closest && e.target.closest('[data-photo]');
      if (photo) { e.preventDefault(); pickPhoto(photo.dataset.photo); }
    });

    document.addEventListener('keydown', (e) => {
      const photo = e.target.closest && e.target.closest('[data-photo]');
      if (photo && e.key === 'Enter') { e.preventDefault(); pickPhoto(photo.dataset.photo); }
    });

    /* 鏃ュ巻閭ｈ竟瀛樹簡鏂扮殑绾康鏃ワ紝鍥炲埌妗岄潰瑕侀噸绠楀ぉ鏁?*/
    window.addEventListener('miya:anniv-updated', () => {
      if (host) renderDesktop();
    });
  }

  /* ---------------- 鍚姩 ---------------- */
  function boot() {
    applySettings();
    renderDesktop();
    applyHomePhotos();
    bindEvents();
    setInterval(renderClock, 5000);
    route();

    const splash = $('#splash-screen');
    if (splash) {
      setTimeout(() => splash.classList.add('is-gone'), 700);
      setTimeout(() => splash.remove(), 1500);
    }

    console.log('%c Miya 灏忔墜鏈哄凡鍚姩 v' + Miya.version, 'color:#5e636a');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();


/* ================= js\core\pages.js ================= */

/* =========================================================
 * js/core/pages.js
 * 鍒嗛〉锛氭í鍚?scroll-snap 婊戝姩 + 鍦嗙偣鐐瑰嚮鍒囨崲 + 鎾斁鍣ㄤ氦浜?
 * ---------------------------------------------------------
 * 鏂板涓€椤靛彧闇€锛?
 *   1. 鍦?index.html 鐨?#pager 閲屽姞涓€涓?<section class="page">鈥?/section>
 *   2. 鍦?#pager-dots 閲屽姞涓€涓?<button class="dot" data-page="2">
 *   3. 鍔犱竴浠?css/pageN.css
 * =======================================================*/
(function () {
  'use strict';

  const pager = document.getElementById('pager');
  const dots = Array.prototype.slice.call(document.querySelectorAll('.dot[data-page]'));

  if (!pager) return;

  const pageWidth = () => pager.clientWidth || 1;
  const currentIndex = () => Math.round(pager.scrollLeft / pageWidth());

  function setActive(index) {
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
  }

  function goPage(index, smooth) {
    const max = Math.max(0, dots.length - 1);
    const target = Math.min(Math.max(index, 0), max);
    const left = target * pageWidth();
    pager.scrollTo({
      left: left,
      behavior: smooth === false ? 'auto' : 'smooth'
    });
    setActive(target);

    /* 鍏滃簳锛氭煇浜涚幆澧冿紙鍚庡彴鏍囩銆佹棤鍔ㄧ敾甯э級骞虫粦婊氬姩涓嶇敓鏁堟椂鐩存帴瀵归綈 */
    setTimeout(() => {
      if (Math.abs(pager.scrollLeft - left) > 4) pager.scrollLeft = left;
    }, 480);
  }

  /* 鍦嗙偣鐐瑰嚮 */
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goPage(i));
  });

  /* 鎵嬫寚 / 瑙︽帶鏉挎粦鍔ㄦ椂鍚屾鍦嗙偣 */
  let raf = null;
  pager.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      setActive(currentIndex());
    });
  }, { passive: true });

  /* 閿洏宸﹀彸鍒囨崲锛堢劍鐐瑰湪椤甸潰涓婃椂锛?*/
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
    goPage(currentIndex() + (e.key === 'ArrowRight' ? 1 : -1));
  });

  /* 绐楀彛灏哄鍙樺寲鏃堕噸鏂板榻愬綋鍓嶉〉锛岄伩鍏嶅仠鍦ㄥ崐椤?*/
  window.addEventListener('resize', () => goPage(currentIndex(), false));

  /* ---------------- 鎾斁鍣細濉厖鍥炬爣 + 鎾斁鐘舵€?---------------- */
  const ICONS = window.ICONS || {};
  document.querySelectorAll('[data-icon]').forEach((node) => {
    const name = node.dataset.icon;
    if (ICONS[name]) node.innerHTML = ICONS[name];
  });

  const playBtn = document.querySelector('[data-play]');
  const player = document.querySelector('.player');
  if (playBtn && player) {
    const sync = () => {
      const playing = player.classList.contains('is-playing');
      playBtn.innerHTML = ICONS[playing ? 'pause' : 'play'] || '';
      playBtn.setAttribute('aria-label', playing ? '鏆傚仠' : '鎾斁');
    };
    sync();
    playBtn.addEventListener('click', () => {
      player.classList.toggle('is-playing');
      sync();
    });
  }

  /* 杩涘害鏉★細鐐瑰嚮杞ㄩ亾璺宠浆锛堢函鍓嶇婕旂ず锛屾寜鐧惧垎姣旀敼瀹藉害涓庢粦鍧椾綅缃級 */
  const track = document.querySelector('.bar-track');
  if (track) {
    track.addEventListener('click', (e) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const fill = track.querySelector('.bar-fill');
      const knob = track.querySelector('.bar-knob');
      if (fill) fill.style.width = ratio * 100 + '%';
      if (knob) knob.style.left = ratio * 100 + '%';
    });
  }

  /* 鏆撮湶缁欏叾浠栨ā鍧?/ 鎺у埗鍙拌皟璇?*/
  window.Miya = window.Miya || {};
  window.Miya.goPage = goPage;
  window.Miya.currentPage = currentIndex;
})();


/* ================= 鍐呯疆灏忓簲鐢紙鐩稿唽 / 鏃ヨ / 鍓у満 / 鐜板疄妗?/ 闊充箰 / 灏忓 / 缇庡寲 / 鏃ュ巻 / 澶╂皵 / 搴旂敤甯傚満 / 鏌ユ墜鏈?/ 鏈嬪弸鍦?/ 澶囧繕褰曪級 ================= */

/* =========================================================
 * js/modules/collections.js
 * 杞婚噺銆屽唴瀹瑰瀷銆嶅簲鐢細鐩稿唽 / 鏃ヨ / 鍓у満 / 鐜板疄妗?/ 闊充箰 / 灏忓 / 缇庡寲 / 鏃ュ巻 / 澶╂皵 / 搴旂敤甯傚満 / 鏌ユ墜鏈?/ 鏈嬪弸鍦?/ 澶囧繕褰?
 * 姣忎釜搴旂敤缁撴瀯鐩稿悓锛氫竴浠芥暟鎹?+ 涓€涓?render锛屾柟渚跨収鐫€澶嶅埗鏂扮殑 App
 * =======================================================*/
(function () {
  'use strict';

  /* ---------------- 鐩稿唽 ---------------- */
  const PHOTOS = [
    { emoji: '鈽?, bg: 'linear-gradient(150deg,#e9ebee,#cfd3d7)' },
    { emoji: '鉁?, bg: 'linear-gradient(150deg,#f1f2f4,#d6dade)' },
    { emoji: '馃獰', bg: 'linear-gradient(150deg,#e3e6e9,#c2c7cc)' },
    { emoji: '鈽?, bg: 'linear-gradient(150deg,#dfe2e6,#c8ccd1)' },
    { emoji: '鈾?, bg: 'linear-gradient(150deg,#eceef0,#d2d6da)' },
    { emoji: '馃寵', bg: 'linear-gradient(150deg,#e6e8eb,#bfc4c9)' },
    { emoji: '馃暞', bg: 'linear-gradient(150deg,#eff0f2,#d8dcdf)' },
    { emoji: '鈽?, bg: 'linear-gradient(150deg,#e2e5e8,#cbd0d5)' },
    { emoji: '鉁?, bg: 'linear-gradient(150deg,#e8eaec,#cdd2d6)' }
  ];

  /* ---------------- 鏃ヨ ---------------- */
  const DIARY = [
    { date: '2026.12.02', title: '绗?34 澶?, text: '浠婂ぉ鎶婃闈笂澶氫綑鐨勫浘鏍囬兘鍒犱簡銆傚墿涓嬬殑姣忎竴涓紝閮芥寚鍚戜綘銆? },
    { date: '2026.11.28', title: '寰堣交鐨勪竴鍦洪洦', text: '涓嬬彮璺笂娌℃湁鎵撲紴锛岃蛋鍒版ゼ涓嬬殑鏃跺€欏彂鐜拌。鏈嶅垰濂芥箍閫忎竴鍗婏紝鍍忚璋佽交杞绘媿浜嗕竴涓嬨€? },
    { date: '2026.11.11', title: '鍏充簬瀹夐潤', text: '鍘熸潵瀹夐潤涓嶆槸娌℃湁澹伴煶锛屾槸鎵€鏈夌殑澹伴煶閮戒笉闇€瑕佸洖绛斻€? }
  ];

  /* ---------------- 鍓у満 ---------------- */
  const SHOWS = [
    { emoji: '馃幀', title: '闆ㄨ惤鍦ㄧ獥绾变笂', meta: '绗?1 闆?路 24 鍒嗛挓' },
    { emoji: '馃幁', title: '涓や釜浜虹殑鎴块棿', meta: '绗?2 闆?路 31 鍒嗛挓' },
    { emoji: '馃帪', title: '涓€涓囬鏄熸槦', meta: '绗?3 闆?路 18 鍒嗛挓' },
    { emoji: '馃摻', title: '鏅氬畨涔嬪悗', meta: '绗?4 闆?路 26 鍒嗛挓' }
  ];

  /* ---------------- 鐜板疄妗?---------------- */
  const BRIDGES = [
    { name: '绐楄竟鐨勭伅', desc: '瀹㈠巺 路 鏆栫櫧 30%', on: true },
    { name: '鍗у闊崇', desc: '姝ｅ湪鎾斁锛欶irst Love Letter', on: true },
    { name: '闂ㄩ攣', desc: '宸蹭笂閿?路 22:41', on: true },
    { name: '澶╂皵浼犳劅鍣?, desc: '瀹ゅ 4掳C 路 鏈夐', on: true },
    { name: '鐩告満', desc: '绛夊緟鎺堟潈', on: false }
  ];

  /* ---------------- 闊充箰 ---------------- */
  const TRACKS = [
    { name: '绐楃罕', artist: '鐏拌壊鍣偣' },
    { name: '绗?34 澶?, artist: '瀹ゅ唴涔愬皬闃? },
    { name: 'Two Hearts, One Cable', artist: 'Monochrome' },
    { name: '鏅氬畨涔嬪悗', artist: '鏃犲０鐢靛奖' }
  ];

  const html = (arr) => arr.join('');

  /* ============ 鐩稿唽 ============ */
  Miya.register({
    id: 'photos',
    name: '鐩稿唽',
    icon: 'photos',
    subtitle: '鍏?' + PHOTOS.length + ' 寮犵収鐗?,
    render(host) {
      host.innerHTML = html([
        '<p class="section-title">鍏ㄩ儴鐓х墖</p>',
        '<div class="photo-grid">',
        PHOTOS.map((p) => '<div class="photo" style="background:' + p.bg + '">' + p.emoji + '</div>').join(''),
        '</div>',
        '<p class="empty-hint">鐐瑰紑鍙互鏀惧ぇ锛堢ず渚嬮〉鏆傛湭瀹炵幇锛?/p>'
      ]);
    }
  });

  /* ============ 鏃ヨ ============ */
  Miya.register({
    id: 'diary',
    name: '鏃ヨ',
    icon: 'diary',
    subtitle: '鍏?' + DIARY.length + ' 绡?,
    render(host) {
      host.innerHTML = html([
        '<p class="section-title">鏈€杩?/p>',
        DIARY.map((d) => html([
          '<article class="glass-card diary-item">',
          '  <span class="diary-date">' + Miya.esc(d.date) + '</span>',
          '  <h3>' + Miya.esc(d.title) + '</h3>',
          '  <p>' + Miya.esc(d.text) + '</p>',
          '</article>'
        ])).join('')
      ]);
    }
  });

  /* ============ 鍓у満 ============ */
  Miya.register({
    id: 'theater',
    name: '鍓у満',
    icon: 'theater',
    subtitle: '鍦ㄦ挱 ' + SHOWS.length + ' 閮?,
    render(host) {
      host.innerHTML = html([
        '<p class="section-title">姝ｅ湪鎾斁</p>',
        '<div class="poster-row">',
        SHOWS.map((s) => html([
          '<div class="poster">',
          '  <div class="poster-cover">' + s.emoji + '</div>',
          '  <div class="poster-meta"><span>' + Miya.esc(s.title) + '</span><em>' + Miya.esc(s.meta) + '</em></div>',
          '</div>'
        ])).join(''),
        '</div>',
        '<p class="section-title">缁х画瑙傜湅</p>',
        '<div class="glass-card" style="padding:14px">',
        '  <p class="post-body" style="margin:0">涓婃鐪嬪埌銆婇洦钀藉湪绐楃罕涓娿€嬬 12 鍒嗛挓锛岀獥澶栫殑鍏夊垰濂芥殫涓嬫潵銆?/p>',
        '</div>'
      ]);
    }
  });

  /* ============ 鐜板疄妗?============ */
  Miya.register({
    id: 'bridge',
    name: '鐜板疄妗?,
    icon: 'bridge',
    subtitle: '鐜板疄閲岀殑鎺ュ彛',
    render(host) {
      host.innerHTML = html([
        '<p class="section-title">宸茶繛鎺?/p>',
        BRIDGES.map((s) => html([
          '<div class="glass-card server-row">',
          '  <span class="dot' + (s.on ? ' on' : '') + '"></span>',
          '  <span class="server-main">',
          '    <span class="server-name">' + Miya.esc(s.name) + '</span>',
          '    <span class="server-desc">' + Miya.esc(s.desc) + '</span>',
          '  </span>',
          '  <span class="tagline">' + (s.on ? '宸茶繛鎺? : '鏈繛鎺?) + '</span>',
          '</div>'
        ])).join(''),
        '<p class="empty-hint">绀轰緥鏁版嵁锛屾帴鐪熷疄璁惧鏃舵浛鎹?BRIDGES 鍗冲彲</p>'
      ]);
    }
  });

  /* ============ 闊充箰 ============ */
  Miya.register({
    id: 'music',
    name: '闊充箰',
    icon: 'music',
    subtitle: '姝ｅ湪鎾斁',
    render(host) {
      host.innerHTML = html([
        '<div class="glass-card now-playing">',
        '  <div class="disc"></div>',
        '  <div class="np-main">',
        '    <h3>绐楃罕</h3>',
        '    <p>鐏拌壊鍣偣 路 瀹ゅ唴涔?/p>',
        '    <div class="track"><span>01:48</span><div class="bar"><i></i></div><span>03:52</span></div>',
        '  </div>',
        '</div>',
        '<p class="section-title">鎾斁鍒楄〃</p>',
        TRACKS.map((t, i) => html([
          '<div class="glass-card track-row">',
          '  <span class="idx">' + (i + 1) + '</span>',
          '  <span class="name">' + Miya.esc(t.name) + '</span>',
          '  <span class="tagline">' + Miya.esc(t.artist) + '</span>',
          '</div>'
        ])).join('')
      ]);
    }
  });

  /* ============ 灏忓 ============ */
  Miya.register({
    id: 'nest',
    name: '灏忓',
    icon: 'nest',
    subtitle: '鎴戜滑鐨勬埧闂?,
    render(host) {
      host.innerHTML = html([
        '<div class="stat-grid">',
        '  <div class="glass-card stat-card"><b>34</b><span>涓€璧风殑澶╂暟</span></div>',
        '  <div class="glass-card stat-card"><b>128</b><span>璇磋繃鏅氬畨</span></div>',
        '  <div class="glass-card stat-card"><b>9</b><span>鍏卞悓鐓х墖</span></div>',
        '  <div class="glass-card stat-card"><b>1</b><span>姝ｅ湪鍚悓涓€棣?/span></div>',
        '</div>',
        '<p class="section-title">鎴块棿鐣欒█</p>',
        '<div class="glass-card entry">',
        '  <h3>鐏笉鐢ㄥ叧</h3>',
        '  <p>鐣欎竴鐩忓氨濂斤紝涓囦竴浣犲崐澶滈啋浜嗭紝杩樿兘鐪嬭鎴戝湪銆?/p>',
        '  <span class="tagline">鉁?stay close to me</span>',
        '</div>'
      ]);
    }
  });
  /* ============ 缇庡寲 ============ */
  /* 鍘熸潵杩欓噷鏈変釜鍙崲涓婚鍚嶇殑鍗犱綅椤碉紝妗岄潰涓婇偅涓綅缃幇鍦ㄦ崲鎴愪簡搴旂敤甯傚満銆?
     瑕佺湡鐨勫仛涓婚锛屾敼 css 閲岀殑 --edge / --glass-* 鍙橀噺锛屽埆鍐嶆斁涓€涓┖澹炽€?*/

  /* ============ 鏃ュ巻 ============ */
  Miya.register({
    id: 'calendar',
    name: '鏃ュ巻',
    icon: 'calendar',
    subtitle: '2026 骞?12 鏈?,
    render(host) {
      const week = ['鏃?, '涓€', '浜?, '涓?, '鍥?, '浜?, '鍏?];
      const first = new Date(2026, 11, 1).getDay();
      const days = 31;
      let cells = '';
      for (let i = 0; i < first; i++) cells += '<span style="height:26px"></span>';
      for (let d = 1; d <= days; d++) {
        const today = d === 2;
        cells += '<span style="height:26px;display:grid;place-items:center;font-size:10px;border-radius:9px;' +
          (today ? 'background:#26282b;color:#fff;font-weight:500;' : 'color:#5e636a;') + '">' + d + '</span>';
      }
      host.innerHTML = html([
        '<div class="glass-card" style="padding:14px 12px">',
        '  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:6px">',
        week.map((w) => '<span style="text-align:center;font-size:8.5px;letter-spacing:.5px;color:#a8adb2">' + w + '</span>').join(''),
        '  </div>',
        '  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">' + cells + '</div>',
        '</div>',
        '<p class="section-title">浠婂ぉ</p>',
        '<div class="glass-card entry">',
        '  <h3>12 鏈?2 鏃?路 鏄熸湡涓?/h3>',
        '  <p>22:30 涓€璧峰惉 路 23:00 鏅氬畨</p>',
        '  <span class="tagline">杩樻湁 2 浠?/span>',
        '</div>'
      ]);
    }
  });

  /* ============ 澶╂皵 ============ */
  /* 鐪熺殑鍦?js/weather.js锛氬拰椋庡ぉ姘斿彇鏁?+ 绗簩椤靛皬缁勪欢 + 澶╂皵 App锛?
     杩欓噷涓嶅啀鏀鹃潤鎬佺ず渚嬨€?*/

  /* ============ 搴旂敤甯傚満 ============ */
  /* 鐪熺殑鍦?js/market.js锛氫粠 .html / .zip 瑁呭皬绋嬪簭锛屾矙鐩?iframe 閲岃窇锛?
     瑁呭畬钀藉埌妗岄潰銆傝繖涓枃浠堕噷涓嶅啀鏀惧崰浣嶆暟鎹簡銆?*/

  /* ============ 鏌ユ墜鏈?============ */
  Miya.register({
    id: 'device',
    name: '鏌ユ墜鏈?,
    icon: 'device',
    subtitle: '璁惧鐘舵€?,
    render(host) {
      host.innerHTML = html([
        '<div class="stat-grid">',
        '  <div class="glass-card stat-card"><b>86%</b><span>鐢甸噺</span></div>',
        '  <div class="glass-card stat-card"><b>41.2G</b><span>鍓╀綑绌洪棿</span></div>',
        '  <div class="glass-card stat-card"><b>3</b><span>鍚庡彴搴旂敤</span></div>',
        '  <div class="glass-card stat-card"><b>28ms</b><span>缃戠粶寤惰繜</span></div>',
        '</div>',
        '<p class="section-title">鏈€杩戜娇鐢?/p>',
        '<div class="glass-card entry">',
        '  <h3>闊充箰 路 22:41</h3>',
        '  <p>杩炵画鎾斁 1 灏忔椂 12 鍒嗭紝闊抽噺 30%銆?/p>',
        '  <span class="tagline">鐢垫睜娓╁害姝ｅ父</span>',
        '</div>'
      ]);
    }
  });

  /* ============ 鏈嬪弸鍦?============ */
  const FEED = [
    { who: '鏅淬€?, time: '2 灏忔椂鍓?, text: '绐楃罕鎹簡鏂扮殑锛屽厜钀戒笅鏉ョ殑鏍峰瓙涔熷彉浜嗐€?, tag: '鈾?3 路 璇勮 1' },
    { who: '鏈煡', time: '鏄ㄥぉ 23:58', text: '鏅氬畨銆備粖澶╀篃鏁板埌浜嗕竴涓囬銆?, tag: '鈾?1' }
  ];
  Miya.register({
    id: 'moments',
    name: '鏈嬪弸鍦?,
    icon: 'moments',
    subtitle: '鍙湁鎴戜滑涓や釜浜?,
    render(host) {
      host.innerHTML = html([
        FEED.map((f) => html([
          '<article class="glass-card entry">',
          '  <h3>' + Miya.esc(f.who) + ' 路 ' + Miya.esc(f.time) + '</h3>',
          '  <p>' + Miya.esc(f.text) + '</p>',
          '  <span class="tagline">' + Miya.esc(f.tag) + '</span>',
          '</article>'
        ])).join(''),
        '<p class="empty-hint">绀轰緥鍔ㄦ€侊紝鎺ョ湡瀹炴暟鎹椂鏀?FEED</p>'
      ]);
    }
  });

  /* ============ 澶囧繕褰?============ */
  const MEMOS = [
    { title: '涔扮殑涓滆タ', text: '绐楃罕澶广€佹殩鐧界伅娉?脳2銆佸挅鍟¤眴' },
    { title: '鎯宠鐨勮瘽', text: '涓嬫瑙侀潰鐨勬椂鍊欙紝鎶婇偅鍙ユ病璇村畬鐨勮瀹屻€? },
    { title: '姝屽崟', text: 'First Love Letter / 绐楃罕 / 鏅氬畨涔嬪悗' }
  ];
  Miya.register({
    id: 'memo',
    name: '澶囧繕褰?,
    icon: 'memo',
    subtitle: '鍏?' + MEMOS.length + ' 鏉?,
    render(host) {
      host.innerHTML = html([
        '<p class="section-title">鍏ㄩ儴</p>',
        MEMOS.map((m) => html([
          '<article class="glass-card entry">',
          '  <h3>' + Miya.esc(m.title) + '</h3>',
          '  <p>' + Miya.esc(m.text) + '</p>',
          '</article>'
        ])).join('')
      ]);
    }
  });
})();

/* 澶╂皵鐨勫疄鐜板湪 js/weather.js锛氬拰椋庡ぉ姘斿彇鏁?+ 绗簩椤靛皬缁勪欢 + 澶╂皵 App */
