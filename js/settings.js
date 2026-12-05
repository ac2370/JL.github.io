/* =========================================================
 * js/settings.js
 * 设置：主菜单 + 子页面
 * ---------------------------------------------------------
 * 结构照 float 的 phone-settings-app：
 *   · currentPage 状态机：主菜单 ↔ 子页，返回回主菜单
 *   · 分组菜单，每项右侧显示当前值，点进去是独立子页
 *   · 主菜单滚动位置记忆，进子页从顶部开始
 *   · 每个开关都接到真实消费者，没有占位按钮
 * 接线对照：
 *   小时制 / 胶囊 / 毛玻璃 / 壁纸 → main.js applySettings
 *   逐字 / 状态内心 / 思维链 / 上下文 → chat.js、world.js
 *   温度 / 上限 → world.preset.v1（与「排版」同一份）
 *   导出 / 导入 / 清理 → localStorage（miya. 前缀）
 * =======================================================*/
(function () {
  'use strict';

  const esc = (s) => Miya.esc(s);
  const SVG = (k) => (Miya.ICONS && Miya.ICONS[k]) || '';
  const bodyEl = () => document.getElementById('app-view-body');

  /* ---------------- 页面表 ---------------- */
  const PAGES = {
    main: { title: '设置', sub: 'SETTINGS' },
    general: { title: '通用', sub: '时钟与桌面' },
    chat: { title: '聊天', sub: '显示与上下文' },
    look: { title: '外观', sub: '桌面壁纸' },
    api: { title: '接口', sub: '模型与网络' },
    data: { title: '数据', sub: '导出与清理' },
    about: { title: '关于', sub: 'MIYA' }
  };

  const S = { page: 'main', host: null, scroll: {} };

  /* ---------------- 小工具 ---------------- */
  function sizeOf() {
    let bytes = 0;
    let n = 0;
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('miya.') !== 0) return;
        bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
        n += 1;
      });
    } catch (e) { /* 隐私模式读不到就当 0 */ }
    return { bytes: bytes, n: n };
  }

  function fmtBytes(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  }

  function ymd() {
    const d = new Date();
    return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
  }

  /* ---------------- 组件 ---------------- */
  function item(go, icon, name, desc, val) {
    return [
      '<button class="st-item" type="button" data-go="' + go + '">',
      '<span class="st-ico">' + SVG(icon) + '</span>',
      '<span class="st-body">',
      '<span class="st-name">' + esc(name) + '</span>',
      '<span class="st-desc">' + esc(desc) + '</span>',
      '</span>',
      val ? '<span class="st-val">' + esc(val) + '</span>' : '',
      '<span class="st-chev">›</span>',
      '</button>'
    ].join('');
  }

  function row(key, name, desc, on) {
    return [
      '<div class="setting-row">',
      '  <div class="setting-text">',
      '    <span class="setting-name">' + esc(name) + '</span>',
      '    <span class="setting-desc">' + esc(desc) + '</span>',
      '  </div>',
      '  <button class="switch' + (on ? ' on' : '') + '" type="button" role="switch"',
      '    aria-checked="' + !!on + '" data-toggle="' + key + '"></button>',
      '</div>'
    ].join('');
  }

  function rangeHTML(key, name, desc, val, min, max, step, suffix, outKey) {
    return [
      '<div class="st-range">',
      '  <div class="st-range-head">',
      '    <span class="setting-name">' + esc(name) + '</span>',
      '    <b data-out="' + outKey + '">' + esc(String(val) + (suffix || '')) + '</b>',
      '  </div>',
      '  <input type="range" data-range="' + key + '" data-suffix="' + esc(suffix || '') + '"',
      '    min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '">',
      '  <span class="setting-desc">' + esc(desc) + '</span>',
      '</div>'
    ].join('');
  }

  const CFG = {
    weatherKey: { name: '和风天气 Key', desc: '接入后，天气小组件读真实数据', ph: '粘贴 API Key' },
    city: { name: '当前城市', desc: '天气与日历按这个城市', ph: '西安' }
  };

  function fieldHTML(key) {
    const c = CFG[key];
    const val = Miya.store.get('cfg.' + key, '') || '';
    return [
      '<label class="setting-field">',
      '  <span class="setting-field-head">',
      '    <span class="setting-name">' + esc(c.name) + '</span>',
      '    <span class="status-pill' + (val ? ' on' : '') + '" data-pill="' + key + '">' +
      (val ? '已填' : '未填') + '</span>',
      '  </span>',
      '  <input class="setting-input" type="text" data-cfg="' + key + '"',
      '    placeholder="' + esc(c.ph) + '" value="' + esc(val) + '"',
      '    autocomplete="off" autocapitalize="off" spellcheck="false">',
      '  <span class="setting-desc">' + esc(c.desc) + '</span>',
      '</label>'
    ].join('');
  }

  /* ---------------- 主菜单 ---------------- */
  function mainHTML() {
    const s = Miya.settings;
    const pre = (window.Miya && Miya.World) ? Miya.World.loadPreset() : { temperature: 0.9, maxTokens: 400 };
    const sz = sizeOf();

    return [
      '<p class="st-group">设备</p>',
      '<div class="st-menu">',
      item('general', 'settings', '时钟与桌面', '小时制 · 消息胶囊 · 毛玻璃',
        s.hour12 ? '12 小时' : '24 小时'),
      item('chat', 'chat', '聊天与显示', '逐字 · 状态 · 思维链 · 上下文',
        (s.historyChars || 3200) + ' 字'),
      item('look', 'photos', '外观', '桌面壁纸', s.wall ? '已设置' : '默认'),
      '</div>',

      '<p class="st-group">服务</p>',
      '<div class="st-menu">',
      item('api', 'bridge', '模型接口', '后端自检 · 温度 · 回复长度', '温度 ' + pre.temperature),
      item('data', 'memo', '数据', '导出 · 导入 · 清理', fmtBytes(sz.bytes)),
      item('about', 'star', '关于', '版本与说明', 'v' + Miya.version),
      '</div>',

      '<p class="st-note">所有配置只保存在这台设备的 localStorage，不会上传服务器。</p>'
    ].join('');
  }

  /* ---------------- 子页 ---------------- */
  function generalHTML() {
    const s = Miya.settings;
    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<p class="st-group">时钟</p>',
      '<div class="st-card">',
      row('hour12', '12 小时制', '关闭后桌面时钟与消息时间用 24 小时制', s.hour12 !== false),
      '</div>',
      '<p class="st-group">桌面</p>',
      '<div class="st-card">',
      row('showNotices', '显示消息胶囊', '桌面中部的两条通知', s.showNotices !== false),
      row('opaque', '降低透明度', '关掉毛玻璃，减少渲染开销', !!s.opaque),
      '</div>',
      '<p class="st-note">低配设备关掉毛玻璃会顺一些，壁纸也会更清楚。</p>'
    ].join('');
  }

  function chatHTML() {
    const s = Miya.settings;
    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<p class="st-group">回复</p>',
      '<div class="st-card">',
      row('typewriter', '逐字显示', '新回复一个字一个字出现', s.typewriter !== false),
      row('showStatus', '状态与内心', '气泡下方显示心情，点开看内心', s.showStatus !== false),
      row('showThink', '思维链', '让 TA 回之前先想一遍，可点开看', !!s.showThink),
      '</div>',
      '<p class="st-note">这里是全局默认值，单个联系人的「聊天信息」里可以再单独覆盖。</p>',

      '<p class="st-group">提示词</p>',
      '<div class="st-card">',
      row('timeAware', '时间感知', '每轮告诉 TA 现在几点、星期几', s.timeAware !== false),
      '</div>',
      '<p class="st-note">关掉后 TA 不知道现在的时间，容易在半夜说「早上好」。</p>',

      '<p class="st-group">上下文</p>',
      '<div class="st-card">',
      rangeHTML('historyChars', '历史长度', '每轮发给模型的前文上限，越大越连贯，也越费额度',
        s.historyChars || 3200, 800, 8000, 400, ' 字', 'historyChars'),
      '</div>'
    ].join('');
  }

  function lookHTML() {
    const s = Miya.settings;
    const wall = s.wall || '';
    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<p class="st-group">壁纸</p>',
      '<div class="st-wallwrap">',
      wall
        ? '<div class="st-wall" style="background-image:url(\'' + wall + '\')"></div>'
        : '<div class="st-wall is-empty">还没有壁纸</div>',
      '</div>',
      '<div class="st-actions">',
      '<label class="st-btn">上传壁纸<input type="file" accept="image/*" data-wall hidden></label>',
      wall ? '<button class="st-btn is-ghost" type="button" data-wallclear>恢复默认</button>' : '',
      '</div>',
      '<p class="st-note">图片压到 1080 宽再存进本机，不上传服务器。壁纸只覆盖桌面，聊天页背景在各自的「聊天信息」里设。</p>'
    ].join('');
  }

  function apiHTML() {
    const pre = (window.Miya && Miya.World) ? Miya.World.loadPreset() : { temperature: 0.9, maxTokens: 400 };
    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<p class="st-group">后端</p>',
      '<div class="st-card">',
      '  <div class="setting-row">',
      '    <div class="setting-text">',
      '      <span class="setting-name">AI 对话后端</span>',
      '      <span class="setting-desc">/.netlify/functions/chat</span>',
      '    </div>',
      '    <button class="status-pill" type="button" data-test>未检测</button>',
      '  </div>',
      '</div>',
      '<p class="st-note">模型名与密钥在 Netlify 后台的环境变量里（AI_BASE_URL / AI_API_KEY / AI_MODEL），前端碰不到。</p>',

      '<p class="st-group">采样</p>',
      '<div class="st-card">',
      rangeHTML('preset:temperature', '温度', '越高越活泼，越低越稳。默认 0.9',
        pre.temperature, 0, 2, 0.1, '', 'p-temperature'),
      rangeHTML('preset:maxTokens', '回复长度上限', '单条回复最多多少 token，超了会被截断',
        pre.maxTokens, 80, 2000, 20, '', 'p-maxTokens'),
      '</div>',
      '<p class="st-note">这两项和「世界书 → 排版」里的是同一份数据，改一处两处同步。</p>',

      '<p class="st-group">天气</p>',
      '<div class="st-card">',
      fieldHTML('weatherKey'),
      fieldHTML('city'),
      '</div>',
      '<p class="st-note">留空时天气组件显示内置示例，不影响其他功能。</p>'
    ].join('');
  }

  function dataHTML() {
    const sz = sizeOf();
    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<p class="st-group">存储</p>',
      '<div class="st-card">',
      '  <div class="setting-row">',
      '    <div class="setting-text">',
      '      <span class="setting-name">本机占用</span>',
      '      <span class="setting-desc">' + sz.n + ' 个配置项，含联系人、聊天、世界书、表情包</span>',
      '    </div>',
      '    <span class="st-num">' + fmtBytes(sz.bytes) + '</span>',
      '  </div>',
      '</div>',

      '<p class="st-group">备份</p>',
      '<div class="st-actions">',
      '<button class="st-btn" type="button" data-export>导出全部数据</button>',
      '<label class="st-btn is-ghost">导入备份<input type="file" accept="application/json,.json" data-import hidden></label>',
      '</div>',
      '<p class="st-note">导出是一个 JSON 文件，导入会覆盖同名的本地数据。换设备时先导出再导入。</p>',

      '<p class="st-group">危险操作</p>',
      '<button class="danger-btn" type="button" data-clear="chat">清空聊天记录</button>',
      '<button class="danger-btn" type="button" data-clear="all">重置全部本地数据</button>',
      '<p class="st-note">清空聊天只删消息，联系人和档案都还在；重置会连档案一起清掉。</p>'
    ].join('');
  }

  function aboutHTML() {
    const cfg = window.APP_CONFIG || {};
    const ids = {};
    ['desktopApps', 'desktopApps2', 'dockApps'].forEach((k) => {
      (cfg[k] || []).forEach((id) => { ids[id] = 1; });
    });
    const appN = Object.keys(ids).length;

    return [
      '<button class="st-crumb" type="button" data-back>' + SVG('back') + '<span>设置</span></button>',
      '<div class="st-about">',
      '  <p class="st-about-t">Miya 小手机</p>',
      '  <p class="st-about-v">VERSION ' + esc(Miya.version) + '</p>',
      '  <p class="st-about-p">纯前端单页应用。联系人、聊天、世界书、预设全部存在浏览器的 localStorage 里，不上传服务器。</p>',
      '  <p class="st-about-p">聊天走后端 Netlify Function 转发到 OpenAI 兼容接口，密钥只存在服务端环境变量里，前端拿不到。</p>',
      '  <p class="st-about-p">新增应用：写一个 js/xxx.js，调用 Miya.register()，再到 config.js 的数组里加上它的 id。</p>',
      '</div>',
      '<p class="st-group">运行环境</p>',
      '<div class="st-card">',
      '  <div class="setting-row">',
      '    <div class="setting-text">',
      '      <span class="setting-name">版本</span>',
      '      <span class="setting-desc">静态站，Netlify 自动部署</span>',
      '    </div>',
      '    <span class="st-num">v' + esc(Miya.version) + '</span>',
      '  </div>',
      '  <div class="setting-row">',
      '    <div class="setting-text">',
      '      <span class="setting-name">已装应用</span>',
      '      <span class="setting-desc">桌面与 Dock 里排着的全部</span>',
      '    </div>',
      '    <span class="st-num">' + appN + ' 个</span>',
      '  </div>',
      '  <div class="setting-row">',
      '    <div class="setting-text">',
      '      <span class="setting-name">本机占用</span>',
      '      <span class="setting-desc">localStorage 里 miya. 前缀的数据</span>',
      '    </div>',
      '    <span class="st-num">' + fmtBytes(sizeOf().bytes) + '</span>',
      '  </div>',
      '</div>',
      '<p class="st-note">数据只在这台设备。换手机或清缓存前，先去「数据」导出备份。</p>'
    ].join('');
  }

  const CONTENT = {
    general: generalHTML,
    chat: chatHTML,
    look: lookHTML,
    api: apiHTML,
    data: dataHTML,
    about: aboutHTML
  };

  /* ---------------- 渲染 ---------------- */
  function syncHeader() {
    const p = PAGES[S.page] || PAGES.main;
    const t = document.getElementById('app-view-title');
    const sub = document.getElementById('app-view-sub');
    if (t) t.textContent = p.title;
    if (sub) sub.textContent = p.sub;
  }

  function paint(keepScroll) {
    const host = S.host;
    if (!host) return;
    const box = bodyEl();
    const prev = box ? box.scrollTop : 0;

    host.innerHTML = (S.page === 'main') ? mainHTML() : CONTENT[S.page]();
    syncHeader();

    if (box) box.scrollTop = keepScroll ? prev : 0;
  }

  function go(page) {
    const box = bodyEl();
    if (box) S.scroll[S.page] = box.scrollTop;
    S.page = PAGES[page] ? page : 'main';
    paint(false);
    if (box) box.scrollTop = S.scroll[S.page] || 0;
  }

  /* ---------------- 素材 ---------------- */
  function pickWall(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1080;
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * r);
        cv.height = Math.round(img.height * r);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);

        let url = '';
        try { url = cv.toDataURL('image/webp', 0.82); } catch (e) { url = ''; }
        if (!url || url.indexOf('data:image') !== 0) url = cv.toDataURL('image/jpeg', 0.86);

        const prevWall = Miya.settings.wall || '';

        Miya.settings.wall = url;
        Miya.saveSettings();

        /* localStorage 有 5MB 上限，写失败是静默的，这里读回来确认一次 */
        const check = Miya.store.get('settings', {});
        if (!check || check.wall !== url) {
          Miya.settings.wall = prevWall;
          Miya.saveSettings();
          Miya.toast('本机空间不够，换一张小一点的图');
          return;
        }

        Miya.applySettings();
        Miya.toast('壁纸已更新');
        paint(false);
      };
      img.onerror = () => Miya.toast('这张图读不出来，换一张试试');
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }

  function exportAll() {
    const dump = { app: 'miya', version: Miya.version, at: new Date().toISOString(), data: {} };
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.indexOf('miya.') !== 0) return;
        dump.data[k.slice(5)] = localStorage.getItem(k);
      });
    } catch (e) {
      Miya.toast('读取本地数据失败');
      return;
    }
    const keys = Object.keys(dump.data);
    if (!keys.length) { Miya.toast('这里还没有数据'); return; }

    const blob = new Blob([JSON.stringify(dump)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'miya-backup-' + ymd() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    Miya.toast('已导出 ' + keys.length + ' 项');
  }

  function importAll(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      let dump = null;
      try { dump = JSON.parse(rd.result); } catch (e) { dump = null; }
      const data = dump && dump.data ? dump.data : null;
      if (!data || typeof data !== 'object') { Miya.toast('不是 Miya 的备份文件'); return; }

      const keys = Object.keys(data);
      if (!keys.length) { Miya.toast('备份里没有数据'); return; }
      if (!window.confirm('导入会覆盖同名的 ' + keys.length + ' 项本地数据，继续吗？')) return;

      try {
        keys.forEach((k) => {
          if (typeof data[k] !== 'string') return;
          localStorage.setItem('miya.' + k, data[k]);
        });
      } catch (e) {
        Miya.toast('写入失败，可能是空间不够');
        return;
      }
      Miya.toast('已导入 ' + keys.length + ' 项，正在刷新');
      setTimeout(() => location.reload(), 800);
    };
    rd.readAsText(file);
  }

  function clearChat() {
    if (!window.confirm('确定要清空所有聊天记录吗？联系人和档案会保留，此操作不可撤销。')) return false;
    const list = Miya.store.get('chat.contacts.v5', []);
    if (Array.isArray(list)) {
      list.forEach((c) => { if (c) c.messages = []; });
      Miya.store.set('chat.contacts.v5', list);
    }
    return true;
  }

  /* ---------------- 事件 ---------------- */
  function bind(host) {
    host.onclick = (e) => {
      const goBtn = e.target.closest('[data-go]');
      if (goBtn) { go(goBtn.dataset.go); return; }

      const back = e.target.closest('[data-back]');
      if (back) { go('main'); return; }

      /* 开关 */
      const tg = e.target.closest('[data-toggle]');
      if (tg) {
        const key = tg.dataset.toggle;
        Miya.settings[key] = !Miya.settings[key];
        tg.classList.toggle('on', !!Miya.settings[key]);
        tg.setAttribute('aria-checked', String(!!Miya.settings[key]));
        Miya.saveSettings();
        Miya.applySettings();
        Miya.refreshDesktop();
        return;
      }

      /* 壁纸 */
      const wc = e.target.closest('[data-wallclear]');
      if (wc) {
        Miya.settings.wall = '';
        Miya.saveSettings();
        Miya.applySettings();
        Miya.toast('已恢复默认壁纸');
        paint(false);
        return;
      }

      /* 导出 */
      if (e.target.closest('[data-export]')) { exportAll(); return; }

      /* 后端自检 */
      const testBtn = e.target.closest('[data-test]');
      if (testBtn) {
        testBtn.className = 'status-pill';
        testBtn.textContent = '检测中';
        fetch('/.netlify/functions/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'user', content: 'ping' }] })
        })
          .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(() => { testBtn.className = 'status-pill on'; testBtn.textContent = '已连通'; })
          .catch(() => { testBtn.className = 'status-pill err'; testBtn.textContent = '未连通'; });
        return;
      }

      /* 清理 */
      const clr = e.target.closest('[data-clear]');
      if (clr) {
        const type = clr.dataset.clear;
        if (type === 'chat') {
          if (!clearChat()) return;
          Miya.toast('聊天记录已清空');
          paint(false);
        } else {
          if (!window.confirm('确定要重置全部本地数据吗？联系人、聊天、世界书、设置都会消失，此操作不可撤销。')) return;
          Miya.store.clearAll();
          Miya.toast('已重置，正在刷新');
          setTimeout(() => location.reload(), 600);
        }
      }
    };

    /* 滑块与输入 */
    host.oninput = (e) => {
      const el = e.target;

      /* 滑块 */
      const rg = el.closest('[data-range]');
      if (rg) {
        const raw = rg.dataset.range;
        const v = Number(rg.value);
        const suffix = rg.dataset.suffix || '';

        if (raw.indexOf('preset:') === 0) {
          const k = raw.slice(7);
          if (window.Miya && Miya.World) {
            const p = Miya.World.loadPreset();
            p[k] = v;
            Miya.World.savePreset(p);
          }
          const out = host.querySelector('[data-out="p-' + k + '"]');
          if (out) out.textContent = String(v) + suffix;
        } else {
          Miya.settings[raw] = v;
          Miya.saveSettings();
          const out = host.querySelector('[data-out="' + raw + '"]');
          if (out) out.textContent = String(v) + suffix;
        }
        return;
      }

      /* 文本字段：输入即存（去抖 400ms） */
      const input = el.closest('[data-cfg]');
      if (input) {
        clearTimeout(input._t);
        const key = input.dataset.cfg;
        input._t = setTimeout(() => {
          const v = input.value.trim();
          if (v) Miya.store.set('cfg.' + key, v);
          else Miya.store.del('cfg.' + key);

          const pill = host.querySelector('[data-pill="' + key + '"]');
          if (pill) {
            pill.textContent = v ? '已填' : '未填';
            pill.classList.toggle('on', !!v);
          }
          if (key === 'city' && Miya.weather) Miya.weather.render();
        }, 400);
      }
    };

    host.onchange = (e) => {
      const el = e.target;
      if (el.matches('[data-wall]')) {
        pickWall(el.files && el.files[0]);
        el.value = '';
      }
      if (el.matches('[data-import]')) {
        importAll(el.files && el.files[0]);
        el.value = '';
      }
    };
  }

  /* ---------------- 注册 ---------------- */
  function render(host) {
    S.host = host;
    S.page = 'main';
    S.scroll = {};
    paint(false);
    bind(host);
  }

  Miya.register({
    id: 'settings',
    name: '设置',
    icon: 'settings',
    subtitle: '设备 · 服务 · 数据',
    render(host) { render(host); }
  });
})();
