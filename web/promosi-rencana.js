// Semua gambar untuk promosi-2.html: 36 postingan tanpa tanggal, 5 musiman, dan 8 kartu story bulanan. Tiga rubrik, tiap rubrik satu warna dan satu gaya:
// cerita (film, toska tua), komedi (kuning emas), simpan (toska muda, kartu yang bisa disimpan). Semuanya dari warna ikon dan styles.css aplikasi.
// Menumpang mesin gambar promosi-halus.js (bidang 1080 x 1350) serta tokoh dan benda yang sudah ada.
const SIAP = (() => {
  const { t, par, blok, bayangan, BIASA } = HALUS.ALAT, { B, ISI, di, rata } = HALUS.CERITA;
  const JUDUL = (px, b = 800) => `${b} ${px}px "Bricolage Grotesque", sans-serif`; HALUS.FONT.push(JUDUL(40), JUDUL(40, 600), BIASA(40, 500), BIASA(40, 600), BIASA(40, 700), BIASA(40, 800));
  const W = { coba: { utama: '#0e7c86', tulis: '#ffffff', aksen: '#ffe0a0' }, cerita: { utama: '#0b4f55', tulis: '#fff3dc', aksen: '#ffc65c' }, komedi: { utama: '#f5a524', tulis: '#062a2e', aksen: '#0b4f55' }, simpan: { utama: '#cdebec', tulis: '#062a2e', aksen: '#0b5f67' } };
  /** Tiap putaran 12 minggu memakai warna dasar baru, supaya tayang ulang tidak terlihat sama. */
  const PUTARAN = { coba: ['#0e7c86', '#1f7a5c', '#083f45', '#0e7c86'], cerita: ['#0b4f55', '#062a2e', '#0b666f', '#14554a'], komedi: ['#f5a524', '#ffc65c', '#7fcaa8', '#4cc9d1'], simpan: ['#cdebec', '#d3f0e0', '#fff0d2', '#e2eeef'] };
  const warnai = n => Object.keys(W).forEach(r => { W[r].utama = PUTARAN[r][n % 4]; });
  const penuh = c => (L, T) => { g.fillStyle = W[c] ? W[c].utama : c; g.fillRect(0, 0, L, T); };
  const rupiah = n => 'Rp' + n.toLocaleString('id-ID');
  const tokoh = (k, x, y, s, o = {}) => orang(x, y, s, k, { t: .5, ...o });

  // ---------- Tata letak bersama ----------
  /** Sampul: nama rubrik, judul besar rata kiri, gambar menembus tepi bawah. */
  const sampul = (r, label, judul, f, px = 132) => ({ h: `${label}. ${judul}`, l: penuh(r), f: () => { f(); t(label, 80, 126, JUDUL(44, 600), W[r].aksen); par(judul, 76, 136 + px, 940, JUDUL(px), px * .98, W[r].tulis); } });
  /** Kalimat besar, dipakai untuk penutup. */
  const besar = (r, teks, kecil, f, px = 116) => ({ h: teks + ' ' + (kecil || ''), l: penuh(r), f: () => { if (f) f(); const y = par(teks, 76, f ? 230 : 480, 930, JUDUL(px), px * 1.02, W[r].tulis); if (kecil) par(kecil, 80, y + 4, 860, BIASA(46, 600), 64, r === 'cerita' ? W.cerita.aksen : W[r].tulis); } });

  // ---------- Cerita: bingkai film, teks di bawah seperti takarir ----------
  const DINDING = { hangat: ['#7d5a2c', '#a67c40'], malam: ['#0a3a40', '#0f545c'], rumah: ['#2f6b66', '#4c8a83'], siang: ['#6fa9ae', '#93c4c7'], merah: ['#4f3216', '#765022'] };
  const film = (teks, dinding, f, siapa) => ({ h: (siapa ? siapa + ': ' : '') + teks, l: penuh('#041f22'), f: () => {
    g.save(); g.beginPath(); g.rect(-700, -600, 2480, 1550); g.clip(); const [a, b] = DINDING[dinding]; g.fillStyle = a; g.fillRect(-700, -600, 2480, 1550);
    const c = g.createRadialGradient(540, 330, 40, 540, 330, 760); c.addColorStop(0, b); c.addColorStop(1, a); g.fillStyle = c; g.fillRect(-700, -600, 2480, 1550); f(); g.restore();
    if (siapa) t(siapa, 80, 1038, BIASA(40, 700), W.cerita.aksen); par(siapa ? `"${teks}"` : teks, 80, siapa ? 1112 : 1056, 920, BIASA(56, 600), 74, '#fff');
  } });
  const meja = (y = 830, c = '#a8683f') => { blok(-700, y, 2480, 26, 0, c); blok(-700, y + 26, 2480, 900, 0, gelap(c, .8)); };
  const piring = x => { bulat(x, 850, 104, 24, '#e9e4da'); bulat(x, 844, 76, 15, '#fff'); bulat(x - 10, 832, 46, 22, '#fffaf0'); bulat(x + 34, 834, 24, 14, '#c9793f'); };
  const lampuGantung = x => { garis([[x, -620], [x, 90]], 6, '#05262a'); bentuk('#ffc65c', () => { g.moveTo(x - 34, 90); g.lineTo(x + 34, 90); g.lineTo(x + 92, 168); g.lineTo(x - 92, 168); }); const c = g.createRadialGradient(x, 180, 10, x, 180, 520); c.addColorStop(0, 'rgba(255,214,130,.42)'); c.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = c; g.fillRect(x - 520, -340, 1040, 1040); };
  const buku = (baris, sorot) => bayangan(() => { blok(-330, -330, 660, 700, 20, '#0e7c86'); blok(-306, -306, 612, 652, 8, '#fffdf6'); t('TGL', -270, -244, BIASA(28, 700), '#7d8798'); t('KELUAR', 6, -244, BIASA(28, 700), '#7d8798', 'center'); t('KE', 180, -244, BIASA(28, 700), '#7d8798'); for (let i = 0; i < baris; i++) { const y = -190 + i * 66; if (sorot) blok(166, y - 36, 118, 54, 10, '#ffd97a'); g.fillStyle = '#e4e0d4'; g.fillRect(-280, y + 26, 560, 2); t('03/0' + (i + 1), -270, y, BIASA(34, 600), '#062a2e'); t('750.000', 6, y, BIASA(34, 700), '#cc3a2e', 'center'); if (sorot) t('SRI', 184, y, BIASA(36, 800), '#062a2e'); else blok(184, y - 24, 90, 22, 8, '#c9cedb'); } });
  const kertas = (x, y, r, judul, isi, warna = '#cc3a2e') => di(x, y, 1, () => { bayangan(() => blok(-190, -230, 380, 460, 10, '#fffdf6')); t(judul, -150, -158, BIASA(36, 700), '#062a2e'); [0, 1, 2].forEach(i => blok(-150, -112 + i * 40, 300 - i * 50, 12, 6, '#dcd8cc')); t('Sisa', -150, 98, BIASA(30, 600), '#7d8798'); t(isi, -150, 158, JUDUL(56), warna); }, r);
  const layarHp = (x, y, s, atas, besarnya, bawah, warna = '#fff') => di(x, y, s, () => { bayangan(() => blok(-190, -350, 380, 700, 48, '#04181a')); blok(-172, -332, 344, 664, 34, warna); const tua = warna === '#fff' ? '#062a2e' : '#fff'; t(atas, 0, -196, BIASA(32, 600), tua, 'center'); t(besarnya, 0, -110, JUDUL(56), tua, 'center'); if (bawah) bawah(); });
  const panggilan = () => { bulat(-80, 210, 50, 50, '#e0474c'); bulat(80, 210, 50, 50, '#35a86b'); };

  const jaket = () => { garis([[540, -100], [540, 110]], 12, '#05262a'); garis([[330, 190], [540, 110], [750, 190]], 16, '#c9a36a'); bentuk('#3d6be0', () => { g.moveTo(420, 170); g.quadraticCurveTo(540, 230, 660, 170); g.lineTo(800, 260); g.lineTo(850, 720); g.lineTo(750, 736); g.lineTo(722, 460); g.lineTo(730, 960); g.lineTo(350, 960); g.lineTo(358, 460); g.lineTo(330, 736); g.lineTo(230, 720); g.lineTo(280, 260); }); garis([[540, 214], [540, 960]], 8, '#2c51b4'); di(640, 612, .52, () => buku(7), .12); blok(560, 640, 160, 190, 18, '#3560d0'); garis([[566, 648], [714, 648]], 8, '#2c51b4'); };
  const bocor = () => { bentuk('#062a2e', () => { g.moveTo(-700, -600); g.lineTo(1780, -600); g.lineTo(1780, 210); g.lineTo(540, 20); g.lineTo(-700, 210); }); for (let i = -6; i < 16; i++) garis([[i * 120, -200], [i * 120 + 10, 90 + Math.abs(i * 120 - 540) * .13]], 5, '#0e464c'); [[420, 230], [436, 420], [424, 610], [690, 300], [676, 530], [250, 370], [260, 590]].forEach(([x, y]) => { bentuk('#9fd0ee', () => { g.moveTo(x, y - 34); g.quadraticCurveTo(x + 26, y + 8, x, y + 14); g.quadraticCurveTo(x - 26, y + 8, x, y - 34); }); }); di(430, 830, .95, B.ember); di(700, 850, .72, B.ember); };
  const lanjut = (tanya, kapan, f) => besar('cerita', tanya, kapan, f);

  // ---------- Komedi ----------
  const balon = (teks, x, y, ekor, warna = '#fff', w = 700, px = 60) => { g.font = JUDUL(px, 600); const b = rata(teks, w), lb = Math.max(...b.map(s => g.measureText(s).width)) + 84, h = b.length * px * 1.12 + 58, x0 = Math.max(40, Math.min(1040 - lb, x - lb / 2)); if (y < 0) y = -y - h; const e = Math.max(x0 + 60, Math.min(x0 + lb - 60, ekor)); bentuk(warna, () => { g.moveTo(e - 30, y + h - 8); g.lineTo(ekor, y + h + 54); g.lineTo(e + 30, y + h - 8); }); blok(x0, y, lb, h, 30, warna); b.forEach((s, i) => t(s, x0 + lb / 2, y + 42 + px * .8 + i * px * 1.12, JUDUL(px, 600), '#062a2e', 'center')); };
  const lucu = (f, alt, latar = 'komedi') => ({ h: alt, l: penuh(latar), f });
  const hakim = (rasa = 'bangga') => { di(540, 860, 1.5, () => { B.kucing({ rasa }); bentuk('#fff', () => { g.moveTo(-44, 14); g.lineTo(44, 14); g.lineTo(26, 128); g.lineTo(-26, 128); }); }); blok(-700, 1080, 2480, 40, 0, '#0e6a73'); blok(-700, 1120, 2480, 900, 0, '#0b4f55'); di(850, 1050, 1, () => { blok(-18, -20, 160, 24, 10, '#e9b26b'); blok(-84, -52, 84, 88, 14, '#c98a45'); }, -.12); };
  const terdakwa = (k, label, o) => { tokoh(k, 540, 1440, 1.45, o); blok(-700, 1190, 2480, 40, 0, '#0e6a73'); blok(-700, 1230, 2480, 900, 0, '#0b4f55'); g.font = JUDUL(52); const w = g.measureText(label).width + 80; blok(540 - w / 2, 1236, w, 92, 16, '#fff1dc'); t(label, 540, 1300, JUDUL(52), '#062a2e', 'center'); };
  /** Grup obrolan yang namanya terus berubah. */
  const grup = (nama, jumlah, baris) => ({ h: `Grup ${nama}, ${jumlah} anggota. ` + baris.map(b => b.join(': ')).join('. '), l: (L, T) => { penuh('#fff4df')(L, T); }, f: () => {
    blok(-700, -600, 2480, 850, 0, '#062a2e'); bulat(136, 152, 58, 58, W.komedi.utama); [[-22, 6], [22, 6], [0, -10]].forEach(([x, y]) => { bulat(136 + x, 152 + y, 15, 15, '#fff'); bulat(136 + x, 186 + y, 22, 16, '#fff'); }); g.font = JUDUL(64); t(nama, 224, 150, JUDUL(64), '#fff'); t(jumlah + ' anggota', 226, 204, BIASA(36, 600), '#ffd591');
    let y = 306; baris.forEach(([siapa, isi, warna]) => { if (siapa === '') { g.font = BIASA(38, 700); const w = g.measureText(isi).width + 60; blok(540 - w / 2, y, w, 70, 35, '#ffe0a8'); t(isi, 540, y + 48, BIASA(38, 700), '#0b4f55', 'center'); y += 104; return; } g.font = BIASA(52, 600); const aku = siapa === 'Kamu', b = rata(isi, 700), w = Math.max(...b.map(s => g.measureText(s).width), aku ? 0 : 190) + 72, h = b.length * 64 + (aku ? 46 : 92), x = aku ? 1010 - w : 70; blok(x, y, w, h, 30, aku ? '#ffc65c' : '#fff'); if (!aku) t(siapa, x + 36, y + 54, BIASA(34, 800), warna || '#a8590a'); b.forEach((s, i) => t(s, x + 36, y + (aku ? 64 : 112) + i * 64, BIASA(52, 600), '#062a2e')); y += h + 26; });
  } });
  const kata = (ucap, dengar, o, benda, siapa = 'ibu', label = 'Dulu aku dengarnya:') => lucu(() => { tokoh(siapa, 540, 1440, 1.6, o); if (benda) benda(); balon(`"${ucap}"`, 540, 90, 540, '#fff', 820, 88); blok(0 - 700, 1170, 2480, 900, 0, '#062a2e'); t(label, 80, 1246, BIASA(38, 700), '#ffd591'); t(dengar, 80, 1310, JUDUL(58), '#fff'); }, `${ucap} ${label} ${dengar}`);
  const kopi = (x, y, s = 1) => di(x, y, s, () => { bentuk('#fff', () => { g.moveTo(-54, -60); g.lineTo(54, -60); g.lineTo(42, 60); g.lineTo(-42, 60); }); bentuk('#7a4526', () => { g.moveTo(-50, -22); g.lineTo(50, -22); g.lineTo(42, 60); g.lineTo(-42, 60); }); blok(-62, -78, 124, 22, 8, '#d9d2c4'); garis([[14, -78], [30, -140]], 10, '#cc3a2e'); });

  // ---------- Simpan ----------
  const kartu = (y, h, x = 60, w = 960) => bayangan(() => blok(x, y, w, h, 36, '#fff'), 30, 10, .12);
  const judulSimpan = (label, teks, px = 84) => { t(label, 80, 126, JUDUL(44, 600), W.simpan.aksen); return par(teks, 78, 150 + px, 930, JUDUL(px), px * 1.02, W.simpan.tulis); };
  const simpan = (alt, f) => ({ h: alt, l: penuh('simpan'), f });
  const kaca = (x, y, s) => di(x, y, s, () => { garis([[110, 110], [250, 250]], 54, '#062a2e'); bulat(0, 0, 176, 176, '#062a2e'); bulat(0, 0, 140, 140, '#eef8ff'); });
  const TERSANGKA = { kopi: () => kopi(0, 30, 1.6), langganan: () => { blok(-190, -130, 380, 240, 24, '#062a2e'); blok(-170, -110, 340, 200, 10, '#cc3a2e'); bentuk('#fff', () => { g.moveTo(-34, -60); g.lineTo(54, -10); g.lineTo(-34, 40); }); blok(-70, 126, 140, 20, 8, '#062a2e'); }, jajan: () => { [[-150, 30, '#f5a524'], [-20, -20, '#ffc65c'], [120, 34, '#35a86b']].forEach(([x, y, c]) => { bentuk(c, () => { g.moveTo(x - 62, y - 90); g.lineTo(x + 62, y - 90); g.lineTo(x + 54, y + 90); g.lineTo(x - 54, y + 90); }); for (let i = 0; i < 6; i++) bentuk(c, () => { g.moveTo(x - 62 + i * 21, y - 88); g.lineTo(x - 51 + i * 21, y - 108); g.lineTo(x - 40 + i * 21, y - 88); }); bulat(x, y, 34, 34, 'rgba(255,255,255,.75)'); }); }, orang: () => { bayangan(() => blok(-220, -96, 250, 180, 12, '#fff3dc')); bentuk('#e8c98f', () => { g.moveTo(-220, -96); g.lineTo(30, -96); g.lineTo(-95, 16); }); bulat(-95, 0, 22, 22, '#cc3a2e'); di(150, 10, .6, B.uang, .1); } };
  const tersangka = (no, nama, jml, sisa, teks, gbr) => simpan(`Tersangka ${no}: ${nama}, ${rupiah(jml)}. ${teks} Sisa misteri ${rupiah(sisa)}.`, () => { judulSimpan('Tersangka ' + no, nama, 104); kartu(330, 400); di(540, 530, 1.05, TERSANGKA[gbr]); t(rupiah(jml), 80, 850, JUDUL(92), '#cc3a2e'); par(teks, 80, 926, 900, BIASA(48, 600), 64, W.simpan.tulis); blok(-700, 1110, 2480, 1200, 0, '#062a2e'); t('Uang yang belum ketemu', 80, 1188, BIASA(40, 600), '#a9c9e6'); t(rupiah(sisa), 76, 1296, JUDUL(104), '#ffc65c'); });
  const daftar = (alt, label, judul, baris, px = 46) => simpan(alt + ' ' + baris.map(b => [].concat(b).join(': ')).join(' '), () => { const y0 = judulSimpan(label, judul) - 20, sisa = 1290 - y0, h = sisa / baris.length; kartu(y0, sisa); baris.forEach((b, i) => { const [a, c] = [].concat(b), y = y0 + i * h; if (i) { g.fillStyle = '#d9e6f0'; g.fillRect(100, y, 880, 3); } if (c) { t(a, 104, y + 56, BIASA(34, 700), W.simpan.aksen); par(c, 104, y + 112, 860, BIASA(px, 600), px * 1.24, W.simpan.tulis); } else { t(String(i + 1), 104, y + h / 2 + 20, JUDUL(64), W.simpan.aksen); g.font = BIASA(px, 600); const n = rata(a, 770).length; par(a, 190, y + h / 2 + px * .34 - (n - 1) * px * .62, 770, BIASA(px, 600), px * 1.24, W.simpan.tulis); } }); });
  const kirim = (situasi, isi) => simpan(`${situasi}: ${isi}`, () => { judulSimpan('Kalimat siap kirim', situasi, 96); g.font = BIASA(68, 600); const b = rata(isi, 760), h = b.length * 88 + 110, y = 1200 - h; blok(110, y, 910, h, [48, 48, 10, 48], '#d6f5c9'); b.forEach((s, i) => t(s, 170, y + 112 + i * 88, BIASA(68, 600), '#12301d')); });
  const duaOrang = (judul, a, b, kecil, label = 'Siapa yang lebih aman?', orangB = 'raka') => simpan(`${judul} A: ${a.join(', ')}. B: ${b.join(', ')}. ${kecil || ''}`, () => { judulSimpan(label, judul, 92); [[a, 'dinda', 60, 'A'], [b, orangB, 550, 'B']].forEach(([isi, k, x, n]) => { kartu(400, 760, x, 470); g.save(); g.beginPath(); g.roundRect(x, 400, 470, 330, [36, 36, 0, 0]); g.clip(); blok(x, 400, 470, 330, 0, n === 'A' ? '#fde3b0' : '#bfe3e5'); tokoh(k, x + 235, 930, .9, { rasa: 'biasa' }); g.restore(); t(n, x + 34, 480, JUDUL(72), W.simpan.tulis); isi.forEach((s, i) => { const [p, q] = s.split('|'); t(p, x + 36, 800 + i * 176, BIASA(34, 600), '#4f6a6d'); t(q, x + 34, 876 + i * 176, JUDUL(66), W.simpan.tulis); }); }); if (kecil) t(kecil, 540, 1262, BIASA(46, 700), W.simpan.tulis, 'center'); });
  const tanya = (n, q, k, dari = 7) => simpan(`${n}. ${q} ${k}`, () => { t(String(n), 1010, 560, JUDUL(620), 'rgba(16,35,63,.1)', 'right'); t(n + ' dari ' + dari, 80, 126, JUDUL(44, 600), W.simpan.aksen); const y = par(q, 76, 760, 920, JUDUL(110), 112, W.simpan.tulis); par(k, 80, y + 6, 880, BIASA(46, 600), 64, '#2f5a5f'); });

  // ---------- Isi ----------
  const REKAAN = '\n\n(Cerita dan tokohnya rekaan.)';
  const pos = (id, rubrik, judul, slide, isi, pendek) => ({ id, rubrik, judul, slide, isi, pendek });
  const berdua = (a = {}, b = {}, s = 1.2) => { tokoh('dinda', 310, 1090, s, { lirik: 1, ...a }); tokoh('raka', 780, 1090, s, { lirik: -1, ...b }); };
  const makan = (a, b) => { lampuGantung(540); berdua(a, b); meja(); piring(310); piring(780); };
  const dekat = (k, o, s = 2) => tokoh(k, 540, 520 + 385 * s, s, o);
  const TETAP = [
    // ----- Cerita bersambung -----
    pos('r-ep1', 'cerita', 'Suamiku punya rekening rahasia', [
      sampul('cerita', 'Raka & Dinda, episode 1', 'Suamiku punya rekening rahasia', () => { tokoh('dinda', 560, 1560, 1.55, { rasa: 'takut', lirik: -1 }); di(330, 1240, .62, () => buku(7), -.14); }),
      film('Setahun nikah. Janji kami cuma satu: soal uang, nggak ada rahasia.', 'hangat', () => { lampuGantung(540); berdua({ rasa: 'senang' }, { rasa: 'senang' }); }),
      film('Lalu aku nemu buku tabungan di jaketnya.', 'malam', jaket),
      film('Tiap tanggal 3, keluar Rp750.000. Sudah delapan kali.', 'malam', () => di(540, 480, 1.12, () => buku(8), -.03)),
      film('Penerimanya selalu orang yang sama. Sri.', 'malam', () => di(230, 560, 2.1, () => buku(8, 1), -.03)),
      film('Aku nggak kenal Sri.', 'merah', () => dekat('dinda', { rasa: 'takut' })),
      film('Sri itu siapa?', 'hangat', () => makan({ rasa: 'biasa' }, { rasa: 'senang' }), 'Dinda'),
      film('Raka berhenti makan.', 'merah', () => { dekat('raka', { rasa: 'kaget', lirik: -1 }); }),
      lanjut('Menurutmu, Sri siapa?', 'Tulis tebakanmu. Jawabannya Minggu depan.')],
      'Setahun nikah, janji kami cuma satu: soal uang, nggak ada rahasia.\n\nTerus aku nemu buku tabungan di jaketnya.\n\nSri siapa, menurutmu? Tebak di komentar. Episode 2 tayang Minggu depan.' + REKAAN, 'Aku nemu buku tabungan di jaket suamiku. Tiap tanggal 3, uangnya keluar ke orang yang sama: Sri. Menurutmu, Sri siapa? (cerita rekaan, bersambung)'),
    pos('r-ep2', 'cerita', 'Sri itu siapa', [
      sampul('cerita', 'Raka & Dinda, episode 2', 'Sri itu siapa?', () => { tokoh('raka', 540, 1580, 1.75, { rasa: 'sedih', lirik: -1 }); }, 168),
      film('Yang punya toko bangunan, dekat rumah Bapak.', 'hangat', () => makan({ rasa: 'kaget' }, { rasa: 'sedih' }), 'Raka'),
      film('Dulu atap rumah Bapak bocor. Bapak ngutang Rp9 juta ke Bu Sri.', 'malam', bocor),
      film('Ke semua orang, Bapak bilang sudah lunas.', 'rumah', () => tokoh('bapak', 540, 1200, 1.6, { rasa: 'senang', kanan: [70, -90] })),
      film('Raka tahu itu nggak benar. Jadi dia cicil, diam-diam.', 'malam', () => { tokoh('raka', 540, 1180, 1.55, { rasa: 'biasa', lirik: 1, kanan: [40, 10] }); di(800, 830, 1.05, B.hp, .1); }),
      film('Kenapa nggak bilang aku?', 'hangat', () => dekat('dinda', { rasa: 'sedih', lirik: 1 }, 1.8), 'Dinda'),
      film('Aku malu. Bukan sama utangnya. Sama kamu.', 'hangat', () => dekat('raka', { rasa: 'sedih', lirik: -1 }, 1.8), 'Raka'),
      film('Harusnya aku lega. Tapi aku malah diam.', 'merah', () => { dekat('dinda', { rasa: 'takut', lirik: -1 }, 2.2); }),
      film('Soalnya, aku juga punya rahasia.', 'malam', () => { meja(760, '#0b4a50'); di(540, 640, 1.15, () => { bayangan(() => blok(-300, -150, 600, 300, 40, '#04181a')); blok(-274, -126, 548, 252, 24, '#0a3338'); blok(-240, -76, 480, 150, 24, '#fff'); bulat(-180, 0, 36, 36, '#cc3a2e'); t('!', -180, 20, JUDUL(56), '#fff', 'center'); t('1 tagihan baru', -122, 14, BIASA(42, 700), '#062a2e'); }, -.05); }),
      lanjut('Kalau kamu jadi Dinda, ngaku sekarang atau nanti?', 'Episode 3, Minggu depan.')],
      'Ternyata Sri bukan siapa-siapa yang Dinda takutkan.\n\nTapi sekarang giliran Dinda yang diam.\n\nKalau kamu jadi dia, ngaku sekarang atau nanti?' + REKAAN, 'Ternyata Sri bukan yang Dinda takutkan. Tapi sekarang giliran Dinda yang diam. Kalau kamu jadi dia, ngaku sekarang atau nanti? (cerita rekaan)'),
    pos('r-ep3', 'cerita', 'Rahasiaku Rp2.300.000', [
      sampul('cerita', 'Raka & Dinda, episode 3', 'Rahasiaku Rp2.300.000', () => { tokoh('dinda', 540, 1580, 1.65, { rasa: 'sedih', lirik: 1, kanan: [10, 20] }); di(800, 1240, 1.1, B.hp, .12); }),
      film('Paylater. Bukan buat tas, bukan buat liburan.', 'malam', () => layarHp(540, 500, 1.15, 'Tagihanmu', 'Rp2,3 juta', () => { blok(-130, -40, 260, 90, 20, '#e2eeef'); blok(-130, 72, 260, 90, 20, '#e2eeef'); blok(-130, 220, 260, 72, 36, '#cc3a2e'); t('Bayar', 0, 268, BIASA(34, 700), '#fff', 'center'); })),
      film('Waktu kerjaanku sepi dua bulan, belanja dapur kubayar pakai itu.', 'siang', () => { tokoh('dinda', 540, 1090, 1.3, { rasa: 'biasa' }); meja(800); di(200, 800, 1.2, ISI.sayur); di(400, 808, 1.1, ISI.telur6); di(700, 800, 1.1, ISI.susu); di(880, 804, 1.2, ISI.tahu); }),
      film('Uangnya cukup?', 'hangat', () => dekat('raka', { rasa: 'biasa', lirik: -1 }, 1.8), 'Raka'),
      film('Cukup.', 'hangat', () => dekat('dinda', { rasa: 'senang', lirik: 1 }, 1.8), 'Dinda'),
      film('Kami berdua bohong karena alasan yang sama: takut bikin yang lain khawatir.', 'merah', () => { tokoh('dinda', 270, 1110, 1.25, { rasa: 'sedih', lirik: -1 }); tokoh('raka', 810, 1110, 1.25, { rasa: 'sedih', lirik: 1 }); }),
      film('Malam itu, semua kertas kami taruh di meja.', 'malam', () => { blok(-700, -600, 2480, 1600, 0, '#8a5434'); [[-600, 60], [-600, 420], [-600, 780]].forEach(([x, y]) => blok(x, y, 2300, 6, 0, '#74432a')); kertas(300, 430, -.1, 'Bu Sri', 'Rp3 juta'); kertas(770, 500, .08, 'Paylater', 'Rp2,3 juta'); }),
      film('Rp5,3 juta. Tapi malam itu, yang berat ternyata bukan angkanya.', 'hangat', () => { lampuGantung(540); berdua({ rasa: 'senang' }, { rasa: 'senang' }); meja(); [[330, -.1], [560, .06], [760, -.04]].forEach(([x, r]) => di(x, 850, 1, () => blok(-80, -18, 160, 34, 4, '#fffdf6'), r * .4)); }),
      film('Lalu HP Raka bunyi.', 'malam', () => layarHp(540, 500, 1.15, 'Panggilan masuk', 'Bapak', () => { bulat(0, 30, 76, 76, '#5f7f56'); panggilan(); }, '#0b4f55')),
      lanjut('"Besok kalian pulang. Bapak mau ngomong."', 'Penutup musim 1, Minggu depan.')],
      'Dua orang, dua rahasia, satu alasan yang sama: takut bikin yang lain khawatir.\n\nPernah bilang "cukup", padahal nggak? Kamu nggak sendirian.\n\nPenutup musim 1 tayang Minggu depan.' + REKAAN, 'Dua orang, dua rahasia, satu alasan: takut bikin yang lain khawatir. Pernah bilang "cukup", padahal nggak? (cerita rekaan, bersambung)'),
    pos('r-ep4', 'cerita', 'Bapak sudah tahu', [
      sampul('cerita', 'Raka & Dinda, episode 4', 'Bapak sudah tahu', () => { tokoh('bapak', 540, 1590, 1.75, { rasa: 'biasa' }); }, 156),
      film('Sampai di rumah Bapak, di meja ada kaleng biskuit.', 'rumah', () => { meja(760); di(540, 610, 1.4, () => B.kaleng(1)); }),
      film('Bu Sri cerita. Sudah lama.', 'rumah', () => dekat('bapak', { rasa: 'biasa' }, 1.8), 'Bapak'),
      film('Isinya lima ribuan dan sepuluh ribuan. Rp3 juta, pas.', 'rumah', () => { meja(800); di(500, 660, 1.35, () => { B.kaleng(0); di(0, -130, .72, B.uang); }); }),
      film('Sisanya biar Bapak. Itu utang Bapak, bukan utangmu.', 'rumah', () => { tokoh('bapak', 330, 1120, 1.3, { rasa: 'senang', lirik: 1 }); tokoh('raka', 790, 1120, 1.2, { rasa: 'sedih', lirik: -1 }); meja(860); di(540, 800, .5, () => B.kaleng(1)); }, 'Bapak'),
      film('Raka nggak jawab. Dia cuma megang kalengnya lama sekali.', 'merah', () => { tokoh('raka', 540, 1200, 1.6, { rasa: 'sedih', kiri: [70, 170], kanan: [-70, 170] }); di(540, 870, .8, () => B.kaleng(1)); }),
      film('Tiga orang. Saling nutupin, padahal saling jagain.', 'rumah', () => { tokoh('dinda', 200, 1110, 1.1, { rasa: 'senang', lirik: 1 }); tokoh('raka', 880, 1110, 1.1, { rasa: 'senang', lirik: -1 }); tokoh('bapak', 540, 1130, 1.25, { rasa: 'senang' }); }),
      film('Pulangnya kami bikin aturan. Tiap tanggal 3, ngobrol soal uang 20 menit. Nggak boleh marah.', 'hangat', () => { bayangan(() => blok(390, 60, 300, 270, 16, '#fffdf6')); blok(390, 60, 300, 70, [16, 16, 0, 0], '#cc3a2e'); t('TANGGAL', 540, 110, BIASA(34, 800), '#fff', 'center'); t('3', 540, 288, JUDUL(170), '#062a2e', 'center'); berdua({ rasa: 'senang' }, { rasa: 'senang' }); }),
      film('Bulan pertama, menit ketujuh, sudah ada yang marah. Kami ulang dari awal.', 'merah', () => berdua({ rasa: 'marah', mulut: .5 }, { rasa: 'kaget' })),
      lanjut('Siapa di rumahmu yang bilang "aman", padahal nggak?', 'Kirim cerita ini ke dia. Nggak usah ditambahi apa-apa.', null)],
      'Tiga orang. Saling nutupin, padahal saling jagain.\n\nSiapa di rumahmu yang selalu bilang "aman"? Kirim ini ke dia, nggak usah ditambahi apa-apa.\n\nMusim 2 mulai Minggu depan. Kali ini, buku utang Bu Sri.' + REKAAN, 'Tiga orang, saling nutupin, padahal saling jagain. Siapa di rumahmu yang bilang "aman", padahal nggak? (cerita rekaan, tamat musim 1)'),

    // ----- Simpan -----
    pos('r-detektif', 'simpan', 'Rp1.100.000 hilang, nggak ada yang nyuri', [
      sampul('simpan', 'Detektif dompet', 'Rp1.100.000 hilang. Nggak ada yang nyuri.', () => { kaca(520, 960, 1.35); di(500, 960, .72, B.uang, -.08); }, 124),
      simpan('Gaji Rp5.000.000. Kos 1.200.000, makan 1.100.000, cicilan motor 850.000, kirim Ibu 750.000. Harusnya sisa Rp1.100.000. Tanggal 12, saldonya nol.', () => { judulSimpan('Kronologi', 'Gaji masuk Rp5.000.000'); kartu(350, 610); [['Kos', '1.200.000'], ['Makan', '1.100.000'], ['Cicilan motor', '850.000'], ['Kirim Ibu', '750.000']].forEach(([a, b], i) => { t(a, 110, 440 + i * 100, BIASA(48, 600), W.simpan.tulis); t(b, 970, 440 + i * 100, BIASA(48, 700), W.simpan.tulis, 'right'); }); g.fillStyle = '#062a2e'; g.fillRect(110, 790, 860, 5); t('Harusnya sisa', 110, 880, BIASA(48, 700), W.simpan.aksen); t('1.100.000', 970, 884, JUDUL(68), W.simpan.aksen, 'right'); par('Tanggal 12, saldonya nol.', 78, 1130, 930, JUDUL(100), 102, '#cc3a2e'); }),
      tersangka(1, 'Kopi', 108000, 992000, 'Enam gelas. Semua orang nuduh dia duluan. Ternyata cuma segini.', 'kopi'),
      tersangka(2, 'Langganan', 149000, 843000, 'Tiga aplikasi. Satu nggak pernah dibuka sejak bulan puasa tahun lalu.', 'langganan'),
      tersangka(3, 'Jajan kecil', 243000, 600000, '27 kali, rata-rata Rp9.000. Nggak ada satu pun yang kuingat.', 'jajan'),
      simpan('Masih ada Rp600.000. Ke mana?', () => { kaca(620, 960, 1.2); t('?', 620, 1050, JUDUL(260), W.simpan.aksen, 'center'); judulSimpan('Kasusnya belum selesai', 'Masih ada Rp600.000. Ke mana?', 120); }),
      tersangka(4, 'Orang lain', 600000, 0, 'Dua kondangan Rp300.000. Teman pinjam Rp300.000.', 'orang'),
      besar('simpan', 'Pelaku terbesarnya bukan boros. Aku nggak enakan.', 'Dan itu nggak pernah kelihatan di struk mana pun.', null, 124),
      daftar('Lacak punyamu, 15 menit.', 'Simpan ini', 'Lacak punyamu, 15 menit', ['Buka mutasi rekening sebulan terakhir.', 'Tandai tiga warna: buatku, buat orang lain, nggak ingat.', 'Jumlahkan tiap warna.', 'Lihat warna yang paling bikin kamu kaget. Mulai dari situ.'], 50),
      besar('simpan', 'Kapan terakhir kamu bilang "iya", padahal dompetmu bilang "jangan"?', 'Cerita di bawah. Di sini nggak ada yang ngehakimi.')],
      'Rp1.100.000 hilang dalam 12 hari. Nggak ada yang nyuri.\n\nSemua orang nuduh kopi. Kopi cuma Rp108.000.\n\nSimpan gambar ke-9 kalau mau melacak punyamu sendiri. Lima belas menit cukup.\n\nKasus dan angkanya contoh. Rasanya, semoga nggak asing.', 'Rp1.100.000 hilang dalam 12 hari, nggak ada yang nyuri. Semua nuduh kopi, padahal cuma Rp108.000. Simpan cara melacaknya. (kasus contoh)'),
    pos('r-nolak', 'simpan', 'Cara nolak teman yang mau pinjam', [
      sampul('simpan', 'Kalimat siap kirim', 'Temen mau pinjem duit. Kamu lagi nggak bisa.', () => { blok(76, 800, 720, 190, [44, 44, 44, 10], '#fff'); t('Eh, lagi sibuk?', 130, 916, BIASA(64, 600), '#062a2e'); blok(76, 1016, 420, 130, [44, 44, 44, 10], '#fff'); [0, 1, 2].forEach(i => bulat(190 + i * 90, 1080, 22, 22, '#9bb4cb')); tokoh('raka', 830, 1640, 1.35, { rasa: 'takut', lirik: -1 }); }, 118),
      simpan('Tebak dulu. Mana yang paling cepat merusak pertemanan? A nolak, B minjemin, C ngilang.', () => { judulSimpan('Tebak dulu', 'Mana yang paling cepat merusak pertemanan?', 100); ['Nolak', 'Minjemin', 'Ngilang'].forEach((s, i) => { kartu(700 + i * 190, 156); bulat(156, 778 + i * 190, 46, 46, W.simpan.aksen); t('ABC'[i], 156, 798 + i * 190, JUDUL(54), '#fff', 'center'); t(s, 240, 798 + i * 190, BIASA(60, 700), W.simpan.tulis); }); }),
      besar('simpan', 'C. Ngilang.', 'Ditolak itu kecewa sebentar. Dibaca tapi nggak dibalas, kepikirannya lama.', null, 170),
      kirim('Kalau memang nggak bisa', 'Maaf, bulan ini aku nggak bisa. Semoga cepat ada jalan, ya.'),
      kirim('Kalau bisanya sebagian', 'Aku adanya 200 ribu. Nggak usah dibalikin, ya.'),
      kirim('Kalau dia maksa', 'Beneran nggak bisa. Aku lebih takut kehilangan kamu daripada uangnya.'),
      kirim('Kalau kamu yang mau nagih', 'Yang kemarin bisa minggu ini? Aku lagi butuh juga.'),
      daftar('Empat kalimat buat disimpan.', 'Simpan ini', 'Tinggal salin', [['Nggak bisa', 'Maaf, bulan ini aku nggak bisa. Semoga cepat ada jalan, ya.'], ['Bisa sebagian', 'Aku adanya 200 ribu. Nggak usah dibalikin, ya.'], ['Dipaksa', 'Beneran nggak bisa. Aku lebih takut kehilangan kamu.'], ['Nagih', 'Yang kemarin bisa minggu ini? Aku lagi butuh juga.']], 44),
      besar('simpan', 'Nolak itu nggak jahat. Nggak perlu alasan panjang.', 'Kirim ke temenmu yang paling nggak enakan.')],
      'Empat kalimat buat saat-saat yang bikin kita pura-pura sibuk.\n\nGambar ke-8 tinggal disimpan, lalu disalin waktu butuh.\n\nKalimatnya:\n1. "Maaf, bulan ini aku nggak bisa. Semoga cepat ada jalan, ya."\n2. "Aku adanya 200 ribu. Nggak usah dibalikin, ya."\n3. "Beneran nggak bisa. Aku lebih takut kehilangan kamu daripada uangnya."\n4. "Yang kemarin bisa minggu ini? Aku lagi butuh juga."\n\nPunya kalimat andalan lain? Tulis di bawah, biar yang lain bisa pinjam. Kalimatnya, bukan uangnya.', 'Empat kalimat buat nolak pinjaman tanpa ngilang. Simpan, salin waktu butuh. Punya kalimat andalan lain? Tulis di bawah.'),
    pos('r-napas', 'simpan', 'Siapa yang lebih aman', [
      sampul('simpan', 'Siapa yang lebih aman?', 'Gaji 12 juta, atau gaji 5 juta?', () => { tokoh('dinda', 290, 1540, 1.35, { rasa: 'senang', lirik: 1 }); tokoh('raka', 790, 1540, 1.35, { rasa: 'biasa', lirik: -1 }); }),
      duaOrang('Kenalan dulu', ['Gaji|12 juta', 'Tabungan|10 juta'], ['Gaji|5 juta', 'Tabungan|12 juta'], 'Tebak sekarang, sebelum geser.'),
      duaOrang('Kebutuhan sebulan', ['Tabungan|10 juta', 'Kebutuhan|10 juta'], ['Tabungan|12 juta', 'Kebutuhan|3 juta'], 'Masih sama jawabanmu?'),
      simpan('Kalau besok berhenti kerja: A bertahan 1 bulan, B bertahan 4 bulan.', () => { judulSimpan('Siapa yang lebih aman?', 'Kalau besok berhenti kerja', 100); [['A', 1, '#f5a524', '1 bulan'], ['B', 4, '#0e7c86', '4 bulan']].forEach(([n, j, c, s], k) => { const y = 520 + k * 360; t(n, 80, y + 130, JUDUL(110), W.simpan.tulis); for (let i = 0; i < 4; i++) blok(190 + i * 206, y, 186, 180, 24, i < j ? c : '#d8ecf8'); t(s, 190, y + 270, JUDUL(76), W.simpan.tulis); }); }),
      simpan('Rumus napas: tabungan dibagi kebutuhan sebulan.', () => { judulSimpan('Rumusnya', 'Namanya napas.', 112); kartu(430, 620); t('Tabungan', 540, 580, JUDUL(100), W.simpan.tulis, 'center'); g.fillStyle = W.simpan.aksen; g.fillRect(180, 632, 720, 10); t('Kebutuhan sebulan', 540, 770, JUDUL(82), W.simpan.tulis, 'center'); t('= berapa bulan kamu bisa bertahan', 540, 950, BIASA(44, 700), W.simpan.aksen, 'center'); par('Bukan soal gajinya. Soal berapa lama kamu bisa tenang.', 80, 1150, 920, BIASA(48, 600), 66, W.simpan.tulis); }),
      besar('simpan', 'Dapat 0,5? Kamu nggak gagal.', 'Kamu cuma baru tahu titik mulainya. Banyak orang nggak pernah ngitung.', null, 140),
      daftar('Cara nambah setengah bulan napas dalam tiga bulan.', 'Simpan ini', 'Nambah napas setengah bulan', [['Contoh kebutuhan sebulan', 'Rp3.000.000'], ['Setengah bulan napas', 'Rp1.500.000'], ['Dicicil 12 minggu', 'Rp125.000 tiap minggu'], ['Hasilnya', 'Tiga bulan lagi, tidurmu lebih nyenyak.']], 52),
      simpan('Lembar kosong untuk menghitung napasmu sendiri.', () => { judulSimpan('Isi punyamu', 'Napasku sekarang', 104); [['Tabungan', 'Rp'], ['Dibagi kebutuhan sebulan', 'Rp'], ['Napasku', 'bulan']].forEach(([a, b], i) => { const y = 380 + i * 300; kartu(y, 260); t(a, 110, y + 76, BIASA(42, 700), W.simpan.aksen); t(b, i === 2 ? 970 : 110, y + 190, JUDUL(76), '#9bb4cb', i === 2 ? 'right' : 'left'); g.fillStyle = '#c5d8e8'; g.fillRect(i === 2 ? 110 : 230, y + 204, i === 2 ? 600 : 740, 5); }); }),
      besar('simpan', 'Napasmu: kurang, pas, atau lega?', 'Nggak usah tulis angkanya. Satu kata aja cukup.')],
      'Yang gajinya 12 juta bertahan 1 bulan. Yang gajinya 5 juta bertahan 4 bulan.\n\nRumusnya cuma satu: tabungan dibagi kebutuhan sebulan. Itu napasmu.\n\nGambar ke-8 kosong, buat kamu isi sendiri. Di komentar cukup tulis satu kata: kurang, pas, atau lega.\n\n(Angkanya contoh.)', 'Gaji 12 juta bertahan 1 bulan, gaji 5 juta bertahan 4 bulan. Kok bisa? Hitung napasmu: tabungan dibagi kebutuhan sebulan. (angka contoh)'),
    pos('r-tujuh', 'simpan', 'Tujuh pertanyaan sebelum nikah', [
      sampul('simpan', 'Simpan buat berdua', '7 pertanyaan sebelum nikah. Bukan soal cinta.', () => { tokoh('dinda', 310, 1570, 1.25, { rasa: 'senang', lirik: 1 }); tokoh('raka', 780, 1570, 1.25, { rasa: 'takut', lirik: -1 }); }, 118),
      tanya(1, 'Kamu punya utang?', 'Nanyanya pelan. Tujuannya biar nggak kaget, bukan biar menang.'),
      tanya(2, 'Siapa yang masih kamu biayai?', 'Orang tua, adik, siapa pun. Biar masuk hitungan berdua.'),
      tanya(3, 'Uang kita digabung atau dipisah?', 'Boleh campuran. Yang penting sama-sama tahu.'),
      tanya(4, 'Belanja di atas berapa harus bilang dulu?', 'Sepakati angkanya sekarang, sebelum ada yang pulang bawa sepeda.'),
      tanya(5, 'Kalau salah satu berhenti kerja, gimana?', 'Sakit, kena PHK, atau ngurus anak. Semuanya bisa kejadian.'),
      tanya(6, 'Kalau keluarga mau pinjam, siapa yang jawab?', 'Pilih satu orang, biar nggak saling lempar.'),
      tanya(7, 'Soal uang, kamu paling takut apa?', 'Yang ini jangan dipotong. Dengerin sampai habis.'),
      daftar('Semua pertanyaan dalam satu gambar.', 'Simpan ini', 'Satu malam, satu pertanyaan', ['Kamu punya utang?', 'Siapa yang masih kamu biayai?', 'Digabung atau dipisah?', 'Di atas berapa harus bilang?', 'Kalau berhenti kerja, gimana?', 'Keluarga pinjam, siapa yang jawab?', 'Kamu paling takut apa?'], 46),
      besar('simpan', 'Kirim ke dia. Jangan dibahas pas lapar.', 'Yang sudah nikah: nomor berapa yang belum pernah dibahas?')],
      'Tujuh pertanyaan yang lebih gampang dijawab sebelum nikah daripada sesudahnya.\n\nGambar ke-9 merangkum semuanya. Satu malam satu pertanyaan aja, nggak usah buru-buru.\n\nYang sudah nikah: nomor berapa yang sampai sekarang belum pernah dibahas?', 'Tujuh pertanyaan sebelum nikah, bukan soal cinta. Simpan buat berdua. Yang sudah nikah: nomor berapa yang belum pernah dibahas?'),

    // ----- Komedi -----
    pos('r-ibu', 'komedi', 'Omongan Ibu yang baru masuk akal', [
      sampul('komedi', 'Omongan orang rumah', 'Kalimat Ibu yang baru masuk akal setelah aku bayar listrik sendiri', () => { tokoh('ibu', 540, 1600, 1.45, { rasa: 'biasa', lirik: 1 }); }, 104),
      kata('Di rumah ada nasi.', '"Nggak boleh jajan."', { rasa: 'biasa' }),
      kata('Nanti, kalau ada rezeki.', '"Nggak."', { rasa: 'senang', lirik: -1 }),
      kata('Ibu nggak suka ayam. Kamu aja.', '"Oh, ya udah. Buat aku."', { rasa: 'senang' }),
      kata('Ini lampu siapa yang nyalain?', '"Ibu galak."', { rasa: 'marah' }, () => { }),
      lucu(() => { di(540, 820, 1.5, () => { bayangan(() => blok(-230, -260, 460, 560, 36, '#fff')); blok(-180, -200, 360, 150, 14, '#c7d9b7'); t('5,20 kWh', 0, -104, JUDUL(68), '#22331b', 'center'); for (let i = 0; i < 9; i++) blok(-150 + (i % 3) * 110, 0 + Math.floor(i / 3) * 84, 80, 62, 12, '#e6ddd3'); bulat(186, -226, 16, 16, '#e0474c'); }); par('Terus suatu malam, token listrikku bunyi. Tit. Tit. Tit.', 76, 190, 930, JUDUL(88), 90, '#062a2e'); }, 'Terus suatu malam, token listrikku bunyi. Tit. Tit. Tit.'),
      lucu(() => { tokoh('raka', 500, 1520, 1.6, { rasa: 'biasa', lirik: 1, kanan: [40, 10] }); di(770, 1160, 1.15, B.hp, .1); par('Besoknya adikku nelepon. Minta sepatu baru.', 76, 190, 930, JUDUL(100), 102, '#062a2e'); }, 'Besoknya adikku nelepon. Minta sepatu baru.'),
      lucu(() => { tokoh('raka', 540, 1560, 1.7, { rasa: 'senang', mulut: .4 }); balon('"Nanti, ya, kalau ada rezeki."', 540, 120, 560, '#fff', 820, 100); }, 'Raka: Nanti, ya, kalau ada rezeki.'),
      lucu(() => { tokoh('raka', 540, 1720, 2.3, { rasa: 'kaget' }); par('Aku diam. Itu suara Ibu.', 76, 210, 930, JUDUL(128), 128, '#fff1dc'); }, 'Aku diam. Itu suara Ibu.', '#062a2e'),
      besar('komedi', 'Kalimat mana yang sekarang keluar dari mulutmu?', 'Tulis satu. Terus telepon rumah.')],
      'Dulu kukira Ibu pelit. Ternyata Ibu lagi ngitung.\n\nKalimat orang rumah mana yang sekarang keluar dari mulutmu sendiri? Tulis satu di bawah. Terus telepon rumah.', 'Dulu kukira Ibu pelit. Ternyata Ibu lagi ngitung. Kalimat orang rumah mana yang sekarang keluar dari mulutmu sendiri?'),
    pos('r-sidang', 'komedi', 'Sidang: aku tanggal 1 vs aku tanggal 28', [
      sampul('komedi', 'Sidang dompet', 'Aku tanggal 1 vs aku tanggal 28', () => { tokoh('raka', 290, 1540, 1.35, { rasa: 'senang', lirik: 1 }); tokoh('raka', 800, 1540, 1.35, { rasa: 'marah', lirik: -1 }); }),
      lucu(() => { hakim(); balon('"Sidang dibuka. Yang ngantuk boleh tidur. Saya juga."', 540, 80, 540, '#fff', 820, 68); }, 'Hakim kucing: Sidang dibuka. Yang ngantuk boleh tidur. Saya juga.'),
      lucu(() => { hakim('biasa'); balon('"Saudara Tanggal 1. Benar Anda bilang \'sekali-sekali\'?"', 540, 80, 540, '#fff', 820, 68); }, 'Hakim: Saudara Tanggal 1, benar Anda bilang sekali-sekali?'),
      lucu(() => { terdakwa('raka', 'Tanggal 1', { rasa: 'senang', mulut: .3 }); balon('"Benar, Yang Mulia. Sembilan kali."', 540, 130, 540, '#fff', 800, 84); }, 'Tanggal 1: Benar, Yang Mulia. Sembilan kali.'),
      lucu(() => { di(540, 990, 2, B.mi); blok(-700, 1190, 2480, 900, 0, '#0b4f55'); blok(270, 1220, 540, 92, 16, '#fff1dc'); t('Saksi: Mi Instan', 540, 1284, JUDUL(52), '#062a2e', 'center'); balon('"Saya dipanggil terus sejak tanggal 20."', 540, 110, 620, '#fff', 800, 84); }, 'Saksi mi instan: Saya dipanggil terus sejak tanggal 20.'),
      lucu(() => { terdakwa('raka', 'Tanggal 1', { rasa: 'takut', kiri: [-60, -60], kanan: [60, -60] }); balon('"Pembelaan saya: saya kira tanggal 28 itu orang lain."', 540, 90, 540, '#fff', 820, 76); }, 'Tanggal 1: Saya kira tanggal 28 itu orang lain.'),
      lucu(() => { terdakwa('raka', 'Tanggal 28', { rasa: 'marah', mulut: .9, kanan: [90, -100] }); balon('"ITU SAYA."', 540, 150, 540, '#ffc65c', 820, 150); }, 'Tanggal 28: ITU SAYA.', '#cc3a2e'),
      lucu(() => { hakim('senang'); balon('"Putusan: kalian dihukum tinggal serumah. Seumur hidup."', 540, 80, 540, '#fff', 820, 68); }, 'Hakim: Kalian dihukum tinggal serumah. Seumur hidup.'),
      besar('komedi', 'Tag tersangkanya.', 'Atau diam aja, kalau tersangkanya kamu.', null, 128)],
      'Sidang paling jujur bulan ini. Hakimnya ngantuk, terdakwanya dua, orangnya satu.\n\nSekarang kamu lagi di versi tanggal berapa?', 'Sidang paling jujur bulan ini: terdakwanya dua, orangnya satu. Sekarang kamu lagi di versi tanggal berapa?'),
    pos('r-grup', 'komedi', 'Grup BALI FIX!!!', [
      sampul('komedi', 'Riwayat sebuah grup', 'BALI FIX!!!', () => { [['Tio', 'GAS!!', 80, 560], ['Rani', 'GAAASSS', 330, 780], ['Dimas', 'AKU IKUT', 130, 1000]].forEach(([a, b, x, y]) => { blok(x, y, 640, 190, 36, '#fff'); t(a, x + 44, y + 62, BIASA(38, 800), '#a8590a'); t(b, x + 44, y + 142, JUDUL(80), '#062a2e'); }); }, 190),
      grup('BALI FIX!!!', 14, [['Tio', 'GAS!!'], ['Rani', 'GAAASSS', '#0e7c86'], ['Dimas', 'Aku ikut, siapa pun yang ikut', '#35804f'], ['Kamu', 'YUK!!!']]),
      grup('BALI FIX!!!', 14, [['Kamu', 'DP 500 ribu, ya. Paling lambat Jumat.'], ['', 'Dibaca 14 orang'], ['', 'Jumat'], ['', 'Sabtu'], ['', 'Senin']]),
      grup('BALI FIX!!!', 14, [['Tio', 'Aku liat jadwal dulu'], ['Rani', 'Kucingku lahiran', '#0e7c86'], ['Dimas', 'Kucingku juga', '#35804f'], ['Kamu', 'Kamu nggak punya kucing']]),
      grup('PUNCAK AJA YUK', 9, [['', 'Kamu mengganti nama grup'], ['Kamu', 'DP 150 ribu'], ['', 'Dibaca 9 orang'], ['Rani', 'Kucingnya masih kecil', '#0e7c86']]),
      grup('NGOPI AJA', 5, [['', 'Kamu mengganti nama grup'], ['Kamu', 'Jumat jam 7. Nggak pakai DP.'], ['Tio', 'Otw'], ['', 'Tio mengirimnya dari kasur']]),
      lucu(() => { tokoh('dinda', 310, 1540, 1.35, { rasa: 'biasa', lirik: 1 }); tokoh('raka', 790, 1540, 1.35, { rasa: 'senang', lirik: -1, mulut: .3 }); blok(-700, 1190, 2480, 900, 0, '#0e6a73'); kopi(330, 1150, 1.1); kopi(740, 1150, 1.1); balon('"Bayarin dulu, ya."', 720, 330, 790, '#fff', 700, 76); par('Yang datang dua orang.', 76, 180, 930, JUDUL(88), 90, '#062a2e'); }, 'Yang datang dua orang. Yang satu bilang: Bayarin dulu, ya.'),
      grup('LOMBOK FIX!!!', 14, [['', 'Besok paginya'], ['Tio', 'GAS!!'], ['Rani', 'GAAASSS', '#0e7c86'], ['Dimas', 'Aku ikut, siapa pun yang ikut', '#35804f']]),
      besar('komedi', 'Grupmu sekarang namanya apa?', 'Kirim ke grup itu. Lihat siapa yang cuma baca.')],
      'Riwayat sebuah grup dari BALI FIX sampai NGOPI AJA.\n\nGrupmu sekarang namanya apa? Kirim ini ke sana. Lihat siapa yang cuma baca.', 'Dari BALI FIX, jadi PUNCAK AJA YUK, jadi NGOPI AJA. Grupmu sekarang namanya apa? Kirim ke sana, lihat siapa yang cuma baca.'),
    pos('r-ngaku', 'komedi', 'Ngaku: ini akun promosi', [
      sampul('komedi', 'Pengakuan admin', 'Ngaku. Ini akun promosi.', () => { tokoh('raka', 540, 1570, 1.6, { rasa: 'takut', kiri: [-60, -110], kanan: [60, -110] }); }, 150),
      lucu(() => { par('Iya. Maaf.', 76, 640, 930, JUDUL(190), 190, '#fff1dc'); }, 'Iya. Maaf.', '#062a2e'),
      lucu(() => { tokoh('raka', 540, 1700, 1.5, { rasa: 'biasa', mulut: .3 }); par('Kami bikin aplikasi buat nyatet uang keluarga. Namanya Dompet Keluarga.', 76, 210, 930, JUDUL(100), 104, '#062a2e'); }, 'Kami bikin aplikasi buat nyatet uang keluarga. Namanya Dompet Keluarga.'),
      lucu(() => { tokoh('raka', 540, 1600, 1.6, { rasa: 'senang' }); par('Sudah. Itu iklannya.', 76, 230, 930, JUDUL(150), 150, '#062a2e'); }, 'Sudah. Itu iklannya.', '#ffc65c'),
      lucu(() => { par('Kalau suatu hari butuh, ada di bio.', 76, 330, 930, JUDUL(116), 118, '#fff1dc'); par('Kalau nggak butuh, ceritanya tetap boleh dibaca.', 76, 830, 930, JUDUL(116), 118, '#f5a524'); }, 'Kalau suatu hari butuh, ada di bio. Kalau nggak butuh, ceritanya tetap boleh dibaca.', '#062a2e'),
      lucu(() => { tokoh('dinda', 310, 1540, 1.3, { rasa: 'marah', lirik: 1 }); tokoh('raka', 790, 1540, 1.3, { rasa: 'takut', lirik: -1 }); par('Oke, balik ke Raka dan Dinda. Episode 4 tayang Minggu ini.', 76, 200, 930, JUDUL(104), 106, '#062a2e'); }, 'Oke, balik ke Raka dan Dinda. Episode 4 tayang Minggu ini.'),
      besar('komedi', 'Makasih sudah maklum.', 'Sejauh ini, cerita mana yang paling kena di kamu?', null, 150)],
      'Iya, ini akun promosi. Kami bikin aplikasi buat nyatet uang keluarga, namanya Dompet Keluarga. Tautannya di bio.\n\nSudah, itu aja iklannya.\n\nSekarang balik ke yang penting: cerita mana yang sejauh ini paling kena di kamu?', 'Ngaku: ini akun promosi. Kami bikin aplikasi catatan uang, namanya Dompet Keluarga. Sudah, itu iklannya. Sejauh ini, cerita mana yang paling kena di kamu?'),
  ];

  // ===== Bahan tambahan =====
  Object.assign(SIAPA, { sri: { kulit: '#d9a37b', rambut: '#8d8a90', gaya: 'bob', baju: '#7b4a8f', kerah: '#efe2f5' }, teman: { kulit: '#b97b52', rambut: '#17130f', gaya: 'jambul', baju: '#35804f', kerah: '#d8efdf' } });
  Object.assign(TERSANGKA, {
    hp: () => di(0, 0, 1.15, B.hp), rumah: () => { bentuk('#cc3a2e', () => { g.moveTo(-190, -20); g.lineTo(0, -160); g.lineTo(190, -20); }); blok(-150, -20, 300, 170, 0, '#fff4df'); blok(-34, 40, 68, 110, 6, '#8a5434'); blok(-116, 14, 60, 60, 6, '#a5d8dc'); blok(56, 14, 60, 60, 6, '#a5d8dc'); }, paket: () => paket(0, 10, 1.1),
  });
  const paket = (x, y, s = 1) => di(x, y, s, () => { blok(-130, -100, 260, 210, 12, '#c98a45'); blok(-26, -100, 52, 210, 0, '#e9c391'); blok(40, 40, 70, 46, 4, '#fff'); });
  const bukuUtang = (nama, coret) => bayangan(() => { blok(-340, -340, 680, 740, 20, '#7a3b2a'); blok(-314, -314, 628, 690, 8, '#fffaf0'); t('BUKU UTANG', 0, -236, JUDUL(54), '#7a3b2a', 'center'); nama.forEach(([a, b], i) => { const y = -140 + i * 88; t(a, -270, y, BIASA(42, 600), '#062a2e'); t(b, 270, y, BIASA(42, 700), '#cc3a2e', 'right'); g.fillStyle = '#e8dcc6'; g.fillRect(-280, y + 24, 560, 3); if (coret && i !== coret) garis([[-276, y - 14], [276, y - 14]], 6, '#7a3b2a'); }); });
  const toko = () => { for (let i = 0; i < 3; i++) { blok(-700, 180 + i * 190, 2480, 18, 0, '#2c3a33'); for (let j = -5; j < 14; j++) blok(j * 130 + (i % 2) * 40, 90 + i * 190, 84, 90, 8, ['#c98a45', '#8fa3ad', '#c0545a', '#d8b45a'][(j + i + 12) % 4]); } };
  const pasangan = (alt, a, b, atas, ucap) => lucu(() => { tokoh(a[0], 300, 1560, 1.35, { lirik: 1, ...a[1] }); tokoh(b[0], 790, 1560, 1.35, { lirik: -1, ...b[1] }); if (atas) par(atas, 76, 190, 930, JUDUL(92), 94, '#062a2e'); if (ucap) balon(ucap[0], ucap[1], ucap[2], ucap[3], '#fff', 800, 76); }, alt);
  const langkah = (n, teks, f) => lucu(() => { f(); t('Langkah ' + n, 80, 126, JUDUL(44, 600), W.komedi.aksen); par(teks, 76, 250, 900, JUDUL(98), 100, '#062a2e'); }, `Langkah ${n}. ${teks}`);
  const tipe = (n, nama, ucap, k, o) => lucu(() => { tokoh(k, 540, 1580, 1.55, o); t(`Tipe ${n}`, 80, 126, JUDUL(44, 600), W.komedi.aksen); t(nama, 76, 248, JUDUL(116), '#062a2e'); balon(`"${ucap}"`, 540, 330, 560, '#fff', 820, 72); }, `Tipe ${n}: ${nama}. ${ucap}`);
  const darurat = (n, kasus, jawab, alasan) => simpan(`${kasus} ${jawab} ${alasan}`, () => { const ya = jawab === 'Darurat.'; judulSimpan(`Kasus ${n}`, kasus, 112); blok(-700, 760, 2480, 1600, 0, ya ? '#cc3a2e' : '#062a2e'); t(jawab, 76, 930, JUDUL(136), '#fff'); par(alasan, 80, 1030, 900, BIASA(54, 600), 74, ya ? '#ffe1dc' : '#b5dcde'); });
  const mitos = (kata2, jawab) => simpan(`Katanya: ${kata2} Coba hitung: ${jawab}`, () => { t('Katanya', 80, 126, JUDUL(44, 600), W.simpan.aksen); const y = par(`"${kata2}"`, 76, 250, 930, JUDUL(100), 102, W.simpan.tulis); const y0 = Math.max(660, y); kartu(y0, 1290 - y0); t('Padahal', 116, y0 + 90, JUDUL(48), '#cc3a2e'); par(jawab, 116, y0 + 180, 850, BIASA(58, 600), 80, W.simpan.tulis); });
  const gelapkan = (f, alt) => lucu(f, alt, '#062a2e');

  const LANJUTAN = [
    // ----- Cerita: musim 2 -----
    pos('r-ep5', 'cerita', 'Buku utang Bu Sri', [
      sampul('cerita', 'Raka & Dinda, episode 5', 'Ada 41 nama di buku utang ini', () => { di(540, 1060, 1.15, () => bukuUtang([['Pak Min', '250.000'], ['Yuli', '75.000'], ['Bu RT', '1.200.000'], ['Anto', '90.000'], ['……', '……']]), -.07); }, 124),
      film('Kerjaan lamaku nggak balik-balik. Jadi waktu Bu Sri nyari orang buat jaga toko, aku mau.', 'rumah', () => { toko(); tokoh('sri', 320, 1110, 1.2, { rasa: 'senang', lirik: 1 }); tokoh('dinda', 780, 1110, 1.2, { rasa: 'senang', lirik: -1 }); }),
      film('Tugasmu gampang. Yang susah cuma buku ini.', 'rumah', () => { toko(); tokoh('sri', 540, 1200, 1.55, { rasa: 'biasa' }); meja(860); di(540, 840, .32, () => bukuUtang([])); }, 'Bu Sri'),
      film('Buku utang. Isinya 41 nama. Ada yang sudah enam tahun.', 'malam', () => di(540, 480, 1.12, () => bukuUtang([['Pak Min', '250.000'], ['Yuli', '75.000'], ['Bu RT', '1.200.000'], ['Anto', '90.000'], ['Bu Ida', '310.000']]), .03)),
      film('Nggak pernah ditagih, Bu?', 'rumah', () => { toko(); dekat('dinda', { rasa: 'kaget', lirik: -1 }, 1.7); }, 'Dinda'),
      film('Mereka tahu kok. Saya juga tahu mereka tahu.', 'rumah', () => { toko(); dekat('sri', { rasa: 'senang' }, 1.7); }, 'Bu Sri'),
      film('Sorenya aku rapikan satu per satu. Sampai halaman terakhir.', 'malam', () => { tokoh('dinda', 540, 1130, 1.4, { rasa: 'biasa' }); meja(790); di(540, 800, .42, () => bukuUtang([])); }),
      film('Ada nama Ibuku.', 'merah', () => di(540, 660, 1.5, () => bukuUtang([['Bu Lastri', '4.000.000']]), -.03)),
      lanjut('Kamu tanya Ibu, atau pura-pura nggak lihat?', 'Episode 6, Minggu depan.')],
      'Empat puluh satu nama di buku utang. Yang terakhir bikin Dinda berhenti nyatet.\n\nKalau kamu jadi dia: tanya Ibu, atau pura-pura nggak lihat?' + REKAAN, 'Empat puluh satu nama di buku utang. Yang terakhir nama Ibu. Kamu tanya, atau pura-pura nggak lihat? (cerita rekaan, musim 2)'),
    pos('r-ep6', 'cerita', 'Empat juta atas nama Ibu', [
      sampul('cerita', 'Raka & Dinda, episode 6', 'Rp4.000.000 atas nama Ibu', () => { tokoh('ibu', 540, 1580, 1.65, { rasa: 'sedih', lirik: -1 }); }, 140),
      film('Tanggalnya kuhafal. Itu seminggu sebelum aku nikah.', 'malam', () => di(540, 660, 1.5, () => bukuUtang([['Bu Lastri', '4.000.000'], ['tenda, kursi', '']]), -.03)),
      film('Waktu itu Ibu bilang, "Tenang, Ibu ada tabungan."', 'siang', () => { tokoh('ibu', 330, 1110, 1.25, { rasa: 'senang', lirik: 1 }); tokoh('dinda', 780, 1110, 1.25, { rasa: 'senang', lirik: -1 }); }),
      film('Aku telepon Ibu. Tiga kali mau nanya, tiga kali malah nanya masak apa.', 'hangat', () => { tokoh('dinda', 500, 1180, 1.55, { rasa: 'takut', kanan: [30, 0] }); di(752, 850, .95, B.hp, .1); }),
      film('Sayur asem. Kamu kenapa, kok suaranya gitu?', 'rumah', () => { tokoh('ibu', 500, 1180, 1.55, { rasa: 'biasa', lirik: 1, kanan: [30, 0] }); di(752, 850, .95, B.hp, .1); }, 'Ibu'),
      film('Nggak apa-apa. Kangen aja.', 'merah', () => dekat('dinda', { rasa: 'sedih', lirik: 1 }, 2), 'Dinda'),
      film('Malamnya aku hitung tabunganku. Rp1.650.000. Kurang banyak.', 'malam', () => { meja(760, '#0b4a50'); di(540, 640, 1.2, B.uang, -.05); di(860, 730, .8, B.koin); }),
      film('Terus aku ingat. Besok tanggal 3.', 'malam', () => { bayangan(() => blok(330, 200, 420, 420, 22, '#fffdf6')); blok(330, 200, 420, 100, [22, 22, 0, 0], '#cc3a2e'); t('BESOK', 540, 268, BIASA(48, 800), '#fff', 'center'); t('3', 540, 560, JUDUL(260), '#062a2e', 'center'); }),
      lanjut('Bilang Raka, atau beresin sendiri?', 'Episode 7, Minggu depan.')],
      '"Tenang, Ibu ada tabungan."\n\nBerapa banyak kalimat tenang dari orang tua yang baru kita pahami bertahun-tahun kemudian?\n\nBesok tanggal 3. Dinda harus milih.' + REKAAN, '"Tenang, Ibu ada tabungan." Berapa banyak kalimat tenang orang tua yang baru kita pahami belakangan? (cerita rekaan, bersambung)'),
    pos('r-ep7', 'cerita', 'Dua puluh menit yang paling lama', [
      sampul('cerita', 'Raka & Dinda, episode 7', '20 menit yang paling lama', () => { tokoh('dinda', 290, 1560, 1.35, { rasa: 'sedih', lirik: -1 }); tokoh('raka', 800, 1560, 1.35, { rasa: 'marah', lirik: 1 }); }, 144),
      film('Tanggal 3. Aturannya masih sama. Dua puluh menit, nggak boleh marah.', 'hangat', () => makan({ rasa: 'biasa' }, { rasa: 'senang' })),
      film('Ibu punya utang empat juta. Buat nikahan kita.', 'hangat', () => dekat('dinda', { rasa: 'takut' }, 1.8), 'Dinda'),
      film('Raka diam. Menit keempat, dia jawab.', 'hangat', () => dekat('raka', { rasa: 'biasa', lirik: 1 }, 1.8)),
      film('Kita baru aja selesai bayar punya Bapak.', 'merah', () => dekat('raka', { rasa: 'marah', lirik: -1 }, 2), 'Raka'),
      film('Dia nggak salah. Aku juga nggak salah. Itu yang bikin susah.', 'merah', () => { tokoh('dinda', 250, 1110, 1.2, { rasa: 'sedih', lirik: -1 }); tokoh('raka', 830, 1110, 1.2, { rasa: 'sedih', lirik: 1 }); }),
      film('Menit ke-19, Raka ambil kertas. Dia tulis: 4.000.000 dibagi 8.', 'hangat', () => { meja(560); di(540, 660, 1.1, () => { bayangan(() => blok(-330, -150, 660, 320, 10, '#fffdf6')); t('4.000.000 : 8', 0, 0, JUDUL(76), '#062a2e', 'center'); t('= 500.000', 0, 100, JUDUL(76), '#0e7c86', 'center'); }, -.04); }),
      film('Delapan bulan. Bapakku saja bisa kita lewatin, masa Ibumu nggak.', 'hangat', () => { lampuGantung(540); berdua({ rasa: 'sedih' }, { rasa: 'senang' }); meja(); }, 'Raka'),
      lanjut('Besok Dinda bawa cicilan pertama ke Bu Sri.', 'Yang terjadi di sana nggak ada di hitungan. Minggu depan.')],
      '"Dia nggak salah. Aku juga nggak salah. Itu yang bikin susah."\n\nPernah ada di obrolan seperti ini? Nomor berapa yang akhirnya menyelamatkan: diam dulu, ambil kertas, atau tidur dulu?' + REKAAN, 'Dia nggak salah, aku juga nggak salah, itu yang bikin susah. Kalau buntu soal uang, kamu diam dulu, ambil kertas, atau tidur dulu? (cerita rekaan)'),
    pos('r-ep8', 'cerita', 'Nama yang sengaja nggak dicoret', [
      sampul('cerita', 'Raka & Dinda, episode 8', 'Nama yang sengaja nggak dicoret', () => { tokoh('sri', 540, 1590, 1.65, { rasa: 'senang' }); }, 128),
      film('Aku taruh amplop di meja. Lima ratus ribu.', 'rumah', () => { toko(); meja(760); di(540, 730, 1.3, () => { bayangan(() => blok(-170, -100, 340, 190, 10, '#fff3dc')); bentuk('#e8c98f', () => { g.moveTo(-170, -100); g.lineTo(170, -100); g.lineTo(0, 20); }); }); }),
      film('Ini apa?', 'rumah', () => { toko(); dekat('sri', { rasa: 'kaget' }, 1.7); }, 'Bu Sri'),
      film('Cicilan punya Ibu.', 'rumah', () => { toko(); dekat('dinda', { rasa: 'takut' }, 1.7); }, 'Dinda'),
      film('Bu Sri ketawa. Terus nunjuk nampan kue di sebelah kasir.', 'rumah', () => { toko(); tokoh('sri', 330, 1130, 1.3, { rasa: 'senang', lirik: 1, kanan: [120, 60] }); meja(840); blok(620, 800, 360, 24, 10, '#dfe6ea'); [680, 760, 840, 920].forEach((x, i) => { bulat(x, 784, 38, 24, ['#4c9d63', '#f2a7bd', '#ffc65c', '#4c9d63'][i]); bulat(x, 776, 26, 12, 'rgba(255,255,255,.35)'); }); }),
      film('Ibumu bayar pakai itu. Tiap pagi, dua tahun. Lunas bulan lalu.', 'rumah', () => { toko(); dekat('sri', { rasa: 'senang' }, 1.8); }, 'Bu Sri'),
      film('Terus kenapa namanya belum dicoret?', 'rumah', () => { toko(); dekat('dinda', { rasa: 'sedih' }, 1.8); }, 'Dinda'),
      film('Kalau saya coret, dia nggak punya alasan mampir tiap pagi.', 'merah', () => dekat('sri', { rasa: 'biasa', lirik: -1 }, 2.1), 'Bu Sri'),
      film('Besok paginya aku datang lebih awal. Kami sarapan bertiga.', 'siang', () => { tokoh('sri', 200, 1110, 1.1, { rasa: 'senang', lirik: 1 }); tokoh('dinda', 880, 1110, 1.1, { rasa: 'senang', lirik: -1 }); tokoh('ibu', 540, 1130, 1.2, { rasa: 'senang' }); meja(880); }),
      lanjut('Siapa yang kamu datangi bukan karena urusannya, tapi karena orangnya?', 'Mampir minggu ini.')],
      '"Kalau saya coret, dia nggak punya alasan mampir tiap pagi."\n\nAda yang utangnya sudah lama lunas, tapi mampirnya jangan sampai berhenti.\n\nSiapa orang itu buatmu?' + REKAAN, '"Kalau saya coret, dia nggak punya alasan mampir tiap pagi." Siapa yang kamu datangi karena orangnya, bukan urusannya? (cerita rekaan, tamat musim 2)'),

    // ----- Cerita sekali duduk -----
    pos('r-diangkat', 'cerita', 'Kontak bernama "Jangan Diangkat"', [
      sampul('cerita', 'Cerita sekali duduk', 'Namanya di HP-ku: "Jangan Diangkat"', () => layarHp(540, 1160, 1.35, 'Panggilan masuk', 'Jangan', () => { t('Diangkat', 0, -48, JUDUL(56), '#fff', 'center'); panggilan(); }, '#04181a'), 122),
      film('Tiga tahun lalu dia pinjam Rp300.000. Janjinya seminggu.', 'siang', () => { tokoh('teman', 330, 1110, 1.25, { rasa: 'senang', lirik: 1 }); tokoh('raka', 780, 1110, 1.25, { rasa: 'senang', lirik: -1 }); }),
      film('Seminggu jadi sebulan. Pesanku cuma centang dua.', 'malam', () => layarHp(540, 500, 1.15, 'Bimo', '', () => { [[-20, -100, 'Bim, yang kemarin?'], [-20, 0, 'Bim?'], [-20, 100, 'Ya udah, gpp']].forEach(([x, y, s]) => { blok(x - 130, y - 44, 290, 76, 20, '#d6f5c9'); t(s, x - 108, y + 6, BIASA(28, 600), '#12301d'); }); })),
      film('Aku marah. Bukan soal uangnya. Kami dulu makan sebungkus berdua.', 'merah', () => dekat('raka', { rasa: 'marah' }, 1.9)),
      film('Jadi waktu dia mulai nelepon lagi, namanya kuganti. Kupikir, pasti mau pinjam lagi.', 'malam', () => { tokoh('raka', 500, 1180, 1.55, { rasa: 'biasa', lirik: 1, kanan: [30, 0] }); di(752, 850, .95, B.hp, .1); }),
      film('Sebulan sekali. Selalu tanggal gajian. Selalu nggak kuangkat.', 'malam', () => { [0, 1, 2, 3].forEach(i => { blok(170, 110 + i * 196, 740, 164, 30, '#fff'); bulat(256, 192 + i * 196, 42, 42, '#e0474c'); t('Panggilan tak terjawab', 330, 178 + i * 196, BIASA(42, 700), '#062a2e'); t('Tanggal 25', 330, 236 + i * 196, BIASA(36, 600), '#7d8798'); }); }),
      film('Kemarin kepencet. Suaranya kaget. Aku juga.', 'merah', () => dekat('raka', { rasa: 'kaget', lirik: 1 }, 2)),
      film('Akhirnya diangkat. Aku cuma mau minta nomor rekeningmu. Rekening yang lama nggak bisa.', 'siang', () => { tokoh('teman', 500, 1180, 1.55, { rasa: 'senang', kanan: [30, 0] }); di(752, 850, .95, B.hp, .1); }, 'Bimo'),
      lanjut('Dua tahun dia mau bayar. Dua tahun aku yang ngilang.', 'Siapa yang sudah lama nggak kamu angkat?')],
      'Kadang yang menghilang bukan yang ngutang.\n\nSiapa yang namanya sudah lama kamu ganti di kontak? Nggak usah ditulis. Cukup diingat.' + REKAAN, 'Dua tahun dia mau bayar, dua tahun aku yang ngilang. Siapa yang sudah lama nggak kamu angkat? (cerita rekaan)'),
    pos('r-pukultujuh', 'cerita', 'Bapak tetap berangkat pukul tujuh', [
      sampul('cerita', 'Cerita sekali duduk', 'Bapak di-PHK. Tapi tetap berangkat pukul tujuh.', () => { tokoh('bapak', 540, 1600, 1.6, { rasa: 'biasa', lirik: 1 }); }, 118),
      film('Aku tahu dari tetangga, bukan dari Bapak. Sudah tiga minggu.', 'merah', () => dekat('raka', { rasa: 'kaget', lirik: -1 }, 1.9)),
      film('Tapi pagi itu Bapak tetap pakai kemeja. Tetap bawa bekal. Tetap pamit.', 'siang', () => { tokoh('bapak', 540, 1180, 1.5, { rasa: 'senang', kanan: [70, -100] }); }),
      film('Aku ikuti dari jauh. Bapak berhenti di taman, dekat terminal.', 'siang', () => { blok(-700, 700, 2480, 400, 0, '#5d8a63'); [[150, 420], [900, 380]].forEach(([x, y]) => { blok(x - 18, y, 36, 300, 0, '#6b4a34'); bulat(x, y - 40, 150, 150, '#3f7a4e'); }); blok(340, 660, 420, 26, 8, '#8a5434'); blok(360, 686, 24, 110, 0, '#6b3f26'); blok(716, 686, 24, 110, 0, '#6b3f26'); tokoh('bapak', 550, 760, .62, { rasa: 'biasa', potong: 1 }); }),
      film('Duduk. Buka koran bagian lowongan. Lingkari satu, coret dua.', 'malam', () => di(540, 480, 1.7, () => { bayangan(() => blok(-240, -230, 480, 480, 6, '#ece7da')); t('LOWONGAN', 0, -160, JUDUL(56), '#2b2420', 'center'); for (let i = 0; i < 6; i++) { blok(-200 + (i % 2) * 210, -110 + Math.floor(i / 2) * 116, 190, 92, 4, '#d6cfbe'); blok(-186 + (i % 2) * 210, -92 + Math.floor(i / 2) * 116, 130, 12, 4, '#8d877b'); blok(-186 + (i % 2) * 210, -66 + Math.floor(i / 2) * 116, 90, 10, 4, '#aaa394'); } g.strokeStyle = '#cc3a2e'; g.lineWidth = 9; g.beginPath(); g.ellipse(-105, 52, 124, 62, 0, 0, 7); g.stroke(); garis([[20, -96], [190, -30]], 9, '#cc3a2e'); garis([[20, 136], [190, 202]], 9, '#cc3a2e'); }, -.04)),
      film('Bu, Bapak...', 'rumah', () => { tokoh('raka', 540, 1200, 1.55, { rasa: 'sedih', lirik: 1 }); }, 'Raka'),
      film('Ibu tahu. Dari hari pertama.', 'rumah', () => dekat('ibu', { rasa: 'biasa' }, 1.8), 'Ibu'),
      film('Makanya bekalnya Ibu lebihin. Biar kalau ada teman senasib, Bapak bisa nawarin.', 'rumah', () => { meja(700); di(540, 640, 1.3, () => { bayangan(() => blok(-240, -90, 480, 180, 30, '#3f8fc4')); blok(-216, -70, 220, 140, 18, '#fff'); blok(22, -70, 194, 64, 14, '#4c9d63'); blok(22, 8, 194, 62, 14, '#d58a4a'); }); }, 'Ibu'),
      film('Sorenya Bapak pulang. Ibu nanya, "Capek, Pak?" Bapak jawab, "Lumayan."', 'hangat', () => { tokoh('ibu', 330, 1110, 1.25, { rasa: 'senang', lirik: 1 }); tokoh('bapak', 780, 1110, 1.25, { rasa: 'senang', lirik: -1 }); }),
      lanjut('Hari ini, tanya kabar yang biasanya cuma bilang "lumayan".', 'Tanyanya pelan aja.')],
      '"Capek, Pak?"\n"Lumayan."\n\nAda orang yang bilang lumayan karena nggak mau kita ikut berat. Hari ini, coba tanya kabarnya. Pelan aja.' + REKAAN, 'Ada yang bilang "lumayan" karena nggak mau kita ikut berat. Hari ini, coba tanya kabarnya. (cerita rekaan)'),
    pos('r-reuni', 'cerita', 'Reuni, dan struk Rp1.340.000', [
      sampul('cerita', 'Cerita sekali duduk', 'Di reuni, aku yang bayar semuanya', () => { di(560, 1050, 1.25, () => { bayangan(() => blok(-230, -330, 460, 760, 6, '#fffdf6')); t('TOTAL', 0, -230, BIASA(44, 800), '#2b2420', 'center'); t('1.340.000', 0, -140, JUDUL(80), '#cc3a2e', 'center'); for (let i = 0; i < 7; i++) { blok(-190, -80 + i * 50, 200 - (i % 3) * 30, 14, 6, '#cfc8b8'); blok(110, -80 + i * 50, 80, 14, 6, '#cfc8b8'); } }, .06); }, 128),
      film('Sepuluh tahun nggak ketemu. Semua kelihatan berhasil.', 'hangat', () => { lampuGantung(540); tokoh('teman', 230, 1100, 1.05, { rasa: 'senang', lirik: 1, mulut: .4 }); tokoh('reporter', 560, 1100, 1.05, { rasa: 'senang' }); tokoh('raka', 880, 1100, 1.05, { rasa: 'biasa', lirik: -1 }); meja(850); }),
      film('Ada yang baru beli rumah. Ada yang baru pulang dari Jepang.', 'hangat', () => { lampuGantung(540); dekat('teman', { rasa: 'senang', mulut: .5 }, 1.7); }),
      film('Kamu sekarang di mana, Rak?', 'hangat', () => dekat('reporter', { rasa: 'senang', lirik: 1 }, 1.7), 'Teman'),
      film('Aku nggak jawab. Aku angkat tangan, minta bonnya.', 'hangat', () => { tokoh('raka', 540, 1200, 1.55, { rasa: 'senang', kanan: [90, -160] }); }),
      film('Rp1.340.000. Itu makan kami sebulan.', 'merah', () => dekat('raka', { rasa: 'takut' }, 2.1)),
      film('Di parkiran, yang baru beli rumah nyamperin. Motornya sama kayak punyaku.', 'malam', () => { tokoh('teman', 330, 1110, 1.25, { rasa: 'sedih', lirik: 1 }); tokoh('raka', 780, 1110, 1.25, { rasa: 'biasa', lirik: -1 }); }),
      film('Rak, makasih ya. Tadi aku sudah bingung mau bayar pakai apa.', 'malam', () => dekat('teman', { rasa: 'sedih' }, 1.8), 'Teman'),
      film('Kami duduk di trotoar sampai jam sebelas. Baru di situ reuninya mulai.', 'malam', () => { bulat(850, 150, 60, 60, '#fff3c4'); blok(-700, 860, 2480, 200, 0, '#062a2e'); tokoh('teman', 380, 1080, 1, { rasa: 'senang', lirik: 1 }); tokoh('raka', 720, 1080, 1, { rasa: 'senang', lirik: -1 }); }),
      lanjut('Berapa yang pernah kamu bayar supaya kelihatan baik-baik aja?', 'Nggak usah angkanya. Ceritanya aja.')],
      'Semua orang di meja itu pura-pura. Termasuk aku.\n\nPernah bayar mahal cuma supaya kelihatan baik-baik aja? Ceritain, nggak usah sebut angkanya.' + REKAAN, 'Semua orang di meja itu pura-pura, termasuk aku. Pernah bayar mahal supaya kelihatan baik-baik aja? (cerita rekaan)'),
    pos('r-kulkas', 'cerita', 'Kulkas dari gaji pertama', [
      sampul('cerita', 'Cerita sekali duduk', 'Kulkas dari gajiku nggak pernah dinyalain Ibu', () => di(500, 1200, 1.15, () => B.kulkas([])), 114),
      film('Gaji pertama, aku belikan Ibu kulkas. Ibu nangis.', 'siang', () => { di(810, 560, .85, () => { blok(-190, -400, 380, 800, 30, '#e6ebee'); blok(-190, -120, 380, 10, 0, '#b8c4ca'); blok(130, -300, 18, 120, 8, '#9aa7ae'); blok(130, -70, 18, 160, 8, '#9aa7ae'); bentuk('#cc3a2e', () => g.rect(-20, -400, 40, 800)); }); tokoh('ibu', 330, 1120, 1.3, { rasa: 'senang', lirik: 1 }); }),
      film('Dua bulan kemudian aku pulang. Kabelnya masih digulung.', 'rumah', () => { blok(-700, 800, 2480, 300, 0, '#3c4a42'); [0, 1, 2, 3].forEach(i => { g.strokeStyle = '#05262a'; g.lineWidth = 20; g.beginPath(); g.ellipse(540, 600 + i * 20, 190 - i * 10, 90, 0, 0, 7); g.stroke(); }); garis([[720, 620], [860, 500]], 20, '#05262a'); blok(840, 440, 90, 70, 14, '#05262a'); blok(918, 450, 40, 12, 4, '#cfd8dd'); blok(918, 486, 40, 12, 4, '#cfd8dd'); }),
      film('Ibu nggak suka?', 'rumah', () => dekat('raka', { rasa: 'sedih', lirik: 1 }, 1.8), 'Raka'),
      film('Suka. Sayang aja, nanti listriknya naik.', 'rumah', () => dekat('ibu', { rasa: 'senang', lirik: -1 }, 1.8), 'Ibu'),
      film('Aku kesal. Kubuka pintunya, mau kunyalakan sendiri.', 'merah', () => { tokoh('raka', 540, 1200, 1.55, { rasa: 'marah', lirik: 1 }); }),
      film('Isinya bukan makanan.', 'malam', () => di(500, 520, 1.15, () => { B.kulkas([]); blok(-180, -260, 150, 120, 6, '#ffc65c'); t('RAPOR', -105, -190, JUDUL(38), '#0b4f55', 'center'); bayangan(() => blok(10, -290, 160, 150, 6, '#fff')); blok(24, -276, 132, 110, 0, '#a5d8dc'); bulat(90, -200, 30, 34, '#c98d62'); bulat(90, -232, 34, 18, '#1d1a1f'); blok(-190, 20, 370, 60, 6, '#fffdf6'); t('IJAZAH', 0, 64, JUDUL(36), '#062a2e', 'center'); })),
      film('Raporku. Foto SD-ku. Ijazahku. Semua rapi, dibungkus plastik.', 'malam', () => { [[250, 420, -.1, 'RAPOR', '#ffc65c'], [560, 560, .05, 'IJAZAH', '#fffdf6'], [840, 380, .1, 'FOTO', '#cfe6f4']].forEach(([x, y, r, s, c]) => di(x, y, 1, () => { bayangan(() => blok(-150, -200, 300, 400, 10, c)); t(s, 0, 10, JUDUL(56), '#062a2e', 'center'); }, r)); }),
      film('Itu barang paling bagus di rumah ini. Ya buat nyimpen yang paling berharga.', 'hangat', () => dekat('ibu', { rasa: 'senang' }, 1.9), 'Ibu'),
      lanjut('Hadiah apa yang dipakai orang tuamu dengan cara yang nggak kamu duga?', 'Sekarang kulkasnya nyala. Token bulanannya dari aku.')],
      'Kukira Ibu nggak suka hadiahnya. Ternyata Ibu cuma punya jawaban sendiri soal apa yang paling berharga.\n\nHadiah apa yang dipakai orang tuamu dengan cara yang nggak kamu duga?' + REKAAN, 'Kulkas dari gaji pertamaku nggak pernah dinyalain. Ternyata isinya raporku. Hadiah apa yang dipakai orang tuamu dengan cara tak terduga? (cerita rekaan)'),

    // ----- Simpan -----
    pos('r-detektif2', 'simpan', 'Gaji masuk tanggal 25, habis tanggal 26', [
      sampul('simpan', 'Detektif dompet, kasus 2', 'Gajian tanggal 25. Tanggal 26, Rp0.', () => { kaca(520, 960, 1.35); t('Rp0', 520, 1010, JUDUL(150), '#cc3a2e', 'center'); }, 144),
      besar('simpan', 'Korban: gaji Rp4.000.000. Umurnya satu hari.', 'Nggak ada belanja apa pun di hari itu.', null, 128),
      tersangka(1, 'Kos', 1200000, 2800000, 'Wajib. Alibinya kuat. Langsung dilepas.', 'rumah'),
      tersangka(2, 'Cicilan HP', 650000, 2150000, 'Bulan keenam dari dua belas. HP-nya sudah lecet.', 'hp'),
      tersangka(3, 'Paylater', 1250000, 900000, 'Sebelas barang. Tujuh di antaranya aku lupa pernah beli.', 'paket'),
      tersangka(4, 'Bayar utang teman', 900000, 0, 'Dipinjam bulan lalu, karena bulan lalu juga habis tanggal 26.', 'orang'),
      besar('simpan', 'Pelakunya aku. Tapi aku yang bulan lalu.', 'Gaji hari ini sudah dipakai oleh kemarin.', null, 136),
      daftar('Putus rantainya pelan-pelan.', 'Simpan ini', 'Putus rantainya pelan-pelan', ['Tulis semua cicilan dan bulan terakhirnya.', 'Lunasi yang paling kecil dulu, biar terasa ada yang selesai.', 'Sebulan ini jangan tambah cicilan baru.', 'Uang dari cicilan yang lunas dipakai buat cicilan berikutnya.'], 48),
      besar('simpan', 'Gajimu bulan ini sudah dipakai siapa: kamu, atau kamu yang bulan lalu?', 'Kirim ke teman yang gajian bareng kamu.', null, 104)],
      'Gaji Rp4.000.000, umurnya satu hari. Nggak ada belanja apa pun.\n\nPelakunya ketemu di gambar ke-7. Cara memutus rantainya ada di gambar ke-8, simpan dulu.\n\n(Kasus dan angkanya contoh.)', 'Gajian tanggal 25, tanggal 26 sudah Rp0, padahal nggak belanja apa-apa. Pelakunya bikin diam sebentar. (kasus contoh)'),
    pos('r-naikgaji', 'simpan', 'Kalimat minta naik gaji', [
      sampul('simpan', 'Kalimat siap kirim', 'Mau minta naik gaji, tapi baru di pintu sudah keringetan', () => { tokoh('raka', 540, 1600, 1.5, { rasa: 'takut' }); [[330, 960], [760, 980], [350, 1090]].forEach(([x, y]) => bentuk('#0e7c86', () => { g.moveTo(x, y - 36); g.quadraticCurveTo(x + 28, y + 8, x, y + 16); g.quadraticCurveTo(x - 28, y + 8, x, y - 36); })); }, 108),
      besar('simpan', 'Yang bikin susah bukan kalimatnya. Tapi takut dibilang nggak tahu diri.', 'Padahal minta dibicarakan itu wajar.', null, 112),
      kirim('Minta waktunya dulu', 'Pak, minggu ini ada waktu 15 menit? Saya mau bahas perkembangan kerja saya.'),
      kirim('Buka dengan bukti', 'Setahun ini saya pegang dua klien tambahan, dan laporannya selalu tepat waktu.'),
      kirim('Baru sebut maunya', 'Dengan tanggung jawab sekarang, saya mau bahas penyesuaian gaji.'),
      kirim('Kalau jawabannya belum', 'Boleh tahu apa yang perlu saya capai, dan kapan bisa kita bahas lagi?'),
      daftar('Catat sebelum masuk ruangan.', 'Simpan ini', 'Catat sebelum masuk ruangan', ['Tiga hal yang kamu kerjakan di luar tugas awal.', 'Satu angka hasilnya, sekecil apa pun.', 'Angka yang kamu mau, dan angka terendah yang kamu terima.', 'Tanggal untuk bahas lagi, kalau jawabannya belum.'], 50),
      besar('simpan', 'Kalau ditolak, kamu tetap pulang bawa satu hal: tanggal.', 'Kirim ke teman yang sudah dua tahun gajinya segitu aja.', null, 116)],
      'Empat kalimat buat 15 menit yang paling bikin keringetan.\n\nGambar ke-7 disimpan dulu, dibaca lagi sebelum masuk ruangan.\n\nYang pernah berhasil: apa kalimat pembukamu?', 'Empat kalimat buat minta naik gaji tanpa merasa nggak tahu diri. Simpan, baca lagi sebelum masuk ruangan.'),
    pos('r-panduan', 'simpan', 'Panduan ngobrol uang 20 menit', [
      sampul('simpan', 'Simpan buat berdua', 'Ngobrol soal uang 20 menit, tanpa ada yang banting pintu', () => { tokoh('dinda', 300, 1590, 1.25, { rasa: 'biasa', lirik: 1 }); tokoh('raka', 790, 1590, 1.25, { rasa: 'biasa', lirik: -1 }); }, 108),
      tanya(1, 'Menit 0 sampai 3: makan dulu.', 'Serius. Jangan ada yang lapar, jangan ada yang baru pulang kerja.', 5),
      tanya(2, 'Menit 3 sampai 8: cerita, belum bahas angka.', 'Mulai dari: "Bulan ini yang bikin aku kepikiran…"', 5),
      tanya(3, 'Menit 8 sampai 14: buka angkanya bareng.', 'Yang masuk, yang wajib, yang sisa. Tiga angka dulu, cukup.', 5),
      tanya(4, 'Menit 14 sampai 18: pilih satu hal aja.', 'Satu yang mau diubah bulan depan. Kalau lima, nggak ada yang jalan.', 5),
      tanya(5, 'Menit 18 sampai 20: bilang makasih.', 'Sebut satu hal yang dia kerjakan bulan ini. Yang kecil juga boleh.', 5),
      daftar('Aturan mainnya.', 'Simpan ini', 'Aturan mainnya', ['Nggak boleh ungkit yang bulan-bulan lalu.', 'Kalau suaranya naik, istirahat lima menit.', 'Yang wajib jangan disalahkan: listrik, sekolah, obat, orang tua.', 'Habis 20 menit, berhenti. Lanjut bulan depan.'], 50),
      besar('simpan', 'Pasang di HP: tanggal 3, jam delapan malam.', 'Raka dan Dinda sudah nyoba. Menit ketujuh memang paling rawan.', null, 124)],
      'Lima bagian, 20 menit, satu bulan sekali.\n\nSimpan gambar ke-7 buat aturan mainnya. Kirim ke pasanganmu, kasih keterangan: "tanggal 3, ya".\n\nBerapa menit rekor kalian sebelum ada yang mulai sensi?', 'Ngobrol soal uang 20 menit tanpa banting pintu. Simpan, terus kirim ke pasangan: "tanggal 3, ya".'),
    pos('r-checkout', 'simpan', 'Butuh, atau cuma capek?', [
      sampul('simpan', '5 pertanyaan sebelum checkout', 'Kamu butuh ini, atau cuma lagi capek?', () => { layarHp(540, 1190, 1.3, 'Keranjang', '3 barang', () => { blok(-140, -50, 280, 80, 16, '#e2eeef'); blok(-140, 46, 280, 80, 16, '#e2eeef'); blok(-140, 200, 280, 80, 40, '#f5a524'); t('Checkout', 0, 254, BIASA(38, 700), '#062a2e', 'center'); }); }, 124),
      tanya(1, 'Jam berapa sekarang?', 'Kalau di atas jam sepuluh malam, simpan dulu. Besok pagi lihat lagi.', 5),
      tanya(2, 'Hari ini ada kejadian apa?', 'Dimarahin bos? Berantem? Mungkin yang kamu cari bukan barang.', 5),
      tanya(3, 'Kalau nggak diskon, masih mau?', 'Kalau jawabannya nggak, yang kamu suka diskonnya.', 5),
      tanya(4, 'Barang yang mirip, di rumah ada?', 'Buka lemari dulu. Dua menit.', 5),
      tanya(5, 'Tiga hari lagi, masih ingat?', 'Kalau masih ingat dan uangnya ada, beli. Nikmati. Nggak usah merasa bersalah.', 5),
      daftar('Lima pertanyaan dalam satu gambar.', 'Simpan ini', 'Jadikan wallpaper kalau perlu', ['Jam berapa sekarang?', 'Hari ini ada kejadian apa?', 'Kalau nggak diskon, masih mau?', 'Yang mirip, di rumah ada?', 'Tiga hari lagi, masih ingat?'], 54),
      besar('simpan', 'Barang apa yang kamu beli waktu capek, terus nggak pernah dipakai?', 'Punya kami: alat olahraga.', null, 114)],
      'Kadang yang kita masukkan ke keranjang itu capeknya, bukan barangnya.\n\nLima pertanyaan, simpan gambar ke-7. Kalau lolos semua, beli dan nikmati.\n\nBarang apa yang pernah kamu beli waktu capek, terus nggak pernah dipakai?', 'Kadang yang masuk keranjang itu capeknya, bukan barangnya. Lima pertanyaan sebelum checkout, simpan dulu.'),
    pos('r-darurat', 'simpan', 'Darurat atau bukan?', [
      sampul('simpan', 'Tebak-tebakan', 'Dana darurat boleh dipakai buat ini?', () => { di(540, 1060, 1.9, () => { bayangan(() => blok(-170, -160, 340, 330, 60, '#eef8ff')); blok(-120, -210, 240, 60, 16, '#0e7c86'); t('DARURAT', 0, 30, JUDUL(58), '#cc3a2e', 'center'); di(0, 110, .35, B.uang); }); }, 132),
      darurat(1, 'Ban motor bocor, besok kerja.', 'Darurat.', 'Nggak bisa ditunda, dan tanpa itu kamu nggak bisa cari uang.'),
      darurat(2, 'Konser idola, tiketnya tinggal hari ini.', 'Bukan.', 'Mendesak, tapi bukan darurat. Boleh kok, asal dari pos senang-senang.'),
      darurat(3, 'Kucing muntah dari pagi.', 'Darurat.', 'Dia nggak bisa bilang sakitnya di mana. Berangkat sekarang.'),
      darurat(4, 'Teman nikah lusa, belum ada amplop.', 'Bukan.', 'Tanggalnya sudah ada di undangan sejak bulan lalu.'),
      darurat(5, 'Sakit gigi, sudah tiga hari nggak tidur.', 'Darurat.', 'Makin ditunda, biasanya makin mahal.'),
      daftar('Tiga pertanyaan penentu.', 'Simpan ini', 'Tiga pertanyaan penentu', ['Kejadiannya nggak bisa kamu duga?', 'Nggak bisa ditunda sampai gajian?', 'Kalau dibiarkan, jadi lebih parah?'], 62),
      besar('simpan', 'Tiga-tiganya "iya"? Pakai. Memang itu gunanya.', 'Kasus apa yang bikin kamu bingung? Tulis, biar yang lain ikut nebak.', null, 124)],
      'Lima kasus, tebak dulu sebelum lihat bawahnya.\n\nGambar ke-7 isinya tiga pertanyaan penentu, simpan buat jaga-jaga.\n\nPunya kasus yang bikin bingung? Tulis di bawah, biar yang lain ikut nebak.', 'Darurat atau bukan? Lima kasus, plus tiga pertanyaan penentu yang bisa disimpan. Kasusmu apa?'),
    pos('r-pesta', 'simpan', 'Pesta 80 juta atau 25 juta', [
      sampul('simpan', 'Siapa yang lebih tenang?', 'Pesta 80 juta, atau pesta 25 juta?', () => { tokoh('dinda', 290, 1540, 1.35, { rasa: 'senang', lirik: 1 }); tokoh('teman', 790, 1540, 1.35, { rasa: 'senang', lirik: -1 }); }),
      duaOrang('Modal awal', ['Tabungan|80 juta', 'Pesta|80 juta'], ['Tabungan|40 juta', 'Pesta|25 juta'], 'Dua-duanya bahagia di pelaminan.', 'Siapa yang lebih tenang?', 'teman'),
      duaOrang('Sebulan kemudian', ['Sisa|Rp0', 'Kebutuhan|5 juta'], ['Sisa|15 juta', 'Kebutuhan|5 juta'], 'Tamunya sudah lupa menunya.', 'Siapa yang lebih tenang?', 'teman'),
      simpan('Napas setelah pesta: A nol bulan, B tiga bulan.', () => { judulSimpan('Siapa yang lebih tenang?', 'Napas setelah pesta', 108); [['A', 0, '0 bulan'], ['B', 3, '3 bulan']].forEach(([n, j, s], k) => { const y = 500 + k * 370; t(n, 80, y + 130, JUDUL(110), W.simpan.tulis); for (let i = 0; i < 4; i++) blok(190 + i * 206, y, 186, 180, 24, i < j ? '#0e7c86' : 'rgba(255,255,255,.6)'); t(s, 190, y + 270, JUDUL(76), W.simpan.tulis); }); }),
      besar('simpan', 'Pesta besar nggak salah.', 'Yang bikin berat itu kalau besoknya mulai dari nol, dan nggak ada yang berani bilang.', null, 160),
      daftar('Urutan ngitungnya dibalik.', 'Simpan ini', 'Coba dibalik urutannya', ['Tentukan dulu: mau punya napas berapa bulan setelah nikah.', 'Kurangi tabungan dengan angka itu.', 'Sisanya baru jadi biaya pesta.', 'Tamunya mengikuti biaya, bukan biayanya mengikuti tamu.'], 50),
      besar('simpan', 'Kalau boleh ngulang, bagian mana dari pesta yang kamu kecilin?', 'Yang belum nikah, simak komentarnya. Itu emas.', null, 116)],
      'Tamunya sudah lupa menunya. Cicilannya belum tentu.\n\nGambar ke-6: urutan ngitungnya dibalik, simpan sebelum ketemu vendor.\n\nYang sudah nikah: kalau boleh ngulang, bagian mana yang kamu kecilin?\n\n(Angkanya contoh.)', 'Pesta 80 juta atau 25 juta? Yang sudah nikah: kalau boleh ngulang, bagian mana yang kamu kecilin? (angka contoh)'),
    pos('r-kondangan', 'simpan', 'Kondangan empat kali sebulan', [
      sampul('simpan', 'Hitungan yang bikin sungkan', 'Bulan ini kondangan empat kali', () => { [[250, 980, -.14], [470, 900, -.04], [690, 960, .06], [850, 1080, .16]].forEach(([x, y, r]) => di(x, y, 1.35, () => { bayangan(() => blok(-140, -190, 280, 380, 14, '#fffdf6')); t('&', 0, 40, JUDUL(170), '#cc3a2e', 'center'); blok(-80, 90, 160, 10, 4, '#d8c9a8'); blok(-50, 118, 100, 10, 4, '#d8c9a8'); }, r)); }, 144),
      besar('simpan', 'Pertanyaannya selalu sama: isinya berapa, ya?', 'Terus kita nanya ke teman, yang juga nggak tahu.', null, 128),
      simpan('Kebiasaan lama: 4 amplop kali 150.000 sama dengan 600.000. Kagetnya di akhir bulan.', () => { judulSimpan('Cara lama', 'Mulai dari sungkan', 116); kartu(430, 560); t('4 amplop', 540, 580, BIASA(64, 700), W.simpan.tulis, 'center'); t('× Rp150.000', 540, 690, BIASA(64, 700), W.simpan.tulis, 'center'); t('Rp600.000', 540, 880, JUDUL(136), '#cc3a2e', 'center'); par('Kagetnya di akhir bulan.', 80, 1120, 920, JUDUL(76), 80, W.simpan.tulis); }),
      simpan('Cara tenang: Rp400.000 dibagi 4 sama dengan Rp100.000 per amplop. Kagetnya nggak ada.', () => { judulSimpan('Cara tenang', 'Mulai dari yang kamu punya', 100); kartu(430, 560); t('Jatah kondangan Rp400.000', 540, 580, BIASA(56, 700), W.simpan.tulis, 'center'); t('dibagi 4', 540, 690, BIASA(64, 700), W.simpan.tulis, 'center'); t('Rp100.000', 540, 880, JUDUL(136), '#0e7c86', 'center'); par('Kagetnya nggak ada.', 80, 1120, 920, JUDUL(76), 80, W.simpan.tulis); }),
      kirim('Kalau memang nggak bisa datang', 'Selamat, ya! Maaf banget aku nggak bisa datang. Doaku yang paling panjang buat kalian.'),
      kirim('Kalau yang nikah teman dekat', 'Aku nggak bisa ngasih banyak. Tapi hari itu aku kosongin, kamu butuh dibantu apa?'),
      besar('simpan', 'Yang ngundang ingat kamu datang. Bukan isi amplopnya.', 'Kalau dia ingat isi amplopnya, itu cerita lain.', null, 124),
      besar('simpan', 'Rekor kondanganmu sebulan berapa kali?', 'Kirim ke teman yang Sabtu ini kondangan lagi.', null, 130)],
      'Isinya berapa, ya? Pertanyaan paling sering ditanyakan di parkiran gedung.\n\nMulai dari jatah yang kamu punya, bukan dari sungkannya. Dua kalimat siap kirimnya ada di gambar ke-5 dan ke-6.\n\nRekor kondanganmu sebulan berapa kali?\n\n(Angkanya contoh.)', 'Kondangan empat kali sebulan, isinya berapa? Mulai dari jatah yang kamu punya, bukan dari sungkannya. (angka contoh)'),
    pos('r-katanya', 'simpan', 'Katanya, soal uang', [
      sampul('simpan', 'Katanya…', '5 kalimat soal uang yang sering kita telan mentah-mentah', () => { tokoh('dinda', 540, 1610, 1.5, { rasa: 'biasa', lirik: 1 }); }, 108),
      mitos('Nabung nanti aja, kalau gaji sudah gede.', 'Rp10.000 sehari jadi Rp300.000 sebulan. Yang dilatih kebiasaannya dulu, jumlahnya menyusul.'),
      mitos('Diskon 50 persen, hemat seratus ribu!', 'Kalau dari awal nggak niat beli, kamu bukan hemat seratus ribu. Kamu keluar seratus ribu.'),
      mitos('Uang harus dipegang istri.', 'Dipegang siapa pun yang paling tahan lihat angka. Yang penting dua-duanya tahu.'),
      mitos('Ngomongin uang itu nggak romantis.', 'Tahu pasanganmu takut apa, terus bantu jagain, itu lumayan romantis.'),
      mitos('Orang yang uangnya pas-pasan pasti boros.', 'Sering kali uangnya habis untuk yang wajib: rumah, makan, obat, orang tua. Itu tanggung jawab, bukan boros.'),
      besar('simpan', 'Mana yang paling sering kamu dengar di rumah?', 'Kirim nomor 3 ke grup keluarga. Siapkan mental.', null, 128)],
      'Lima kalimat yang sering kita dengar, lalu kita percaya begitu saja.\n\nNomor 5 paling penting: habis untuk yang wajib itu tanggung jawab, bukan boros.\n\nMana yang paling sering kamu dengar di rumah?', 'Lima kalimat soal uang yang sering kita telan mentah-mentah. Mana yang paling sering kamu dengar di rumah?'),

    // ----- Komedi -----
    pos('r-malam', 'komedi', 'Sidang: aku jam 10 pagi vs jam 11 malam', [
      sampul('komedi', 'Sidang dompet, perkara 2', 'Aku jam 10 pagi vs aku jam 11 malam', () => { tokoh('dinda', 290, 1550, 1.35, { rasa: 'marah', lirik: 1 }); tokoh('dinda', 800, 1550, 1.35, { rasa: 'senang', lirik: -1 }); }, 124),
      lucu(() => { hakim('kaget'); balon('"Kalian lagi? Baru juga selesai yang kemarin."', 540, 80, 540, '#fff', 820, 72); }, 'Hakim: Kalian lagi? Baru juga selesai yang kemarin.'),
      lucu(() => { terdakwa('dinda', 'Jam 10 pagi', { rasa: 'marah', mulut: .4 }); balon('"Yang Mulia, saya sudah hapus aplikasinya!"', 540, 130, 540, '#fff', 800, 80); }, 'Jam 10 pagi: Saya sudah hapus aplikasinya!'),
      lucu(() => { terdakwa('dinda', 'Jam 11 malam', { rasa: 'senang' }); balon('"Saya unduh lagi. Katanya kangen."', 540, 130, 540, '#fff', 800, 88); }, 'Jam 11 malam: Saya unduh lagi. Katanya kangen.', '#0b4f55'),
      lucu(() => { paket(360, 960, 1.4); paket(700, 990, 1.2); paket(540, 700, 1.1); blok(-700, 1140, 2480, 900, 0, '#0b4f55'); blok(250, 1180, 580, 92, 16, '#fff1dc'); t('Saksi: tiga paket', 540, 1244, JUDUL(52), '#062a2e', 'center'); balon('"Kami bahkan belum dibuka."', 540, 200, 540, '#fff', 800, 84); }, 'Saksi, tiga paket: Kami bahkan belum dibuka.'),
      lucu(() => { terdakwa('dinda', 'Jam 11 malam', { rasa: 'takut', kiri: [-60, -60], kanan: [60, -60] }); balon('"Tapi gratis ongkir, Yang Mulia."', 540, 130, 540, '#fff', 800, 88); }, 'Jam 11 malam: Tapi gratis ongkir, Yang Mulia.', '#0b4f55'),
      lucu(() => { hakim('kaget'); balon('"…minimal belanjanya berapa?"', 540, 170, 540, '#fff', 820, 88); }, 'Hakim: Minimal belanjanya berapa?'),
      gelapkan(() => { par('Sidang ditunda.', 76, 330, 930, JUDUL(170), 170, '#fff1dc'); par('Hakimnya lagi checkout.', 76, 760, 930, JUDUL(130), 130, '#ffc65c'); }, 'Sidang ditunda. Hakimnya lagi checkout.'),
      besar('komedi', 'Kamu versi jam berapa yang paling bahaya?', 'Tag saksinya.', null, 136)],
      'Perkara nomor 2. Terdakwanya orang yang sama, jamnya beda. Hakimnya ikut kena.\n\nKamu versi jam berapa yang paling bahaya?', 'Aku jam 10 pagi hapus aplikasi, aku jam 11 malam unduh lagi. Kamu versi jam berapa yang paling bahaya?'),
    pos('r-bapak', 'komedi', 'Kalimat Bapak dan artinya', [
      sampul('komedi', 'Omongan orang rumah', 'Kalimat Bapak, dan yang sebenarnya terjadi', () => tokoh('bapak', 540, 1600, 1.6, { rasa: 'biasa', lirik: 1 }), 120),
      kata('Nggak usah panggil tukang.', 'Tiga hari tanpa air.', { rasa: 'senang' }, null, 'bapak', 'Yang terjadi:'),
      kata('Bapak sudah tahu jalannya.', 'Kita lihat laut. Tujuannya gunung.', { rasa: 'senang', lirik: 1 }, null, 'bapak', 'Yang terjadi:'),
      kata('Masih bisa dipakai.', 'Kipas angin yang seumur aku.', { rasa: 'biasa' }, null, 'bapak', 'Yang dimaksud:'),
      kata('Bapak nggak ngantuk.', 'TV nonton Bapak.', { rasa: 'tidur' }, null, 'bapak', 'Yang terjadi:'),
      kata('Buat apa beli sandal baru?', 'Uangnya buat sepatu sekolahku.', { rasa: 'senang', lirik: -1 }, null, 'bapak', 'Yang baru kutahu:'),
      kata('Uang Bapak ada, pakai aja.', 'Itu yang terakhir.', { rasa: 'senang' }, null, 'bapak', 'Yang baru kutahu:'),
      gelapkan(() => { tokoh('raka', 540, 1720, 2.2, { rasa: 'sedih' }); par('Lucunya, sekarang aku juga bilang "masih bisa dipakai".', 76, 200, 930, JUDUL(98), 100, '#fff1dc'); }, 'Lucunya, sekarang aku juga bilang masih bisa dipakai.'),
      besar('komedi', 'Kalimat andalan Bapakmu apa?', 'Tulis persis kayak dia ngomongnya.', null, 150)],
      'Mulainya mau ngetawain Bapak. Ujungnya kok jadi diam.\n\nKalimat andalan Bapakmu apa? Tulis persis kayak dia ngomongnya.', 'Mulainya mau ngetawain Bapak, ujungnya kok jadi diam. Kalimat andalan Bapakmu apa?'),
    pos('r-keluarga', 'komedi', 'Grup KELUARGA BESAR', [
      sampul('komedi', 'Riwayat sebuah grup', 'Patungan AC di grup keluarga', () => { [['Om Heru', 'Selamat pagi semua', 80, 620], ['Tante Wati', 'Setuju', 240, 840], ['Mas Doni', 'Atur aja, ikut', 130, 1060]].forEach(([a, b, x, y]) => { blok(x, y, 780, 180, 36, '#fff'); t(a, x + 44, y + 62, BIASA(38, 800), '#a8590a'); t(b, x + 44, y + 134, BIASA(54, 700), '#062a2e'); }); }, 140),
      grup('KELUARGA BESAR', 27, [['Kamu', 'AC Nenek rusak. Patungan, yuk. Per orang 150 ribu.'], ['Om Heru', 'Setuju!!'], ['Tante Wati', 'Setuju, ide bagus', '#0e7c86'], ['Mas Doni', 'Atur aja, ikut', '#35804f']]),
      grup('KELUARGA BESAR', 27, [['', 'Hari ke-3'], ['Kamu', 'Yang sudah transfer: aku'], ['Om Heru', 'Mantap. Lanjutkan.'], ['Tante Wati', 'Semangat', '#0e7c86']]),
      grup('KELUARGA BESAR', 27, [['', 'Hari ke-5'], ['Om Heru', '(Video: Bahaya Tidur Pakai AC)'], ['Kamu', 'Om…'], ['Om Heru', 'Cuma berbagi info']]),
      grup('KELUARGA BESAR', 27, [['', 'Hari ke-7'], ['Nenek', 'Ini grup apa ya', '#7b4a8f'], ['Nenek', 'AC sudah Nenek benerin sendiri', '#7b4a8f'], ['Nenek', 'Kapasitornya aja. 85 ribu.', '#7b4a8f']]),
      grup('KELUARGA BESAR', 27, [['Om Heru', 'Alhamdulillah, berkat kekompakan kita'], ['Tante Wati', 'Kompak selalu', '#0e7c86'], ['Kamu', 'Yang 150 ribu tadi…'], ['', 'Dibaca 26 orang']]),
      besar('komedi', 'Di grup keluargamu, kamu yang mana?', 'Yang ngajak, yang setuju, yang kirim video, atau Nenek?', null, 128)],
      'Semua setuju. Yang transfer satu. Yang benerin Nenek.\n\nDi grup keluargamu, kamu yang mana: yang ngajak, yang setuju, yang kirim video, atau Nenek?', 'Semua setuju, yang transfer satu, yang benerin Nenek. Di grup keluargamu, kamu yang mana?'),
    pos('r-diskon', 'komedi', 'Tutorial pura-pura nggak lihat diskon', [
      sampul('komedi', 'Tutorial, 6 langkah', 'Cara pura-pura nggak lihat diskon', () => { tokoh('dinda', 540, 1600, 1.5, { rasa: 'takut', lirik: -1 }); di(850, 900, 1, () => { bulat(0, 0, 150, 150, '#cc3a2e'); t('70%', 0, 34, JUDUL(110), '#fff', 'center'); }, .12); }, 130),
      langkah(1, 'Letakkan HP. Layarnya ke bawah.', () => { blok(-700, 1080, 2480, 900, 0, '#0e6a73'); di(540, 1040, 1.3, () => { blok(-190, -36, 380, 56, 26, '#04181a'); }); }),
      langkah(2, 'Tarik napas. Ingat tujuan hidup.', () => tokoh('dinda', 540, 1590, 1.5, { rasa: 'tidur' })),
      langkah(3, 'HP bunyi. Mungkin penting. Mungkin Ibu.', () => tokoh('dinda', 540, 1590, 1.5, { rasa: 'kaget', lirik: 1 })),
      langkah(4, 'Bukan Ibu. "Voucher kamu habis 12 menit lagi."', () => { di(540, 1000, 1.25, () => { bayangan(() => blok(-330, -110, 660, 240, 40, '#fff')); bulat(-220, 10, 64, 64, '#cc3a2e'); t('%', -220, 34, JUDUL(76), '#fff', 'center'); t('Habis dalam', -120, -14, BIASA(42, 600), '#7a6a60'); t('11:59', -124, 80, JUDUL(100), '#cc3a2e'); }, -.03); }),
      langkah(5, 'Lihat aja. Lihat kan nggak bayar.', () => { tokoh('dinda', 460, 1590, 1.5, { rasa: 'senang', lirik: 1, kanan: [30, 0] }); di(720, 1250, 1.1, B.hp, .1); }),
      langkah(6, 'Paket akan tiba besok.', () => { paket(540, 1060, 2); }),
      gelapkan(() => { par('Selamat. Kamu gagal dengan sangat rapi.', 76, 420, 930, JUDUL(136), 138, '#fff1dc'); par('Ulangi dari langkah 1.', 80, 1130, 900, BIASA(56, 600), 74, '#ffc65c'); }, 'Selamat. Kamu gagal dengan sangat rapi. Ulangi dari langkah 1.'),
      besar('komedi', 'Biasanya kamu gagal di langkah berapa?', 'Jawab angkanya aja.', null, 140)],
      'Tutorial paling jujur soal nahan diri.\n\nBiasanya kamu gagal di langkah berapa? Jawab angkanya aja.', 'Tutorial pura-pura nggak lihat diskon. Biasanya kamu gagal di langkah berapa? Jawab angkanya aja.'),
    pos('r-tipe', 'komedi', 'Enam tipe orang waktu patungan bayar', [
      sampul('komedi', 'Setelah makan bareng', '6 tipe orang waktu bonnya datang', () => { di(540, 1090, 1.15, () => { bayangan(() => blok(-210, -330, 420, 760, 6, '#fffdf6')); t('BON', 0, -220, JUDUL(90), '#2b2420', 'center'); for (let i = 0; i < 8; i++) { blok(-160, -150 + i * 54, 190 - (i % 3) * 30, 14, 6, '#cfc8b8'); blok(90, -150 + i * 54, 70, 14, 6, '#cfc8b8'); } }, -.05); }, 136),
      tipe(1, 'Si Toilet', 'Bentar ya, ke belakang dulu.', 'teman', { rasa: 'takut', lirik: 1 }),
      tipe(2, 'Si Kalkulator', 'Kamu tadi nambah es batu, kan?', 'dinda', { rasa: 'marah' }),
      tipe(3, 'Si Bagi Rata', 'Udah, bagi rata aja!', 'raka', { rasa: 'senang', mulut: .4 }),
      lucu(() => { t('Catatan', 80, 126, JUDUL(44, 600), W.komedi.aksen); par('Yang ngomong "bagi rata" barusan makan steak.', 76, 260, 930, JUDUL(124), 126, '#062a2e'); di(540, 1060, 1.5, () => { bulat(0, 30, 260, 90, '#fff'); bulat(-10, 0, 170, 70, '#7a3b2a'); [-90, -30, 30, 90].forEach(x => garis([[x - 20, -30], [x + 10, 30]], 9, '#4d2115')); bulat(150, 20, 34, 24, '#4c9d63'); }); }, 'Yang ngomong bagi rata barusan makan steak.'),
      tipe(4, 'Si Nanti', 'Pakai kamu dulu, nanti aku ganti.', 'teman', { rasa: 'senang' }),
      tipe(5, 'Si Talangin', 'Ya udah, aku dulu.', 'dinda', { rasa: 'sedih' }),
      tipe(6, 'Si Diam-diam', 'Sudah kubayar tadi.', 'bapak', { rasa: 'senang' }),
      besar('komedi', 'Kamu tipe berapa? Yang jujur.', 'Tag Si Nanti. Bilang aja nggak sengaja.', null, 140)],
      'Bonnya datang, sifat aslinya keluar.\n\nKamu tipe berapa? Tag Si Nanti, bilang aja nggak sengaja.', 'Enam tipe orang waktu bonnya datang. Kamu tipe berapa? Tag Si Nanti, bilang aja nggak sengaja.'),
    pos('r-artinya', 'komedi', 'Kalimat teman dan artinya', [
      sampul('komedi', 'Kamus pertemanan', 'Yang diucapkan teman, dan artinya', () => { tokoh('teman', 300, 1560, 1.35, { rasa: 'senang', lirik: 1 }); tokoh('raka', 790, 1560, 1.35, { rasa: 'biasa', lirik: -1 }); }, 136),
      kata('Deket kok tempatnya.', 'Ongkirnya 48 ribu.', { rasa: 'senang' }, null, 'teman', 'Artinya:'),
      kata('Murah kok di sini.', 'Air putihnya 25 ribu.', { rasa: 'senang' }, null, 'teman', 'Artinya:'),
      kata('Aku ada bisnis bagus.', 'Kamu diminta ngajak dua orang.', { rasa: 'senang', lirik: 1 }, null, 'teman', 'Artinya:'),
      kata('Kapan-kapan kita ngumpul.', 'Ini perpisahan.', { rasa: 'senang' }, null, 'teman', 'Artinya:'),
      kata('Lagi bokek, nih.', 'Besok dia posting liburan.', { rasa: 'sedih' }, null, 'teman', 'Artinya:'),
      kata('Kamu lagi butuh nggak? Aku ada.', 'Persis seperti yang diucapkan.', { rasa: 'biasa' }, null, 'teman', 'Artinya:'),
      besar('komedi', 'Yang terakhir cuma ada satu dua orang.', 'Kirim ke dia. Dia bakal ngerti.', null, 140)],
      'Kamus ini lucu sampai halaman terakhir.\n\nTeman yang nomor 6 itu biasanya cuma ada satu dua orang. Kirim ini ke dia, dia bakal ngerti.', 'Kamus pertemanan, lucu sampai halaman terakhir. Kirim ke teman yang nomor 6.'),
    pos('r-kopi', 'komedi', 'Wawancara: kopi susu merasa difitnah', [
      sampul('komedi', 'Wawancara eksklusif', 'Kopi susu akhirnya buka suara', () => { tokoh('reporter', 280, 1570, 1.35, { rasa: 'biasa', lirik: 1, kanan: [70, -40] }); kopi(800, 1080, 3); }, 140),
      ...[['Anda sering dituduh bikin orang nggak punya rumah.', 0], ['Saya 18 ribu, Mbak. Rumahnya berapa?', 1], ['Tapi Anda diminum tiap hari.', 0], ['Yang manggil siapa? Saya nggak pernah nelepon.', 1], ['Ada pesan untuk yang menuduh?', 0], ['Coba tanya admin bulanan, biaya layanan, sama langganan yang lupa dimatikan. Mereka nggak pernah diwawancara.', 1]].map(([s, dia]) => lucu(() => { if (dia) { kopi(540, 1050, 3.6); [-1, 1].forEach(q => { bulat(540 + q * 62, 1070, 30, 34, '#fff'); bulat(540 + q * 62, 1076, 14, 17, '#062a2e'); garis([[540 + q * 98, 1010], [540 + q * 36, 1030]], 11, '#062a2e'); }); garis([[500, 1160], [540, 1140], [580, 1160]], 11, '#062a2e'); } else tokoh('reporter', 540, 1590, 1.5, { rasa: 'biasa', mulut: .3, kanan: [60, -60] }); balon(`"${s}"`, 540, 110, 540, '#fff', 840, s.length > 80 ? 60 : 78); }, (dia ? 'Kopi: ' : 'Reporter: ') + s, dia ? '#0e6a73' : 'komedi')),
      gelapkan(() => { par('Narasumber lalu diminum.', 76, 480, 930, JUDUL(160), 162, '#fff1dc'); par('Wawancara selesai.', 80, 1130, 900, BIASA(56, 600), 74, '#ffc65c'); }, 'Narasumber lalu diminum. Wawancara selesai.'),
      besar('komedi', 'Siapa lagi yang perlu diwawancara?', 'Usulkan narasumber. Biaya parkir sudah antre.', null, 138)],
      'Setelah bertahun-tahun disalahkan, akhirnya dia bicara.\n\nSiapa lagi yang perlu diwawancara? Biaya parkir sudah antre.', 'Setelah bertahun-tahun disalahkan, kopi susu akhirnya buka suara. Siapa lagi yang perlu diwawancara?'),
    pos('r-token', 'komedi', 'Token listrik kos lantai 2', [
      sampul('komedi', 'Riwayat sebuah grup', 'KOS LANTAI 2: token tinggal 3 kWh', () => { di(540, 1050, 1.35, () => { bayangan(() => blok(-230, -260, 460, 560, 36, '#fff')); blok(-180, -200, 360, 150, 14, '#c7d9b7'); t('3,00 kWh', 0, -104, JUDUL(68), '#22331b', 'center'); for (let i = 0; i < 9; i++) blok(-150 + (i % 3) * 110, Math.floor(i / 3) * 84, 80, 62, 12, '#e6ddd3'); bulat(186, -226, 16, 16, '#e0474c'); }); }, 124),
      grup('KOS LANTAI 2', 6, [['Kamar 5', 'Token tinggal 3 kWh'], ['Kamar 7', 'Giliran siapa?', '#0e7c86'], ['', 'Dibaca 6 orang'], ['', 'Hening']]),
      grup('KOS LANTAI 2', 6, [['Kamar 8', 'Aku jarang di kos', '#35804f'], ['Kamar 7', 'Aku cuma ngecas HP', '#0e7c86'], ['Kamar 9', 'Aku pakai lilin', '#7b4a8f'], ['Kamar 5', 'Yang pakai AC siapa']]),
      grup('KOS LANTAI 2', 6, [['', 'Kamar 10 sedang mengetik…'], ['', 'Kamar 10 berhenti mengetik'], ['Kamar 5', 'Kamar 10?'], ['Kamar 10', 'Apa itu AC', '#cc3a2e']]),
      gelapkan(() => { [[260, 520], [700, 520], [480, 860]].forEach(([x, y]) => { [-1, 1].forEach(q => { bulat(x + q * 44, y, 26, 30, '#fff'); bulat(x + q * 44, y + 4, 11, 13, '#062a2e'); }); }); par('Pukul 21.14. Gelap.', 76, 240, 930, JUDUL(120), 122, '#fff1dc'); }, 'Pukul 21.14. Gelap.'),
      grup('KOS LANTAI 2', 6, [['', '21.15'], ['Kamar 7', 'Aku transfer 50', '#0e7c86'], ['Kamar 8', '50', '#35804f'], ['Kamar 9', '50. Lilinku habis.', '#7b4a8f'], ['Kamar 10', '100. Maaf.', '#cc3a2e']]),
      besar('komedi', 'Ternyata bisa cepat, kalau sudah gelap.', 'Kamu kamar nomor berapa?', null, 136)],
      'Enam orang, 3 kWh, dan satu AC yang tidak mengaku.\n\nKamu kamar nomor berapa? Kirim ke grup kosmu.', 'Enam orang, 3 kWh, satu AC yang tidak mengaku. Kamu kamar nomor berapa?'),
  ];

  // ===== Musiman: dipakai lagi tiap tahun di waktunya =====
  const MUSIMAN = [
    pos('m-puasa', 'simpan', 'Uang bulan puasa', [
      sampul('simpan', 'Khusus Ramadan', 'Makannya dua kali. Kok belanjanya naik?', () => { di(300, 1080, 1.7, () => { bulat(0, 0, 150, 46, '#fff'); [[-60, -24], [0, -34], [60, -24], [-30, -56], [34, -58]].forEach(([x, y]) => bulat(x, y, 36, 24, '#7a3b2a')); }); di(780, 1050, 1.5, () => { blok(-80, -140, 160, 270, 20, 'rgba(255,255,255,.7)'); blok(-68, -70, 136, 188, 14, '#ff6f61'); [[-30, -30], [26, 10], [-16, 60]].forEach(([x, y]) => blok(x - 20, y - 20, 40, 40, 8, 'rgba(255,255,255,.55)')); }); }, 130),
      besar('simpan', 'Karena yang belanja bukan perut. Yang belanja itu jam lima sore.', 'Kita belanja waktu paling lapar.', null, 122),
      daftar('Lima pos yang sering lupa dihitung.', 'Tebak dulu', 'Lima pos yang sering lupa', ['Takjil, tiap hari.', 'Buka bersama, tiap minggu.', 'Kiriman buat keluarga dan tetangga.', 'Baju, dan baju anak.', 'Ongkos mudik.'], 54),
      simpan('Hitung contoh: takjil Rp20.000 kali 30 hari sama dengan Rp600.000.', () => { judulSimpan('Contoh satu pos', 'Takjil aja dulu', 120); kartu(430, 560); t('Rp20.000 sehari', 540, 580, BIASA(64, 700), W.simpan.tulis, 'center'); t('× 30 hari', 540, 690, BIASA(64, 700), W.simpan.tulis, 'center'); t('Rp600.000', 540, 880, JUDUL(136), W.simpan.aksen, 'center'); par('Nggak salah. Yang penting sudah tahu dari awal.', 80, 1110, 920, BIASA(50, 600), 68, W.simpan.tulis); }),
      daftar('Tiga kebiasaan kecil.', 'Simpan ini', 'Tiga kebiasaan kecil', ['Belanja habis sahur, atau habis berbuka. Jangan jam lima.', 'Tentukan dari awal: bukber berapa kali.', 'Sedekah dan kiriman dihitung duluan, bukan dari sisa.'], 56),
      besar('simpan', 'Takjil apa yang selalu kamu beli, tapi nggak pernah habis?', 'Punya kami: kolak, porsi dua.', null, 122)],
      'Makan jadi dua kali, belanjanya malah naik. Pelakunya jam lima sore.\n\nGambar ke-5 isinya tiga kebiasaan kecil, simpan sebelum hari pertama.\n\nTakjil apa yang selalu kamu beli, tapi nggak pernah habis?', 'Makan jadi dua kali, belanjanya malah naik. Pelakunya jam lima sore. Takjil apa yang selalu kamu beli tapi nggak pernah habis?'),
    pos('m-bukber', 'komedi', 'Grup BUKBER FIX!!!', [
      sampul('komedi', 'Khusus Ramadan', 'BUKBER FIX!!! (tahun keempat)', () => { [['Tio', 'Tahun ini harus jadi!', 80, 680], ['Rani', 'HARUS', 240, 890], ['Dimas', 'Tanggal berapa aja bisa', 130, 1090]].forEach(([a, b, x, y]) => { blok(x, y, 780, 180, 36, '#fff'); t(a, x + 44, y + 62, BIASA(38, 800), '#a8590a'); t(b, x + 44, y + 134, BIASA(54, 700), '#062a2e'); }); }, 136),
      grup('BUKBER FIX!!!', 18, [['', 'Puasa hari ke-2'], ['Tio', 'Tanggal berapa nih?'], ['Rani', 'Bebas', '#0e7c86'], ['Dimas', 'Bebas', '#35804f'], ['Kamu', 'Sabtu?']]),
      grup('BUKBER FIX!!!', 18, [['Rani', 'Sabtu nggak bisa', '#0e7c86'], ['Dimas', 'Sabtu keluarga', '#35804f'], ['Kamu', 'Katanya bebas'], ['Rani', 'Bebas selain Sabtu', '#0e7c86']]),
      grup('BUKBER FIX!!!', 18, [['', 'Puasa hari ke-24'], ['Tio', 'Jadi kapan?'], ['Dimas', 'Aku sudah mudik', '#35804f'], ['Rani', 'Aku juga', '#0e7c86']]),
      grup('HALALBIHALAL FIX!!!', 18, [['', 'Kamu mengganti nama grup'], ['Tio', 'GAS!!'], ['Rani', 'GAAASSS', '#0e7c86'], ['Dimas', 'Tanggal berapa aja bisa', '#35804f']]),
      besar('komedi', 'Grupmu sudah sampai tahap mana?', 'Kirim sekarang, mumpung Sabtunya masih ada.', null, 138)],
      'Bebas, katanya. Asal bukan Sabtu.\n\nGrupmu sudah sampai tahap mana? Kirim sekarang, mumpung Sabtunya masih ada.', 'Bebas, katanya. Asal bukan Sabtu. Grup bukbermu sudah sampai tahap mana?'),
    pos('m-thr', 'simpan', 'THR: sebelum sempat jadi kenangan', [
      sampul('simpan', 'Khusus THR', 'THR cair. Umurnya biasanya berapa hari?', () => { di(540, 1010, 1.9, B.uang, -.08); }, 130),
      besar('simpan', 'THR itu ditunggu setahun, habisnya nggak terasa.', 'Bukan karena boros. Karena semua orang menunggu bersamaan.', null, 128),
      daftar('Lima amplop.', 'Coba begini', 'Bagi lima, sebelum dipakai', ['Yang wajib: zakat, dan yang sudah ditunggu.', 'Orang tua.', 'Mudik, pulang dan baliknya.', 'Lebaran: baju, kue, salam tempel.', 'Kamu, setelah Lebaran.'], 54),
      simpan('Contoh THR Rp4.000.000 dibagi: wajib 600.000, orang tua 800.000, mudik 1.200.000, Lebaran 900.000, setelah Lebaran 500.000.', () => { judulSimpan('Contoh', 'THR Rp4.000.000', 116); kartu(370, 740); [['Wajib', '600.000'], ['Orang tua', '800.000'], ['Mudik', '1.200.000'], ['Lebaran', '900.000'], ['Setelah Lebaran', '500.000']].forEach(([a, b], i) => { t(a, 110, 480 + i * 136, BIASA(54, 600), i === 4 ? W.simpan.aksen : W.simpan.tulis); t(b, 970, 480 + i * 136, JUDUL(64), i === 4 ? W.simpan.aksen : W.simpan.tulis, 'right'); }); t('Angkanya contoh, sesuaikan punyamu.', 80, 1220, BIASA(44, 600), W.simpan.tulis); }),
      besar('simpan', 'Amplop kelima yang paling sering lupa.', 'Lebaran selesai, tanggal gajian belum.', null, 144),
      besar('simpan', 'THR pertamamu dulu dipakai buat apa?', 'Yang belum pernah dapat THR, semoga tahun depan giliranmu.', null, 134)],
      'Ditunggu setahun, habisnya nggak terasa.\n\nCoba dibagi lima sebelum dipakai. Yang kelima buat kamu setelah Lebaran, karena Lebaran selesai duluan daripada tanggal gajian.\n\nTHR pertamamu dulu dipakai buat apa?\n\n(Angkanya contoh.)', 'THR ditunggu setahun, habisnya nggak terasa. Coba bagi lima sebelum dipakai. THR pertamamu dulu buat apa? (angka contoh)'),
    pos('m-lebaran', 'komedi', 'Pertanyaan Lebaran dan jawabannya', [
      sampul('komedi', 'Khusus Lebaran', 'Pertanyaan tante, dan jawaban yang aman', () => { tokoh('sri', 300, 1570, 1.35, { rasa: 'senang', lirik: 1, mulut: .4 }); tokoh('dinda', 790, 1570, 1.35, { rasa: 'takut', lirik: -1 }); }, 124),
      ...[['Kapan nikah?', 'Doain, Tante. Tante dulu gimana ceritanya?', 'Tante akan bercerita 40 menit. Kamu aman.'], ['Gajinya berapa sekarang?', 'Cukup, Tante. Cukup buat nggak ditanya.', 'Sambil senyum. Senyumnya penting.'], ['Kok gemukan?', 'Iya, masakan Tante enak.', 'Tambah lauk. Akhiri percakapan.'], ['Kapan punya rumah?', 'Lagi nabung, Tante. Mau ikut patungan?', 'Biasanya langsung ganti topik.']].map(([q, a, k]) => lucu(() => { t('Tante', 80, 130, JUDUL(44, 600), W.komedi.aksen); par(`"${q}"`, 76, 250, 930, JUDUL(116), 118, '#062a2e'); blok(-700, 560, 2480, 1900, 0, '#062a2e'); t('Kamu', 80, 660, JUDUL(44, 600), '#ffc65c'); const y = par(`"${a}"`, 76, 770, 930, JUDUL(100), 104, '#fff1dc'); par(k, 80, Math.max(1130, y + 30), 900, BIASA(48, 600), 66, '#ffd591'); }, `Tante: ${q} Kamu: ${a} ${k}`)),
      besar('komedi', 'Selamat Lebaran. Mohon maaf lahir dan batin.', 'Terutama buat Tante.', null, 132)],
      'Simpan sebelum masuk ruang tamu.\n\nSelamat Lebaran, mohon maaf lahir dan batin. Pertanyaan apa yang paling sering kamu dapat tahun ini?', 'Empat pertanyaan Lebaran dan jawaban yang aman. Simpan sebelum masuk ruang tamu. Mohon maaf lahir dan batin!'),
    pos('m-tutup', 'simpan', 'Lima pertanyaan akhir tahun', [
      sampul('simpan', 'Khusus akhir tahun', 'Sebelum bikin resolusi, jawab lima ini dulu', () => { tokoh('raka', 300, 1590, 1.3, { rasa: 'senang', lirik: 1 }); tokoh('dinda', 790, 1590, 1.3, { rasa: 'senang', lirik: -1 }); }, 120),
      tanya(1, 'Uang yang paling nggak kamu sesali tahun ini?', 'Biasanya bukan yang paling mahal.', 5),
      tanya(2, 'Siapa yang paling banyak nolong kamu?', 'Sudah sempat bilang makasih belum?', 5),
      tanya(3, 'Apa yang akhirnya lunas?', 'Sekecil apa pun. Itu dihitung.', 5),
      tanya(4, 'Apa yang kamu tahan, padahal boleh?', 'Tahun depan, yang itu masukkan rencana.', 5),
      tanya(5, 'Satu hal soal uang yang mau kamu ubah?', 'Satu aja. Biar masih jalan sampai Maret.', 5),
      besar('simpan', 'Kamu sampai di ujung tahun ini. Itu juga prestasi.', 'Jawab nomor 3 di komentar. Kita rayakan bareng.', null, 126)],
      'Resolusinya nanti dulu. Jawab lima ini.\n\nNomor 3 tulis di komentar, sekecil apa pun: apa yang akhirnya lunas tahun ini?', 'Sebelum bikin resolusi, jawab lima ini dulu. Apa yang akhirnya lunas tahun ini, sekecil apa pun?'),
  ];

  // ===== Kartu story: tanggal yang sama, tiap bulan =====
  const story = (id, tgl, rubrik, judul, slide, isi, stiker) => ({ ...pos(id, rubrik, judul, [slide], isi, isi), tgl, stiker, story: 1 });
  const KARTU = [
    story('k-1', 1, 'komedi', 'Tanggal 1: orang lain', lucu(() => { tokoh('raka', 540, 1580, 1.55, { rasa: 'senang' }); par('Tanggal 1. Kopi yang agak mahal nggak apa-apa, ya?', 76, 230, 930, JUDUL(116), 118, '#062a2e'); }, 'Tanggal 1. Kopi yang agak mahal nggak apa-apa, ya?'), 'Hari ini kamu versi mana?', 'Polling: "Nggak apa-apa" / "Sadar, Rak"'),
    story('k-3', 3, 'simpan', 'Tanggal 3: malam ngobrol', simpan('Malam ini tanggal 3. Dua puluh menit ngobrol soal uang. Nggak boleh marah.', () => { bayangan(() => blok(300, 90, 480, 460, 28, '#fff')); blok(300, 90, 480, 112, [28, 28, 0, 0], '#cc3a2e'); t('MALAM INI', 540, 164, BIASA(50, 800), '#fff', 'center'); t('3', 540, 490, JUDUL(300), W.simpan.tulis, 'center'); par('20 menit ngobrol soal uang. Nggak boleh marah.', 76, 760, 930, JUDUL(112), 114, W.simpan.tulis); par('Yang lapar, makan dulu.', 80, 1150, 900, BIASA(52, 600), 70, W.simpan.aksen); }), 'Malam ini tanggal 3. Sudah siap 20 menit?', 'Hitung mundur ke pukul 20.00'),
    story('k-8', 8, 'cerita', 'Tanggal 8: masih aman?', besar('cerita', 'Tanggal 8. Masih aman, atau mulai "aman"?', 'Tanda kutipnya penting.', () => tokoh('dinda', 540, 1650, 1.6, { rasa: 'biasa', lirik: 1 }), 124), 'Masih aman, atau mulai "aman"?', 'Polling: "Aman" / "\'Aman\'"'),
    story('k-12', 12, 'simpan', 'Tanggal 12: cek napas', simpan('Cek napas. Tabungan dibagi kebutuhan sebulan. Kurang, pas, atau lega?', () => { judulSimpan('Cek napas bulanan', 'Tabungan ÷ kebutuhan sebulan', 92); [['Kurang', '#cc3a2e'], ['Pas', '#d98a1f'], ['Lega', '#2f8a57']].forEach(([s, c], i) => { kartu(540 + i * 240, 200); bulat(170, 640 + i * 240, 46, 46, c); t(s, 260, 668 + i * 240, JUDUL(92), W.simpan.tulis); }); }), 'Napasmu bulan ini: kurang, pas, atau lega?', 'Polling tiga pilihan: Kurang / Pas / Lega'),
    story('k-17', 17, 'komedi', 'Tanggal 17: sisa isi kulkas', lucu(() => { di(540, 1010, .95, () => B.kulkas([['telur1', -120, 90], ['sachet', 40, -130], ['air', 120, 350]])); par('Tanggal 17. Satu telur, tiga ide.', 76, 230, 930, JUDUL(116), 118, '#062a2e'); }, 'Tanggal 17. Satu telur, tiga ide.'), 'Satu telur, satu saus, satu air. Masak apa?', 'Kotak pertanyaan: "Masak apa?"'),
    story('k-21', 21, 'cerita', 'Tanggal 21: kabar', besar('cerita', 'Siapa yang bulan ini bilang "aman" ke kamu?', 'Coba tanya sekali lagi. Pelan aja.', () => { tokoh('bapak', 300, 1640, 1.3, { rasa: 'senang', lirik: 1 }); tokoh('ibu', 790, 1640, 1.3, { rasa: 'senang', lirik: -1 }); }, 124), 'Tanya sekali lagi, pelan aja.', 'Tanpa stiker'),
    story('k-25', 25, 'simpan', 'Tanggal 25: tiga transfer dulu', simpan('Gajian. Tiga hal sebelum buka keranjang: yang wajib, orang rumah, kamu bulan depan.', () => { judulSimpan('Yang gajian hari ini', 'Tiga hal sebelum buka keranjang', 108); ['Yang wajib', 'Orang rumah', 'Kamu, bulan depan'].forEach((s, i) => { kartu(490 + i * 250, 210); t(String(i + 1), 120, 628 + i * 250, JUDUL(110), W.simpan.aksen); t(s, 230, 620 + i * 250, JUDUL(72), W.simpan.tulis); }); }), 'Tiga dulu, baru keranjang. Yang sudah, angkat tangan.', 'Stiker emoji geser'),
    story('k-28', 28, 'komedi', 'Tanggal 28: hadir', lucu(() => { terdakwa('raka', 'Tanggal 28', { rasa: 'sedih' }); balon('"Hadir, Yang Mulia."', 540, 200, 540, '#fff', 820, 100); }, 'Tanggal 28: Hadir, Yang Mulia.'), 'Absen dulu. Yang masih bertahan, hadir?', 'Polling: "Hadir" / "Hampir"'),
  ];

  /** Urutan 12 minggu: [simpan (Selasa), komedi (Kamis), cerita (Minggu)]. */
  /* promosi-coba.js menambahkan slot Senin di depannya */ const URUT = [['r-detektif', 'r-ibu', 'r-ep1'], ['r-nolak', 'r-sidang', 'r-ep2'], ['r-napas', 'r-grup', 'r-ep3'], ['r-tujuh', 'r-ngaku', 'r-ep4'], ['r-detektif2', 'r-malam', 'r-ep5'], ['r-naikgaji', 'r-bapak', 'r-ep6'], ['r-panduan', 'r-keluarga', 'r-ep7'], ['r-checkout', 'r-diskon', 'r-ep8'], ['r-darurat', 'r-artinya', 'r-diangkat'], ['r-pesta', 'r-token', 'r-pukultujuh'], ['r-kondangan', 'r-tipe', 'r-reuni'], ['r-katanya', 'r-kopi', 'r-kulkas']];
  const SEMUA = [...TETAP, ...LANJUTAN, ...MUSIMAN, ...KARTU];
  return { SEMUA, URUT, MUSIMAN, KARTU, WARNA: PUTARAN, warnai, ALAT: { JUDUL, W, penuh, tokoh, sampul, besar, kartu, pos, layarHp } };
})();
