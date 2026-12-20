# MJD design system (shared by every MJD product)

Mahmoud's rule: every MJD product looks like one family — same palette, same tokens, same admin,
same bilingual switch. What changes between products is the page organisation, which follows the
reference the client picks for that product (MJD SPA: the cosmetics stores he sent; MJD MENU:
سهل منيو — https://sahlmenu.com).

## Where the pieces live

| Piece | File | Reuse rule |
| --- | --- | --- |
| Colour palette + tokens | `styles.css` → `:root` | copy as-is; the palette never changes |
| Buttons, chips, cards, fields, modal, toast | `styles.css` | copy the class names |
| Bilingual AR/EN switch | `i18n.js` (`data-en` attributes) | copy; Arabic stays the source text |
| Data + auth layer | `data.js` | same shape: Supabase REST, no libraries |
| Admin patterns | `admin.css` + `admin.js` (`.a-row`, `.a-iconbtn`, `.a-card`) | copy |

## Tokens (burgundy + gold on a light page)

```
--bg:#FBF7F2 --surface:#FFFFFF --surface-2:#FDF3E7 --line:#E7D6BF
--ink:#2A211A --ink-soft:#6B5F54
--brand:#7A1230 --brand-dark:#4A0A1C --brand-soft:#F8E4EA
--accent:#C9952A --accent-dark:#A87A1E --accent-soft:#F5E4BE
--on-dark:#FFF7EC --dark:#1F170E
hero gradient: #5A0B1F -> #3B0A16 -> #19050A (glow #A51F3E)
--radius:16px --radius-sm:10px --radius-lg:22px
--font:"IBM Plex Sans Arabic", system-ui
```

Rules:
- Arabic RTL by default with a working English version (`dir=ltr`, every string through `data-en`).
- Phone first: 390 px is the reference width.
- Nothing hard-coded: prices, trial length, contact numbers, hero copy and subscription terms come
  from `menu_settings` and are editable in «الإدارة ← إعدادات المنصة».
- Everything is MJD: titles, footer, admin, empty states, QR card, favicon.

## Database shape

`menu_restaurants` (slug, names, tagline, logo/cover, phone/whatsapp/instagram/maps, address, hours,
accent, currency, show_prices, is_demo, status, trial_ends_at, plan_price, note, visible, sort_order)
+ `menu_categories` (restaurant_id, names, icon, sort_order, visible)
+ `menu_items` (restaurant_id, category_id, names, descriptions, price, old_price, image_url,
available, is_offer, offer_label, calories, tags, sort_order, visible)
+ `menu_settings` (key, value) + `menu_admins` (uid) + `menu_owners` (uid, restaurant_id).
RLS: public read of visible rows, writes only for admins/owners.
