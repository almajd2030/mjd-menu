# MJD MENU

منيو إلكتروني بكود QR للمطاعم والكافيهات في سلطنة عُمان — المنتج الثاني في عائلة MJD بعد MJD SPA.

A QR electronic menu for restaurants and cafés in Oman. Static site on GitHub Pages + Supabase (free tier) for data, photos and admin login.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | الصفحة التعريفية (البائع): العرض، المقارنة مع المنيو الورقي، المميزات، السعر، الأسئلة |
| `menu.html?r=<slug>` | منيو المطعم اللي بيفتحه العميل بعد مسح الكود |
| `admin.html` | لوحة الإدارة: الأصناف، الأقسام، بيانات المطعم، الكود، الاشتراك، إعدادات المنصة |
| `qr.html?r=<slug>` | كارت الطاولة للطباعة (A5) |

## Files

- `styles.css` — نظام التصميم المشترك (الألوان، الأزرار، الكروت، المودال)
- `landing.css` / `menu.css` / `admin.css` — تنسيق كل صفحة
- `config.js` — عنوان مشروع Supabase والمفتاح العام فقط (مفيش أسرار)
- `data.js` — طبقة البيانات: قراءة/كتابة REST، تسجيل الدخول، رفع الصور، تنسيق الأسعار
- `i18n.js` — التبديل بين العربي والإنجليزي (العربي هو الأصل، وكل عنصر فيه `data-en`)
- `menu.js`, `landing.js`, `admin.js`, `qr.js` — منطق الصفحات
- `vendor/qrcode.js` — مكتبة توليد QR (MIT — Kazuhiko Arase)، محلية بدون CDN
- `images/` — صور المنيو التجريبي + الشعار + الغلاف

## Data (Supabase)

الجداول: `menu_restaurants`, `menu_categories`, `menu_items`, `menu_settings`, `menu_admins`, `menu_owners`.
الصور في bucket عام اسمه `menu-images`. كل الجداول عليها RLS: قراءة عامة للمنيو الظاهر، والكتابة للأدمن فقط.

الأسعار والنصوص التجارية (السعر الشهري، أيام التجربة، أرقام التواصل، نصوص الصفحة الرئيسية، شروط الاشتراك) كلها صفوف في `menu_settings` وبتتعدل من «الإدارة ← إعدادات المنصة» — مفيش حاجة مكتوبة في الكود.

## Design system

نفس عائلة MJD: عنابي `#5A0B1F` / `#A51F3E` + ذهبي `#C9952A` على صفحة فاتحة، عربي RTL أولًا، الهاتف 390px هو العرض المرجعي. التفاصيل في `design-system.md`.

## Photos

صور المنيو التجريبي من Wikimedia Commons (تراخيص حرة) — استُخدمت للمعاينة فقط، ويمكن استبدالها من لوحة الإدارة.
