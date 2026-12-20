/* =========================================================================
   MJD MENU — صفحة المنيو العامة
   ========================================================================= */
(function () {
  const { qs, esc, money } = MJD;
  const state = { r: null, cats: [], items: [], settings: {}, q: '', active: '' };

  const ICONS = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v4M12 17v4M4.5 12h4M15.5 12h4M6.7 6.7l2.8 2.8M14.5 14.5l2.8 2.8M17.3 6.7l-2.8 2.8M9.5 14.5l-2.8 2.8"/></svg>'
  };

  const T = (ar, en) => MJDI.t(ar, en);
  const name = (o) => (MJDIs() ? o.name_ar : (o.name_en || o.name_ar));
  const desc = (o) => (MJDIs() ? o.desc_ar : (o.desc_en || o.desc_ar));
  const catName = (c) => (MJDIs() ? c.name_ar : (c.name_en || c.name_ar));
  const MJDIs = () => MJDI.isAr();

  function waLink(num, text) {
    const digits = String(num || '').replace(/\D/g, '');
    if (!digits) return '';
    return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function telLink(num) {
    const digits = String(num || '').replace(/[^\d+]/g, '');
    return digits ? 'tel:' + digits : '';
  }

  /* ------------------------------------------------------------------ هيرو */
  function renderHero() {
    const r = state.r;
    const cover = qs('#heroCover');
    cover.innerHTML = r.cover_url ? '<img src="' + esc(r.cover_url) + '" alt="" fetchpriority="high">' : '';
    const pills = [];
    if (r.is_demo) pills.push('<span class="m-hero__pill m-hero__pill--gold">' + T('منيو تجريبي', 'Demo menu') + '</span>');
    pills.push('<span class="m-hero__pill">' + ICONS.spark + T(state.items.length + ' صنف', state.items.length + ' items') + '</span>');
    pills.push('<span class="m-hero__pill">' + ICONS.spark + T(state.cats.length + ' أقسام', state.cats.length + ' sections') + '</span>');
    if (r.show_prices === false) pills.push('<span class="m-hero__pill">' + T('بدون أسعار', 'No prices') + '</span>');

    qs('#heroBody').innerHTML =
      '<div class="m-hero__id">' +
        (r.logo_url ? '<img class="m-hero__logo" src="' + esc(r.logo_url) + '" alt="">' : '<div class="m-hero__logo"></div>') +
        '<div style="min-width:0">' +
          '<h1 class="m-hero__name">' + esc(name(r)) + '</h1>' +
          (r.tagline_ar || r.tagline_en ? '<p class="m-hero__tag">' + esc(MJDIs() ? r.tagline_ar : (r.tagline_en || r.tagline_ar)) + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<div class="m-hero__pills">' + pills.join('') + '</div>' +
      '<div class="m-search">' + ICONS.search +
        '<input id="searchInput" type="search" inputmode="search" enterkeyhint="search" placeholder="' +
        T('ابحث عن طبق أو مشروب', 'Search for a dish or drink') + '" value="' + esc(state.q) + '">' +
      '</div>';

    const si = qs('#searchInput');
    si.addEventListener('input', function () {
      state.q = this.value.trim();
      renderSections();
    });
    document.title = name(r) + ' — ' + T('المنيو', 'Menu');
  }

  /* ------------------------------------------------------------ بطاقة معلومات */
  function renderInfo() {
    const r = state.r;
    const rows = [];
    const hours = MJDIs() ? r.hours_ar : (r.hours_en || r.hours_ar);
    const addr = MJDIs() ? r.address_ar : (r.address_en || r.address_ar);
    if (hours) rows.push('<div class="m-info__row">' + ICONS.clock + '<span>' + esc(hours) + '</span></div>');
    if (addr) rows.push('<div class="m-info__row">' + ICONS.pin + '<span>' + esc(addr) + '</span></div>');
    if (r.phone) rows.push('<div class="m-info__row">' + ICONS.phone + '<a href="' + esc(telLink(r.phone)) + '"><b dir="ltr">' + esc(r.phone) + '</b></a></div>');
    if (r.is_demo) {
      rows.push('<div class="m-demo">' + ICONS.spark + '<span>' + T('ده منيو تجريبي من MJD MENU — يمكن حذفه في أي وقت.', 'This is a demo menu by MJD MENU — it can be deleted at any time.') + '</span></div>');
    }
    if (!rows.length) { qs('#infoWrap').hidden = true; return; }
    qs('#infoWrap').hidden = false;
    qs('#infoWrap').innerHTML = '<div class="m-info__card">' + rows.join('') + '</div>';
  }

  /* ------------------------------------------------------------- شريط الفئات */
  function renderCats() {
    const bar = qs('#catBar');
    if (!state.cats.length) { bar.hidden = true; return; }
    bar.hidden = false;
    qs('#catBarInner').innerHTML = state.cats.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + esc(c.id) + '">' +
        (c.icon ? '<span class="ico">' + esc(c.icon) + '</span>' : '') + esc(catName(c)) + '</button>';
    }).join('');
    qs('#catBarInner').addEventListener('click', function (e) {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      const sec = document.getElementById('sec-' + b.dataset.cat);
      if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 58, behavior: 'smooth' });
      setActive(b.dataset.cat);
    });
  }

  function setActive(id) {
    state.active = id;
    MJD.qsa('#catBarInner .chip').forEach(function (c) {
      c.classList.toggle('is-on', c.dataset.cat === id);
    });
  }

  /* -------------------------------------------------------------- الأصناف */
  function itemCard(it) {
    const price = Number(it.price || 0);
    const old = it.old_price ? Number(it.old_price) : 0;
    const tags = [];
    if (it.is_offer) tags.push('<span class="badge badge--gold">' + esc(it.offer_label_ar || T('عرض', 'Offer')) + '</span>');
    (it.tags || []).forEach(function (t) {
      const map = { popular: [T('الأكثر طلباً', 'Popular'), 'badge--brand'], new: [T('جديد', 'New'), 'badge--ok'], hot: [T('حار', 'Spicy'), 'badge--warn'], veg: [T('نباتي', 'Veg'), 'badge--ok'] };
      const m = map[t];
      if (m) tags.push('<span class="badge ' + m[1] + '">' + m[0] + '</span>');
    });
    if (!it.available) tags.push('<span class="badge badge--muted">' + T('غير متوفر حالياً', 'Unavailable') + '</span>');

    const art = it.image_url
      ? '<img src="' + esc(it.image_url) + '" alt="" loading="lazy" decoding="async">'
      : '<span class="mono">' + esc((name(it) || '?').trim().charAt(0)) + '</span>';

    const priceHtml = state.r.show_prices === false ? '' :
      '<span class="m-price">' + money(price) + '<small>&nbsp;' + T('ر.ع.', 'OMR') + '</small></span>' +
      (old && old > price ? '<span class="m-price--old">' + money(old) + '</span>' : '');

    return '<button class="m-item' + (it.available ? '' : ' is-off') + '" type="button" data-item="' + esc(it.id) + '">' +
      '<span class="m-item__art">' + art + '</span>' +
      '<span class="m-item__body">' +
        '<span class="m-item__name">' + esc(name(it)) + '</span>' +
        (desc(it) ? '<span class="m-item__desc">' + esc(desc(it)) + '</span>' : '') +
        '<span class="m-item__foot">' + priceHtml +
          (tags.length ? '<span class="m-item__tags">' + tags.join('') + '</span>' : '') +
        '</span>' +
      '</span>' +
    '</button>';
  }

  function renderSections() {
    const body = qs('#menuBody');
    const q = state.q.toLowerCase();
    const match = function (it) {
      if (!q) return true;
      return [it.name_ar, it.name_en, it.desc_ar, it.desc_en].join(' ').toLowerCase().indexOf(q) > -1;
    };
    const html = [];
    let shown = 0;

    if (q) {
      const hits = state.items.filter(function (it) { return it.visible !== false && match(it); });
      shown = hits.length;
      html.push('<section class="m-sec">' +
        '<div class="m-sec__head"><h2 class="m-sec__title">' + T('نتائج البحث', 'Search results') + '</h2>' +
        '<span class="m-sec__count">' + T(hits.length + ' نتيجة', hits.length + ' found') + '</span></div>' +
        (hits.length ? '<div class="m-list">' + hits.map(itemCard).join('') + '</div>'
          : '<div class="empty">' + ICONS.search + '<p>' + T('مفيش نتايج. جرّب كلمة تانية.', 'No results. Try another word.') + '</p></div>') +
        '</section>');
    } else {
      state.cats.forEach(function (c) {
        const items = state.items.filter(function (it) { return it.category_id === c.id && it.visible !== false; });
        if (!items.length) return;
        shown += items.length;
        html.push('<section class="m-sec" id="sec-' + esc(c.id) + '" data-sec="' + esc(c.id) + '">' +
          '<div class="m-sec__head"><h2 class="m-sec__title">' +
            (c.icon ? '<span class="ico">' + esc(c.icon) + '</span>' : '') + esc(catName(c)) +
          '</h2><span class="m-sec__count">' + T(items.length + ' صنف', items.length + ' items') + '</span></div>' +
          '<div class="m-list">' + items.map(itemCard).join('') + '</div></section>');
      });
      const orphans = state.items.filter(function (it) {
        return it.visible !== false && (!it.category_id || !state.cats.some(function (c) { return c.id === it.category_id; }));
      });
      if (orphans.length) {
        html.push('<section class="m-sec"><div class="m-sec__head"><h2 class="m-sec__title">' + T('أصناف أخرى', 'More') + '</h2></div>' +
          '<div class="m-list">' + orphans.map(itemCard).join('') + '</div></section>');
      }
    }

    if (!shown && !q) {
      body.innerHTML = '<div class="empty">' + ICONS.spark + '<p>' + T('المنيو فاضي دلوقتي. صاحب المطعم لسه بيضيف الأصناف.', 'The menu is empty right now.') + '</p></div>';
      return;
    }
    body.innerHTML = html.join('');
    body.onclick = function (e) {
      const b = e.target.closest('[data-item]');
      if (b) openSheet(b.dataset.item);
    };
    if (!q) spy();
  }

  /* ------------------------------------------------------------- شيت الصنف */
  function openSheet(id) {
    const it = state.items.find(function (x) { return x.id === id; });
    if (!it) return;
    const sheet = qs('#sheet');
    qs('#sheetTitle').textContent = name(it);
    const tags = [];
    if (it.is_offer) tags.push('<span class="badge badge--gold">' + esc(it.offer_label_ar || T('عرض', 'Offer')) + '</span>');
    if (!it.available) tags.push('<span class="badge badge--muted">' + T('غير متوفر حالياً', 'Unavailable') + '</span>');
    (it.tags || []).forEach(function (t) {
      const map = { popular: [T('الأكثر طلباً', 'Popular'), 'badge--brand'], new: [T('جديد', 'New'), 'badge--ok'], hot: [T('حار', 'Spicy'), 'badge--warn'], veg: [T('نباتي', 'Veg'), 'badge--ok'] };
      if (map[t]) tags.push('<span class="badge ' + map[t][1] + '">' + map[t][0] + '</span>');
    });
    if (it.calories) tags.push('<span class="badge">' + it.calories + T(' سعرة', ' kcal') + '</span>');

    const price = state.r.show_prices === false ? '' :
      '<div class="m-sheet__price"><span class="m-price">' + money(it.price) + '<small>&nbsp;' + T('ر.ع.', 'OMR') + '</small></span>' +
      (it.old_price && Number(it.old_price) > Number(it.price) ? '<span class="m-price--old">' + money(it.old_price) + '</span>' : '') + '</div>';

    const wa = waLink(state.r.whatsapp || state.r.phone, T('السلام عليكم، عايز أستفسر عن: ', 'Hello, I would like to ask about: ') + name(it));
    qs('#sheetBody').innerHTML =
      (it.image_url ? '<img class="m-sheet__img" src="' + esc(it.image_url) + '" alt="">' : '') +
      '<div class="m-sheet__body">' +
        (desc(it) ? '<p class="m-sheet__desc">' + esc(desc(it)) + '</p>' : '') +
        price +
        (tags.length ? '<div class="m-sheet__meta">' + tags.join('') + '</div>' : '') +
        (wa && it.available ? '<a class="btn btn--brand btn--block" style="margin-block-start:16px" href="' + esc(wa) + '" target="_blank" rel="noopener">' + T('اطلب على واتساب', 'Order on WhatsApp') + '</a>' : '') +
      '</div>';
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    qs('#sheet').hidden = true;
    document.body.style.overflow = '';
  }

  /* --------------------------------------------------------------- تمرير */
  let spyObs = null;
  function spy() {
    if (spyObs) spyObs.disconnect();
    const secs = MJD.qsa('[data-sec]');
    if (!secs.length) return;
    spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setActive(en.target.dataset.sec);
      });
    }, { rootMargin: '-70px 0px -70% 0px', threshold: 0 });
    secs.forEach(function (s) { spyObs.observe(s); });
    setActive(secs[0].dataset.sec);
  }

  /* ------------------------------------------------------------- حالات خطأ */
  function fail(msg) {
    qs('#menuBody').innerHTML = '<div class="empty" style="padding-block:60px">' + ICONS.spark +
      '<h2 style="font-size:1.1rem">' + T('المنيو مش متاح دلوقتي', 'Menu unavailable') + '</h2>' +
      '<p style="max-width:32ch">' + esc(msg) + '</p>' +
      '<a class="btn btn--brand" href="index.html" style="margin-block-start:10px">' + T('الصفحة الرئيسية', 'Home') + '</a></div>';
  }

  /* ------------------------------------------------------------------ تشغيل */
  async function boot() {
    MJDI.init();
    MJDI.onChange(function () { if (state.r) { renderHero(); renderInfo(); renderCats(); renderSections(); } });
    qs('#sheet').addEventListener('click', function (e) {
      if (e.target.closest('[data-action="close-sheet"]')) closeSheet();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    qs('#topBtn').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    try {
      const settings = await MJD.settings();
      state.settings = settings;
      const params = new URLSearchParams(location.search);
      const slug = params.get('r') || params.get('slug') || settings.demo_slug || '';
      if (!slug) { fail(T('مفيش مطعم محدد في الرابط.', 'No restaurant in the link.')); return; }
      const data = await MJD.menu(slug);
      if (!data || !data.restaurant) { fail(T('مفيش منيو بالرابط ده.', 'No menu at this link.')); return; }
      state.r = data.restaurant;
      state.cats = data.categories.filter(function (c) { return c.visible !== false; }).sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });
      state.items = data.items.sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });

      renderHero();
      renderInfo();
      renderCats();
      renderSections();

      const call = qs('#callBtn'), wa = qs('#waBtn');
      if (state.r.phone) call.href = telLink(state.r.phone); else call.hidden = true;
      const wl = waLink(state.r.whatsapp || state.r.phone, T('السلام عليكم، شفت منيوكم على MJD MENU', 'Hello, I found your menu on MJD MENU'));
      if (wl) wa.href = wl; else wa.hidden = true;
      qs('#bottomBar').hidden = false;

      qs('#shareBtn').addEventListener('click', async function () {
        const url = location.href;
        const title = name(state.r);
        try {
          if (navigator.share) await navigator.share({ title: title, url: url });
          else { await navigator.clipboard.writeText(url); MJD.toast(T('تم نسخ الرابط', 'Link copied')); }
        } catch (e) {}
      });

      qs('#footNote').textContent = (MJDIs() ? state.r.address_ar : (state.r.address_en || state.r.address_ar)) || '';
    } catch (e) {
      console.error(e);
      fail(T('تعذّر تحميل المنيو. جرّب تحديث الصفحة.', 'Could not load the menu. Try refreshing.') + ' (' + (e.message || '') + ')');
    }
  }

  boot();
})();
