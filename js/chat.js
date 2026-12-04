/* =========================================================
 * js/chat.js
 * 聊天模块（老版手机 QQ）：消息 / 联系人 / 动态 + 对话框
 * ---------------------------------------------------------
 * 结构参考 doremy1203/doremy.float.phone 的 contacts 实现：
 *   - ChatContact 是一等公民（这里额外挂了消息与动态）
 *   - 添加好友走「搜索 → 详细资料 → 朋友验证」三段，
 *     成功后写一条系统消息再进会话
 *   - 联系人按拼音首字母分组，右侧字母索引
 *
 * 路由：
 *   #/app/chat              三页（消息 / 联系人 / 动态）
 *   #/app/chat/new          添加朋友（搜索 → 资料 → 验证）
 *   #/app/chat/requests     新的朋友
 *   #/app/chat/<id>         和某人的对话框
 *
 * 前端不保存任何 API Key，AI 请求统一走 /.netlify/functions/chat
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
  /* Miya.store 内部会加 miya. 前缀，这里只写后半段 */
  const KEY = 'chat.contacts.v5';
  const REQ_KEY = 'chat.requests.v1';
  const ME = { id: 'me', name: '(^_^)', face: '我' };

  const esc = (s) => Miya.esc(s == null ? '' : s);
  const nowText = () => Miya.hhmm(new Date());

  const load = () => Miya.store.get(KEY, []);
  const save = (list) => Miya.store.set(KEY, list);
  const findContact = (list, id) => list.filter((c) => c.id === id)[0];

  /* 可搜索到的人。
     现在留空：一开始没有任何联系人，名字由你自己建。
     以后接了后端搜索（像 float 的角色库），把搜索结果塞进这里即可，
     搜索 → 详细资料 → 朋友验证 三段流程不用改。 */
  const POOL = [];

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

  function faceOf(c) {
    const raw = String((c && c.cls) || '');
    if (/^is-[abc]$/.test(raw)) return raw;
    return 'is-' + 'abc'[hash(c && c.id) % 3];
  }

  function summary(c) {
    const list = c.messages || [];
    if (!list.length) return c.number ? ('号码 ' + c.number) : '还没有聊过';
    const m = list[list.length - 1];
    if (m.type === 'system') return m.text;
    if (m.type === 'voice') return '[语音] ' + (m.dur || '') + '"';
    if (m.type === 'transfer') return '[转账] ' + m.amount;
    return (m.from === 'me' ? '我: ' : '') + m.text;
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
    return '<div class="oq-empty"><div>' + esc(title) + '</div><div>' + esc(hint) + '</div></div>';
  }

  function avatar(c, extra) {
    return '<span class="oq-face ' + faceOf(c) + (extra ? ' ' + extra : '') + '">' +
      esc(initial(c ? c.name : '?')) + '</span>';
  }

  /* 拼音首字母：姓名常用字静态表，查不到归 # */
  const PY_SOURCE = {
    A: '阿安艾爱敖奥',
    B: '白百柏班包宝鲍贝卞别宾冰波伯卜步毕边炳博',
    C: '蔡曹岑柴常畅超陈成程池迟崔春楚储从丛淳传纯慈聪',
    D: '戴单党邓狄刁丁董窦杜段端道德东冬旦迪典定栋都豆顿',
    E: '鄂恩',
    F: '范方房费冯凤符傅付富斐枫芳飞芬峰锋',
    G: '甘高葛耿弓龚宫顾关管桂郭国谷古固冠光广果',
    H: '韩郝何贺洪侯胡花华黄惠慧海涵汉航浩禾荷恒红宏虹虎化淮欢环辉汇会',
    J: '姬纪季冀贾简江姜蒋焦解金靳景敬居鞠佳嘉建剑娇杰洁捷今津瑾京晶静久菊娟君俊',
    K: '康孔寇匡邝柯可克凯楷珂科坤',
    L: '赖蓝郎劳雷冷黎李厉利连莲梁廖林凌刘柳龙娄卢鲁陆路吕罗骆洛乐兰岚朗蕾莉丽礼力立联良亮列琳铃玲领流六露璐伦',
    M: '马麦满毛茅梅孟米苗闵明莫牟穆玛曼漫芒茂眉美蒙梦迷密绵敏铭模默木沐',
    N: '那纳南倪聂宁牛农努娜乃奈男楠妮年念凝妞暖诺',
    O: '欧区',
    P: '潘庞裴彭皮平蒲濮浦培佩朋鹏品萍朴',
    Q: '戚齐祁钱强乔秦邱秋屈曲权全泉青清晴庆琼群琪琦启千茜倩巧芹琴沁卿',
    R: '冉饶任荣容阮芮瑞蕊仁日融如茹汝锐润',
    S: '萨赛桑沙山商尚邵佘申沈盛施石时史舒帅双水司松宋苏孙索素思斯四随岁穗莎珊善少绍深生圣诗世守书树霜顺硕丝',
    T: '谈谭汤唐陶滕田佟童涂屠泰太棠涛桃特天甜亭婷彤桐同图团',
    W: '万汪王卫魏温文翁巫邬吴伍武韦惟维伟纬未蔚味渭慰雯婉望',
    X: '西奚习席夏鲜向项萧肖谢辛邢幸熊徐许薛旬雪璇轩宣玄学勋迅秀修欣心新星兴行杏雄旭绪续',
    Y: '严言阎颜晏杨姚叶易殷尹应尤于余俞虞禹郁喻元袁岳云恽亚雅燕阳洋遥耀野业一衣依仪宜义艺忆亦奕益毅音银印英莹颖影永勇优幽悠友有又右幼愉宇雨语玉育裕誉渊缘远苑月悦越芸韵',
    Z: '曾查翟詹章张赵甄郑支钟周朱诸祝庄卓邹祖左宗紫子自字梓竹主珠柱转壮准琢姿资滋总纵走族钻最尊佐作坐座'
  };

  /* 常用字补充表：称呼、日常字、常见名用字，减少落到 # 的情况 */
  const PY_EXTRA = {
    A: '啊哎唉唉俺按暗昂',
    B: '八巴把爸吧拔罢白百摆败拜班般板半办伴帮包宝饱保报抱杯背悲北贝备被本笨逼比笔必毕闭边变便遍标表别宾冰兵并病拨波播伯博补不布步部',
    C: '擦猜才材财采彩菜参餐残蚕灿仓藏操草册侧测层叉查茶察差拆柴馋缠产常长尝场畅唱抄超朝潮吵车彻尘沉衬称城成呈承诚乘惩橙吃池迟持尺齿赤翅冲充虫崇抽仇愁丑臭出初除厨楚处触川穿传船串窗床闯创吹垂春纯唇词慈此刺次聪从丛粗促醋催脆村存寸错',
    D: '搭打大呆代带待袋戴单担心丹胆但担淡蛋当挡党荡刀导岛倒到道得德的灯等低敌底地第弟点电店垫殿叼吊调掉爹叠丁盯顶定丢东冬董懂动冻洞都斗豆逗督独读堵杜度渡端短段断堆队对吨蹲顿多朵躲',
    E: '额恶饿儿而耳二',
    F: '发罚法帆翻凡烦反返饭方房防访放飞非肥废费分纷粉份丰风封疯峰逢凤夫扶服浮符福府父付妇负附复副富',
    G: '该改盖干甘敢感刚钢港高告哥歌格个各给根跟更工公功共勾姑孤古谷股骨鼓固故瓜挂乖怪关观官管惯光广归规鬼贵桂滚锅国果过',
    H: '哈孩海害含寒喊汉汗好号浩喝合何和河荷核盒贺黑很恨恒红宏虹洪后厚候呼忽胡湖虎互户护花华划画话怀坏欢还环缓换黄灰挥辉回悔汇会惠昏婚混活火伙或货',
    J: '击鸡积基激及吉级极即急集几己挤计记纪技季既继加夹家甲假价架尖坚间肩减检简见件建剑健渐江姜将讲奖匠交娇胶角脚叫教街节结姐解介界借今金津紧进近京经惊精井景警净静境九久酒旧救就居局举巨句具剧聚卷决绝军君俊珺',
    K: '咖卡开凯刊看康抗考靠科棵可克刻客课肯空孔恐控口扣哭苦库裤夸块快宽款狂况亏昆困扩',
    L: '拉来蓝篮懒烂郎狼朗浪劳老乐雷累冷离李里理力立丽利连莲脸练恋良凉梁两亮聊列林临淋灵玲铃零领令刘流留六龙楼露陆路鹿绿乱略伦轮论罗落',
    M: '妈麻马吗埋买卖麦满慢忙猫毛没眉梅每美妹门们萌蒙梦迷米密蜜眠面苗秒妙民敏名明鸣命摸模摩磨末墨默母木目沐幕慕',
    N: '拿哪那内嫩能你尼泥年念娘鸟您宁牛农弄努怒女暖诺',
    O: '哦欧偶',
    P: '爬怕拍排牌派盘判盼旁胖跑泡陪培赔佩配喷盆朋碰批皮疲匹偏篇漂票拼贫品平评苹凭瓶扑铺朴普谱',
    Q: '七妻期齐其奇骑棋旗起气汽器千牵签前钱浅欠枪强墙抢敲桥巧悄切亲芹琴勤青轻清情晴请庆穷秋求球区曲屈取去圈全权泉拳劝缺却确裙群',
    R: '然燃染让饶绕惹热人忍认任扔仍日荣容融柔肉如乳入软锐瑞润若弱',
    S: '撒洒赛三伞散桑扫嫂色森杀沙啥傻晒山闪扇善伤商上尚烧少绍舌蛇舍设社射谁深身神沈审甚生声胜师诗施十石时识实拾食史使始世市式事试视是收手守首受书叔舒树数刷帅双水睡顺说丝司私思斯死四寺松送宋搜苏俗诉素速宿酸算虽随岁碎孙所索锁',
    T: '他她它塔台太谈弹汤唐堂糖躺逃桃陶讨套特疼腾提题体替天添田甜挑条跳贴铁听亭庭停挺通同桐童头投图涂土兔团推腿退托拖脱',
    W: '挖哇歪外弯完玩晚碗万王网往忘望危威为围唯维伟尾委卫未位味喂温文闻问我握屋无五午武舞务物',
    X: '西吸希息稀席习洗喜系细下夏先仙鲜闲显现线相香想向像消小晓校笑些写谢心辛欣新信星兴行醒姓幸兄雄熊休修秀需徐许序续宣选学雪寻训小珺',
    Y: '压呀牙芽雅亚烟严言岩眼演央羊阳杨洋养样邀摇咬药要爷也业叶夜一衣依医仪宜已以义艺忆议亦意因音银引饮印应英迎影硬用优忧悠尤由油游友有又右于余鱼愉与宇羽雨语玉育遇元园员原圆源远院愿约月悦越云允运韵雅燕',
    Z: '杂再在咱赞早造则怎增扎炸摘窄粘展站张章涨招找照折者这真针珍阵振镇争征整正证支只知织直值职植止纸指至志制治质中忠终钟种众重州周洲粥朱珠猪竹主住助注祝专转庄装壮状追准捉桌资子紫字自走足族组祖钻嘴最罪醉尊昨左作坐做'
  };

  const PY_INDEX = (function () {
    const map = {};
    [PY_SOURCE, PY_EXTRA].forEach((src) => {
      Object.keys(src).forEach((letter) => {
        for (const ch of src[letter]) map[ch] = letter;
      });
    });
    return map;
  })();

  function pyInitial(name) {
    const s = String(name || '').trim();
    if (!s) return '#';
    const first = s[0];
    if (/[A-Za-z]/.test(first)) return first.toUpperCase();
    if (/[0-9]/.test(first)) return '#';
    return PY_INDEX[first] || '#';
  }

  /* 备注查不到时退回昵称的首字母 */
  function contactInitial(c) {
    const a = pyInitial(c.note || c.name);
    if (a !== '#') return a;
    return pyInitial(c.name);
  }

  /* ============ 3. 三页骨架 ============ */
  let currentTab = 'chat';
  let filterText = '';

  function enterFull() {
    const c = Miya.$('#app-view-container');
    if (c) c.classList.add('is-chat-full');
  }

  function headHTML(tab) {
    if (tab === 'chat') {
      return [
        '<header class="oq-head">',
        '  <span class="oq-face is-a">' + esc(ME.face) + '</span>',
        '  <div class="oq-me">',
        '    <div class="oq-me-info">',
        '      <span class="oq-me-name">' + esc(ME.name) + '<i class="oq-dot is-off"></i></span>',
        '      <span class="oq-me-state">离线</span>',
        '    </div>',
        '  </div>',
        '  <button class="oq-plus" type="button" data-new aria-label="添加朋友">' + plusIcon() + '</button>',
        '</header>'
      ].join('');
    }
    return [
      '<header class="oq-head">',
      '  <span class="oq-head-title">' + (tab === 'contacts' ? '联系人' : '动态') + '</span>',
      '  <button class="oq-plus" type="button" data-new aria-label="添加朋友">' + plusIcon() + '</button>',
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
    const showSearch = currentTab === 'chat' || currentTab === 'contacts';
    host.innerHTML = [
      '<div class="oq-app">',
      headHTML(currentTab),
      showSearch
        ? '<div class="oq-search">' + searchIcon() +
          '<input type="text" data-filter placeholder="' + (currentTab === 'chat' ? '搜索' : '搜索联系人') + '" value="' + esc(filterText) + '">' +
          '</div>'
        : '',
      '<div class="oq-body" data-list></div>',
      tabbarHTML(currentTab),
      '</div>'
    ].join('');

    Miya.$$('[data-tab]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentTab === btn.dataset.tab) return;
        currentTab = btn.dataset.tab;
        filterText = '';
        shell(host);
      });
    });

    host.querySelector('[data-new]').addEventListener('click', () => {
      location.hash = '#/app/chat/new';
    });

    const input = host.querySelector('[data-filter]');
    if (input) {
      input.addEventListener('input', () => {
        filterText = input.value;
        paint(host);
      });
    }

    paint(host);
  }

  function paint(host) {
    const list = host.querySelector('[data-list]');
    if (!list) return;
    list.className = 'oq-body';
    const app = host.querySelector('.oq-app');
    const oldAlpha = app.querySelector('.oq-alpha');
    if (oldAlpha) oldAlpha.remove();

    if (currentTab === 'moments') { momentsView(host, list); return; }
    if (currentTab === 'contacts') { contactsView(list, app); return; }
    chatView(list);
  }

  /* ---------- 3.1 消息 ---------- */
  function chatView(list) {
    const kw = filterText.trim().toLowerCase();
    let all = sorted(load());
    if (kw) all = all.filter((c) => ((c.name || '') + ' ' + (c.note || '') + ' ' + summary(c)).toLowerCase().indexOf(kw) >= 0);

    list.innerHTML = all.length
      ? all.map((c) => [
        '<button class="oq-item" type="button" data-open="' + esc(c.id) + '">',
        avatar(c),
        '  <span class="oq-item-main">',
        '    <span class="oq-item-top">',
        '      <span class="oq-item-name">' + esc(c.note || c.name) + '</span>',
        '      <span class="oq-item-time">' + esc(lastTime(c)) + '</span>',
        '    </span>',
        '    <span class="oq-item-sub">' + esc(summary(c)) + '</span>',
        '  </span>',
        '</button>'
      ].join('')).join('')
      : emptyBox(kw ? '没有匹配的会话' : '还没有聊天', kw ? '换个词试试' : '点右上角的 +，先加一个人');

    bindOpen(list);
  }

  /* ---------- 3.2 联系人 ---------- */
  function contactsView(list, app) {
    list.classList.add('is-contacts');
    const kw = filterText.trim().toLowerCase();
    const all = load();
    const filtered = kw
      ? all.filter((c) => ((c.name || '') + ' ' + (c.note || '') + ' ' + (c.number || '')).toLowerCase().indexOf(kw) >= 0)
      : all;

    const groups = {};
    filtered.forEach((c) => {
      const L = contactInitial(c);
      (groups[L] = groups[L] || []).push(c);
    });
    const letters = Object.keys(groups).sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)));

    let html = '';

    if (!kw) {
      html += [
        '<button class="oq-item is-contacts" type="button" data-requests>',
        '  <span class="oq-face is-new">' + contactIcon() + '</span>',
        '  <span class="oq-item-main">',
        '    <span class="oq-item-top"><span class="oq-item-name">新的朋友</span></span>',
        '    <span class="oq-item-sub">' + (pendingCount() ? (pendingCount() + ' 条待处理') : '暂无待处理') + '</span>',
        '  </span>',
        '  <span class="oq-item-arrow">' + chevronRight() + '</span>',
        '</button>'
      ].join('');
    }

    if (!filtered.length) {
      html += emptyBox(kw ? '没有找到这个人' : '还没有联系人', kw ? '换个名字试试' : '点右上角的 +，建一个人');
    } else {
      letters.forEach((L) => {
        html += '<div class="oq-letter-head" data-letter="' + L + '">' + L + '</div>';
        groups[L].forEach((c) => {
          html += [
            '<button class="oq-item is-contacts" type="button" data-open="' + esc(c.id) + '">',
            avatar(c),
            '  <span class="oq-item-main">',
            '    <span class="oq-item-top">',
            '      <span class="oq-item-name">' + esc(c.note || c.name) + '</span>',
            '      <span class="oq-item-time">' + esc(lastTime(c)) + '</span>',
            '    </span>',
            '    <span class="oq-item-sub">' + esc(c.note ? c.name : (c.number ? ('号码 ' + c.number) : '这个人很安静，什么也没写')) + '</span>',
            '  </span>',
            '  <span class="oq-item-arrow">' + chevronRight() + '</span>',
            '</button>'
          ].join('');
        });
      });
    }

    list.innerHTML = html;

    const reqBtn = list.querySelector('[data-requests]');
    if (reqBtn) reqBtn.addEventListener('click', () => { location.hash = '#/app/chat/requests'; });

    bindOpen(list);

    if (letters.length > 1 && !kw) {
      const bar = document.createElement('div');
      bar.className = 'oq-alpha';
      bar.innerHTML = letters.map((L) => '<button type="button" data-letter-go="' + L + '">' + L + '</button>').join('');
      app.appendChild(bar);
      Miya.$$('[data-letter-go]', bar).forEach((btn) => {
        btn.addEventListener('click', () => {
          const head = list.querySelector('[data-letter="' + btn.dataset.letterGo + '"]');
          if (!head) return;
          const delta = head.getBoundingClientRect().top - list.getBoundingClientRect().top;
          list.scrollTop += delta - 1;
        });
      });
    }
  }

  function pendingCount() {
    return (Miya.store.get(REQ_KEY, []) || []).filter((r) => r.status === 'pending').length;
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
      if (!findContact(arr, ME.id)) {
        arr.push({ id: ME.id, name: ME.name, cls: 'is-a', note: '', number: '', messages: [], moments: [], ts: Date.now() });
      }
      findContact(arr, ME.id).moments.unshift({
        id: 'my' + Date.now(), ts: Date.now(), time: '刚刚', text: text, likes: 0, liked: false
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
      '    <span class="oq-post-name">' + esc(who.note || who.name) + '</span>',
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

  /* ============ 4. 添加朋友：搜索 → 详细资料 → 朋友验证 ============ */
  function addFriendView(host) {
    enterFull();
    let step = 'search';
    let query = '';
    let target = null;
    let greeting = '我是' + ME.name;

    host.className = 'app-page oq-host';
    host.innerHTML = '<div class="oq-app oq-new"><div data-head></div><div class="oq-add-body" data-body></div></div>';
    const head = host.querySelector('[data-head]');
    const body = host.querySelector('[data-body]');

    function leave() {
      currentTab = 'contacts';
      location.hash = '#/app/chat';
    }

    function renderHead() {
      const title = step === 'search' ? '添加朋友' : step === 'profile' ? '详细资料' : '朋友验证';
      head.innerHTML = [
        '<header class="oq-nav">',
        '  <button class="oq-nav-btn" type="button" data-back>' + chevronLeft() + '</button>',
        '  <div class="oq-nav-mid"><span class="oq-nav-name">' + title + '</span></div>',
        '  <button class="oq-nav-btn is-end" type="button" data-close>关闭</button>',
        '</header>'
      ].join('');
      head.querySelector('[data-back]').addEventListener('click', () => {
        if (step === 'greeting') { step = 'profile'; paint(); return; }
        if (step === 'profile') { step = 'search'; paint(); return; }
        leave();
      });
      head.querySelector('[data-close]').addEventListener('click', leave);
    }

    /* --- 阶段一：搜索 --- */
    function renderSearch() {
      const kw = query.trim().toLowerCase();
      const added = load().map((c) => c.id);
      const pool = POOL.filter((p) => added.indexOf(p.id) < 0)
        .filter((p) => !kw || (p.name + ' ' + p.number + ' ' + p.sign).toLowerCase().indexOf(kw) >= 0);

      body.innerHTML = [
        '<div class="oq-searchbar">' + searchIcon(),
        '  <input type="text" data-q placeholder="昵称 / 号码" value="' + esc(query) + '" autocomplete="off">',
        query ? '<button class="oq-clear" type="button" data-clear>' + closeIcon() + '</button>' : '',
        '</div>',
        pool.length ? '<div class="oq-section">可添加的人</div>' : '',
        pool.length
          ? '<div class="oq-pool">' + pool.map((p) => [
            '<button class="oq-pool-item" type="button" data-pick="' + esc(p.id) + '">',
            '<span class="oq-face ' + (p.cls || 'is-a') + '">' + esc(initial(p.name)) + '</span>',
            '  <span class="oq-pool-main">',
            '    <span class="oq-pool-name">' + esc(p.name) + '</span>',
            '    <span class="oq-pool-sub">号码 ' + esc(p.number) + ' · ' + esc(p.sign) + '</span>',
            '  </span>',
            '</button>'
          ].join('')).join('') + '</div>'
          : kw
            ? [
              '<div class="oq-empty-box">没有找到「' + esc(query.trim()) + '」<br>不存在的人可以自己建一个</div>',
              '<button class="oq-btn is-primary" type="button" data-create>创建「' + esc(query.trim()) + '」</button>'
            ].join('')
            : '<div class="oq-empty-box">还没有可添加的人<br>输入一个名字，自己建一个</div>'
      ].join('');

      const input = body.querySelector('[data-q]');
      input.addEventListener('input', () => {
        query = input.value;
        renderSearch();
        const again = body.querySelector('[data-q]');
        again.focus();
        again.setSelectionRange(query.length, query.length);
      });

      const clear = body.querySelector('[data-clear]');
      if (clear) clear.addEventListener('click', () => { query = ''; renderSearch(); });

      Miya.$$('[data-pick]', body).forEach((btn) => {
        btn.addEventListener('click', () => {
          target = POOL.filter((p) => p.id === btn.dataset.pick)[0] || null;
          if (target) { step = 'profile'; paint(); }
        });
      });

      const create = body.querySelector('[data-create]');
      if (create) create.addEventListener('click', () => {
        target = {
          id: 'c' + Date.now(),
          name: query.trim(),
          number: '',
          sign: '刚加的新朋友。',
          cls: 'is-' + 'abc'[hash(query) % 3],
          online: true
        };
        step = 'profile';
        paint();
      });

      setTimeout(() => { if (step === 'search' && document.body.contains(input)) input.focus(); }, 40);
    }

    /* --- 阶段二：详细资料 --- */
    function renderProfile() {
      body.innerHTML = [
        '<div class="oq-profile">',
        '  <span class="oq-face ' + (target.cls || 'is-a') + '">' + esc(initial(target.name)) + '</span>',
        '  <div class="oq-profile-name">' + esc(target.name) + '</div>',
        target.number ? '<div class="oq-profile-line">号码 ' + esc(target.number) + '</div>' : '<div class="oq-profile-line">新朋友</div>',
        '  <p class="oq-profile-sign">' + esc(target.sign || '这个人什么也没写。') + '</p>',
        '</div>',
        '<button class="oq-btn is-primary" type="button" data-add>添加到通讯录</button>'
      ].join('');

      body.querySelector('[data-add]').addEventListener('click', () => { step = 'greeting'; paint(); });
    }

    /* --- 阶段三：朋友验证 --- */
    function renderGreeting() {
      body.innerHTML = [
        '<div class="oq-section">发送添加朋友申请</div>',
        '<textarea class="oq-textarea" data-greeting maxlength="80">' + esc(greeting) + '</textarea>',
        '<button class="oq-btn is-primary" type="button" data-send>发送</button>',
        '<button class="oq-btn is-ghost" type="button" data-cancel>取消</button>'
      ].join('');

      const area = body.querySelector('[data-greeting]');
      area.addEventListener('input', () => { greeting = area.value; });
      setTimeout(() => area.focus(), 40);

      body.querySelector('[data-cancel]').addEventListener('click', () => { step = 'profile'; paint(); });
      body.querySelector('[data-send]').addEventListener('click', () => {
        const text = (body.querySelector('[data-greeting]').value || '').trim();
        commit(text);
      });
    }

    function commit(text) {
      if (!target) { leave(); return; }
      const arr = load();
      if (arr.some((c) => c.id === target.id)) {
        Miya.toast('已经加过这个人了');
        leave();
        return;
      }

      const t = nowText();
      const contact = {
        id: target.id,
        name: target.name,
        note: '',
        number: target.number || '',
        sign: target.sign || '',
        cls: target.cls || 'is-a',
        online: target.online !== false,
        ts: Date.now(),
        messages: [],
        moments: []
      };

      contact.messages.push({
        type: 'system',
        text: ME.name + ' 已添加了 ' + target.name + '，现在可以开始聊天了。',
        t: t
      });
      if (text) contact.messages.push({ from: 'me', type: 'text', text: text, t: t });

      contact.moments.push({
        id: 'sys' + Date.now(), ts: Date.now(), time: '刚刚',
        text: '加入了小手机', system: true, likes: 0, liked: false
      });

      arr.push(contact);
      save(arr);

      Miya.toast('已添加 ' + target.name);
      currentTab = 'chat';
      location.hash = '#/app/chat/' + contact.id;
    }

    function paint() {
      renderHead();
      if (step === 'search') { renderSearch(); return; }
      if (step === 'profile') { renderProfile(); return; }
      renderGreeting();
    }

    paint();
  }

  /* ============ 5. 新的朋友 ============ */
  function requestsView(host) {
    enterFull();
    host.className = 'app-page oq-host';
    const list = Miya.store.get(REQ_KEY, []) || [];
    const pending = list.filter((r) => r.status === 'pending');

    host.innerHTML = [
      '<div class="oq-app oq-new">',
      '  <header class="oq-nav">',
      '    <button class="oq-nav-btn" type="button" data-back>' + chevronLeft() + '</button>',
      '    <div class="oq-nav-mid"><span class="oq-nav-name">新的朋友</span></div>',
      '    <button class="oq-nav-btn is-end" type="button" data-new>添加</button>',
      '  </header>',
      '  <div class="oq-body" data-list>',
      pending.length
        ? pending.map((r) => [
          '<div class="oq-item">',
          '  <span class="oq-face is-a">' + esc(initial(r.name)) + '</span>',
          '  <span class="oq-item-main">',
          '    <span class="oq-item-top"><span class="oq-item-name">' + esc(r.name) + '</span>',
          '      <span class="oq-item-time">' + esc(r.t || '') + '</span></span>',
          '    <span class="oq-item-sub">' + esc(r.text || '请求添加你为朋友') + '</span>',
          '  </span>',
          '</div>'
        ].join('')).join('')
        : emptyBox('暂无新的朋友', '有人加你的时候会出现在这里'),
      '  </div>',
      '</div>'
    ].join('');

    host.querySelector('[data-back]').addEventListener('click', () => {
      currentTab = 'contacts';
      location.hash = '#/app/chat';
    });
    host.querySelector('[data-new]').addEventListener('click', () => {
      location.hash = '#/app/chat/new';
    });
  }

  /* ============ 6. 对话框 ============ */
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
      '      <span class="oq-nav-name">' + esc(c.note || c.name) + '</span>',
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
      typing.innerHTML = avatar(target) + '<div class="oq-cell"><div class="oq-bubble">对方正在输入…</div></div>';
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
    if (m.type === 'system') {
      return '<div class="oq-sys">' + esc(m.text) + '</div>';
    }

    const side = m.from === 'me' ? 'me' : 'them';
    const ava = side === 'me' ? '<span class="oq-face is-a">' + esc(ME.face) + '</span>' : avatar(c);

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

  /* ============ 7. 图标 ============ */
  const S = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';

  const chevronLeft = () => S('<path d="M15 4.5 7.5 12 15 19.5"/>');
  const chevronRight = () => S('<path d="M9.5 5 16 12l-6.5 7"/>');
  const plusIcon = () => S('<path d="M12 5v14M5 12h14"/>');
  const plusCircle = () => S('<circle cx="12" cy="12" r="8.6"/><path d="M12 8.4v7.2M8.4 12h7.2"/>');
  const closeIcon = () => S('<path d="m6 6 12 12M18 6 6 18"/>');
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

  /* ============ 8. 注册 ============ */
  Miya.register({
    id: 'chat',
    name: '聊天',
    icon: 'chat',
    subtitle: '消息 · 联系人 · 动态',
    render(host, ctx) {
      const param = ctx && ctx.param ? ctx.param : '';
      if (param === 'new') { addFriendView(host); return; }
      if (param === 'requests') { requestsView(host); return; }
      if (param) { threadView(host, param); return; }
      shell(host);
    }
  });

  Miya.askAI = askAI;
})();
