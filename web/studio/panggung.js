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
const angkaHuruf = /^(?:rp)?\d|^(nol|setengah|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|seribu|sejuta|belas|puluh|ratus|ribu|juta)\b/i, SATUAN_TAKARIR = /^(kali|hari|minggu|bulan|tahun|jam|menit|detik|orang|porsi|biji|buah|bungkus|gelas|botol|kotak|lembar|kilo|kg|gram|liter|persen|lipat|ekor|pasang|potong|ronde|rb|jt|miliar)\b/i, potonganTakarir = new Map();
const MAJEMUK = /^(?:kamar (?:mandi|tidur|kos)|cuci (?:piring|motor|gelas|baju|mobil|tangan)|jemur baju|lipat baju|angkat galon|buang sampah|nyapu (?:teras|warung|halaman)|nyikat kamar|ngelap meja|bersihin kulkas|kaus (?:oranye|kaki)|jaket oranye|hoodie biru|sabun cuci|ayam geprek|es (?:kopi|teh|krim|kelapa)|kopi susu|nasi (?:goreng|kotak|uduk)|mi (?:ayam|instan|goreng)|raket (?:bulu|nyamuk)|bulu tangkis|tanggal tua|tutup kas|uang (?:laci|kas|jajan|tunai|belanja|kos|muka)|laci kas|rumah makan|rumah sakit|kolam renang|bahasa inggris|kartu kredit|daftar belanja|token listrik|jalan kaki|minyak goreng|tas belanja|orang (?:lain|tua)|tahun (?:ini|lalu|depan)|bulan (?:ini|lalu|depan)|minggu (?:ini|lalu|depan)|hari (?:ini|senin|selasa|rabu|kamis|jumat|sabtu|minggu)|tiap (?:hari|bulan|sore|minggu)|gara-gara \p{L}+|nggak (?:sih|usah|bisa|boleh|ada)|apa-apa saja|mana mungkin|pas sama|sama (?:kayak|persis)|harga \p{L}+|(?:belum|sudah) (?:bayar|dicatat|lunas)|nggak (?:tahu|kasihan|cukup)|tahu malu|tanggung jawab|jaga warung|paling (?:ingat|galak)|di sini|mau (?:beli|bayar)|tanpa dicatat|pura-pura lupa|salah paham|terima kasih)(?:nya|ku|mu)?[.,!?]*$/iu;
/**
 * Membagi ucapan jadi potongan takarir: [[baris, baris]] berisi nomor kata. Semua cara memotong dinilai, lalu dipilih yang paling enak dibaca: sesudah tanda baca, tidak menyisakan
 * satu dua kata sebelum tanda baca berikutnya, dan tidak memisahkan bilangan dari satuannya. lebar: lebar tiap kata, sp: lebar spasi.
 */
function bagiTakarir(kata, lebar, sp, muat) {
  const N = kata.length, tamat = i => /[.!?…]["”]?$/.test(kata[i]), henti = i => /[.!?…,:;]["”]?$/.test(kata[i]), ukur = (a, b) => { let w = sp * (b - a - 1); for (let i = a; i < b; i++) w += lebar[i]; return w; }, huruf = (a, b) => kata.slice(a, b).join(' ').length;
  /** Nilai buruk memotong sebelum kata ke-i. a..b: bidang yang sedang dibagi. */
  const sela = (i, a, b, garis) => {
    let v = tamat(i - 1) ? 0 : henti(i - 1) ? 6 : 34; if (!henti(i - 1) && majemuk(i)) v += 160; if (!henti(i - 1) && angkaHuruf.test(kata[i - 1]) && (angkaHuruf.test(kata[i]) || SATUAN_TAKARIR.test(kata[i]))) v += !garis || !angkaHuruf.test(kata[i]) ? 400 : /^(belas|puluh|ratus|ribu|juta)/i.test(kata[i]) ? 150 : 50; /* antarbaris, "tiga puluh / lima ribu" masih terbaca utuh */ if (!henti(i - 1) && /^\p{Lu}/u.test(kata[i - 1]) && /^\p{Lu}/u.test(kata[i])) v += 40; /* nama */ if (!henti(i - 1) && /^(dan|atau|di|ke|dari|yang|buat|untuk|sama|nggak|tidak|belum|bukan|lagi|mau|sudah|harus|nanti|kalau|pasti)$/i.test(kata[i - 1])) v += garis ? 14 : 34; /* kata sambungnya ikut kata sesudahnya */ else if (/^(harus|yang|tapi|kalau|biar|dan|atau|di|dari|ke|terus|waktu|pas|buat|untuk|karena|masa|malah|padahal|sambil)$/i.test(kata[i])) v -= 12;
    let j = i; while (j < b - 1 && !henti(j)) j++; const sisa = j - i + 1; if (sisa < 3 && !tamat(i - 1)) v += henti(i - 1) ? (j === b - 1 ? 90 : 10) : 110; let k = i - 1; while (k > a && !henti(k - 1)) k--; if (!henti(i - 1) && i - k < 3 && k > a) v += 45; else if (i - k < 3 && k > a && tamat(k - 1) && !tamat(i - 1)) v += 60; /* satu dua kata awal kalimat tertinggal di atas */ return v;
  };
  /** Kata majemuk yang artinya berubah kalau terpenggal. */
  const majemuk = i => MAJEMUK.test(`${kata[i - 1]} ${kata[i]}`);
  const baris = (a, b) => { if (ukur(a, b) <= muat || b - a < 2) return { v: 0, q: [[a, b]] }; let h = null; for (let i = a + 1; i < b; i++) { const p = ukur(a, i), r = ukur(i, b); if (p > muat || r > muat) continue; const v = sela(i, a, b, true) * .5 + Math.abs(p - r) / muat * 60 + (i - a === 1 ? (henti(a) ? 120 : 190) /* satu kata sendirian di baris atas */ : b - i === 1 ? 85 : 0) + (/^(di|ke|dari)$/i.test(kata[i - 1]) ? 40 : 0); if (!h || v < h.v) h = { v, q: [[a, i], [i, b]] }; } return h; };
  const baik = [{ v: 0, q: [] }]; for (let b = 1; b <= N; b++) for (let a = b - 1; a >= 0; a--) {
    if (!baik[a]) continue; const n = huruf(a, b), r = baris(a, b); if (!r && b - a > 1) break; const v = baik[a].v + 12 + (r || { v: 0 }).v * .6 + (n > 40 ? (n - 40) * 6 : n < 15 && N > b - a ? (n < 11 ? 30 : 8) + (15 - n) * 4 : 0) + Math.abs(n - 28) * .35 + (a ? sela(a, 0, N) : 0); if (!baik[b] || v < baik[b].v) baik[b] = { v, q: [...baik[a].q, (r || { q: [[a, b]] }).q] };
  }
  return baik[N].q.map(p => p.map(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)));
}
function takarir(s, u, d, { dasar = 1490, muat = 800, huruf } = {}) {
  const kata = s.replace(/\b(Dompet) (?=Keluarga\b)/gi, '$1\u00a0') /* nama aplikasinya tidak terpenggal */.trim().split(/ +/), jml = kata.reduce((a, k) => a + k.length + 1.5, 0); let lewat = 0, kini = 0; kata.forEach((k, i) => { if (lewat / jml <= u / d) kini = i; lewat += k.length + 1.5; });
  let uk = 58, turun = 70; const f = huruf ? huruf.f : px => F(800, px); if (huruf) { g.font = f(100); uk = Math.min(58, 72 / (huruf.naik + huruf.turun), muat / Math.max(...kata.map(k => g.measureText(k).width)) * 100); turun = 56 + (huruf.naik - huruf.turun) / 2 * uk; } /* huruf pilihan dikecilkan sampai muat di barisnya */
  g.font = f(uk); const sp = g.measureText(' ').width, kunci = [g.font, muat, Math.round(g.measureText(s).width), s].join('|') /* lebarnya ikut, karena hurufnya bisa baru selesai dimuat */; if (!potonganTakarir.has(kunci)) { if (potonganTakarir.size > 400) potonganTakarir.clear(); potonganTakarir.set(kunci, bagiTakarir(kata, kata.map(k => g.measureText(k).width), sp, muat)); }
  const brs = potonganTakarir.get(kunci).find(p => p.some(q => q.includes(kini)));
  const lebar = brs.map(q => q.reduce((a, i) => a + g.measureText(kata[i]).width, 0) + sp * (q.length - 1)), h = brs.length * 74 + 38, y = dasar - h;
  kotak(510 - Math.max(...lebar) / 2 - 40, y, Math.max(...lebar) + 80, h, 30, 'rgba(10,12,14,.9)');
  brs.forEach((q, r) => { let px = 510 - lebar[r] / 2; q.forEach(i => { tulis(kata[i], px, y + turun + r * 74, f(uk), i === kini ? LIME : '#fff'); px += g.measureText(kata[i]).width + sp; }); });
}
const keB64 = b => new Promise(o => { const r = new FileReader(); r.onload = () => o(r.result.split(',')[1]); r.readAsDataURL(b); });
