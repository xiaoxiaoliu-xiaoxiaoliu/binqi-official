/* ============================================================
   全局导航脚本 nav.js（所有页面共用）
   1. 滚动后导航变实底
   2. 汉堡菜单全屏弹层
   ============================================================ */
(function () {
  'use strict';

  /* ==========================================================
     1. 滚动后导航变实底
     ========================================================== */
  (function () {
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      document.body.classList.toggle('scrolled', y > 80);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ==========================================================
     2. 汉堡菜单全屏弹层
     ========================================================== */
  (function () {
    var btn  = document.getElementById('menuBtn');
    var mega = document.getElementById('mega');
    if (!btn || !mega) return;

    function setOpen(open) {
      document.body.classList.toggle('menu-open', open);
      mega.classList.toggle('on', open);
      mega.setAttribute('aria-hidden', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      // 逐列错落入场
      var cols = document.querySelectorAll('.mcol');
      for (var i = 0; i < cols.length; i++) {
        cols[i].style.transitionDelay = open ? (60 + i * 45) + 'ms' : '0ms';
      }
    }

    btn.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('menu-open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });

    /* 手机端：栏目改成手风琴 */
    var cols = document.querySelectorAll('.mcol');
    for (var i = 0; i < cols.length; i++) {
      (function (col) {
        var h4 = col.querySelector('h4');
        if (!h4) return;
        h4.addEventListener('click', function () {
          if (window.innerWidth > 900) return;
          col.classList.toggle('open');
        });
      })(cols[i]);
    }
  })();

  /* ==========================================================
     3. 内页手机端抽屉导航
     内页用的是 header + ul.nav-menu 结构，手机上没有菜单入口，
     这里在页头注入按钮，并把导航改造成右侧抽屉（样式见 mobile.css）
     ========================================================== */
  (function () {
    var header = document.querySelector('.header');
    var nav = header && header.querySelector('nav');
    var menu = nav && nav.querySelector('.nav-menu');
    if (!header || !nav || !menu) return;

    var MOBILE = 900;

    /* ---- 菜单按钮 ---- */
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mnav-btn';
    btn.setAttribute('aria-label', '展开导航菜单');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'mnavPanel');
    btn.innerHTML = '<span></span><span></span><span></span>';
    (header.querySelector('.header-main') || header).appendChild(btn);

    /* ---- 抽屉头部 ---- */
    nav.id = nav.id || 'mnavPanel';
    var head = document.createElement('div');
    head.className = 'mnav-head';
    head.innerHTML = '<span class="mnav-title">全部栏目</span>' +
      '<button class="mnav-close" type="button" aria-label="关闭菜单">×</button>';
    nav.insertBefore(head, menu);

    /* ---- 抽屉底部：快捷入口 + 语言切换（取自顶部快捷栏） ---- */
    var foot = document.createElement('div');
    foot.className = 'mnav-foot';
    var quick = document.querySelector('.top-bar .tb-links');
    if (quick) {
      var qc = quick.cloneNode(true);
      qc.className = 'mnav-quick';
      qc.removeAttribute('id');
      foot.appendChild(qc);
    }
    var langBox = document.querySelector('.top-bar .lang-switcher');
    if (langBox) {
      var lc = langBox.cloneNode(true);
      lc.className = 'lang-switcher mnav-lang';
      var srcSel = langBox.querySelector('select');
      var dstSel = lc.querySelector('select');
      if (dstSel) {
        dstSel.removeAttribute('id');
        if (srcSel) dstSel.value = srcSel.value;
      }
      foot.appendChild(lc);
    }
    nav.appendChild(foot);

    /* ---- 遮罩 ---- */
    var mask = document.createElement('div');
    mask.className = 'mnav-mask';
    document.body.appendChild(mask);

    /* ---- 二级菜单展开按钮 ---- */
    var items = menu.querySelectorAll('li');
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var sub = li.querySelector('.dropdown-menu');
      if (!sub || li.querySelector('.mnav-sub')) continue;
      var arrow = document.createElement('button');
      arrow.type = 'button';
      arrow.className = 'mnav-sub';
      arrow.setAttribute('aria-label', '展开子栏目');
      li.insertBefore(arrow, sub);
      (function (li2, arrow2) {
        arrow2.addEventListener('click', function (e) {
          e.preventDefault();
          li2.classList.toggle('open');
          arrow2.setAttribute('aria-expanded', li2.classList.contains('open') ? 'true' : 'false');
        });
      })(li, arrow);
    }

    /* ---- 开合逻辑 ---- */
    function setOpen(open) {
      document.body.classList.toggle('mnav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) {
        var opened = menu.querySelectorAll('li.open');
        for (var k = 0; k < opened.length; k++) opened[k].classList.remove('open');
      }
    }

    btn.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('mnav-open'));
    });
    head.querySelector('.mnav-close').addEventListener('click', function () {
      setOpen(false);
    });
    mask.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > MOBILE) setOpen(false);
    });
  })();
})();
