(function () {
  'use strict';
  var grid = document.querySelector('[data-news-grid]');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.news-card'));
  var qs = new URLSearchParams(window.location.search);
  var cat = (qs.get('cat') || '全部').trim() || '全部';

  Array.prototype.slice.call(document.querySelectorAll('.side-menu a[data-cat]')).forEach(function (a) {
    if (a.getAttribute('data-cat') === cat) a.classList.add('active');
    else a.classList.remove('active');
  });

  var shown = 0;
  cards.forEach(function (card) {
    var ok = cat === '全部' || card.getAttribute('data-cat') === cat;
    if (ok) { card.removeAttribute('hidden'); shown++; }
    else { card.setAttribute('hidden', 'hidden'); }
  });

  var note = document.querySelector('[data-news-count]');
  if (note) note.textContent = '当前分类：' + cat + ' · 共 ' + shown + ' 条新闻';
})();
