// A4 report layout shared by the local app and GitHub Pages.
(function (root) {
  'use strict';
  const W = 1240, H = 1754, LEFT = 48, RIGHT = 1192, SAFE_BOTTOM = 1545;
  const ink = '#20372c', muted = '#52675b', lineColor = '#dce5df';
  const palette = ['#68866a', '#c6ad24', '#6495a2', '#6787a6', '#b67e55', '#977c9d'];

  function loadImage(url) {
    return new Promise(resolve => {
      if (!url) { resolve(null); return; }
      const img = new Image();
      const timer = setTimeout(() => resolve(null), 8000);
      img.crossOrigin = 'anonymous';
      img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth && img.naturalHeight ? img : null); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = url;
    });
  }
  function box(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); }
  }
  function pill(ctx, x, y, w, h, fill) {
    if (w <= 0) return;
    const r = Math.min(h / 2, w / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function text(ctx, value, x, y, size = 22, color = ink, bold = false) {
    ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    ctx.fillStyle = color; ctx.textBaseline = 'top'; ctx.fillText(String(value ?? ''), x, y);
  }
  function lines(ctx, value, x, y, width, size, leading, limit, color, bold = false) {
    ctx.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    const chars = Array.from(String(value || '').replace(/\s+/g, ' ').trim());
    const result = []; let current = '';
    for (const char of chars) {
      if (current && ctx.measureText(current + char).width > width) {
        const space = current.lastIndexOf(' ');
        if (space > current.length / 2) {
          result.push(current.slice(0, space)); current = current.slice(space + 1) + char;
        } else { result.push(current); current = char; }
      } else current += char;
    }
    if (current) result.push(current);
    if (result.length > limit) {
      result.length = limit;
      let last = result[limit - 1].trimEnd();
      while (last && ctx.measureText(last + '…').width > width) last = last.slice(0, -1);
      result[limit - 1] = last + '…';
    }
    ctx.fillStyle = color; ctx.textBaseline = 'top';
    result.forEach((row, i) => ctx.fillText(row, x, y + i * leading));
  }
  function contain(ctx, img, x, y, w, h) {
    if (!img) return;
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * scale, ih = img.naturalHeight * scale;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }
  function tally(items, key) {
    const map = new Map();
    items.forEach(item => {
      const name = String(item[key] || '').trim();
      if (name) map.set(name, (map.get(name) || 0) + 1);
    });
    return [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }
  function jpeg(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(async blob => {
      if (!blob) { reject(new Error('Could not prepare the PDF page.')); return; }
      try { resolve(new Uint8Array(await blob.arrayBuffer())); } catch (error) { reject(error); }
    }, 'image/jpeg', 0.92));
  }
  async function makeReport({items, period, version, generated, logoUrl}, buildPdf) {
    const logo = await loadImage(logoUrl), pages = [];
    function page(subtitle) {
      const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('PDF export is not supported in this browser.');
      box(ctx, 0, 0, W, H, '#ffffff');
      box(ctx, 0, 0, W, 178, '#183128');
      box(ctx, 0, 174, W, 4, '#d4bd32');
      if (logo) contain(ctx, logo, 46, 34, 172, 96);
      text(ctx, 'Traffic Tech Field Work Report', 246, 32, 36, '#ffffff', true);
      text(ctx, period, 246, 83, 23, '#e0ebe3');
      text(ctx, version + '  |  Generated ' + generated, 246, 119, 19, '#d2dfd5');
      text(ctx, subtitle, LEFT, 210, 32, ink, true);
      return {canvas, ctx};
    }
    async function save(p) { pages.push({width: W, height: H, jpeg: await jpeg(p.canvas)}); }
    let p = page('Activity overview'), ctx = p.ctx;
    const completed = items.filter(item => item.status === 'Completed').length;
    const average = items.length ? Math.round(items.reduce((n, item) => n + (Number(item.progress) || 0), 0) / items.length) : 0;
    const cats = tally(items, 'category'), statuses = tally(items, 'status'), locations = tally(items, 'location');
    const cards = [['TOTAL UPDATES', items.length], ['COMPLETED', completed], ['AVG. PROGRESS', average + '%']];
    cards.forEach(([label, value], i) => {
      const x = LEFT + i * 386;
      box(ctx, x, 260, 370, 112, '#f1f5f1', lineColor);
      text(ctx, label, x + 18, 277, 17, muted, true);
      text(ctx, value, x + 18, 302, 39, ink, true);
    });
    const chartY = 395, chartH = 445;
    box(ctx, LEFT, chartY, 650, chartH, '#ffffff', lineColor);
    box(ctx, 720, chartY, 472, chartH, '#ffffff', lineColor);
    text(ctx, 'Activity by category', 68, chartY + 18, 26, ink, true);
    text(ctx, 'Updates', 68, chartY + 53, 18, muted);
    const max = Math.max(1, ...cats.map(entry => entry[1]));
    if (!cats.length) text(ctx, 'No updates in this period.', 68, chartY + 94, 21, muted);
    cats.slice(0, 6).forEach(([name, count], i) => {
      const y = chartY + 86 + i * 56;
      lines(ctx, name, 68, y, 500, 21, 24, 1, ink);
      text(ctx, count, 650, y, 20, muted, true);
      pill(ctx, 68, y + 30, 600, 10, '#e8ede9');
      pill(ctx, 68, y + 30, 600 * count / max, 10, palette[0]);
    });
    if (cats.length > 6) text(ctx, 'Top 6 categories', 68, chartY + 419, 16, muted);
    text(ctx, 'Status breakdown', 740, chartY + 18, 26, ink, true);
    const slices = statuses.length > 6 ? [...statuses.slice(0, 5), ['Other', statuses.slice(5).reduce((n, x) => n + x[1], 0)]] : statuses;
    const cx = 956, cy = chartY + 145, radius = 70, inner = 43;
    let angle = -Math.PI / 2;
    if (!items.length) { ctx.beginPath(); ctx.fillStyle = '#e8ede9'; ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill(); }
    slices.forEach(([, count], i) => {
      const next = angle + count / Math.max(1, items.length) * Math.PI * 2;
      ctx.beginPath(); ctx.fillStyle = palette[i % palette.length]; ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle, next); ctx.closePath(); ctx.fill(); angle = next;
    });
    ctx.beginPath(); ctx.fillStyle = '#ffffff'; ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center'; text(ctx, items.length, cx, cy - 17, 29, ink, true); ctx.textAlign = 'left';
    slices.forEach(([name, count], i) => {
      const y = chartY + 226 + i * 32;
      box(ctx, 750, y + 5, 13, 13, palette[i % palette.length]);
      lines(ctx, name, 773, y, 335, 19, 22, 1, muted);
      text(ctx, count, 1146, y, 19, ink, true);
    });
    let y = 874;
    async function room(height, title) {
      if (y + height <= SAFE_BOTTOM) return;
      await save(p); p = page(title || 'Activity overview continued'); ctx = p.ctx; y = 260;
    }
    async function heading(label) {
      await room(62);
      text(ctx, label, LEFT, y, 27, ink, true); y += 46;
    }
    await heading('Completion by work type');
    if (!cats.length) { text(ctx, 'No work types in this period.', LEFT, y, 21, muted); y += 38; }
    for (const [name, total] of cats) {
      await room(68, 'Completion by work type continued');
      const done = items.filter(item => item.category === name && item.status === 'Completed').length;
      const percent = Math.round(done / total * 100);
      lines(ctx, name, LEFT, y, 820, 22, 24, 1, ink);
      text(ctx, percent + '%  (' + done + '/' + total + ')', 1000, y, 20, muted, true);
      pill(ctx, LEFT, y + 32, 1144, 13, '#e8ede9');
      pill(ctx, LEFT, y + 32, 1144 * percent / 100, 13, palette[0]);
      y += 61;
    }
    await heading('Locations covered');
    if (!locations.length) { text(ctx, 'No locations recorded.', LEFT, y, 21, muted); y += 38; }
    for (const [name, count] of locations) {
      await room(40, 'Locations covered continued');
      lines(ctx, name + '  -  ' + count + (count === 1 ? ' update' : ' updates'), LEFT, y, 1144, 21, 24, 1, muted);
      y += 34;
    }
    await save(p);

    const photos = items.slice().sort((a, b) => String(b.createdAt || b.date).localeCompare(String(a.createdAt || a.date)))
      .map(item => ({item, media: (item.media || []).find(m => m.type && m.type.startsWith('image/'))}))
      .filter(entry => entry.media).slice(0, 9);
    for (let offset = 0; offset < photos.length; offset += 6) {
      const batch = photos.slice(offset, offset + 6);
      const images = await Promise.all(batch.map(entry => loadImage(entry.media.url)));
      p = page(offset ? 'Field photo highlights continued' : 'Field photo highlights'); ctx = p.ctx;
      batch.forEach(({item}, i) => {
        const x = LEFT + (i % 2) * 584, top = 265 + Math.floor(i / 2) * 427;
        box(ctx, x, top, 560, 407, '#ffffff', lineColor);
        box(ctx, x + 12, top + 12, 536, 216, '#edf1ee');
        if (images[i]) contain(ctx, images[i], x + 12, top + 12, 536, 216);
        else text(ctx, 'Photo unavailable', x + 26, top + 104, 20, muted);
        lines(ctx, (item.project || 'General') + ' - ' + (item.category || 'Field work'),
          x + 16, top + 240, 528, 22, 25, 2, ink, true);
        lines(ctx, [item.date, item.location].filter(Boolean).join(' | '),
          x + 16, top + 292, 528, 18, 22, 1, muted);
        lines(ctx, item.description || item.category || 'Field work update',
          x + 16, top + 320, 528, 20, 24, 3, ink);
      });
      await save(p);
    }
    return buildPdf(pages);
  }
  root.TTGReportLayout = {makeReport};
})(typeof globalThis !== 'undefined' ? globalThis : window);
