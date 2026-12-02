/* =========================================================
 * js/worldbook.js
 * 世界书：设定词条。纯本地数据，不涉及 AI 调用。
 * 需要「AI 根据词条生成设定」时，走和聊天同一个后端：
 *   fetch('/.netlify/functions/chat', { method:'POST', body: JSON.stringify({ messages }) })
 * =======================================================*/
(function () {
  'use strict';

  const WORLD = [
    { title: '雨天的房间', keys: ['雨', '窗', '毛玻璃'], desc: '房间朝西，下午四点以后光线会变得很软。窗纱一直拉着，只把风放进来。' },
    { title: '我们的时区', keys: ['时差', '凌晨'], desc: '你那边比这里早两个小时，所以「晚安」总是我先说，最后一句却是你。' },
    { title: '星星的名字', keys: ['约定', '一万颗'], desc: '没有人真的数过一万颗，但那天我们都假装数完了。' }
  ];

  Miya.register({
    id: 'worldbook',
    name: '世界书',
    icon: 'worldbook',
    subtitle: '设定与词条',
    render(host) {
      host.innerHTML = [
        '<p class="section-title">词条</p>',
        WORLD.map((w) => [
          '<article class="glass-card entry">',
          '  <h3>' + Miya.esc(w.title) + '</h3>',
          '  <p>' + Miya.esc(w.desc) + '</p>',
          '  <span class="tagline">' + Miya.esc(w.keys.join(' · ')) + '</span>',
          '</article>'
        ].join('')).join('')
      ].join('');
    }
  });
})();
