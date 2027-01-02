// GAYA DATAR, bawaannya (lihat ../gaya.js). Stok gambar konten, semuanya digambar kode (gratis). Dimuat setelah panggung ../video.html, jadi g, L, TG, kotak, bulat, garis, bentuk, F tersedia.
// Tiap objek: STOK.objek[id](sudut, { rasa, mulut 0..1, lirik, t, tangan, langkah }). Titik nol: pinggang untuk orang (telapaknya di y 440), dasar benda untuk yang lain. Serong dan samping menghadap kanan; hadap kiri dicerminkan perender.
const STOK = (() => {
  // ---------- Alat yang sama namanya dengan gaya rinci, tetapi warnanya rata: gradasi jadi satu warna, kilau hilang, bayangan jadi satu lonjong ----------
  const nada = (c, f) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(k => { const v = (n >> k) & 255; return Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)).toString(16).padStart(2, '0'); }).join(''); };
  const tengah = c => c[(c.length - 1) >> 1], rona = (a, b, c, d, ...w) => tengah(w), tegak = (y, h, ...w) => tengah(w), pijar = (x, y, r, ...w) => tengah(w), J = new Map(), jalur = d => { let p = J.get(d); if (!p) J.set(d, p = new Path2D(d)); return p; };
  const isi = (c, f) => { g.fillStyle = c; if (typeof f === 'string') return g.fill(jalur(f)); g.beginPath(); f(); g.closePath(); g.fill(); }, gores = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(jalur(d)); };
  const pudar = (a, f) => { g.save(); g.globalAlpha *= a; f(); g.restore(); }, di = (x, y, f, s = 1, sy = s) => { g.save(); g.translate(x, y); g.scale(s, sy); f(); g.restore(); }, noda = (x, y, a, b, warna, k) => bulat(x, y, a * .86, b * .7, `rgba(${warna},${k * .45})`), kilap = () => {};
  const alat = { nada, rona, tegak, datar: tegak, pijar, isi, gores, pudar, di, noda, kilap, kepalan: (x, y, S, a = 31, b = 28) => bulat(x, y, a, b, S) };
  /** Perabot kecil untuk gerak.js. */
  const properti = {
    kayu: (x, y, w, h, r, c = '#b9793f') => kotak(x, y, w, h, r, c),
    kursi: (s, y) => { const c = '#b9793f', t = '#8a5527'; if (s === 'samping') { kotak(-138, y - 250, 26, 262, 10, t); kotak(-138, y - 250, 30, 130, 12, c); [-122, 74].forEach(x => kotak(x, y, 24, -y, 6, t)); kotak(-140, y - 6, 262, 30, 12, c); } else { const x = s === 'serong' ? -26 : 0; kotak(x - 196, y - 240, 392, 210, 34, c); kotak(x - 170, y - 214, 340, 158, 22, t); [-168, 144].forEach(q => kotak(x + q, y - 40, 24, 40 - y, 6, t)); kotak(x - 184, y - 6, 368, 30, 12, c); } },
    hp: (x, y, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); kotak(-34, -64, 68, 122, 14, '#1f262d'); kotak(-27, -54, 54, 100, 8, '#8fe0dc'); g.restore(); },
    kardus: (x, y, w, h) => { kotak(x - w / 2, y - h, w, h, 10, '#d39a5b'); kotak(x - w / 2, y - h, w, h * .16, 6, '#b67d41'); kotak(x - w * .09, y - h, w * .18, h * .42, 4, '#efd0a2'); },
  };
  /** Gaya Tahi Lalat memakai badan yang sama, dengan wajah komik, lengan sewarna baju, dan garis tepi dari pena.js. */
  const KOMIK = typeof MUKA_KOMIK === 'undefined' ? null : MUKA_KOMIK, satu = f => (KOMIK ? PENA.gabung(f) : f());
  const tanda = (rasa, t, s) => { const f = () => EKSPRESI.tanda(rasa, t, s, { ...alat, tetes: KOMIK ? KOMIK.tetes : tetes }); if (KOMIK) KOMIK.tanda(f); else f(); };
  // Tokoh yang selama ini hanya ada di gambar promosi
  Object.assign(SIAPA, { nina: { kulit: '#e6ad84', rambut: '#3a211a', gaya: 'kuncir', baju: '#f5a524', kerah: '#fff1dc' }, sri: { kulit: '#d9a37b', rambut: '#8d8a90', gaya: 'bob', baju: '#7b4a8f', kerah: '#efe2f5' }, teman: { kulit: '#b97b52', rambut: '#17130f', gaya: 'jambul', baju: '#35804f', kerah: '#d8efdf' } });
  const TINTA = '#2a1a16', MULUT = '#6d1f25';
  const { RAUT, MATA, SIKAP, TANGAN } = EKSPRESI;
  const tetes = (x, y, r) => bentuk('#8fd0ee', () => { g.moveTo(x, y - r * 2); g.quadraticCurveTo(x + r * 1.5, y + r * .2, x, y + r); g.quadraticCurveTo(x - r * 1.5, y + r * .2, x, y - r * 2); });
  /** Wajah datar untuk orang dan benda hidup. sisi: 'depan' (dua mata) atau 'samping' (satu mata, menghadap kanan). kulit hanya untuk orang. Perasaannya dari ekspresi.js. */
  const muka = o => (KOMIK ? KOMIK.muka(o) : mukaDatar(o));
  function mukaDatar({ rasa = 'biasa', mulut = 0, lirik = 0, t = 0, sisi = 'depan', benih = 0, alis = TINTA, hidung, kumis, senyumLebar = 1, kulit, warnaMulut = MULUT, garisMata = TINTA }) {
    const ru = RAUT[rasa] || RAUT.biasa, al = ru.alis, mt = ru.mata, ada = new Set((ru.tambahan || '').split(' ')), m = jepit(mulut), smp = sisi === 'samping', arah = smp ? [1] : [-1, 1], kedip = !['besar', 'gentar', 'selidik'].includes(mt) && (t + benih) % 3.1 < .12, garisKulit = hidung || (kulit ? gelap(kulit, .7) : TINTA);
    // Warna wajah
    const pipi = (c, a, b, y = 28) => arah.forEach(s => bulat(smp ? 60 : s * 74, y, a, b, c));
    if (ada.has('merah')) pipi('rgba(235,70,80,.5)', 28, 18); else if (ada.has('pipi')) pipi('rgba(240,90,90,.32)', 20, 12); if (ada.has('panas')) pipi('rgba(216,38,30,.34)', 31, 20); if (ada.has('gembung')) pipi('rgba(240,90,90,.5)', 30, 26, 40);
    if (ada.has('mual')) pipi('rgba(92,160,70,.36)', 30, 21, 32); if (ada.has('pucat')) arah.forEach(s => [0, 12, 24].forEach((q, i) => garis([[(smp ? 44 : s * 64) + s * q, 22], [(smp ? 44 : s * 64) + s * q, 40 + i % 2 * 9]], 4, 'rgba(70,98,170,.6)')));
    if (ada.has('kantung')) arah.forEach(s => { const x = smp ? 66 : s * 48; garis([[x - 17, 24], [x, 33], [x + 17, 24]], 5, garisKulit); }); if (ada.has('kerut') && !smp) [-7, 7].forEach(x => garis([[x, -42], [x * .8, -28]], 5, garisKulit));
    arah.forEach(s => {
      const x = smp ? 66 : s * 48, l = smp ? .75 : 1; // mata samping lebih ramping
      if (mt === 'senyum' || (mt === 'kedip' && s < 0 && !smp)) garis([[x - 23 * l, 3], [x, -24], [x + 23 * l, 3]], 9, garisMata);
      else if (mt === 'rapat') garis([[x - 23 * l, -11], [x, 14], [x + 23 * l, -11]], 9, garisMata);
      else if (mt === 'hati') bentuk('#f0334f', () => { const k = l * (1 + Math.sin(t * 7) * .07), q = (a, b) => [x + a * k, -8 + b * k]; g.moveTo(...q(0, 31)); g.bezierCurveTo(...q(-48, -2), ...q(-33, -35), ...q(-14, -31)); g.quadraticCurveTo(...q(-3, -28), ...q(0, -15)); g.quadraticCurveTo(...q(3, -28), ...q(14, -31)); g.bezierCurveTo(...q(33, -35), ...q(48, -2), ...q(0, 31)); });
      else if (mt === 'koin') { bulat(x, -7, 30 * l, 30, '#c98a12'); bulat(x, -7, 25 * l, 25, '#f8c93c'); g.save(); g.translate(x, -7); g.scale(l * (g.getTransform().a < 0 ? -1 : 1), 1); tulis('Rp', 0, 9, F(800, 27), '#8a5a0a', 'center'); g.restore(); }
      else if (mt === 'titik') { bulat(x, -6, 27 * l, 31, '#fff'); bulat(x + lirik * 6, -6, 5 * l, 6, TINTA); }
      else if (mt === 'pusar') { bulat(x, -6, 27 * l, 28, '#fff'); g.save(); g.translate(x, -6); g.scale(l, 1); g.rotate(t * 5 * s); g.strokeStyle = TINTA; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .38, r = i * .54; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); g.restore(); }
      else if (kedip || mt === 'tutup') garis([[x - 20 * l, -5], [x, mt === 'tutup' ? 11 : 3], [x + 20 * l, -5]], 7.5, garisMata);
      else {
        let [rx, ry, ix, iy, gx, gy, kl, kd, kb] = MATA[mt]; if (s < 0 && !smp) { if (mt === 'ganjil') { ry = 21; kl = .3; kd = .34; kb = .14; } if (mt === 'sipit') { kl = .46; kd = .52; kb = .26; } if (mt === 'picing') { kl = .5; kd = .56; kb = .34; } } rx *= l; ix *= l * .88; iy *= .88;
        const atas = -6 - ry, T = k => atas + ry * 2 * k, luar = T(kl), dlm = T(kd), [ya, yb] = smp || s < 0 ? [luar, dlm] : [dlm, luar], tirai = kl + kd > 0, bawah = T(1 - kb), px = x + (smp ? 5 : 0) + lirik * 9 + (mt === 'tajam' ? -s * gx * (smp ? -1 : 1) : gx) + (mt === 'gentar' ? Math.sin(t * 38) * 1.6 : 0), py = -6 + gy;
        g.save(); g.beginPath(); g.moveTo(x - rx - 4, tirai ? ya : atas - 4); g.lineTo(x + rx + 4, tirai ? yb : atas - 4); g.lineTo(x + rx + 4, kb ? bawah : T(1) + 4); g.lineTo(x - rx - 4, kb ? bawah : T(1) + 4); g.closePath(); g.clip();
        bulat(x, -6, rx, ry, '#fff'); g.beginPath(); g.ellipse(x, -6, rx, ry, 0, 0, 7); g.clip(); bulat(px, py, ix, iy, TINTA); const k = iy / 15; bulat(px + 4 * k, py - 6 * k, 4 * k, 4 * k, '#fff'); if (k > 1.3) bulat(px - 7 * k, py + 6 * k, 2.6 * k, 2.6 * k, '#fff'); if (ada.has('genang')) bulat(x, T(1) + 1, rx, 13, '#8fd0ee'); g.restore();
        if (tirai) garis([[x - rx - 3, ya], [x + rx + 3, yb]], mt === 'tajam' ? 9 : 7.5, garisMata);
      }
      const [a, b] = al.length === 4 && s < 0 ? al.slice(2) : al, [x1, x2] = smp ? [40, 92] : [s * 76, s * 25], naik = ['kaget', 'ngakak', 'senang', 'kagum', 'melongo', 'naksir'].includes(rasa) ? 12 : 0; garis([[x1, a], [(x1 + x2) / 2, (a + b) / 2 - naik], [x2, b]], rasa === 'marah' ? 12 : 10, alis);
      if (ada.has('air')) { const y = (t * 60 + s * 9) % 34; garis([[x, 14], [x, 42 + y]], 13, '#8fd0ee'); bulat(x, 50 + y, 9, 11, '#8fd0ee'); }
    });
    if (hidung && !smp) { if (ada.has('hidung')) bulat(1, 20, 16, 13, 'rgba(232,60,60,.45)'); garis([[0, 8], [9, 24], [-3, 28]], 6, hidung); }
    // Mulut: bentuknya ikut perasaan, juga saat sedang bicara
    g.save(); if (smp) { g.translate(84, 0); g.scale(.55, 1); } if (!kulit) { g.translate(0, 54); g.scale(.88, .88); g.translate(0, -54); }
    const buka = ru.buka, diam = ru.lebar || 0, n = m > .08 ? jepit(diam * .4 + m * .78, .1, 1.05) : diam;
    if (n > 0) {
      const w = { tawa: 29 + n * 13, murung: 24 + n * 11, geram: 30 + n * 7, o: 14 + n * 11, gigil: 32, jerit: 26 + n * 11, julur: 29 + n * 12, mual: 30 }[buka], [a, b] = { tawa: [48, 62 + n * 40], murung: [55 - n * 10, 66 + n * 30], geram: [50 - n * 6, 66 + n * 24], o: [57 - n * 18, 63 + n * 32], gigil: [52, 68 + n * 12], jerit: [48 - n * 4, 66 + n * 34], julur: [49, 62 + n * 34], mual: [54, 74] }[buka];
      const jalur = () => { if (buka === 'tawa' || buka === 'julur') { g.moveTo(-w, a - 2); g.quadraticCurveTo(0, a + 6, w, a - 2); g.quadraticCurveTo(w * .84, b, 0, b); g.quadraticCurveTo(-w * .84, b, -w, a - 2); } else if (buka === 'murung' || buka === 'mual') { g.moveTo(-w, b); g.quadraticCurveTo(-w * .8, a, 0, a); g.quadraticCurveTo(w * .8, a, w, b); g.quadraticCurveTo(0, b - 8, -w, b); } else if (buka === 'o') g.ellipse(0, (a + b) / 2, w, (b - a) / 2, 0, 0, 7); else g.roundRect(-w, a, w * 2, b - a, buka === 'jerit' ? [14, 14, 22, 22] : 11); };
      bentuk(MULUT, jalur); g.save(); g.beginPath(); jalur(); g.closePath(); g.clip(); const gigi = (y, h) => { g.fillStyle = '#fff'; g.fillRect(-60, y, 120, h); }, c = (a + b) / 2;
      if (buka === 'geram') { const q = m > .08 ? 2 + n * 11 : 0; gigi(a, c - a - q - 1.5); gigi(c + q + 1.5, b - c); } else if (buka === 'gigil') { gigi(a, b - a); const u = Math.sin(t * 52) * 2; garis([[-w, c + 4 + u], [-w / 2, c - 5 + u], [0, c + 4 + u], [w / 2, c - 5 + u], [w, c + 4 + u]], 4, MULUT); }
      else { if (b - a > 18) bulat(0, b, w * .66, 13, '#e8757c'); if (buka !== 'murung' && buka !== 'mual') gigi(a - 8, buka === 'o' ? 9 + n * 6 : 15 + n * 9); } g.restore();
      if (buka === 'julur' || buka === 'mual') { const h = 30 + Math.sin(t * 7) * 3, y = b - 12; kotak(-17, y, 34, h, [0, 0, 17, 17], '#e8757c'); garis([[0, y + 2], [0, y + h - 12]], 3.5, '#c9515c'); }
    } else garis({ murung: [[-28, 74], [0, 42], [28, 74]], malu: [[-20, 58], [-2, 72], [20, 58]], bingung: [[-26, 66], [-2, 46], [25, 62]], curiga: [[-26, 58], [-4, 61], [24, 70]], angkuh: [[-26, 58], [12, 82], [34, 44]], senyum: [[-30, 48], [0, 80 * senyumLebar], [30, 48]], manyun: [[-15, 66], [0, 50], [15, 66]], lurus: [[-25, 61], [25, 61]], kecil: [[-12, 60], [1, 66], [13, 56]], melas: [[-19, 70], [0, 50], [19, 70]] }[ru.mulut] || [[-20, 56], [0, 64], [20, 56]], 8, warnaMulut);
    g.restore();
    if (kumis) bentuk(kumis, () => { if (smp) { g.moveTo(116, 36); g.quadraticCurveTo(76, 28, 58, 54); g.quadraticCurveTo(90, 50, 116, 48); } else { g.moveTo(0, 32); g.quadraticCurveTo(36, 26, 50, 50); g.quadraticCurveTo(22, 46, 0, 46); g.quadraticCurveTo(-22, 46, -50, 50); g.quadraticCurveTo(-36, 26, 0, 32); } });
    if (ada.has('iler')) { const y = 74 + (t * 12) % 16, x = smp ? 96 : 30; garis([[x, 64], [x, y + 6]], 7, '#8fd0ee'); tetes(x, y + 12, 7); }
    if (ada.has('keringat')) { tetes(smp ? 20 : -94, -46 + (t * 26) % 30, 11); if (!['capek', 'lega'].includes(rasa) && !smp) tetes(96, -30 + (t * 30 + 14) % 34, 10); }
  }
  /** Telapak tangan datar di (x, y), jarinya mengikuti arah lengan bawah r. bentuk: kosong = kepalan, true = terbuka, atau 'jempol', 'telunjuk', 'damai', 'kepal', 'satu' ... 'lima'. dalamnya: arah ibu jari di layar, -1 atau 1. */
  function telapak(x, y, r, S, bentukTangan, dalamnya) {
    const jumlah = { telunjuk: 1, satu: 1, damai: 2, dua: 2, tiga: 3, empat: 4, lima: 5 }[bentukTangan] || (bentukTangan === true ? 5 : 0), tepi = gelap(S, .84);
    if (!jumlah && bentukTangan !== 'jempol') return bulat(x, y, 34, 34, S);
    const a = r - Math.PI / 2, q = dalamnya * (Math.cos(a) >= 0 ? 1 : -1), jari = jumlah === 5 ? [[-20, 20, -28, 46, 15], [-7, 24, -9, 58, 16], [8, 24, 10, 57, 16], [21, 19, 28, 44, 14], [q * 18, 0, q * 42, 20, 16]] : bentukTangan === 'damai' ? [[q * 11, 14, q * 23, 62, 17], [-q * 5, 14, -q * 13, 64, 17]] : [[q * 15, 14, q * 17, 58, 17], [q * 2, 16, q * 2, 64, 17], [-q * 11, 14, -q * 13, 58, 17], [-q * 22, 10, -q * 27, 46, 16]].slice(0, jumlah);
    if (KOMIK) return satu(() => { g.save(); g.translate(x, y); if (bentukTangan === 'jempol') garis([[-dalamnya * 4, -12], [dalamnya * 2, -50]], 22, S); else { g.rotate(a); jari.forEach(([x1, y1, x2, y2, w]) => garis([[x1, y1], [x2, y2]], w + 2, S)); } bulat(0, 0, 32, 30, S); g.restore(); });
    g.save(); g.translate(x, y); if (bentukTangan === 'jempol') { garis([[-dalamnya * 4, -12], [dalamnya * 2, -52]], 24, tepi); garis([[-dalamnya * 4, -12], [dalamnya * 2, -52]], 20, S); bulat(0, 2, 32, 30, tepi); bulat(0, 2, 30, 28, S); g.restore(); return; }
    g.rotate(a); jari.forEach(([x1, y1, x2, y2, w]) => garis([[x1, y1], [x2, y2]], w + 4, tepi)); bulat(0, 0, 32, 31, tepi); jari.forEach(([x1, y1, x2, y2, w]) => garis([[x1, y1], [x2, y2]], w, S)); bulat(0, 0, 30, 29, S); g.restore();
  }
  // Wajah dari depan memakai raut baru ini juga
  window.wajah = (k, o) => muka({ ...o, benih: k.length, alis: SIAPA[k].alis || TINTA, hidung: gelap(SIAPA[k].kulit, .78), kumis: SIAPA[k].kumis, kulit: SIAPA[k].kulit });

  /** Bawahan tiap tokoh: [jenis, warna, warna sepatu, warna sol]. */
  const BAWAH = { dinda: ['celana', '#2f4a7a', '#f4f6f7', '#c9d2d6'], raka: ['celana', '#4a4f5e', '#f4f6f7', '#c9d2d6'], penyiar: ['celana', '#141f3f', '#1b1512', '#3a3230'], reporter: ['celana', '#e0cfae', '#8a5434', '#5b3722'], host: ['celana', '#33203f', '#1b1512', '#3a3230'], ibu: ['rok', '#6b2347', '#f0b7c9', '#c98aa0'], bapak: ['celana', '#5c4a3c', '#3b2a20', '#1f1611'], pembela: ['rok', '#262b38', '#0f1116', '#3a404e'], nina: ['celana', '#0b4f55', '#ffffff', '#c9d2d6'], sri: ['rok', '#4f2f5e', '#c9a27a', '#8f6d4b'], teman: ['celana', '#2b3a52', '#f5a524', '#ffffff'] };
  /** Dari pinggang sampai sepatu. Digambar sebelum badan supaya ujung baju menutupinya. o.langkah -1..1: kaki melangkah. TAPAK = letak lantai. */
  const TAPAK = 440;
  function kaki(k, sudut, o) {
    const [jenis, w, sp, sol] = BAWAH[k] || ['celana', '#2b3a52', '#f4f6f7', '#c9d2d6'], n = o.langkah || 0, smp = sudut === 'samping', srg = sudut === 'serong', tua = gelap(w, .8);
    if (!o.sendi) bulat(smp ? 10 : 0, TAPAK - 2, smp ? 150 : 178, 15, 'rgba(10,16,20,.18)');
    /** Sepatu di pergelangan (0,0). arah 0: ujungnya ke depan, 1: ke kanan. */
    const sepatu = (arah, belakang) => { if (arah) { const p = srg ? 74 : 92; bentuk(sp, () => { g.moveTo(-46, 46); g.lineTo(-44, -8); g.lineTo(38, -8); g.quadraticCurveTo(44, 14, p - 12, 20); g.quadraticCurveTo(p + 6, 28, p + 4, 46); }); kotak(-50, 40, p + 56, 18, 9, sol); } else { kotak(-54, -16, 108, 70, [44, 44, 22, 22], sp); if (belakang) kotak(-9, -10, 18, 34, 7, sol); else if (jenis === 'celana') [10, 24].forEach(y => garis([[-15, y], [15, y]], 5, sol)); kotak(-58, 40, 116, 18, 9, sol); } };
    if (o.sendi) return kakiSendi(jenis, w, sudut, o.sendi, o.bagian, sepatu);
    if (jenis === 'rok') {
      const a = smp ? 92 : srg ? 138 : 154, b = smp ? 126 : srg ? 162 : 180, ay = n * 14; [-1, 1].forEach(s => { g.save(); g.translate(smp ? s * n * 46 - 6 : s * 62 + (srg ? 6 : 0), 382 - Math.max(0, s * n) * 16); sepatu(smp || srg, sudut === 'belakang'); g.restore(); });
      bentuk(w, () => { g.moveTo(-a, 30); g.quadraticCurveTo(-a - 8, 220, -b + ay, 384); g.quadraticCurveTo(ay, 416, b + ay, 384); g.quadraticCurveTo(a + 8, 220, a, 30); }); (smp ? [-20, 46] : [-78, 0, 78]).forEach(x => garis([[x * .8, 130], [x * .9, 250], [x * 1.1 + ay, 384]], 5, tua)); return;
    }
    const satu = (x, s, warna) => {
      g.save(); g.translate(x, 40); if (smp) g.rotate(-s * n * .34); const angkat = smp ? 0 : Math.max(0, s * n) * 34, y = 344 - angkat, a = smp ? 74 : srg ? 70 : 76, b = smp ? 50 : 48;
      g.save(); g.translate(smp ? 0 : s * -4, y); sepatu(smp || srg, sudut === 'belakang'); g.restore(); bentuk(warna, () => { g.moveTo(-a, -14); g.lineTo(-b - (smp ? 0 : s * 4), y + 4); g.lineTo(b - (smp ? 0 : s * 4), y + 4); g.lineTo(a, -14); }); kotak(-b - 3 - (smp ? 0 : s * 4), y - 14, b * 2 + 6, 20, 6, gelap(w, .7)); g.restore();
    };
    if (smp) { satu(-8, -1, tua); satu(0, 1, w); } else if (srg) { satu(62, 1, tua); satu(-66, -1, w); } else { satu(-78, -1, w); satu(78, 1, w); }
    if (!smp) bentuk(srg ? tua : w, () => { g.moveTo(-60, 30); g.lineTo(60, 30); g.lineTo(srg ? 6 : 0, 128); }); if (!smp && !srg) garis([[0, 70], [0, 122]], 5, tua);
  }
  /** Kaki yang lututnya bisa ditekuk (gerak.js). sendi: [kiri atau jauh, kanan atau dekat], tiap kaki { pinggul, lutut, kaki, putar }. bagian: kaki mana saja yang digambar. */
  function kakiSendi(jenis, w, sudut, sendi, bagian, sepatu) {
    const smp = sudut === 'samping', srg = sudut === 'serong', redup = f => (KOMIK ? w : gelap(w, f)), tua = redup(.8), rok = jenis === 'rok', ruas = ([x1, y1], [x2, y2], a, b, c, ujung = 1) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y1 - y2) / d, ny = (x2 - x1) / d; bentuk(c, () => { g.moveTo(x1 + nx * a, y1 + ny * a); g.lineTo(x2 + nx * b, y2 + ny * b); g.lineTo(x2 - nx * b, y2 - ny * b); g.lineTo(x1 - nx * a, y1 - ny * a); }); bulat(x1, y1, a, a, c); if (ujung) bulat(x2, y2, b, b, c); };
    const alas = z => { g.save(); g.translate(...z.kaki); if (z.silang) { g.scale(z.silang, 1); sepatu(1, 0); g.restore(); return; } g.rotate(z.putar || 0); sepatu(smp || srg, sudut === 'belakang'); g.restore(); };
    if (!smp && bagian.length > 1) { const [a, b] = sendi.map(z => z.pinggul), y = Math.max(a[1], b[1]); bentuk(srg ? tua : w, () => { g.moveTo(a[0] - 20, y + 30); g.lineTo(b[0] + 20, y + 30); g.lineTo(b[0] + 10, y + 78); g.quadraticCurveTo((a[0] + b[0]) / 2, y + 96, a[0] - 10, y + 78); }); } // panggul, supaya kedua kaki menyambung
    if (sendi[0].silang) { // bersila: betis menyilang di depan paha
      const s = sudut === 'belakang' ? [] : [0, 1]; if (!s.length) sendi.forEach(alas); satu(() => sendi.forEach(z => ruas([z.pinggul[0] * .6, z.pinggul[1] + 46], z.lutut, 50, 58, w))); s.forEach(i => { const z = sendi[i]; alas(z); satu(() => ruas(z.lutut, z.kaki, 60, 46, i ? w : tua, 0)); }); return;
    }
    if (rok && bagian.length > 1) { // kain di antara dua kaki
      sendi.forEach(alas); const [a, b] = sendi, u = z => [z.lutut[0] + (z.kaki[0] - z.lutut[0]) * .84, z.lutut[1] + (z.kaki[1] - z.lutut[1]) * .84], p = [a.pinggul, a.lutut, u(a), u(b), b.lutut, b.pinggul]; satu(() => { sendi.forEach((z, i) => { ruas(z.pinggul, z.lutut, 76, 70, i ? w : tua); ruas(z.lutut, u(z), 70, 62, i ? w : tua, 0); }); g.lineWidth = 124; g.strokeStyle = w; g.lineJoin = 'round'; bentuk(w, () => p.forEach(q => g.lineTo(...q))); g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); }); garis([[(a.lutut[0] + b.lutut[0]) / 2, (a.lutut[1] + b.lutut[1]) / 2], [(u(a)[0] + u(b)[0]) / 2, (u(a)[1] + u(b)[1]) / 2]], 5, tua); return;
    }
    bagian.forEach(i => { const z = sendi[i], c = (smp && !i) || (srg && i) ? tua : w, lipat = Math.hypot(z.lutut[0] - z.pinggul[0], z.lutut[1] - z.pinggul[1]) < 120; alas(z); const kerah = () => { g.save(); g.translate(...z.kaki); g.rotate(Math.atan2(z.kaki[1] - z.lutut[1], z.kaki[0] - z.lutut[0]) - Math.PI / 2); kotak(-51, -18, 102, 20, 6, gelap(w, .7)); g.restore(); };
      const betis = () => ruas(z.lutut, z.kaki, 60, 46, redup(smp && !i ? .74 : .9), 0), paha = () => (lipat && !smp && !srg ? ruas([z.pinggul[0], z.pinggul[1] + 26], z.lutut, 58, 62, c) : ruas(z.pinggul, z.lutut, 74, 62, c));
      if (KOMIK) { satu(() => { betis(); paha(); }); kerah(); } else if (lipat || sudut !== 'belakang') { betis(); kerah(); paha(); } else { ruas(z.pinggul, z.lutut, 74, 62, c); ruas(z.lutut, z.kaki, 60, 46, c, 0); kerah(); } });
  }
  /** Ujung baju: menutup pinggang celana. */
  const ujungBaju = (c, kiri, kanan) => { if (KOMIK) return; /* badannya digambar sampai ujung */ const j = () => { g.moveTo(kiri, 20); g.lineTo(kiri, 48); g.quadraticCurveTo(kiri + 2, 80, kiri + 34, 80); g.lineTo(kanan - 34, 80); g.quadraticCurveTo(kanan - 2, 80, kanan, 48); g.lineTo(kanan, 20); }; bentuk(c.baju, j); g.save(); g.beginPath(); j(); g.clip(); g.fillStyle = gelap(c.baju, c.hoodie ? .8 : .88); g.fillRect(kiri - 5, c.hoodie ? 52 : 70, kanan - kiri + 10, 40); g.restore(); };
  /** Orang dari empat sudut. Hasil: letak tangan depan, untuk benda yang dipegang. */
  function manusia(k, sudut, asal) {
    const c = SIAPA[k], t = asal.t || 0, sikap = (SIKAP[asal.rasa] || (() => [0, 0, 0]))(t), o = { ...asal, kepala: [0, 1].map(i => ((asal.kepala || [])[i] || 0) + sikap[i]), angguk: (asal.angguk || 0) + sikap[2] }, buka = p => (!o.pegang || (o.bebas && p[1] === ki[1])) && !o.genggam && (p[4] || p[1] < -15), napas = Math.sin(t * 2.4 + k.length) * 4, [ki, ka] = o.tangan || TANGAN[o.rasa] || TANGAN.biasa, mt = jepit(o.mulut || 0), goyang = Math.sin(t * 1.7 + k.length) * .025, R = c.rambut, S = c.kulit, besarKepala = (c.besar || 1) * (KOMIK ? 1.1 : 1), lengannya = f => (KOMIK ? c.baju : gelap(c.baju, f)), bawah = KOMIK ? 76 : 40;
    if (sudut === 'depan' || sudut === 'atas') { if (!o.sendi) kaki(k, 'depan', o); ujungBaju(c, -160, 160); orang(0, 0, 1, k, { potong: 1, ...(KOMIK && { ujung: 76, lengan: c.baju, besar: besarKepala }), angguk: o.angguk, kepala: o.kepala, sebelumLengan: o.sebelumLengan, atasKepala: () => tanda(o.rasa, t, 'depan'), telapak: (x, y, r, p, sisi) => telapak(x, y, r, c.kulit, buka(p), -sisi), t, mulut: mt, rasa: o.rasa, lirik: o.lirik, kiri: ki, kanan: ka }); return [128 + ka[0], -205 + napas + ka[1]]; }
    const lengan = (bx, p, warna, siku = 40, dalamnya = 1) => { const by = -205 + napas, hx = bx + p[0], hy = by + p[1], ex = (bx + hx) / 2 + (p[2] ?? siku), ey = (by + hy) / 2 + (p[3] ?? 42); garis([[bx, by], [ex, ey], [hx, hy]], 66, warna); telapak(hx, hy, Math.atan2(hy - ey, hx - ex), S, buka(p), dalamnya); return [hx, hy]; };
    const badan = (kiri, kanan) => { if (!o.sendi) kaki(k, sudut, o); ujungBaju(c, kiri, kanan); bentuk(c.baju, () => { g.moveTo(kiri, bawah); if (KOMIK) g.lineTo(kiri, 40); g.quadraticCurveTo(kiri - 10, -190, kiri + 26, -232 + napas); g.quadraticCurveTo(kiri + 80, -272 + napas, (kiri + kanan) / 2, -272 + napas); g.quadraticCurveTo(kanan - 80, -272 + napas, kanan - 26, -232 + napas); g.quadraticCurveTo(kanan + 10, -190, kanan, 40); if (KOMIK) g.lineTo(kanan, bawah); }); };
    const leher = x => { if (c.gaya !== 'hijab') garis([[x, -300 + napas], [x, -254 + napas]], 72, gelap(S, .86)); }, kepala = (x, f) => { g.save(); g.translate(x + (o.kepala || [0])[0], -385 + napas - mt * 5 + (o.kepala || [0, 0])[1]); g.rotate(goyang + (o.angguk || 0)); if (besarKepala !== 1) { g.translate(0, 128 * (1 - besarKepala)); g.scale(besarKepala, besarKepala); } hias('dasar', t); f(); hias('kepala', t); tanda(o.rasa, t, sudut); g.restore(); };
    /** Tambahan tokoh di tokoh.js: rambut, topi, celemek, dan sejenisnya. */
    const hias = (bagian, n) => c.hias && c.hias[bagian] && c.hias[bagian](sudut, n);
    let pegang;
    if (sudut === 'belakang') {
      // tangan yang terangkat ke wajah atau berada di depan perut tertutup badan, yang lain tampak di sisi badan
      const tertutup = (x, p) => p[1] < -60 || (Math.abs(x + p[0]) < 122 && p[1] < 140), kiri = () => lengan(-128, ki, lengannya(.88), -46), kanan = () => { pegang = lengan(128, ka, lengannya(.88), 46, -1); }, a = tertutup(-128, ki), b = tertutup(128, ka); if (a) kiri(); if (b) kanan();
      badan(-160, 160); leher(0); if (c.hoodie) bentuk(gelap(c.baju, .8), () => { g.moveTo(-104, -262 + napas); g.quadraticCurveTo(0, -300 + napas, 104, -262 + napas); g.quadraticCurveTo(92, -120, 0, -104); g.quadraticCurveTo(-92, -120, -104, -262 + napas); }); else if (c.kerah) garis([[-46, -262 + napas], [0, -246 + napas], [46, -262 + napas]], 18, c.kerah); if (c.jas) garis([[0, -40], [0, 76]], 6, gelap(c.baju, .75)); hias('badan', napas);
      kepala(0, () => { if (c.gaya !== 'hijab') { bulat(-116, 6, 24, 30, gelap(S, .9)); bulat(116, 6, 24, 30, gelap(S, .9)); bentuk(S, () => g.roundRect(-108, -118, 216, 240, 104)); }
        const helm = (bawah, w = 124) => bentuk(R, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w - 14, -162, 0, -164); g.quadraticCurveTo(w + 14, -162, w, 0); g.quadraticCurveTo(w, bawah, w * .55, bawah + 8); g.quadraticCurveTo(0, bawah + 22, -w * .55, bawah + 8); g.quadraticCurveTo(-w, bawah, -w, 0); });
        ({ hijab() { bentuk(gelap(c.hijab, .9), () => { g.moveTo(-128, 0); g.quadraticCurveTo(-160, 170, -128, 210); g.quadraticCurveTo(0, 300, 128, 210); g.quadraticCurveTo(160, 170, 128, 0); }); bulat(0, -14, 140, 152, c.hijab); garis([[-96, 70], [0, 128], [96, 70]], 10, gelap(c.hijab, .8)); }, bob() { helm(104, 142); garis([[-10, -120], [-22, -20], [-12, 92]], 6, gelap(R, 1.7)); }, ikal() { helm(56, 116); satu(() => [[-104, -62, 40], [-84, -108, 48], [-34, -138, 54], [28, -142, 54], [80, -112, 48], [106, -64, 38], [-96, 4, 38], [96, 4, 38], [-56, 52, 40], [0, 64, 42], [56, 52, 40], [0, -30, 90]].forEach(b => bulat(b[0], b[1], b[2], b[2], R))); }, rapi() { helm(58); }, jambul() { helm(48); bentuk(R, () => { g.moveTo(-90, -120); g.quadraticCurveTo(0, -216, 96, -120); }); }, kuncir() { helm(66); const a = Math.sin(t * 3) * 10; bentuk(gelap(R, 1.25), () => { g.moveTo(-34, -46); g.quadraticCurveTo(-60 + a, 90, a, 178); g.quadraticCurveTo(60 + a, 90, 34, -46); }); kotak(-32, -58, 64, 26, 13, c.kerah || c.baju); }, hias() {} })[c.gaya](); });
      if (!a) kiri(); if (!b) kanan(); return pegang;
    }
    if (sudut === 'serong') {
      const jauh = terang => lengan(112, [ka[0] * .8, ka[1], ka[2], ka[3], ka[4]], lengannya(terang), 34, -1), muka2 = ka[0] < -24 && !o.pegang; if (!muka2) jauh(.74); badan(-150, 138); leher(12);
      if (c.gaya !== 'hijab' && c.kerah) garis([[-28, -264 + napas], [22, -220 + napas], [56, -262 + napas]], 16, c.kerah); if (c.jas) { bentuk('#fff', () => { g.moveTo(-26, -268 + napas); g.lineTo(58, -266 + napas); g.lineTo(34, -112); }); bentuk(k === 'penyiar' ? '#d93636' : KUNING, () => { g.moveTo(12, -236 + napas); g.lineTo(36, -236 + napas); g.lineTo(46, -130); g.lineTo(32, -106); g.lineTo(12, -130); }); garis([[-28, -268 + napas], [32, -98]], 14, gelap(c.baju, .7)); garis([[60, -266 + napas], [34, -98]], 14, gelap(c.baju, .7)); } if (c.hoodie) { garis([[-54, -260 + napas], [20, -204 + napas], [70, -258 + napas]], 34, gelap(c.baju, .8)); garis([[0, -220 + napas], [-2, -160]], 6, '#fff'); garis([[42, -220 + napas], [44, -160]], 6, '#fff'); } hias('badan', napas);
      kepala(12, () => {
        const wjh = () => { g.save(); g.translate(30, 0); g.scale(.9, 1); muka({ ...o, benih: k.length, alis: c.alis || TINTA, hidung: gelap(S, .78), kumis: c.kumis, kulit: S }); g.restore(); };
        if (c.gaya === 'hijab') { bentuk(gelap(c.hijab, .86), () => { g.moveTo(-128, 0); g.quadraticCurveTo(-150, 150, -116, 200); g.quadraticCurveTo(10, 262, 124, 196); g.quadraticCurveTo(148, 150, 128, 0); }); bulat(0, -14, 140, 152, c.hijab); bulat(28, 6, 92, 112, S); garis([[-66, 72], [34, 172], [116, 122]], 14, gelap(c.hijab, .76)); return wjh(); }
        if (c.gaya === 'bob') bentuk(R, () => { g.ellipse(-6, -20, 144, 148, 0, Math.PI, 0); g.lineTo(132, 78); g.quadraticCurveTo(112, 112, 84, 96); g.lineTo(-60, 104); g.quadraticCurveTo(-120, 134, -152, 94); }); if (c.gaya === 'kuncir') { const a = Math.sin(t * 3) * 14; bentuk(R, () => { g.moveTo(-90, -100); g.quadraticCurveTo(-240, -110, -214 + a, 96); g.quadraticCurveTo(-176 + a, 60, -104, -10); }); }
        bentuk(S, () => g.roundRect(-106, -118, 222, 246, [104, 106, 116, 104])); if (c.gaya !== 'bob') { bulat(-92, 10, 24, 31, gelap(S, .92)); garis([[-98, 2], [-84, 10], [-94, 22]], 5, gelap(S, .78)); }
        if (c.gaya === 'ikal') { satu(() => [[-104, -62, 42], [-110, -22, 32], [-88, -108, 48], [-36, -138, 54], [28, -142, 54], [80, -112, 46], [106, -70, 32], [-10, -112, 46], [48, -108, 38], [-56, -92, 42]].forEach(b => bulat(b[0], b[1], b[2], b[2], R))); }
        if (c.gaya === 'rapi') bentuk(R, () => { g.moveTo(-104, -6); g.quadraticCurveTo(-146, -154, -4, -162); g.quadraticCurveTo(138, -160, 120, -34); g.quadraticCurveTo(110, -76, 88, -88); g.quadraticCurveTo(10, -64, -40, -96); g.quadraticCurveTo(-72, -70, -76, -8); }); if (c.gaya === 'jambul') bentuk(R, () => { g.moveTo(-104, -10); g.quadraticCurveTo(-138, -120, -78, -138); g.quadraticCurveTo(-20, -222, 120, -186); g.quadraticCurveTo(152, -110, 118, -44); g.quadraticCurveTo(106, -86, 66, -92); g.quadraticCurveTo(-30, -72, -62, -92); g.quadraticCurveTo(-78, -60, -78, -10); });
        if (c.gaya === 'bob' || c.gaya === 'kuncir') bentuk(R, () => { g.moveTo(-118, 20); g.quadraticCurveTo(-148, -156, 0, -160); g.quadraticCurveTo(134, -158, 118, -24); g.quadraticCurveTo(112, -76, 78, -98); g.quadraticCurveTo(-10, -44, -62, -62); g.quadraticCurveTo(-84, -30, -84, c.gaya === 'bob' ? 60 : 6); });
        wjh(); });
      if (muka2) jauh(.8); // tangan jauh yang ada di depan badan tidak tertutup
      if (o.sebelumLengan) o.sebelumLengan(); lengan(-104, [ki[0] + 6, ki[1], ki[2], ki[3], ki[4]], lengannya(.9), -30); return [112 + ka[0] * .8, -205 + napas + ka[1]];
    }
    // samping. o.lengan: [jauh, dekat], letak kedua tangan yang pasti
    if (o.lengan) lengan(-2, o.lengan[0], lengannya(.7), 24); badan(-98, 92); leher(4); if (c.hoodie) garis([[-84, -238 + napas], [-40, -200 + napas], [66, -244 + napas]], 34, gelap(c.baju, .8)); else if (c.gaya !== 'hijab') garis([[-34, -262 + napas], [10, -244 + napas], [48, -254 + napas]], 16, c.jas ? '#fff' : c.kerah || c.baju); hias('badan', napas);
    kepala(6, () => {
      const profil = () => bentuk(S, () => { g.moveTo(-100, -20); g.quadraticCurveTo(-96, -122, 10, -122); g.quadraticCurveTo(100, -120, 108, -30); g.quadraticCurveTo(112, -8, 134, 14); g.quadraticCurveTo(138, 28, 114, 30); g.quadraticCurveTo(112, 40, 116, 50); g.quadraticCurveTo(118, 62, 110, 70); g.quadraticCurveTo(108, 126, 34, 128); g.quadraticCurveTo(-96, 124, -100, -20); }), wjh = () => muka({ ...o, sisi: 'samping', benih: k.length, alis: c.alis || TINTA, kumis: c.kumis, kulit: S });
      if (c.gaya === 'hijab') { bentuk(gelap(c.hijab, .86), () => { g.moveTo(-124, 0); g.quadraticCurveTo(-146, 150, -108, 204); g.quadraticCurveTo(10, 250, 98, 190); g.quadraticCurveTo(110, 150, 90, 70); }); profil(); bentuk(c.hijab, () => { g.moveTo(96, -58); g.quadraticCurveTo(70, -166, -14, -168); g.quadraticCurveTo(-142, -160, -140, 0); g.quadraticCurveTo(-134, 150, 20, 160); g.quadraticCurveTo(80, 158, 74, 124); g.quadraticCurveTo(14, 112, 16, 10); g.quadraticCurveTo(24, -56, 96, -58); }); return wjh(); }
      if (c.gaya === 'kuncir') { const a = Math.sin(t * 3) * 14; bentuk(R, () => { g.moveTo(-84, -80); g.quadraticCurveTo(-230, -100, -204 + a, 110); g.quadraticCurveTo(-160 + a, 70, -92, -6); }); }
      profil(); if (c.gaya !== 'bob') { bulat(-14, 10, 23, 30, gelap(S, .92)); garis([[-20, 0], [-4, 8], [-16, 22]], 5, gelap(S, .78)); }
      if (c.gaya === 'ikal') satu(() => [[84, -104, 34], [48, -132, 46], [-4, -142, 54], [-58, -120, 52], [-96, -76, 48], [-108, -24, 42], [-92, 28, 36], [-50, -60, 50], [-62, 0, 34], [10, -100, 40]].forEach(b => bulat(b[0], b[1], b[2], b[2], R)));
      else if (c.gaya === 'bob') bentuk(R, () => { g.moveTo(104, -60); g.quadraticCurveTo(84, -160, -10, -162); g.quadraticCurveTo(-142, -156, -144, 0); g.lineTo(-140, 92); g.quadraticCurveTo(-90, 128, -18, 100); g.quadraticCurveTo(16, 60, 6, 0); g.quadraticCurveTo(24, -56, 104, -60); });
      else if (c.gaya !== 'hias') bentuk(R, () => { const j = c.gaya === 'jambul'; g.moveTo(j ? 128 : 102, j ? -84 : -56); if (j) g.quadraticCurveTo(150, -190, 40, -196); else g.quadraticCurveTo(84, -158, 0, -162); g.quadraticCurveTo(-134, -160, -124, -10); g.quadraticCurveTo(-118, 60, -78, 74); g.quadraticCurveTo(-44, 40, -40, -8); g.quadraticCurveTo(-24, -34, 6, -30); g.quadraticCurveTo(10, -70, 44, -74); g.quadraticCurveTo(80, -76, j ? 128 : 102, j ? -84 : -56); });
      wjh(); });
    if (o.sebelumLengan) o.sebelumLengan(); return lengan(-6, o.lengan ? o.lengan[1] : ka[1] < -60 ? [ka[0] * .2 + 6, ka[1]] : [Math.max(10, ka[0] + 50), ka[1]], lengannya(.88), 24);
  }

  /** Sweater rajut yang bisa bicara: lengannya jadi tangan. */
  function sweater(sudut, o) {
    const W = '#f3e4c8', G = '#0e7c86', D = '#dcc7a2', t = o.t || 0, [ki, ka] = o.tangan || { curiga: [[24, 178], [-24, 178]], ngakak: [[-30, 60], [30, 60]], takut: [[52, -96], [-52, -96]] }[o.rasa] || TANGAN[o.rasa] || TANGAN.biasa, smp = sudut === 'samping', blk = sudut === 'belakang', w = smp ? 108 : sudut === 'serong' ? 164 : 180, n = Math.sin(t * 2.2) * 4; g.save(); g.translate(0, -250);
    const lengan = (bx, p, depan) => { const s = Math.sign(bx) || 1, hx = bx + s * 14 + p[0] * .9, hy = -120 + p[1] * .95, mx = (bx + hx) / 2 + s * 40, my = (-120 + hy) / 2 + 34, q = [[bx, -120 + n], [mx, my], [hx, hy]]; garis(q, 84, depan ? '#ead8b6' : D); garis([[hx + (mx - hx) * .14, hy + (my - hy) * .14], [hx, hy]], 88, G); return [hx, hy - 250]; };
    let pegang; const kiri = () => lengan(-w + 24, ki, 1), kanan = () => (pegang = lengan(w - 24, ka, sudut !== 'serong')); if (sudut === 'serong') kanan();
    bulat(0, 250, w + 20, 16, 'rgba(10,16,20,.18)'); const tubuh = () => { g.moveTo(-w + 30, -196 + n); g.quadraticCurveTo(0, -226 + n, w - 30, -196 + n); g.quadraticCurveTo(w + 6, -170, w, -90); g.quadraticCurveTo(w + 8, 60, w - 6, 236); g.quadraticCurveTo(0, 252, -w + 6, 236); g.quadraticCurveTo(-w - 8, 60, -w, -90); g.quadraticCurveTo(-w - 6, -170, -w + 30, -196 + n); };
    bentuk(W, tubuh); g.save(); g.beginPath(); tubuh(); g.clip(); [[108, 30], [156, 14]].forEach(([y, h]) => { g.fillStyle = G; g.fillRect(-240, y, 480, h); }); g.fillStyle = D; g.fillRect(-240, 200, 480, 60); for (let x = -w; x < w; x += 22) garis([[x, 206], [x, 246]], 5, '#cbb48b'); g.globalAlpha = .5; for (let y = -150; y < 100; y += 38) for (let x = -w - 10; x < w; x += 38) garis([[x, y], [x + 7, y + 8], [x + 14, y]], 4, '#e4d2ae'); g.globalAlpha = 1; g.restore();
    const kx = sudut === 'serong' ? 16 : smp ? 14 : 0, kw = smp ? 56 : 82; bulat(kx, -204 + n, kw, 30, G); if (!blk) bulat(kx, -208 + n, kw - 22, 17, '#0a4a50'); else { kotak(-24, -186, 48, 34, 5, '#fff'); garis([[-12, -174], [12, -174]], 4, '#9bb'); }
    if (!blk) { g.save(); g.translate(smp ? 6 : sudut === 'serong' ? 34 : 0, -52 + n); if (sudut === 'serong') g.scale(.92, 1); if (smp) g.scale(.9, 1); muka({ ...o, sisi: smp ? 'samping' : 'depan', benih: 1.3, alis: '#6b4a2b' }); g.restore(); }
    if (smp) pegang = lengan(-6, [Math.max(20, ka[0] + 40), ka[1]], 1); else { kiri(); if (sudut !== 'serong') kanan(); } g.restore(); return pegang;
  }
  /** Lemari kayu; serong memperlihatkan satu pintu yang terbuka sedikit. */
  function lemari(sudut) {
    const K = '#a9713f', K2 = '#8c5a30', K3 = '#c08a55'; bulat(0, 4, 210, 16, 'rgba(10,16,20,.22)'); (sudut === 'samping' ? [-66, 66] : [-140, 140]).forEach(x => kotak(x - 18, -34, 36, 34, 6, K2));
    if (sudut === 'samping') { kotak(-90, -740, 180, 712, 12, K2); kotak(-104, -760, 208, 34, 10, K3); return; } kotak(-170, -740, 340, 712, 14, K); kotak(-186, -764, 372, 40, 12, K3); if (sudut === 'belakang') { [-60, 60].forEach(x => garis([[x, -710], [x, -50]], 5, K2)); return; }
    if (sudut === 'serong') { bentuk(K2, () => { g.moveTo(-170, -740); g.lineTo(-222, -716); g.lineTo(-222, -46); g.lineTo(-170, -28); }); bentuk(K3, () => { g.moveTo(-186, -764); g.lineTo(-238, -738); g.lineTo(-222, -716); g.lineTo(-170, -724); }); }
    const daun = x => { kotak(x, -706, 146, 560, 10, K3); kotak(x + 18, -684, 110, 240, 8, K); kotak(x + 18, -420, 110, 250, 8, K); }; daun(-154);
    if (sudut === 'serong') { kotak(8, -706, 146, 560, 8, '#2b1a10'); const c = g.createLinearGradient(8, 0, 154, 0); c.addColorStop(0, 'rgba(255,206,120,.85)'); c.addColorStop(1, 'rgba(255,206,120,.1)'); g.fillStyle = c; g.fillRect(12, -700, 138, 548); [['#f3e4c8', 40], ['#cc3a2e', 74]].forEach(([w, x]) => kotak(x, -640, 40, 300, 12, w)); bentuk(K3, () => { g.moveTo(154, -706); g.lineTo(212, -738); g.lineTo(212, -118); g.lineTo(154, -146); }); bulat(200, -420, 9, 14, KUNING); } else { daun(8); bulat(22, -420, 9, 14, KUNING); } bulat(-22, -420, 9, 14, KUNING);
    kotak(-154, -130, 308, 84, 8, K3); bulat(0, -88, 14, 10, KUNING);
  }
  const hp = (sudut, o) => { g.save(); g.translate(0, -120); if (sudut === 'samping') kotak(-12, -120, 24, 240, 10, '#22303a'); else { const w = sudut === 'serong' ? 48 : 62; if (sudut === 'serong') kotak(-w - 8, -118, 24, 236, 12, '#0f191f'); kotak(-w, -120, w * 2, 240, 22, sudut === 'belakang' ? '#0e7c86' : '#17262a'); if (sudut === 'belakang') { kotak(-w + 14, -106, 50, 74, 18, '#0b4f55'); bulat(-w + 39, -86, 14, 14, '#062a2e'); bulat(-w + 39, -52, 14, 14, '#062a2e'); bulat(-w + 35, -90, 4, 4, '#9ccbce'); } else { kotak(-w + 9, -108, w * 2 - 18, 216, 14, '#fff'); kotak(-w + 18, -92, w * 2 - 36, 92, 10, '#cdebec'); kotak(-w + 18, 14, w * 1.2, 14, 7, '#9ab'); kotak(-w + 18, 40, w * 1.5, 12, 6, '#c4d0d6'); kotak(-w + 18, 78, w * 2 - 36, 20, 10, KUNING); } } g.restore(); };

  // ---------- Latar tambahan ----------
  const LATAR = { polos: (t, l) => blok(0, 0, L, TG, l.warna || (l.waktu === 'malam' ? '#062a2e' : '#0e7c86')) };

  // ---------- Benda lama dari depan ----------
  const lama = (nama, dasar) => (s, o) => { g.save(); g.translate(0, -dasar); benda(nama, 0, 0, 1.25, { ...o, muka: (y, w) => di(0, y + (nama === 'paket' ? -12 : 4), () => muka({ ...o, benih: nama.length, ...(['helm', 'hoodie', 'laci'].includes(nama) ? { alis: '#eef2f5', warnaMulut: '#eef2f5', garisMata: '#eef2f5' } : {}) }), Math.min(.84, w / (nama === 'paket' ? 56 : 46))) }); g.restore(); };
  const TUA = '#062a2e', MERAH = '#cc3a2e';
  const jamDinding = () => { bulat(0, 0, 250, 250, TUA); bulat(0, 0, 218, 218, '#fff'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 184 : 172; garis([[Math.sin(a) * r, -Math.cos(a) * r], [Math.sin(a) * 198, -Math.cos(a) * 198]], i % 3 ? 7 : 13, TUA); } garis([[0, 0], [-95, -55]], 20, TUA); garis([[0, 0], [0, -158]], 13, TUA); bulat(0, 0, 18, 18, MERAH); };
  const sepatu = () => { bulat(0, 66, 330, 20, 'rgba(4,31,34,.3)'); bentuk(MERAH, () => { g.moveTo(-290, 10); g.quadraticCurveTo(-318, -110, -276, -214); g.quadraticCurveTo(-230, -178, -150, -186); g.quadraticCurveTo(-96, -196, -70, -236); g.quadraticCurveTo(10, -140, 130, -104); g.quadraticCurveTo(290, -72, 312, 10); }); bentuk('#a32c22', () => { g.moveTo(-290, 10); g.quadraticCurveTo(-308, -76, -294, -140); g.quadraticCurveTo(-210, -110, -196, 10); }); bentuk('#e8786c', () => { g.moveTo(170, 10); g.quadraticCurveTo(186, -60, 236, -72); g.quadraticCurveTo(302, -44, 312, 10); }); bulat(-96, -84, 44, 44, KUNING); bulat(-96, -84, 22, 22, MERAH); [[-46, -176], [-4, -146], [44, -120], [94, -98]].forEach(([x, y]) => garis([[x - 26, y + 34], [x + 22, y - 10]], 13, '#fff')); blok(-306, 4, 632, 56, 28, '#fff'); blok(-300, 38, 620, 22, 11, KUNING); };
  const toples = () => { kotak(-230, -420, 460, 640, 70, '#eefafa'); g.save(); g.beginPath(); g.roundRect(-206, -330, 412, 526, [10, 10, 50, 50]); g.clip(); [['#0e7c86', 210], [MERAH, 120], [KUNING, 90]].reduce((y, [w, h]) => { blok(-206, y - h, 412, h + 1, w); return y - h; }, 196); g.restore(); kotak(-190, -480, 380, 80, 22, KUNING); };
  /** Benda dari halaman promosi: (gambar, jarak titik nol ke dasar, skala). */
  const P = window.PROMOSI || { B: HALUS.CERITA.B, JAJAN: HALUS.ALAT.JAJAN }, dari = (f, dasar, s = 1) => (sudut, o) => { g.save(); g.scale(s, s); g.translate(0, -dasar); f(o); g.restore(); }, promosi = {
    'kucing': dari(o => P.B.kucing({ ...o, muka: () => di(0, -90, () => muka({ ...o, benih: 2.3, senyumLebar: .9 }), 1.04, .94) }), 240),
    'ayam': dari(() => P.B.ayam(), 166),
    'koin': dari(() => P.B.koin(), 46),
    'telur': dari(() => P.B.telur(), 50),
    'kaleng-biskuit': dari(() => P.B.kaleng(), 128),
    'ikan': dari(() => P.B.ikan(), 58),
    'lele': dari(() => P.B.lele(), 76),
    'cicak': dari(() => P.B.cicak(), 74),
    'mi': dari(() => P.B.mi(), 94),
    'kado': dari(() => P.B.kado(), 118),
    'saklar': dari(() => P.B.saklar(), 120),
    'obeng': dari(() => P.B.obeng(), 190),
    'sabun': dari(() => P.B.sabun(), 48),
    'ember': dari(() => P.B.ember(), 128),
    'troli': dari(() => P.B.troli(), 172),
    'sepeda': dari(() => P.B.sepeda(), 126),
    'lampu': dari(() => P.B.lampu(), 106),
    'buku': dari(() => P.B.buku(), 98),
    'rengginang': dari(() => P.B.rengginang(), 62),
    'benang-jahit': dari(() => P.B.jahit(), 126),
    'tumpukan-uang': dari(() => P.B.uang(), 92),
    'kulkas': dari(() => P.B.kulkas([]), 400),
    'lilin': dari(() => P.JAJAN.lilin(), 106),
    'permen': dari(() => P.JAJAN.permen(), 70),
    'kerupuk': dari(() => P.JAJAN.kerupuk(), 108),
    'kelereng': dari(() => P.JAJAN.kelereng(), 84),
    'kremes': dari(() => P.JAJAN.kremes(), 118),
    'esteh': dari(() => P.JAJAN.esteh(), 114),
    sepatu: dari(sepatu, 86),
    'jam-dinding': dari(jamDinding, 250, .7),
    toples: dari(toples, 220, .7),
    payung: dari(() => payung(0, 0, 1), 336),
    kacamata: dari(() => kacamata(32, 0, 1), 48) };
  const OBJEK = { ...promosi, 'sweater-rajut': sweater, 'lemari-baju': lemari, hp, dompet: (s, o) => { g.save(); g.translate(0, -250); dompet(0, 0, 1, { ...o, muka: () => di(-36, 0, () => muka({ ...o, benih: .7, alis: '#06282c', warnaMulut: '#ffffff' }), 1.12) }); g.restore(); }, 'kue-ulang-tahun': (s, o) => kue(0, 0, 1, o.t || 0), kopi: lama('kopi', 180), hoodie: lama('hoodie', 180), paket: lama('paket', 130), helm: lama('helm', 110), uang: lama('uang', 130), laci: lama('laci', 200), bola: lama('bola', 78) };
  Object.keys(SIAPA).forEach(k => (OBJEK[k] = (s, o) => manusia(k, s, o)));
  /** Jari pemegang benda, digambar di atas bendanya. */
  const jari = K => [0, 1, 2].forEach(i => bulat(-44 + i * 3, -92 + i * 30, 26, 15, K));
  return { ALAT_DATAR: { alat, properti, jari, muka, manusia, kaki, BAWAH, TANGAN, RAUT, TAPAK }, TAPAK, objek: OBJEK, latar: LATAR, TANGAN, RAUT, orang: Object.keys(SIAPA), muka, manusia, kaki, BAWAH };
})();
// Nama yang sama dengan gaya rinci, supaya gerak.js, gerak-orang.js, dan perender.js tidak perlu tahu gaya mana yang dipakai. SAAT.dipegang: bendanya tidak berbayangan di lantai.
/* eslint-disable no-unused-vars */
const MANUSIA = STOK.ALAT_DATAR, BENDA_ALAT = { SAAT: { dipegang: false } };
