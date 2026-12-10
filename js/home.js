/* ============================================================
   1. 首屏轮播图（数组驱动 + 自动播放 + 箭头/圆点切换 + 悬停暂停）
   2. 站内关键词搜索
   ============================================================ */
(function () {
  'use strict';

  /* ==========================================================
     1. 首屏轮播图
     ========================================================== */
  var SLIDES = [
    { src: 'images/首屏-银杏.jpg',   alt: '校园秋日银杏大道' },
    { src: 'images/首屏-实训.jpg', alt: '新能源汽车实训中心' },
    { src: 'images/首屏-校园.jpg',   alt: '学院正门与主教学楼' }
  ];
  var DURATION = 5000;   // 自动播放间隔（毫秒）

  var hero    = document.getElementById('hero');
  var box     = document.getElementById('slides');
  var dotBox  = document.getElementById('dots');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');

  var index = 0;        // 当前显示第几张
  var timer = null;     // 自动播放计时器
  var dots  = [];       // 圆点按钮集合

  /* ----- 根据数组动态生成图片与圆点 ----- */
  function build() {
    if (!box || !dotBox) return;

    var slidesHtml = '';
    var dotsHtml = '';
    for (var i = 0; i < SLIDES.length; i++) {
      slidesHtml += '<div class="slide' + (i === 0 ? ' on' : '') + '">' +
                      '<img src="' + SLIDES[i].src + '" alt="' + SLIDES[i].alt + '">' +
                    '</div>';
      dotsHtml += '<button class="dot' + (i === 0 ? ' on' : '') + '" type="button" ' +
                  'role="tab" aria-selected="' + (i === 0) + '" ' +
                  'aria-label="第 ' + (i + 1) + ' 张：' + SLIDES[i].alt + '"></button>';
    }
    box.innerHTML = slidesHtml;
    dotBox.innerHTML = dotsHtml;

    dots = Array.prototype.slice.call(dotBox.querySelectorAll('.dot'));
    dots.forEach(function (dot, k) {
      dot.addEventListener('click', function () {
        show(k);
        play();               // 手动切换后重新计时
      });
    });
  }

  /* ----- 切换到第 n 张（自动取模，末张回到首张） ----- */
  function show(n) {
    var total = SLIDES.length;
    if (!total) return;
    index = ((n % total) + total) % total;   // 支持负数，保证 0 ~ total-1

    var slideEls = box.children;
    for (var i = 0; i < slideEls.length; i++) {
      slideEls[i].classList.toggle('on', i === index);
    }
    for (var j = 0; j < dots.length; j++) {
      var on = j === index;
      dots[j].classList.toggle('on', on);
      dots[j].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  function next() { show(index + 1); }
  function prev() { show(index - 1); }

  function play() {
    stop();
    if (SLIDES.length > 1) timer = setInterval(next, DURATION);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  build();
  play();

  /* ----- 左右箭头 ----- */
  if (nextBtn) nextBtn.addEventListener('click', function () { next(); play(); });
  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); play(); });

  /* ----- 鼠标移入暂停、移出恢复 ----- */
  if (hero) {
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', play);
  }

  /* ----- 页面切到后台时暂停，避免空转 ----- */
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : play();
  });

  /* ==========================================================
     2. 站内关键词搜索
     ========================================================== */
  (function () {
    var IDX = [
      { u: '志愿服务.html', k: ['志愿', '义工', '支教', '赛会', '助老', '时长', '公益服务'] },
      { u: '学生社团.html',   k: ['社团', '招新', '纳新', '兴趣', '俱乐部', '活动'] },
      { u: '现任领导.html',   k: ['现任领导', '校领导', '院长', '书记'] },
      { u: '组织机构.html',   k: ['组织机构', '部门', '机构设置', '处室'] },
      { u: '办学理念.html',   k: ['理念', '一训三风', '校训', '校风', '教风', '学风'] },
      { u: '发展历程.html',   k: ['历程', '校史', '历史沿革', '大事记'] },
      { u: '滨汽新闻.html',   k: ['滨汽新闻', '新闻中心', '要闻列表'] },
      { u: '通知详情.html',   k: ['通知正文', '公告详情'] },
      { u: '校园食堂.html',   k: ['食堂', '菜系', '吃饭', '美食', '餐厅', '鲁', '川', '粤', '苏', '闽', '浙', '湘', '徽'] },
      { u: '红星文化.html',   k: ['红星', '红色', '党建', '展馆', '思政'] },
      { u: '公益捐赠.html',    k: ['捐赠', '公益', '爱心', '助学', '大山'] },
      { u: '专业设置.html',           k: ['专业', '系部', '课程', '软件技术', '新能源', '氢能'] },
      { u: '师资队伍.html',          k: ['师资', '老师', '教师', '教授', '名师'] },
      { u: '学院简介.html',            k: ['概况', '简介', '学院', '领导', '机构', '历史'] },
      { u: '招生就业.html',        k: ['招生', '报名', '就业', '分数', '学费'] },
      { u: '新闻详情.html',      k: ['新闻', '要闻', '动态', '媒体'] },
      { u: '通知公告.html',           k: ['通知', '公告', '消息'] },
      { u: '校园风光.html',   k: ['风光', '风景', '照片', '校园'] },
      { u: '校园网.html',   k: ['校园网', '服务', '一站式'] },
      { u: '校园墙.html',      k: ['校园墙', '动态', '发帖', '失物'] },
      { u: '校园外卖.html',   k: ['外卖', '点餐', '下单', '奶茶'] },
      { u: '匿名树洞.html',        k: ['树洞', '匿名', '倾诉'] },
      { u: '课程表.html',         k: ['课表', '课程表', '上课', '时间'] },
      { u: '图书借阅.html',          k: ['图书', '借阅', '图书馆', '还书'] },
      { u: '个人中心.html',          k: ['个人', '我的', '中心', '资料', '学分'] },
      { u: '登录.html',            k: ['登录', '登陆'] },
      { u: '注册.html',         k: ['注册'] },
      { u: '购物车.html',             k: ['购物车', '结算', '订单'] }
    ];

    var form  = document.getElementById('exploreForm');
    var q     = document.getElementById('q');
    var toast = document.getElementById('toast');
    var tTimer = null;

    if (!form || !q) return;

    function say(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('on');
      clearTimeout(tTimer);
      tTimer = setTimeout(function () { toast.classList.remove('on'); }, 2600);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = q.value.trim().toLowerCase();

      if (!s) {
        form.style.transition = 'transform .3s';
        form.style.transform = 'translateX(6px)';
        setTimeout(function () { form.style.transform = 'none'; }, 200);
        say('请输入要查找的内容，例如：食堂、招生、课程表');
        q.focus();
        return;
      }

      for (var n = 0; n < IDX.length; n++) {
        for (var m = 0; m < IDX[n].k.length; m++) {
          var kw = IDX[n].k[m].toLowerCase();
          if (kw.indexOf(s) > -1 || s.indexOf(kw) > -1) {
            location.href = IDX[n].u;
            return;
          }
        }
      }
      say('暂未找到“' + q.value.trim() + '”，试试：食堂、招生、师资、课表');
    });

    var searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () { q.focus(); }, 420);
      });
    }
  })();
})();
