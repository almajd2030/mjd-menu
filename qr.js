/* =========================================================================
   MJD MENU — رسم كود QR على canvas (بدون خدمات خارجية)
   بيعتمد على vendor/qrcode.js (MIT — Kazuhiko Arase)
   ========================================================================= */
window.MJDQR = (function () {
  function draw(canvas, text, opts) {
    opts = opts || {};
    if (!canvas || !text) return;
    const dark = opts.dark || '#5A0B1F';
    const light = opts.light || '#FFFFFF';
    const quiet = 4;
    let qr;
    try {
      qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();
    } catch (e) {
      console.error('qr failed', e);
      return;
    }
    const count = qr.getModuleCount();
    const total = count + quiet * 2;
    const size = opts.size || canvas.width || 256;
    const cell = Math.max(1, Math.floor(size / total));
    const px = cell * total;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = px * dpr;
    canvas.height = px * dpr;
    canvas.style.width = px + 'px';
    canvas.style.height = px + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = dark;
    const off = quiet * cell;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(off + c * cell, off + r * cell, cell, cell);
      }
    }
  }

  function pngDataUrl(text, size, opts) {
    const c = document.createElement('canvas');
    draw(c, text, Object.assign({ size: size || 640 }, opts || {}));
    return c.toDataURL('image/png');
  }

  return { draw: draw, png: pngDataUrl };
})();
