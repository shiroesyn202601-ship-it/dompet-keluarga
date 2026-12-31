// Stok gambar untuk video dari JSON, semuanya digambar kode (gratis). Dimuat setelah panggung ../video.html, jadi g, L, TG, kotak, bulat, garis, bentuk, F tersedia.
// Tiap objek: STOK.objek[id](sudut, { rasa, mulut 0..1, lirik, t, tangan, langkah }). Titik nol: pinggang untuk orang (telapaknya di y 440), dasar benda untuk yang lain. Serong dan samping menghadap kanan; hadap kiri dicerminkan perender.
const STOK = (() => {
  // Tokoh yang selama ini hanya ada di gambar promosi
  Object.assign(SIAPA, { nina: { kulit: '#e6ad84', rambut: '#3a211a', gaya: 'kuncir', baju: '#f5a524', kerah: '#fff1dc' }, sri: { kulit: '#d9a37b', rambut: '#8d8a90', gaya: 'bob', baju: '#7b4a8f', kerah: '#efe2f5' }, teman: { kulit: '#b97b52', rambut: '#17130f', gaya: 'jambul', baju: '#35804f', kerah: '#d8efdf' } });
  const TINTA = '#2a1a16', MULUT = '#6d1f25';
  // [alis luar, alis dalam], mata, mulut, tambahan
  const RAUT = { biasa: [[-44, -44], 'biasa', 'datar'], senang: [[-48, -46], 'biasa', 'senyum', 'pipi'], sedih: [[-36, -50], 'sayu', 'turun'], marah: [[-52, -34], 'biasa', 'turun'], kaget: [[-54, -54], 'besar', 'o'], takut: [[-42, -58], 'besar', 'ombak'], malu: [[-38, -50], 'bawah', 'miring', 'merah'], bingung: [[-58, -50, -34, -38], 'biasa', 'miring'],
    curiga: [[-34, -30], 'sipit', 'datar'], capek: [[-34, -44], 'sayu', 'turun', 'keringat'], ngakak: [[-52, -50], 'senyum', 'lebar', 'pipi'], nangis: [[-34, -54], 'tutup', 'ombak', 'air'], panik: [[-56, -62], 'besar', 'ombak', 'keringat'], bangga: [[-56, -52], 'sipit', 'senyum'], tidur: [[-40, -40], 'tutup', 'datar'] };
  /** Wajah untuk orang dan benda hidup. sisi: 'depan' (dua mata) atau 'samping' (satu mata, menghadap kanan). */
  function muka({ rasa = 'biasa', mulut = 0, lirik = 0, t = 0, sisi = 'depan', benih = 0, alis = TINTA, hidung, kumis, senyumLebar = 1 }) {
    const [al, mata, ml, ekstra] = RAUT[rasa] || RAUT.biasa, m = jepit(mulut), kedip = !['senyum', 'tutup', 'besar'].includes(mata) && (t + benih) % 3.1 < .12, smp = sisi === 'samping', arah = smp ? [1] : [-1, 1];
    if (ekstra === 'merah') arah.forEach(s => bulat(smp ? 62 : s * 72, 30, 26, 16, 'rgba(235,80,80,.42)')); if (ekstra === 'pipi') arah.forEach(s => bulat(smp ? 58 : s * 74, 28, 18, 11, 'rgba(240,90,90,.28)'));
    arah.forEach(s => {
      const x = smp ? 66 : s * 48, l = smp ? .75 : 1; // mata samping lebih ramping
      if (mata === 'senyum') garis([[x - 20 * l, 0], [x, -20], [x + 20 * l, 0]], 8, TINTA); else if (kedip || mata === 'tutup') garis([[x - 19 * l, -4], [x, mata === 'tutup' ? 9 : 2], [x + 19 * l, -4]], 7, TINTA);
      else { const b = mata === 'besar', ry = b ? 31 : mata === 'sipit' ? 13 : 25, px = x + (smp ? 5 : 0) + lirik * 9, py = mata === 'bawah' ? 5 : mata === 'sayu' ? 0 : -4; bulat(x, -6, (b ? 27 : 22) * l, ry, '#fff'); g.save(); g.beginPath(); g.ellipse(x, -6, (b ? 27 : 22) * l, ry, 0, 0, 7); g.clip(); bulat(px, py, (b ? 9 : 13) * l, b ? 10 : 15, TINTA); bulat(px + 4, py - 6, 4, 4, '#fff'); g.restore(); if (mata === 'sipit' || mata === 'sayu') garis([[x - 24 * l, mata === 'sayu' ? -14 : -18], [x + 24 * l, mata === 'sayu' ? -20 : -18]], 7, TINTA); }
      const [a, b] = al.length === 4 && s < 0 ? al.slice(2) : al; garis(smp ? [[42, a], [90, b]] : [[s * 74, a], [s * 26, b]], 9, alis);
      if (ekstra === 'air') { const y = (t * 60 + s * 9) % 34; garis([[x, 12], [x, 40 + y]], 11, '#8fd0ee'); bulat(x, 48 + y, 8, 10, '#8fd0ee'); }
    });
    if (hidung && !smp) garis([[0, 8], [9, 24], [-3, 28]], 6, hidung);
    if (kumis) bentuk(kumis, () => { if (smp) { g.moveTo(116, 36); g.quadraticCurveTo(76, 28, 58, 54); g.quadraticCurveTo(90, 50, 116, 48); } else { g.moveTo(0, 32); g.quadraticCurveTo(36, 26, 50, 50); g.quadraticCurveTo(22, 46, 0, 46); g.quadraticCurveTo(-22, 46, -50, 50); g.quadraticCurveTo(-36, 26, 0, 32); } });
    if (ekstra === 'keringat') { const y = (t * 26) % 22; bentuk('#8fd0ee', () => { const x = smp ? 24 : -92; g.moveTo(x, -70 + y); g.quadraticCurveTo(x + 16, -46 + y, x, -40 + y); g.quadraticCurveTo(x - 16, -46 + y, x, -70 + y); }); }
    g.save(); if (smp) { g.translate(84, 0); g.scale(.55, 1); }
    if (m > .08 || ml === 'lebar') { const n = ml === 'lebar' ? Math.max(.7, m) : m, tawa = ml === 'lebar' || ml === 'senyum'; const jalur = () => { if (tawa) { const w = 26 + n * 12; g.moveTo(-w, 50); g.quadraticCurveTo(0, 56, w, 50); g.quadraticCurveTo(w * .8, 62 + n * 34, 0, 64 + n * 34); g.quadraticCurveTo(-w * .8, 62 + n * 34, -w, 50); } else g.ellipse(0, 58, 21 + n * 9, 5 + n * 24, 0, 0, 7); }; bentuk(MULUT, jalur); g.save(); g.beginPath(); jalur(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-40, tawa ? 44 : 53 - n * 24, 80, tawa ? 17 : 9); bulat(0, 64 + n * 28, 18, 12, '#e8757c'); g.restore(); }
    else if (ml === 'o') bulat(0, 60, 14, 17, MULUT); else if (ml === 'ombak') { garis([[-26, 58], [-13, 48], [0, 58]], 8, MULUT); garis([[0, 58], [13, 68], [26, 58]], 8, MULUT); } else garis({ senyum: [[-28, 48], [0, 76 * senyumLebar], [28, 48]], turun: [[-22, 66], [0, 48], [22, 66]], miring: [[-18, 62], [4, 64], [24, 50]] }[ml] || [[-20, 56], [0, 62], [20, 56]], 8, MULUT);
    g.restore();
  }
  // Wajah dari depan memakai raut baru ini juga
  window.wajah = (k, o) => muka({ ...o, benih: k.length, alis: SIAPA[k].alis || TINTA, hidung: gelap(SIAPA[k].kulit, .78), kumis: SIAPA[k].kumis });

  /** Letak tangan [kiri, kanan] dari bahu untuk tiap emosi. */
  const TANGAN = { biasa: [[-14, 190], [14, 190]], senang: [[-10, 180], [70, -20]], sedih: [[20, 200], [-20, 200]], marah: [[10, 175], [-10, 175]], kaget: [[52, -96], [-52, -96]], takut: [[70, -40], [-70, -40]], malu: [[-10, 190], [-58, -70]], bingung: [[-10, 190], [10, -150]], curiga: [[90, 90], [-90, 110]], capek: [[-20, 205], [20, 205]], ngakak: [[80, 110], [-80, 120]], nangis: [[60, -80], [-60, -80]], panik: [[-40, -190], [40, -190]], bangga: [[10, 175], [-10, 175]], tidur: [[-10, 200], [10, 200]] };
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
    const smp = sudut === 'samping', srg = sudut === 'serong', tua = gelap(w, .8), rok = jenis === 'rok', ruas = ([x1, y1], [x2, y2], a, b, c, ujung = 1) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y1 - y2) / d, ny = (x2 - x1) / d; bentuk(c, () => { g.moveTo(x1 + nx * a, y1 + ny * a); g.lineTo(x2 + nx * b, y2 + ny * b); g.lineTo(x2 - nx * b, y2 - ny * b); g.lineTo(x1 - nx * a, y1 - ny * a); }); bulat(x1, y1, a, a, c); if (ujung) bulat(x2, y2, b, b, c); };
    const alas = z => { g.save(); g.translate(...z.kaki); if (z.silang) { g.scale(z.silang, 1); sepatu(1, 0); g.restore(); return; } g.rotate(z.putar || 0); sepatu(smp || srg, sudut === 'belakang'); g.restore(); };
    if (!smp && bagian.length > 1) { const [a, b] = sendi.map(z => z.pinggul), y = Math.max(a[1], b[1]); bentuk(srg ? tua : w, () => { g.moveTo(a[0] - 20, y + 30); g.lineTo(b[0] + 20, y + 30); g.lineTo(b[0] + 10, y + 78); g.quadraticCurveTo((a[0] + b[0]) / 2, y + 96, a[0] - 10, y + 78); }); } // panggul, supaya kedua kaki menyambung
    if (sendi[0].silang) { // bersila: betis menyilang di depan paha
      const s = sudut === 'belakang' ? [] : [0, 1]; if (!s.length) sendi.forEach(alas); sendi.forEach(z => ruas([z.pinggul[0] * .6, z.pinggul[1] + 46], z.lutut, 50, 58, w)); s.forEach(i => { const z = sendi[i]; alas(z); ruas(z.lutut, z.kaki, 60, 46, i ? w : tua, 0); }); return;
    }
    if (rok && bagian.length > 1) { // kain di antara dua kaki
      sendi.forEach(alas); const [a, b] = sendi, u = z => [z.lutut[0] + (z.kaki[0] - z.lutut[0]) * .84, z.lutut[1] + (z.kaki[1] - z.lutut[1]) * .84], p = [a.pinggul, a.lutut, u(a), u(b), b.lutut, b.pinggul]; sendi.forEach((z, i) => { ruas(z.pinggul, z.lutut, 76, 70, i ? w : tua); ruas(z.lutut, u(z), 70, 62, i ? w : tua, 0); }); g.lineWidth = 124; g.strokeStyle = w; g.lineJoin = 'round'; bentuk(w, () => p.forEach(q => g.lineTo(...q))); g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); garis([[(a.lutut[0] + b.lutut[0]) / 2, (a.lutut[1] + b.lutut[1]) / 2], [(u(a)[0] + u(b)[0]) / 2, (u(a)[1] + u(b)[1]) / 2]], 5, tua); return;
    }
    bagian.forEach(i => { const z = sendi[i], c = (smp && !i) || (srg && i) ? tua : w, lipat = Math.hypot(z.lutut[0] - z.pinggul[0], z.lutut[1] - z.pinggul[1]) < 120; alas(z); const kerah = () => { g.save(); g.translate(...z.kaki); g.rotate(Math.atan2(z.kaki[1] - z.lutut[1], z.kaki[0] - z.lutut[0]) - Math.PI / 2); kotak(-51, -18, 102, 20, 6, gelap(w, .7)); g.restore(); };
      if (lipat || sudut !== 'belakang') { ruas(z.lutut, z.kaki, 60, 46, gelap(w, smp && !i ? .74 : .9), 0); kerah(); if (lipat && !smp && !srg) ruas([z.pinggul[0], z.pinggul[1] + 26], z.lutut, 58, 62, c); else ruas(z.pinggul, z.lutut, 74, 62, c); } else { ruas(z.pinggul, z.lutut, 74, 62, c); ruas(z.lutut, z.kaki, 60, 46, c, 0); kerah(); } });
  }
  /** Ujung baju: menutup pinggang celana. */
  const ujungBaju = (c, kiri, kanan) => { const j = () => { g.moveTo(kiri, 20); g.lineTo(kiri, 48); g.quadraticCurveTo(kiri + 2, 80, kiri + 34, 80); g.lineTo(kanan - 34, 80); g.quadraticCurveTo(kanan - 2, 80, kanan, 48); g.lineTo(kanan, 20); }; bentuk(c.baju, j); g.save(); g.beginPath(); j(); g.clip(); g.fillStyle = gelap(c.baju, c.hoodie ? .8 : .88); g.fillRect(kiri - 5, c.hoodie ? 52 : 70, kanan - kiri + 10, 40); g.restore(); };
  /** Orang dari empat sudut. Hasil: letak tangan depan, untuk benda yang dipegang. */
  function manusia(k, sudut, o) {
    const c = SIAPA[k], t = o.t || 0, napas = Math.sin(t * 2.4 + k.length) * 4, [ki, ka] = o.tangan || TANGAN[o.rasa] || TANGAN.biasa, mt = jepit(o.mulut || 0), goyang = Math.sin(t * 1.7 + k.length) * .025, R = c.rambut, S = c.kulit;
    if (sudut === 'depan' || sudut === 'atas') { if (!o.sendi) kaki(k, 'depan', o); ujungBaju(c, -160, 160); orang(0, 0, 1, k, { potong: 1, angguk: o.angguk, kepala: o.kepala, sebelumLengan: o.sebelumLengan, t, mulut: mt, rasa: o.rasa, lirik: o.lirik, kiri: ki, kanan: ka }); return [128 + ka[0], -205 + napas + ka[1]]; }
    const lengan = (bx, p, warna, siku = 40) => { const by = -205 + napas, hx = bx + p[0], hy = by + p[1]; garis([[bx, by], [(bx + hx) / 2 + (p[2] ?? siku), (by + hy) / 2 + (p[3] ?? 42)], [hx, hy]], 66, warna); bulat(hx, hy, 34, 34, S); return [hx, hy]; };
    const badan = (kiri, kanan) => { if (!o.sendi) kaki(k, sudut, o); ujungBaju(c, kiri, kanan); bentuk(c.baju, () => { g.moveTo(kiri, 40); g.quadraticCurveTo(kiri - 10, -190, kiri + 26, -232 + napas); g.quadraticCurveTo(kiri + 80, -272 + napas, (kiri + kanan) / 2, -272 + napas); g.quadraticCurveTo(kanan - 80, -272 + napas, kanan - 26, -232 + napas); g.quadraticCurveTo(kanan + 10, -190, kanan, 40); }); };
    const leher = x => { if (c.gaya !== 'hijab') garis([[x, -300 + napas], [x, -254 + napas]], 72, gelap(S, .86)); }, kepala = (x, f) => { g.save(); g.translate(x + (o.kepala || [0])[0], -385 + napas - mt * 5 + (o.kepala || [0, 0])[1]); g.rotate(goyang + (o.angguk || 0)); if (c.besar) { g.translate(0, 128 * (1 - c.besar)); g.scale(c.besar, c.besar); } hias('dasar', t); f(); hias('kepala', t); g.restore(); };
    /** Tambahan tokoh di tokoh.js: rambut, topi, celemek, dan sejenisnya. */
    const hias = (bagian, n) => c.hias && c.hias[bagian] && c.hias[bagian](sudut, n);
    let pegang;
    if (sudut === 'belakang') {
      const tangan = () => { lengan(-128, ki, gelap(c.baju, .88), -46); pegang = lengan(128, ka, gelap(c.baju, .88), 46); }, naik = Math.min(ki[1], ka[1]) < -60; if (naik) tangan(); // tangan ke wajah tertutup kepala
      badan(-160, 160); leher(0); if (c.hoodie) bentuk(gelap(c.baju, .8), () => { g.moveTo(-104, -262 + napas); g.quadraticCurveTo(0, -300 + napas, 104, -262 + napas); g.quadraticCurveTo(92, -120, 0, -104); g.quadraticCurveTo(-92, -120, -104, -262 + napas); }); else if (c.kerah) garis([[-46, -262 + napas], [0, -246 + napas], [46, -262 + napas]], 18, c.kerah); if (c.jas) garis([[0, -40], [0, 76]], 6, gelap(c.baju, .75)); hias('badan', napas);
      kepala(0, () => { if (c.gaya !== 'hijab') { bulat(-116, 6, 24, 30, gelap(S, .9)); bulat(116, 6, 24, 30, gelap(S, .9)); bentuk(S, () => g.roundRect(-108, -118, 216, 240, 104)); }
        const helm = (bawah, w = 124) => bentuk(R, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w - 14, -162, 0, -164); g.quadraticCurveTo(w + 14, -162, w, 0); g.quadraticCurveTo(w, bawah, w * .55, bawah + 8); g.quadraticCurveTo(0, bawah + 22, -w * .55, bawah + 8); g.quadraticCurveTo(-w, bawah, -w, 0); });
        ({ hijab() { bentuk(gelap(c.hijab, .9), () => { g.moveTo(-128, 0); g.quadraticCurveTo(-160, 170, -128, 210); g.quadraticCurveTo(0, 300, 128, 210); g.quadraticCurveTo(160, 170, 128, 0); }); bulat(0, -14, 140, 152, c.hijab); garis([[-96, 70], [0, 128], [96, 70]], 10, gelap(c.hijab, .8)); }, bob() { helm(104, 142); garis([[-10, -120], [-22, -20], [-12, 92]], 6, gelap(R, 1.7)); }, ikal() { helm(56, 116); [[-104, -62, 40], [-84, -108, 48], [-34, -138, 54], [28, -142, 54], [80, -112, 48], [106, -64, 38], [-96, 4, 38], [96, 4, 38], [-56, 52, 40], [0, 64, 42], [56, 52, 40], [0, -30, 90]].forEach(b => bulat(b[0], b[1], b[2], b[2], R)); }, rapi() { helm(58); }, jambul() { helm(48); bentuk(R, () => { g.moveTo(-90, -120); g.quadraticCurveTo(0, -216, 96, -120); }); }, kuncir() { helm(66); const a = Math.sin(t * 3) * 10; bentuk(gelap(R, 1.25), () => { g.moveTo(-34, -46); g.quadraticCurveTo(-60 + a, 90, a, 178); g.quadraticCurveTo(60 + a, 90, 34, -46); }); kotak(-32, -58, 64, 26, 13, c.kerah || c.baju); }, hias() {} })[c.gaya](); });
      if (!naik) tangan(); return pegang;
    }
    if (sudut === 'serong') {
      lengan(112, [ka[0] * .8, ka[1], ka[2], ka[3]], gelap(c.baju, .74), 34); badan(-150, 138); leher(12);
      if (c.gaya !== 'hijab' && c.kerah) garis([[-28, -264 + napas], [22, -220 + napas], [56, -262 + napas]], 16, c.kerah); if (c.jas) { bentuk('#fff', () => { g.moveTo(-26, -268 + napas); g.lineTo(58, -266 + napas); g.lineTo(34, -112); }); bentuk(k === 'penyiar' ? '#d93636' : KUNING, () => { g.moveTo(12, -236 + napas); g.lineTo(36, -236 + napas); g.lineTo(46, -130); g.lineTo(32, -106); g.lineTo(12, -130); }); garis([[-28, -268 + napas], [32, -98]], 14, gelap(c.baju, .7)); garis([[60, -266 + napas], [34, -98]], 14, gelap(c.baju, .7)); } if (c.hoodie) { garis([[-54, -260 + napas], [20, -204 + napas], [70, -258 + napas]], 34, gelap(c.baju, .8)); garis([[0, -220 + napas], [-2, -160]], 6, '#fff'); garis([[42, -220 + napas], [44, -160]], 6, '#fff'); } hias('badan', napas);
      kepala(12, () => {
        const wjh = () => { g.save(); g.translate(30, 0); g.scale(.9, 1); muka({ ...o, benih: k.length, alis: c.alis || TINTA, hidung: gelap(S, .78), kumis: c.kumis }); g.restore(); };
        if (c.gaya === 'hijab') { bentuk(gelap(c.hijab, .86), () => { g.moveTo(-128, 0); g.quadraticCurveTo(-150, 150, -116, 200); g.quadraticCurveTo(10, 262, 124, 196); g.quadraticCurveTo(148, 150, 128, 0); }); bulat(0, -14, 140, 152, c.hijab); bulat(28, 6, 92, 112, S); garis([[-66, 72], [34, 172], [116, 122]], 14, gelap(c.hijab, .76)); return wjh(); }
        if (c.gaya === 'bob') bentuk(R, () => { g.ellipse(-6, -20, 144, 148, 0, Math.PI, 0); g.lineTo(132, 78); g.quadraticCurveTo(112, 112, 84, 96); g.lineTo(-60, 104); g.quadraticCurveTo(-120, 134, -152, 94); }); if (c.gaya === 'kuncir') { const a = Math.sin(t * 3) * 14; bentuk(R, () => { g.moveTo(-90, -100); g.quadraticCurveTo(-240, -110, -214 + a, 96); g.quadraticCurveTo(-176 + a, 60, -104, -10); }); }
        bentuk(S, () => g.roundRect(-106, -118, 222, 246, [104, 106, 116, 104])); if (c.gaya !== 'bob') { bulat(-92, 10, 24, 31, gelap(S, .92)); garis([[-98, 2], [-84, 10], [-94, 22]], 5, gelap(S, .78)); }
        if (c.gaya === 'ikal') { [[-104, -62, 42], [-110, -22, 32], [-88, -108, 48], [-36, -138, 54], [28, -142, 54], [80, -112, 46], [106, -70, 32], [-10, -112, 46], [48, -108, 38], [-56, -92, 42]].forEach(b => bulat(b[0], b[1], b[2], b[2], R)); }
        if (c.gaya === 'rapi') bentuk(R, () => { g.moveTo(-104, -6); g.quadraticCurveTo(-146, -154, -4, -162); g.quadraticCurveTo(138, -160, 120, -34); g.quadraticCurveTo(110, -76, 88, -88); g.quadraticCurveTo(10, -64, -40, -96); g.quadraticCurveTo(-72, -70, -76, -8); }); if (c.gaya === 'jambul') bentuk(R, () => { g.moveTo(-104, -10); g.quadraticCurveTo(-138, -120, -78, -138); g.quadraticCurveTo(-20, -222, 120, -186); g.quadraticCurveTo(152, -110, 118, -44); g.quadraticCurveTo(106, -86, 66, -92); g.quadraticCurveTo(-30, -72, -62, -92); g.quadraticCurveTo(-78, -60, -78, -10); });
        if (c.gaya === 'bob' || c.gaya === 'kuncir') bentuk(R, () => { g.moveTo(-118, 20); g.quadraticCurveTo(-148, -156, 0, -160); g.quadraticCurveTo(134, -158, 118, -24); g.quadraticCurveTo(112, -76, 78, -98); g.quadraticCurveTo(-10, -44, -62, -62); g.quadraticCurveTo(-84, -30, -84, c.gaya === 'bob' ? 60 : 6); });
        wjh(); });
      if (o.sebelumLengan) o.sebelumLengan(); pegang = lengan(-104, [ki[0] + 6, ki[1], ki[2], ki[3]], gelap(c.baju, .9), -30); return [112 + ka[0] * .8, -205 + napas + ka[1]];
    }
    // samping. o.lengan: [jauh, dekat], letak kedua tangan yang pasti
    if (o.lengan) lengan(-2, o.lengan[0], gelap(c.baju, .7), 24); badan(-98, 92); leher(4); if (c.hoodie) garis([[-84, -238 + napas], [-40, -200 + napas], [66, -244 + napas]], 34, gelap(c.baju, .8)); else if (c.gaya !== 'hijab') garis([[-34, -262 + napas], [10, -244 + napas], [48, -254 + napas]], 16, c.jas ? '#fff' : c.kerah || c.baju); hias('badan', napas);
    kepala(6, () => {
      const profil = () => bentuk(S, () => { g.moveTo(-100, -20); g.quadraticCurveTo(-96, -122, 10, -122); g.quadraticCurveTo(100, -120, 108, -30); g.quadraticCurveTo(112, -8, 134, 14); g.quadraticCurveTo(138, 28, 114, 30); g.quadraticCurveTo(112, 40, 116, 50); g.quadraticCurveTo(118, 62, 110, 70); g.quadraticCurveTo(108, 126, 34, 128); g.quadraticCurveTo(-96, 124, -100, -20); }), wjh = () => muka({ ...o, sisi: 'samping', benih: k.length, alis: c.alis || TINTA, kumis: c.kumis });
      if (c.gaya === 'hijab') { bentuk(gelap(c.hijab, .86), () => { g.moveTo(-124, 0); g.quadraticCurveTo(-146, 150, -108, 204); g.quadraticCurveTo(10, 250, 98, 190); g.quadraticCurveTo(110, 150, 90, 70); }); profil(); bentuk(c.hijab, () => { g.moveTo(96, -58); g.quadraticCurveTo(70, -166, -14, -168); g.quadraticCurveTo(-142, -160, -140, 0); g.quadraticCurveTo(-134, 150, 20, 160); g.quadraticCurveTo(80, 158, 74, 124); g.quadraticCurveTo(14, 112, 16, 10); g.quadraticCurveTo(24, -56, 96, -58); }); return wjh(); }
      if (c.gaya === 'kuncir') { const a = Math.sin(t * 3) * 14; bentuk(R, () => { g.moveTo(-84, -80); g.quadraticCurveTo(-230, -100, -204 + a, 110); g.quadraticCurveTo(-160 + a, 70, -92, -6); }); }
      profil(); if (c.gaya !== 'bob') { bulat(-14, 10, 23, 30, gelap(S, .92)); garis([[-20, 0], [-4, 8], [-16, 22]], 5, gelap(S, .78)); }
      if (c.gaya === 'ikal') [[84, -104, 34], [48, -132, 46], [-4, -142, 54], [-58, -120, 52], [-96, -76, 48], [-108, -24, 42], [-92, 28, 36], [-50, -60, 50], [-62, 0, 34], [10, -100, 40]].forEach(b => bulat(b[0], b[1], b[2], b[2], R));
      else if (c.gaya === 'bob') bentuk(R, () => { g.moveTo(104, -60); g.quadraticCurveTo(84, -160, -10, -162); g.quadraticCurveTo(-142, -156, -144, 0); g.lineTo(-140, 92); g.quadraticCurveTo(-90, 128, -18, 100); g.quadraticCurveTo(16, 60, 6, 0); g.quadraticCurveTo(24, -56, 104, -60); });
      else if (c.gaya !== 'hias') bentuk(R, () => { const j = c.gaya === 'jambul'; g.moveTo(j ? 128 : 102, j ? -84 : -56); if (j) g.quadraticCurveTo(150, -190, 40, -196); else g.quadraticCurveTo(84, -158, 0, -162); g.quadraticCurveTo(-134, -160, -124, -10); g.quadraticCurveTo(-118, 60, -78, 74); g.quadraticCurveTo(-44, 40, -40, -8); g.quadraticCurveTo(-24, -34, 6, -30); g.quadraticCurveTo(10, -70, 44, -74); g.quadraticCurveTo(80, -76, j ? 128 : 102, j ? -84 : -56); });
      wjh(); });
    if (o.sebelumLengan) o.sebelumLengan(); return lengan(-6, o.lengan ? o.lengan[1] : ka[1] < -60 ? [ka[0] * .2 + 6, ka[1]] : [Math.max(10, ka[0] + 50), ka[1]], gelap(c.baju, .88), 24);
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
  const hp = (sudut, o) => { g.save(); g.translate(0, -120); if (sudut === 'samping') kotak(-12, -120, 24, 240, 10, '#22303a'); else { const w = sudut === 'serong' ? 48 : 62; if (sudut === 'serong') kotak(-w - 8, -118, 24, 236, 12, '#0f191f'); kotak(-w, -120, w * 2, 240, 22, sudut === 'belakang' ? '#0e7c86' : '#17262a'); if (sudut === 'belakang') { kotak(-w + 14, -106, 50, 74, 18, '#0b4f55'); bulat(-w + 39, -86, 14, 14, '#062a2e'); bulat(-w + 39, -52, 14, 14, '#062a2e'); bulat(-w + 35, -90, 4, 4, '#9ccbce'); } else { kotak(-w + 9, -108, w * 2 - 18, 216, 14, '#fff'); kotak(-w + 18, -92, w * 2 - 36, 92, 10, '#cdebec'); kotak(-w + 18, 14, w * 1.2, 14, 7, '#9ab'); tulis('-70%', 0, 66, F(800, sudut === 'serong' ? 22 : 30), '#cc3a2e', 'center'); kotak(-w + 18, 78, w * 2 - 36, 20, 10, KUNING); } } g.restore(); };

  // ---------- Latar tambahan ----------
  function dalamLemari() { blok(0, 0, L, TG, '#5f3b20'); for (let i = 0; i < 9; i++) { blok(i * 124, 0, 116, TG, i % 2 ? '#6b4426' : '#643e22'); garis([[i * 124 + 40, 0], [i * 124 + 52, 900], [i * 124 + 36, TG]], 3, '#57351b'); } const c = g.createLinearGradient(0, 0, L, 0); c.addColorStop(0, 'rgba(255,205,130,.62)'); c.addColorStop(.5, 'rgba(255,205,130,.12)'); c.addColorStop(1, 'rgba(20,10,4,.5)');
    kotak(-20, 250, L + 40, 34, 17, '#c9ced2'); blok(0, 262, L, 10, '#eef2f4'); [['#0e7c86', 60, 620], ['#cc3a2e', 230, 540], ['#cdebec', 760, 660], ['#35804f', 920, 560]].forEach(([w, x, h], i) => { garis([[x + 60, 268], [x + 60, 300], [x + 60, 330]], 8, '#aab3b8'); bentuk(w, () => { g.moveTo(x + 60, 322); g.lineTo(x + 150, 380); g.lineTo(x + 146, 380 + h); g.lineTo(x - 26, 380 + h); g.lineTo(x - 30, 380); }); garis([[x + 20, 420], [x + 26, 640], [x + 14, 360 + h]], 6, 'rgba(0,0,0,.14)'); }); g.fillStyle = c; g.fillRect(0, 0, L, TG); blok(0, 1560, L, 360, '#4a2c16'); blok(0, 1548, L, 22, '#8c5a30'); }
  function kafeSiang(t) { blok(0, 0, L, TG, '#f3e3cc'); kotak(80, 250, 560, 700, 24, '#0b4f55'); kotak(104, 274, 512, 652, 12, '#bfe6ea'); g.save(); g.beginPath(); g.rect(104, 274, 512, 652); g.clip(); bulat(500, 380, 60, 60, '#ffd98a'); bulat(200 + Math.sin(t * .2) * 20, 420, 90, 40, '#fff'); bulat(270 + Math.sin(t * .2) * 20, 400, 70, 46, '#fff'); [[150, 860, 120], [330, 900, 150], [540, 850, 120]].forEach(([x, y, r]) => bulat(x, y, r, r, '#7fb98f')); g.restore(); blok(348, 274, 22, 652, '#0b4f55');
    [760, 940].forEach((x, i) => { garis([[x, 0], [x, 250 + i * 60]], 6, '#0b4f55'); bentuk('#f5a524', () => { g.moveTo(x - 24, 250 + i * 60); g.lineTo(x + 24, 250 + i * 60); g.lineTo(x + 70, 320 + i * 60); g.lineTo(x - 70, 320 + i * 60); }); }); kotak(700, 520, 330, 24, 8, '#a9713f'); [['#cc3a2e', 730], ['#fff', 800], ['#0e7c86', 870], ['#ffc65c', 940]].forEach(([w, x]) => { kotak(x, 456, 48, 64, [6, 6, 16, 16], w); }); blok(0, 1460, L, 460, '#c08a55'); blok(0, 1440, L, 34, '#a9713f'); }
  const LATAR = { polos: (t, l) => blok(0, 0, L, TG, l.warna || (l.waktu === 'malam' ? '#062a2e' : '#0e7c86')), 'kamar-kos': (t, l) => kamar({ malam: l.waktu === 'malam' ? 1 : 0 }), 'dalam-lemari': dalamLemari, kafe: (t, l) => (l.waktu === 'malam' ? kafe(t) : kafeSiang(t)), dapur: () => dapur(), 'ruang-sidang': () => sidang(), hutan: t => hutan(t), 'lapangan-bola': t => lapangan(t), kelas: () => kelas(), 'arena-game': t => arena(t), langit: t => { peta(t); }, warung: t => warung(t), museum: t => galeri(t) };

  // ---------- Benda lama dari depan ----------
  const lama = (nama, dasar) => (s, o) => { g.save(); g.translate(0, -dasar); benda(nama, 0, 0, 1.25, { ...o, jahat: o.rasa === 'marah', senang: o.rasa === 'senang' }); g.restore(); };
  const TUA = '#062a2e', MERAH = '#cc3a2e';
  const jamDinding = () => { bulat(0, 0, 250, 250, TUA); bulat(0, 0, 218, 218, '#fff'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 184 : 172; garis([[Math.sin(a) * r, -Math.cos(a) * r], [Math.sin(a) * 198, -Math.cos(a) * 198]], i % 3 ? 7 : 13, TUA); } garis([[0, 0], [-95, -55]], 20, TUA); garis([[0, 0], [0, -158]], 13, TUA); bulat(0, 0, 18, 18, MERAH); };
  const sepatu = () => { bulat(0, 66, 330, 20, 'rgba(4,31,34,.3)'); bentuk(MERAH, () => { g.moveTo(-290, 10); g.quadraticCurveTo(-318, -110, -276, -214); g.quadraticCurveTo(-230, -178, -150, -186); g.quadraticCurveTo(-96, -196, -70, -236); g.quadraticCurveTo(10, -140, 130, -104); g.quadraticCurveTo(290, -72, 312, 10); }); bentuk('#a32c22', () => { g.moveTo(-290, 10); g.quadraticCurveTo(-308, -76, -294, -140); g.quadraticCurveTo(-210, -110, -196, 10); }); bentuk('#e8786c', () => { g.moveTo(170, 10); g.quadraticCurveTo(186, -60, 236, -72); g.quadraticCurveTo(302, -44, 312, 10); }); bulat(-96, -84, 44, 44, KUNING); bulat(-96, -84, 22, 22, MERAH); [[-46, -176], [-4, -146], [44, -120], [94, -98]].forEach(([x, y]) => garis([[x - 26, y + 34], [x + 22, y - 10]], 13, '#fff')); blok(-306, 4, 632, 56, 28, '#fff'); blok(-300, 38, 620, 22, 11, KUNING); };
  const toples = () => { kotak(-230, -420, 460, 640, 70, '#eefafa'); g.save(); g.beginPath(); g.roundRect(-206, -330, 412, 526, [10, 10, 50, 50]); g.clip(); [['#0e7c86', 210], [MERAH, 120], [KUNING, 90]].reduce((y, [w, h]) => { blok(-206, y - h, 412, h + 1, w); return y - h; }, 196); g.restore(); kotak(-190, -480, 380, 80, 22, KUNING); };
  const kursi = () => { blok(0, 0, L, TG, '#ffe3cf'); kotak(610, 560, 300, 230, 14, '#fff'); kotak(630, 580, 260, 190, 6, '#9cc9d8'); garis([[200, 1500], [200, 800]], 16, '#8a5a38'); bentuk('#f7b23b', () => { g.moveTo(130, 810); g.lineTo(270, 810); g.lineTo(240, 660); g.lineTo(160, 660); }); g.globalAlpha = .25; bulat(200, 800, 260, 260, '#ffd35c'); g.globalAlpha = 1; kotak(40, 1090, 1000, 730, 90, '#c0563b'); blok(0, 1700, L, 220, '#e3a88f'); kotak(40, 1440, 1000, 330, 60, '#a84630'); };
  const ranjang = () => { kamar({ malam: 1 }); kotak(120, 960, 800, 400, 50, '#3a2f5c'); kotak(250, 1000, 520, 240, 70, '#e8ecff'); kotak(60, 1340, 920, 700, [60, 60, 0, 0], '#4660b8'); kotak(60, 1340, 920, 80, [60, 60, 0, 0], '#dfe6ff'); };
  Object.assign(LATAR, { kasur: ranjang, 'ruang-tamu': kursi, 'ruang-gelap': () => blok(0, 0, L, TG, '#07080f') });
  /** Benda dari halaman promosi: (gambar, jarak titik nol ke dasar, skala). */
  const P = window.PROMOSI || { B: HALUS.CERITA.B, JAJAN: HALUS.ALAT.JAJAN }, dari = (f, dasar, s = 1) => (sudut, o) => { g.save(); g.scale(s, s); g.translate(0, -dasar); f(o); g.restore(); }, promosi = {
    'kucing': dari(o => P.B.kucing(o), 240),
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
  const OBJEK = { ...promosi, 'sweater-rajut': sweater, 'lemari-baju': lemari, hp, dompet: (s, o) => { g.save(); g.translate(0, -250); dompet(0, 0, 1, o); g.restore(); }, 'kue-ulang-tahun': (s, o) => kue(0, 0, 1, o.t || 0), kopi: lama('kopi', 180), hoodie: lama('hoodie', 180), paket: lama('paket', 130), helm: lama('helm', 110), uang: lama('uang', 130), laci: lama('laci', 200), bola: lama('bola', 78) };
  Object.keys(SIAPA).forEach(k => (OBJEK[k] = (s, o) => manusia(k, s, o)));
  return { TAPAK, objek: OBJEK, latar: LATAR, TANGAN, RAUT, orang: Object.keys(SIAPA), muka, manusia, kaki, BAWAH };
})();
