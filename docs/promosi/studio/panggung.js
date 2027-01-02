// Membuka panggung ../video.html lengkap dengan stok dan perender. Dipakai buat.js dan uji-gambar.js.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { AKAR } = require('./periksa.js');
const web = f => fs.readFileSync(path.join(AKAR, 'web', f), 'utf8');
async function buka(browser, galat) {
  const p = await browser.newPage(); p.on('pageerror', e => galat(e.message)); await p.goto(pathToFileURL(path.join(__dirname, '..', 'video.html')).href);
  await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Patrick+Hand&display=swap' }).catch(() => console.warn('Huruf tambahan tidak termuat; tulisan pada beberapa benda memakai huruf cadangan.'));
  for (const f of ['orang.js', 'stok.js', 'orang2.js', 'latar-alat.js', 'latar-kerja.js', 'latar-rumah.js', 'latar-dunia.js', 'latar-alam.js', 'latar-kota.js', 'latar-toko.js', 'latar-acara.js', 'latar-pola.js', 'benda-alat.js', 'benda-uang.js', 'benda-makanan.js', 'benda-segar.js', 'benda-dapur.js', 'benda-rumah.js', 'benda-kendaraan.js', 'benda-kerja.js', 'benda-pakaian.js', 'benda-hobi.js', 'benda-alam.js', 'benda-hidup1.js', 'benda-hidup2.js', 'gerak-orang.js', 'gerak.js', 'efek.js', 'susun.js', 'susun2.js', 'perender.js']) await p.addScriptTag({ path: path.join(AKAR, 'web', 'studio', f) });
  await p.evaluate(async () => { await siap; await Promise.all(['800 40px "Baloo 2"', '600 40px "Baloo 2"', '40px "Patrick Hand"'].map(f => document.fonts.load(f, 'Aa'))); }); return p;
}
module.exports = { buka };
