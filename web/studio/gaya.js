// Gaya gambar tokoh dan benda di studio. Keduanya punya tokoh, benda, sudut, ekspresi, dan gerakan yang sama, jadi cerita lama tetap jalan kalau gayanya diganti.
//   datar: warna rata tanpa gradasi, sederhana. INI YANG DIPAKAI.
//   rinci: bahan, kilap, lipatan kain, dan bayangan lengkap. Disimpan, sedang tidak dipakai.
// Mengganti gaya: ubah DIPAKAI, selesai. Latar tidak ikut gaya ini. Dimuat studio.html dan docs/promosi/studio/panggung.js.
const GAYA_GAMBAR = (() => {
  const DIPAKAI = 'datar', BERKAS = { // tokoh: sebelum latar, benda: sesudah latar
    datar: { tokoh: ['stok', 'stok2', 'tokoh'], benda: ['tokoh2', 'benda', 'benda2', 'benda3'] },
    rinci: { tokoh: ['orang', 'stok', 'orang2'], benda: ['alat', 'uang', 'makanan', 'segar', 'dapur', 'rumah', 'kendaraan', 'kerja', 'pakaian', 'hobi', 'alam', 'hidup1', 'hidup2'].map(n => 'benda-' + n) },
  };
  /** Jalur berkas satu bagian, dihitung dari folder studio. */
  const berkas = (bagian, gaya = DIPAKAI) => BERKAS[gaya][bagian].map(n => `gaya-${gaya}/${n}.js`);
  return { DIPAKAI, DAFTAR: Object.keys(BERKAS), berkas, /** Menulis tag skripnya selagi halaman dibaca, supaya urutannya terjaga. */ muat: bagian => berkas(bagian).forEach(f => document.write(`<script src="studio/${f}"><\/script>`)) };
})();
if (typeof module !== 'undefined') module.exports = GAYA_GAMBAR;
