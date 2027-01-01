/**
 * Efek gerak tulisan, bentuk, foto, tokoh, dan benda. Satu mesin untuk closing (closing.js) dan video (perender.js).
 *   masuk: sekali saat muncul; terus: berulang selama tampil; keluar: sekali sebelum hilang. Ketiganya bisa dipakai bersamaan.
 * Yang disimpan: { masuk, terus, keluar, kuat (.3..2), laju (.5..2), mulai (detik; kosong = otomatis) }.
 * Tiap efek mengubah z: geser x/y, skala sx/sy, putar r, miring k, terlihat a, kabur, poros (-1 atas, 0 tengah, 1 bawah), buka ([bentuk, 0..1]).
 * b: kotak yang digerakkan { x, y, w, h, L, H }; L dan H ukuran layarnya. Semua efek berulang mulai dari keadaan diam, jadi tidak melompat.
 */
const EFEK = (() => {
  const PI = Math.PI, jp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sin = Math.sin, abs = Math.abs;
  const lunak = p => 1 - (1 - p) ** 3, dua = p => (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), lewat = p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
  const pantul = p => { const n = 7.5625, d = 2.75; return p < 1 / d ? n * p * p : p < 2 / d ? n * (p -= 1.5 / d) * p + .75 : p < 2.5 / d ? n * (p -= 2.25 / d) * p + .9375 : n * (p -= 2.625 / d) * p + .984375; };
  const pegas = p => (p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(14 * p)), cepat = p => jp(p * 2.5), ukur = b => jp(Math.min(b.w, b.h), 90, 420);
  const kiri = b => -(b.x + b.w + 60), kanan = b => b.L - b.x + 60, atas = b => -(b.y + b.h + 60), bawah = b => b.H - b.y + 60;
  /** Acak yang selalu sama untuk bilangan yang sama, supaya video yang dirender ulang tidak berubah. */
  const acak = n => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const halus = x => x * x * (3 - 2 * x);

  // ---------- Masuk: f(z, p, b), p 0 → 1 ----------
  const MASUK = {
    diam: ['Langsung ada', 0, () => {}],
    pudar: ['Pudar', .6, (z, p) => { z.a = p; }],
    muncul: ['Membesar', .6, (z, p) => { z.sx = z.sy = Math.max(.01, lewat(p)); z.a = cepat(p); }],
    mengecil: ['Mengecil', .6, (z, p) => { z.sx = z.sy = 2.4 - 1.4 * lunak(p); z.a = cepat(p); }],
    membal: ['Membal', .95, (z, p) => { z.sx = z.sy = Math.max(.01, pegas(p)); }],
    jeli: ['Jeli', 1, (z, p) => { const g = Math.exp(-4.5 * p) * sin(p * 20) * .45, s = lunak(cepat(p)); z.sx = Math.max(.01, s * (1 + g)); z.sy = Math.max(.01, s * (1 - g)); z.poros = 1; }],
    fokus: ['Fokus', .7, (z, p) => { z.kabur = 34 * (1 - lunak(p)); z.a = cepat(p); z.sx = z.sy = 1.12 - .12 * lunak(p); }],
    naik: ['Naik', .55, (z, p) => { z.y = (1 - lunak(p)) * 130; z.a = cepat(p); }],
    turun: ['Turun', .55, (z, p) => { z.y = (lunak(p) - 1) * 130; z.a = cepat(p); }],
    'dari-kiri': ['Dari kiri', .7, (z, p, b) => { z.x = (1 - lunak(p)) * kiri(b); }],
    'dari-kanan': ['Dari kanan', .7, (z, p, b) => { z.x = (1 - lunak(p)) * kanan(b); }],
    'dari-atas': ['Dari atas', .7, (z, p, b) => { z.y = (1 - lunak(p)) * atas(b); }],
    'dari-bawah': ['Dari bawah', .7, (z, p, b) => { z.y = (1 - lunak(p)) * bawah(b); }],
    jatuh: ['Jatuh', .95, (z, p, b) => { z.y = (1 - pantul(p)) * atas(b); }],
    lompat: ['Melompat', .9, (z, p, b) => { z.x = (1 - p) * kiri(b); z.y = -abs(sin(p * PI * 2)) * ukur(b) * .8 * (1.15 - p); z.r = (p - 1) * .25; }],
    menggelinding: ['Menggelinding', .95, (z, p, b) => { z.x = (1 - lunak(p)) * kiri(b); z.r = (lunak(p) - 1) * PI * 2; }],
    hentak: ['Dihentak', .5, (z, p) => { const q = jp(p / .6); z.sx = z.sy = 3.2 - 2.2 * q ** 3; z.a = cepat(p); if (p > .6) z.r = sin((p - .6) * 55) * .07 * (1 - p) / .4; }],
    ayunan: ['Diayun', 1.1, (z, p) => { z.poros = -1; z.r = -1.3 * Math.exp(-4 * p) * Math.cos(p * 13) * (1 - p); z.a = cepat(p); }],
    putar: ['Berputar', .75, (z, p) => { const e = lunak(p); z.r = (e - 1) * PI * 1.5; z.sx = z.sy = Math.max(.01, e); z.a = cepat(p); }],
    pusaran: ['Pusaran', 1, (z, p, b) => { const e = lunak(p), j = (1 - e) * 420, a = (1 - e) * PI * 3; z.x = Math.cos(a) * j; z.y = sin(a) * j; z.r = a; z.sx = z.sy = Math.max(.01, e); z.a = cepat(p); }],
    'balik-datar': ['Kartu dibalik', .7, (z, p) => { z.sx = Math.max(.01, abs(Math.cos((1 - lunak(p)) * PI * 1.5))); z.a = cepat(p); }],
    'balik-tegak': ['Dibuka tegak', .6, (z, p) => { z.sy = Math.max(.01, lewat(p)); z.a = cepat(p); }],
    miring: ['Meluncur', .7, (z, p, b) => { const s = 1 - lunak(p); z.x = s * kanan(b); z.k = -s * .7 + sin(p * PI) * .16; }],
    'sapu-kanan': ['Sapu kanan', .7, (z, p) => { z.buka = ['kanan', dua(p)]; }],
    'sapu-atas': ['Sapu atas', .7, (z, p) => { z.buka = ['atas', dua(p)]; }],
    'sapu-bawah': ['Sapu bawah', .7, (z, p) => { z.buka = ['bawah', dua(p)]; }],
    tirai: ['Tirai', .7, (z, p) => { z.buka = ['tengah', dua(p)]; }],
    lingkaran: ['Lingkaran', .7, (z, p) => { z.buka = ['bulat', dua(p)]; }],
    kedip: ['Berkedip', .7, (z, p) => { z.a = p > .8 ? 1 : [0, 1, .15, .8, .1, 1, .3, 1][Math.floor(p * 10) % 8]; }],
  };

  // ---------- Terus: f(z, t, b, n), t detik, n kekuatan ----------
  const TERUS = {
    membal: ['Membal', (z, t, b, n) => { const s = abs(sin(t * 4.2)), c = (1 - s) ** 4 * halus(jp(t * 4)); z.y = -s * ukur(b) * .26 * n; z.poros = 1; z.sx = 1 + c * .1 * n; z.sy = 1 - c * .12 * n; }],
    bergetar: ['Bergetar', (z, t, b, n) => { z.x = sin(t * 58) * 7 * n; z.y = sin(t * 47) * 4 * n; z.r = sin(t * 52) * .02 * n; }],
    dering: ['Berdering', (z, t, b, n) => { const u = t % 1.6, e = u < .7 ? sin(u / .7 * PI) : 0; z.r = sin(u * 48) * .13 * n * e; }],
    berdenyut: ['Zoom in-out', (z, t, b, n) => { z.sx = z.sy = 1 + sin(t * 3.4) * .1 * n; }],
    detak: ['Detak jantung', (z, t, b, n) => { const u = t % 1.15, d = a => Math.exp(-(((u - a) / .07) ** 2)); z.sx = z.sy = 1 + (d(.22) * .16 + d(.45) * .1) * n; }],
    'zoom-masuk': ['Zoom in pelan', (z, t, b, n) => { z.sx = z.sy = 1 + .5 * n * (1 - Math.exp(-t * .16)); }],
    'zoom-keluar': ['Zoom out pelan', (z, t, b, n) => { z.sx = z.sy = 1 - Math.min(.6, .4 * n) * (1 - Math.exp(-t * .2)); }],
    melayang: ['Melayang', (z, t, b, n) => { z.y = sin(t * 2.1) * -24 * n; }],
    mengapung: ['Mengapung', (z, t, b, n) => { z.x = sin(t * 1.1) * 20 * n; z.y = sin(t * 1.7) * -18 * n; z.r = sin(t * 1.3) * .045 * n; }],
    mengorbit: ['Mengitari', (z, t, b, n) => { const r = 26 * n * halus(jp(t / .6)); z.x = sin(t * 3) * r; z.y = (1 - Math.cos(t * 3)) * -r; }],
    geser: ['Kiri kanan', (z, t, b, n) => { z.x = sin(t * 2.6) * 36 * n; }],
    ayun: ['Mengayun', (z, t, b, n) => { z.r = sin(t * 3) * .11 * n; }],
    bandul: ['Bandul', (z, t, b, n) => { z.poros = -1; z.r = sin(t * 2.6) * .17 * n; }],
    goyang: ['Bergoyang', (z, t, b, n) => { z.poros = 1; z.k = sin(t * 3.2) * .16 * n; }],
    joget: ['Joget', (z, t, b, n) => { const s = sin(t * 5.5); z.poros = 1; z.r = jp(s * 2.2, -1, 1) * .1 * n; z.y = -abs(s) * 18 * n; }],
    jeli: ['Jeli', (z, t, b, n) => { const s = sin(t * 7) * .08 * n; z.poros = 1; z.sx = 1 + s; z.sy = 1 - s; }],
    berputar: ['Berputar', (z, t, b, n) => { z.r = t * 1.9 * n; }],
    'berputar-balik': ['Putar balik', (z, t, b, n) => { z.r = -t * 1.9 * n; }],
    'putar-sesekali': ['Putar sesekali', (z, t, b, n) => { z.r = (Math.floor(t / 2.2) + dua(jp((t % 2.2 - .9) / .9))) * PI * 2; }],
    koin: ['Koin berputar', (z, t) => { z.sx = Math.max(.03, abs(Math.cos(t * 2.8))); }],
    kelip: ['Berkelip', (z, t, b, n) => { const s = (1 - Math.cos(t * 4)) / 2; z.a = 1 - s * jp(.65 * n, 0, .85); z.sx = z.sy = 1 - s * .14 * n; }],
    kedip: ['Berkedip', (z, t) => { z.a = t % .9 < .6 ? 1 : 0; }],
    gelisah: ['Gelisah', (z, t, b, n) => { const i = Math.floor(t * 9); if (!i) return; z.x = acak(i) * 9 * n; z.y = acak(i + 50) * 9 * n; z.r = acak(i + 99) * .05 * n; }],
    gangguan: ['Gangguan', (z, t, b, n) => { const u = t % 1.7; if (u < 1.25) return; const i = Math.floor(t * 20); z.x = acak(i) * 34 * n; z.k = acak(i + 7) * .3 * n; z.sy = 1 + acak(i + 31) * .07 * n; z.a = acak(i + 3) > .6 ? .45 : 1; }],
  };

  // ---------- Keluar: kebanyakan kebalikan dari masuk ----------
  const mundur = k => [MASUK[k][1] * .8, (z, p, b) => MASUK[k][2](z, 1 - p, b)];
  const KELUAR = {
    diam: ['Tetap ada', 0, () => {}],
    pudar: ['Memudar', ...mundur('pudar')], mengecil: ['Mengecil', .5, (z, p) => { z.sx = z.sy = Math.max(.01, lewat(1 - p)); z.a = cepat(1 - p); }], membesar: ['Membesar', ...mundur('mengecil')], meletus: ['Meletus', .35, (z, p) => { z.sx = z.sy = 1 + (p < .4 ? -.35 * p : lunak((p - .4) / .6) * .9 - .14); z.a = 1 - jp((p - .4) / .6); }], fokus: ['Mengabur', ...mundur('fokus')],
    naik: ['Naik', ...mundur('turun')], turun: ['Turun', ...mundur('naik')], 'ke-kiri': ['Ke kiri', ...mundur('dari-kiri')], 'ke-kanan': ['Ke kanan', ...mundur('dari-kanan')], 'ke-atas': ['Ke atas', ...mundur('dari-atas')], 'ke-bawah': ['Ke bawah', ...mundur('dari-bawah')],
    jatuh: ['Terjatuh', .8, (z, p, b) => { z.y = p * p * bawah(b); z.r = p * .9; }], lompat: ['Melompat', .8, (z, p, b) => { z.x = p * kanan(b); z.y = -abs(sin(p * PI * 2)) * ukur(b) * .8 * (.3 + p); z.r = p * .25; }], menggelinding: ['Menggelinding', .8, (z, p, b) => { z.x = p ** 3 * kanan(b); z.r = p ** 3 * PI * 2; }],
    terbang: ['Terbang', .7, (z, p, b) => { z.x = p * p * kanan(b); z.y = p ** 3 * atas(b) * .7; z.r = p * .4; z.sx = z.sy = 1 - p * .5; }], putar: ['Berputar', ...mundur('putar')], pusaran: ['Pusaran', ...mundur('pusaran')], 'balik-datar': ['Kartu dibalik', ...mundur('balik-datar')], 'balik-tegak': ['Ditutup tegak', .45, (z, p) => { z.sy = Math.max(.01, 1 - dua(p)); z.a = cepat(1 - p); }], miring: ['Meluncur', ...mundur('miring')],
    'sapu-kiri': ['Sapu kiri', ...mundur('sapu-kanan')], 'sapu-bawah': ['Sapu bawah', ...mundur('sapu-atas')], 'sapu-atas': ['Sapu atas', ...mundur('sapu-bawah')], tirai: ['Tirai', ...mundur('tirai')], lingkaran: ['Lingkaran', ...mundur('lingkaran')], kedip: ['Berkedip', ...mundur('kedip')],
  };
  const JENIS = { masuk: MASUK, terus: TERUS, keluar: KELUAR }, ada = (j, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(JENIS[j], k);

  // ---------- Hitungan ----------
  const baru = () => ({ x: 0, y: 0, sx: 1, sy: 1, r: 0, k: 0, a: 1, kabur: 0, poros: 0, buka: null }), cepatnya = a => jp(+a.laju || 1, .5, 2), lama = (a, j) => (j !== 'terus' && ada(j, a[j]) ? JENIS[j][a[j]][1] / cepatnya(a) : 0);
  /**
   * Keadaan di detik t: daftar z dari yang paling luar, atau null kalau tidak terlihat. mulai: saat munculnya; d: saat hilangnya (kosong = tidak pernah keluar).
   * Tanpa a.masuk, cara munculnya diurus pemanggil, jadi sebelum `mulai` tetap digambar.
   */
  function hitung(a, t, b, mulai = 0, d) {
    const u = t - mulai, v = cepatnya(a), q = [], tambah = f => { const z = baru(); f(z); q.push(z); }; if (ada('masuk', a.masuk) && u < 0) return null;
    const lk = lama(a, 'keluar'), pk = lk && d !== undefined ? (t - d + lk) / lk : 0; if (pk >= 1) return null;
    if (pk > 0) tambah(z => KELUAR[a.keluar][2](z, pk, b)); const lm = lama(a, 'masuk'); if (ada('terus', a.terus)) tambah(z => TERUS[a.terus][1](z, Math.max(0, u - lm * .7) * v, b, jp(+a.kuat || 1, .3, 2)));
    if (lm && u < lm) tambah(z => MASUK[a.masuk][2](z, u / lm, b)); return q.some(z => z.a <= 0) ? null : q;
  }
  const lembar = []; let dalam = 0;
  /** Menjalankan gambar() dengan keadaan q dari hitung(). Yang tembus pandang atau kabur digambar dulu di kanvas sendiri, supaya bagian yang bertumpuk tidak kelihatan. */
  function pakai(q, b, gambar) {
    if (!q) return; if (!q.length) return gambar(); const p = g; let a = 1, kabur = 0; p.save();
    q.forEach(z => {
      const cx = b.x + b.w / 2, cy = b.y + b.h * (1 + z.poros) / 2; p.translate(cx + z.x, cy + z.y); if (z.r) p.rotate(z.r); if (z.k) p.transform(1, 0, z.k, 1, 0, 0); p.scale(z.sx, z.sy); p.translate(-cx, -cy); a *= z.a; kabur += z.kabur;
      if (z.buka) { const m = 40 + Math.max(b.w, b.h) * .08, [j, n] = z.buka, x = b.x - m, y = b.y - m, w = b.w + m * 2, h = b.h + m * 2; p.beginPath(); if (j === 'bulat') p.arc(b.x + b.w / 2, b.y + b.h / 2, Math.hypot(w, h) / 2 * n, 0, 7); else if (j === 'kanan') p.rect(x, y, w * n, h); else if (j === 'bawah') p.rect(x, y, w, h * n); else if (j === 'atas') p.rect(x, y + h * (1 - n), w, h * n); else p.rect(x + w * (1 - n) / 2, y, w * n, h); p.clip(); }
    });
    try {
      if (a > .995 && kabur < .3) gambar();
      else {
        const c = lembar[dalam] = lembar[dalam] || document.createElement('canvas'), m = p.getTransform(); c.width = p.canvas.width; c.height = p.canvas.height; g = c.getContext('2d'); g.setTransform(m); dalam++; try { gambar(); } finally { dalam--; g = p; }
        p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha *= jp(a); if (kabur >= .3) p.filter = `blur(${(kabur * p.canvas.width / 1080).toFixed(1)}px)`; p.drawImage(c, 0, 0);
      }
    } finally { p.restore(); }
  }
  /** Hanya isian yang dikenal; null kalau tidak ada yang tersisa. */
  function rapikan(a) {
    if (!a || typeof a !== 'object') return null; const h = {}; Object.keys(JENIS).forEach(j => { if (ada(j, a[j]) && !(j === 'keluar' && a[j] === 'diam')) h[j] = a[j]; });
    const angka = (k, x, y, baku) => { const v = Number(a[k]); if (a[k] !== undefined && a[k] !== null && a[k] !== '' && Number.isFinite(v) && v !== baku) h[k] = jp(v, x, y); }; angka('mulai', 0, 60); if (h.masuk || h.terus || h.keluar) { angka('kuat', .3, 2, 1); angka('laju', .5, 2, 1); } return Object.keys(h).length ? h : null;
  }
  const nama = (j, k) => (ada(j, k) ? JENIS[j][k][0] : ''), daftar = j => Object.entries(JENIS[j]).map(([k, x]) => [k, x[0]]);
  /** Ringkasan satu baris untuk tombol. */
  const ringkas = a => (a ? [a.masuk && nama('masuk', a.masuk), a.terus && nama('terus', a.terus), a.keluar && nama('keluar', a.keluar)].filter(Boolean).join(' · ') : '');
  /** Lama satu contoh: masuk, bergerak sebentar, lalu keluar. */
  const contoh = a => { const lm = lama(a, 'masuk'), lk = lama(a, 'keluar'); return lm + (a.terus ? Math.max(2.4, 2.4 / cepatnya(a)) : .7) + lk; };
  /** Gambar kecil satu efek di panel. isi: kanvas bergambar bendanya; a: kuat dan laju yang sedang dipakai; t kosong = gambar diam. */
  const cuplik = (c, j, k, isi, a = {}, t) => cuplikSemua(c, isi, { [j]: k, kuat: a.kuat, laju: a.laju }, t, j === 'terus');
  /** Gabungan masuk, terus, dan keluar, berulang. terusSaja: geraknya tidak pernah diulang dari awal. */
  function cuplikSemua(c, isi, a, t, terusSaja) {
    const L = 640, H = 540, s = Math.min(300 / isi.width, 270 / isi.height), w = isi.width * s, h = isi.height * s, b = { x: (L - w) / 2, y: (H - h) / 2, w, h, L, H }, d = contoh(a), dulu = g;
    c.width = 240; c.height = 203; g = c.getContext('2d'); g.scale(.375, .375);
    try { pakai(t === undefined ? [] : terusSaja ? hitung(a, t, b) : hitung(a, t % (d + .4), b, 0, lama(a, 'keluar') ? d : undefined), b, () => g.drawImage(isi, b.x, b.y, w, h)); } finally { g = dulu; }
  }
  return { MASUK, TERUS, KELUAR, ada, hitung, pakai, rapikan, lama, nama, daftar, ringkas, contoh, cuplik, cuplikSemua };
})();
if (typeof module !== 'undefined') module.exports = EFEK;
