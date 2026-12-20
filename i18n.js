/* =========================================================================
   MJD MENU — تبديل اللغة (عربي / إنجليزي)
   الطريقة: كل عنصر فيه نص إنجليزي بيحمل data-en (أو data-en-ph للـplaceholder).
   العربي هو الأصل، فمفيش قاموس منفصل يتزامن مع الصفحات.
   ========================================================================= */
window.MJDI = (function () {
  const KEY = 'mjd_menu_lang';
  let lang = 'ar';
  const listeners = [];

  function remember(el) {
    if (el.dataset.arText === undefined) el.dataset.arText = el.textContent;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      remember(el);
      el.textContent = lang === 'ar' ? el.dataset.arText : el.dataset.en;
    });
    document.querySelectorAll('[data-en-ph]').forEach(function (el) {
      if (el.dataset.arPh === undefined) el.dataset.arPh = el.getAttribute('placeholder') || '';
      el.setAttribute('placeholder', lang === 'ar' ? el.dataset.arPh : el.dataset.enPh);
    });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.textContent = lang === 'ar' ? 'EN' : 'ع';
      b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    });
    document.querySelectorAll('[data-lang-label]').forEach(function (el) {
      el.textContent = lang === 'ar' ? el.dataset.arLabel : el.dataset.enLabel;
    });
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) { console.error(e); } });
  }

  function set(next) {
    lang = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
  }

  function init() {
    try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'; } catch (e) {}
    apply();
    document.addEventListener('click', function (e) {
      const b = e.target.closest('[data-action="lang"], .lang-btn');
      if (b) { e.preventDefault(); set(lang === 'ar' ? 'en' : 'ar'); }
    });
  }

  return {
    init: init,
    set: set,
    toggle: function () { set(lang === 'ar' ? 'en' : 'ar'); },
    get lang() { return lang; },
    isAr: function () { return lang === 'ar'; },
    /* t('عربي', 'English') */
    t: function (ar, en) { return lang === 'ar' ? ar : (en || ar); },
    onChange: function (fn) { listeners.push(fn); },
    apply: apply
  };
})();
