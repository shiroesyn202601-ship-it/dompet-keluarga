// Alat gambar dasar video 1080×1920: teks, kotak, gerak, HP, balon, penutup, dan takarir. Dipakai studio.html dan docs/promosi/video.html.
// Harus sudah ada lebih dulu: g (kanvas yang sedang digambar) dan jepit.
const L = 1080, TG = 1920, FPS = 30;
const LIME = '#c9f24b', HITAM = '#111412', ORANYE = '#ff6a3d', HIJAU = '#073b40', PUTIH = '#ffffff', KUNING = '#f7b23b';
const F = (t, px) => `${t} ${px}px "Plus Jakarta Sans", sans-serif`;
const halus = x => 1 - (1 - jepit(x)) ** 4;
/** Gerak memegas: 0 → sedikit lewat 1 → 1. */
const pegas = (t, d = .5) => { const x = jepit(t / d); return x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x); };
const kotak = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const tulis = (s, x, y, f, c, rata = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = rata; g.fillText(s, x, y); g.textAlign = 'left'; };
const bayang = f => { g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 50; g.shadowOffsetY = 22; f(); g.restore(); };
const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');

/** Judul raksasa: tiap baris naik dari balik garisnya, bergantian. Ukuran = px, dikecilkan bersama kalau ada baris yang lebih lebar dari 900. Hasil: y di bawahnya. */
function judul(baris, y, px, c, t, jeda = .12) {
  let p = px + 4;
  do { p -= 4; g.font = F(800, p); g.letterSpacing = -p * .03 + 'px'; } while (baris.some(s => g.measureText(s).width > 900));
  baris.forEach((s, i) => {
    const n = halus((t - i * jeda) / .4);
    g.save(); g.beginPath(); g.rect(0, y - p * .1, L, p * 1.25); g.clip(); tulis(s, 80, y + p * .85 + (1 - n) * p * 1.3, F(800, p), c); g.restore();
    y += p * 1.08;
  });
  g.letterSpacing = '0px';
  return y;
}
/** HP berisi tangkapan layar asli, masuk dari bawah. */
function hp(nama, y, w, t) {
  const img = gambar[nama], b = 18, h = (w - 2 * b) * 2, x = (L - w) / 2, dy = (1 - pegas(t, .7)) * 1300;
  bayang(() => kotak(x, y + dy, w, h + 2 * b, 88, '#0b0c10'));
  g.save(); g.beginPath(); g.roundRect(x + b, y + dy + b, w - 2 * b, h, 72); g.clip(); g.fillStyle = PUTIH; g.fillRect(x + b, y + dy + b, w - 2 * b, h); g.drawImage(img, x + b, y + dy + b, w - 2 * b, (w - 2 * b) * img.height / img.width); g.restore();
}
/** Bagian layar yang diperbesar, muncul di atas HP. r = [x, y, lebar, tinggi] di gambar 800×1600. */
function kaca(nama, r, y, w, t, miring = 0) {
  if (t <= 0) return; const s = pegas(t, .5), h = w * r[3] / r[2];
  g.save(); g.translate(L / 2 - 20, y + h / 2); g.rotate(miring); g.scale(s, s);
  bayang(() => kotak(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 46, PUTIH));
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 34); g.clip(); g.drawImage(gambar[nama], ...r, -w / 2, -h / 2, w, h); g.restore();
}
function pecah(s, w) { const o = []; let k = ''; s.split(' ').forEach(x => { const c = k ? k + ' ' + x : x; if (k && g.measureText(c).width > w) { o.push(k); k = x; } else k = c; }); return o.concat(k); }
/** Balon chat; hasil: tinggi. kanan = pesan sendiri. */
function balon(s, y, kanan, t, nama) {
  g.font = F(600, 46); const b = pecah(s, 640), w = Math.max(...b.map(x => g.measureText(x).width), nama ? 190 : 0) + 80, atas = nama ? 46 : 0, h = b.length * 60 + 50 + atas, x = kanan ? 960 - w : 80;
  if (t > 0) {
    const n = pegas(t, .4); g.save(); g.translate(kanan ? 960 : 80, y + h); g.scale(n, n); g.translate(kanan ? -960 : -80, -y - h);
    g.fillStyle = kanan ? '#d6f7d0' : PUTIH; g.beginPath(); g.roundRect(x, y, w, h, kanan ? [40, 40, 8, 40] : [40, 40, 40, 8]); g.fill();
    if (nama) tulis(nama, x + 40, y + 58, F(700, 34), '#0e7c86'); b.forEach((q, i) => tulis(q, x + 40, y + atas + 68 + i * 60, F(600, 46), '#10151c')); g.restore();
  }
  return h + 24;
}
const pil = (s, y, t, latar, c) => { if (t <= 0) return; g.font = F(700, 38); const w = g.measureText(s).width + 64, n = pegas(t, .4); g.save(); g.translate(L / 2 - 20, y); g.scale(n, n); kotak(-w / 2, -38, w, 76, 38, latar); tulis(s, 0, 14, F(700, 38), c, 'center'); g.restore(); };

/** Penutup semua video. apa: yang tidak lagi numpang lewat ('gaji' atau 'untung' untuk usaha). */
const SLOGAN = apa => `Biar ${apa} nggak cuma numpang lewat`;
const penutup = (kalimat, w = LIME, c = '#14210a', apa = 'gaji') => ({ d: 3, w, f: t => {
  const n = pegas(t, .5); g.save(); g.translate(170, 500); g.scale(n, n); g.beginPath(); g.roundRect(-90, -90, 180, 180, 46); g.clip(); g.drawImage(gambar.ikon, -90, -90, 180, 180); g.restore();
  const y = judul(kalimat, 650, 122, c, t - .15);
  g.globalAlpha = jepit((t - .2) / .3); tulis('Dompet Keluarga', 290, 518, F(800, 56), c); g.globalAlpha = jepit((t - .4) / .3);
  tulis(`Biar ${apa} nggak cuma`, 80, y + 88, F(700, 66), c); tulis('numpang lewat.', 80, y + 168, F(700, 66), c); g.globalAlpha = 1;
  const m = pegas(t - .7, .5); if (t > .7) { g.save(); g.translate(80, y + 290); g.scale(m, m); g.font = F(800, 54); const lw = g.measureText('bit.ly/dompet-keluarga').width + 90; kotak(0, -62, lw, 124, 62, c); tulis('bit.ly/dompet-keluarga', 45, 19, F(800, 54), w); g.restore(); }
}, bunyi: [[0, 'wus'], [.7, 'ting']] });
/** Takarir kata per kata, paling banyak dua baris. */
const angkaHuruf = /^(nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|seribu|belas|puluh|ratus|ribu|juta)\b/i;
function takarir(s, u, d, { dasar = 1490, muat = 800 } = {}) {
  const kata = s.replace(/\b(Dompet) (?=Keluarga\b)/gi, '$1\u00a0') /* nama aplikasinya tidak terpenggal */.split(' '), jml = kata.reduce((a, k) => a + k.length + 1.5, 0), n = Math.ceil(jml / 36), bagian = [[]]; let lewat = 0, kini = 0;
  kata.forEach((k, i) => { // dibagi rata; pindah lebih awal kalau kalimatnya selesai
    if (lewat / jml <= u / d) kini = i; const q = bagian[bagian.length - 1], isi = q.reduce((a, j) => a + kata[j].length + 1.5, 0), akhir = i && /[.!?…:,]$/.test(kata[i - 1]), ekor = [0, 1].find(x => i + x < kata.length && /[.!?…]$/.test(kata[i + x])), tahan = ekor !== undefined && !akhir && isi + kata.slice(i, i + ekor + 1).join(' ').length <= 44; /* satu dua kata penutup kalimat tidak pindah sendiri */
    if (q.length && !tahan && bagian.length < n + 1 && jml - lewat > 13 && !(isi < 40 && angkaHuruf.test(k) && angkaHuruf.test(kata[i - 1])) /* nominalnya tidak terpenggal */ && (isi + k.length > 36 || isi >= jml / n - 3 || (akhir && isi > jml / n * .62 && n > 1) || (n > 1 && isi > 11 && /[.!?…]$/.test(kata[i - 1])))) bagian.push([i]); else q.push(i); lewat += k.length + 1.5; });
  const b = bagian.find(q => q.includes(kini)); g.font = F(800, 58); const sp = g.measureText(' ').width, brs = [[]]; let w = 0;
  b.forEach(i => { const p = g.measureText(kata[i]).width; if (w && w + sp + p > muat) { brs.push([]); w = 0; } brs[brs.length - 1].push(i); w += (w ? sp : 0) + p; });
  if (brs.length === 2) { const lebarBaris = q => q.reduce((a, i) => a + g.measureText(kata[i]).width, 0) + sp * (q.length - 1), j = b.findIndex((i, x) => x > 0 && x < b.length - 2 && /[.!?]$/.test(kata[i])); if (j > 0 && lebarBaris(b.slice(0, j + 1)) <= muat && lebarBaris(b.slice(j + 1)) <= muat) brs.splice(0, 2, b.slice(0, j + 1), b.slice(j + 1)); } // pindah baris di akhir kalimat
  { const akhir = brs[brs.length - 1], atas = brs[brs.length - 2]; if (atas && akhir.length === 1 && atas.length > 2) akhir.unshift(atas.pop()); } // satu kata tidak sendirian di baris kedua
  const lebar = brs.map(q => q.reduce((a, i) => a + g.measureText(kata[i]).width, 0) + sp * (q.length - 1)), h = brs.length * 74 + 38, y = dasar - h;
  kotak(510 - Math.max(...lebar) / 2 - 40, y, Math.max(...lebar) + 80, h, 30, 'rgba(10,12,14,.9)');
  brs.forEach((q, r) => { let px = 510 - lebar[r] / 2; q.forEach(i => { tulis(kata[i], px, y + 76 + r * 74 - 6, F(800, 58), i === kini ? LIME : '#fff'); px += g.measureText(kata[i]).width + sp; }); });
}
const keB64 = b => new Promise(o => { const r = new FileReader(); r.onload = () => o(r.result.split(',')[1]); r.readAsDataURL(b); });
