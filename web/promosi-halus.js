// Postingan halus untuk promosi.html: cerita sehari-hari, tanpa fitur dan tanpa tautan. Nama aplikasi hanya kecil di gambar terakhir.
// Tiap gambar dirancang di bidang 1080 x 1350, lalu ditaruh di tengah ukuran yang dipilih; latarnya memenuhi seluruh gambar.
let g; // kanvas yang sedang digambar, dipakai juga oleh promosi-tokoh.js
const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const HALUS = (() => {
  const TANGAN = px => `400 ${px}px "Patrick Hand", cursive`, KETIK = (px, b = 400) => `${b} ${px}px "Courier Prime", monospace`, BUKU = (px, b = 400, m = '') => `${m} ${b} ${px}px "Newsreader", serif`, BIASA = (px, b = 600) => `${b} ${px}px "Plus Jakarta Sans", sans-serif`;
  const t = (isi, x, y, font, warna, rata = 'left') => { g.font = font; g.fillStyle = warna; g.textAlign = rata; g.fillText(isi, x, y); g.textAlign = 'left'; };
  const pecahBaris = (isi, w) => isi.split('\n').flatMap(p => { const b = []; let k = ''; p.split(' ').forEach(z => { const c = k ? k + ' ' + z : z; if (k && g.measureText(c).width > w) { b.push(k); k = z; } else k = c; }); return b.concat(k); });
  /** Paragraf; baris diratakan supaya tidak ada satu kata sendirian. Hasil: y setelah paragraf. */
  const par = (isi, x, y, w, font, tinggi, warna, rata = 'left') => { g.font = font; let b = pecahBaris(isi, w); for (let l = w - 20; l > w * .55; l -= 20) { const c = pecahBaris(isi, l); if (c.length > b.length) break; b = c; } b.forEach((s, i) => t(s, x, y + i * tinggi, font, warna, rata)); return y + b.length * tinggi; };
  const blok = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const bayangan = (f, b = 40, dy = 16, a = .22) => { g.save(); g.shadowColor = `rgba(30,15,10,${a})`; g.shadowBlur = b; g.shadowOffsetY = dy; f(); g.restore(); };
  const putar = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); f(); g.restore(); };
  const bintik = (x, y, w, h, n, c) => { g.fillStyle = c; for (let i = 0, a = 7; i < n; i++) { a = (a * 16807) % 2147483647; const p = a % w; a = (a * 16807) % 2147483647; g.fillRect(x + p, y + a % h, 2, 2); } };
  const HITAM = '#2b2420';

  // ---------- Struk ----------
  function struk(kepala, kecil, isi, akhir) {
    putar(540, 675, -.018, () => {
      const w = 760, h = 1190, x = -w / 2, y = -h / 2;
      bayangan(() => bentuk('#fffdf7', () => { g.moveTo(x, y + 16); for (let i = 0; i < 22; i++) { g.lineTo(x + (i + .5) * w / 22, y); g.lineTo(x + (i + 1) * w / 22, y + 16); } g.lineTo(x + w, y + h - 16); for (let i = 22; i > 0; i--) { g.lineTo(x + (i - .5) * w / 22, y + h); g.lineTo(x + (i - 1) * w / 22, y + h - 16); } }));
      bintik(x, y + 20, w, h - 40, 260, 'rgba(90,70,50,.10)');
      t(kepala, 0, y + 128, KETIK(62, 700), HITAM, 'center'); let b = par(kecil, 0, y + 184, 600, KETIK(32), 42, '#6d6259', 'center') + 14;
      const putus = q => { g.save(); g.strokeStyle = '#8f857b'; g.lineWidth = 3; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(x + 60, q); g.lineTo(x + w - 60, q); g.stroke(); g.restore(); };
      putus(b); b += 74;
      isi.forEach(s => { const z = s ? par(s, x + 60, b, 560, KETIK(42), 52, HITAM) : b + 62; if (s) t('0', x + w - 60, b, KETIK(42), HITAM, 'right'); else { g.fillStyle = '#b8aea3'; g.fillRect(x + 60, b, w - 120, 3); } b = z + 36; });
      putus(b - 18); t('TOTAL', x + 60, b + 54, KETIK(50, 700), HITAM); par(akhir, 0, b + 146, 660, TANGAN(74), 74, '#b0452a', 'center');
    });
  }
  const meja = c => (L, T) => { g.fillStyle = c; g.fillRect(0, 0, L, T); g.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < L; i += 120) g.fillRect(i, 0, 60, T); for (let i = 0; i < T; i += 120) g.fillRect(0, i, L, 60); };
  const polos = c => (L, T) => { g.fillStyle = c; g.fillRect(0, 0, L, T); };

  // ---------- Kamus ----------
  const kertas = (L, T) => { g.fillStyle = '#f4ecdc'; g.fillRect(0, 0, L, T); bintik(0, 0, L, T, 900, 'rgba(110,80,40,.12)'); const l = g.createLinearGradient(0, 0, 130, 0); l.addColorStop(0, 'rgba(90,60,30,.25)'); l.addColorStop(1, 'rgba(90,60,30,0)'); g.fillStyle = l; g.fillRect(0, 0, 130, T); };
  function entri(huruf, kata, eja, jenis, satu, dua) {
    g.translate(0, 110); t(huruf, 960, 130, BUKU(40), '#8a7a66', 'right'); g.fillStyle = '#c9b99f'; g.fillRect(120, 160, 840, 2);
    let y = par(kata, 120, 330, 840, BUKU(118, 600), 116, HITAM) - 30; t(eja, 120, y + 10, BUKU(42), '#8a7a66'); g.font = BUKU(42); t(jenis, 120 + g.measureText(eja).width + 24, y + 10, BUKU(42, 400, 'italic'), '#8a7a66');
    y += 130; t('1', 120, y, BUKU(50, 600), '#8a7a66'); y = par(satu, 180, y, 770, BUKU(50), 66, '#5d5348') + 56;
    g.font = BUKU(62, 500); const n = pecahBaris(dua, 770), lb = Math.max(...n.map(z => g.measureText(z).width)); blok(164, y - 62, lb + 32, n.length * 80 + 6, 8, 'rgba(255,214,79,.55)'); t('2', 120, y, BUKU(50, 600), '#8a7a66'); par(dua, 180, y, 770, BUKU(62, 500), 80, HITAM);
  }

  // ---------- Catatan HP ----------
  function catatan(judul, jam, daftar, kaki) {
    t('‹', 70, 120, BIASA(76, 500), '#d99a1c'); t('Catatan', 108, 114, BIASA(38), '#d99a1c'); t(jam, 540, 214, BIASA(29, 500), '#9b9a96', 'center');
    let y = par(judul, 80, 314, 920, BIASA(66, 800), 80, '#1e1d1b') + 40;
    daftar.forEach(([cek, a, b]) => {
      g.lineWidth = 5; if (cek) { bulat(108, y - 14, 28, 28, '#f0b429'); garis([[95, y - 14], [105, y - 4], [122, y - 25]], 6, '#fff'); } else { g.strokeStyle = '#c5c3bd'; g.beginPath(); g.arc(108, y - 14, 26, 0, 7); g.stroke(); }
      let z = par(a, 168, y, 830, BIASA(45, 700), 58, '#1e1d1b'); if (b) z = par(b, 168, z - 4, 830, BIASA(37, 500), 50, '#77746d'); y = z + 48;
    });
    if (kaki) par(kaki, 80, y + 24, 900, BIASA(43, 500), 62, '#1e1d1b');
  }

  // ---------- Wajah sepanjang bulan ----------
  function panel(isi) {
    isi.forEach(([tgl, kata, siapa, rasa, warna, lirik, mulut], i) => {
      const x = 40 + (i % 2) * 508, y = 206 + Math.floor(i / 2) * 530, w = 492, h = 514;
      g.save(); g.beginPath(); g.roundRect(x, y, w, h, 26); g.clip(); g.fillStyle = warna; g.fillRect(x, y, w, h);
      orang(x + w / 2, y + h + 66, .92, siapa, { rasa, lirik, mulut, t: .4 + i }); g.restore();
      blok(x + 20, y + 20, 104, 56, 28, HITAM); t(tgl, x + 72, y + 60, BIASA(34, 800), '#fff', 'center');
      g.font = TANGAN(47); const b = pecahBaris(kata, 400), th = b.length * 50 + 26, lw = Math.max(...b.map(s => g.measureText(s).width)) + 48; blok(x + w / 2 - lw / 2, y + h - th - 18, lw, th, 20, '#fff'); b.forEach((s, k) => t(s, x + w / 2, y + h - th - 18 + 52 + k * 50, TANGAN(47), HITAM, 'center'));
    });
  }

  // ---------- Jajanan ----------
  const JAJAN = {
    lilin() { putar(0, 0, .25, () => { blok(-34, -110, 68, 220, 34, '#f28aa5'); blok(-18, -92, 14, 170, 7, 'rgba(255,255,255,.55)'); garis([[-20, -112], [20, -128]], 9, '#fff'); garis([[-22, -128], [22, -108]], 9, '#fff'); }); },
    permen() { putar(0, 0, -.2, () => { bentuk('#e2483d', () => { g.moveTo(-58, 0); g.lineTo(-124, -50); g.lineTo(-108, 0); g.lineTo(-124, 50); }); bentuk('#e2483d', () => { g.moveTo(58, 0); g.lineTo(124, -50); g.lineTo(108, 0); g.lineTo(124, 50); }); blok(-74, -52, 148, 104, 40, '#f7c948'); garis([[-30, -48], [-44, 48]], 16, '#e2483d'); garis([[14, -50], [0, 50]], 16, '#e2483d'); garis([[54, -40], [42, 42]], 16, '#e2483d'); }); },
    kerupuk() { bentuk('#f6e3b8', () => { for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, r = 98 + Math.sin(a * 9) * 11; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }); for (let i = 0; i < 4; i++) { g.strokeStyle = '#e2c584'; g.lineWidth = 9; g.beginPath(); for (let k = 0; k <= 80; k++) { const a = k / 80 * 6.283, r = 18 + i * 21 + Math.sin(a * 7 + i) * 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } },
    kelereng() { [[-52, 34, 48, '#d8f0fb', '#3f8fc4'], [50, 44, 42, '#d9f4de', '#3f8f57'], [6, -48, 52, '#ffe9c4', '#d9713a']].forEach(([x, y, r, a, b]) => { bulat(x, y, r, r, b); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); bentuk(a, () => { g.moveTo(x - r, y + 8); g.quadraticCurveTo(x, y - r * 1.1, x + r, y - 4); g.quadraticCurveTo(x, y - r * .2, x - r, y + 8); }); g.restore(); bulat(x - r * .35, y - r * .45, r * .2, r * .15, '#fff'); }); },
    kremes() { putar(0, 0, .08, () => { blok(-80, -106, 160, 212, 8, '#2f9e6b'); for (let i = 0; i < 10; i++) { blok(-80 + i * 16, -114, 9, 16, 2, '#247d54'); blok(-80 + i * 16, 98, 9, 16, 2, '#247d54'); } blok(-58, -66, 116, 56, 12, '#f7c948'); t('MI KREMES', 0, -30, BIASA(18, 800), '#7a2413', 'center'); for (let i = 0; i < 6; i++) garis([[-48 + i * 17, 20 + (i % 2) * 14], [-36 + i * 17, 44], [-46 + i * 17, 66]], 8, '#f3dc9a'); }); },
    esteh() { garis([[10, -60], [46, -144]], 12, '#e2483d'); bentuk('rgba(255,255,255,.75)', () => { g.moveTo(-30, -92); g.lineTo(30, -92); g.quadraticCurveTo(98, 0, 70, 104); g.quadraticCurveTo(0, 126, -70, 104); g.quadraticCurveTo(-98, 0, -30, -92); }); bentuk('#b8622a', () => { g.moveTo(-68, -8); g.quadraticCurveTo(0, 12, 68, -8); g.quadraticCurveTo(80, 60, 62, 96); g.quadraticCurveTo(0, 114, -62, 96); g.quadraticCurveTo(-80, 60, -68, -8); }); blok(-34, 14, 32, 32, 7, 'rgba(255,255,255,.4)'); blok(12, 36, 30, 30, 7, 'rgba(255,255,255,.4)'); garis([[-34, -92], [34, -88]], 13, '#e2483d'); },
  };
  const uangKertas = (x, y, r, c, c2, n) => putar(x, y, r, () => { bayangan(() => blok(-250, -118, 500, 236, 10, c), 26, 10); g.strokeStyle = c2; g.lineWidth = 5; g.strokeRect(-226, -94, 452, 188); bulat(70, 0, 66, 72, c2); bulat(70, -4, 44, 50, c); t(n, -196, 30, BIASA(76, 800), c2); garis([[-250, 40], [-120, 24], [-60, 118]], 3, 'rgba(0,0,0,.12)'); });

  // ---------- Obrolan malam ----------
  function gelas(x, y, isi, uap, c) {
    if (uap) [-26, 18].forEach((d, i) => { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + d, y - 118); g.bezierCurveTo(x + d - 26, y - 150, x + d + 26, y - 172 - i * 12, x + d, y - 208 - i * 14); g.stroke(); });
    g.strokeStyle = c; g.lineWidth = 22; g.beginPath(); g.arc(x + 88, y - 6, 40, -1.4, 1.4); g.stroke(); blok(x - 92, y - 96, 184, 200, [16, 16, 54, 54], c); blok(x - 74, y - 80, 148, 62, 10, 'rgba(40,20,10,.25)'); if (isi > 0) blok(x - 74, y - 18 - 62 * isi, 148, 62 * isi, isi > .9 ? 10 : [0, 0, 10, 10], '#8a4a22');
  }
  function tanya(no, isi, warna) {
    putar(540, 520, no % 2 ? -.014 : .014, () => { bayangan(() => blok(-420, -400, 840, 800, 34, '#fffaf0')); t(no + ' dari 5', 0, -300, TANGAN(44), '#a08d78', 'center'); g.font = TANGAN(86); const n = pecahBaris(isi, 700).length; par(isi, 0, 30 - (n - 1) * 45, 700, TANGAN(86), 90, HITAM, 'center'); });
    const sisa = 1 - (no - 1) * .24; gelas(420, 1150, sisa, no < 4, warna); gelas(660, 1150, Math.max(0, sisa - .08), no < 3, '#f5e6cf');
  }

  // ---------- Warung ----------
  const langit = (a, b, bintang) => (L, T) => { const l = g.createLinearGradient(0, 0, 0, T); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, L, T); if (bintang) for (let i = 0, z = 11; i < 46; i++) { z = (z * 16807) % 2147483647; const x = z % L; z = (z * 16807) % 2147483647; const y = z % (T * .55); if (y < T / 2 - 600 || y > T / 2 - 260) bulat(x, y, 3, 3, 'rgba(255,255,255,.6)'); } g.fillStyle = 'rgba(40,28,24,.55)'; g.fillRect(0, T / 2 + 545, L, T); };
  function warung(jam, kata, o) {
    t(jam, 90, 190, BIASA(112, 800), o.teks); par(kata, 90, 278, 900, TANGAN(62), 68, o.teks);
    const y = 620; blok(130, y + 60, 820, 600, 0, o.lampu ? '#8a5a35' : '#b98a5e'); blok(170, y + 100, 740, 330, 0, o.lampu ? '#f6cf84' : '#ead2a4');
    if (o.lampu) { garis([[540, y + 60], [540, y + 130]], 5, '#3a2a20'); const l = g.createRadialGradient(540, y + 150, 10, 540, y + 150, 330); l.addColorStop(0, 'rgba(255,244,200,.95)'); l.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = l; g.fillRect(170, y + 100, 740, 330); bulat(540, y + 150, 24, 28, '#fffbe6'); }
    blok(190, y + 210, 180, 12, 0, '#7a4c2b'); [['#d9573f', 206], ['#f0b429', 262], ['#4c9d63', 318]].forEach(([c, x]) => { blok(x, y + 150, 42, 60, 8, c); blok(x + 4, y + 140, 34, 14, 4, '#fff'); });
    if (o.siapa) { g.save(); g.beginPath(); g.rect(170, y + 100, 740, 330); g.clip(); orang(o.x || 560, y + 560, .72, 'ibu', o.siapa); g.restore(); }
    if (o.panci) { blok(690, y + 330, 170, 100, [8, 8, 26, 26], '#7f8896'); blok(676, y + 318, 198, 20, 10, '#a5adb9'); [730, 780, 826].forEach((x, i) => { g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y + 304); g.bezierCurveTo(x - 24, y + 270, x + 24, y + 240, x, y + 200 + i * 8); g.stroke(); }); }
    if (o.piring) { bulat(730, y + 420, 74, 18, '#fff'); bulat(730, y + 404, 46, 26, '#fbf6e6'); bulat(752, y + 398, 18, 14, '#d9573f'); }
    if (o.tutup) { blok(170, y + 100, 740, 330, 0, '#8c97a6'); for (let i = 0; i < 9; i++) blok(170, y + 100 + i * 37, 740, 5, 0, '#6f7a8a'); putar(540, y + 270, -.04, () => { blok(-130, -50, 260, 100, 10, '#fffaf0'); t('TUTUP', 0, 20, BIASA(56, 800), '#b0452a', 'center'); }); }
    blok(110, y + 430, 860, 40, 6, '#6b4328'); blok(130, y + 470, 820, 190, 0, o.lampu ? '#a3683c' : '#c98f58'); for (let i = 1; i < 6; i++) blok(130 + i * 137, y + 470, 5, 190, 0, 'rgba(60,30,10,.25)');
    for (let i = 0; i < 9; i++) { const w = 100; blok(90 + i * w, y - 20, w, 110, [0, 0, 50, 50], i % 2 ? '#fff6e6' : '#d9573f'); } blok(80, y - 44, 920, 34, 8, '#7a4c2b');
  }

  // ---------- Surat izin ----------
  function izin(isi, cap) {
    putar(540, 675, .012, () => {
      bayangan(() => blok(-440, -580, 880, 1160, 6, '#fffdf6')); g.strokeStyle = '#3c4f8a'; g.lineWidth = 6; g.strokeRect(-406, -546, 812, 1092); g.lineWidth = 2; g.strokeRect(-392, -532, 784, 1064);
      t('SURAT IZIN', 0, -412, KETIK(80, 700), '#2c3b6e', 'center'); t('Nomor: 001/BOLEH/HARI-INI', 0, -356, KETIK(30), '#5a678f', 'center');
      let y = -262; isi.forEach(([a, b]) => { t(a, -340, y, KETIK(32), '#5a678f'); if (b) y = par(b, -340, y + 62, 690, TANGAN(60), 62, '#1f2a52') + 34; else { g.fillStyle = '#9aa5c6'; g.fillRect(-340, y + 74, 680, 3); y += 160; } });
      t('Tertanda,', 340, 372, KETIK(32), '#5a678f', 'right'); t('diri sendiri', 340, 450, TANGAN(64), '#1f2a52', 'right');
      if (cap) putar(-190, 400, -.2, () => { g.globalAlpha = .82; g.strokeStyle = '#c23a2b'; g.lineWidth = 9; g.beginPath(); g.roundRect(-170, -62, 340, 124, 18); g.stroke(); t('DIIZINKAN', 0, 20, BIASA(54, 800), '#c23a2b', 'center'); g.globalAlpha = 1; });
    });
  }

  const BINGO = ['Mi instan pakai telur, biar mewah', 'Buka aplikasi ojol, lalu ditutup lagi', 'Ngitung ulang, siapa tahu salah', 'Bilang "lagi diet"', 'Nemu 5 ribu di saku celana', 'Minum air putih dulu, siapa tahu cuma haus', 'Masak nasi dulu, lauknya nanti', 'Gratis ongkir, tapi tetap mahal', 'Nanya "tanggal berapa, sih?"'];
  const tengah = (isi, warna, y = 600, px = 104) => par(isi, 540, y, 880, TANGAN(px), px * 1.06, warna, 'center');

  // h: isi gambar untuk pembaca layar. l: latar. f: gambarnya.
  const KONTEN = [
    { id: 'h-struk', tema: 'keluarga', judul: 'Struk dari Ibu dan Bapak', slide: [
      { h: 'Struk Warung Ibu. Semua harganya nol, totalnya nggak pernah ditagih.', l: meja('#c4654a'), f: () => struk('WARUNG IBU', 'Buka 24 jam, sejak kamu lahir', ['Bangun paling pagi', 'Nungguin kamu pulang', 'Ngabisin sayur yang kamu sisain', 'Bilang "Ibu udah kenyang"', 'Nyebut nama kamu di doa'], 'nggak pernah ditagih') },
      { h: 'Struk Bengkel Bapak. Semua harganya nol, totalnya udah, nggak usah dipikirin.', l: meja('#4d7a8c'), f: () => struk('BENGKEL BAPAK', 'Terima segala keluhan', ['Nganter, padahal baru pulang', 'Ngecek ban motor kamu', 'Nyelipin uang bensin', 'Nanya "udah makan?"', 'Pura-pura nggak khawatir'], 'udah, nggak usah dipikirin') },
      { h: 'Struk kosong: tulis punyamu, lalu kirim ke orangnya.', l: meja('#7d8f5b'), f: () => struk('TERIMA KASIH', 'Tulis yang belum sempat kamu bilang', ['', '', '', '', ''], 'kirim ke orangnya, ya') }],
      isi: 'Kalau kasih sayang ada struknya, mungkin panjangnya nggak habis-habis.\n\nTapi totalnya selalu sama: nggak pernah ditagih.\n\nSatu hal kecil dari orang rumah yang belum sempat kamu bilang makasih, apa?',
      pendek: 'Kalau kasih sayang ada struknya, totalnya selalu sama: nggak pernah ditagih. Apa yang belum sempat kamu bilang makasih?' },
    { id: 'h-wajah', tema: 'muda', judul: 'Muka kita sepanjang bulan', slide: [
      { h: 'Muka kita sepanjang bulan. Tanggal 1: makan di mana kita? Tanggal 8: yang deket aja. Tanggal 17: masak, yuk. Tanggal 28: aku udah kenyang.', l: polos('#f7efe0'), f: () => { t('Muka kita sepanjang bulan', 540, 142, TANGAN(82), HITAM, 'center'); panel([['1', '"Makan di mana kita?"', 'raka', 'senang', '#f6d38b', 0, .5], ['8', '"Yang deket aja, deh."', 'raka', 'biasa', '#c9dcc0', 0], ['17', '"Masak, yuk."', 'raka', 'biasa', '#bcd3e4', 1], ['28', '"Aku udah kenyang."', 'raka', 'sedih', '#c9c2da', -1]]); } },
      { h: 'Temanmu yang bulan ini mau hemat. Tanggal 1: bulan ini aku hemat. Tanggal 3: ini kan diskon. Tanggal 12: hadiah buat diri sendiri. Tanggal 28: bulan depan aku hemat.', l: polos('#f7efe0'), f: () => { t('Temanmu yang mau hemat', 540, 142, TANGAN(82), HITAM, 'center'); panel([['1', '"Bulan ini aku hemat."', 'dinda', 'senang', '#c9dcc0', 0], ['3', '"Tapi ini kan diskon."', 'dinda', 'biasa', '#f6d38b', 1], ['12', '"Hadiah buat diri sendiri."', 'dinda', 'senang', '#f2bfa8', 0, .5], ['28', '"Bulan DEPAN aku hemat."', 'dinda', 'kaget', '#c9c2da', 0]]); } }],
      isi: 'Geser. Yang kedua pasti ada di grup kamu.\n\nKamu lagi di muka tanggal berapa hari ini?',
      pendek: 'Muka kita tanggal 1, 8, 17, dan 28. Kamu lagi di muka yang mana hari ini?' },
    { id: 'h-kamus', tema: 'keluarga', judul: 'Kamus bahasa orang tua', slide: [
      { h: 'Kamus Bahasa Orang Tua. Edisi soal uang.', l: polos('#23473f'), f: () => { g.strokeStyle = '#d9b36a'; g.lineWidth = 5; g.strokeRect(110, 110, 860, 1130); g.lineWidth = 2; g.strokeRect(130, 130, 820, 1090); par('Kamus Bahasa Orang Tua', 540, 470, 760, BUKU(142, 600), 146, '#f0d79c', 'center'); g.fillStyle = '#d9b36a'; g.fillRect(440, 950, 200, 3); t('edisi soal uang', 540, 1030, BUKU(56, 400, 'italic'), '#f0d79c', 'center'); } },
      { h: 'nggak usah: 1. jangan repot-repot. 2. Ibu senang kamu ingat.', l: kertas, f: () => entri('N', 'nggak usah', '/ng·gak u·sah/', 'ungkapan', 'Jawaban waktu kamu bilang mau kirim uang ke rumah.', 'Ibu senang kamu ingat.') },
      { h: 'ada kok: 1. uangnya cukup. 2. Nanti Bapak cariin.', l: kertas, f: () => entri('A', 'ada, kok', '/a·da kok/', 'ungkapan', 'Jawaban waktu kamu tanya uangnya cukup atau nggak.', 'Nanti Bapak cariin.') },
      { h: 'buat pegangan: 1. uang yang diselipkan waktu kamu pamit. 2. Ibu belum siap kamu berangkat.', l: kertas, f: () => entri('B', 'buat pegangan', '/bu·at pe·gang·an/', 'ungkapan', 'Uang yang diselipkan ke tangan waktu kamu pamit.', 'Ibu belum siap kamu berangkat lagi.') },
      { h: 'udah makan? 1. pertanyaan soal makan. 2. Bapak kangen.', l: kertas, f: () => entri('U', 'udah makan?', '/u·dah ma·kan/', 'kalimat tanya', 'Isi hampir semua telepon dari rumah.', 'Bapak kangen.') },
      { h: 'Kata apa yang paling sering kamu dengar di rumah?', l: kertas, f: () => { par('Kata apa yang paling sering kamu dengar di rumah?', 540, 520, 800, BUKU(92, 500), 106, HITAM, 'center'); t('Bantu isi halaman berikutnya.', 540, 1000, BUKU(48, 400, 'italic'), '#8a7a66', 'center'); } }],
      isi: 'Orang tua jarang bilang "kangen". Biasanya bilangnya "udah makan?"\n\nKalau kamu mau nambah satu kata ke kamus ini, kata apa? Tulis artinya juga, ya.',
      pendek: 'Orang tua jarang bilang "kangen". Biasanya bilangnya "udah makan?" Kata apa yang paling sering kamu dengar di rumah?' },
    { id: 'h-catatan', tema: 'muda', judul: 'Yang nggak jadi dibeli bulan ini', slide: [
      { h: 'Catatan HP: yang nggak jadi dibeli bulan ini. Sepatu lari, langganan film ketiga, casing baru. Es kopi belum dicentang.', l: polos('#fdfcf8'), f: () => catatan('Yang nggak jadi dibeli bulan ini', '23.48', [[1, 'Sepatu lari', 'Yang lama masih kuat dipakai lari dari kenyataan.'], [1, 'Langganan film yang ketiga', 'Nontonnya juga itu-itu lagi.'], [1, 'Casing baru', 'Yang lama masih nutup kok.'], [0, 'Es kopi', 'Ya masa ini juga.']]) },
      { h: 'Catatan HP: yang akhirnya dibeli. Tiket kereta pulang, kue kesukaan Ibu, martabak dua kotak.', l: polos('#fdfcf8'), f: () => catatan('Yang akhirnya dibeli', '23.51', [[1, 'Tiket kereta pulang', 'Dapat yang dekat jendela.'], [1, 'Kue yang Ibu suka', 'Nanti bilangnya "kebetulan lewat".'], [1, 'Martabak, dua kotak', 'Biar nggak ada yang ngalah.']]) },
      { h: 'Catatan HP: yang nggak ada harganya. Bunyi pagar dibuka, terus ada yang teriak dari dapur: eh, pulang!', l: polos('#fdfcf8'), f: () => catatan('Yang nggak ada harganya', '23.58', [], 'Bunyi pagar dibuka.\n\nTerus ada yang teriak dari dapur,\n"Eh, pulang!"') }],
      isi: 'Ditemukan di catatan HP seseorang, jam 23.48.\n\nTernyata bukan pelit. Lagi nabung buat pulang.\n\nApa yang terakhir kali nggak jadi kamu beli, dan kamu nggak nyesel?',
      pendek: 'Ternyata bukan pelit. Lagi nabung buat pulang. Apa yang terakhir kali nggak jadi kamu beli, dan kamu nggak nyesel?' },
    { id: 'h-jajan', tema: 'keluarga', judul: 'Dulu, dua ribu rasanya kaya raya', slide: [
      { h: 'Dulu, dua ribu rasanya kaya raya.', l: polos('#f2cf7a'), f: () => { par('Dulu, dua ribu rasanya kaya raya.', 540, 250, 860, TANGAN(136), 140, '#4a2a12', 'center'); uangKertas(470, 860, -.14, '#b9d4b0', '#4f8460', '1000'); uangKertas(620, 1050, .1, '#c9dcbf', '#4f8460', '1000'); } },
      { h: 'Daftar jajanan pulang sekolah: es lilin, permen karet, kerupuk, kelereng, mi kremes, es teh plastik.', l: polos('#f7efe0'), f: () => { t('Pulang sekolah, pilih:', 540, 140, TANGAN(84), '#4a2a12', 'center'); [['lilin', 'es lilin', '500'], ['permen', 'permen karet', '100'], ['kerupuk', 'kerupuk', '200'], ['kelereng', 'kelereng', '500'], ['kremes', 'mi kremes', '500'], ['esteh', 'es teh plastik', '500']].forEach(([k, n, h], i) => { const x = 50 + (i % 2) * 500, y = 200 + Math.floor(i / 2) * 350; blok(x, y, 480, 330, 28, ['#f6d0c0', '#d5e3c8', '#cfe0ec', '#f6dfa4', '#f6d0c0', '#d5e3c8'][i]); g.save(); g.translate(x + 240, y + 138); g.scale(.92, .92); JAJAN[k](); g.restore(); t(n, x + 32, y + 302, TANGAN(48), '#4a2a12'); t(h, x + 448, y + 302, TANGAN(48), '#b0452a', 'right'); }); t('harga menurut ingatan, beda sekolah beda tarif', 540, 1300, TANGAN(38), '#8a7258', 'center'); } },
      { h: 'Jajanan apa yang bikin kamu rela telat pulang?', l: polos('#e58f6c'), f: () => { tengah('Jajanan apa yang bikin kamu rela telat pulang?', '#3b1a0c', 500, 124); g.save(); g.translate(330, 1050); JAJAN.lilin(); g.restore(); g.save(); g.translate(540, 1060); JAJAN.kerupuk(); g.restore(); g.save(); g.translate(760, 1050); JAJAN.esteh(); g.restore(); } }],
      isi: 'Dua ribu, enam pilihan, satu keputusan yang rasanya penting sekali.\n\nPilih dua: es lilin, permen karet, kerupuk, kelereng, mi kremes, atau es teh plastik?\n\nTag teman sebangku yang dulu suka minta.',
      pendek: 'Dulu, dua ribu rasanya kaya raya. Pulang sekolah kamu pilih yang mana? Tag teman sebangku yang dulu suka minta.' },
    { id: 'h-bingo', tema: 'muda', judul: 'Bingo tanggal tua', slide: [
      { h: 'Bingo tanggal tua: ' + BINGO.join('; ') + '.', l: polos('#2f5d8a'), f: () => { t('BINGO TANGGAL TUA', 540, 140, BIASA(78, 800), '#fff', 'center'); t('Coret yang pernah kamu lakukan minggu ini', 540, 206, TANGAN(48), '#cfe0f0', 'center'); BINGO.forEach((s, i) => { const x = 50 + (i % 3) * 330, y = 250 + Math.floor(i / 3) * 346; blok(x, y, 320, 336, 18, i % 2 ? '#fff6e2' : '#f6d38b'); g.font = TANGAN(47); const n = pecahBaris(s, 270).length; par(s, x + 160, y + 184 - (n - 1) * 25, 270, TANGAN(47), 50, HITAM, 'center'); }); putar(210, 418, -.1, () => { g.strokeStyle = 'rgba(194,58,43,.85)'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, 142, 128, 0, .3, 6.35); g.stroke(); }); } },
      { h: 'Hasil bingo. 0 sampai 2: baru gajian, ya? 3 sampai 5: normal, kita semua di sini. 6 sampai 8: sini, makan mi bareng. 9: ini akun kedua kami, ya?', l: polos('#2f5d8a'), f: () => { t('Kamu kena berapa?', 540, 190, TANGAN(108), '#fff', 'center'); [['0–2', 'Baru gajian, ya?'], ['3–5', 'Normal. Kita semua di sini.'], ['6–8', 'Sini, makan mi bareng.'], ['9', 'Kamu nggak sendirian. Peluk jauh.']].forEach(([a, b], i) => { const y = 270 + i * 236; blok(70, y, 940, 212, 24, i % 2 ? '#fff6e2' : '#f6d38b'); t(a, 210, y + 134, BIASA(76, 800), '#2f5d8a', 'center'); g.font = TANGAN(62); const n = pecahBaris(b, 600).length; par(b, 350, y + 126 - (n - 1) * 32, 610, TANGAN(62), 64, HITAM); }); } }],
      isi: 'Yang ngaku kena nol, kami curiga.\n\nTulis angka kamu di komentar, terus kirim ke teman yang pasti kena sembilan.',
      pendek: 'Bingo tanggal tua. Kamu kena berapa? Kirim ke teman yang pasti kena sembilan.' },
    { id: 'h-ngobrol', tema: 'keluarga', judul: 'Lima pertanyaan buat malam minggu', slide: [
      { h: 'Lima pertanyaan buat malam minggu, sambil nunggu martabak.', l: (L, T) => { g.fillStyle = '#33294a'; g.fillRect(0, 0, L, T); g.fillStyle = '#271f3a'; g.fillRect(0, T / 2 + 500, L, T); }, f: () => { const l = g.createRadialGradient(900, 620, 20, 900, 620, 560); l.addColorStop(0, 'rgba(255,205,120,.6)'); l.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = l; g.fillRect(-600, -400, 2300, 2200); garis([[900, 640], [900, 1170]], 14, '#1c1530'); bentuk('#ffd98f', () => { g.moveTo(840, 520); g.lineTo(960, 520); g.lineTo(1010, 660); g.lineTo(790, 660); }); par('Lima pertanyaan buat malam minggu', 90, 200, 900, TANGAN(124), 122, '#fff3dc'); t('sambil nunggu martabak', 94, 424, TANGAN(60), '#e0b97c'); blok(80, 830, 800, 330, 60, '#a8493a'); g.save(); g.beginPath(); g.rect(0, 0, 1080, 1100); g.clip(); orang(320, 1210, .8, 'dinda', { rasa: 'senang', lirik: 1, t: .5 }); orang(620, 1210, .8, 'raka', { rasa: 'senang', lirik: -1, t: 1.4 }); g.restore(); blok(40, 1010, 900, 190, 50, '#c25a47'); } },
      ...[['Waktu kecil, apa yang pengin banget kamu beli, tapi nggak pernah bilang?', '#c7795a'], ['Siapa yang pertama kali ngajarin kamu soal uang?', '#6d8f74'], ['Barang murah apa yang sampai sekarang paling kamu sayang?', '#c9973f'], ['Kapan terakhir kali kamu pura-pura nggak apa-apa?', '#5f7d9c'], ['"Cukup" itu kayak apa, menurut kamu?', '#8c6a94']].map(([q, c], i) => ({ h: `${i + 1} dari 5: ${q}`, l: polos(c), f: () => tanya(i + 1, q, '#33294a') }))],
      isi: 'Nggak harus dijawab semua malam ini. Tehnya juga nggak buru-buru.\n\nSimpan dulu, buka lagi kalau obrolannya sudah habis di "terserah".\n\nNomor berapa yang paling pengin kamu tanyain?',
      pendek: 'Lima pertanyaan buat malam minggu, sambil nunggu martabak. Nomor berapa yang paling pengin kamu tanyain ke orangnya?' },
    { id: 'h-warung', tema: 'usaha', judul: 'Yang nggak kelihatan dari etalase', slide: [
      { h: 'Jam 03.40. Lampu dapur nyala duluan daripada ayam.', l: langit('#141a38', '#3a3f6b', 1), f: () => warung('03.40', 'Lampu dapur nyala lebih dulu daripada ayam.', { teks: '#fff3dc', lampu: 1, panci: 1, x: 500, siapa: { rasa: 'biasa', lirik: 1, t: .5 } }) },
      { h: 'Jam 06.15. Senyum buat pembeli pertama, padahal tidurnya cuma sebentar.', l: langit('#f3b48c', '#fbe3b8'), f: () => warung('06.15', 'Senyum buat pembeli pertama, padahal tidurnya cuma sebentar.', { teks: '#4a2a12', siapa: { rasa: 'senang', t: .5 } }) },
      { h: 'Jam 13.20. Makan siang sambil berdiri, tiga suap, terus ada yang manggil.', l: langit('#8cc4dc', '#d9eef2'), f: () => warung('13.20', 'Makan siang sambil berdiri. Tiga suap, terus ada yang manggil.', { teks: '#17384a', piring: 1, x: 480, siapa: { rasa: 'kaget', lirik: -1, t: .5 } }) },
      { h: 'Jam 21.05. Laku, Bu? Alhamdulillah.', l: langit('#1c2145', '#54406e', 1), f: () => warung('21.05', '"Laku, Bu?"\n"Alhamdulillah."', { teks: '#fff3dc', lampu: 1, siapa: { rasa: 'senang', t: .5 } }) },
      { h: 'Buat semua yang jualan: istirahat, ya. Besok lampunya nyala lagi.', l: langit('#0f1430', '#2c2f57', 1), f: () => warung('22.30', 'Buat semua yang jualan: istirahat, ya. Besok lampunya nyala lagi.', { teks: '#fff3dc', lampu: 1, tutup: 1 }) }],
      isi: 'Yang kelihatan cuma dagangannya. Jam 03.40-nya nggak ada yang lihat.\n\nBuat Ibu, Bapak, Kakak, dan siapa pun yang jualan: semoga hari ini laris, dan sempat duduk.\n\nTag orang yang warungnya selalu buka lebih pagi dari alarm Anda.',
      pendek: 'Yang kelihatan cuma dagangannya. Jam 03.40-nya nggak ada yang lihat. Tag orang yang warungnya selalu buka lebih pagi dari alarm Anda.' },
    { id: 'h-izin', tema: 'muda', judul: 'Surat izin buat diri sendiri', slide: [
      { h: 'Surat izin. Diberikan kepada: kamu. Boleh membeli: satu hal kecil yang bikin hari ini lebih ringan. Karena: udah kuat sampai hari ini. Tertanda, diri sendiri.', l: polos('#aebfd6'), f: () => izin([['Diberikan kepada', 'kamu, yang lagi baca ini'], ['Boleh membeli', 'satu hal kecil yang bikin hari ini lebih ringan'], ['Karena', 'udah kuat sampai hari ini']], 1) },
      { h: 'Surat izin kosong untuk diisi sendiri.', l: polos('#e3b7a5'), f: () => izin([['Diberikan kepada', ''], ['Boleh membeli', ''], ['Karena', '']], 0) }],
      isi: 'Kadang yang kita butuhkan cuma izin. Dari diri sendiri.\n\nGambar kedua kosong. Isi, terus kirim ke orang yang minggu ini paling butuh.',
      pendek: 'Kadang yang kita butuhkan cuma izin, dari diri sendiri. Gambar kedua kosong: isi, terus kirim ke orang yang paling butuh.' },
  ].map(k => ({ ...k, halus: 1 }));

  function lukis(s, L, T, ikon, akhir) {
    const c = document.createElement('canvas'); c.width = L; c.height = T; g = c.getContext('2d'); g.lineJoin = 'round';
    g.save(); s.l(L, T); g.restore();
    const k = Math.min(1, T / 1350); g.save(); g.translate((L - 1080 * k) / 2, (T - 1350 * k) / 2); g.scale(k, k); s.f(); g.restore();
    if (akhir) { const y = T > 1350 ? T / 2 + 740 : T - 34; g.font = BIASA(24, 700); const w = g.measureText('Dompet Keluarga').width + 40, x = (L - w) / 2; blok(x - 14, y - 26, w + 28, 40, 20, 'rgba(255,255,255,.82)'); g.drawImage(ikon, x, y - 20, 28, 28); t('Dompet Keluarga', x + 38, y + 3, BIASA(24, 700), '#3b3a36'); }
    return c;
  }
  return { KONTEN, lukis, ALAT: { t, par, pecahBaris, blok, bayangan, putar, polos, TANGAN, BIASA, HITAM, gelas, JAJAN }, FONT: [TANGAN(40), KETIK(40), KETIK(40, 700), BUKU(40), BUKU(40, 500), BUKU(40, 600), BUKU(40, 400, 'italic')] };
})();
