// "Kaleng Biskuit Nenek": cerita bersambung 5 episode untuk promosi.html (postingan carousel) dan docs/desain/cerita-kaleng.html (halaman contohnya).
// Semua tokoh, benda, dan tempatnya dari Pustaka studio. Skrip Pustaka besar dan namanya bentrok dengan promosi.html, jadi di sana dimuat dalam bingkai terpisah
// saat gambarnya dibutuhkan (KALENG.gambar). Yang dibaca halaman tanpa Pustaka hanya judul, teks, dan isi tiap slide (KALENG.KONTEN).
const KALENG = (() => {
'use strict'; // supaya nama fungsi di bawah tidak menimpa fungsi Pustaka yang namanya sama
/** Skrip Pustaka yang dibutuhkan, urutannya penting. */
const SKRIP = ['studio/panggung.js', 'promosi-tokoh.js', 'promosi-halus.js', 'promosi-cerita.js', 'studio/cerita.js', 'studio/cerita2.js', 'studio/ekspresi.js', 'studio/gaya-datar/stok.js', 'studio/gaya-datar/stok2.js', 'studio/gaya-datar/tokoh.js', 'studio/latar-alat.js', 'studio/latar-kerja.js', 'studio/latar-dunia.js', 'studio/latar-rumah.js', 'studio/latar-kota.js', 'studio/gaya-datar/tokoh2.js', 'studio/gaya-datar/benda.js', 'studio/gaya-datar/benda2.js', 'studio/gaya-datar/benda3.js', 'studio/gerak-orang.js', 'studio/gerak.js', 'studio/kartu.js'];
const HURUF = ['700 40px "Baloo 2"', '800 40px "Baloo 2"', '600 40px "Plus Jakarta Sans"', '700 40px "Plus Jakarta Sans"', '800 40px "Plus Jakarta Sans"'];
// ================= Alat susun. Satu slide = satu adegan penuh 1080 x 1350; tidak ada gambar tokoh atau benda baru di sini. =================
const W = 1080, H = 1350, MERAH = '#c9352f', TUA = '#8f1f1f', KREM = '#f8e6b8', EMAS = '#d99a1e', TINTA = '#2b1714';
const ORANG = { nenek: ['Nenek', '#2f7f63'], kakek: ['Kakek', '#2f5480'], ibu: ['Ibu', '#a92f6b'], bapak: ['Bapak', '#4d7040'], bimo: ['Bimo', '#c0332d'], guru: ['Bu Guru', '#866a2c'], udin: ['Mang Udin', '#2f68a8'], sri: ['Bu Sri', '#70409a'], dinda: ['Dinda', '#d0501f'], raka: ['Raka', '#3159c9'] };
/** Ukuran gambar. bidang: bagian adegan 1080 x 1350 yang terlihat [kiri, atas, kanan, bawah]; Story dan Kotak memperlihatkan lebih banyak tempatnya, bukan memotong adegannya. */
const UKURAN = { feed: { L: 1080, T: 1350, bidang: [0, 0, W, H] }, story: { L: 1080, T: 1920, bidang: [0, -250, W, 1670] }, kotak: { L: 1080, T: 1080, bidang: [-135, 0, 1215, H] } };
let DI = {}, CATAT = null, BACA = null, [X0, Y0, X1, Y1] = UKURAN.feed.bidang; const pita = (y, h, c) => kotak(X0, y, X1 - X0, h, 0, c); const B2 = (t, px) => `${t} ${px}px "Baloo 2", sans-serif`, PJ = (t, px) => `${t} ${px}px "Plus Jakarta Sans", sans-serif`;
/** Latar Pustaka. (x, y): titik latar 1080 x 1920 yang jadi tengah adegan, k: pembesaran. Digeser atau dibesarkan seperlunya supaya seluruh bidang terisi. */
function latarAsli(id, waktu, x, y, k, jelas) {
  k = Math.max(k, (X1 - X0) / 1080); const q = (v, a, z, tengah, penuh) => Math.max((tengah - a) / k, Math.min(penuh - (z - tengah) / k, v));
  g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-q(x, X0, X1, W / 2, 1080), -q(y, Y0, Y1, H / 2, 2100)); if (jelas) { g.beginPath(); g.roundRect(...jelas, 9); g.clip(); } STOK.latar[id](1, { waktu }); g.restore();
}
/** Cara meredam latar supaya mata jatuh ke tokohnya. pudar: warna yang dibuang, lapis: lapisan di belakang tokoh lalu di tepi slide. */
const REDAM = {
  gelap: { nama: 'Gelap', pudar: .35, siang: ['rgba(26,14,12,.46)', 'rgba(26,14,12,.8)'], malam: ['rgba(18,14,30,.3)', 'rgba(18,14,30,.72)'] },
  terang: { nama: 'Terang', pudar: .4, siang: ['rgba(255,249,234,.84)', 'rgba(253,240,212,.72)'], malam: ['rgba(164,184,226,.82)', 'rgba(138,160,210,.74)'] },
  asli: { nama: 'Asli' },
};
const KABUR = [0, 2, 4, 6, 8, 10]; // jarak kabur tiap tingkat blur, dalam piksel slide
let redam = 'gelap', blur = 1;
/** Latar yang sudah diredam. jelas: [x, y, lebar, tinggi] bagian latar yang tetap tajam karena dibicarakan di ceritanya. */
function tempat(id, waktu = 'siang', x = 540, y = 1180, k = 1, jelas) {
  if (BACA) return; const m = REDAM[redam], R = KABUR[blur]; if (!m.siang || !R) latarAsli(id, waktu, x, y, k); if (!m.siang) return;
  if (R) {
    const lama = g, kanvas = bagi => { const c = document.createElement('canvas'); c.width = Math.ceil((X1 - X0) / bagi); c.height = Math.ceil((Y1 - Y0) / bagi); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.scale(c.width / (X1 - X0), c.height / (Y1 - Y0)); q.translate(-X0, -Y0); return [c, q]; };
    const bagi = R > 4 ? 2 : 1, [a, qa] = kanvas(bagi), [b, qb] = kanvas(bagi), N = R > 4 ? 3 : 2; g = qa; latarAsli(id, waktu, x, y, k); g = lama;
    // rata-rata salinan yang digeser mendatar, lalu hasilnya digeser menurun; tepinya dilebihkan supaya tidak ikut bolong
    const geser = (dari, ke, u, v) => { for (let i = -N; i <= N; i++) { ke.globalAlpha = 1 / (i + N + 1); ke.drawImage(dari, X0 + (i / N - 1) * R * u, Y0 + (i / N - 1) * R * v, X1 - X0 + R * 2 * u, Y1 - Y0 + R * 2 * v); } }; geser(a, qb, 1, 0); geser(b, qa, 0, 1);
    g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(a, X0, Y0, X1 - X0, Y1 - Y0); g.restore();
  }
  g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = m.pudar; g.fillStyle = '#888'; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const s = g.createRadialGradient(W / 2, 560, 140, W / 2, 560, 980), [dalam, tepi] = m[waktu] || m.siang; s.addColorStop(0, dalam); s.addColorStop(1, tepi); g.fillStyle = s; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); g.restore();
  if (jelas) latarAsli(id, waktu, x, y, k, jelas);
}
const benda = (id, x, y, s = 1, r = 0) => { if (BACA) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); STOK.objek[id]('depan', { rasa: 'biasa', mulut: 0, t: 1 }); g.restore(); };
/**
 * Tokoh Pustaka. (x, y): pinggangnya; telapaknya 440 di bawahnya. o: sd sudut, kiri menghadap kiri, rasa ekspresi, aksi gerakan, bicara, lirik,
 * kaleng: memegang kaleng dengan dua tangan, pegang: benda di tangan kanan.
 */
function orang(id, x, y, s, { sd = 'depan', kiri, rasa = 'biasa', aksi, saat, bicara, lirik = 0, kaleng, pegang, ukur = .5 } = {}) {
  if (BACA) return;
  const o = { rasa, mulut: bicara ? .7 : 0, lirik, t: 1, ...(aksi && { aksi, ta: saat ?? GERAKAN.saat(aksi) }) }, kulit = SIAPA[id].kulit; if (kaleng) o.tangan = [[30, 92, -34, 56], [-30, 92, 34, 56]]; if (pegang) { o.tangan = [[0, 0, -46, 42], [104, -96, 0, 42]]; o.pegang = true; }
  g.save(); g.translate(x, y); g.scale(kiri ? -s : s, s); const t = STOK.objek[id](sd, o); g.restore();
  g.save(); g.translate(x, y); g.scale(s, s); if (kaleng) { benda('kaleng-biskuit', 0, -28, .62); [-1, 1].forEach(i => { g.fillStyle = kulit; g.beginPath(); g.ellipse(i * 101, -88, 23, 27, 0, 0, 7); g.fill(); }); } if (pegang && t) { const hx = t[0] * (kiri ? -1 : 1); benda(pegang, hx, t[1] + 44, ukur); g.fillStyle = kulit; g.beginPath(); g.ellipse(hx, t[1] + 22, 24, 17, 0, 0, 7); g.fill(); } g.restore();
  const w = aksi ? GERAKAN.kotakWajah(id, aksi, sd) : (k => [-130 * k, 440 - 975 * k, 260 * k, 275 * k])(SIAPA[id].kecil || 1); DI[id] = [x + (kiri ? -1 : 1) * (w[0] + w[2] / 2) * s, y + (w[1] + w[3]) * s]; if (CATAT) CATAT.wajah.push([x + (kiri ? -w[0] - w[2] : w[0]) * s, y + w[1] * s, w[2] * s, w[3] * s, id]);
}
/** Kaleng terbuka: badan kalengnya dipotong dari gambar Pustaka, rengginangnya menyembul, tutupnya di samping. */
function kalengBuka(x, y, s) {
  if (BACA) return;
  const TB = 46; g.save(); g.translate(x, y); g.scale(s, s); const [, t] = UKUR; g.fillStyle = TUA; g.beginPath(); g.ellipse(0, t + TB, 148, 26, 0, 0, 7); g.fill(); [[-78, 74, .62, -.1], [74, 78, .64, .12], [0, 44, .68, 0], [-34, 92, .6, .2], [44, 104, .58, -.15]].forEach(([a, b, k, r]) => benda('rengginang', a, t + b, k, r));
  g.save(); g.beginPath(); g.rect(-200, t + TB, 400, 400); g.clip(); benda('kaleng-biskuit', 0, 0); g.restore(); g.restore();
  g.save(); g.translate(x + 236 * s, y - 132 * s); g.rotate(-1.28); g.scale(s, s); g.beginPath(); g.rect(-200, -TB, 400, TB); g.clip(); g.translate(0, -t - TB); benda('kaleng-biskuit', 0, 0); g.restore();
}
let UKUR = [-162, -252]; // kiri dan puncak gambar kaleng; diukur sekali saat halaman dibuka
const ukurKaleng = () => { const c = document.createElement('canvas'), lama = g; c.width = c.height = 500; g = c.getContext('2d', { willReadFrequently: true }); benda('kaleng-biskuit', 250, 450); const d = g.getImageData(0, 0, 500, 500).data; let a = 500, b = 500; for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 200) { a = Math.min(a, n % 500); b = Math.min(b, n / 500 | 0); } g = lama; UKUR = [a - 250, b - 450]; };
// ---------- Tulisan ----------
/** Membagi kalimat ke beberapa baris yang panjangnya mirip. */
function baris(s, muat) { const bagi = m => s.split('\n').flatMap(p => { const o = []; let k = ''; p.split(' ').forEach(x => { const c = k ? k + ' ' + x : x; if (k && g.measureText(c).width > m) { o.push(k); k = x; } else k = c; }); return o.concat(k); }); let q = bagi(muat); for (let m = muat - 20; m > muat * .3; m -= 20) { const z = bagi(m); if (z.length > q.length || z.some(b => g.measureText(b).width > m)) break; q = z; } return q; }
const teks = (s, x, y, f, c, rata = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = rata; g.fillText(s, x, y); g.textAlign = 'left'; };
const papan = (x, y, w, h, r, c) => { g.save(); g.shadowColor = 'rgba(30,12,8,.28)'; g.shadowBlur = 26 * g.getTransform().a; g.shadowOffsetY = 10 * g.getTransform().a; kotak(x, y, w, h, r, c); g.restore(); };
/** Percakapan di bagian bawah slide, dibaca dari atas ke bawah. [id, ucapan, nama pengganti]. Kartunya condong ke sisi tokohnya. */
function ngobrol(...q) {
  if (BACA) { BACA.push(...q.map(([id, s, ganti]) => `${ganti || ORANG[id][0]}: ${s}`)); return; }
  const PX = 50, TL = 62; g.font = PJ(700, PX); const kartu = q.map(([id, s, ganti]) => { g.font = PJ(700, PX); const b = baris(s, 780), nama = ganti || ORANG[id][0]; const lw = Math.max(...b.map(z => g.measureText(z).width)); g.font = B2(700, 38); const nw = g.measureText(nama).width + 44; return { id, b, nama, nw, w: Math.max(lw + 88, nw + 70), h: b.length * TL + 66, x: ganti ? 540 : (DI[id] || [540])[0] }; });
  let y = 1298 - kartu.reduce((a, k) => a + k.h, 0) - (kartu.length - 1) * 42; if (CATAT) CATAT.atas = y - 30;
  kartu.forEach((k, i) => { const c = ORANG[k.id][1], x = k.x < 430 ? 44 : k.x > 650 ? W - 44 - k.w : Math.max(44, Math.min(W - 44 - k.w, k.x - k.w / 2)), ux = Math.max(x + k.nw + 70, Math.min(x + k.w - 54, k.x)); papan(x, y, k.w, k.h, 34, '#fffdf7'); if (!i && ux < x + k.w - 30) { g.fillStyle = '#fffdf7'; g.beginPath(); g.moveTo(ux - 24, y + 4); g.lineTo(ux, y - 32); g.lineTo(ux + 24, y + 4); g.fill(); }
    kotak(x + 24, y - 27, k.nw, 54, 27, c); teks(k.nama, x + 24 + k.nw / 2, y + 13, B2(700, 38), '#fff'); k.b.forEach((z, j) => teks(z, x + 44, y + 80 + j * TL, PJ(700, PX), TINTA, 'left')); if (CATAT) CATAT.kartu.push([x, y - 27, k.w, k.h + 27, k.b.join(' ')]); y += k.h + 42; });
}
/** Keterangan waktu atau tempat di bagian atas. */
const kisah = s => { if (BACA) { BACA.push(s); return; } g.font = PJ(700, 44); const b = baris(s, 860), w = Math.max(...b.map(z => g.measureText(z).width)) + 72, h = b.length * 56 + 40; papan(W / 2 - w / 2, 56, w, h, 26, MERAH); b.forEach((z, i) => teks(z, W / 2, 56 + 62 + i * 56, PJ(700, 44), '#fff')); if (CATAT) CATAT.kartu.push([W / 2 - w / 2, 56, w, h, s]); };
/** Satu kalimat besar di pita merah, untuk slide kejutan. */
const besar = (s, y, px = 128) => { if (BACA) { BACA.push(s); return; } g.font = B2(800, px); const b = baris(s, 900), h = b.length * px * .98 + 70; pita(y, h, MERAH); pita(y, 14, TUA); pita(y + h - 14, 14, TUA); b.forEach((z, i) => teks(z, W / 2, y + 35 + px * .84 + i * px * .98, B2(800, px), KREM)); if (CATAT) CATAT.kartu.push([0, y, W, h, s]); };
/** Sampul: bagian bawahnya label kaleng biskuit. */
function sampul(judulnya, no) {
  if (BACA) { BACA.push(`Sampul episode ${no}: ${judulnya}`); return; }
  let px = 132, b; do { px -= 4; g.font = B2(800, px); b = baris(judulnya, 920); } while (b.length > 2 || b.some(z => g.measureText(z).width > 920)); const TL = px * 1.0, isi = b.length * TL + 76, y = H - isi - 240;
  papan(X0 - 20, y, X1 - X0 + 40, 64, 18, TUA); pita(y + 64, Y1 - y, MERAH); teks('Kaleng Biskuit Nenek', W / 2, y + 126, B2(700, 50), KREM); pita(y + 150, isi, KREM); b.forEach((z, i) => teks(z, W / 2, y + 150 + 36 + px * .82 + i * TL, B2(800, px), TUA)); teks(`Episode ${no} dari 5`, W / 2, H - 32, B2(700, 46), '#fff'); if (CATAT) CATAT.kartu.push([0, y, W, H - y, judulnya]);
}
/** Slide penutup tiap episode: perjalanan kalengnya sampai sekarang. */
const SINGGAH = [['Dapur Nenek', 'dapur', 'siang', 'nenek', 'Isinya rengginang'], ['Rumah Bu Guru', 'rumah-guru', 'siang', 'guru', 'Nggak boleh terima hadiah'], ['Pos ronda', 'pos-ronda', 'malam', 'udin', 'Nggak ada yang buka'], ['Warung Bu Sri', 'warung', 'siang', 'sri', 'Buat bayar utang'], ['Rumah calon mertua', 'ruang-tamu', 'siang', 'raka', '']];
function jejak(no, tanya) {
  if (BACA) { BACA.push(`Jejak kalengnya. ${tanya}`); return; }
  pita(Y0, Y1 - Y0, KREM); pita(Y0, 176 - Y0, MERAH); pita(Y0, 30, TUA); teks('Jejak kalengnya', W / 2, 128, B2(800, 88), KREM); const Y = i => 288 + i * 182, X = i => (i % 2 ? 330 : 180);
  g.strokeStyle = EMAS; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.setLineDash(i < no ? [] : [2, 24]); g.beginPath(); g.moveTo(X(i), Y(i)); g.lineTo(X(i + 1), Y(i + 1)); g.stroke(); } g.setLineDash([]);
  SINGGAH.forEach(([nama, id, waktu, siapa, ket], i) => { const x = X(i), y = Y(i), buka = i <= no, kini = i === no, r = kini ? 92 : 78; kotak(x - r - 9, y - r - 9, r * 2 + 18, r * 2 + 18, r + 9, kini ? MERAH : buka ? EMAS : '#dcc99a'); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); if (buka) { g.translate(x, y); g.scale(.27, .27); g.save(); g.translate(-540, -1180); STOK.latar[id](1, { waktu }); g.restore(); g.translate(0, 385); STOK.objek[siapa]('depan', { rasa: kini ? 'bingung' : 'senang', mulut: 0, t: 1, tangan: [[0, 0, -46, 42], [0, 0, 46, 42]] }); } else kotak(x - r, y - r, r * 2, r * 2, 0, '#eddcae'); g.restore(); if (!buka) teks('?', x, y + 32, B2(800, 96), '#b99c5a');
    const tx = x + 124; teks(buka ? nama : 'Belum ketahuan', tx, y + (kini || (buka && ket) ? -2 : 18), B2(800, kini ? 62 : 54), buka ? TUA : '#9c8048', 'left'); if (kini) teks(`Lanjut di episode ${no + 1}`, tx, y + 50, PJ(700, 40), TINTA, 'left'); else if (buka && ket) teks(ket, tx, y + 46, PJ(600, 38), '#6a4a3c', 'left'); });
  g.font = PJ(700, 46); const b = baris(tanya, 940), h = b.length * 60 + 56; pita(H - h, Y1 - H + h, MERAH); b.forEach((z, i) => teks(z, W / 2, H - h + 76 + i * 60, PJ(700, 46), '#fff')); if (CATAT) CATAT.kartu.push([0, H - h, W, h, tanya]);
}
const logo = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-257, -229); g.lineJoin = 'round'; g.lineWidth = 20; g.fillStyle = g.strokeStyle = '#0e7c86'; const d = new Path2D('M256 108 418 222V384a32 32 0 0 1-32 32H126a32 32 0 0 1-32-32V222Z'); g.fill(d); g.stroke(d); g.fillStyle = '#f5a524'; g.fill(new Path2D('M342 278h54a42 42 0 0 1 0 84h-54a42 42 0 0 1 0-84Z')); g.restore(); };
const dapur = (x, y, k) => tempat('dapur', 'siang', x, y, k), guru = (x, y, k) => tempat('rumah-guru', 'siang', x, y, k), ronda = (x, y, k) => tempat('pos-ronda', 'malam', x, y, k), warung = (x, y, k, jelas) => tempat('warung', 'siang', x, y, k, jelas), tamu = (x, y, k) => tempat('ruang-tamu', 'siang', x, y, k);

// ================= Cerita =================
const EP = [
  { judul: 'Uang Nenek hilang', isi: 'Nenek menabung dua tahun di kaleng biskuit untuk sepeda Bimo. Waktu dibuka, isinya rengginang.', kait: 'Kalengnya ada dua dan kembar. Yang satu sudah diberikan ke Bu Guru. Kakek sebenarnya mau bilang sesuatu, tapi dipotong.',
    cap: '“Paling aman. Maling juga tahu, isinya pasti rengginang.”\n\nDi rumah kalian, tempat paling aneh buat nyimpan uang di mana? Lipatan baju? Bawah kasur? Dalam beras?\n\nEpisode 1 dari 5. Ikuti, biar tahu kalengnya sampai mana.',
    pendek: '“Paling aman. Maling juga tahu, isinya pasti rengginang.” Di rumah kalian, tempat paling aneh buat nyimpan uang di mana? (Episode 1 dari 5)',
    s: [
      () => { dapur(540, 1000, 1.15); orang('ibu', 250, 830, 1, { sd: 'serong', rasa: 'kaget' }); orang('bimo', 870, 830, .98, { sd: 'serong', kiri: 1, rasa: 'bingung' }); orang('nenek', 560, 850, 1.12, { rasa: 'kaget', kaleng: 1 }); sampul('Uang Nenek hilang', 1); },
      () => { dapur(); orang('nenek', 330, 900, 1.08, { rasa: 'senang', kaleng: 1, bicara: 1, lirik: .5 }); orang('ibu', 780, 900, 1.08, { sd: 'serong', kiri: 1, rasa: 'bingung' }); kisah('Sabtu pagi, Nenek menurunkan kaleng biskuit dari atas lemari.'); ngobrol(['nenek', 'Nenek nabung dua tahun di sini. Buat sepeda Bimo.'], ['ibu', 'Di kaleng biskuit?']); },
      () => { dapur(540, 900, 1.5); orang('nenek', 540, 1140, 1.62, { rasa: 'bangga', bicara: 1, kaleng: 1 }); ngobrol(['nenek', 'Paling aman. Maling juga tahu, isinya pasti rengginang.']); },
      () => { dapur(600, 1100, 1.2); orang('ibu', 740, 860, 1.15, { sd: 'serong', kiri: 1, rasa: 'penasaran' }); orang('nenek', 340, 880, 1.2, { sd: 'serong', rasa: 'senang', bicara: 1, kaleng: 1 }); ngobrol(['nenek', 'Nih, lihat. Dua juta empat ratus ribu.']); },
      () => { dapur(540, 1000, 2); kalengBuka(430, 1200, 1.85); besar('Isinya rengginang.', 120, 116); },
      () => { dapur(); orang('nenek', 200, 890, 1.06, { rasa: 'melongo', lirik: .6 }); orang('ibu', 880, 890, 1.06, { rasa: 'melongo', lirik: -.6 }); orang('bimo', 520, 930, 1.04, { rasa: 'senang', bicara: 1, pegang: 'rengginang' }); ngobrol(['bimo', 'Asyik, rengginang!']); },
      () => { dapur(440, 1180, 1.1); orang('kakek', 290, 890, 1.1, { sd: 'serong', rasa: 'biasa', bicara: 1, aksi: 'menjelaskan' }); orang('nenek', 790, 890, 1.08, { sd: 'serong', kiri: 1, rasa: 'panik', bicara: 1 }); ngobrol(['kakek', 'Oh, kaleng itu. Sebenarnya...'], ['nenek', 'Nanti dulu, Kek! Uangnya hilang!']); },
      () => { dapur(640, 1180, 1.1); orang('ibu', 300, 880, 1.1, { rasa: 'bingung', bicara: 1, aksi: 'berpikir' }); orang('nenek', 790, 880, 1.08, { sd: 'serong', kiri: 1, rasa: 'penasaran', bicara: 1 }); ngobrol(['ibu', 'Kalengnya kan ada dua, Bu. Kembar. Yang satu isinya memang rengginang.'], ['nenek', 'Yang satu lagi mana?']); },
      () => { dapur(540, 900, 1.5); orang('ibu', 540, 1040, 1.5, { rasa: 'malu', bicara: 1 }); ngobrol(['ibu', 'Senin kemarin saya kasih ke Bu Guru.'], ['ibu', 'Tapi kalengnya saya minta balik, kok.']); },
      () => jejak(1, 'Menurut kamu, Bu Guru sudah buka kalengnya belum?'),
    ] },
  { judul: 'Bu Guru sudah buka kalengnya?', isi: 'Nenek, Ibu, dan Bimo pura-pura silaturahmi ke rumah Bu Guru, padahal matanya mencari kaleng.', kait: 'Bu Guru tidak boleh menerima hadiah dari orang tua murid, jadi kalengnya sudah pindah lagi ke pos ronda. Kakek menelepon, dan dipotong lagi.',
    cap: '“Silaturahmi kok lari?”\n\nPernah pura-pura mampir padahal ada maunya? Mengaku di komentar.\n\nEpisode 2 dari 5. Episode 1 ada di profil.',
    pendek: '“Silaturahmi kok lari?” Pernah pura-pura mampir padahal ada maunya? (Episode 2 dari 5)',
    s: [
      () => { guru(540, 1000, 1.15); orang('nenek', 220, 830, 1, { sd: 'serong', rasa: 'takut' }); orang('ibu', 850, 830, 1, { sd: 'serong', kiri: 1, rasa: 'panik' }); orang('guru', 540, 850, 1.1, { rasa: 'bingung' }); sampul('Bu Guru sudah buka kalengnya?', 2); },
      () => { tempat('perumahan', 'siang', 540, 1150); orang('ibu', 215, 830, .98, { sd: 'serong', rasa: 'panik', bicara: 1 }); orang('bimo', 880, 830, .98, { sd: 'serong', kiri: 1, rasa: 'bingung', bicara: 1 }); orang('nenek', 540, 830, .98, { sd: 'serong', rasa: 'curiga', bicara: 1 }); kisah('Lima menit kemudian.'); ngobrol(['ibu', 'Nanti bilang apa, Bu?'], ['nenek', 'Bilang silaturahmi.'], ['bimo', 'Silaturahmi kok lari?']); },
      () => { guru(); orang('guru', 290, 890, 1.1, { rasa: 'senang', bicara: 1 }); orang('nenek', 790, 890, 1.08, { sd: 'serong', rasa: 'curiga', bicara: 1, aksi: 'mencari' }); ngobrol(['guru', 'Wah, tumben. Ada apa, Nek?'], ['nenek', 'Nggak ada apa-apa. Cuma lihat-lihat lemari.']); },
      () => { guru(640, 1150, 1.15); orang('ibu', 290, 890, 1.1, { sd: 'serong', rasa: 'penasaran', bicara: 1 }); orang('guru', 790, 890, 1.1, { sd: 'serong', kiri: 1, rasa: 'malu', bicara: 1 }); ngobrol(['ibu', 'Rengginang dari saya enak, Bu?'], ['guru', 'Aduh, maaf. Belum saya buka.']); },
      () => { guru(360, 1000, 1.35); orang('nenek', 370, 950, 1.35, { rasa: 'lega', bicara: 1, aksi: 'elus-dada' }); orang('guru', 840, 900, 1.05, { sd: 'serong', kiri: 1, rasa: 'bingung', bicara: 1 }); ngobrol(['nenek', 'Syukurlah.'], ['guru', 'Kok syukurlah?']); },
      () => { guru(); orang('guru', 290, 870, 1.1, { rasa: 'biasa', bicara: 1, aksi: 'menjelaskan' }); orang('ibu', 800, 870, 1.08, { sd: 'serong', kiri: 1, rasa: 'penasaran', bicara: 1 }); ngobrol(['guru', 'Guru nggak boleh terima hadiah dari orang tua murid, Bu.'], ['ibu', 'Berarti kalengnya masih di sini?']); },
      () => { tempat('kamar-nenek', 'siang', 620, 1080, 1.25); orang('kakek', 540, 940, 1.3, { sd: 'serong', rasa: 'biasa', bicara: 1, aksi: 'telepon' }); kisah('Sementara itu, di rumah.'); ngobrol(['kakek', 'Halo, Nek. Soal kaleng itu, sebenarnya...'], ['nenek', 'Nanti, Kek! Lagi genting!', 'Nenek, di telepon']); },
      () => { guru(700, 1150, 1.1); orang('guru', 280, 850, 1.05, { sd: 'serong', rasa: 'malu', bicara: 1 }); orang('nenek', 790, 850, 1.08, { rasa: 'kaget', bicara: 1, aksi: 'pegang-kepala' }); ngobrol(['guru', 'Mau saya kembalikan, sungkan. Jadi saya kasih ke pos ronda.'], ['nenek', 'Pos ronda? Itu isinya bapak-bapak lapar!']); },
      () => { guru(400, 1100, 1.2); orang('guru', 290, 870, 1.12, { sd: 'serong', rasa: 'senang', bicara: 1 }); orang('bimo', 790, 900, 1.12, { rasa: 'panik', bicara: 1, lirik: .6 }); ngobrol(['guru', 'Mumpung di sini, Bimo. PR-nya sudah?'], ['bimo', 'Nek, ayo cepat ke pos ronda.']); },
      () => jejak(2, 'Satu kaleng, sepuluh orang lapar. Masih ada isinya nggak?'),
    ] },
  { judul: 'Satu kaleng, sepuluh orang lapar', isi: 'Kalengnya semalaman di pos ronda. Tidak ada yang membuka, karena semua yakin isinya rengginang.', kait: 'Mang Udin sempat menggoyang kalengnya: bunyinya krek-krek. Kakek datang sendiri untuk bilang, tapi malah ketiduran.',
    cap: '“Sepuluh orang lapar, nggak ada yang buka?”\n“Semua tahu isinya rengginang.”\n\nTandai teman yang selalu ketipu kaleng biskuit tiap Lebaran.\n\nEpisode 3 dari 5. Yang sudah bisa menebak Kakek mau ngomong apa, tulis di komentar.',
    pendek: '“Sepuluh orang lapar, nggak ada yang buka?” “Semua tahu isinya rengginang.” Menurut kalian, Kakek mau ngomong apa dari tadi? (Episode 3 dari 5)',
    s: [
      () => { ronda(540, 1000, 1.15); orang('bapak', 290, 830, 1.05, { sd: 'serong', rasa: 'curiga' }); orang('udin', 800, 830, 1.05, { sd: 'serong', kiri: 1, rasa: 'tergiur' }); benda('kaleng-biskuit', 545, 800, .95); sampul('Satu kaleng, sepuluh orang lapar', 3); },
      () => { ronda(); orang('bapak', 290, 900, 1.08, { sd: 'serong', rasa: 'bingung', bicara: 1 }); orang('nenek', 790, 900, 1.08, { sd: 'serong', kiri: 1, rasa: 'panik', bicara: 1 }); kisah('Malamnya, di pos ronda.'); ngobrol(['bapak', 'Lho, kok semua ke sini?'], ['nenek', 'Kaleng dari Bu Guru mana?']); },
      () => { ronda(640, 1150, 1.1); orang('ibu', 290, 840, 1.05, { sd: 'serong', rasa: 'takut', bicara: 1 }); orang('bapak', 790, 840, 1.05, { rasa: 'biasa', bicara: 1 }); ngobrol(['bapak', 'Oh. Ada, Senin malam.'], ['ibu', 'Habis dimakan, Pak?'], ['bapak', 'Nggak ada yang buka.']); },
      () => { ronda(400, 1100, 1.2); orang('nenek', 290, 880, 1.1, { rasa: 'kaget', bicara: 1, lirik: .6 }); orang('bapak', 800, 880, 1.08, { rasa: 'biasa', bicara: 1 }); ngobrol(['nenek', 'Sepuluh orang lapar, semalaman, nggak ada yang buka?'], ['bapak', 'Semua tahu isinya rengginang.']); },
      () => { ronda(540, 950, 1.5); orang('nenek', 380, 980, 1.38, { rasa: 'bangga', bicara: 1 }); orang('ibu', 850, 940, 1.1, { sd: 'serong', kiri: 1, rasa: 'capek', bicara: 1 }); ngobrol(['nenek', 'Tuh. Nenek bilang juga apa. Paling aman.'], ['ibu', 'Uangnya tetap nggak ada, Bu.']); },
      () => { ronda(); orang('udin', 290, 890, 1.1, { rasa: 'senang', bicara: 1 }); orang('nenek', 790, 890, 1.08, { sd: 'serong', rasa: 'licik', bicara: 1, aksi: 'berbisik' }); ngobrol(['udin', 'Sempat saya goyang. Bunyinya krek-krek.'], ['nenek', 'Itu pasti bunyi uang baru.']); },
      () => { tempat('gang', 'malam', 540, 1150, 1.05); orang('kakek', 320, 890, 1.15, { rasa: 'capek', bicara: 1, aksi: 'usap-keringat' }); orang('ibu', 800, 890, 1.06, { sd: 'serong', kiri: 1, rasa: 'takut', bicara: 1 }); ngobrol(['kakek', 'Soal kaleng itu... hah... sebenarnya...'], ['ibu', 'Duduk dulu, Pak. Napas dulu.']); },
      () => { ronda(540, 1150, 1.1); orang('kakek', 540, 960, 1.1, { rasa: 'tidur', aksi: 'duduk' }); orang('bimo', 180, 830, 1, { sd: 'serong', rasa: 'biasa', bicara: 1 }); orang('nenek', 890, 830, 1, { sd: 'serong', kiri: 1, rasa: 'bosan', bicara: 1 }); ngobrol(['bimo', 'Kakek ketiduran.'], ['nenek', 'Biarin. Paling juga nggak penting.']); },
      () => { ronda(640, 1150, 1.1); orang('udin', 290, 850, 1.1, { rasa: 'malu', bicara: 1 }); orang('ibu', 800, 850, 1.06, { sd: 'serong', kiri: 1, rasa: 'kaget', bicara: 1 }); ngobrol(['udin', 'Kalengnya saya kasih ke Bu Sri. Buat bayar utang.'], ['ibu', 'Mang, itu kaleng saya!']); },
      () => jejak(3, 'Kira-kira Kakek mau ngomong apa dari tadi?'),
    ] },
  { judul: 'Utang dibayar pakai rengginang', isi: 'Bu Sri hafal semua utang orang, termasuk utang Ibu. Untuk pertama kalinya, semua orang mau mendengarkan Kakek.', kait: 'Kakek lupa mau bilang apa. Kalengnya baru saja dibeli anak muda berhoodie biru, untuk oleh-oleh ke rumah calon mertua.',
    cap: '“Di situ tulisannya nggak bisa ngutang.”\n“Itu buat orang baru.”\n\nSiapa di sekitar kalian yang hafal semua utang orang, tapi lupa utangnya sendiri?\n\nEpisode 4 dari 5. Episode depan tamat.',
    pendek: '“Di situ tulisannya nggak bisa ngutang.” “Itu buat orang baru.” Siapa di sekitar kalian yang hafal semua utang orang? (Episode 4 dari 5)',
    s: [
      () => { warung(540, 1010, 1.15); orang('udin', 250, 830, 1.02, { sd: 'serong', rasa: 'malu' }); orang('sri', 800, 840, 1.08, { rasa: 'senang', kaleng: 1 }); sampul('Utang dibayar pakai rengginang', 4); },
      () => { warung(540, 1340); orang('nenek', 280, 890, 1.06, { sd: 'serong', rasa: 'penasaran', bicara: 1 }); orang('sri', 800, 890, 1.08, { sd: 'serong', kiri: 1, rasa: 'senang', bicara: 1 }); kisah('Minggu pagi, di warung Bu Sri.'); ngobrol(['nenek', 'Kaleng dari Mang Udin mana, Bu?'], ['sri', 'Oh, itu bayar utang. Saya hitung 35 ribu.']); },
      () => { warung(540, 1300, 1.1, [351, 1281, 378, 50]); orang('ibu', 165, 890, .96, { sd: 'serong', rasa: 'bingung', bicara: 1 }); orang('sri', 915, 890, .98, { rasa: 'biasa', bicara: 1, lirik: -.6 }); ngobrol(['ibu', 'Di situ tulisannya nggak bisa ngutang.'], ['sri', 'Itu buat orang baru.']); },
      () => { warung(620, 1000, 1.35); orang('sri', 370, 900, 1.25, { rasa: 'bangga', bicara: 1, aksi: 'hitung-jari' }); orang('ibu', 860, 850, 1.02, { sd: 'serong', kiri: 1, rasa: 'malu', bicara: 1 }); ngobrol(['sri', 'Mang Udin 85 ribu. Bang Jono kopi enam gelas. Ibu kecap, tanggal 3.'], ['ibu', 'Kita ke sini soal kaleng, Bu.']); },
      () => { warung(400, 1260, 1.15); orang('nenek', 280, 890, 1.08, { sd: 'serong', rasa: 'takut', bicara: 1 }); orang('sri', 800, 890, 1.1, { rasa: 'biasa', bicara: 1, aksi: 'angkat-bahu' }); ngobrol(['nenek', 'Sempat dibuka, Bu?'], ['sri', 'Buat apa? Semua juga tahu isinya rengginang.']); },
      () => { warung(560, 1290, 1.05); orang('ibu', 160, 840, .94, { sd: 'serong', rasa: 'penasaran' }); orang('nenek', 850, 860, 1.05, { sd: 'serong', kiri: 1, rasa: 'cemberut', bicara: 1 }); orang('kakek', 500, 860, 1.08, { rasa: 'senang', bicara: 1 }); ngobrol(['nenek', 'Kek, dari kemarin mau ngomong apa, sih?'], ['kakek', 'Nah. Soal kaleng itu.']); },
      () => { warung(540, 1130, 1.6); orang('kakek', 540, 1130, 1.68, { rasa: 'bingung', bicara: 1, aksi: 'garuk-kepala' }); besar('Lupa.', 1060, 170); },
      () => { warung(640, 1300, 1.1); orang('ibu', 270, 840, 1.04, { sd: 'serong', rasa: 'capek', bicara: 1 }); orang('sri', 800, 840, 1.06, { rasa: 'senang', bicara: 1 }); ngobrol(['ibu', 'Terus kalengnya sekarang di mana?'], ['sri', 'Barusan laku. Anak muda, hoodie biru. Buat oleh-oleh ke rumah calon mertua.']); },
      () => { warung(300, 1260, 1.15); orang('dinda', 290, 840, 1.08, { rasa: 'malu', bicara: 1 }); orang('ibu', 800, 840, 1.06, { sd: 'serong', kiri: 1, rasa: 'bingung', bicara: 1 }); ngobrol(['dinda', 'Bu, itu Raka.'], ['ibu', 'Calon mertuanya siapa?'], ['dinda', 'Ya Ibu.']); },
      () => jejak(4, 'Raka sudah di depan rumah. Siapa yang buka kalengnya duluan?'),
    ] },
  { judul: 'Oleh-oleh buat calon mertua', isi: 'Kalengnya pulang dibawa Raka. Isinya ternyata memang rengginang, dan Kakek akhirnya ingat.', kait: 'Uangnya aman di bank sejak tiga minggu lalu. Kakek lupa bilang, dan tidak ada yang mau mendengarkan. Ajakan mencoba aplikasinya hanya di slide terakhir.',
    cap: '“Dari kemarin Kakek mau bilang.”\n\nTerima kasih sudah ikut mencari kaleng dari episode 1. Siapa yang tebakannya benar?\n\nDi rumah kalian, siapa yang suka mindahin uang terus lupa bilang?\n\nDompet Keluarga. Uang keluarga akur, sampai gajian berikutnya. Tautannya di bio.',
    pendek: '“Dari kemarin Kakek mau bilang.” Di rumah kalian, siapa yang suka mindahin uang terus lupa bilang? (Episode 5, tamat)\n\nDompet Keluarga. Uang keluarga akur, sampai gajian berikutnya. Tautannya di bio.',
    s: [
      () => { tamu(540, 1000, 1.15); orang('bapak', 250, 830, 1.04, { sd: 'serong', rasa: 'curiga' }); orang('raka', 780, 840, 1.1, { rasa: 'senang', kaleng: 1 }); sampul('Oleh-oleh buat calon mertua', 5); },
      () => { tamu(); orang('raka', 290, 890, 1.08, { rasa: 'senang', bicara: 1, kaleng: 1, lirik: .5 }); orang('bapak', 800, 890, 1.08, { sd: 'serong', kiri: 1, rasa: 'curiga', bicara: 1 }); kisah('Sementara itu, di rumah.'); ngobrol(['raka', 'Ini, Pak. Oleh-oleh.'], ['bapak', 'Kok kayak kenal kalengnya.']); },
      () => { tamu(640, 1150, 1.1); orang('ibu', 150, 850, .94, { sd: 'serong', rasa: 'panik' }); orang('raka', 860, 880, 1.08, { rasa: 'kaget', bicara: 1, kaleng: 1, lirik: -.6 }); orang('nenek', 480, 880, 1.06, { sd: 'serong', rasa: 'panik', bicara: 1, aksi: 'menolak' }); ngobrol(['nenek', 'JANGAN DIBUKA!'], ['raka', 'Saya salah apa, Nek?']); },
      () => { tamu(540, 1100, 2); kalengBuka(430, 1200, 1.85); besar('Isinya rengginang. Lagi.', 110, 112); },
      () => { tamu(440, 1150, 1.1); orang('nenek', 300, 890, 1.1, { rasa: 'nangis', bicara: 1 }); orang('ibu', 800, 890, 1.08, { rasa: 'lega', bicara: 1, kaleng: 1 }); ngobrol(['nenek', 'Berarti uangnya memang hilang.'], ['ibu', 'Yang penting kalengnya balik.']); },
      () => { tamu(540, 950, 1.5); orang('kakek', 540, 1090, 1.6, { rasa: 'kagum', bicara: 1, pegang: 'rengginang' }); ngobrol(['kakek', 'Oh iya! Kakek ingat.']); },
      () => { tamu(540, 1150, 1.1); orang('kakek', 290, 810, 1.04, { rasa: 'senang', bicara: 1, aksi: 'menjelaskan' }); orang('nenek', 800, 810, 1.04, { rasa: 'marah', bicara: 1 }); ngobrol(['kakek', 'Uangnya Kakek setor ke bank tiga minggu lalu. Kalengnya Kakek isi rengginang, biar nggak kosong.'], ['nenek', 'KENAPA NGGAK BILANG?!']); },
      () => { tamu(540, 1180, 1); orang('bapak', 312, 790, .76, { rasa: 'malu', lirik: .5 }); orang('ibu', 112, 800, .76, { rasa: 'malu', lirik: .6 }); orang('raka', 968, 800, .76, { rasa: 'melongo', lirik: -.6 }); orang('nenek', 768, 790, .76, { rasa: 'malu', lirik: -.6 }); orang('kakek', 540, 960, 1, { rasa: 'biasa', bicara: 1 }); ngobrol(['kakek', 'Dari kemarin Kakek mau bilang.']); },
      () => { tempat('depan-rumah', 'siang', 540, 1180); orang('kakek', 900, 810, .92, { sd: 'serong', kiri: 1, rasa: 'biasa', bicara: 1 }); orang('nenek', 630, 810, .92, { rasa: 'bangga', bicara: 1 }); orang('bimo', 235, 640, .8, { sd: 'samping', rasa: 'senang', aksi: 'naik-sepeda' }); kisah('Seminggu kemudian.'); ngobrol(['nenek', 'Mulai sekarang nggak ada lagi uang yang disembunyikan.'], ['kakek', 'Yang di toples kerupuk juga?']); },
      () => { tempat('depan-rumah', 'siang', 540, 1100, 1.5); orang('nenek', 540, 1120, 1.66, { rasa: 'melongo', bicara: 1 }); ngobrol(['nenek', 'Kakek tahu dari mana soal toples?']); },
      () => {
        if (BACA) { BACA.push('Kalau dicatat, cerita ini cuma satu slide. Kaleng ke bank, Rp2.400.000. Dompet Keluarga: uang keluarga akur, sampai gajian berikutnya.'); return; }
        pita(Y0, Y1 - Y0, '#0b4f55'); pita(Y0, 30, '#062a2e'); g.font = B2(800, 112); ['Kalau dicatat,', 'cerita ini cuma', 'satu slide.'].forEach((z, i) => teks(z, W / 2, 168 + i * 108, B2(800, 112), '#fff'));
        const x = { ...KARTU.contoh('transfer').jumlah, nama: 'Kaleng ke bank', ket: 'Transfer antar dompet', angka: 2400000 }, k = 880 / KARTU.W, h = KARTU.tinggi(x); papan(88, 440, 904, h * k + 24, 46, '#fff'); g.save(); g.translate(100, 452); g.scale(k, k); g.beginPath(); g.roundRect(0, 0, KARTU.W, h, 16); g.clip(); KARTU.gambar(x, { p: 1, gambarIkon: (_, a, b, s) => benda('kaleng-biskuit', a + s / 2, b + s * .86, s / 380) }); g.restore();
        orang('nenek', 380, 1140, .74, { rasa: 'senang' }); orang('kakek', 700, 1140, .74, { rasa: 'senang' }); pita(1090, Y1 - 1090, KREM); logo(150, 1216, .4); teks('Dompet Keluarga', 262, 1168, B2(800, 62), '#0b4f55', 'left'); teks('Uang keluarga akur,', 262, 1228, PJ(700, 44), TINTA, 'left'); teks('sampai gajian berikutnya.', 262, 1284, PJ(700, 44), TINTA, 'left');
      },
    ] },
];

// ================= Dipakai dari luar =================
/** Menggambar satu slide di kanvas c. n: urutan episode, i: urutan slide, mulai 0. Butuh Pustaka dan siapkan(). */
function lukis(c, n, i, ukuran = 'feed') {
  const u = UKURAN[ukuran], s = u.L / (u.bidang[2] - u.bidang[0]); [X0, Y0, X1, Y1] = u.bidang; c.width = u.L; c.height = u.T; g = c.getContext('2d'); g.setTransform(s, 0, 0, s, -X0 * s, -Y0 * s); DI = {};
  g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip(); try { EP[n].s[i](); } finally { g.restore(); [X0, Y0, X1, Y1] = UKURAN.feed.bidang; } return c;
}
/** Menunggu hurufnya siap, lalu mengukur kaleng. Huruf yang gagal dimuat tidak menahan gambarnya. */
const siapkan = () => Promise.race([Promise.all(HURUF.map(f => document.fonts.load(f, 'Aa'))), new Promise(o => setTimeout(o, 4000))]).catch(() => {}).then(ukurKaleng);
/** Gambar kepala halaman contoh: semua orang melihat ke kaleng Nenek. */
function kepala(c) { g = c.getContext('2d'); DI = {}; orang('bapak', 170, 660, .98, { sd: 'serong', rasa: 'curiga' }); orang('ibu', 385, 670, .98, { sd: 'serong', rasa: 'kaget' }); orang('kakek', 1075, 660, .98, { sd: 'serong', kiri: 1, rasa: 'biasa' }); orang('bimo', 875, 680, 1.02, { sd: 'serong', kiri: 1, rasa: 'penasaran' }); orang('nenek', 630, 690, 1.1, { rasa: 'sedih', kaleng: 1 }); }
/** Isi satu slide sebagai kalimat, untuk pembaca layar. */
const baca = f => { BACA = []; try { f(); return BACA.join(' '); } finally { BACA = null; } };
const KONTEN = EP.map((e, n) => ({ id: 'kaleng-' + (n + 1), tema: 'keluarga', tagar: '#ceritabersambung #ceritakeluarga #komikindonesia #rengginang', judul: `Kaleng Biskuit Nenek, episode ${n + 1}: ${e.judul}`, slide: e.s.map(f => ({ h: baca(f) })), isi: e.cap, pendek: e.pendek, gambar: (i, ukuran) => gambar(n, i, ukuran) }));
let bingkai;
/** Seperti lukis(), untuk halaman tanpa Pustaka. Bingkainya dibuat sekali; kalau gagal dimuat, permintaan berikutnya mencoba lagi. */
async function gambar(n, i, ukuran) {
  bingkai = bingkai || new Promise((ok, gagal) => {
    const b = document.createElement('iframe'); b.style.cssText = 'position:fixed;left:-99px;width:9px;height:9px;border:0'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); // bukan display:none, supaya hurufnya tetap dimuat
    window.KALENG_SIAP = e => { if (e) { b.remove(); bingkai = null; gagal(new Error('Gambar Pustaka tidak bisa dimuat.')); } else ok(b.contentWindow.KALENG_BINGKAI); };
    b.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"><body>${[...SKRIP, 'promosi-kaleng.js'].map(s => `<script src="${new URL(s, document.baseURI)}"><\/script>`).join('')}<script>if (typeof KALENG === 'undefined' || typeof KARTU === 'undefined') parent.KALENG_SIAP(1); else { window.KALENG_BINGKAI = KALENG; KALENG.siapkan().then(() => parent.KALENG_SIAP(), () => parent.KALENG_SIAP(1)); }<\/script>`; document.body.append(b);
  });
  return (await bingkai).lukis(document.createElement('canvas'), n, i, ukuran);
}
return { EP, KONTEN, REDAM, KABUR, UKURAN, lukis, siapkan, kepala, gambar, atur: (m, b) => { redam = m; blur = b; }, periksa: (n, i, ukuran) => { CATAT = { kartu: [], wajah: [] }; lukis(document.createElement('canvas'), n, i, ukuran); const h = CATAT; CATAT = null; return h; } };
})();
