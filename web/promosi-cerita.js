// 12 postingan geser: cerita (merah bata), tebak-tebakan (kuning), komedi (hijau). Sampulnya satu rancangan, warnanya satu per kolom grid.
// Menumpang mesin gambar promosi-halus.js; sama-sama tanpa fitur dan tanpa tautan.
(() => {
  const { t, par, pecahBaris, blok, bayangan, putar, TANGAN, HITAM, gelas } = HALUS.ALAT;
  const JUDUL = (px, b = 800) => `${b} ${px}px "Baloo 2", sans-serif`; HALUS.FONT.push(JUDUL(40), JUDUL(40, 600));
  const RUPA = { cerita: { nama: 'CERITA', utama: '#d9694a', muda: '#f7d9c8', lantai: '#e3a88f', malam: '#5a2f38', gelap: '#40212b' }, tebak: { nama: 'TEBAK-TEBAKAN', utama: '#efb73e', muda: '#fbe6b0', lantai: '#e9c56b', malam: '#6b4a1c', gelap: '#4d3412' }, komedi: { nama: 'KOMEDI', utama: '#3f9a8c', muda: '#cbe6df', lantai: '#8fc3b8', malam: '#1f4a52', gelap: '#153640' } };
  /** Dinding dan lantai yang memenuhi semua ukuran. */
  const ruang = (r, malam) => (L, T) => { const k = Math.min(1, T / 1350); g.fillStyle = malam ? RUPA[r].malam : RUPA[r].muda; g.fillRect(0, 0, L, T); g.fillStyle = malam ? RUPA[r].gelap : RUPA[r].lantai; g.fillRect(0, T / 2 + 440 * k, L, T); };

  // ---------- Benda ----------
  const lingkar = (x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
  const di = (x, y, s, f, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); f(); g.restore(); };
  const B = {
    ayam() { bentuk('#e3b98a', () => { g.moveTo(80, -20); g.quadraticCurveTo(210, -120, 190, 40); g.quadraticCurveTo(170, 90, 90, 80); }); bulat(0, 40, 150, 116, '#fff1d8'); bulat(-92, -70, 68, 72, '#fff1d8'); bentuk('#c23434', () => { g.moveTo(-140, -118); g.quadraticCurveTo(-138, -176, -108, -146); g.quadraticCurveTo(-90, -188, -74, -146); g.quadraticCurveTo(-44, -168, -46, -112); }); bentuk('#f2c85b', () => { g.moveTo(-154, -78); g.lineTo(-198, -58); g.lineTo(-150, -44); }); bulat(-108, -80, 13, 15, '#fff'); bulat(-111, -79, 7, 9, HITAM); bulat(-140, -26, 14, 24, '#c23434'); bentuk('#f2c85b', () => g.ellipse(26, 40, 64, 46, .2, 0, 7)); bentuk('#4c9d63', () => g.ellipse(26, 40, 38, 26, .2, 0, 7)); blok(-10, -74, 70, 11, 5, '#5b1f12'); blok(-70, 146, 140, 20, 8, '#e3b98a'); },
    koin() { bulat(0, 0, 46, 46, '#d9a02e'); bulat(0, 0, 36, 36, '#f6cf6b'); t('500', 0, 12, JUDUL(32), '#8a5f10', 'center'); },
    telur() { bulat(0, 0, 40, 50, '#e9b98d'); bulat(-12, -16, 9, 13, 'rgba(255,255,255,.5)'); },
    kaleng(tutup = 1) { blok(-150, -90, 300, 220, 16, '#c23434'); blok(-150, -40, 300, 120, 0, '#f6e3b8'); bulat(0, 20, 84, 44, '#fff8e6'); t('BISKUIT', 0, 34, JUDUL(40), '#c23434', 'center'); bulat(-116, 20, 16, 16, '#d9a02e'); bulat(116, 20, 16, 16, '#d9a02e'); if (tutup) blok(-162, -122, 324, 46, 12, '#a52a2a'); else { bulat(0, -90, 150, 24, '#5b1414'); di(196, 96, 1, () => blok(-22, -120, 40, 260, 12, '#a52a2a'), .2); } },
    kucing(o = {}) { const c = '#eb9a45', c2 = '#c97526'; garis([[110, 150], [230, 120], [196, -10]], 40, c2); bulat(0, 90, 132, 140, c); bulat(0, 126, 78, 96, '#fbe8cf'); bulat(-54, 214, 42, 26, '#fbe8cf'); bulat(54, 214, 42, 26, '#fbe8cf');
      [-1, 1].forEach(s => { bentuk(c, () => { g.moveTo(s * 116, -112); g.lineTo(s * 104, -236); g.lineTo(s * 20, -168); }); bentuk('#f6b9a0', () => { g.moveTo(s * 96, -136); g.lineTo(s * 92, -200); g.lineTo(s * 46, -164); }); }); bulat(0, -84, 132, 112, c); [-34, 0, 34].forEach(x => garis([[x, -190], [x * .8, -150]], 13, c2)); bulat(0, -46, 62, 44, '#fbe8cf');
      [-1, 1].forEach(s => { const x = s * 54; if (o.muka) { /* wajahnya digambar o.muka */ } else if (o.rasa === 'senang') garis([[x - 24, -84], [x, -112], [x + 24, -84]], 10, HITAM); else { bulat(x, -96, 28, o.rasa === 'kaget' ? 36 : 30, '#fff'); bulat(x + (o.lirik || 0) * 9, -94, o.rasa === 'kaget' ? 8 : 13, o.rasa === 'kaget' ? 10 : 22, HITAM); if (o.rasa === 'bangga') { bentuk(c, () => g.rect(x - 32, -132, 64, 34)); garis([[x - 28, -98], [x + 28, -98]], 7, c2); } } garis([[s * 70, -44], [s * 158, -58]], 4, '#fff'); garis([[s * 70, -32], [s * 158, -26]], 4, '#fff'); });
      bentuk('#c2566a', () => { g.moveTo(-13, -62); g.lineTo(13, -62); g.lineTo(0, -48); }); if (o.muka) o.muka(); else if (o.rasa === 'kaget') bulat(0, -24, 12, 15, '#6d1f25'); else { garis([[0, -48], [-10, -24], [-28, -32]], 6, HITAM); garis([[0, -48], [10, -24], [28, -32]], 6, HITAM); } if (o.dasi) { bentuk('#1f4a52', () => { g.moveTo(-46, 6); g.lineTo(0, 26); g.lineTo(-46, 50); }); bentuk('#1f4a52', () => { g.moveTo(46, 6); g.lineTo(0, 26); g.lineTo(46, 50); }); bulat(0, 27, 13, 13, '#efb73e'); } },
    ikan(c = '#6f93ad') { bentuk(c, () => { g.moveTo(110, 0); g.lineTo(176, -56); g.lineTo(176, 56); }); bulat(0, 0, 130, 58, c); bulat(-82, -12, 13, 13, '#fff'); bulat(-84, -12, 6, 6, HITAM); garis([[-44, -40], [-26, 0], [-44, 40]], 6, 'rgba(0,0,0,.25)'); },
    lele() { garis([[-90, 10], [-170, 46]], 7, '#3b4046'); garis([[-90, 16], [-150, 74]], 7, '#3b4046'); bulat(-20, 0, 92, 60, '#4d545c'); bulat(-66, -18, 10, 10, '#fff'); bulat(-67, -18, 5, 5, HITAM); garis([[62, 0], [170, 0]], 13, '#f1ede2'); [90, 118, 146].forEach(x => garis([[x, -28], [x, 28]], 9, '#f1ede2')); },
    cicak() { garis([[60, 10], [140, 40], [190, -20]], 16, '#a9a58a'); [[-40, -34, -70, -70], [-40, 34, -70, 70], [30, -30, 60, -66], [30, 30, 60, 66]].forEach(([a, b, c, d]) => garis([[a, b], [c, d]], 11, '#a9a58a')); bulat(0, 0, 80, 32, '#c4c0a4'); bulat(-92, 0, 38, 28, '#c4c0a4'); bulat(-104, -13, 7, 7, HITAM); bulat(-104, 13, 7, 7, HITAM); },
    mi() { [-40, 10, 56].forEach((x, i) => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -90); g.bezierCurveTo(x - 24, -120, x + 24, -150, x, -186 - i * 6); g.stroke(); }); bulat(0, -40, 150, 42, '#f3cf74'); for (let i = 0; i < 6; i++) garis([[-110 + i * 38, -52], [-90 + i * 38, -28], [-70 + i * 38, -52]], 9, '#dba93f'); bulat(50, -50, 36, 20, '#fff'); bulat(50, -52, 15, 10, '#efb73e'); bentuk('#fff', () => { g.moveTo(-164, -40); g.lineTo(164, -40); g.quadraticCurveTo(140, 90, 60, 96); g.lineTo(-60, 96); g.quadraticCurveTo(-140, 90, -164, -40); }); garis([[-146, 4], [146, 4]], 12, '#c23434'); },
    kado() { blok(-150, -110, 300, 230, 8, '#ebe6da'); g.save(); g.beginPath(); g.rect(-150, -110, 300, 230); g.clip(); [-88, 12].forEach((y, k) => { blok(-134, y, 120, 22, 3, '#8d877b'); for (let i = 0; i < 5; i++) { blok(-134, y + 34 + i * 12, 120, 5, 2, '#b9b3a6'); blok(4, y + i * 14, 130, 5, 2, '#b9b3a6'); } if (k) blok(10, y + 4, 60, 50, 3, '#a59f92'); }); g.restore(); blok(-18, -110, 36, 230, 0, '#c23434'); bentuk('#c23434', () => { g.moveTo(0, -112); g.quadraticCurveTo(-100, -196, -84, -112); }); bentuk('#c23434', () => { g.moveTo(0, -112); g.quadraticCurveTo(100, -196, 84, -112); }); },
    saklar() { bayangan(() => blok(-90, -120, 180, 240, 22, '#fff')); blok(-46, -72, 92, 144, 14, '#e4e0d6'); blok(-46, -72, 92, 72, [14, 14, 0, 0], '#f5f2ea'); bulat(0, -40, 9, 9, '#4c9d63'); },
    obeng() { blok(-34, -190, 68, 170, 26, '#d9694a'); blok(-20, -170, 9, 130, 4, 'rgba(255,255,255,.4)'); blok(-13, -24, 26, 180, 4, '#a5adb9'); bentuk('#8a93a0', () => { g.moveTo(-13, 150); g.lineTo(13, 150); g.lineTo(9, 190); g.lineTo(-9, 190); }); },
    sabun() { blok(-90, -46, 180, 96, 34, '#f2a7bd'); t('sabun', 0, 18, TANGAN(46), '#fff', 'center'); [[-70, -70, 18], [-30, -92, 26], [30, -72, 16]].forEach(([x, y, r]) => { bulat(x, y, r, r, 'rgba(255,255,255,.8)'); }); },
    ember() { g.strokeStyle = '#6b7480'; g.lineWidth = 9; g.beginPath(); g.arc(0, -90, 122, Math.PI, 0); g.stroke(); bentuk('#3f8fc4', () => { g.moveTo(-130, -90); g.lineTo(130, -90); g.lineTo(100, 130); g.lineTo(-100, 130); }); blok(-142, -110, 284, 34, 12, '#2f77a8'); },
    troli(n = 1) { const isi = [[-90, -60, '#f2c85b', 80, 110], [0, -80, '#c23434', 70, 130], [80, -56, '#4c9d63', 76, 104], [-50, -160, '#3f8fc4', 90, 90], [46, -170, '#f2a7bd', 80, 90], [-4, -250, '#eb9a45', 96, 84], [-100, -140, '#8c6a94', 60, 80], [100, -140, '#d9694a', 56, 84]].slice(0, n); isi.forEach(([x, y, c, w, h]) => blok(x - w / 2, y, w, h, 10, c)); garis([[-210, -110], [-168, -60]], 14, '#6b7480'); g.strokeStyle = '#6b7480'; g.lineWidth = 10; g.beginPath(); g.moveTo(-168, -30); g.lineTo(176, -30); g.lineTo(140, 110); g.lineTo(-130, 110); g.closePath(); g.stroke(); g.lineWidth = 5; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(-168 + i * 48, -30); g.lineTo(-130 + i * 38, 110); g.stroke(); } garis([[-150, 40], [158, 40]], 5, '#6b7480'); bulat(-90, 150, 24, 24, HITAM); bulat(100, 150, 24, 24, HITAM); },
    sepeda() { [-120, 120].forEach(x => { lingkar(x, 40, 82, 12, HITAM); bulat(x, 40, 12, 12, HITAM); }); garis([[-120, 40], [-50, -70], [80, -70], [10, 40], [-120, 40]], 14, '#d9694a'); garis([[-50, -70], [10, 40]], 14, '#d9694a'); garis([[120, 40], [76, -110]], 14, '#d9694a'); garis([[40, -120], [104, -120]], 14, HITAM); blok(-90, -112, 76, 20, 10, HITAM); },
    lampu(nyala = 1) { garis([[0, -190], [0, -70]], 7, '#6b5a4a'); blok(-44, -204, 88, 18, 6, '#6b5a4a'); if (nyala) { const l = g.createRadialGradient(0, 0, 10, 0, 0, 330); l.addColorStop(0, 'rgba(255,236,160,.85)'); l.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = l; g.fillRect(-330, -330, 660, 660); } blok(-26, -84, 52, 44, 8, '#8a93a0'); bulat(0, 4, 56, 60, nyala ? '#fff0a8' : '#c9ccd1'); },
    buku() { blok(-130, -90, 260, 190, 10, '#3f6f8f'); blok(-116, -80, 240, 170, 4, '#fffaf0'); for (let i = 0; i < 4; i++) blok(-96, -48 + i * 34, 200, 5, 2, '#c9c2b2'); t('UTANG', 0, -56, JUDUL(30), '#c23434', 'center'); },
    hp() { blok(-62, -120, 124, 240, 22, HITAM); blok(-52, -104, 104, 208, 12, '#cfe6f4'); bulat(0, -30, 26, 26, '#d9694a'); blok(-32, 18, 64, 10, 5, '#7f97a6'); bulat(0, 70, 18, 18, '#4c9d63'); },
    rengginang() { [[-60, 10], [50, 14], [-4, -34]].forEach(([x, y]) => { bulat(x, y, 66, 50, '#efd09a'); for (let i = 0; i < 16; i++) bulat(x + Math.cos(i * 2.4) * (12 + i * 3), y + Math.sin(i * 2.4) * (9 + i * 2.2), 11, 8, i % 2 ? '#f9e6c0' : '#dcb473'); }); },
    jahit() { [[-86, '#c23434'], [0, '#3f8fc4'], [86, '#4c9d63']].forEach(([x, c]) => { blok(x - 32, -54, 64, 108, 6, c); blok(x - 40, -66, 80, 18, 6, '#e9d5ae'); blok(x - 40, 48, 80, 18, 6, '#e9d5ae'); for (let i = 0; i < 5; i++) blok(x - 32, -36 + i * 18, 64, 4, 0, 'rgba(255,255,255,.3)'); }); [[-120, 96, '#3f8fc4'], [-40, 104, '#8c6a94'], [50, 98, '#d9694a'], [124, 102, '#3f9a8c']].forEach(([x, y, c]) => { bulat(x, y, 24, 24, c); bulat(x - 7, y, 4, 4, '#fff'); bulat(x + 7, y, 4, 4, '#fff'); }); },
    uang() { [[-14, -.12, '#e8a7a0'], [10, .06, '#9fc3dc'], [0, -.02, '#a9cfa0']].forEach(([x, r, c]) => putar(x, x * 2, r, () => { blok(-150, -66, 300, 132, 8, c); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.strokeRect(-134, -50, 268, 100); bulat(40, 0, 34, 38, 'rgba(255,255,255,.5)'); })); blok(-26, -78, 40, 160, 6, '#d9694a'); },
    /** Kulkas terbuka. isi: nama barang di tiap rak. */
    kulkas(isi) { blok(-250, -400, 500, 800, 34, '#e6ebee'); blok(-214, -364, 428, 728, 18, '#f8fcff'); blok(258, -400, 90, 800, 24, '#cfd8dd'); bulat(0, -350, 60, 10, '#fff3b8'); [-130, 90].forEach(y => blok(-214, y, 428, 12, 0, '#c3d3db')); isi.forEach(([k, x, y, s = 1]) => di(x, y, s, ISI[k])); },
  };
  const ISI = {
    telur6() { for (let i = 0; i < 6; i++) di(-90 + i * 36, -26, .45, B.telur); blok(-116, -20, 224, 20, 6, '#b98a5e'); }, telur1() { di(0, -26, .5, B.telur); },
    sayur() { garis([[0, 0], [0, -60]], 20, '#cfe0a8'); [[-30, -80, 36], [30, -80, 36], [0, -110, 42]].forEach(([x, y, r]) => bulat(x, y, r, r, '#4c9d63')); }, ayam() { bulat(0, -44, 70, 46, '#e9a873'); garis([[60, -50], [104, -82]], 20, '#e9a873'); bulat(110, -86, 14, 14, '#fff'); },
    susu() { blok(-34, -120, 68, 120, 6, '#fff'); blok(-34, -70, 68, 40, 0, '#3f8fc4'); bentuk('#dfe8ec', () => { g.moveTo(-34, -120); g.lineTo(0, -150); g.lineTo(34, -120); }); }, es() { blok(-90, -78, 180, 78, 12, '#c58bb5'); blok(-98, -92, 196, 24, 10, '#8c4f7d'); t('ES KRIM', 0, -26, JUDUL(34), '#fff', 'center'); },
    sachet() { blok(-24, -50, 44, 50, 4, '#c23434'); t('saus', -2, -18, TANGAN(20), '#fff', 'center'); }, bawang() { bulat(0, -28, 32, 28, '#b5678f'); bulat(0, -26, 20, 18, '#f3d9e6'); garis([[0, -54], [6, -74]], 7, '#8a5a3c'); }, air() { blok(-30, -130, 60, 130, 12, 'rgba(120,190,225,.65)'); blok(-18, -152, 36, 26, 6, '#2f77a8'); }, tahu() { blok(-52, -42, 48, 42, 5, '#f3d9a0'); blok(4, -42, 48, 42, 5, '#f3d9a0'); },
  };

  // ---------- Tata letak ----------
  /** Baris yang rata panjangnya, supaya tidak ada satu kata sendirian. */
  const rata = (teks, w) => { let b = pecahBaris(teks, w); for (let l = w - 20; l > w * .5; l -= 20) { const c = pecahBaris(teks, l); if (c.length > b.length) break; b = c; } return b; };
  function balon(teks, x, y, w, ekor, bawah) {
    g.font = TANGAN(60); const b = rata(teks, w), lb = Math.max(...b.map(s => g.measureText(s).width)) + 72, h = b.length * 62 + 46; if (y === null) y = 706 - h; const x0 = Math.max(36, Math.min(1044 - lb, x - lb / 2));
    if (ekor !== undefined) { const e = Math.max(x0 + 50, Math.min(x0 + lb - 50, ekor)); bentuk('#fff', () => { g.moveTo(e - 28, y + h - 6); g.lineTo(ekor, y + h + (bawah || 52)); g.lineTo(e + 28, y + h - 6); }); }
    blok(x0, y, lb, h, 38, '#fff'); b.forEach((s, i) => t(s, x0 + lb / 2, y + 66 + i * 62, TANGAN(60), HITAM, 'center'));
  }
  /** Satu adegan: narasi di atas, tokoh dan benda di bawah, balon ucapan paling depan. */
  function adegan(r, a) {
    return { h: [a.n, ...(a.b || []).map(b => b[0])].filter(Boolean).join(' '), l: ruang(r, a.malam), f: () => {
      if (a.d) a.d(); (a.o || []).forEach(([k, x, o = {}, s = 1.05, y = 1370]) => orang(x, y, s, k, { t: .5, ...o })); if (a.f) a.f();
      if (a.n) par(a.n, 80, 160, 920, JUDUL(66, 600), 78, a.malam ? '#fff6e6' : HITAM); (a.b || []).forEach(b => (a.b.length === 1 ? balon(b[0], b[1], null, b[3], b[4]) : balon(...b))); // satu balon: tepat di atas kepala
    } };
  }
  const sampul = (r, judul, f) => ({ h: judul, l: (L, T) => { g.fillStyle = '#fbf2e0'; g.fillRect(0, 0, L, T); }, f: () => {
    const c = RUPA[r]; bulat(540, 960, 440, 440, c.utama); g.save(); g.beginPath(); g.rect(-600, -400, 2300, 1360); g.arc(540, 960, 440, 0, Math.PI); g.clip(); f(); g.restore();
    g.font = JUDUL(34); const w = g.measureText(c.nama).width + 52; blok(540 - w / 2, 84, w, 58, 29, c.utama); t(c.nama, 540, 125, JUDUL(34), r === 'tebak' ? HITAM : '#fff', 'center'); par(judul, 540, 254, 900, JUDUL(112), 108, HITAM, 'center');
  } });
  const besar = (r, teks, kecil, f, malam) => ({ h: teks + (kecil ? ' ' + kecil : ''), l: (L, T) => { g.fillStyle = malam ? RUPA[r].malam : RUPA[r].utama; g.fillRect(0, 0, L, T); }, f: () => { const c = r === 'tebak' && !malam ? HITAM : '#fff'; g.font = JUDUL(104); const n = pecahBaris(teks, 900).length, y = par(teks, 540, f ? 260 : 660 - (n - 1) * 54, 900, JUDUL(104), 108, c, 'center'); if (kecil) par(kecil, 540, y + 14, 860, TANGAN(62), 68, c, 'center'); if (f) f(); } });
  /** Soal: label, pertanyaan, gambar, lalu pilihan (boleh kosong). */
  const soal = (label, teks, f, pilihan = []) => ({ h: [label, teks, ...pilihan].join('. '), l: ruang('tebak'), f: () => {
    g.font = JUDUL(38); const w = g.measureText(label).width + 56; blok(540 - w / 2, 80, w, 64, 32, HITAM); t(label, 540, 125, JUDUL(38), '#fff', 'center'); par(teks, 540, 240, 900, JUDUL(76), 82, HITAM, 'center'); if (f) f();
    pilihan.forEach((p, i) => { const y = 1310 - (pilihan.length - i) * 118; bayangan(() => blok(140, y, 800, 100, 50, '#fff'), 16, 6, .14); bulat(196, y + 50, 34, 34, RUPA.tebak.utama); t('ABC'[i], 196, y + 64, JUDUL(40), HITAM, 'center'); t(p, 256, y + 68, TANGAN(56), HITAM); });
  } });
  const jawab = (teks, kecil, f) => ({ h: 'Jawabannya: ' + teks + ' ' + (kecil || ''), l: (L, T) => { g.fillStyle = RUPA.tebak.utama; g.fillRect(0, 0, L, T); }, f: () => { t('Jawabannya…', 540, 150, TANGAN(60), '#6b4a1c', 'center'); const y = par(teks, 540, 280, 920, JUDUL(108), 108, HITAM, 'center'); if (kecil) par(kecil, 540, y, 860, TANGAN(62), 66, '#4d3412', 'center'); if (f) f(); } });
  const meja = (y = 1120, c = '#a3683c') => { blok(-600, y, 2300, 36, 0, c); blok(-600, y + 36, 2300, 900, 0, gelap(c, .85)); };
  const jendela = (x, y, malam) => { blok(x, y, 230, 250, 12, '#fff'); blok(x + 16, y + 16, 198, 218, 6, malam ? '#1b2244' : '#a9d8ec'); if (malam) { bulat(x + 150, y + 74, 28, 28, '#fff3c4'); bulat(x + 138, y + 66, 26, 26, '#1b2244'); } else bulat(x + 150, y + 74, 28, 28, '#ffe08a'); blok(x + 109, y + 10, 12, 230, 0, '#fff'); blok(x + 10, y + 119, 210, 12, 0, '#fff'); };
  const obrolan = (...baris) => (a = {}) => ({ h: baris.map(b => b[1]).join(' '), l: ruang('komedi', a.malam), f: () => {
    let y = 90; baris.forEach(([dari, isi]) => { if (dari === 'w') { g.font = JUDUL(38, 600); const w = g.measureText(isi).width + 60; blok(540 - w / 2, y, w, 66, 33, 'rgba(255,255,255,.65)'); t(isi, 540, y + 46, JUDUL(38, 600), HITAM, 'center'); y += 92; return; } g.font = TANGAN(58); const b = rata(isi, 640), w = Math.max(...b.map(s => g.measureText(s).width)) + 68, h = b.length * 60 + 40, x = dari === 's' ? 1020 - w : 60; blok(x, y, w, h, dari === 's' ? [34, 34, 8, 34] : [34, 34, 34, 8], dari === 's' ? '#d9f7cf' : '#fff'); b.forEach((s, i) => t(s, x + 34, y + 62 + i * 60, TANGAN(58), HITAM)); y += h + 20; });
    orang(540, 1400, 1.08, 'dinda', { t: .5, ...a }); if (a.kanan) di(540 + 1.08 * (128 + a.kanan[0]), 1400 + 1.08 * (-205 + a.kanan[1]) - 60, .8, B.hp);
  } });
  const PEGANG = [40, 40]; // tangan kanan memegang HP

  // ---------- Isi ----------
  const etalase = () => { meja(1080); [56, 104, 152].forEach(x => di(x, 1046, .62, B.telur)); };
  const kulkas = isi => () => di(540, 860, 1, () => B.kulkas(isi));
  const kursi = () => { blok(-40, 900, 1160, 700, 70, '#b9573a'); };
  const depan = () => { blok(-90, 1150, 1260, 900, 60, '#c96a4c'); };
  const C = 'cerita', K = 'komedi';
  const pos = (id, tema, judul, slide, isi, pendek) => ({ id, tema, judul, slide, isi, pendek, halus: 1 });
  const DAFTAR = [
    pos('p-duaribu', 'usaha', 'Kurang dua ribu', [
      sampul(C, 'Kurang dua ribu, Bu', () => { orang(540, 1390, 1.08, 'ibu', { rasa: 'senang', t: .5 }); meja(1230); di(300, 1180, 1, B.telur); di(790, 1186, .9, B.koin); }),
      adegan(C, { n: 'Dulu ada anak yang tiap sore beli telur. Selalu satu.', o: [['raka', 330, { rasa: 'biasa', lirik: 1 }, .88, 1290], ['ibu', 790, { rasa: 'biasa', lirik: -1 }, 1.1, 1420]], f: etalase }),
      adegan(C, { n: 'Uangnya juga selalu kurang.', o: [['raka', 330, { rasa: 'sedih', lirik: 1 }, .88, 1290], ['ibu', 790, { rasa: 'biasa', lirik: -1 }, 1.1, 1420]], f: etalase, b: [['"Kurang dua ribu, Bu."', 360, 520, 600, 330, 90]] }),
      adegan(C, { n: 'Jawaban Ibu juga selalu sama.', o: [['raka', 330, { rasa: 'senang', lirik: 1 }, .88, 1290], ['ibu', 790, { rasa: 'senang', lirik: -1 }, 1.1, 1420]], f: etalase, b: [['"Bawa aja. Besok, ya."', 720, 480, 600, 770]] }),
      adegan(C, { n: 'Di buku utang, namanya nggak pernah ada. "Lupa nulis," kata Ibu. Tiap hari lupa.', d: () => di(540, 860, 2.2, B.buku, -.05) }),
      besar(C, 'Lima belas tahun kemudian'),
      adegan(C, { n: 'Ada pembeli yang ngambil banyak sekali.', o: [['raka', 320, { rasa: 'senang', lirik: 1, mulut: .4 }, 1.1, 1420], ['ibu', 790, { rasa: 'biasa', lirik: -1 }, 1.1, 1420]], f: () => { etalase(); }, b: [['"Semuanya berapa, Bu?"', 380, 470, 640, 320]] }),
      adegan(C, { o: [['raka', 320, { rasa: 'senang', lirik: 1 }, 1.1, 1420], ['ibu', 790, { rasa: 'kaget', lirik: -1 }, 1.1, 1420]], f: () => { etalase(); di(560, 1050, .7, B.uang); }, b: [['"Seratus delapan puluh ribu, Mas."', 730, 110, 620, 800, 60], ['"Ini dua ratus. Kembaliannya buat Ibu. Saya masih kurang dua ribu, banyak banget."', 420, 370, 760, 320]] }),
      besar(C, 'Ada utang yang nggak pernah ditulis, tapi selalu diingat.', 'Siapa yang pernah bilang "bawa aja" ke kamu?')],
      'Tiap sore dia kurang dua ribu. Tiap sore Ibu "lupa" nulis.\n\nCerita rekaan, tapi rasanya semua orang pernah ketemu satu orang kayak Ibu ini.\n\nSiapa yang pernah bilang "bawa aja, besok ya" ke kamu? Tag kalau orangnya ada di sini.', 'Tiap sore dia kurang dua ribu. Tiap sore Ibu "lupa" nulis di buku utang. Siapa yang pernah bilang "bawa aja" ke kamu?'),

    pos('p-kaleng', 'keluarga', 'Tebak isi kaleng biskuit', [
      sampul('tebak', 'Kaleng biskuit ini isinya apa?', () => { di(540, 990, 1.9, () => B.kaleng(1)); }),
      soal('Kaleng 1', 'Di meja tamu. Dikocok bunyinya kresek-kresek.', () => di(540, 700, 1.15, () => B.kaleng(1), -.08), ['Biskuit', 'Rengginang', 'Harapan palsu']),
      jawab('Rengginang.', 'Jawaban C juga diterima.', () => { di(540, 940, 1.5, () => B.kaleng(0)); di(540, 760, 1.2, B.rengginang); }),
      soal('Kaleng 2', 'Di bawah mesin jahit. Berat. Bunyinya klotak-klotak.', () => di(540, 700, 1.15, () => B.kaleng(1), .08), ['Biskuit sisa Lebaran', 'Kancing dan benang', 'Mainan kamu yang "hilang"']),
      jawab('Kancing dan benang.', 'Plus satu gunting yang dicari orang serumah dari tahun lalu.', () => di(540, 980, 1.9, B.jahit)),
      soal('Kaleng 3', 'Di atas lemari, di belakang koper. Nggak bunyi sama sekali.', () => di(540, 720, 1.15, () => B.kaleng(1)), ['Kosong', 'Surat cinta Bapak', 'Uang arisan']),
      jawab('Uang arisan.', 'Kita pura-pura nggak tahu aja, ya.', () => { di(540, 960, 1.5, () => B.kaleng(0)); di(540, 800, 1, B.uang); }),
      soal('Kaleng 4', 'Baru dibeli. Masih disegel. Gambarnya biskuit.', () => di(540, 720, 1.15, () => B.kaleng(1), .04), ['Biskuit', 'Biskuit', 'Biskuit']),
      jawab('Nggak ada yang tahu.', 'Sebelum sempat dibuka, sudah dibungkus lagi buat oleh-oleh ke rumah Bude.', () => { di(540, 1010, 1.5, () => B.kaleng(1)); garis([[540, 830], [540, 1204]], 34, '#c23434'); }),
      besar('tebak', 'Kaleng biskuit di rumahmu isinya apa?', 'Jujur. Kita nggak akan bilang siapa-siapa.', () => di(540, 960, 1.5, () => B.kaleng(1), -.05))],
      'Di Indonesia, kaleng biskuit adalah kotak misteri.\n\nKamu benar berapa dari empat? Tulis skornya, terus sebutkan isi kaleng biskuit di rumahmu yang sebenarnya.', 'Kaleng biskuit adalah kotak misteri. Kamu benar berapa dari empat? Sebutkan isi kaleng biskuit di rumahmu yang sebenarnya.'),

    pos('p-kucing', 'muda', 'Kucing kos yang merasa pemilik', [
      sampul(K, 'Perkenalkan, aku pemilik kos ini', () => di(540, 1010, 1.5, () => B.kucing({ rasa: 'bangga', dasi: 1 }))),
      adegan(K, { n: 'Manusia ini ngontrak sama aku.', d: () => jendela(90, 420), o: [['raka', 720, { rasa: 'biasa', lirik: -1 }]], f: () => di(300, 1130, .95, () => B.kucing({ rasa: 'bangga', dasi: 1 })) }),
      adegan(K, { n: 'Tanggal 1. Bayar sewanya tuna. Penyewa teladan.', d: () => jendela(760, 420), f: () => { di(330, 1080, 1.1, () => B.kucing({ rasa: 'senang', dasi: 1 })); bulat(780, 1200, 190, 40, '#fff'); di(780, 1150, 1.1, B.ikan); } }),
      adegan(K, { n: 'Tanggal 15. Kepala lele. Aku catat, tapi aku diam.', d: () => jendela(760, 420), f: () => { di(330, 1080, 1.1, () => B.kucing({ lirik: 1, dasi: 1 })); bulat(780, 1200, 190, 40, '#fff'); di(790, 1160, 1, B.lele); } }),
      adegan(K, { n: 'Tanggal 27. Dia makan mi. Aku dikasih nasihat.', d: () => jendela(90, 350, 1), o: [['raka', 720, { rasa: 'sedih', lirik: -1 }]], f: () => { meja(1190); di(700, 1140, .9, B.mi); di(250, 1010, .8, () => B.kucing({ lirik: 1, dasi: 1 })); }, b: [['"Sabar, ya. Kita sama-sama."', 660, 440, 700, 720]] }),
      adegan(K, { n: 'Sebagai pemilik yang baik, aku turun tangan. Aku bawain dia makanan.', malam: 1, f: () => { di(360, 1090, 1.15, () => B.kucing({ rasa: 'bangga', dasi: 1 })); di(780, 1200, 1, B.cicak); } }),
      adegan(K, { n: 'Dia teriak. Terharu, kayaknya.', malam: 1, o: [['raka', 740, { rasa: 'kaget', mulut: 1, lirik: -1, kiri: [-40, -120], kanan: [40, -120] }]], f: () => { di(270, 1120, .9, () => B.kucing({ rasa: 'senang', dasi: 1 })); di(500, 1290, .6, B.cicak); }, b: [['"AAAAAAA!"', 640, 420, 700, 740]] }),
      adegan(K, { n: 'Tanggal 1 lagi. Tuna. Kontrak diperpanjang setahun.', d: () => jendela(760, 420), o: [['raka', 730, { rasa: 'senang', lirik: -1 }]], f: () => { di(290, 1100, .95, () => B.kucing({ rasa: 'senang', dasi: 1 })); bulat(530, 1290, 130, 28, '#fff'); di(530, 1258, .7, B.ikan); } }),
      besar(K, 'Kirim ke orang yang ngontrak sama kucingnya.', 'Sebutkan nama pemilik kos di rumahmu.', () => di(540, 1000, 1.25, () => B.kucing({ rasa: 'bangga', dasi: 1 })))],
      'Laporan bulanan dari pemilik kos: penyewa kadang telat, tapi hatinya baik.\n\nSebutkan nama pemilik kos di rumahmu. Foto diterima di DM.', 'Tanggal 1 tuna, tanggal 15 kepala lele, tanggal 27 dikasih nasihat. Sebutkan nama "pemilik kos" di rumahmu.'),

    pos('p-celengan', 'keluarga', 'Celengan ayam yang cepat berat', [
      sampul(C, 'Celengan ayam yang aneh', () => { di(540, 960, 1.7, B.ayam); di(570, 720, 1, B.koin); }),
      adegan(C, { n: 'Waktu kecil aku punya celengan ayam. Targetnya: sepeda.', o: [['raka', 300, { rasa: 'senang', lirik: 1 }, .8, 1290]], f: () => { meja(1160); di(740, 1000, 1.05, B.ayam); } }),
      adegan(C, { n: 'Tiap pulang sekolah, masuk lima ratus. Kadang lupa.', d: () => di(540, 960, 1.6, B.ayam), f: () => { di(570, 640, 1.3, B.koin); garis([[570, 720], [570, 770]], 8, '#fff'); } }),
      adegan(C, { n: 'Anehnya, ayamnya cepat banget berat.', o: [['raka', 540, { rasa: 'kaget', kiri: [30, 120], kanan: [-30, 120] }, 1, 1330]], f: () => di(540, 1240, .95, B.ayam) }),
      adegan(C, { n: 'Sepedanya kebeli juga. Aku merasa jago nabung.', o: [['raka', 330, { rasa: 'senang', mulut: .5, kanan: [40, -90] }, .9, 1320]], f: () => di(770, 1130, 1.25, B.sepeda) }),
      besar(C, 'Belasan tahun kemudian, Ibu keceplosan.'),
      adegan(C, { o: [['ibu', 330, { rasa: 'senang', lirik: 1, mulut: .3 }], ['raka', 790, { rasa: 'kaget', lirik: -1 }]], b: [['"Oh, ayam itu? Bapakmu tiap malam ikut ngisi."', 420, 130, 760, 330, 60], ['"Uang parkir, katanya. Padahal beliau jalan kaki."', 480, 400, 800, 330]] }),
      adegan(C, { n: 'Pantas sepatunya waktu itu tipis.', malam: 1, d: () => jendela(760, 420, 1), o: [['bapak', 360, { rasa: 'senang', lirik: 1, kanan: [120, 60] }]], f: () => { meja(1190); di(800, 1060, .85, B.ayam); di(612, 1160 - 28, .7, B.koin); } }),
      besar(C, 'Siapa yang diam-diam ikut ngisi celenganmu?', 'Ayamnya masih ada. Nggak ada yang tega mecahin.', () => di(540, 1000, 1.3, B.ayam))],
      'Aku kira aku jago nabung. Ternyata ada yang jalan kaki.\n\nCerita rekaan, tapi mungkin mirip rumahmu.\n\nSiapa yang diam-diam ikut "ngisi celengan" kamu?', 'Aku kira aku jago nabung. Ternyata ada yang diam-diam jalan kaki. Siapa yang ikut "ngisi celengan" kamu?'),

    pos('p-kulkas', 'muda', 'Tebak tanggal dari isi kulkas', [
      sampul('tebak', 'Tebak tanggalnya dari isi kulkas', () => di(540, 1040, .86, () => B.kulkas([['susu', -150, -130], ['sayur', -40, -130], ['ayam', 100, -130], ['telur6', 0, 90], ['es', 0, 350]]))),
      soal('Kulkas 1', 'Tanggal berapa ini?', kulkas([['susu', -150, -130], ['sayur', -40, -130], ['ayam', 100, -130], ['telur6', -60, 90], ['tahu', 140, 90], ['es', -90, 350], ['air', 120, 350]])),
      jawab('Tanggal 2.', 'Masih ada sayur. Masih ada rencana. Masih ada masa depan.', () => orang(540, 1400, 1, 'dinda', { rasa: 'senang', mulut: .5, t: .5 })),
      soal('Kulkas 2', 'Kalau yang ini?', kulkas([['telur1', -120, -130], ['telur1', -60, -130], ['bawang', 90, -130], ['sachet', -100, 90], ['tahu', 90, 90], ['air', 0, 350]])),
      jawab('Tanggal 16.', 'Setengah bawang itu disimpan dengan penuh keyakinan.', () => orang(540, 1400, 1, 'dinda', { rasa: 'biasa', lirik: 1, t: .5 })),
      soal('Kulkas 3', 'Pelan-pelan jawabnya.', kulkas([['sachet', -120, -130], ['sachet', -60, -130], ['sachet', 0, -130], ['air', -100, 350], ['air', 0, 350], ['air', 100, 350]])),
      jawab('Tanggal 28.', 'Kulkasnya sekarang resmi jadi lemari air.', () => orang(540, 1400, 1, 'dinda', { rasa: 'sedih', t: .5 })),
      soal('Kulkas 4', 'Soal jebakan. Ada tiga kotak es krim!', kulkas([['es', 0, -130], ['es', 0, 90], ['es', 0, 350]])),
      jawab('Ini kulkas Ibu.', 'Isinya sambal, ikan asin, dan bawang goreng. Es krimnya habis dari dulu.', () => orang(540, 1400, 1, 'ibu', { rasa: 'senang', t: .5 })),
      besar('tebak', 'Kulkasmu sekarang tanggal berapa?', 'Buka dulu. Kita tunggu.', () => di(540, 1010, .6, () => B.kulkas([['sachet', -60, -130], ['bawang', 60, -130], ['telur1', 0, 90], ['air', 0, 350]])))],
      'Kalender bisa bohong. Kulkas nggak.\n\nKamu benar berapa dari empat? Bonus kalau berani foto isi kulkasmu sekarang.', 'Kalender bisa bohong, kulkas nggak. Tebak tanggalnya dari isi kulkas, terus jawab: kulkasmu sekarang tanggal berapa?'),

    pos('p-lampu', 'keluarga', 'Bapak dan lampu yang menyala', [
      sampul(K, 'Kekuatan super Bapak', () => { bentuk('#c23434', () => { g.moveTo(400, 840); g.lineTo(680, 840); g.lineTo(900, 1420); g.lineTo(180, 1420); }); orang(540, 1400, 1.08, 'bapak', { rasa: 'marah', t: .5, kiri: [30, 150], kanan: [-30, 150] }); }),
      adegan(K, { n: 'Bapak bisa dengar lampu yang lupa dimatikan. Dari lantai bawah.', d: () => di(800, 600, .9, () => B.lampu(1)), o: [['bapak', 380, { rasa: 'kaget', lirik: 1 }]] }),
      adegan(K, { d: () => di(800, 420, .9, () => B.lampu(1)), o: [['bapak', 540, { rasa: 'marah', mulut: .8, kanan: [70, -110] }]], b: [['"Siapa yang nyalain lampu kamar mandi?"', 400, 150, 620, 540, 280]] }),
      adegan(K, { n: 'Buka kulkas lebih dari tiga detik juga ketahuan.', d: () => di(760, 990, .72, () => B.kulkas([['susu', -80, -130], ['telur6', 0, 90], ['es', 0, 350]])), o: [['bapak', 300, { rasa: 'marah', lirik: 1, mulut: .4 }]], b: [['"Kulkasnya masuk angin nanti."', 330, 440, 480, 300]] }),
      adegan(K, { n: 'Mandi lebih dari sepuluh menit:', o: [['bapak', 540, { rasa: 'biasa', mulut: .4, kanan: [90, -60] }]], b: [['"Itu mandi, atau berenang?"', 540, 420, 800, 540]] }),
      adegan(K, { n: 'Dulu aku kesal. Lalu aku punya rumah sendiri.', d: () => { jendela(110, 440); di(800, 640, .9, () => B.lampu(0)); }, o: [['raka', 540, { rasa: 'senang' }]] }),
      adegan(K, { n: 'Malam pertama:', malam: 1, d: () => di(860, 520, .8, () => B.lampu(1)), o: [['raka', 480, { rasa: 'marah', mulut: 1, kanan: [90, -110] }]], b: [['"SIAPA YANG NYALAIN LAMPU DEPAN?!"', 400, 300, 560, 480, 170]] }),
      adegan(K, { n: 'Aku tinggal sendirian.', malam: 1, o: [['raka', 540, { rasa: 'kaget' }]] }),
      adegan(K, { n: 'Aku telepon Bapak. Beliau cuma ketawa.', o: [['bapak', 540, { rasa: 'senang', mulut: .6, kanan: [10, -110] }]], f: () => di(690, 1010, .7, B.hp), b: [['"Selamat. Sudah turun ilmunya."', 520, 440, 800, 500]] }),
      besar(K, 'Kalimat Bapak apa yang sekarang keluar dari mulutmu?', 'Tag saudara yang paling mirip.')],
      'Kekuatannya menurun. Nggak bisa ditolak.\n\nKalimat Bapak apa yang tanpa sadar sekarang kamu ucapkan juga?', '"Siapa yang nyalain lampu kamar mandi?" Kekuatannya menurun. Kalimat Bapak apa yang sekarang keluar dari mulutmu?'),

    pos('p-telepon', 'muda', 'Telepon setiap Minggu', [
      sampul(C, 'Telepon tiap Minggu sore', () => { orang(540, 1400, 1.08, 'raka', { rasa: 'senang', t: .5, kanan: [0, -120] }); di(676, 1010, .8, B.hp); }),
      adegan(C, { n: 'Ibu selalu nelepon hari Minggu, jam empat.', o: [['ibu', 540, { rasa: 'senang', kanan: [10, -110] }]], f: () => di(690, 1010, .7, B.hp), d: () => jendela(90, 420) }),
      adegan(C, { n: 'Pertanyaannya nggak pernah ganti.', o: [['ibu', 540, { rasa: 'biasa', mulut: .3, kanan: [10, -110] }]], f: () => di(690, 1010, .7, B.hp), b: [['"Udah makan? Uang masih ada?"', 520, 420, 800, 520]] }),
      adegan(C, { n: 'Jawabanku juga.', o: [['raka', 540, { rasa: 'senang', mulut: .3, kanan: [10, -110] }]], f: () => di(690, 1010, .7, B.hp), b: [['"Udah, Bu. Masih."', 520, 440, 800, 520]] }),
      adegan(C, { n: 'Padahal di meja cuma ada ini.', malam: 1, f: () => { meja(1100); di(540, 1000, 1.7, B.mi); } }),
      adegan(C, { n: 'Suatu Minggu, aku iseng nanya duluan.', o: [['raka', 540, { rasa: 'biasa', mulut: .3, lirik: 1, kanan: [10, -110] }]], f: () => di(690, 1010, .7, B.hp), b: [['"Ibu udah makan? Uang masih ada?"', 520, 440, 800, 520]] }),
      adegan(C, { n: 'Hening. Agak lama.', malam: 1, d: () => di(540, 830, 2.6, B.hp) }),
      adegan(C, { o: [['ibu', 540, { rasa: 'senang', mulut: .3, kanan: [10, -110] }]], f: () => { meja(1230); di(250, 1190, .6, B.mi); di(690, 1010, .7, B.hp); }, b: [['"Udah, Nak. Masih."', 520, 330, 800, 520, 130]] }),
      besar(C, 'Oh. Ternyata bohongnya turunan.', 'Minggu depannya, aku pulang.'),
      besar(C, 'Hari ini, coba kamu yang nanya duluan.', 'Terus dengerin baik-baik jawabannya.', () => di(540, 960, 1.7, B.hp, .08))],
      '"Udah, Bu. Masih." Kalimat paling sering diucapkan anak rantau, dan ternyata juga oleh ibunya.\n\nCoba hari ini kamu yang nanya duluan. Ceritain jawabannya di sini.', '"Udah makan? Uang masih ada?" "Udah, Bu. Masih." Ternyata bohongnya turunan. Hari ini, coba kamu yang nanya duluan.'),

    pos('p-siapa', 'muda', 'Tebak siapa yang ngomong', [
      sampul('tebak', 'Siapa yang ngomong begini?', () => { [['dinda', 300], ['ibu', 780], ['raka', 540]].forEach(([k, x], i) => orang(x, 1400 - (i === 2 ? 0 : 60), .9, k, { t: .5, rasa: i === 2 ? 'kaget' : 'biasa', lirik: i === 0 ? 1 : i === 1 ? -1 : 0 })); }),
      soal('Kalimat 1', '"Lima menit lagi sampai."', () => di(540, 640, 1.2, B.hp, .1), ['Abang ojol', 'Temanmu', 'Paket']),
      jawab('Temanmu.', 'Posisi sekarang: masih handukan.', () => { orang(540, 1400, 1, 'raka', { rasa: 'senang', lirik: 1, t: .5 }); }),
      soal('Kalimat 2', '"Nggak usah, Ibu nggak pengin."', () => orang(540, 1010, .62, 'ibu', { potong: 1, rasa: 'biasa', lirik: 1, t: .5 }), ['Ibu, jujur', 'Ibu, sambil lihat harganya', 'Ibu, sambil nengok tiga kali']),
      jawab('B dan C.', 'Kalau nengoknya tiga kali, beliin aja.', () => orang(540, 1400, 1, 'ibu', { rasa: 'senang', lirik: 1, t: .5 })),
      soal('Kalimat 3', '"Ini terakhir, janji."', () => di(540, 740, 1.1, () => HALUS.ALAT.JAJAN.esteh()), ['Kamu, soal es kopi', 'Kamu, soal checkout', 'Kamu, soal mantan']),
      jawab('Kamu.', 'Dari tadi semua pilihannya juga kamu.', () => orang(540, 1400, 1, 'dinda', { rasa: 'kaget', t: .5 })),
      soal('Kalimat 4', '"Terserah."', () => orang(540, 1010, .62, 'dinda', { potong: 1, rasa: 'biasa', lirik: -1, t: .5 }), ['Artinya terserah', 'Artinya bukan itu', 'Jangan dijawab']),
      jawab('C.', 'Yang sudah menikah langsung lewat ke gambar berikutnya.', () => orang(540, 1400, 1, 'raka', { rasa: 'takut', t: .5 })),
      besar('tebak', 'Tulis satu kalimat. Biar yang lain nebak siapa yang ngomong.', 'Jangan sebut nama. Orangnya mungkin baca.')],
      'Kamu benar berapa dari empat?\n\nGiliran kamu: tulis satu kalimat khas orang di rumah atau di tongkronganmu, biar yang lain nebak siapa yang ngomong.', '"Lima menit lagi sampai." Siapa yang ngomong? Tulis satu kalimat khas orang rumahmu, biar yang lain nebak.'),

    pos('p-sabun', 'keluarga', 'Cuma beli sabun', [
      sampul(K, '"Kita cuma beli sabun, ya"', () => { orang(330, 1390, .92, 'dinda', { rasa: 'senang', lirik: 1, t: .5 }); orang(740, 1390, .92, 'raka', { rasa: 'senang', lirik: -1, t: 1.4 }); di(540, 1240, .85, () => B.troli(8)); }),
      adegan(K, { n: 'Pukul 16.00. Rencananya jelas.', o: [['dinda', 320, { rasa: 'senang', lirik: 1, mulut: .3 }], ['raka', 780, { rasa: 'senang', lirik: -1 }]], b: [['"Masuk, ambil sabun, keluar."', 420, 400, 760, 320]] }),
      adegan(K, { n: 'Pukul 16.04.', o: [['dinda', 300, { rasa: 'kaget', lirik: 1, mulut: .3 }, 1, 1350]], f: () => di(740, 1130, 1.25, () => B.troli(2)), b: [['"Eh, ini beli dua gratis satu."', 400, 380, 700, 300]] }),
      adegan(K, { n: 'Pukul 16.20.', o: [['raka', 300, { rasa: 'biasa', lirik: 1, mulut: .3 }, 1, 1350]], f: () => di(740, 1130, 1.25, () => B.troli(5)), b: [['"Kita butuh ember nggak, sih?"', 400, 380, 700, 300]] }),
      adegan(K, { n: 'Pukul 16.21.', o: [['dinda', 330, { rasa: 'senang', lirik: 1, mulut: .4 }, 1, 1350]], f: () => di(760, 1140, 1.2, B.ember), b: [['"Butuh. Buat naruh belanjaan ini."', 430, 380, 760, 330]] }),
      adegan(K, { n: 'Pukul 17.05. Empat belas barang.', o: [['reporter', 540, { rasa: 'senang', mulut: .4 }]], f: () => { meja(1190, '#2f7a6f'); di(800, 1080, .7, () => B.troli(8)); }, b: [['"Ada tambahan lagi, Kak?"', 440, 420, 760, 540]] }),
      adegan(K, { n: 'Pukul 18.00. Di rumah.', malam: 1, o: [['dinda', 320, { rasa: 'biasa', lirik: 1 }], ['raka', 780, { rasa: 'biasa', lirik: -1 }]], b: [['"Sabunnya mana?"', 420, 420, 600, 320]] }),
      adegan(K, { malam: 1, o: [['dinda', 320, { rasa: 'kaget', lirik: 1 }], ['raka', 780, { rasa: 'kaget', lirik: -1 }]], b: [['"…"', 540, 520, 400]] }),
      adegan(K, { n: 'Malam itu, kami mandi pakai sabun cuci piring.', malam: 1, d: () => { di(540, 880, 1.9, () => { blok(-60, -90, 120, 210, 26, '#7ccf5a'); blok(-26, -136, 52, 50, 8, '#fff'); blok(-60, -20, 120, 80, 0, '#fff'); t('jeruk nipis', 0, 32, TANGAN(28), '#4c8a34', 'center'); }); } }),
      besar(K, 'Belanja apa yang niatnya satu, pulangnya sekeranjang?', 'Besok kami ke sana lagi. Cuma beli sabun.', () => di(540, 1010, 1.3, B.sabun))],
      'Masuk, ambil sabun, keluar. Sederhana.\n\nBarang apa yang niatnya mau dibeli, tapi justru itu yang lupa?', '"Masuk, ambil sabun, keluar." Pulangnya bawa 14 barang. Sabunnya lupa. Kamu pernah lupa beli apa?'),

    pos('p-kado', 'keluarga', 'Kado bungkus koran', [
      sampul(C, 'Kado yang dibungkus koran', () => di(540, 980, 1.8, B.kado)),
      adegan(C, { n: 'Tahun pertama menikah, kami sepakat: ulang tahun nggak usah pakai kado.', o: [['dinda', 330, { rasa: 'senang', lirik: 1 }, .95, 1360], ['raka', 760, { rasa: 'senang', lirik: -1 }, .95, 1360]] }),
      adegan(C, { n: '"Lagi hemat," kata kami, kompak.', o: [['dinda', 330, { rasa: 'biasa', lirik: -1 }, .95, 1360], ['raka', 760, { rasa: 'biasa', lirik: 1 }, .95, 1360]] }),
      adegan(C, { n: 'Malamnya, dia bawa kotak dibungkus koran.', malam: 1, o: [['raka', 540, { rasa: 'senang', kiri: [40, 130], kanan: [-40, 130] }]], f: () => di(540, 1210, .95, B.kado) }),
      adegan(C, { malam: 1, o: [['dinda', 330, { rasa: 'marah', lirik: 1, mulut: .5 }, .95, 1360], ['raka', 760, { rasa: 'senang', lirik: -1 }, .95, 1360]], b: [['"Kan kita udah janji!"', 380, 380, 700, 330, 110], ['"Buka dulu."', 760, 600, 500, 760]] }),
      adegan(C, { n: 'Isinya: sakelar lampu.', malam: 1, d: () => di(540, 850, 2.1, B.saklar) }),
      adegan(C, { n: 'Lampu dapur kami sudah berkedip tiga bulan. Malam itu, dia pasang. Terang.', d: () => di(540, 700, 1, () => B.lampu(1)), o: [['dinda', 330, { rasa: 'senang', lirik: 1 }, .9, 1400], ['raka', 760, { rasa: 'senang', lirik: -1 }, .9, 1400]] }),
      adegan(C, { n: 'Aku diam sebentar. Terus buka lemari, ngeluarin kotak yang aku sembunyiin.', o: [['dinda', 540, { rasa: 'senang', lirik: 1, kiri: [40, 130], kanan: [-40, 130] }]], f: () => di(540, 1210, .95, B.kado) }),
      adegan(C, { n: 'Isinya: obeng.', d: () => di(540, 860, 1.9, B.obeng, .5) }),
      besar(C, 'Hadiah paling romantis yang nggak kelihatan romantis, apa?', 'Punya kami: lampu dapur.')],
      'Janji nggak usah pakai kado. Dua-duanya melanggar.\n\nCerita rekaan. Tapi pasti ada yang pernah dapat hadiah "aneh" yang ternyata paling diingat. Ceritain punyamu.', 'Janji nggak usah pakai kado. Dua-duanya melanggar. Hadiah paling romantis yang nggak kelihatan romantis, apa?'),

    pos('p-receh', 'keluarga', 'Tebak-tebakan bapak-bapak', [
      sampul('tebak', 'Tebakan receh bapak-bapak', () => orang(540, 1400, 1.08, 'bapak', { rasa: 'senang', mulut: .7, t: .5, kiri: [-40, -60], kanan: [40, -60] })),
      ...[['Sayur apa yang paling dingin?', 'Kembang cold.', 'Belum selesai. Bapak baru pemanasan.', 'biasa'], ['Ikan apa yang suka berhenti?', 'Ikan pause.', 'Tolong jangan ada yang ketawa. Nanti Bapak lanjut.', 'biasa'], ['Kota apa yang isinya bapak-bapak?', 'Purwodaddy.', 'Satu orang ketawa. Bapak jadi semangat.', 'kaget'], ['Bank apa yang nggak bisa buat nabung?', 'Bank-un tidur.', 'Yang ini Bapak mikirnya dari subuh.', 'sedih']].flatMap(([q, a, k, r], i) => [
        { ...soal('Tebakan ' + (i + 1), q, () => { orang(330, 1390, 1, 'bapak', { rasa: 'senang', mulut: .5, lirik: 1, t: .5 }); orang(800, 1390, .9, 'dinda', { rasa: 'biasa', lirik: -1, t: .5 }); }) },
        jawab(a, k, () => { orang(330, 1390, 1, 'bapak', { rasa: 'senang', mulut: 1, t: .5, kiri: [-20, -80] }); orang(800, 1390, .9, 'dinda', { rasa: r, lirik: r === 'biasa' ? -1 : 0, t: .5 }); })]),
      besar('tebak', 'Kirim satu tebakan yang lebih receh dari ini.', 'Yang bikin orang serumah diam, menang.')],
      'Diam-diam semua ini bakal kamu pakai lagi besok.\n\nTulis satu tebakan yang lebih receh. Yang bikin orang serumah diam, menang.', 'Sayur apa yang paling dingin? Geser. Terus tulis satu tebakan yang lebih receh dari punya Bapak.'),

    pos('p-pembeli', 'usaha', '"Aku tanya suami dulu ya, Kak"', [
      sampul(K, '"Aku tanya suami dulu, ya"', () => { orang(540, 1400, 1.08, 'dinda', { rasa: 'takut', t: .5, kanan: PEGANG }); di(722, 1163, .8, B.hp); }),
      obrolan(['k', 'Kak, jilbabnya ready?'], ['s', 'Ready, Kak!'], ['k', 'Warna merah ada?'], ['s', 'Ada, Kak.'])({ rasa: 'senang', kanan: PEGANG }),
      obrolan(['k', 'Kalau biru?'], ['s', 'Ada juga, Kak.'], ['k', 'Kalau hijau?'], ['s', 'Ada semua, Kak.'])({ rasa: 'biasa', lirik: 1, kanan: PEGANG }),
      obrolan(['k', 'Boleh fotoin semuanya?'], ['s', '(24 foto)'], ['k', 'Bagus semua. Aku tanya suami dulu, ya, Kak'])({ rasa: 'kaget', kanan: PEGANG }),
      obrolan(['w', 'Tiga hari kemudian'], ['k', 'Kak'], ['s', 'Iya, Kak!!'], ['k', 'Kata suami terserah'])({ malam: 1, rasa: 'senang', kanan: PEGANG }),
      obrolan(['s', 'Jadi mau yang mana, Kak?'], ['k', 'Menurut Kakak?'])({ malam: 1, rasa: 'sedih', kanan: PEGANG }),
      obrolan(['s', 'Merah cantik, Kak. Biru juga adem.'], ['k', 'Oke, aku ambil yang hitam'])({ malam: 1, rasa: 'kaget', kanan: PEGANG }),
      obrolan(['w', 'Dua hari kemudian'], ['k', 'Kak, jilbabnya bagus banget! Ibu-ibu pengajian mau pesan 40'])({ rasa: 'kaget', mulut: .8, kanan: PEGANG }),
      obrolan(['s', 'Alhamdulillah! Warna apa aja, Kak?'], ['k', 'Aku tanya mereka dulu, ya'])({ rasa: 'senang', lirik: 1, kanan: PEGANG }),
      besar(K, 'Buat semua yang jualan: sabarmu nggak ada di daftar harga.', 'Chat pembeli paling ajaib yang pernah kamu terima, apa?')],
      'Dua puluh empat foto, tiga hari menunggu, satu jilbab hitam. Lalu datang rezeki 40 biji.\n\nObrolannya rekaan, sabarnya beneran.\n\nChat pembeli paling ajaib yang pernah kamu terima, apa?', '24 foto, tiga hari menunggu, satu jilbab hitam. Buat yang jualan: chat pembeli paling ajaib yang pernah kamu terima, apa?'),
  ];
  HALUS.KONTEN.unshift(...DAFTAR);
  HALUS.CERITA = { B, ISI, di, rata }; // dipakai juga oleh promosi-rencana.js
})();
