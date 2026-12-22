/* =========================================================================
   MJD MENU — طبقة البيانات (Supabase REST) بدون أي مكتبات خارجية
   ========================================================================= */
window.MJD = (function () {
  const CFG = window.MJD_CONFIG;
  const SESSION_KEY = 'mjd_menu_session_v1';
  const SETTINGS_TTL = 5 * 60 * 1000;
  let session = null;
  let settingsCache = { at: 0, data: null };

  /* ---------------------------------------------------------------- أدوات */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    const v = Number(n || 0);
    return v.toFixed(3);
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function slugify(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40);
  }
  function toast(msg, ms) {
    let t = qs('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }

  /* ------------------------------------------------------------- الجلسة */
  function loadSession() {
    try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { session = null; }
    return session;
  }
  function saveSession(s) {
    session = s;
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  }
  function jwtExpired(t) {
    try {
      const p = JSON.parse(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return !!(p && p.exp) && (p.exp * 1000) < (Date.now() + 5000);
    } catch (e) { return false; }
  }
  function accessToken() {
    if (!session) loadSession();
    if (session && session.access_token) {
      if (jwtExpired(session.access_token)) { saveSession(null); return CFG.key; }
      return session.access_token;
    }
    return CFG.key;
  }

  /* -------------------------------------------------------------- الطلبات */
  async function request(path, opts) {
    opts = opts || {};
    const headers = Object.assign({
      apikey: CFG.key,
      Authorization: 'Bearer ' + accessToken(),
      'Content-Type': 'application/json'
    }, opts.headers || {});
    const res = await fetch(CFG.url + path, Object.assign({}, opts, { headers: headers }));
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
    if (!res.ok) {
      if (res.status === 401 && !opts._anonRetry && headers.Authorization !== 'Bearer ' + CFG.key) {
        saveSession(null);
        settingsCache = { at: 0, data: null };
        return request(path, Object.assign({}, opts, { _anonRetry: true }));
      }
      const msg = (body && (body.message || body.error_description || body.error)) || ('HTTP ' + res.status);
      const err = new Error(msg);
      err.status = res.status;
      err.body = body;
      throw err;
    }
    return body;
  }

  /* -------------------------------------------------------------- القراءة */
  async function settings(force) {
    if (!force && settingsCache.data && Date.now() - settingsCache.at < SETTINGS_TTL) return settingsCache.data;
    const rows = await request('/rest/v1/menu_settings?select=key,value');
    const out = {};
    (rows || []).forEach(function (r) { out[r.key] = r.value; });
    settingsCache = { at: Date.now(), data: out };
    return out;
  }

  async function restaurantBySlug(slug) {
    const rows = await request('/rest/v1/menu_restaurants?slug=eq.' + encodeURIComponent(slug) + '&select=*');
    return (rows || [])[0] || null;
  }

  async function menu(slug) {
    const r = await restaurantBySlug(slug);
    if (!r) return null;
    const rid = r.id;
    const [cats, items] = await Promise.all([
      request('/rest/v1/menu_categories?restaurant_id=eq.' + rid + '&select=*&order=sort_order.asc'),
      request('/rest/v1/menu_items?restaurant_id=eq.' + rid + '&select=*&order=sort_order.asc')
    ]);
    return { restaurant: r, categories: cats || [], items: items || [] };
  }

  async function listRestaurants() {
    return request('/rest/v1/menu_restaurants?select=*&order=sort_order.asc,created_at.asc');
  }

  /* -------------------------------------------------------------- الكتابة */
  async function insert(table, row) {
    const out = await request('/rest/v1/' + table, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(row)
    });
    return (out || [])[0] || null;
  }
  async function update(table, id, patch) {
    const out = await request('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(patch)
    });
    return (out || [])[0] || null;
  }
  async function remove(table, id) {
    await request('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
    return true;
  }
  async function saveSetting(key, value) {
    await request('/rest/v1/menu_settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ key: key, value: String(value), updated_at: new Date().toISOString() })
    });
    settingsCache.at = 0;
  }

  /* ------------------------------------------------------------ المصادقة */
  async function signIn(email, password) {
    const out = await request('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: email, password: password })
    });
    saveSession({
      access_token: out.access_token,
      refresh_token: out.refresh_token,
      expires_at: Date.now() + (out.expires_in || 3600) * 1000,
      user: out.user
    });
    return session;
  }
  function signOut() { saveSession(null); }
  async function refresh() {
    if (!session || !session.refresh_token) return false;
    try {
      const out = await request('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      saveSession({
        access_token: out.access_token,
        refresh_token: out.refresh_token,
        expires_at: Date.now() + (out.expires_in || 3600) * 1000,
        user: out.user
      });
      return true;
    } catch (e) { saveSession(null); return false; }
  }
  async function isAdmin() {
    if (!session) return false;
    try {
      const rows = await request('/rest/v1/menu_admins?select=uid&uid=eq.' + session.user.id);
      return !!(rows && rows.length);
    } catch (e) { return false; }
  }

  /* --------------------------------------------------------------- الصور */
  async function uploadImage(file, rid) {
    const blob = await compress(file, 1100, 0.82);
    const name = (rid || 'shared') + '/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7) + '.jpg';
    const res = await fetch(CFG.url + '/storage/v1/object/' + CFG.bucket + '/' + name, {
      method: 'POST',
      headers: {
        apikey: CFG.key,
        Authorization: 'Bearer ' + accessToken(),
        'Content-Type': 'image/jpeg',
        'x-upsert': 'true'
      },
      body: blob
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error('upload failed: ' + t.slice(0, 120));
    }
    return CFG.url + '/storage/v1/object/public/' + CFG.bucket + '/' + name;
  }

  function compress(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = function () {
        URL.revokeObjectURL(url);
        let w = img.width, h = img.height;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.round(w * scale); h = Math.round(h * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error('compress failed')); }, 'image/jpeg', quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image read failed')); };
      img.src = url;
    });
  }

  return {
    cfg: CFG, esc: esc, money: money, qs: qs, qsa: qsa, slugify: slugify, toast: toast,
    settings: settings, menu: menu, restaurantBySlug: restaurantBySlug, listRestaurants: listRestaurants,
    insert: insert, update: update, remove: remove, saveSetting: saveSetting,
    signIn: signIn, signOut: signOut, refresh: refresh, isAdmin: isAdmin,
    loadSession: loadSession, saveSession: saveSession, get session() { return session || loadSession(); },
    uploadImage: uploadImage, request: request
  };
})();
