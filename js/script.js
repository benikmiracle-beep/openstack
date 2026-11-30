/* OPEN STACK — foundation script (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'open-stack-theme';

  /* Theme: apply a saved choice ("dark" or "light"). With no saved choice the
     stylesheet follows the system setting. The toggle button arrives later. */
  function getSavedTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      return t === 'dark' || t === 'light' ? t : null;
    } catch (e) { return null; }
  }
  function applyTheme(theme) {
    if (theme) { root.setAttribute('data-theme', theme); }
    else { root.removeAttribute('data-theme'); }
  }
  applyTheme(getSavedTheme());

  /* Footer year */
  function setYear() {
    var el = document.querySelector('[data-year]');
    if (el) { el.textContent = String(new Date().getFullYear()); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setYear);
  } else {
    setYear();
  }
})();
