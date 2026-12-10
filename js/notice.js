(function () {
  'use strict';
  var list = document.querySelector('.notice-list');
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('li'));
  var qs = new URLSearchParams(window.location.search);
  var cat = (qs.get('cat') || '全部').trim();
  if (!cat) cat = '全部';

  var links = Array.prototype.slice.call(document.querySelectorAll('.side-menu a[data-cat]'));
  links.forEach(function (a) {
    if (a.getAttribute('data-cat') === cat) a.classList.add('active');
    else a.classList.remove('active');
  });

  var shown = 0;
  items.forEach(function (li) {
    var tag = li.querySelector('.notice-tag');
    var t = tag ? tag.textContent.trim() : '';
    var ok = cat === '全部' || t === cat || t.indexOf(cat) === 0;
    if (ok) { li.classList.remove('hide'); shown++; }
    else { li.classList.add('hide'); }
  });

  var note = document.querySelector('[data-notice-count]');
  if (note) {
    note.textContent = '当前分类：' + cat + ' · 共 ' + shown + ' 条通知';
  }
})();
