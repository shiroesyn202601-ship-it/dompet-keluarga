// Membuka panggung ../video.html lengkap dengan stok dan perender. Dipakai buat.js dan uji-gambar.js.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { AKAR } = require('./periksa.js');
const web = f => fs.readFileSync(path.join(AKAR, 'web', f), 'utf8');
/** Gambar benda dari halaman promosi. Nama g dan jepit sudah ada di panggung, jadi deklarasinya dilepas. */
function bendaPromosi() {
  let halus = web('promosi-halus.js'); for (const r of [/^let g;.*$/m, /^const jepit = .*$/m]) { if (!r.test(halus)) throw Error('promosi-halus.js berubah, sesuaikan panggung.js'); halus = halus.replace(r, ''); }
  return `window.PROMOSI = (() => { ${halus}\n${web('promosi-cerita.js')}\nreturn { B: HALUS.CERITA.B, JAJAN: HALUS.ALAT.JAJAN }; })();`;
}
async function buka(browser, galat) {
  const p = await browser.newPage(); p.on('pageerror', e => galat(e.message)); await p.goto(pathToFileURL(path.join(__dirname, '..', 'video.html')).href);
  await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Patrick+Hand&display=swap' }).catch(() => console.warn('Huruf tambahan tidak termuat; tulisan pada beberapa benda memakai huruf cadangan.'));
  await p.addScriptTag({ content: bendaPromosi() }); for (const f of ['stok.js', 'stok2.js', 'tokoh.js', 'latar-alat.js', 'latar-kerja.js', 'latar-rumah.js', 'latar-dunia.js', 'latar-alam.js', 'latar-kota.js', 'latar-toko.js', 'latar-acara.js', 'latar-pola.js', 'tokoh2.js', 'benda.js', 'benda2.js', 'benda3.js', 'gerak.js', 'efek.js', 'susun.js', 'susun2.js', 'perender.js']) await p.addScriptTag({ path: path.join(AKAR, 'web', 'studio', f) });
  await p.evaluate(async () => { await siap; await Promise.all(['800 40px "Baloo 2"', '600 40px "Baloo 2"', '40px "Patrick Hand"'].map(f => document.fonts.load(f, 'Aa'))); }); return p;
}
module.exports = { buka };
