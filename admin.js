/* =========================================================================
   MJD MENU — لوحة الإدارة
   ========================================================================= */
(function () {
  const { qs, esc, money, toast } = MJD;
  const T = (ar, en) => MJDI.t(ar, en);

  const state = {
    user: null, isAdmin: false, settings: {},
    restaurants: [], r: null, cats: [], items: [],
    view: 'list', tab: 'items', q: '', busy: false
  };

  const ICO = {
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.5 2.5 0 0 0-3.5-3.5L4 16.5z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 4l16 16M9.9 5.4A9.6 9.6 0 0 1 12 5c6 0 9.5 6 9.5 6a15 15 0 0 1-3 3.7M6.4 7.6A15.6 15.6 0 0 0 2.5 11S6 17 12 17a9.7 9.7 0 0 0 3.3-.6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V6M6 12l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v13M6 12l6 6 6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M10 13a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11 6.3"/><path d="M14 11a4 4 0 0 0-5.7 0L5.7 13.6a4 4 0 0 0 5.7 5.7L13 17.7"/></svg>',
    down2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7 11l5 5 5-5M5 20h14"/></svg>'
  };

  const BASE = location.origin + location.pathname.replace(/admin\.html$/, '');
  const menuUrl = (slug) => BASE + 'menu.html?r=' + encodeURIComponent(slug);
  const qrUrl = (slug) => BASE + 'qr.html?r=' + encodeURIComponent(slug);

  /* ------------------------------------------------------------- المودال */
  function openModal(title, body, foot) {
    qs('#modalTitle').textContent = title;
    qs('#modalBody').innerHTML = body;
    qs('#modalFoot').innerHTML = foot || '';
    qs('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    qs('#modal').hidden = true;
    document.body.style.overflow = '';
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-action="close-modal"]')) closeModal();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  function field(label, id, value, opts) {
    opts = opts || {};
    const type = opts.type || 'text';
    const attrs = [
      'id="' + id + '"', 'name="' + id + '"',
      opts.required ? 'required' : '',
      opts.dir ? 'dir="' + opts.dir + '"' : '',
      opts.step ? 'step="' + opts.step + '"' : '',
      opts.min !== undefined ? 'min="' + opts.min + '"' : '',
      opts.placeholder ? 'placeholder="' + esc(opts.placeholder) + '"' : '',
      opts.list ? 'list="' + opts.list + '"' : ''
    ].join(' ');
    if (type === 'textarea') {
      return '<div class="field"><label class="field__label" for="' + id + '">' + esc(label) + '</label>' +
        '<textarea class="textarea" ' + attrs + '>' + esc(value || '') + '</textarea>' +
        (opts.hint ? '<span class="field__hint">' + esc(opts.hint) + '</span>' : '') + '</div>';
    }
    if (type === 'select') {
      return '<div class="field"><label class="field__label" for="' + id + '">' + esc(label) + '</label>' +
        '<select class="select" ' + attrs + '>' + (opts.options || '') + '</select></div>';
    }
    if (type === 'switch') {
      return '<div class="field"><label class="switch"><input type="checkbox" id="' + id + '" name="' + id + '"' + (value ? ' checked' : '') + '><span>' + esc(label) + '</span></label></div>';
    }
    return '<div class="field"><label class="field__label" for="' + id + '">' + esc(label) + '</label>' +
      '<input class="input" type="' + type + '" ' + attrs + ' value="' + esc(value == null ? '' : value) + '">' +
      (opts.hint ? '<span class="field__hint">' + esc(opts.hint) + '</span>' : '') + '</div>';
  }
  const val = (id) => { const el = qs('#' + id); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; };

  function busy(on) {
    state.busy = !!on;
    const b = qs('#view .btn[data-primary]');
    if (b) b.disabled = !!on;
  }

  /* --------------------------------------------------------------- الدخول */
  async function doLogin(e) {
    e.preventDefault();
    const err = qs('#loginErr');
    err.hidden = true;
    qs('#loginBtn').disabled = true;
    try {
      await MJD.signIn(val('email'), val('password'));
      state.user = MJD.session.user;
      state.isAdmin = await MJD.isAdmin();
      state.settings = await MJD.settings(true);
      await loadRestaurants();
      qs('#loginView').hidden = true;
      qs('#appView').hidden = false;
      state.view = 'list';
      render();
    } catch (ex) {
      err.textContent = /invalid|credentials/i.test(ex.message || '')
        ? T('الإيميل أو كلمة السر مش صح.', 'Wrong email or password.')
        : (ex.message || T('تعذّر الدخول.', 'Sign-in failed.'));
      err.hidden = false;
    } finally {
      qs('#loginBtn').disabled = false;
    }
  }

  async function loadRestaurants() {
    try {
      state.restaurants = await MJD.listRestaurants();
    } catch (e) {
      state.restaurants = [];
    }
    if (!state.isAdmin) {
      // صاحب مطعم: يشوف مطاعمه فقط (RLS بيحدد ده)
      state.restaurants = state.restaurants.filter(function (r) { return r; });
    }
  }

  function logout() {
    MJD.signOut();
    location.reload();
  }

  /* ------------------------------------------------------------ قائمة المطاعم */
  function viewList() {
    const rows = state.restaurants.map(function (r) {
      const items = 0; // العدد مش محمّل هنا
      return '<div class="a-row" style="grid-template-columns:52px 1fr auto">' +
        '<div class="a-row__art">' + (r.logo_url ? '<img src="' + esc(r.logo_url) + '" alt="">' : esc((r.name_ar || '?').charAt(0))) + '</div>' +
        '<div class="a-row__main">' +
          '<div class="a-row__name">' + esc(r.name_ar) + '</div>' +
          '<div class="a-row__meta">' +
            '<span class="badge ' + (r.status === 'active' ? 'badge--ok' : r.status === 'paused' ? 'badge--muted' : 'badge--warn') + '">' +
              esc(r.status === 'active' ? T('مشترك', 'Active') : r.status === 'paused' ? T('موقوف', 'Paused') : T('تجربة', 'Trial')) + '</span>' +
            (r.is_demo ? '<span class="badge badge--gold">' + T('تجريبي', 'Demo') + '</span>' : '') +
            '<span dir="ltr">/' + esc(r.slug) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="a-row__acts">' +
          '<button class="a-iconbtn" data-act="open-menu" data-slug="' + esc(r.slug) + '" title="المنيو">' + ICO.link + '</button>' +
          '<button class="a-iconbtn" data-act="open-edit" data-id="' + esc(r.id) + '" title="تحرير">' + ICO.edit + '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="a-sec-title"><h2>' + T('مطاعمي', 'My restaurants') + '</h2>' +
      '<button class="btn btn--brand btn--sm" data-act="new-rest">' + T('+ منيو جديد', '+ New menu') + '</button></div>' +
      '<p class="a-hint" style="margin-block-end:12px">' +
        T('كل مطعم له رابط وكود QR خاص. اضغط ✎ لتحرير المنيو.', 'Each restaurant has its own link and QR. Tap ✎ to edit.') + '</p>' +
      (rows ? '<div class="a-list">' + rows + '</div>'
        : '<div class="empty"><p>' + T('مفيش مطاعم بعد.', 'No restaurants yet.') + '</p><button class="btn btn--brand" data-act="new-rest">' + T('ابدأ مطعم جديد', 'Create your first menu') + '</button></div>');
  }

  /* ---------------------------------------------------------- إعدادات المنصة */
  function viewSettings() {
    const s = state.settings;
    return '<div class="a-sec-title"><h2>' + T('إعدادات المنصة', 'Platform settings') + '</h2>' +
      '<button class="btn btn--ghost btn--sm" data-act="back-list">' + T('رجوع', 'Back') + '</button></div>' +
      '<form id="settingsForm">' +
      '<div class="a-card"><h3>' + T('الاشتراك والتجربة', 'Subscription & trial') + '</h3>' +
        '<div class="a-grid2">' +
          field(T('السعر الشهري (ر.ع.)', 'Monthly price (OMR)'), 's_price_monthly', s.price_monthly, { type: 'number', step: '0.5', min: 0 }) +
          field(T('السعر السنوي (ر.ع.)', 'Yearly price (OMR)'), 's_price_yearly', s.price_yearly, { type: 'number', step: '0.5', min: 0 }) +
          field(T('أيام التجربة المجانية', 'Free trial days'), 's_trial_days', s.trial_days, { type: 'number', step: '1', min: 0 }) +
          field(T('رمز العملة', 'Currency label'), 's_currency_label', s.currency_label) +
        '</div>' +
        field(T('نص السعر تحت الباقة', 'Price note'), 's_price_note', s.price_note, { type: 'textarea' }) +
        field(T('شروط الاشتراك', 'Subscription terms'), 's_subscription_terms', s.subscription_terms, { type: 'textarea' }) +
      '</div>' +
      '<div class="a-card"><h3>' + T('التواصل', 'Contact') + '</h3>' +
        '<div class="a-grid2">' +
          field(T('واتساب (بصيغة دولية بدون +)', 'WhatsApp (digits only)'), 's_contact_whatsapp', s.contact_whatsapp, { dir: 'ltr' }) +
          field(T('البريد الإلكتروني', 'Email'), 's_contact_email', s.contact_email, { dir: 'ltr' }) +
        '</div>' +
        field(T('ملاحظة التواصل', 'Contact note'), 's_contact_note', s.contact_note) +
      '</div>' +
      '<div class="a-card"><h3>' + T('نصوص الصفحة الرئيسية', 'Home page copy') + '</h3>' +
        field(T('العنوان الرئيسي', 'Hero title'), 's_hero_title', s.hero_title) +
        field(T('النص تحت العنوان', 'Hero subtitle'), 's_hero_sub', s.hero_sub, { type: 'textarea' }) +
        '<div class="a-grid2">' +
          field(T('نص زر البدء', 'CTA text'), 's_cta_text', s.cta_text) +
          field(T('ملاحظة تحت الزر', 'CTA note'), 's_cta_note', s.cta_note) +
        '</div>' +
        field(T('نص "عن المنصة"', 'About text'), 's_about_text', s.about_text, { type: 'textarea' }) +
        field(T('مطعم المعاينة (slug)', 'Demo restaurant slug'), 's_demo_slug', s.demo_slug, { dir: 'ltr' }) +
      '</div>' +
      '<button class="btn btn--brand btn--block" type="submit" data-primary>' + T('حفظ الإعدادات', 'Save settings') + '</button>' +
      '</form>';
  }

  async function saveSettings(e) {
    e.preventDefault();
    const map = {
      s_price_monthly: 'price_monthly', s_price_yearly: 'price_yearly', s_trial_days: 'trial_days',
      s_currency_label: 'currency_label', s_price_note: 'price_note', s_subscription_terms: 'subscription_terms',
      s_contact_whatsapp: 'contact_whatsapp', s_contact_email: 'contact_email', s_contact_note: 'contact_note',
      s_hero_title: 'hero_title', s_hero_sub: 'hero_sub', s_cta_text: 'cta_text', s_cta_note: 'cta_note',
      s_about_text: 'about_text', s_demo_slug: 'demo_slug'
    };
    try {
      for (const id in map) {
        if (qs('#' + id)) await MJD.saveSetting(map[id], val(id));
      }
      state.settings = await MJD.settings(true);
      toast(T('تم حفظ الإعدادات', 'Settings saved'));
    } catch (ex) {
      toast(T('تعذّر الحفظ: ', 'Save failed: ') + ex.message, 4000);
    }
  }

  /* --------------------------------------------------------------- المحرر */
  async function openRestaurant(id) {
    state.r = state.restaurants.find(function (x) { return x.id === id; }) || null;
    if (!state.r) return;
    state.view = 'edit';
    state.tab = 'items';
    state.q = '';
    await loadMenuData();
    render();
  }

  async function loadMenuData() {
    const rid = state.r.id;
    const [cats, items] = await Promise.all([
      MJD.request('/rest/v1/menu_categories?restaurant_id=eq.' + rid + '&select=*&order=sort_order.asc'),
      MJD.request('/rest/v1/menu_items?restaurant_id=eq.' + rid + '&select=*&order=sort_order.asc')
    ]);
    state.cats = cats || [];
    state.items = items || [];
  }

  function viewEdit() {
    const r = state.r;
    const tabs = [
      ['items', T('الأصناف', 'Dishes')],
      ['cats', T('الأقسام', 'Sections')],
      ['info', T('بيانات المطعم', 'Restaurant')],
      ['qr', T('الكود', 'QR')],
      ['sub', T('الاشتراك', 'Plan')]
    ];
    qs('#tabs').hidden = false;
    qs('#tabsInner').innerHTML = tabs.map(function (t) {
      return '<button class="chip' + (state.tab === t[0] ? ' is-on' : '') + '" data-act="tab" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>';
    }).join('');
    qs('#topName').textContent = r.name_ar;

    let body = '';
    if (state.tab === 'items') body = tabItems();
    else if (state.tab === 'cats') body = tabCats();
    else if (state.tab === 'info') body = tabInfo();
    else if (state.tab === 'qr') body = tabQr();
    else body = tabSub();

    return '<div class="a-sec-title" style="margin-block-end:6px">' +
      '<button class="btn btn--ghost btn--sm" data-act="back-list">‹ ' + T('المطاعم', 'Restaurants') + '</button>' +
      '<a class="btn btn--ghost btn--sm" href="' + esc(menuUrl(r.slug)) + '" target="_blank" rel="noopener">' + T('فتح المنيو ↗', 'Open menu ↗') + '</a>' +
      '</div>' + body;
  }

  /* --------------------------------------------------------------- الأصناف */
  function tabItems() {
    const q = state.q.toLowerCase();
    const filtered = state.items.filter(function (it) {
      if (!q) return true;
      return [it.name_ar, it.name_en, it.desc_ar].join(' ').toLowerCase().indexOf(q) > -1;
    });
    const groups = [];
    state.cats.forEach(function (c) {
      const items = filtered.filter(function (it) { return it.category_id === c.id; });
      if (items.length || !q) groups.push({ cat: c, items: items });
    });
    const orphan = filtered.filter(function (it) {
      return !it.category_id || !state.cats.some(function (c) { return c.id === it.category_id; });
    });
    if (orphan.length) groups.push({ cat: { id: '', name_ar: T('بدون قسم', 'No section') }, items: orphan });

    const html = groups.map(function (g) {
      return '<div class="a-card"><div class="a-sec-title" style="margin-block-end:8px">' +
        '<h3 style="margin:0;font-size:.88rem">' + esc(g.cat.name_ar) + ' <span class="badge badge--muted">' + g.items.length + '</span></h3>' +
        '</div>' + (g.items.length ? '<div class="a-list">' + g.items.map(itemRow).join('') + '</div>'
          : '<p class="a-hint">' + T('مفيش أصناف في القسم ده.', 'No dishes in this section yet.') + '</p>') + '</div>';
    }).join('');

    return '<div class="a-card" style="display:grid;gap:8px">' +
        '<input class="input" id="itemSearch" type="search" placeholder="' + T('ابحث في الأصناف…', 'Search dishes…') + '" value="' + esc(state.q) + '">' +
        '<button class="btn btn--brand btn--block" data-act="add-item">' + T('+ إضافة صنف', '+ Add a dish') + '</button>' +
      '</div>' +
      '<div class="a-stats">' +
        '<div class="a-stat"><b>' + state.items.length + '</b><span>' + T('صنف', 'dishes') + '</span></div>' +
        '<div class="a-stat"><b>' + state.items.filter(function (i) { return i.is_offer; }).length + '</b><span>' + T('عرض', 'offers') + '</span></div>' +
        '<div class="a-stat"><b>' + state.items.filter(function (i) { return !i.available; }).length + '</b><span>' + T('غير متوفر', 'sold out') + '</span></div>' +
      '</div>' +
      (html || '<div class="empty"><p>' + T('ابدأ بإضافة أول صنف.', 'Add your first dish.') + '</p></div>');
  }

  function itemRow(it) {
    const badges = [];
    if (it.is_offer) badges.push('<span class="badge badge--gold">' + T('عرض', 'Offer') + '</span>');
    if (!it.available) badges.push('<span class="badge badge--muted">' + T('غير متوفر', 'Sold out') + '</span>');
    return '<div class="a-row' + (it.available ? '' : ' is-off') + '">' +
      '<div class="a-row__art">' + (it.image_url ? '<img src="' + esc(it.image_url) + '" alt="" loading="lazy">' : esc((it.name_ar || '?').charAt(0))) + '</div>' +
      '<div class="a-row__main">' +
        '<div class="a-row__name">' + esc(it.name_ar) + '</div>' +
        '<div class="a-row__meta"><span class="a-row__price">' + money(it.price) + '</span>' + badges.join('') + '</div>' +
      '</div>' +
      '<div class="a-row__acts">' +
        '<button class="a-iconbtn" data-act="toggle-item" data-id="' + esc(it.id) + '" title="' + T('متوفر / غير متوفر', 'Available / sold out') + '">' + (it.available ? ICO.eye : ICO.eyeoff) + '</button>' +
        '<button class="a-iconbtn" data-act="edit-item" data-id="' + esc(it.id) + '" title="' + T('تحرير', 'Edit') + '">' + ICO.edit + '</button>' +
        '<button class="a-iconbtn a-iconbtn--danger" data-act="del-item" data-id="' + esc(it.id) + '" title="' + T('حذف', 'Delete') + '">' + ICO.trash + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------- نموذج صنف */
  function itemForm(it) {
    it = it || {};
    const opts = state.cats.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (it.category_id === c.id ? ' selected' : '') + '>' + esc(c.name_ar) + '</option>';
    }).join('');
    const tags = it.tags || [];
    const tagBox = function (k, label) {
      return '<label class="switch" style="font-size:.84rem"><input type="checkbox" name="tag_' + k + '"' + (tags.indexOf(k) > -1 ? ' checked' : '') + '><span>' + label + '</span></label>';
    };
    return '<form id="itemForm">' +
      field(T('الاسم بالعربي', 'Name (Arabic)'), 'i_name_ar', it.name_ar, { required: true }) +
      field(T('الاسم بالإنجليزي', 'Name (English)'), 'i_name_en', it.name_en, { dir: 'ltr' }) +
      field(T('الوصف بالعربي', 'Description (Arabic)'), 'i_desc_ar', it.desc_ar, { type: 'textarea' }) +
      field(T('الوصف بالإنجليزي', 'Description (English)'), 'i_desc_en', it.desc_en, { type: 'textarea', dir: 'ltr' }) +
      '<div class="a-grid2">' +
        field(T('السعر (ر.ع.)', 'Price (OMR)'), 'i_price', it.price != null ? it.price : '', { type: 'number', step: '0.05', min: 0, required: true, dir: 'ltr' }) +
        field(T('السعر قبل العرض', 'Old price'), 'i_old_price', it.old_price, { type: 'number', step: '0.05', min: 0, dir: 'ltr' }) +
      '</div>' +
      field(T('القسم', 'Section'), 'i_category_id', it.category_id, { type: 'select', options: opts }) +
      '<div class="field"><span class="field__label">' + T('صورة الصنف', 'Dish photo') + '</span>' +
        '<div class="a-imgpick">' +
          '<div class="a-imgpick__preview" id="imgPreview">' + (it.image_url ? '<img src="' + esc(it.image_url) + '">' : T('مفيش صورة', 'No photo')) + '</div>' +
          '<div style="flex:1">' +
            '<input type="file" id="imgFile" accept="image/*" style="display:none">' +
            '<button class="btn btn--ghost btn--sm btn--block" type="button" data-act="pick-image">' + T('اختر صورة من الجوال', 'Choose a photo') + '</button>' +
            '<p class="a-hint" style="margin-block-start:6px">' + T('بتتصغّر تلقائياً قبل الرفع.', 'Resized automatically before upload.') + '</p>' +
          '</div>' +
        '</div>' +
        '<input type="hidden" id="i_image_url" value="' + esc(it.image_url || '') + '">' +
      '</div>' +
      '<div class="a-grid2">' +
        field(T('سعرات (اختياري)', 'Calories'), 'i_calories', it.calories, { type: 'number', step: '1', min: 0, dir: 'ltr' }) +
        field(T('ترتيب', 'Sort'), 'i_sort_order', it.sort_order != null ? it.sort_order : 100, { type: 'number', step: '10', dir: 'ltr' }) +
      '</div>' +
      '<div class="field"><span class="field__label">' + T('شارات', 'Tags') + '</span>' +
        '<div style="display:flex;gap:14px;flex-wrap:wrap">' + tagBox('popular', T('الأكثر طلباً', 'Popular')) + tagBox('new', T('جديد', 'New')) + tagBox('hot', T('حار', 'Spicy')) + tagBox('veg', T('نباتي', 'Veg')) + '</div>' +
      '</div>' +
      field(T('متوفر حالياً', 'Available now'), 'i_available', it.available !== false, { type: 'switch' }) +
      field(T('علّمه كعرض', 'Mark as offer'), 'i_is_offer', !!it.is_offer, { type: 'switch' }) +
      field(T('نص شارة العرض', 'Offer label'), 'i_offer_label_ar', it.offer_label_ar, { placeholder: 'عرض الأسبوع' }) +
      '</form>';
  }

  function openItemForm(it) {
    const isNew = !it || !it.id;
    openModal(isNew ? T('صنف جديد', 'New dish') : T('تحرير الصنف', 'Edit dish'), itemForm(it),
      '<button class="btn btn--ghost" type="button" data-action="close-modal">' + T('إلغاء', 'Cancel') + '</button>' +
      '<button class="btn btn--brand" type="button" data-act="save-item" data-id="' + esc(it && it.id || '') + '">' + T('حفظ', 'Save') + '</button>');

    const file = qs('#imgFile');
    qs('[data-act="pick-image"]').addEventListener('click', function () { file.click(); });
    file.addEventListener('change', async function () {
      if (!file.files || !file.files[0]) return;
      const prev = qs('#imgPreview');
      prev.innerHTML = '<span class="a-hint">' + T('بيترفع…', 'Uploading…') + '</span>';
      try {
        const url = await MJD.uploadImage(file.files[0], state.r.id);
        qs('#i_image_url').value = url;
        prev.innerHTML = '<img src="' + esc(url) + '">';
      } catch (e) {
        prev.innerHTML = '<span class="a-hint" style="color:var(--danger)">' + T('فشل الرفع', 'Upload failed') + '</span>';
      }
    });
  }

  async function saveItem(id) {
    const body = {
      restaurant_id: state.r.id,
      name_ar: val('i_name_ar'),
      name_en: val('i_name_en') || null,
      desc_ar: val('i_desc_ar') || null,
      desc_en: val('i_desc_en') || null,
      price: Number(val('i_price') || 0),
      old_price: val('i_old_price') ? Number(val('i_old_price')) : null,
      category_id: val('i_category_id') || null,
      image_url: val('i_image_url') || null,
      calories: val('i_calories') ? Number(val('i_calories')) : null,
      sort_order: Number(val('i_sort_order') || 100),
      available: val('i_available'),
      is_offer: val('i_is_offer'),
      offer_label_ar: val('i_offer_label_ar') || null,
      tags: ['popular', 'new', 'hot', 'veg'].filter(function (k) { const el = qs('[name="tag_' + k + '"]'); return el && el.checked; }),
      visible: true
    };
    if (!body.name_ar) { toast(T('اكتب اسم الصنف', 'Enter the dish name')); return; }
    try {
      if (id) await MJD.update('menu_items', id, body);
      else await MJD.insert('menu_items', body);
      closeModal();
      await loadMenuData();
      render();
      toast(T('تم الحفظ', 'Saved'));
    } catch (e) {
      toast(T('تعذّر الحفظ: ', 'Save failed: ') + e.message, 4000);
    }
  }

  /* ---------------------------------------------------------------- الأقسام */
  function tabCats() {
    const rows = state.cats.map(function (c, i) {
      const n = state.items.filter(function (it) { return it.category_id === c.id; }).length;
      return '<div class="a-row" style="grid-template-columns:44px 1fr auto">' +
        '<div class="a-row__art" style="width:44px;height:44px">' + esc(c.icon || '•') + '</div>' +
        '<div class="a-row__main"><div class="a-row__name">' + esc(c.name_ar) + '</div>' +
        '<div class="a-row__meta"><span class="badge badge--muted">' + n + ' ' + T('صنف', 'items') + '</span>' + (c.visible === false ? '<span class="badge badge--muted">' + T('مخفي', 'Hidden') + '</span>' : '') + '</div></div>' +
        '<div class="a-row__acts">' +
          '<button class="a-iconbtn" data-act="move-cat" data-id="' + esc(c.id) + '" data-dir="-1">' + ICO.up + '</button>' +
          '<button class="a-iconbtn" data-act="move-cat" data-id="' + esc(c.id) + '" data-dir="1">' + ICO.down + '</button>' +
          '<button class="a-iconbtn" data-act="edit-cat" data-id="' + esc(c.id) + '">' + ICO.edit + '</button>' +
          '<button class="a-iconbtn a-iconbtn--danger" data-act="del-cat" data-id="' + esc(c.id) + '">' + ICO.trash + '</button>' +
        '</div></div>';
    }).join('');
    return '<button class="btn btn--brand btn--block" data-act="add-cat" style="margin-block-end:12px">' + T('+ قسم جديد', '+ New section') + '</button>' +
      (rows ? '<div class="a-list">' + rows + '</div>' : '<div class="empty"><p>' + T('مفيش أقسام.', 'No sections yet.') + '</p></div>');
  }

  function openCatForm(c) {
    c = c || {};
    openModal(c.id ? T('تحرير القسم', 'Edit section') : T('قسم جديد', 'New section'),
      '<form id="catForm">' +
        field(T('الاسم بالعربي', 'Name (Arabic)'), 'c_name_ar', c.name_ar, { required: true }) +
        field(T('الاسم بالإنجليزي', 'Name (English)'), 'c_name_en', c.name_en, { dir: 'ltr' }) +
        field(T('أيقونة (إيموجي)', 'Icon (emoji)'), 'c_icon', c.icon, { placeholder: '🥗' }) +
        field(T('ترتيب', 'Sort'), 'c_sort_order', c.sort_order != null ? c.sort_order : (state.cats.length + 1) * 10, { type: 'number', step: '10', dir: 'ltr' }) +
        field(T('ظاهر في المنيو', 'Visible on menu'), 'c_visible', c.visible !== false, { type: 'switch' }) +
      '</form>',
      '<button class="btn btn--ghost" type="button" data-action="close-modal">' + T('إلغاء', 'Cancel') + '</button>' +
      '<button class="btn btn--brand" type="button" data-act="save-cat" data-id="' + esc(c.id || '') + '">' + T('حفظ', 'Save') + '</button>');
  }

  async function saveCat(id) {
    const body = {
      restaurant_id: state.r.id,
      name_ar: val('c_name_ar'),
      name_en: val('c_name_en') || null,
      icon: val('c_icon') || null,
      sort_order: Number(val('c_sort_order') || 100),
      visible: val('c_visible')
    };
    if (!body.name_ar) { toast(T('اكتب اسم القسم', 'Enter the section name')); return; }
    try {
      if (id) await MJD.update('menu_categories', id, body);
      else await MJD.insert('menu_categories', body);
      closeModal(); await loadMenuData(); render();
      toast(T('تم الحفظ', 'Saved'));
    } catch (e) { toast(T('تعذّر الحفظ: ', 'Save failed: ') + e.message, 4000); }
  }

  /* ---------------------------------------------------------- بيانات المطعم */
  function tabInfo() {
    const r = state.r;
    return '<form id="infoForm">' +
      '<div class="a-card"><h3>' + T('الهوية', 'Identity') + '</h3>' +
        field(T('الاسم بالعربي', 'Name (Arabic)'), 'r_name_ar', r.name_ar, { required: true }) +
        field(T('الاسم بالإنجليزي', 'Name (English)'), 'r_name_en', r.name_en, { dir: 'ltr' }) +
        field(T('الوصف المختصر (عربي)', 'Tagline (Arabic)'), 'r_tagline_ar', r.tagline_ar, { type: 'textarea' }) +
        field(T('الوصف المختصر (إنجليزي)', 'Tagline (English)'), 'r_tagline_en', r.tagline_en, { type: 'textarea', dir: 'ltr' }) +
        field(T('الرابط (slug)', 'Link (slug)'), 'r_slug', r.slug, { dir: 'ltr', hint: T('حروف إنجليزية وأرقام وشرطات فقط. تغييره يغيّر رابط المنيو.', 'Lowercase letters, digits and dashes. Changing it changes the menu link.') }) +
      '</div>' +
      '<div class="a-card"><h3>' + T('الصور', 'Images') + '</h3>' +
        '<div class="a-grid2">' +
          '<div class="field"><span class="field__label">' + T('الشعار', 'Logo') + '</span>' +
            '<div class="a-imgpick"><div class="a-imgpick__preview" id="logoPrev">' + (r.logo_url ? '<img src="' + esc(r.logo_url) + '">' : '—') + '</div>' +
            '<div style="flex:1"><input type="file" id="logoFile" accept="image/*" style="display:none">' +
            '<button class="btn btn--ghost btn--sm btn--block" type="button" data-act="pick-logo">' + T('تغيير الشعار', 'Change logo') + '</button></div></div>' +
            '<input type="hidden" id="r_logo_url" value="' + esc(r.logo_url || '') + '"></div>' +
          '<div class="field"><span class="field__label">' + T('صورة الغلاف', 'Cover') + '</span>' +
            '<div class="a-imgpick"><div class="a-imgpick__preview" id="coverPrev">' + (r.cover_url ? '<img src="' + esc(r.cover_url) + '">' : '—') + '</div>' +
            '<div style="flex:1"><input type="file" id="coverFile" accept="image/*" style="display:none">' +
            '<button class="btn btn--ghost btn--sm btn--block" type="button" data-act="pick-cover">' + T('تغيير الغلاف', 'Change cover') + '</button></div></div>' +
            '<input type="hidden" id="r_cover_url" value="' + esc(r.cover_url || '') + '"></div>' +
        '</div>' +
      '</div>' +
      '<div class="a-card"><h3>' + T('التواصل والموقع', 'Contact & location') + '</h3>' +
        '<div class="a-grid2">' +
          field(T('رقم الهاتف', 'Phone'), 'r_phone', r.phone, { dir: 'ltr', placeholder: '+968 9xxx xxxx' }) +
          field(T('واتساب (أرقام فقط)', 'WhatsApp (digits)'), 'r_whatsapp', r.whatsapp, { dir: 'ltr', placeholder: '9689xxxxxxx' }) +
        '</div>' +
        '<div class="a-grid2">' +
          field(T('إنستجرام', 'Instagram'), 'r_instagram', r.instagram, { dir: 'ltr' }) +
          field(T('رابط الموقع على الخريطة', 'Maps link'), 'r_maps_url', r.maps_url, { dir: 'ltr' }) +
        '</div>' +
        field(T('العنوان (عربي)', 'Address (Arabic)'), 'r_address_ar', r.address_ar) +
        field(T('العنوان (إنجليزي)', 'Address (English)'), 'r_address_en', r.address_en, { dir: 'ltr' }) +
        field(T('ساعات العمل (عربي)', 'Hours (Arabic)'), 'r_hours_ar', r.hours_ar, { type: 'textarea' }) +
        field(T('ساعات العمل (إنجليزي)', 'Hours (English)'), 'r_hours_en', r.hours_en, { type: 'textarea', dir: 'ltr' }) +
      '</div>' +
      '<div class="a-card"><h3>' + T('خيارات', 'Options') + '</h3>' +
        field(T('إظهار الأسعار في المنيو', 'Show prices on the menu'), 'r_show_prices', r.show_prices !== false, { type: 'switch' }) +
        field(T('المنيو ظاهر للعميل', 'Menu is public'), 'r_visible', r.visible !== false, { type: 'switch' }) +
        field(T('علّمه كمنيو تجريبي', 'Mark as demo menu'), 'r_is_demo', !!r.is_demo, { type: 'switch' }) +
      '</div>' +
      '<button class="btn btn--brand btn--block" type="submit" data-primary>' + T('حفظ بيانات المطعم', 'Save restaurant') + '</button>' +
      '</form>';
  }

  async function saveInfo(e) {
    e.preventDefault();
    const body = {
      name_ar: val('r_name_ar'), name_en: val('r_name_en') || null,
      tagline_ar: val('r_tagline_ar') || null, tagline_en: val('r_tagline_en') || null,
      slug: (val('r_slug') || '').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      logo_url: val('r_logo_url') || null, cover_url: val('r_cover_url') || null,
      phone: val('r_phone') || null, whatsapp: val('r_whatsapp').replace(/\D/g, '') || null,
      instagram: val('r_instagram') || null, maps_url: val('r_maps_url') || null,
      address_ar: val('r_address_ar') || null, address_en: val('r_address_en') || null,
      hours_ar: val('r_hours_ar') || null, hours_en: val('r_hours_en') || null,
      show_prices: val('r_show_prices'), visible: val('r_visible'), is_demo: val('r_is_demo')
    };
    try {
      state.r = await MJD.update('menu_restaurants', state.r.id, body);
      const i = state.restaurants.findIndex(function (x) { return x.id === state.r.id; });
      if (i > -1) state.restaurants[i] = state.r;
      qs('#topName').textContent = state.r.name_ar;
      toast(T('تم حفظ بيانات المطعم', 'Restaurant saved'));
      render();
    } catch (ex) { toast(T('تعذّر الحفظ: ', 'Save failed: ') + ex.message, 4000); }
  }

  /* -------------------------------------------------------------------- QR */
  function tabQr() {
    const url = menuUrl(state.r.slug);
    return '<div class="a-card a-qr">' +
      '<h3>' + T('كود QR الخاص بالمنيو', 'Your menu QR') + '</h3>' +
      '<canvas id="qrCanvas" width="240" height="240"></canvas>' +
      '<p class="a-qr__link" dir="ltr">' + esc(url) + '</p>' +
      '<div class="a-qr__actions">' +
        '<button class="btn btn--brand btn--sm" data-act="dl-qr">' + ICO.down2 + T('تحميل PNG', 'Download PNG') + '</button>' +
        '<button class="btn btn--ghost btn--sm" data-act="copy-link">' + ICO.link + T('نسخ الرابط', 'Copy link') + '</button>' +
        '<a class="btn btn--ghost btn--sm" href="' + esc(qrUrl(state.r.slug)) + '" target="_blank" rel="noopener">' + T('كارت الطاولة ↗', 'Table card ↗') + '</a>' +
        '<a class="btn btn--ghost btn--sm" href="' + esc(url) + '" target="_blank" rel="noopener">' + T('فتح المنيو ↗', 'Open menu ↗') + '</a>' +
      '</div>' +
      '<p class="a-hint" style="margin-block-start:12px">' + T('الكود ثابت: لو غيّرت الأسعار أو الأصناف، نفس الكود بيفتح المنيو الجديد.', 'The QR never changes: edits to prices or dishes open on the same code.') + '</p>' +
    '</div>';
  }

  function drawQr() {
    const c = qs('#qrCanvas');
    if (c && window.qrcode) MJDQR.draw(c, menuUrl(state.r.slug), { size: 240, dark: '#5A0B1F' });
  }

  /* -------------------------------------------------------------- الاشتراك */
  function tabSub() {
    const r = state.r;
    const s = state.settings;
    const end = r.trial_ends_at ? new Date(r.trial_ends_at) : null;
    const daysLeft = end ? Math.ceil((end - new Date()) / 86400000) : null;
    const wa = s.contact_whatsapp ? 'https://wa.me/' + String(s.contact_whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent('استفسار عن اشتراك MJD MENU — ' + r.name_ar) : '#';
    return '<div class="a-card">' +
      '<h3>' + T('حالة الاشتراك', 'Subscription') + '</h3>' +
      '<div class="a-stats">' +
        '<div class="a-stat"><b style="font-size:.95rem">' + esc(r.status === 'active' ? T('مشترك', 'Active') : r.status === 'paused' ? T('موقوف', 'Paused') : T('تجربة', 'Trial')) + '</b><span>' + T('الحالة', 'Status') + '</span></div>' +
        '<div class="a-stat"><b style="font-size:.95rem">' + (daysLeft == null ? '—' : (daysLeft > 0 ? daysLeft : 0)) + '</b><span>' + T('يوم متبقي', 'days left') + '</span></div>' +
        '<div class="a-stat"><b style="font-size:.95rem">' + esc((r.plan_price != null ? r.plan_price : s.price_monthly || '—')) + '</b><span>' + T('ر.ع./شهر', 'OMR/month') + '</span></div>' +
      '</div>' +
      '<form id="subForm">' +
        '<div class="a-grid2">' +
          field(T('الحالة', 'Status'), 'sub_status', r.status || 'trial', { type: 'select', options:
            '<option value="trial"' + (r.status === 'trial' ? ' selected' : '') + '>' + T('تجربة', 'Trial') + '</option>' +
            '<option value="active"' + (r.status === 'active' ? ' selected' : '') + '>' + T('مشترك', 'Active') + '</option>' +
            '<option value="paused"' + (r.status === 'paused' ? ' selected' : '') + '>' + T('موقوف', 'Paused') + '</option>' }) +
          field(T('نهاية المدة', 'Period ends'), 'sub_end', r.trial_ends_at || '', { type: 'date', dir: 'ltr' }) +
        '</div>' +
        field(T('سعر الاشتراك لهذا المطعم', 'Price for this restaurant'), 'sub_price', r.plan_price, { type: 'number', step: '0.5', min: 0, dir: 'ltr' }) +
        '<button class="btn btn--brand btn--block" type="submit">' + T('حفظ', 'Save') + '</button>' +
      '</form>' +
      '<a class="btn btn--ghost btn--block" style="margin-block-start:8px" href="' + esc(wa) + '" target="_blank" rel="noopener">' + T('تواصل مع MJD على واتساب', 'Contact MJD on WhatsApp') + '</a>' +
    '</div>';
  }

  async function saveSub(e) {
    e.preventDefault();
    try {
      state.r = await MJD.update('menu_restaurants', state.r.id, {
        status: val('sub_status'),
        trial_ends_at: val('sub_end') || null,
        plan_price: val('sub_price') ? Number(val('sub_price')) : null
      });
      toast(T('تم الحفظ', 'Saved'));
      render();
    } catch (ex) { toast(T('تعذّر الحفظ: ', 'Save failed: ') + ex.message, 4000); }
  }

  /* ------------------------------------------------------------ مطعم جديد */
  function openNewRest() {
    openModal(T('منيو جديد', 'New menu'),
      '<form id="newRestForm">' +
        field(T('اسم المطعم بالعربي', 'Restaurant name (Arabic)'), 'n_name_ar', '', { required: true }) +
        field(T('الاسم بالإنجليزي', 'Name (English)'), 'n_name_en', '', { dir: 'ltr' }) +
        field(T('الرابط (slug)', 'Link (slug)'), 'n_slug', '', { dir: 'ltr', hint: T('مثال: alaseel — يظهر في رابط المنيو.', 'e.g. alaseel — used in the menu link.') }) +
        '<div class="a-grid2">' +
          field(T('هاتف', 'Phone'), 'n_phone', '', { dir: 'ltr' }) +
          field(T('واتساب', 'WhatsApp'), 'n_whatsapp', '', { dir: 'ltr' }) +
        '</div>' +
        field(T('أيام التجربة', 'Trial days'), 'n_trial', state.settings.trial_days || 7, { type: 'number', step: '1', min: 0, dir: 'ltr' }) +
      '</form>',
      '<button class="btn btn--ghost" type="button" data-action="close-modal">' + T('إلغاء', 'Cancel') + '</button>' +
      '<button class="btn btn--brand" type="button" data-act="save-rest">' + T('إنشاء', 'Create') + '</button>');
    const n = qs('#n_name_ar'), s = qs('#n_slug');
    n.addEventListener('input', function () {
      if (!s.dataset.touched) s.value = MJD.slugify(qs('#n_name_en').value || '');
    });
    s.addEventListener('input', function () { s.dataset.touched = '1'; });
    qs('#n_name_en').addEventListener('input', function () {
      if (!s.dataset.touched) s.value = MJD.slugify(this.value);
    });
  }

  async function saveRest() {
    const nameAr = val('n_name_ar');
    let slug = MJD.slugify(val('n_slug') || val('n_name_en') || '') || 'menu-' + Date.now().toString(36);
    const trialDays = Number(val('n_trial') || 7);
    const end = new Date(Date.now() + trialDays * 86400000).toISOString().slice(0, 10);
    try {
      const row = await MJD.insert('menu_restaurants', {
        name_ar: nameAr,
        name_en: val('n_name_en') || null,
        slug: slug,
        phone: val('n_phone') || null,
        whatsapp: val('n_whatsapp').replace(/\D/g, '') || null,
        currency: 'OMR',
        status: 'trial',
        trial_ends_at: end,
        plan_price: Number(state.settings.price_monthly || 15),
        show_prices: true,
        visible: true,
        sort_order: state.restaurants.length * 10
      });
      await MJD.insert('menu_categories', { restaurant_id: row.id, name_ar: 'الأصناف', name_en: 'Menu', icon: '🍽️', sort_order: 10, visible: true });
      closeModal();
      await loadRestaurants();
      await openRestaurant(row.id);
      toast(T('تم إنشاء المنيو', 'Menu created'));
    } catch (e) {
      toast(T('تعذّر الإنشاء: ', 'Create failed: ') + e.message, 5000);
    }
  }

  /* --------------------------------------------------------------- الرسم */
  function render() {
    if (!state.user) return;
    qs('#tabs').hidden = state.view !== 'edit';
    const view = qs('#view');
    if (state.view === 'settings') { view.innerHTML = viewSettings(); qs('#topName').textContent = T('إعدادات المنصة', 'Platform'); return; }
    if (state.view === 'edit' && state.r) {
      view.innerHTML = viewEdit();
      if (state.tab === 'qr') drawQr();
      if (state.tab === 'items') {
        const si = qs('#itemSearch');
        if (si) {
          si.addEventListener('input', function () {
            state.q = this.value.trim();
            render();
            const el = qs('#itemSearch');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          });
        }
      }
      return;
    }
    qs('#topName').textContent = T('مطاعمي', 'My restaurants');
    view.innerHTML = viewList();
  }

  /* --------------------------------------------------------------- الأحداث */
  document.addEventListener('click', async function (e) {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    const id = t.dataset.id;
    if (act === 'tab') { state.tab = t.dataset.tab; render(); return; }
    if (act === 'back-list') { state.view = 'list'; state.r = null; render(); return; }
    if (act === 'open-edit') { await openRestaurant(id); return; }
    if (act === 'open-menu') { window.open(menuUrl(t.dataset.slug), '_blank'); return; }
    if (act === 'new-rest') { openNewRest(); return; }
    if (act === 'save-rest') { await saveRest(); return; }
    if (act === 'add-item') { openItemForm(null); return; }
    if (act === 'edit-item') { openItemForm(state.items.find(function (x) { return x.id === id; })); return; }
    if (act === 'save-item') { await saveItem(id); return; }
    if (act === 'toggle-item') {
      const it = state.items.find(function (x) { return x.id === id; });
      if (!it) return;
      try { await MJD.update('menu_items', id, { available: !it.available }); await loadMenuData(); render(); toast(it.available ? T('اتعلّم كغير متوفر', 'Marked as sold out') : T('اتعلّم كمتوفر', 'Marked as available')); }
      catch (ex) { toast(ex.message, 4000); }
      return;
    }
    if (act === 'del-item') {
      if (!confirm(T('تحذف الصنف ده نهائي؟', 'Delete this dish permanently?'))) return;
      try { await MJD.remove('menu_items', id); await loadMenuData(); render(); toast(T('اتحذف', 'Deleted')); } catch (ex) { toast(ex.message, 4000); }
      return;
    }
    if (act === 'add-cat') { openCatForm(null); return; }
    if (act === 'edit-cat') { openCatForm(state.cats.find(function (x) { return x.id === id; })); return; }
    if (act === 'save-cat') { await saveCat(id); return; }
    if (act === 'del-cat') {
      const n = state.items.filter(function (i) { return i.category_id === id; }).length;
      if (!confirm(n ? T('القسم فيه ' + n + ' صنف. الأصناف هتفضل موجودة بدون قسم. تحذف؟', 'This section has ' + n + ' dishes. They will stay without a section. Delete?') : T('تحذف القسم؟', 'Delete this section?'))) return;
      try { await MJD.remove('menu_categories', id); await loadMenuData(); render(); toast(T('اتحذف', 'Deleted')); } catch (ex) { toast(ex.message, 4000); }
      return;
    }
    if (act === 'move-cat') {
      const dir = Number(t.dataset.dir);
      const idx = state.cats.findIndex(function (x) { return x.id === id; });
      const other = idx + dir;
      if (idx < 0 || other < 0 || other >= state.cats.length) return;
      const a = state.cats[idx], b = state.cats[other];
      try {
        await MJD.update('menu_categories', a.id, { sort_order: (b.sort_order || 0) });
        await MJD.update('menu_categories', b.id, { sort_order: (a.sort_order || 0) });
        await loadMenuData(); render();
      } catch (ex) { toast(ex.message, 4000); }
      return;
    }
    if (act === 'pick-logo') { qs('#logoFile').click(); return; }
    if (act === 'pick-cover') { qs('#coverFile').click(); return; }
    if (act === 'dl-qr') {
      const url = MJDQR.png(menuUrl(state.r.slug), 900, { dark: '#5A0B1F' });
      const a = document.createElement('a');
      a.href = url; a.download = 'mjd-menu-' + state.r.slug + '.png'; a.click();
      return;
    }
    if (act === 'copy-link') {
      try { await navigator.clipboard.writeText(menuUrl(state.r.slug)); toast(T('تم نسخ الرابط', 'Link copied')); }
      catch (ex) { toast(menuUrl(state.r.slug), 5000); }
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'loginForm') return doLogin(e);
    if (e.target.id === 'settingsForm') return saveSettings(e);
    if (e.target.id === 'infoForm') return saveInfo(e);
    if (e.target.id === 'subForm') return saveSub(e);
  });

  document.addEventListener('change', async function (e) {
    if (e.target.id === 'logoFile' || e.target.id === 'coverFile') {
      const isLogo = e.target.id === 'logoFile';
      const file = e.target.files[0];
      if (!file) return;
      const prev = qs(isLogo ? '#logoPrev' : '#coverPrev');
      prev.textContent = '…';
      try {
        const url = await MJD.uploadImage(file, state.r.id);
        qs(isLogo ? '#r_logo_url' : '#r_cover_url').value = url;
        prev.innerHTML = '<img src="' + esc(url) + '">';
        toast(T('اترفعت — اضغط حفظ', 'Uploaded — now save'));
      } catch (err) { prev.textContent = '✕'; toast(T('فشل الرفع', 'Upload failed'), 4000); }
    }
  });

  qs('#logoutBtn').addEventListener('click', logout);
  qs('#settingsBtn').addEventListener('click', function () {
    state.view = 'settings';
    render();
  });
  qs('#homeBtn').addEventListener('click', function (e) {
    e.preventDefault();
    state.view = 'list'; state.r = null; render();
  });

  /* ---------------------------------------------------------------- تشغيل */
  async function boot() {
    MJDI.init();
    MJDI.onChange(function () { if (state.user) render(); });
    const s = MJD.loadSession();
    if (s && s.user) {
      if (s.expires_at && s.expires_at < Date.now() + 60000) await MJD.refresh();
      state.user = MJD.session && MJD.session.user;
      if (state.user) {
        state.isAdmin = await MJD.isAdmin();
        try { state.settings = await MJD.settings(); } catch (e) {}
        await loadRestaurants();
        qs('#loginView').hidden = true;
        qs('#appView').hidden = false;
        render();
        return;
      }
    }
    qs('#loginView').hidden = false;
  }

  boot();
})();
