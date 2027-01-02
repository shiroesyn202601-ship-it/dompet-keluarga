// Gambar contoh tiap gaya untuk pemilih di halaman Pustaka: web/studio/gaya-<gaya>/contoh.webp. Jalankan: node docs/promosi/studio/contoh-gaya.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright-core'), { buka } = require('./panggung.js'), { DAFTAR } = require('../../../web/studio/gaya.js');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    for (const gaya of DAFTAR) {
      process.env.GAYA = gaya; const p = await buka(b, e => { throw Error(e); });
      const isi = await p.evaluate(() => { const c = document.createElement('canvas'), lama = g, k = 192 / 700; c.width = c.height = 192; g = c.getContext('2d'); g.scale(k, k); g.translate(-190, -690); PENA.dasar(k * 1.6, () => { STOK.latar['ruang-tamu'](1, { waktu: 'siang' }); g.translate(540, 1420); g.scale(1.25, 1.25); STOK.objek.dinda('depan', { rasa: 'senang', t: 1, lantai: 1, aksi: 'lambai', ta: .6 }); }); g = lama; return c.toDataURL('image/webp', .86); });
      fs.writeFileSync(path.join(__dirname, '../../../web/studio/gaya-' + gaya, 'contoh.webp'), Buffer.from(isi.split(',')[1], 'base64')); await p.close(); console.log(gaya);
    }
  } finally { await b.close(); }
})();
