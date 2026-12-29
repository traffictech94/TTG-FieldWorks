// Photos are marked before upload. Videos stay unchanged.
async function readPhotoGps(file) {
  try {
    const view = new DataView(await file.slice(0, 1024 * 1024).arrayBuffer());
    if (view.getUint16(0) !== 0xffd8) return null;
    let p = 2;
    while (p + 4 < view.byteLength) {
      const marker = view.getUint16(p), length = view.getUint16(p + 2);
      if (marker === 0xffda || marker === 0xffd9 || length < 2) break;
      if (marker === 0xffe1 && view.getUint32(p + 4) === 0x45786966 && view.getUint16(p + 8) === 0) {
        const base = p + 10, little = view.getUint16(base) === 0x4949;
        const u16 = n => view.getUint16(n, little), u32 = n => view.getUint32(n, little);
        const find = (offset, tag) => {
          const start = base + offset, count = u16(start);
          for (let i = 0; i < count; i++) {
            const entry = start + 2 + i * 12;
            if (u16(entry) === tag) return entry;
          }
          return null;
        };
        const gps = find(u32(base + 4), 0x8825);
        if (!gps) return null;
        const gpsOffset = u32(gps + 8);
        const ref = tag => { const e = find(gpsOffset, tag); return e ? String.fromCharCode(view.getUint8(e + 8)) : ''; };
        const degrees = tag => {
          const e = find(gpsOffset, tag);
          if (!e || u16(e + 2) !== 5 || u32(e + 4) < 3) return null;
          const start = base + u32(e + 8);
          const r = i => { const n = start + i * 8; return u32(n + 4) ? u32(n) / u32(n + 4) : NaN; };
          return r(0) + r(1) / 60 + r(2) / 3600;
        };
        const lat = degrees(2), lon = degrees(4), ns = ref(1), ew = ref(3);
        if (lat === null || lon === null || !['N','S'].includes(ns) || !['E','W'].includes(ew)) return null;
        return validPhotoGps(ns === 'S' ? -lat : lat, ew === 'W' ? -lon : lon);
      }
      p += length + 2;
    }
  } catch { /* Some cameras omit or strip EXIF metadata. */ }
  return null;
}
function validPhotoGps(latitude, longitude) {
  if (String(latitude ?? '').trim() === '' || String(longitude ?? '').trim() === '') return null;
  const lat = Number(latitude), lon = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    ? {latitude: lat.toFixed(6), longitude: lon.toFixed(6)} : null;
}
async function resolvePhotoGps(file, latitude, longitude) {
  const exif = await readPhotoGps(file);
  if (exif) return exif;
  if (window.isSecureContext && navigator.geolocation) {
    const position = await new Promise(resolve => {
      const timer = setTimeout(() => resolve(null), 10000);
      const finish = value => { clearTimeout(timer); resolve(value); };
      navigator.geolocation.getCurrentPosition(finish, () => finish(null),
        {enableHighAccuracy: true, timeout: 8000, maximumAge: 60000});
    });
    if (position) {
      const gps = validPhotoGps(position.coords.latitude, position.coords.longitude);
      if (gps) return gps;
    }
  }
  return validPhotoGps(latitude, longitude);
}
async function watermarkCameraFile(file, locationName, latitude, longitude, onGps, options = {}) {
  if (!file.type.startsWith('image/')) return file;
  const loadImage = source => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not read the photo or Traffic Tech logo.'));
    image.src = source;
  });
  const photoUrl = URL.createObjectURL(file);
  try {
    const [photo, logo] = await Promise.all([loadImage(photoUrl), loadImage('assets/brand.png')]);
    const scale = Math.min(1, 4096 / Math.max(photo.naturalWidth, photo.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Photo watermarking is not supported on this device.');
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const w = canvas.width, h = canvas.height, unit = Math.max(1, Math.min(w, h) / 700);
    const pad = Math.round(14 * unit), font = Math.round(19 * unit);
    const gps = options.capture === false ? null : await resolvePhotoGps(file, latitude, longitude);
    if (onGps) onGps(gps);
    ctx.font = '600 ' + font + 'px sans-serif';
    const maxText = Math.max(1, w * 0.68 - 2 * pad);
    const wrap = text => {
      const lines = []; let line = '';
      for (const word of text.split(/\s+/)) {
        const next = line ? line + ' ' + word : word;
        if (line && ctx.measureText(next).width > maxText) { lines.push(line); line = word; }
        else line = next;
      }
      if (line) lines.push(line);
      return lines.slice(0, 3);
    };
    const captureStamp = options.capture === false ? '' : new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh', day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date()) + ' AST';
    const lines = [captureStamp, ...wrap(String(locationName || '').trim()),
      gps ? 'GPS: ' + gps.latitude + ', ' + gps.longitude : ''].filter(Boolean);
    const lineHeight = Math.round(font * 1.3);
    const textWidth = lines.length ? Math.min(w * 0.72, Math.max(...lines.map(line => ctx.measureText(line).width)) + 2 * pad) : 0;
    const boxHeight = lines.length * lineHeight + 2 * pad;
    if (lines.length) {
      ctx.fillStyle = 'rgba(15, 23, 20, 0.55)';
      ctx.fillRect(0, h - boxHeight, textWidth, boxHeight);
      ctx.fillStyle = '#fff'; ctx.textBaseline = 'top';
      lines.forEach((line, i) => ctx.fillText(line, pad, h - boxHeight + pad + i * lineHeight, maxText));
    }
    const logoW = Math.min(w * 0.20, 150 * unit);
    const logoH = logoW * logo.naturalHeight / logo.naturalWidth;
    const x = w - logoW - pad, y = pad;
    ctx.globalAlpha = 0.23;
    ctx.drawImage(logo, x, y, logoW, logoH);
    ctx.globalAlpha = 1;
    const png = options.capture === false && file.type === 'image/png';
    const blob = await new Promise(resolve => canvas.toBlob(resolve, png ? 'image/png' : 'image/jpeg', 0.93));
    if (!blob) throw new Error('Could not save the watermarked photo.');
    return new File([blob], file.name.replace(/\.[^.]*$/, '') + (png ? '-field.png' : '-field.jpg'),
      {type: png ? 'image/png' : 'image/jpeg', lastModified: file.lastModified || Date.now()});
  } finally { URL.revokeObjectURL(photoUrl); }
}
