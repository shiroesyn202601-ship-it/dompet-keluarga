// Kerangka studio tampil seketika dengan sidebar yang sama seperti admin.html, sebelum mesin gambarnya selesai dimuat.
/** Halaman yang punya alamat sendiri (studio.html#kunci). */
const HALAMAN = ['kunci', 'pustaka', 'galeri', 'sosmed', 'banyak', 'closing'];
const KERANGKA = (aktif, isi) => `<div class="admin"><aside class="samping">${SAMPING.html({ ...SAMPING.baca(GOOGLE.email()), aktif })}</aside><section class="isi"><div class="utama">${isi}</div></section></div>`;
if (GOOGLE.token()) document.getElementById('layar').innerHTML = KERANGKA(HALAMAN.includes(location.hash.slice(1)) && location.hash !== '#banyak' ? location.hash.slice(1) : 'konten', '<p class="muted">Memuat…</p>');
