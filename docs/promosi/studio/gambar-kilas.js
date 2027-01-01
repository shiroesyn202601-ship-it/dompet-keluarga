// Membuat gambar untuk kilas balik setahun dan kartu Laporan → Bagikan dari Pustaka studio (latar, tokoh, benda) → web/gambar/kilas/*.webp.
// Mesin gambarnya terlalu besar untuk dimuat di aplikasi, jadi hasilnya disimpan. Pakai: node gambar-kilas.js [folder untuk lembar contoh]
const fs = require('fs'), path = require('path'), pw = require('playwright-core'), { buka } = require('./panggung.js');
const KE = path.join(__dirname, '../../../web/gambar/kilas');
(async () => {
  const b = await pw.chromium.launch({ channel: process.env.UJI_CHANNEL || 'chrome' }), p = await buka(b, e => { throw Error(e); });
  const hasil = await p.evaluate(() => {
    const out = {}, kertas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const simpan = (nama, c, mutu = .86) => { out[nama] = c.toDataURL('image/webp', mutu); };
    const bersih = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, L, TG); };
    /** Satu unsur di kanvas 1080×1920: x = tengahnya, y = telapak/dasarnya. Tokoh: 440 di bawah titik nolnya. */
    const taruh = (id, x, y, s, o = {}, sudut = 'depan') => {
      const orang = STOK.orang.includes(id);
      g.save(); g.translate(x, y); g.scale(o.balik ? -s : s, s); if (orang) g.translate(0, -440);
      STOK.objek[id](sudut, { rasa: 'senang', mulut: 0, t: 1, ta: .5, ...(orang && { lantai: 1 }), ...o }); g.restore();
    };
    /** Potong ke isinya saja, lalu kecilkan sampai sisi terpanjangnya `maks`. */
    const potong = (nama, maks, f) => {
      bersih(); g.save(); g.translate(540, 1500); g.scale(.8, .8); g.translate(-540, -1500); f(); g.restore(); // 0,8: sisakan tepi untuk tangan yang terangkat
      const a = g.getImageData(0, 0, L, TG).data; let x0 = L, y0 = TG, x1 = 0, y1 = 0;
      for (let y = 0; y < TG; y++) for (let x = 0; x < L; x++) if (a[(y * L + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x0 <= 0 || y0 <= 0 || x1 >= L - 1 || y1 >= TG - 1) throw Error(nama + ' keluar kanvas: ' + [x0, y0, x1, y1]);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, maks / Math.max(w, h)), c = kertas(Math.round(w * k), Math.round(h * k)), q = c.getContext('2d');
      q.imageSmoothingQuality = 'high'; q.drawImage(g.canvas, x0, y0, w, h, 0, 0, c.width, c.height); simpan(nama, c, .9);
    };
    const latar = (nama, id, waktu, lebih) => { bersih(); g.save(); STOK.latar[id](1, { id, waktu }); g.restore(); if (lebih) lebih(); const c = kertas(810, 1440), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(g.canvas, 0, 0, 810, 1440); simpan(nama, c, .82); };
    /** Kartu adegan 1056×620, sudutnya sudah membulat (pembuat video tidak memotong sudut gambar). */
    const kartu = (nama, id, f) => { bersih(); g.save(); STOK.latar[id](1, { id, waktu: 'siang' }); g.restore(); f(); const c = kertas(1056, 620), q = c.getContext('2d'); q.beginPath(); q.roundRect(0, 0, 1056, 620, 56); q.clip(); q.drawImage(g.canvas, 12, 1010, 1056, 620, 0, 0, 1056, 620); simpan(nama, c, .84); };

    const redup = (warna, y0, y1, kuat) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(${warna},0)`); q.addColorStop(.25, `rgba(${warna},${kuat})`); q.addColorStop(.75, `rgba(${warna},${kuat})`); q.addColorStop(1, `rgba(${warna},0)`); g.fillStyle = q; g.fillRect(0, y0, L, y1 - y0); };
    latar('malam', 'malam-tahun-baru', 'malam', () => redup('18,28,66', 120, 860, .72)); // tulisan sampul harus tetap terbaca di atas kembang api
    latar('senja', 'bukit-senja', 'siang');
    latar('hujan-uang', 'hujan-uang', 'siang');
    latar('kota-hujan', 'kota-hujan', 'siang');
    latar('sinar', 'sinar-emas', 'siang');
    latar('memphis', 'memphis', 'siang', () => { g.fillStyle = 'rgba(255,243,220,.72)'; g.fillRect(0, 0, L, TG); });

    potong('keluarga-sorak', 1000, () => { taruh('bapak', 200, 1500, .88, { aksi: 'sorak' }); taruh('ibu', 800, 1500, .88, { aksi: 'sorak' }); taruh('bimo', 420, 1530, .92, { aksi: 'sorak', ta: .2 }); taruh('kiki', 600, 1535, .95, { aksi: 'sorak', ta: .35 }); });
    potong('keluarga-santai', 1000, () => { taruh('bapak', 210, 1500, .88, { aksi: 'lambai' }); taruh('ibu', 790, 1500, .88, { aksi: 'lambai', balik: 1 }); taruh('bimo', 420, 1530, .92, { aksi: 'lambai' }); taruh('kiki', 590, 1535, .95, { aksi: 'lambai' }); });
    potong('keluarga-payung', 1000, () => { taruh('bapak', 190, 1500, .88, { aksi: 'berpikir', rasa: 'sedih' }); taruh('bimo', 430, 1530, .92, { aksi: 'lambai', rasa: 'senang' }); taruh('payung-siaga', 800, 1540, 1.45, { rasa: 'senang' }); });
    potong('struk', 760, () => { taruh('raka', 330, 1500, .95, { aksi: 'menunjuk' }); taruh('struk-panjang', 800, 1500, 1.1, { rasa: 'senang' }); });
    potong('simpan', 820, () => { taruh('ibu', 300, 1500, .9, { aksi: 'tepuk-tangan' }); taruh('celengan-pigi', 760, 1500, 1.35, { rasa: 'senang' }); });
    potong('habis', 820, () => { taruh('bapak', 300, 1500, .9, { aksi: 'berpikir', rasa: 'bingung' }); taruh('dompet', 760, 1500, 1.25, { rasa: 'sedih' }); });
    kartu('hemat', 'taman', () => { taruh('ibu', 940, 1595, .5, { aksi: 'sorak' }); taruh('celengan-pigi', 720, 1600, .72, { rasa: 'senang' }); });
    kartu('belanja', 'mal', () => { taruh('dinda', 940, 1595, .5, { aksi: 'sorak' }); taruh('keranjang-rakus', 710, 1600, .72, { rasa: 'senang' }); });
    potong('rapor', 620, () => { taruh('dinda', 540, 1500, 1, { aksi: 'sorak' }); });
    potong('rapor-sedih', 620, () => { taruh('dinda', 540, 1500, 1, { aksi: 'berpikir', rasa: 'bingung' }); });
    potong('lembar', 120, () => { taruh('uang', 540, 1300, 2); });

    // Benda untuk kategori dan baris alat; namanya sama dengan di katalog.
    for (const id of ['nasi-goreng', 'kopi', 'keranjang-belanja', 'kantong-belanja', 'motor', 'mobil', 'pom-bensin', 'meteran-listrik', 'rumah', 'kotak-obat', 'tas-sekolah', 'toga', 'kereta-bayi', 'botol-susu', 'popcorn', 'stik-gim', 'kaos', 'sajadah', 'angpau', 'paket', 'pesawat', 'kucing', 'hp', 'kotak-perkakas', 'tagihan', 'cincin-emas', 'parsel', 'laptop', 'kios', 'grafik-naik', 'karung-uang', 'tumpukan-uang', 'kartu-kredit', 'celengan', 'donat', 'bola', 'lipstik', 'pot-tanaman', 'boneka', 'piala', 'bingkai-foto', 'struk'])
      potong('b-' + id, 260, () => { taruh(id, 540, 1300, 1.6, { rasa: 'senang' }); });
    return out;
  });
  fs.mkdirSync(KE, { recursive: true }); let jumlah = 0;
  for (const [n, u] of Object.entries(hasil)) { const d = Buffer.from(u.split(',')[1], 'base64'); jumlah += d.length; fs.writeFileSync(path.join(KE, n + '.webp'), d); console.log(n, Math.round(d.length / 1024) + ' KB'); }
  console.log('Jumlah', Math.round(jumlah / 1024) + ' KB');
  if (process.argv[2]) {
    const q = await b.newPage({ viewport: { width: 1500, height: 900 } });
    await q.setContent('<body style="margin:0;background:#9bb;display:flex;flex-wrap:wrap;gap:6px;font:12px sans-serif">' + Object.entries(hasil).map(([n, u]) => `<div><img src="${u}" style="height:${n.startsWith('b-') ? 90 : 230}px;display:block">${n}</div>`).join(''));
    await q.screenshot({ path: path.join(process.argv[2], 'gambar-kilas.png'), fullPage: true });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
