/* 登录状态守卫（只读，不拦截）
   ------------------------------------------------------------------
   29 个页面都引用了这个文件，它的职责只有一件事：
   读出登录态（登录.html 写入的 localStorage 键 binqi-user），
   挂到 window.BINQI_USER 上并派发事件，供页面自己按需使用。

   注意：这里**不做未登录跳转**。
   本站是公开演示站点（扫码即可浏览），一旦跳转到登录页，
   没注册过的访问者会被全部挡在外面，所有内容都看不到。
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  var KEY = 'binqi-user';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;   // 隐私模式下 localStorage 可能不可用，静默忽略
    }
  }

  var user = read();

  window.BINQI_USER = user;
  window.BINQI_IS_LOGIN = !!user;

  /* 让页面能用 CSS 或脚本区分"已登录/未登录"两种状态 */
  function mark() {
    if (!document.body) return;
    if (user) document.body.classList.add('is-login');
    document.dispatchEvent(new CustomEvent('binqi:user', { detail: user }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mark);
  } else {
    mark();
  }
})();
