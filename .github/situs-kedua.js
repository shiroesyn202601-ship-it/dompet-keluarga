// Membuat aplikasi kedua, "Dompet Admin" (https://…github.io/dompet-keluarga-2/), dari folder web/ yang sama.
//   node .github/situs-kedua.js <folder hasil>
//
// Gunanya: dua aplikasi di satu HP dengan akun berbeda. Browser menyimpan data per domain, dan kedua situs satu domain,
// jadi semua penyimpanan di salinan ini diberi awalan "dk2" (lihat SKRIP). Aplikasi kedua terbuka di halaman admin;
// aplikasi keuangan biasa tetap ada di index.html-nya. Situs utama tidak berubah.
const fs = require('fs');
const path = require('path');

const AKAR = path.join(__dirname, '..');
const KE = path.resolve(process.argv[2] || path.join(AKAR, 'hasil-situs-kedua'));
const URL_UTAMA = 'https://shiroesyn202601-ship-it.github.io/dompet-keluarga/';

/** Dijalankan paling awal di setiap halaman (sebelum tag CSP, jadi tidak butuh hash). Ditulis inline supaya tidak mungkin gagal dimuat. */
const SKRIP = `<script>(${(() => {
  window.SITUS_ADMIN = true;
  // Alamat polos = halaman admin; aplikasi keuangan ada di index.html. ?aksi=… dan #gabung=… tetap ke aplikasi.
  if (/\/$/.test(location.pathname) && !location.search && !location.hash) location.replace('admin.html');
  const P = 'dk2:';
  ['localStorage', 'sessionStorage'].forEach(nama => {
    let s;
    try { s = window[nama]; } catch (e) { return; } // penyimpanan diblokir browser: biarkan, pemakainya sudah menangani
    const daftar = () => Object.keys(s).filter(k => k.startsWith(P)).map(k => k.slice(P.length));
    const cara = {
      getItem: k => s.getItem(P + k), setItem: (k, v) => s.setItem(P + k, v), removeItem: k => s.removeItem(P + k),
      clear: () => daftar().forEach(k => s.removeItem(P + k)), key: i => { const k = daftar()[i]; return k === undefined ? null : k; },
    };
    const isi = new Proxy({}, {
      get: (_, k) => { if (k === 'length') return daftar().length; if (typeof k !== 'string') return undefined; if (cara[k]) return cara[k]; const v = s.getItem(P + k); return v === null ? undefined : v; },
      set: (_, k, v) => { s.setItem(P + k, v); return true; },
      has: (_, k) => typeof k === 'string' && s.getItem(P + k) !== null,
      deleteProperty: (_, k) => { s.removeItem(P + k); return true; },
      ownKeys: daftar,
      getOwnPropertyDescriptor: (_, k) => { const v = typeof k === 'string' ? s.getItem(P + k) : null; return v === null ? undefined : { value: v, enumerable: true, configurable: true, writable: true }; },
    });
    Object.defineProperty(window, nama, { configurable: true, enumerable: true, value: isi });
  });
  const ubah = (kelas, fungsi) => {
    const proto = window[kelas] && window[kelas].prototype;
    if (proto) fungsi.forEach(f => { const asli = proto[f]; proto[f] = function (nama, ...lain) { return asli.call(this, 'dk2-' + nama, ...lain); }; });
  };
  ubah('IDBFactory', ['open', 'deleteDatabase']);
  ubah('CacheStorage', ['open', 'delete', 'has']);
  // Halaman admin tidak memuat app.js, jadi service worker (syarat aplikasi bisa dipasang) didaftarkan di sini.
  if ('serviceWorker' in navigator && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}).toString()})()</script>`;

if (KE === AKAR || KE.startsWith(path.join(AKAR, 'web'))) throw new Error('Folder hasil tidak boleh di dalam web/.');
if (fs.existsSync(KE) && fs.readdirSync(KE).length) throw new Error('Folder hasil harus kosong: ' + KE);
fs.cpSync(path.join(AKAR, 'web'), KE, { recursive: true });
fs.cpSync(path.join(AKAR, 'situs-kedua', 'ikon'), path.join(KE, 'ikon'), { recursive: true });

/** Mengganti teks di satu berkas; gagal (deploy batal) kalau teks yang dicari sudah tidak ada. */
function ganti(nama, pasangan) {
  const f = path.join(KE, nama);
  let s = fs.readFileSync(f, 'utf8');
  pasangan.forEach(([cari, baru]) => {
    if (!s.includes(cari)) throw new Error(nama + ': "' + cari + '" tidak ditemukan. Sesuaikan .github/situs-kedua.js.');
    s = s.split(cari).join(baru);
  });
  fs.writeFileSync(f, s);
}

const html = fs.readdirSync(KE).filter(f => f.endsWith('.html'));
html.forEach(f => {
  const s = fs.readFileSync(path.join(KE, f), 'utf8');
  const meta = s.match(/<meta charset="utf-8"\s*\/?>/i);
  if (!meta) throw new Error(f + ': <meta charset> tidak ditemukan.');
  let kepala = meta[0] + '\n    ' + SKRIP;
  if (!/name="robots"/.test(s)) kepala += '\n    <meta name="robots" content="noindex">';
  if (!/rel="manifest"/.test(s)) kepala += '\n    <link rel="manifest" href="manifest.webmanifest">';
  if (!/rel="apple-touch-icon"/.test(s)) kepala += '\n    <link rel="apple-touch-icon" href="ikon/apple-touch-icon.png">';
  fs.writeFileSync(path.join(KE, f), s.replace(meta[0], () => kepala).replace(/href="\.\/(?=["#])/g, 'href="index.html'));
});
ganti('index.html', [['name="apple-mobile-web-app-title" content="Dompet Keluarga"', 'name="apple-mobile-web-app-title" content="Dompet Admin"']]);

// Tautan yang dikirim ke orang lain selalu ke situs utama, bukan ke aplikasi admin.
ganti('assets/db.js', [["location.origin + location.pathname + '#gabung='", `'${URL_UTAMA}#gabung='`]]);
ganti('assets/app-halaman.js', [["location.origin + location.pathname + '#gabung='", `'${URL_UTAMA}#gabung='`]]);
ganti('promosi-galeri.js', [["location.origin + location.pathname + (id ? '#p='", `'${URL_UTAMA}promosi-3.html' + (id ? '#p='`]]);
ganti('sw.js', [["const SITUS = '';", "const SITUS = 'dk2-';"]]);

const m = JSON.parse(fs.readFileSync(path.join(KE, 'manifest.webmanifest'), 'utf8'));
const ikon = [{ src: 'ikon/ikon-192.png', sizes: '192x192' }];
Object.assign(m, {
  name: 'Dompet Admin', short_name: 'Dompet Admin', description: 'Halaman admin Dompet Keluarga, dengan akun terpisah dari aplikasi utama.',
  start_url: './admin.html', background_color: '#12262e', orientation: 'any',
  shortcuts: [['Pengajuan', 'admin.html#pengajuan'], ['Masukan', 'admin.html#masukan'], ['Buat konten', 'studio.html'], ['Aplikasi keuangan', 'index.html']]
    .map(([name, url]) => ({ name, short_name: name, url: './' + url, icons: ikon })),
});
delete m.share_target; // menu Bagikan di HP cukup menampilkan aplikasi utama
fs.writeFileSync(path.join(KE, 'manifest.webmanifest'), JSON.stringify(m, null, 2));
fs.writeFileSync(path.join(KE, '.nojekyll'), '');
fs.writeFileSync(path.join(KE, 'README.md'), '# Dompet Admin\n\nIsi repo ini dibuat otomatis dari [dompet-keluarga](https://github.com/shiroesyn202601-ship-it/dompet-keluarga) setiap ada pembaruan. Jangan diubah di sini; perubahannya akan tertimpa.\n');
console.log('Situs kedua dibuat di ' + KE + ' (' + html.length + ' halaman).');
