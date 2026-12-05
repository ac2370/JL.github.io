/* =========================================================
 * js/world.js —— 世界层（纯数据 + 提示词组装，不含 UI）
 * ---------------------------------------------------------
 * 三张表，全部以 Character.id（我们这边是 contact.id）为唯一外键：
 *   world.books.v1     词条世界书  Book / Entry
 *   world.groups.v1    世界卷宗    分组 + 人物关系
 *   world.bindings.v1  绑定槽位    全局默认 + 按角色覆盖
 *
 * 对外：Miya.World.buildMessages(character, history, userName)
 *       返回可直接丢给后端 function 的 messages 数组。
 * =======================================================*/
(function () {
  'use strict';

  const Miya = window.Miya;
  if (!Miya) return;

  const BOOK_KEY = 'world.books.v1';
  const GROUP_KEY = 'world.groups.v1';
  const BIND_KEY = 'world.bindings.v1';

  const DEFAULT_WORLD = {
    id: 'world_default',
    name: '默认世界',
    description: '',
    memberIds: [],
    relations: [],
    createdAt: 0,
    updatedAt: 0
  };

  /* ---------------- 存储 ---------------- */
  const loadBooks = () => Miya.store.get(BOOK_KEY, []) || [];
  const saveBooks = (list) => Miya.store.set(BOOK_KEY, list);

  function loadGroups() {
    const list = Miya.store.get(GROUP_KEY, null);
    if (!Array.isArray(list) || !list.length) return [Object.assign({}, DEFAULT_WORLD)];
    if (!list.some((g) => g.id === DEFAULT_WORLD.id)) list.unshift(Object.assign({}, DEFAULT_WORLD));
    return list;
  }
  const saveGroups = (list) => Miya.store.set(GROUP_KEY, list);

  function loadBindings() {
    const raw = Miya.store.get(BIND_KEY, null);
    if (!raw || typeof raw !== 'object') return { global: {}, byCharacter: {} };
    return {
      global: raw.global || {},
      byCharacter: raw.byCharacter || {}
    };
  }
  const saveBindings = (cfg) => Miya.store.set(BIND_KEY, cfg);

  /* ---------------- 绑定：两级兜底 ---------------- */
  /* float 是四级（全局 / App 默认 / 角色默认 / 角色在该 App 的覆盖）。
     我们只有一个聊天 App，压成两级：全局默认 ← 角色覆盖。
     空值/空数组视为“继承”，不覆盖上层。 */
  function mergeSlot(base, over) {
    const out = Object.assign({}, base);
    Object.keys(over || {}).forEach((k) => {
      const v = over[k];
      if (v === undefined || v === null) return;
      if (Array.isArray(v) && !v.length) return;
      if (typeof v === 'string' && !v.trim()) return;
      out[k] = v;
    });
    return out;
  }

  function resolveBinding(characterId) {
    const cfg = loadBindings();
    const over = (cfg.byCharacter || {})[characterId] || {};
    return mergeSlot(cfg.global || {}, over);
  }

  function setBinding(characterId, slot) {
    const cfg = loadBindings();
    cfg.byCharacter[characterId] = Object.assign({}, cfg.byCharacter[characterId], slot);
    saveBindings(cfg);
  }

  /* ---------------- 条目激活 ---------------- */
  function keysOf(entry) {
    return String(entry.key || '')
      .split(/[,，;；]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function isActivated(entry, contextText, activateAll) {
    if (!entry || entry.disable) return false;
    if (entry.constant) return true;
    if (activateAll) return true;

    const keys = keysOf(entry);
    if (!keys.length) return false;

    const hay = String(contextText || '').toLowerCase();
    const hit = keys.some((k) => hay.indexOf(k.toLowerCase()) >= 0);
    if (!hit) return false;

    const p = typeof entry.probability === 'number' ? entry.probability : 100;
    if (p < 100 && Math.random() * 100 > p) return false;
    return true;
  }

  /* ---------------- 宏 ---------------- */
  function macro(text, ctx) {
    return String(text == null ? '' : text)
      .replace(/\{\{char\}\}/g, ctx.char || '')
      .replace(/\{\{user\}\}/g, ctx.user || '')
      .replace(/\{\{description\}\}/g, ctx.description || '')
      .replace(/\{\{personality\}\}/g, ctx.personality || '');
  }

  /* ---------------- 卷宗关系 ---------------- */
  function groupOf(characterId, groups) {
    return groups.filter((g) => (g.memberIds || []).indexOf(characterId) >= 0)[0] || null;
  }

  function formatRelations(characterId, nameOf) {
    const groups = loadGroups();
    const g = groupOf(characterId, groups);
    if (!g) return '';

    const parts = [];
    if (g.name && g.id !== DEFAULT_WORLD.id) parts.push('当前世界观：' + g.name);
    if (g.description) parts.push('世界观描述：' + g.description);

    const others = (g.memberIds || []).filter((id) => id !== characterId);
    if (others.length) {
      parts.push('同世界角色：' + others.map((id) => nameOf(id)).filter(Boolean).join('、'));
    }

    const lines = [];
    (g.relations || []).forEach((r) => {
      if (r.from === characterId && r.to !== characterId) {
        lines.push(nameOf(characterId) + '是' + nameOf(r.to) + '的' + r.label + '。');
      } else if (r.to === characterId && r.from !== characterId) {
        lines.push(nameOf(r.from) + '是' + nameOf(characterId) + '的' + r.label + '。');
      }
    });
    if (lines.length) parts.push('\n' + lines.join('\n'));

    return parts.join('\n');
  }

  /* ---------------- 组装 ---------------- */
  function recentContext(history, n) {
    return history.slice(-(n || 10)).map((m) => m.content || '').join('\n');
  }

  function buildMessages(character, history, userName) {
    const name = character && character.name ? character.name : '一个人';
    const me = userName || '我';
    const ctx = {
      char: name,
      user: me,
      description: (character && character.persona) || '',
      personality: (character && character.personality) || ''
    };

    const slot = resolveBinding(character && character.id);
    const wantIds = Array.isArray(slot.worldBookIds) ? slot.worldBookIds : [];
    const books = loadBooks().filter((b) => !wantIds.length || wantIds.indexOf(b.id) >= 0);

    const activationText = recentContext(history, 10);
    const before = [];
    const after = [];
    const atDepth = [];

    books.forEach((book) => {
      (book.entries || []).forEach((entry) => {
        if (!isActivated(entry, activationText, slot.activateAllWorldBooks)) return;
        const text = macro(entry.content, ctx).trim();
        if (!text) return;
        const pos = entry.position || 'after_char';
        const order = typeof entry.insertion_order === 'number' ? entry.insertion_order : 100;
        const item = { text: text, order: order, depth: typeof entry.depth === 'number' ? entry.depth : 4 };

        if (pos === 'before_char') before.push(item);
        else if (pos === 'at_depth') atDepth.push(item);
        else after.push(item);
      });
    });

    const byOrder = (a, b) => a.order - b.order;
    before.sort(byOrder);
    after.sort(byOrder);
    atDepth.sort(byOrder);

    /* 角色设定块 */
    const core = ['你正在扮演「' + name + '」，用手机和「' + me + '」聊天。'];
    if (character && character.persona) core.push('【人设】\n' + character.persona);
    if (character && character.personality) core.push('【性格】\n' + character.personality);
    if (character && character.briefPersona) core.push('【关系摘要】\n' + character.briefPersona);
    if (character && character.tags && character.tags.length) core.push('【标签】' + character.tags.join('、'));

    core.push([
      '【聊天规则】',
      '1. 只写这个人会发出来的消息，不要旁白、不要动作描写、不要括号里的心理活动。',
      '2. 一次 1~2 句，短、口语，像真的在发手机消息。',
      '3. 不要复述对方刚说的话，不要每句都反问。',
      '4. 不知道的就含糊带过，不要编造设定以外的身份和经历。',
      '5. 不要提你是 AI，也不要跳出角色解释自己。'
    ].join('\n'));

    const rel = formatRelations(character && character.id, (id) => {
      if (id === (character && character.id)) return name;
      const found = (window.Miya && Miya.ChatPeek) ? Miya.ChatPeek.nameOf(id) : '';
      return found || '某人';
    });

    const sysParts = [];
    if (before.length) sysParts.push(before.map((x) => x.text).join('\n\n'));
    sysParts.push(core.join('\n\n'));
    if (after.length) sysParts.push(after.map((x) => x.text).join('\n\n'));
    if (rel) sysParts.push('【世界】\n' + rel);

    const messages = [{ role: 'system', content: sysParts.join('\n\n') }].concat(history);

    /* at_depth：插进对话历史，depth=0 表示紧贴最后一条之前 */
    atDepth.forEach((item) => {
      const idx = Math.max(1, messages.length - 1 - Math.max(0, item.depth));
      messages.splice(idx, 0, { role: 'system', content: item.text });
    });

    return messages;
  }

  Miya.World = {
    loadBooks: loadBooks,
    saveBooks: saveBooks,
    loadGroups: loadGroups,
    saveGroups: saveGroups,
    loadBindings: loadBindings,
    saveBindings: saveBindings,
    resolveBinding: resolveBinding,
    setBinding: setBinding,
    isActivated: isActivated,
    formatRelations: formatRelations,
    buildMessages: buildMessages,
    DEFAULT_WORLD_ID: DEFAULT_WORLD.id
  };
})();
