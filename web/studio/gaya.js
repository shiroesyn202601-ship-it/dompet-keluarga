// Gaya gambar studio, dipilih di halaman Pustaka. Semua gaya punya tokoh, benda, sudut, ekspresi, gerakan, dan latar yang sama, jadi cerita lama tetap jalan kalau gayanya diganti.
//   datar: warna rata tanpa garis tepi, latarnya disederhanakan. Ini bawaannya.
//   rinci: bahan, kilap, lipatan kain, dan bayangan lengkap, latarnya juga lengkap.
//   tahilalat: komik strip, garis tepi tebal, mata setengah mengantuk, latar sesederhana mungkin.
// Dimuat studio.html dan docs/promosi/studio/panggung.js. Pilihannya dibaca sekali saat halaman dibuka, jadi menggantinya berarti memuat ulang halaman.
const GAYA_GAMBAR = (() => {
  const SIMPANAN = 'dk_studio_gaya', BAWAAN = 'datar', DATAR = { tokoh: ['stok', 'stok2', 'tokoh'], benda: ['tokoh2', 'benda', 'benda2', 'benda3'] }; // tokoh: sebelum latar, benda: sesudah latar
  const jalur = (gaya, daftar) => daftar.map(n => `gaya-${gaya}/${n}.js`);
  /** Warna latar dibuat kalem: p dicampur putih tulang, k dikurangi pekatnya. */
  const kalem = (p, k) => ([r, g, b]) => { const a = r * .3 + g * .59 + b * .11; return [[r, 250], [g, 246], [b, 238]].map(([v, w]) => { const q = v + (a - v) * k; return q + (w - q) * p; }); };
  const SEMUA = {
    datar: { nama: 'Datar', ket: 'Warna rata, latar sederhana', tokoh: jalur('datar', DATAR.tokoh), benda: jalur('datar', DATAR.benda), latar: { tepi: 0, kecil: 54, tipis: 8, samar: .3, huruf: 30, benda: .33, ubah: kalem(.24, .14) } },
    rinci: { nama: 'Rinci', ket: 'Bahan, kilap, dan bayangan lengkap', tokoh: jalur('rinci', ['orang', 'stok', 'orang2']), benda: jalur('rinci', ['alat', 'uang', 'makanan', 'segar', 'dapur', 'rumah', 'kendaraan', 'kerja', 'pakaian', 'hobi', 'alam', 'hidup1', 'hidup2'].map(n => 'benda-' + n)) },
    tahilalat: { nama: 'Tahi Lalat', ket: 'Komik strip, garis tepi tebal', tokoh: [...jalur('tahilalat', ['muka']), ...jalur('datar', DATAR.tokoh)], benda: jalur('datar', DATAR.benda), objek: { tepi: 8, kecil: 0, tipis: 0, samar: .26, sempit: 13, garis: 13 }, latar: { tepi: 7, kecil: 76, tipis: 13, samar: .5, sempit: 13, garis: 10, huruf: 34, benda: .4, ubah: kalem(.26, .1) } },
  };
  const baca = () => { try { return localStorage.getItem(SIMPANAN); } catch (e) { return ''; } }, ada = k => Object.prototype.hasOwnProperty.call(SEMUA, k), minta = typeof window === 'undefined' ? '' : window.GAYA_UJI || baca(), DIPAKAI = ada(minta) ? minta : BAWAAN;
  /** Jalur berkas satu bagian, dihitung dari folder studio. */
  const berkas = (bagian, gaya = DIPAKAI) => SEMUA[gaya][bagian];
  return { DIPAKAI, BAWAAN, SEMUA, DAFTAR: Object.keys(SEMUA), berkas, ...SEMUA[DIPAKAI], simpan: k => { if (!ada(k)) throw Error('Gaya tidak dikenal: ' + k); localStorage.setItem(SIMPANAN, k); }, /** Menulis tag skripnya selagi halaman dibaca, supaya urutannya terjaga. */ muat: bagian => berkas(bagian).forEach(f => document.write(`<script src="studio/${f}"><\/script>`)) };
})();
if (typeof module !== 'undefined') module.exports = GAYA_GAMBAR;
