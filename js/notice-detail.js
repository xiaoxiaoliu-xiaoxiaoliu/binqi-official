/* 通知详情页渲染
   数据来源：js/notices.js 里的 window.BINQI_NOTICES
   页面通过 ?id=数字 指定要看哪一条，例如 通知详情.html?id=3
   —— 找不到 id 或 id 不存在时，退回显示第一条，避免出现空白页 */
(function () {
  'use strict';

  var list = window.BINQI_NOTICES || [];

  /* 从地址栏取 id */
  function getId() {
    var m = /[?&]id=([^&]+)/.exec(location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }

  /* 按 id 找下标，找不到返回 -1 */
  function indexOfId(id) {
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return i;
    }
    return -1;
  }

  function text(sel) {
    return document.querySelector(sel);
  }

  function setText(sel, val) {
    var el = text(sel);
    if (el) el.textContent = val;
  }

  function run() {
    if (!list.length) return;

    var idx = indexOfId(getId());
    if (idx === -1) idx = 0;

    var cur = list[idx];

    /* 标题、标签、日期与发布部门 */
    setText('[data-n-title]', cur.title);
    setText('[data-n-tag]', cur.tag);
    setText('[data-n-meta]', cur.date + ' · ' + cur.dept);
    document.title = cur.title + ' - 通知详情 - 校园网';

    /* 正文：body 是段落数组，一段一个 <p> */
    var body = text('[data-n-body]');
    if (body) {
      body.innerHTML = '';
      var arr = cur.body || [];
      for (var i = 0; i < arr.length; i++) {
        var p = document.createElement('p');
        p.style.marginBottom = '16px';
        p.textContent = arr[i];
        body.appendChild(p);
      }
    }

    /* 上一篇 / 下一篇：按数组顺序走，走到头就回到另一端 */
    var prev = list[(idx - 1 + list.length) % list.length];
    var next = list[(idx + 1) % list.length];

    var aPrev = text('[data-n-prev]');
    if (aPrev) {
      aPrev.href = '通知详情.html?id=' + encodeURIComponent(prev.id);
      aPrev.textContent = '上一篇：' + prev.title;
    }

    var aNext = text('[data-n-next]');
    if (aNext) {
      aNext.href = '通知详情.html?id=' + encodeURIComponent(next.id);
      aNext.textContent = '下一篇：' + next.title;
    }

    /* 侧栏「相关通知」：列出除当前这条以外的 4 条 */
    var side = text('[data-n-side]');
    if (side) {
      side.innerHTML = '';
      var shown = 0;
      for (var j = 0; j < list.length && shown < 4; j++) {
        if (j === idx) continue;
        var n = list[j];

        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '通知详情.html?id=' + encodeURIComponent(n.id);
        a.textContent = n.title;

        var meta = document.createElement('span');
        meta.className = 'side-notice-date';
        meta.textContent = n.date;

        li.appendChild(a);
        li.appendChild(meta);
        side.appendChild(li);
        shown++;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
