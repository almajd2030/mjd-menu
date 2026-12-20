/* =========================================================================
   MJD MENU — الصفحة التعريفية: بتقرأ الأسعار والنصوص من قاعدة البيانات
   ========================================================================= */
(function () {
  const { qs, esc, money } = MJD;
  const T = (ar, en) => MJDI.t(ar, en);
  const S = {};      // settings
  let demoUrl = '';

  /* النصوص الإنجليزية للنصوص اللي بتيجي من قاعدة البيانات (العربي هو الأساس) */
  const EN = {
    platform_tagline: 'Electronic menus for restaurants and cafés in Oman',
    hero_title: 'Your menu on the guest\u2019s phone \u2014 one scan away',
    hero_sub: 'A bilingual electronic menu in your own colours and logo. Change a price or add a dish and it shows instantly on every table \u2014 no printing, no app.',
    cta_text: 'Start the free trial',
    cta_note: 'No card \u00b7 No contract \u00b7 Cancel any time',
    price_note: 'One flat monthly price per restaurant, whatever the number of dishes or tables. Pay monthly or yearly.',
    subscription_terms: 'Monthly subscription. The first 7 days are free with no commitment. You can cancel any time and your menu stays live until the end of the paid period. No commission on orders.',
    about_text: 'MJD MENU is an Omani platform for restaurants and cafés: a QR electronic menu, Arabic and English, edited from your phone and seen by the guest instantly.',
    contact_note: 'WhatsApp: 9 am \u2013 9 pm, Saturday \u2013 Thursday'
  };
  const T2 = (key, arValue) => MJDI.isAr() ? (arValue || '') : (EN[key] || arValue || '');

  const ICONS = {
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4 16.5z"/><path d="m14 7 3 3"/></svg>',
    lang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c2.5 2.5 3.8 5.7 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3z"/></svg>',
    photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L21 12.5 12.5 21z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 16h10v5H7z"/></svg>'
  };

  const FEATURES = [
    { i: 'edit', ar: 'تعديل فوري من جوالك', ae: 'Instant edits from your phone', dr: 'غيّر السعر أو الوصف أو أضف طبقاً، والتعديل يظهر لكل عميل في نفس اللحظة.', de: 'Change a price, a description or add a dish — every customer sees it instantly.' },
    { i: 'qr', ar: 'كود QR واحد تطبعه مرة', ae: 'One QR you print once', dr: 'الكود بيوصل للمنيو مباشرة، فمش محتاج تطبع منيو جديد كل مرة.', de: 'The QR points to your menu, so you never reprint a menu again.' },
    { i: 'lang', ar: 'عربي وإنجليزي', ae: 'Arabic and English', dr: 'العميل يبدّل اللغة بضغطة، بنفس الكود وبدون نسخة تانية.', de: 'One tap switches language on the same QR, no second copy.' },
    { i: 'photo', ar: 'صور وأوصاف وسعرات', ae: 'Photos, descriptions, calories', dr: 'كل طبق بصورته ووصفه، والعميل بيختار بثقة ويسأل أقل.', de: 'Each dish with its photo and description, so guests choose with confidence.' },
    { i: 'tag', ar: 'عروض وأصناف ناقصة', ae: 'Offers and sold-out dishes', dr: 'علّم أي صنف كعرض بسعره القديم، أو أخفيه بضغطة لما يخلص.', de: 'Mark a dish as an offer with its old price, or hide it in one tap when it runs out.' },
    { i: 'bolt', ar: 'يفتح في أقل من ثانية', ae: 'Opens in under a second', dr: 'صفحة خفيفة على شبكة الجوال، بدون تطبيق وبدون تسجيل دخول.', de: 'A light page on mobile data — no app, no login for the guest.' },
    { i: 'eye', ar: 'رابط باسم مطعمك', ae: 'A link with your name', dr: 'كل مطعم له رابط وكود خاص، وينفع أكتر من فرع.', de: 'Each restaurant gets its own link and QR — several branches included.' },
    { i: 'print', ar: 'كارت طاولة جاهز للطباعة', ae: 'A ready-to-print table card', dr: 'نزّل كارت أنيق فيه الكود واسم المطعم، اطبعه وحطه على الطاولات.', de: 'Download a clean table card with the QR and your name, print and place it.' },
    { i: 'phone', ar: 'بيانات التواصل والموقع', ae: 'Contact and location', dr: 'رقم المطعم وواتسابه وموقعه وساعات العمل — كلها في نفس الصفحة.', de: 'Phone, WhatsApp, location and opening hours all on the same page.' }
  ];

  const FAQ = [
    { q: 'العميل محتاج ينزّل تطبيق؟', qe: 'Does the guest need an app?', a: 'لا. بيفتح الكاميرا، يمسح الكود، والمنيو يفتح على المتصفح فوراً — بدون تنزيل وبدون تسجيل.', ae: 'No. He scans the QR with his camera and the menu opens in the browser instantly.' },
    { q: 'أقدر أعدّل الأسعار بنفسي؟', qe: 'Can I edit prices myself?', a: 'أيوه. من لوحة الإدارة على جوالك: تغيّر السعر، تضيف صنف، ترفع صورة، تخفي صنف، وكل ده يظهر فوراً.', ae: 'Yes, from the admin panel on your phone: change a price, add a dish, upload a photo, hide a dish — all instant.' },
    { q: 'الكود بيتغير لو عدّلت المنيو؟', qe: 'Does the QR change if I edit the menu?', a: 'لا. الكود بيربط برابط مطعمك، والرابط ثابت. تعدّل اللي تعدّله والكود زي ما هو.', ae: 'No. The QR is tied to your restaurant link, which never changes.' },
    { q: 'عندي أكتر من فرع، ينفع؟', qe: 'I have more than one branch — is that possible?', a: 'أيوه. كل فرع يكون منيو مستقل بلينك وكود خاص، وتديرهم كلهم من حساب واحد.', ae: 'Yes. Each branch gets its own menu, link and QR, all managed from one account.' },
    { q: 'بتاخدوا عمولة على الطلبات؟', qe: 'Do you take a commission on orders?', a: 'لا. الاشتراك الشهري ثابت، ومفيش أي عمولة على الطلبات ولا على عدد الزيارات.', ae: 'No. A flat monthly price, with no commission on orders or visits.' },
    { q: 'لو الاشتراك خلص؟', qe: 'What if the subscription ends?', a: 'المنيو يفضل شغّال لحد آخر يوم مدفوع، وبعدها بنوقف عرضه ونبلّغك على واتساب قبلها.', ae: 'The menu stays live until the last paid day; we then pause it and message you beforehand.' }
  ];

  const PLAN = [
    ['أصناف وأقسام غير محدودة', 'Unlimited dishes and sections'],
    ['صور لكل صنف', 'A photo for every dish'],
    ['عروض وخصومات على الأصناف', 'Offers and discounts per dish'],
    ['كود QR + كارت طاولة للطباعة', 'QR code + printable table card'],
    ['عربي وإنجليزي', 'Arabic and English'],
    ['لوحة إدارة من الجوال', 'Admin panel from your phone'],
    ['دعم على واتساب', 'Support on WhatsApp']
  ];

  function waLink(num, text) {
    const d = String(num || '').replace(/\D/g, '');
    return d ? 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '') : '#';
  }

  function fill() {
    const set = (id, v) => { const el = qs('#' + id); if (el && v) el.textContent = v; };
    set('heroTitle', T2('hero_title', S.hero_title));
    set('heroSub', T2('hero_sub', S.hero_sub));
    set('heroPill', T2('platform_tagline', S.platform_tagline));
    set('ctaNote', T2('cta_note', S.cta_note));
    set('ctaMain', T2('cta_text', S.cta_text));
    set('priceMonth', S.price_monthly);
    set('priceNote', T2('price_note', S.price_note));
    set('termsText', T2('subscription_terms', S.subscription_terms));
    set('contactNote', T2('contact_note', S.contact_note));
    set('footAbout', T2('about_text', S.about_text));
    const cur = MJDI.isAr() ? (S.currency_label || 'ر.ع.') : 'OMR';
    set('priceCur', cur + ' / ' + T('شهر', 'month'));
    if (S.price_yearly) set('priceYear', T('أو ' + S.price_yearly + ' ' + cur + ' في السنة (شهرين مجاناً)', 'Or ' + S.price_yearly + ' ' + cur + ' a year (two months free)'));
    if (S.trial_days) set('statTrial', T(S.trial_days + ' أيام', S.trial_days + ' days'));
    if (S.price_monthly) set('statPrice', S.price_monthly + ' ' + cur);

    qs('#waCta').href = waLink(S.contact_whatsapp, T('السلام عليكم، عايز أبدأ منيو MJD MENU لمطعمي', 'Hello, I would like to start MJD MENU for my restaurant'));
    qs('#waContact').href = qs('#waCta').href;

    const cc = qs('#contactCard');
    const rows = [];
    if (S.contact_whatsapp) rows.push('<div class="l-contact__row">' + ICONS.phone + '<a href="' + waLink(S.contact_whatsapp) + '" target="_blank" rel="noopener"><b dir="ltr">+' + esc(String(S.contact_whatsapp).replace(/^\+/, '')) + '</b></a></div>');
    if (S.contact_email) rows.push('<div class="l-contact__row">' + ICONS.edit + '<a href="mailto:' + esc(S.contact_email) + '">' + esc(S.contact_email) + '</a></div>');
    cc.innerHTML = '<h3>' + T('بيانات التواصل', 'Contact details') + '</h3>' + rows.join('');
    const fc = qs('#footContact');
    if (fc) fc.innerHTML = (S.contact_whatsapp ? '<span dir="ltr">+' + esc(String(S.contact_whatsapp).replace(/^\+/, '')) + '</span><br>' : '') + esc(S.contact_email || '');

    qs('#priceList').innerHTML = PLAN.map(function (p) {
      return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg><span>' + esc(T(p[0], p[1])) + '</span></li>';
    }).join('');

    qs('#feats').innerHTML = FEATURES.map(function (f) {
      return '<div class="l-feat"><div class="l-feat__ico">' + ICONS[f.i] + '</div><h3>' + esc(T(f.ar, f.ae)) + '</h3><p>' + esc(T(f.dr, f.de)) + '</p></div>';
    }).join('');

    qs('#faqList').innerHTML = FAQ.map(function (f, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(T(f.q, f.qe)) + '</summary><p>' + esc(T(f.a, f.ae)) + '</p></details>';
    }).join('');

    if (S.demo_slug) {
      demoUrl = location.origin + location.pathname.replace(/index\.html$/, '') + 'menu.html?r=' + encodeURIComponent(S.demo_slug);
      const a = qs('#demoUrl'); a.href = demoUrl; a.textContent = demoUrl.replace(/^https?:\/\//, '');
      qs('#demoLink').href = demoUrl;
      qs('#footDemo').href = demoUrl;
    }
    qs('#year').textContent = new Date().getFullYear();
  }

  async function preview() {
    try {
      const data = await MJD.menu(S.demo_slug);
      if (!data) return;
      qs('#phoneName').textContent = MJDI.isAr() ? data.restaurant.name_ar : (data.restaurant.name_en || data.restaurant.name_ar);
      const cats = data.categories.filter(c => c.visible !== false).slice(0, 4);
      qs('#phoneChips').innerHTML = cats.map(function (c) {
        return '<span>' + esc(MJDI.isAr() ? c.name_ar : (c.name_en || c.name_ar)) + '</span>';
      }).join('');
      const items = data.items.filter(i => i.visible !== false && i.image_url).slice(0, 3);
      qs('#phoneList').innerHTML = items.map(function (it) {
        const nm = MJDI.isAr() ? it.name_ar : (it.name_en || it.name_ar);
        const ds = MJDI.isAr() ? it.desc_ar : (it.desc_en || it.desc_ar);
        return '<div class="l-phone__item"><img src="' + esc(it.image_url) + '" alt="" loading="lazy">' +
          '<div><b>' + esc(nm) + '</b><i>' + money(it.price) + ' ' + T('ر.ع.', 'OMR') + '</i>' +
          (ds ? '<p>' + esc(ds) + '</p>' : '') + '</div></div>';
      }).join('');
    } catch (e) { console.warn(e); }
  }

  function drawQrs() {
    if (!demoUrl || !window.qrcode) return;
    MJDQR.draw(qs('#demoQr'), demoUrl, { size: 264, dark: '#5A0B1F' });
    MJDQR.draw(qs('#heroQr'), demoUrl, { size: 124, dark: '#5A0B1F' });
  }

  async function boot() {
    MJDI.init();
    try {
      Object.assign(S, await MJD.settings());
    } catch (e) { console.error(e); }
    fill();
    drawQrs();
    preview();
    MJDI.onChange(function () { fill(); preview(); });
  }
  boot();
})();
