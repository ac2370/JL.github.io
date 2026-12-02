/* =========================================================
 * js/modules/settings.js
 * 设置：外观开关（实时生效）/ 时制 / 数据清理 / 关于
 * =======================================================*/
(function () {
  'use strict';

  function rowHTML(key, name, desc, on) {
    return [
      '<div class="setting-row">',
      '  <div class="setting-text">',
      '    <span class="setting-name">' + Miya.esc(name) + '</span>',
      '    <span class="setting-desc">' + Miya.esc(desc) + '</span>',
      '  </div>',
      '  <button class="switch' + (on ? ' on' : '') + '" type="button" role="switch" aria-checked="' + !!on + '" data-toggle="' + key + '"></button>',
      '</div>'
    ].join('');
  }

  function render(host) {
    const s = Miya.settings;

    host.innerHTML = [
      '<p class="section-title">外观</p>',
      '<div class="glass-card setting-list">',
      rowHTML('hour12', '12 小时制', '关闭后使用 24 小时制时钟', s.hour12),
      rowHTML('showNotices', '显示消息胶囊', '桌面底部的两条通知', s.showNotices),
      rowHTML('opaque', '降低透明度', '关闭毛玻璃，减少渲染开销', s.opaque),
      '</div>',

      '<p class="section-title">数据</p>',
      '<button class="danger-btn" type="button" data-clear="chat">清空聊天记录</button>',
      '<button class="danger-btn" type="button" data-clear="forum">清空论坛帖子</button>',
      '<button class="danger-btn" type="button" data-clear="all">重置全部本地数据</button>',

      '<p class="section-title">关于</p>',
      '<div class="glass-card about-card">',
      '  <p>Miya 小手机 v' + Miya.version + '</p>',
      '  <p>纯前端单页应用，所有数据保存在浏览器 localStorage，不上传服务器。</p>',
      '  <p>新增应用：写一个 js/modules/xxx.js，调用 Miya.register()，再到 config.js 里加上 id。</p>',
      '</div>'
    ].join('');

    /* 开关 */
    Miya.$$('[data-toggle]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle;
        Miya.settings[key] = !Miya.settings[key];
        btn.classList.toggle('on', Miya.settings[key]);
        btn.setAttribute('aria-checked', String(!!Miya.settings[key]));
        Miya.saveSettings();
        Miya.applySettings();
        Miya.refreshDesktop();
      });
    });

    /* 清理 */
    Miya.$$('[data-clear]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.clear;
        const label = { chat: '聊天记录', forum: '论坛帖子', all: '全部本地数据' }[type];
        if (!window.confirm('确定要清空' + label + '吗？此操作不可撤销。')) return;

        if (type === 'all') Miya.store.clearAll();
        else Miya.store.del(type === 'chat' ? 'chat.threads' : 'forum.posts');

        Miya.toast('已清空' + label);
        render(host);
      });
    });
  }

  Miya.register({
    id: 'settings',
    name: '设置',
    icon: 'settings',
    subtitle: '外观与数据',
    render(host) { render(host); }
  });
})();
