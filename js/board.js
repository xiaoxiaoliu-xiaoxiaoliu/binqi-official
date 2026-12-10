/* 校园墙 / 匿名树洞 动态数据层 board.js
   ---------------------------------------------------------------
   用法：页面容器 data-board="wall" | "treehole"
   存储：localStorage（校园墙按登录账号、树洞按本机匿名身份归属）
   能力：发布 / 列表 / 搜索 / 分类筛选 / 编辑 / 删除 / 点赞 / 回复
   --------------------------------------------------------------- */
(function () {
  'use strict';

  var K = {
    user: 'binqi-user',
    wall: 'binqi-wall-posts-v1',
    tree: 'binqi-treehole-posts-v1',
    anon: 'binqi-anon-id'
  };

  function read(key, def) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { }
  }
  function nid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function user() {
    var u = read(K.user, null);
    return (u && u.id) ? u : null;
  }
  /* 动态文案多语言：交给 js/i18n.js 的词典，找不到词条时原样返回中文 */
  function T(s, vars) {
    var i18n = window.BINQI_I18N;
    return (i18n && i18n.t) ? i18n.t(s, vars) : s;
  }
  function anonTag() {
    var t = null;
    try { t = localStorage.getItem(K.anon); } catch (e) { }
    if (!t) {
      t = '匿名' + (100000 + Math.floor(Math.random() * 899999));
      try { localStorage.setItem(K.anon, t); } catch (e) { }
    }
    return t;
  }
  function rel(ts) {
    var d = Math.max(0, Date.now() - ts);
    var m = Math.floor(d / 60000);
    if (m < 1) return T('刚刚');
    if (m < 60) return T('{n} 分钟前', { n: m });
    var h = Math.floor(m / 60);
    if (h < 24) return T('{n} 小时前', { n: h });
    var day = Math.floor(h / 24);
    if (day < 8) return T('{n} 天前', { n: day });
    var dt = new Date(ts);
    return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2);
  }

  /* 校园墙头像：示例动态按 id 绑定，登录账号按姓名绑定，其余回退首字 */
  var AVATARS = {
    w1: 'images/校园墙-头像1.jpg',
    w2: 'images/校园墙-头像2.jpg',
    w3: 'images/校园墙-头像3.jpg',
    w4: 'images/校园墙-头像4.jpg',
    w5: 'images/校园墙-头像5.jpg'
  };
  var USER_AVATARS = {
    '耿成明': 'images/头像-耿成明.jpg'
  };
  function avatarSrc(p) {
    return p.avatar || AVATARS[p.id] || USER_AVATARS[p.author] || '';
  }
  function avatarHtml(p) {
    var src = avatarSrc(p);
    if (src) {
      return '<div class="avatar"><img src="' + src + '" alt="' + esc(T('头像')) + '"></div>';
    }
    return '<div class="avatar">' + esc((p.author || '同学').charAt(0)) + '</div>';
  }

  var SEEDS = {
    wall: [
      { id: 'w1', author: '李同学', owner: 'seed', cat: '学习交流', likes: 12, time: Date.now() - 2 * 3600 * 1000,
        text: '今天实训课学习了动力电池拆装，老师讲得特别细，动手操作之后感觉理解更深刻了！推荐大家认真记笔记，期末复习真的很有用。' },
      { id: 'w2', author: '社团联合会', owner: 'seed', cat: '社团活动', likes: 36, time: Date.now() - 26 * 3600 * 1000,
        text: '🎉 校园文化艺术节即将开幕！各社团正在紧张彩排中。今年有舞蹈、唱歌、话剧、书法、摄影等精彩节目，欢迎同学们前来观看，为喜欢的社团打call！' },
      { id: 'w3', author: '王同学', owner: 'seed', cat: '失物招领', likes: 8, time: Date.now() - 3 * 24 * 3600 * 1000,
        text: '【失物招领】今天下午在图书馆三楼自习室捡到一张校园卡，姓名是"赵XX"，请到图书馆服务台认领。' },
      { id: 'w4', author: '陈同学', owner: 'seed', cat: '二手交易', likes: 15, time: Date.now() - 5 * 24 * 3600 * 1000,
        text: '出一台二手笔记本电脑，配置：i5处理器、16G内存、512G固态，适合写代码和日常学习。九成新，价格面议，需要的同学私信联系。' },
      { id: 'w5', author: '刘同学', owner: 'seed', cat: '校园吐槽', likes: 28, time: Date.now() - 7 * 24 * 3600 * 1000,
        text: '吐槽一下二食堂的某些窗口，排队时间真的太长了！建议学校能不能多开几个窗口，或者优化一下打餐流程？每天中午吃饭都要等好久，下午上课都快迟到了。' }
    ],
    tree: [
      { id: 't1', owner: 'seed', tag: '20261112001', likes: 0, time: Date.now() - 3 * 3600 * 1000,
        text: '表白一下武清校区25级软件4班的耿成明，真的好喜欢他，有没有人认识他呀，好想要他微信，有没有好心人能推一下！',
        replies: [
          { id: 'r1', owner: 'seed', text: '啊啊啊啊耿成明好帅我也喜欢他，不许和我抢老公！' },
          { id: 'r2', owner: 'seed', text: '耿成明确实帅，我也喜欢他，就是不知道他介不介意多个男朋友。' }
        ] },
      { id: 't2', owner: 'seed', tag: '20261111008', likes: 0, time: Date.now() - 26 * 3600 * 1000,
        text: '马上就要期末了，有没有新能源汽车技术专业的同学分享一下复习重点？感觉动力电池和驱动电机这两章特别难。',
        replies: [
          { id: 'r3', owner: 'seed', text: '重点看动力电池的SOC估算、均衡管理，还有驱动电机的矢量控制，老师上课反复强调过。' },
          { id: 'r4', owner: 'seed', text: '推荐看教材第5、6、7章，课后题一定要做，很多考试题都是从里面出的。' }
        ] },
      { id: 't3', owner: 'seed', tag: '20261110015', likes: 0, time: Date.now() - 2 * 24 * 3600 * 1000,
        text: '想参加技能大赛，但又怕自己水平不够，纠结要不要报名。有没有参加过的学长学姐给点建议？',
        replies: [
          { id: 'r5', owner: 'seed', text: '一定要报名！就算没拿奖，准备比赛的过程也能学到很多东西，对以后找工作很有帮助。' }
        ] }
    ]
  };

  function load(kind) {
    var list = read(kind === 'wall' ? K.wall : K.tree, null);
    if (!list) { list = SEEDS[kind].slice(); write(kind === 'wall' ? K.wall : K.tree, list); }
    return list;
  }
  function save(kind, list) { write(kind === 'wall' ? K.wall : K.tree, list); }

  function flash(box, msg) {
    var el = box.querySelector('.board-flash');
    if (!el) { el = document.createElement('div'); el.className = 'board-flash'; box.appendChild(el); }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }

  /* ---------------- 校园墙 ---------------- */
  function Wall(root) {
    var listBox = root.querySelector('#wallList');
    var search = root.querySelector('#wallSearch');
    var countEl = root.querySelector('#wallCount');
    var side = root.querySelector('.wall-sidebar ul');
    var modal = document.getElementById('postModal');
    var textarea = document.getElementById('postText');
    var catSel = document.getElementById('postCat');
    var state = { cat: '全部', q: '' };

    function mine(p) { var u = user(); return !!u && p.owner === u.id; }

    function match(p) {
      if (state.cat !== '全部' && p.cat !== state.cat) return false;
      if (!state.q) return true;
      var s = state.q.toLowerCase();
      return (p.text + ' ' + (p.author || '') + ' ' + (p.cat || '')).toLowerCase().indexOf(s) > -1;
    }

    function render() {
      var all = load('wall');
      var shown = all.filter(match).sort(function (a, b) { return b.time - a.time; });
      if (countEl) countEl.textContent = T('共 {n} 条动态', { n: shown.length }) + (state.cat !== '全部' ? ' · ' + T(state.cat) : '') + (state.q ? ' · ' + T('搜索“{s}”', { s: state.q }) : '');
      if (!shown.length) {
        listBox.innerHTML = '<div class="board-empty">' + esc(T('还没有相关内容，换个词试试，或点左侧「发布动态」写下第一条。')) + '</div>';
        return;
      }
      listBox.innerHTML = shown.map(function (p) {
        var own = mine(p);
        return '<div class="post-item" data-id="' + p.id + '">' +
          '<div class="post-header">' +
            avatarHtml(p) +
            '<div class="post-user-info"><h4>' + esc(p.author) + '</h4><span>' + esc(T(p.cat)) + ' · ' + rel(p.time) + '</span></div>' +
            (own ? '<div class="post-owner"><button type="button" data-act="edit">' + esc(T('编辑')) + '</button><button type="button" data-act="del">' + esc(T('删除')) + '</button></div>' : '') +
          '</div>' +
          '<div class="post-content">' + esc(p.text) + '</div>' +
          '<div class="post-actions">' +
            '<button type="button" class="act" data-act="like"><img class="act-ico" src="images/icons/点赞.svg" alt="">' + esc(T('点赞 {n}', { n: p.likes || 0 })) + '</button>' +
            '<span class="act"><img class="act-ico" src="images/icons/方形消息.svg" alt="">' + esc(T('评论 {n}', { n: 0 })) + '</span>' +
            '<span class="act"><img class="act-ico" src="images/icons/分享.svg" alt="">' + esc(T('转发 {n}', { n: 0 })) + '</span>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function add(text, cat) {
      var u = user();
      if (!u) { location.href = '登录.html?next=' + encodeURIComponent('校园墙.html'); return false; }
      text = (text || '').trim();
      if (!text) { flash(root, T('先写点什么再发布吧')); return false; }
      if (text.length > 500) { flash(root, T('内容太长了，请控制在 500 字以内')); return false; }
      var all = load('wall');
      all.push({ id: nid('w'), author: u.name || ('用户' + u.id.slice(-4)), avatar: USER_AVATARS[u.name] || '', owner: u.id, cat: cat || '校园吐槽', text: text, likes: 0, time: Date.now() });
      save('wall', all);
      render();
      flash(root, T('发布成功，已显示在最前面'));
      return true;
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var item = btn.closest('.post-item');
      var id = item && item.getAttribute('data-id');
      var all = load('wall');
      var p = all.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var act = btn.getAttribute('data-act');

      if (act === 'like') {
        if (!mine(p) && p.owner !== 'seed') return;
        p.likes = (p.likes || 0) + 1; save('wall', all); render(); return;
      }
      if (act === 'del') {
        if (!mine(p)) { flash(root, T('只能删除自己发布的动态')); return; }
        if (!confirm(T('确定删除这条动态吗？删除后不可恢复。'))) return;
        save('wall', all.filter(function (x) { return x.id !== id; }));
        render(); flash(root, T('已删除'));
        return;
      }
      if (act === 'edit') {
        if (!mine(p)) { flash(root, T('只能编辑自己发布的动态')); return; }
        var content = item.querySelector('.post-content');
        content.innerHTML = '<textarea class="post-edit-area"></textarea>' +
          '<div class="post-edit-btns"><button type="button" class="btn-mini primary" data-act="save">' + esc(T('保存')) + '</button>' +
          '<button type="button" class="btn-mini" data-act="cancel">' + esc(T('取消')) + '</button></div>';
        var ta = content.querySelector('textarea');
        ta.value = p.text; ta.focus();
        return;
      }
      if (act === 'cancel') { render(); return; }
      if (act === 'save') {
        var ta2 = item.querySelector('.post-edit-area');
        var v = (ta2.value || '').trim();
        if (!v) { flash(root, T('内容不能为空')); return; }
        if (v.length > 500) { flash(root, T('内容太长了，请控制在 500 字以内')); return; }
        p.text = v; p.time = Date.now();
        save('wall', all); render(); flash(root, T('已保存修改'));
        return;
      }
    });

    if (search) {
      search.addEventListener('input', function () { state.q = search.value.trim(); render(); });
    }
    if (side) {
      side.addEventListener('click', function (e) {
        var li = e.target.closest('li');
        if (!li) return;
        side.querySelectorAll('li').forEach(function (x) { x.classList.remove('active'); });
        li.classList.add('active');
        state.cat = li.getAttribute('data-cat') || '全部';
        render();
      });
    }
    window.openPostModal = function () { if (modal) modal.style.display = 'flex'; if (textarea) { textarea.value = ''; textarea.focus(); } };
    window.closePostModal = function () { if (modal) modal.style.display = 'none'; };
    window.submitPost = function () {
      var ok = add(textarea ? textarea.value : '', catSel ? catSel.value : '校园吐槽');
      if (ok) window.closePostModal();
    };

    render();
    return { render: render };
  }

  /* ---------------- 匿名树洞 ---------------- */
  function Tree(root) {
    var listBox = root.querySelector('#treeList');
    var search = root.querySelector('#treeSearch');
    var countEl = root.querySelector('#treeCount');
    var input = document.getElementById('treeholeContent');
    var me = anonTag();

    function canEdit(node) { return node.owner === me; }
    function match(p) {
      if (!search || !search.value.trim()) return true;
      var s = search.value.trim().toLowerCase();
      var d = p.text + ' ' + (p.replies || []).map(function (r) { return r.text; }).join(' ');
      return d.toLowerCase().indexOf(s) > -1;
    }

    function render() {
      var all = load('tree');
      var shown = all.filter(match).sort(function (a, b) { return b.time - a.time; });
      if (countEl) countEl.textContent = T('共 {n} 条倾诉', { n: shown.length }) + (search && search.value.trim() ? ' · ' + T('搜索“{s}”', { s: search.value.trim() }) : '');
      if (!shown.length) { listBox.innerHTML = '<div class="board-empty">' + esc(T('还没有相关内容，写下第一条心里话吧。')) + '</div>'; return; }

      listBox.innerHTML = shown.map(function (p) {
        var own = canEdit(p);
        return '<div class="treehole-post" data-id="' + p.id + '">' +
          '<div class="post-header">' +
            '<div class="avatar">' + esc(T('匿')) + '</div>' +
            '<div class="post-user-info"><h4 class="anonymous-name">' + esc(T('匿名树洞用户')) + '</h4>' +
              '<span class="anonymous-id">' + esc(T('ID: {n}', { n: p.tag })) + ' · ' + rel(p.time) + '</span></div>' +
            (own ? '<div class="post-owner"><button type="button" data-act="edit">' + esc(T('编辑')) + '</button><button type="button" data-act="del">' + esc(T('删除')) + '</button></div>' : '') +
          '</div>' +
          '<div class="post-content">' + esc(p.text) + '</div>' +
          '<div class="reply-section">' +
            (p.replies || []).map(function (r) {
              return '<div class="reply-item" data-rid="' + r.id + '"><span class="reply-name">' + esc(T('匿名用户')) + '</span>' + esc(r.text) +
                (canEdit(r) ? '<button type="button" class="reply-del" data-act="delreply" data-rid="' + r.id + '">' + esc(T('删除')) + '</button>' : '') + '</div>';
            }).join('') +
            '<div class="reply-input-box"><input type="text" class="reply-input" placeholder="' + esc(T('写下你的回复...')) + '" maxlength="200">' +
              '<button type="button" data-act="reply">' + esc(T('回复')) + '</button></div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function addReply(id, text) {
      text = (text || '').trim();
      if (!text) return false;
      if (text.length > 200) { flash(root, T('回复请控制在 200 字以内')); return false; }
      var all = load('tree');
      var p = all.filter(function (x) { return x.id === id; })[0];
      if (!p) return false;
      p.replies = p.replies || [];
      p.replies.push({ id: nid('r'), owner: me, text: text });
      save('tree', all); render(); flash(root, T('回复已发布'));
      return true;
    }

    function add(text) {
      text = (text || '').trim();
      if (!text) { flash(root, T('先写点什么再发布吧')); return false; }
      if (text.length > 500) { flash(root, T('内容太长了，请控制在 500 字以内')); return false; }
      var all = load('tree');
      var tag = String(new Date().getFullYear()) + ('0' + (new Date().getMonth() + 1)).slice(-2) + ('0' + new Date().getDate()).slice(-2) + String(Math.floor(Math.random() * 900 + 100));
      all.push({ id: nid('t'), owner: me, tag: tag, text: text, likes: 0, time: Date.now(), replies: [] });
      save('tree', all); render(); flash(root, T('已匿名发布'));
      return true;
    }

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var post = btn.closest('.treehole-post');
      var id = post && post.getAttribute('data-id');
      var all = load('tree');
      var p = all.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var act = btn.getAttribute('data-act');

      if (act === 'reply') {
        var box = post.querySelector('.reply-input');
        if (addReply(id, box.value)) box.value = '';
        return;
      }
      if (act === 'delreply') {
        var rid = btn.getAttribute('data-rid');
        var r = (p.replies || []).filter(function (x) { return x.id === rid; })[0];
        if (!r) return;
        if (r.owner !== me) { flash(root, T('只能删除自己的回复')); return; }
        if (!confirm(T('删除这条回复？'))) return;
        p.replies = p.replies.filter(function (x) { return x.id !== rid; });
        save('tree', all); render(); flash(root, T('回复已删除'));
        return;
      }
      if (act === 'del') {
        if (!canEdit(p)) { flash(root, T('只能删除自己的倾诉')); return; }
        if (!confirm(T('确定删除这条倾诉吗？删除后不可恢复。'))) return;
        save('tree', all.filter(function (x) { return x.id !== id; }));
        render(); flash(root, T('已删除'));
        return;
      }
      if (act === 'edit') {
        if (!canEdit(p)) { flash(root, T('只能编辑自己的倾诉')); return; }
        var content = post.querySelector('.post-content');
        content.innerHTML = '<textarea class="post-edit-area"></textarea>' +
          '<div class="post-edit-btns"><button type="button" class="btn-mini primary" data-act="save">' + esc(T('保存')) + '</button>' +
          '<button type="button" class="btn-mini" data-act="cancel">' + esc(T('取消')) + '</button></div>';
        var ta = content.querySelector('textarea');
        ta.value = p.text; ta.focus();
        return;
      }
      if (act === 'cancel') { render(); return; }
      if (act === 'save') {
        var v = (post.querySelector('.post-edit-area').value || '').trim();
        if (!v) { flash(root, T('内容不能为空')); return; }
        if (v.length > 500) { flash(root, T('内容太长了，请控制在 500 字以内')); return; }
        p.text = v; p.time = Date.now();
        save('tree', all); render(); flash(root, T('已保存修改'));
        return;
      }
    });

    if (search) search.addEventListener('input', render);
    window.submitTreehole = function () {
      if (add(input ? input.value : '') && input) input.value = '';
    };

    render();
    return { render: render };
  }

  /* 下拉选项：i18n 引擎跳过 SELECT，这里单独处理分类下拉与语言无关的选项文案 */
  function localizeOptions(root) {
    var sels = root.querySelectorAll('select');
    for (var i = 0; i < sels.length; i++) {
      var opts = sels[i].options;
      for (var j = 0; j < opts.length; j++) {
        var o = opts[j];
        if (!o.getAttribute('data-zh')) { o.setAttribute('data-zh', o.textContent.trim()); }
        var tr = T(o.getAttribute('data-zh'));
        if (tr && o.textContent !== tr) { o.textContent = tr; }
      }
    }
  }

  function boot() {
    var root = document.querySelector('[data-board]');
    if (!root) return;
    var kind = root.getAttribute('data-board');
    var inst = null;
    if (kind === 'wall') inst = Wall(root);
    else if (kind === 'treehole') inst = Tree(root);
    localizeOptions(root);
    if (inst && inst.render) {
      document.addEventListener('binqi:langchange', function () {
        localizeOptions(root);
        inst.render();
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
