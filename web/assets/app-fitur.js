// Dompet Keluarga · Fitur tambahan: pintasan, tarik untuk memperbarui, transaksi dobel, detail, pilih banyak, label, tur, avatar, emas. Memulai aplikasi.
// Bagian dari aplikasi (dimuat berurutan di index.html: app.js → app-*.js → muda.js; semua berbagi lingkup global).

// ---------- Pintasan ikon aplikasi & berbagi dari aplikasi lain ----------
// manifest.webmanifest: "shortcuts" (tekan lama ikon) membuka ./?aksi=…, dan "share_target" (Bagikan → Dompet)
// diterima sw.js lalu dialihkan ke ./?dibagikan=1. Dijalankan setelah data pertama kali dimuat.

let luncurTertunda = location.search;

/** Menjalankan aksi dari URL peluncuran (sekali), lalu membersihkan URL-nya. */
async function jalankanLuncur() {
  if (!luncurTertunda || !S.data || S.data.perluSetup) return;
  const p = new URLSearchParams(luncurTertunda);
  luncurTertunda = '';
  if (p.has('aksi') || p.has('dibagikan')) history.replaceState(history.state, '', location.pathname);
  const aksi = p.get('aksi');
  if (bukuUsaha() && ['keluar', 'masuk'].includes(aksi)) aksi === 'masuk' ? bukaJual() : bukaCatatUsaha();
  else if (aksi === 'keluar') bukaFormTrx(null, { tipe: TIPE.KELUAR });
  else if (aksi === 'masuk') bukaFormTrx(null, { tipe: TIPE.MASUK }, T('Catat Pemasukan'));
  else if (aksi === 'transfer') bukaFormTrx(null, { tipe: TIPE.TRANSFER }, T('Transfer'));
  else if (aksi === 'struk') {
    bukaFormTrx(null, { tipe: TIPE.KELUAR });
    toast(T('Ketuk 📷 Kamera atau 🖼️ Galeri untuk memotret struk'));
  }
  if (p.has('dibagikan')) await terimaBagikan();
}

/** Gambar / teks yang dibagikan dari aplikasi lain (disimpan sw.js di cache "dk-bagikan"). */
async function terimaBagikan() {
  let cache;
  try { cache = await caches.open('dk-bagikan'); } catch (e) { return; }
  const kunci = await cache.keys();
  const gambar = [];
  let teks = '';
  for (const k of kunci) {
    const r = await cache.match(k);
    if (/\/teks$/.test(k.url)) teks = await r.text();
    else gambar.push(new File([await r.blob()], 'dibagikan.jpg', { type: r.headers.get('content-type') || 'image/jpeg' }));
  }
  await caches.delete('dk-bagikan');
  if (gambar.length) {
    // Satu gambar: konfirmasi langsung muncul begitu terbaca; beberapa: ditinjau satu per satu dari antrian.
    gambar.slice(0, 5).forEach(f => mulaiStruk(f, false, gambar.length === 1));
    toast(gambar.length > 1 ? T('🧾 {n} gambar sedang dibaca', { n: Math.min(5, gambar.length) }) : T('🧾 Gambar sedang dibaca. Silakan lanjut pakai aplikasi.'));
  } else if (teks.trim()) {
    // Teks bukti transfer dari aplikasi bank, mis. "Transfer Rp50.000 ke Budi berhasil".
    bukaFormTrx(null, { tipe: TIPE.KELUAR });
    isiFormCepat(bacaKetikCepat(teks.trim().slice(0, 300)));
  }
}

// Aplikasi sudah terbuka (launch_handler focus-existing): URL pintasan diterima lewat launchQueue.
if ('launchQueue' in window) {
  window.launchQueue.setConsumer(params => {
    if (!params || !params.targetURL) return;
    const u = new URL(params.targetURL);
    if (!u.search) return;
    luncurTertunda = u.search;
    jalankanLuncur();
  });
}

// ---------- Tarik ke bawah untuk memperbarui ----------
// Pengganti pull-to-refresh bawaan browser (dimatikan lewat overscroll-behavior di CSS): hanya data yang
// dibaca ulang dari spreadsheet, halaman tidak dimuat ulang. Jalan juga di aplikasi terpasang.

const JARAK_TARIK = 70;
const tarik = { awal: null, jarak: 0, memuat: false };
const indikatorTarik = document.createElement('div');
indikatorTarik.className = 'tarik';
indikatorTarik.innerHTML = '<div class="spinner kecil"></div>';
document.body.appendChild(indikatorTarik);

function aturIndikatorTarik() {
  const y = tarik.memuat ? JARAK_TARIK : Math.min(tarik.jarak, JARAK_TARIK * 1.4);
  indikatorTarik.style.transform = `translate(-50%, ${y - 50}px) rotate(${y * 4}deg)`;
  indikatorTarik.style.opacity = tarik.memuat ? 1 : Math.min(tarik.jarak / JARAK_TARIK, 1);
  indikatorTarik.classList.toggle('siap', tarik.memuat || tarik.jarak >= JARAK_TARIK);
  indikatorTarik.classList.toggle('memuat', tarik.memuat);
}

document.addEventListener('touchstart', e => {
  const bisa = !tarik.memuat && window.scrollY <= 0 && S.data && !S.data.perluSetup && !S.offline
    && $('#sheet').hidden && e.touches.length === 1;
  tarik.awal = bisa ? e.touches[0].clientY : null;
  tarik.jarak = 0;
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (tarik.awal == null) return;
  if (window.scrollY > 0) { tarik.awal = null; tarik.jarak = 0; return aturIndikatorTarik(); }
  tarik.jarak = Math.max(0, (e.touches[0].clientY - tarik.awal) * 0.5);
  aturIndikatorTarik();
}, { passive: true });

document.addEventListener('touchend', async () => {
  if (tarik.awal == null) return;
  const cukup = tarik.jarak >= JARAK_TARIK;
  tarik.awal = null;
  tarik.jarak = 0;
  if (!cukup) return aturIndikatorTarik();
  tarik.memuat = true;
  aturIndikatorTarik();
  try { await muat(); } finally {
    tarik.memuat = false;
    aturIndikatorTarik();
  }
});


// =====================================================================
// Detail transaksi, transaksi mirip, pilih banyak, label, kalender, tur
// =====================================================================

/** Cari transaksi dari semua data yang sedang dimuat (periode, filter lintas bulan, pencarian, label). */
function cariTrxId(id) {
  return S.data.transaksi.concat((S.cariData && S.cariData.transaksi) || [], S.hasilGlobal || [], semuaTrxCari || [])
    .find(t => t.id === id);
}

// ---------- 1. Peringatan transaksi mirip (dobel) ----------

/**
 * Transaksi lain di TANGGAL YANG SAMA dengan tipe, nominal, kategori (atau dompet asal-tujuan) sama: kemungkinan
 * tercatat dua kali. Transaksi serupa di hari-hari sebelumnya wajar (jajan rutin), jadi tidak diperingatkan.
 */
function trxMirip(f) {
  const tgl = f.tanggal || hariIni();
  return S.data.transaksi.find(t => t.id !== f.id && t.tanggal === tgl && t.tipe === f.tipe && t.jumlah === f.jumlah
    && (f.tipe === TIPE.TRANSFER ? t.dompet === f.dompet && t.dompetTujuan === f.dompetTujuan : t.kategori === f.kategori)) || null;
}

function htmlMirip(m) {
  const info = infoTrx(m);
  const siapa = m.oleh && m.oleh !== S.data.user ? namaPendek(m.oleh) : T('Anda');
  return `<div class="peringatan-mirip" role="alert">
    <span class="ikon-bulat">${ilus(info.ikon)}</span>
    <span class="isi"><b>${T('Sudah ada catatan {nama} yang sama di tanggal ini', { nama: esc(siapa) })}</b>
      <small>${esc(info.judul)} ${rp(m.jumlah)}${m.catatan ? ' · ' + esc(m.catatan) : ''}</small>
      <small>${T('Kalau memang transaksi yang berbeda, ketuk <b>Tetap simpan</b>.')}</small></span>
  </div>`;
}

// ---------- 2. Halaman detail transaksi ----------

let trxDetail = null;

/** #lebaran di catatan ditebalkan. */
function catatanBerlabel(teks) {
  return esc(teks).replace(/#([\p{L}\p{N}_-]{2,30})/gu, '<b class="label-trx">#$1</b>');
}

function bukaDetailTrx(t) {
  if (!t) return;
  trxDetail = t;
  F = null;
  const info = infoTrx(t);
  const baris = (label, nilai) => nilai ? `<div class="baris-detail"><span>${label}</span><b>${nilai}</b></div>` : '';
  const riwayat = (S.data.log || []).filter(x => x.idTrx === t.id);
  const foto = t.lampiran ? fotoLampiranHp(t.lampiran, t.id) : '';
  bukaSheet(T('Detail transaksi'), `
    <div class="detail-trx">
      <div class="detail-kepala">
        <span class="ikon-bulat besar">${ilus(info.ikon)}</span>
        <b class="detail-judul">${esc(info.judul)}</b>
        <div class="detail-nominal ${info.kelas}">${info.tanda}${rp(t.jumlah)}</div>
        ${t.catatan ? `<p class="detail-catatan">${catatanBerlabel(t.catatan)}</p>` : ''}
      </div>
      ${t.lampiran ? `<button type="button" class="detail-foto" data-aksi="lihat-foto-trx" data-id="${esc(t.id)}" aria-label="${T('Lihat foto struk')}">
        ${foto ? `<img src="${foto}" alt="">` : `<span class="muat-foto-kecil" id="detail-foto-muat">${T('Memuat foto…')}</span>`}
      </button>` : ''}
      <div class="kartu-detail">
        ${baris(T('Tanggal'), esc(keTanggal(t.tanggal).toLocaleDateString(LOKAL, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })))}
        ${t.tipe === TIPE.TRANSFER
          ? baris(T('Dari → ke'), esc(namaT(t.dompet) + ' → ' + namaT(t.dompetTujuan)))
          : baris(T('Kategori'), esc(namaT(t.kategori))) + baris(T('Dompet'), esc(namaT(t.dompet)))}
        ${baris(T('Dicatat oleh'), esc(t.oleh ? (t.oleh === S.data.user ? T('Anda') : namaPendek(t.oleh)) : ''))}
        ${baris(T('Dicatat pada'), esc(t.dibuat ? waktuRelatif(t.dibuat) : ''))}
      </div>
      <div id="detail-barang">${hargaBukuIni() ? htmlBarangTrx(t) : ''}</div>
      ${riwayat.length ? `<h4 class="judul-kecil">${T('Riwayat perubahan')}</h4>
        <div class="daftar-aktivitas">${riwayat.map(x => `
          <div class="baris-aktivitas ${x.aksi}">
            <span class="ikon-aksi">${ikonAksi[x.aksi] || '•'}</span>
            <span class="isi">${htmlAvatar(x.oleh, 'mini')} <b>${esc(x.oleh === S.data.user ? T('Anda') : namaPendek(x.oleh))}</b> ${kataAksi[x.aksi] || esc(x.aksi)}
              <small>${esc(x.ringkasan)}</small></span>
            <small class="waktu">${esc(waktuRelatif(x.waktu))}</small>
          </div>`).join('')}</div>` : ''}
      ${bukuUsaha() && jenisTrxUsaha(t) === 'jual' ? `<button type="button" class="btn btn-kedua penuh-u" data-aksi="u-nota-trx">${T('Kirim nota')}</button>` : ''}
      <div class="aksi-detail">
        <button type="button" class="btn btn-hapus" data-aksi="hapus-trx-detail">${T('Hapus')}</button>
        <button type="button" class="btn btn-kedua" data-aksi="duplikat-trx">${T('Duplikat')}</button>
        <button type="button" class="btn btn-utama" data-aksi="ubah-trx-detail">${T('Ubah')}</button>
      </div>
    </div>`);
  if (t.tipe === TIPE.KELUAR && !DEMO.aktif() && !S.offline && navigator.onLine) {
    muatRiwayatHarga().then(() => { const el = $('#detail-barang'); if (el && trxDetail === t) el.innerHTML = htmlBarangTrx(t); });
  }
  if (t.lampiran && !foto) {
    muatFotoLampiran(t.lampiran).then(url => {
      const el = $('#detail-foto-muat');
      if (el && trxDetail === t) el.outerHTML = `<img src="${url}" alt="">`;
    }, () => {
      const el = $('#detail-foto-muat');
      if (el) el.textContent = T('📎 Ketuk untuk membuka foto di Google Drive');
    });
  }
}

// ---------- 5. Pilih banyak di Riwayat ----------

let abaikanKlikSampai = 0;
document.addEventListener('click', e => {
  if (Date.now() < abaikanKlikSampai) { e.stopPropagation(); e.preventDefault(); }
}, true);

// ---------- Tahan tombol ＋: menu lainnya ----------
// Ketuk biasa = catat transaksi. Ditahan (atau langsung diseret ke atas) = laci berisi menu yang tidak ada di bar bawah:
// seret jari ke menu lalu lepas untuk membukanya. Dilepas tanpa menyeret → laci tetap terbuka dan menunya bisa diketuk.

const LAMA_TAHAN_TAMBAH = 300;
let tahanTambah = null; // { id, x0, y0, timer, geser } selama jari menekan ＋
let laciMenu = null;    // { el, tombol: [tombol menu asli], pilih: indeks yang disorot, -1 = tidak ada }

/** Sudah pernah menahan ＋ di HP ini: balon petunjuk & riak air di tombolnya tidak perlu lagi. */
const tahuTahan = () => !!bacaHp('dk_tahu_tahan');
const menuLaci = () => [...document.querySelectorAll('#nav-isi .nav-lain > button:not(.hanya-lebar)')];
/** Layar lebar memakai sidebar yang sudah menampilkan semua menu, jadi laci tidak diperlukan. */
const navSidebar = () => getComputedStyle($('#nav-isi')).display === 'contents';

/**
 * Posisi n menu berbentuk kipas di atas ＋ (titik 0,0), lengkung terdekat diisi dulu → [{ x, y }].
 * lebar = ruang di kiri & kanan ＋; lengkung yang lebih lebar dari layar dipersempit sudutnya.
 */
function kipasMenu(n, lebar) {
  const JARAK = 74; // jarak antarmenu dan antarlengkung
  const hasil = [];
  for (let r = 96; hasil.length < n; r += JARAK) {
    const awal = Math.max(.2, Math.acos(Math.min(1, (lebar - 42) / r))); // radian dari garis mendatar
    const rentang = Math.PI - awal * 2, langkahMin = 2 * Math.asin(JARAK / 2 / r);
    const isi = Math.min(n - hasil.length, Math.floor(rentang / langkahMin) + 1);
    const langkah = isi > 1 ? Math.min(rentang / (isi - 1), langkahMin * 1.7) : 0;
    for (let i = 0; i < isi; i++) {
      const s = Math.PI / 2 + langkah * ((isi - 1) / 2 - i);
      hasil.push({ x: Math.cos(s) * r, y: -Math.sin(s) * r });
    }
  }
  return hasil;
}

// Menunya tampil di tengah layar supaya kelihatan, tetapi jari tetap di bawah: kipas kecil tak terlihat di sekitar ＋
// (KENDALI × kipas aslinya) memilih menu yang sama, dan tali menyala menghubungkan ＋ → jari → menu yang disorot.
// Di antara kipas kecil dan ikonnya, geser kiri/kanan berpindah menu satu per satu: tiap menu punya lajurnya sendiri (lajurLaci).
const KENDALI = .6;

/** Tali dari ＋ (0,0) lewat titik p (jari) ke tengah ikon menu e. */
function taliLaci(p, e) {
  const n = Math.hypot(e.x, e.y) || 1, ux = e.x / n, uy = e.y / n, a = Math.hypot(p.x, p.y) * .35, b = Math.hypot(e.x - p.x, e.y - p.y), f = v => v.toFixed(1);
  return `M0 0C${f(p.x * .3)} ${f(p.y * .3)} ${f(p.x - ux * a)} ${f(p.y - uy * a)} ${f(p.x)} ${f(p.y)}C${f(p.x + ux * b * .35)} ${f(p.y + uy * b * .35)} ${f(e.x)} ${f(e.y + b * .3)} ${f(e.x)} ${f(e.y)}`;
}

/** Lajur tegak tiap menu di ruang antara ＋ dan ikonnya: urut dari kiri ke kanan seperti ikonnya, berjarak sama. */
function lajurLaci(titik) {
  const urut = titik.map((t, i) => i).sort((a, b) => titik[a].x - titik[b].x), tepi = Math.max(...titik.map(t => Math.abs(t.x)));
  return titik.map((t, i) => (titik.length > 1 ? tepi * (2 * urut.indexOf(i) / (titik.length - 1) - 1) : 0));
}

function bukaLaciMenu() {
  const tombol = menuLaci();
  if (laciMenu || !tombol.length) return false;
  const f = document.querySelector('#nav .fab').getBoundingClientRect();
  const cx = f.left + f.width / 2, cy = f.top + f.height / 2;
  const dasar = kipasMenu(tombol.length, Math.min(cx, innerWidth - cx)), ys = dasar.map(t => -t.y), tinggi = Math.max(...ys);
  // Diangkat ke 64% jarak ＋ ke tengah layar: kelihatan semua, tetapi tidak jauh dari jempol. Di HP pendek tetap disisakan
  // ruang geser di bawah ikonnya (lihat diLajur di menuDekat), dan judul di atasnya harus muat.
  const rendah = Math.min(...ys), angkat = Math.max(0, Math.min(Math.max((cy - innerHeight * .5) * .64 - (tinggi + rendah) / 2, tinggi * KENDALI + 80 - rendah), cy - tinggi - 100));
  const kendali = dasar.map(t => ({ x: t.x * KENDALI, y: t.y * KENDALI })), titik = dasar.map(t => ({ x: t.x, y: t.y - angkat }));
  const lajur = lajurLaci(titik), tengah = (Math.min(...kendali.map(t => t.y)) + Math.max(...titik.map(t => t.y))) / 2;
  document.querySelectorAll('.petunjuk').forEach(x => x.remove());
  const el = document.createElement('div');
  el.id = 'laci-menu';
  el.className = 'laci-menu';
  el.innerHTML = `<div class="laci-pusat" role="menu" aria-label="${T('Menu lainnya')}" style="left:${cx}px;top:${cy}px;--atas:${Math.round(Math.max(...titik.map(t => -t.y)) + 44)}px">
      <svg class="laci-tali" aria-hidden="true">${titik.map((t, i) => `<path d="${taliLaci(angkat > 60 ? { x: lajur[i], y: tengah } : kendali[i], t)}"/>`).join('')}<g></g></svg>
      <p class="laci-judul" aria-live="polite"></p>
      ${tombol.map((b, i) => `<button type="button" role="menuitem" class="laci-item ${b.classList.contains('aktif') ? 'kini' : ''}" data-i="${i}" style="--x:${titik[i].x.toFixed(1)}px;--y:${titik[i].y.toFixed(1)}px">
        <span>${b.querySelector('svg').outerHTML}</span><small>${esc(b.textContent.trim())}</small></button>`).join('')}
    </div>`;
  el.addEventListener('click', e => {
    const x = e.target.closest('.laci-item');
    if (x) pilihLaci(Number(x.dataset.i));
    else tutupLaciMenu();
  });
  // Laci yang dibiarkan terbuka: menu yang ditunjuk tetikus atau disentuh ikut menyalakan talinya.
  el.addEventListener('pointerover', e => {
    const x = e.target.closest('.laci-item');
    if (laciMenu && !tahanTambah) sorotLaci(x ? Number(x.dataset.i) : -1);
  });
  document.body.appendChild(el);
  document.body.classList.add('laci-buka');
  laciMenu = { el, tombol, titik, kendali, lajur, cx, cy, pilih: -1 };
  sorotLaci(-1);
  getarHalus(18);
  return true;
}
/** Menu yang dituju jari: ikonnya sendiri di tengah layar, arah gesernya di sekitar ＋, atau lajurnya di antara keduanya. -1 kalau masih/kembali di ＋ atau jauh. */
function menuDekat(x, y) {
  const l = laciMenu, px = x - l.cx, py = y - l.cy;
  const dekat = (daftar, batas) => {
    const jarak = daftar.map(t => Math.hypot(t.x - px, t.y - py)), i = jarak.indexOf(Math.min(...jarak));
    return jarak[i] < batas ? i : -1;
  };
  if (Math.hypot(px, py) < 34) return -1;
  const ys = l.titik.map(t => t.y), tepi = Math.max(...l.titik.map(t => Math.abs(t.x))) + 40;
  const diLajur = py < Math.min(...l.kendali.map(t => t.y)) - 16 && py >= Math.max(...ys) + 40;
  const i = dekat(l.titik, 40), k = i >= 0 || diLajur ? i : dekat(l.kendali, 54);
  if (k >= 0) return k;
  if (py >= -34 || py <= Math.min(...ys) || Math.abs(px) >= tepi) return -1;
  if (!diLajur && py < Math.max(...ys) + 40) return l.pilih; // di sela-sela ikon: sorotan terakhir dipertahankan supaya tidak berkedip
  const jarak = l.lajur.map((v, n) => Math.abs(px - v) - (n === l.pilih ? 8 : 0)); // 8: tidak bolak-balik di perbatasan
  return jarak.indexOf(Math.min(...jarak));
}
function tutupLaciMenu() {
  if (!laciMenu) return false;
  laciMenu.el.remove();
  laciMenu = null;
  document.body.classList.remove('laci-buka');
  return true;
}
/** Menu yang dituju disorot, namanya ditulis besar di atas kipas, dan talinya menyala. jari = { x, y } di layar kalau sedang diseret. */
function sorotLaci(i, jari) {
  const l = laciMenu, tali = l.el.querySelector('.laci-tali g');
  if (i < 0) tali.innerHTML = '';
  else {
    const e = l.titik[i], j = jari && { x: jari.x - l.cx, y: jari.y - l.cy };
    const d = taliLaci(j && j.y > e.y + 40 ? j : l.kendali[i], e);
    // Talinya dibuat sekali lalu hanya dibelokkan: kalau digambar ulang tiap pindah menu, geseran cepat membuatnya tampak terputus.
    if (!tali.firstChild) tali.innerHTML = '<path class="pendar" pathLength="100"/><path class="inti" pathLength="100"/><path class="alir" pathLength="100"/>';
    tali.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
  }
  if (l.pilih !== i && i >= 0) getarHalus(8);
  l.pilih = i;
  l.el.querySelectorAll('.laci-item').forEach((x, n) => x.classList.toggle('sorot', n === i));
  const judul = l.el.querySelector('.laci-judul');
  judul.textContent = i >= 0 ? l.tombol[i].textContent.trim() : tahanTambah ? T('Geser sedikit ke arah menu, lalu lepas') : l.dariTombol ? T('Lebih cepat: tahan tombol ＋') : T('Pilih menu');
  judul.classList.toggle('ada', i >= 0);
}
/** Tombol "Semua menu" di judul lembar catat, untuk yang belum tahu ＋ bisa ditahan. Hilang saat lembar lain dibuka (bukaSheet). */
function pasangTombolSemua() {
  if ($('#sheet').hidden || navSidebar() || $('#semua-menu') || !menuLaci().length) return;
  $('#sheet-judul').insertAdjacentHTML('afterend', `<button type="button" id="semua-menu" data-aksi="semua-menu">
    <svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>${T('Semua menu')}</button>`);
}
function pilihLaci(i) {
  const b = laciMenu && laciMenu.tombol[i];
  tutupLaciMenu();
  if (!b) return;
  abaikanKlikSampai = 0;
  b.click(); // sama persis dengan mengetuk menunya di bar bawah
}

{
  const tambah = document.querySelector('#nav .fab');
  tambah.classList.toggle('belum-tahu', !tahuTahan());
  const mulai = () => {
    clearTimeout(tahanTambah.timer);
    if (!bukaLaciMenu()) return;
    if (!tahuTahan()) { tulisHp('dk_tahu_tahan', '1'); tambah.classList.remove('belum-tahu'); }
    abaikanKlikSampai = Infinity; // ketukan dari tekan lama ini tidak membuka form catat
  };
  tambah.addEventListener('pointerdown', e => {
    if (e.button > 0 || tahanTambah || navSidebar()) return;
    if (tutupLaciMenu()) { abaikanKlikSampai = Date.now() + 600; return; } // ＋ (sekarang ✕) diketuk saat laci terbuka
    tahanTambah = { id: e.pointerId, x0: e.clientX, y0: e.clientY, geser: false };
    // Dua tahap: di HP yang sedang sibuk, jari yang sudah diangkat diproses dulu, jadi ketukan singkat tidak dikira menahan.
    const t = tahanTambah;
    t.timer = setTimeout(() => { t.timer = setTimeout(mulai, 40); }, LAMA_TAHAN_TAMBAH - 40);
    try { tambah.setPointerCapture(e.pointerId); } catch (x) { /* pointer sudah dilepas */ }
  });
  tambah.addEventListener('pointermove', e => {
    const t = tahanTambah;
    if (!t || e.pointerId !== t.id) return;
    if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) > 14) t.geser = true;
    if (!laciMenu) { if (t.y0 - e.clientY > 24) mulai(); return; }
    sorotLaci(menuDekat(e.clientX, e.clientY), { x: e.clientX, y: e.clientY });
  });
  const selesai = e => {
    const t = tahanTambah;
    if (!t || e.pointerId !== t.id) return;
    tahanTambah = null;
    clearTimeout(t.timer);
    if (!laciMenu) return; // ketuk biasa: klik diteruskan seperti semula
    if (e.type === 'pointercancel') tutupLaciMenu();
    else if (laciMenu.pilih >= 0) pilihLaci(laciMenu.pilih);
    else if (t.geser) tutupLaciMenu(); // dilepas di luar menu = batal
    else sorotLaci(-1);
    abaikanKlikSampai = Date.now() + 350;
  };
  tambah.addEventListener('pointerup', selesai);
  tambah.addEventListener('pointercancel', selesai);
  tambah.addEventListener('contextmenu', e => { if (!navSidebar()) e.preventDefault(); });
  document.addEventListener('pointerdown', e => { if (laciMenu && !laciMenu.el.contains(e.target) && !tambah.contains(e.target)) tutupLaciMenu(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') tutupLaciMenu(); });
}

function mulaiPilih(id) {
  if (S.tab !== 'riwayat' || S.pilih) return;
  S.pilih = new Set([id]);
  getar();
  render();
}

function trxDipilih() {
  return Array.from(S.pilih || []).map(cariTrxId).filter(Boolean);
}

function barPilih() {
  if (!S.pilih) return '';
  const daftar = trxDipilih();
  const keluar = total(daftar, TIPE.KELUAR), masuk = total(daftar, TIPE.MASUK);
  return `<div class="bar-pilih" role="toolbar" aria-label="${T('Transaksi terpilih')}">
    <div class="atas-pilih">
      <button type="button" class="tombol-ikon" data-aksi="batal-pilih" aria-label="${T('Batal memilih')}">✕</button>
      <span class="isi"><b>${T('{n} dipilih', { n: daftar.length })}</b><small>${[keluar ? '−' + rp(keluar) : '', masuk ? '+' + rp(masuk) : ''].filter(Boolean).join(' · ')}</small></span>
      <button type="button" class="tombol-teks" data-aksi="pilih-semua">${T('Pilih semua')}</button>
    </div>
    <div class="tombol-pilih">
      <button type="button" data-aksi="pilih-kategori-banyak" ${daftar.length ? '' : 'disabled'}>🏷️ ${T('Kategori')}</button>
      <button type="button" data-aksi="pilih-dompet-banyak" ${daftar.length ? '' : 'disabled'}>👛 ${T('Dompet')}</button>
      <button type="button" class="hapus" data-aksi="hapus-banyak" ${daftar.length ? '' : 'disabled'}>🗑 ${T('Hapus')}</button>
    </div>
  </div>`;
}

let trxTerhapusBanyak = null;

// ---------- 6. Label / acara (#lebaran di catatan) ----------

const POLA_LABEL = /#([\p{L}\p{N}_-]{2,30})/gu;
function labelDari(teks) {
  return Array.from(new Set([...String(teks || '').matchAll(POLA_LABEL)].map(m => m[1].toLowerCase())));
}

/** Label yang pernah dipakai, terbaru dulu (untuk chip di form). */
function labelTerakhir() {
  const urut = [];
  (semuaTrxCari || S.data.transaksi).forEach(t => labelDari(t.catatan).forEach(l => { if (!urut.includes(l)) urut.push(l); }));
  return urut;
}

function chipLabelForm() {
  const ada = labelDari(F.catatan);
  const daftar = labelTerakhir().filter(l => !ada.includes(l)).slice(0, 6);
  return `<div class="chips chip-label">${daftar.map(l =>
    `<button type="button" class="chip" data-aksi="tambah-label" data-label="${esc(l)}">#${esc(l)}</button>`).join('')}
    <button type="button" class="chip chip-label-baru" data-aksi="tambah-label" data-label="">＃ ${T('Label')}</button></div>`;
}

/** Label dari transaksi 3 hari ke belakang s.d. hari ini, terbaru dulu. */
function labelBaruBaruIni() {
  const kini = hariIni(), batas = geserHari(kini, -3);
  const urut = [];
  S.data.transaksi.concat(semuaTrxCari || []).filter(t => t.tanggal >= batas && t.tanggal <= kini)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .forEach(t => labelDari(t.catatan).forEach(l => { if (!urut.includes(l)) urut.push(l); }));
  return urut;
}

/** Potongan "#..." tepat sebelum kursor, atau null kalau kursor tidak sedang di label. */
function tagarDiKursor(input) {
  const m = input.value.slice(0, input.selectionStart).match(/#([\p{L}\p{N}_-]*)$/u);
  return m && m[1].toLowerCase();
}

let muatTagar = null;
/** Mengetik # di catatan / ketik cepat: label 3 hari terakhir muncul di bawah isian, tersaring sesuai ketikan. */
function saranTagar(input) {
  const kotak = document.querySelector(`.saran-tagar[data-untuk="${input.id}"]`);
  if (!kotak) return;
  const ketik = tagarDiKursor(input);
  // Saran catatan bawaan browser disembunyikan dulu supaya tidak menutupi saran label.
  if (input.id === 'f-catatan') { if (ketik === null) input.setAttribute('list', 'f-saran'); else input.removeAttribute('list'); }
  if (ketik === null) { kotak.hidden = true; return; }
  const lain = labelDari(input.value).filter(l => l !== ketik);
  const daftar = labelBaruBaruIni().filter(l => l.startsWith(ketik) && l !== ketik && !lain.includes(l)).slice(0, 8);
  kotak.hidden = !daftar.length;
  kotak.innerHTML = daftar.map(l => `<button type="button" class="chip" data-aksi="pilih-tagar" data-label="${esc(l)}">#${esc(l)}</button>`).join('');
  // Periode yang sedang dimuat belum tentu mencakup 3 hari terakhir (awal periode / sedang melihat bulan lain).
  const r = SERVER.rentangPeriode(S.data.bulan, S.data.mulaiPeriode || 1);
  if (!semuaTrxCari && !muatTagar && (r.awal > geserHari(hariIni(), -3) || r.akhir < hariIni())) {
    muatTagar = api('cariTransaksi', '', '').then(d => {
      semuaTrxCari = d;
      const i = document.getElementById(input.id);
      if (i && i === document.activeElement) saranTagar(i);
    }).catch(() => { /* offline: periode ini saja */ }).finally(() => { muatTagar = null; });
  }
}
// Mengetuk saran tidak memindahkan fokus, jadi papan ketik tetap terbuka.
document.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('.saran-tagar')) e.preventDefault(); });

/** Ringkasan semua label dari semua transaksi: [{ label, keluar, masuk, n, awal, akhir, trx }] terbaru dulu. */
function ringkasLabel(semua) {
  const grup = {};
  semua.forEach(t => labelDari(t.catatan).forEach(l => {
    const g = grup[l] || (grup[l] = { label: l, keluar: 0, masuk: 0, n: 0, awal: t.tanggal, akhir: t.tanggal, trx: [] });
    if (t.tipe === TIPE.KELUAR) g.keluar += t.jumlah;
    if (t.tipe === TIPE.MASUK) g.masuk += t.jumlah;
    g.n++;
    g.trx.push(t);
    if (t.tanggal < g.awal) g.awal = t.tanggal;
    if (t.tanggal > g.akhir) g.akhir = t.tanggal;
  }));
  return Object.values(grup).sort((a, b) => b.akhir.localeCompare(a.akhir));
}

function meterLabel(g) {
  const batas = (S.data.anggaranLabel || {})[g.label];
  if (!batas) return '';
  const s = statusAnggaran(g.keluar, batas);
  return `<div class="meter-label ${s.kelas}"><div class="bar"><i style="width:${Math.min(100, g.keluar / batas * 100)}%"></i></div>
    <small>${s.teks} · ${T('anggaran {jumlah}', { jumlah: rp(batas) })}</small></div>`;
}

const rentangLabel = g => {
  const sama = (n) => g.awal.slice(0, n) === g.akhir.slice(0, n), awal = opsi => keTanggal(g.awal).toLocaleDateString(LOKAL, opsi);
  if (g.awal === g.akhir) return tanggalPendek(g.awal);
  return (sama(7) ? awal({ day: 'numeric' }) : sama(4) ? awal({ day: 'numeric', month: 'short' }) : tanggalPendek(g.awal)) + ' – ' + tanggalPendek(g.akhir);
};

const IKON_ACARA = [[/libur|holiday|wisata|pantai|piknik|vacation|trip/, '🏖️'], [/mudik|umrah|umroh|haji|travel|jalan/, '✈️'], [/nikah|lamar|wedding|kondangan|engage/, '💍'],
  [/lahir|bayi|baby|a[kq]i[kq]ah/, '👶'], [/sekolah|kuliah|wisuda|school|graduat/, '🎓'], [/renov|rumah|pindah|bangun|house|home/, '🏠'], [/ultah|ulang|birthday|lebaran|natal|christmas|eid|hadiah|kado|gift|imlek/, '🎁']];
/** Ikon acara dari namanya; yang tidak dikenali tetap memakai ikon label. */
const ikonAcara = label => (IKON_ACARA.find(x => x[0].test(label)) || [0, '🏷️'])[1];
/** Pengeluaran per kategori satu acara, terbesar dulu: [[nama, jumlah]]. */
function kategoriAcara(g) {
  const per = {};
  g.trx.filter(t => t.tipe === TIPE.KELUAR).forEach(t => { per[t.kategori] = (per[t.kategori] || 0) + t.jumlah; });
  return Object.entries(per).sort((a, b) => b[1] - a[1]);
}
const hariAcara = g => Math.round((keTanggal(g.akhir) - keTanggal(g.awal)) / 864e5) + 1;
const catatanAcara = t => String(t.catatan || '').replace(POLA_LABEL, '').replace(/\s+/g, ' ').trim() || namaT(t.kategori);
const kepalaAcara = g => { const hari = hariAcara(g); return `<span class="acara-kepala"><span class="ikon-bulat">${ilus(ikonAcara(g.label))}</span>
        <span class="isi"><b>#${esc(g.label)}</b><small><span>${esc(rentangLabel(g).replace(new RegExp(' ' + hariIni().slice(0, 4) + '$'), ''))}</span> · <span>${T('{n} transaksi', { n: g.n })}</span></small></span>
        <span class="nilai"><b class="hitung">${rp(g.keluar)}</b>${hari > 1 && g.keluar ? `<small>${T('{jumlah} per hari', { jumlah: rpPendek(Math.round(g.keluar / hari)) })}</small>` : ''}</span></span>`; };

/**
 * Lebih dari satu acara: tiap acara satu baris dengan batang berskala sama, jadi panjangnya langsung bisa dibandingkan.
 * Batangnya terbagi per kategori; warna satu kategori sama di semua acara. Lebih dari tiga acara di Laporan: barisnya
 * dipadatkan dan keterangan warnanya cukup satu kali di atas daftar.
 */
function barisAcara(daftar, lengkap) {
  const padat = lengkap && daftar.length > 3;
  const jumlah = {};
  daftar.forEach(g => kategoriAcara(g).forEach(([n, v]) => { jumlah[n] = (jumlah[n] || 0) + v; }));
  const nama = Object.keys(jumlah).sort((a, b) => jumlah[b] - jumlah[a]);
  const palet = [...WARNA_DONAT.slice(0, 5), ...(padat ? [] : ['#38B6E8', '#A16207'])], warna = n => palet[nama.indexOf(n)] || WARNA_DONAT[5];
  const maks = Math.max(1, ...daftar.map(g => g.keluar));
  const baris = daftar.map((g, i) => {
    const kat = kategoriAcara(g), lain = kat.slice(3).reduce((a, x) => a + x[1], 0);
    const ket = (w, n, v) => `<span><i style="background:${w}"></i><em>${esc(n)}</em> ${Math.round(v / g.keluar * 100)}%</span>`;
    const besar = lengkap && !padat ? g.trx.filter(t => t.tipe === TIPE.KELUAR).sort((a, b) => b.jumlah - a.jumlah).slice(0, 3) : [];
    return `<button type="button" class="baris-acara" style="--i:${Math.min(i, 9)}" data-aksi="buka-satu-label" data-label="${esc(g.label)}">${kepalaAcara(g)}
      ${kat.length ? `<span class="acara-pita" aria-hidden="true"><span style="width:${Math.max(4, g.keluar / maks * 100).toFixed(1)}%">${kat.map(([n, v]) => `<i style="flex:${v};background:${warna(n)}"></i>`).join('')}</span></span>
      ${padat ? '' : `<span class="acara-legenda">${kat.slice(0, 3).map(([n, v]) => ket(warna(n), namaT(n), v)).join('')}${lain ? ket('var(--muted)', T('Lainnya||sisa'), lain) : ''}</span>`}` : ''}
      ${meterLabel(g)}
      ${besar.length > 1 ? `<span class="acara-trx lap-rinci">${besar.map(t => `<span><em>${esc(catatanAcara(t))}</em><b>${rp(t.jumlah)}</b></span>`).join('')}</span>` : ''}
    </button>`;
  }).join('');
  if (!lengkap) return baris;
  const legenda = padat ? `<div class="acara-legenda">${nama.slice(0, 5).map(n => `<span><i style="background:${warna(n)}"></i><em>${esc(namaT(n))}</em></span>`).join('')}${nama.length > 5 ? `<span><i style="background:${WARNA_DONAT[5]}"></i><em>${T('Lainnya||sisa')}</em></span>` : ''}</div>` : '';
  return `${legenda}<div class="lap-daftar ${padat ? 'padat' : ''}" data-rinci>${baris}</div>`;
}

/** Satu acara: judul & jumlahnya, lalu kategorinya seperti di tab Kategori. Tiap acara berbagi tinggi layar sama rata; isinya bertambah sesuai tinggi yang didapat (@container di styles.css). */
function kartuAcara(g) {
  const keluar = g.trx.filter(t => t.tipe === TIPE.KELUAR);
  const urut = kategoriAcara(g).map(([n, v], i) => ({ ikon: ikonKategori(n, TIPE.KELUAR), nama: namaT(n), nilai: v, warna: WARNA_DONAT[Math.min(i, 5)] }));
  const atas = urut.length > 5 ? [...urut.slice(0, 4), { ikon: '📦', nama: T('Lainnya'), nilai: urut.slice(4).reduce((a, x) => a + x.nilai, 0) }] : urut;
  const besar = keluar.slice().sort((a, b) => b.jumlah - a.jumlah).slice(0, 3);
  return `<button type="button" class="acara ${atas.length < 4 ? 'sedikit' : ''}" data-aksi="buka-satu-label" data-label="${esc(g.label)}">
      ${kepalaAcara(g)}
      ${meterLabel(g)}
      ${atas.length ? `<span class="acara-kategori">${barBerperingkat(atas, g.keluar)}</span>` : ''}
      ${besar.length ? `<span class="acara-trx"><small>${T('Pengeluaran terbesar')}</small>${besar.map(t => `<span><em>${esc(catatanAcara(t))}</em><b>${rp(t.jumlah)}</b></span>`).join('')}</span>` : ''}
    </button>`;
}

let muatAcaraKini = null, acaraOffline = false;
/** Isi tab Acara di Laporan: semua label dari semua waktu. Transaksi lama baru diambil saat tabnya didatangi. */
function isiAcara() {
  if (!semuaTrxCari && !acaraOffline) return `<section class="kartu acara-muat"><h3>${T('Label & acara')}</h3>${KERANGKA_DAFTAR}</section>`;
  const daftar = ringkasLabel(semuaTrxCari || S.data.transaksi);
  const kaki = `<p class="info-kecil">${!semuaTrxCari ? T('Offline: hanya dari periode ini.') : T('Tulis <b>#label</b> di catatan transaksi, mis. <b>#lebaran</b>, untuk menambah acara.')}</p>`;
  if (!daftar.length) return `<section class="kartu acara-isi"><h3>${T('Label & acara')}</h3>${kosong('🏷️', T('Belum ada label. Coba tulis "Tiket kereta #mudik" di catatan transaksi.'))}${kaki}</section>`;
  if (daftar.length === 1) return `<section class="kartu acara-isi"><h3>${T('Label & acara')}</h3><div class="lap-daftar acara-daftar">${kartuAcara(daftar[0])}</div>${kaki}</section>`;
  const mahal = daftar.reduce((a, g) => (g.keluar > a.keluar ? g : a));
  return `<section class="kartu banyak-acara"><h3>${T('Label & acara')}</h3>
      <div class="tiga-angka dua"><span><small>${T('Total {n} acara', { n: daftar.length })}</small><b class="hitung">${rp(daftar.reduce((a, g) => a + g.keluar, 0))}</b></span><span><small>${T('Paling mahal')}</small><b>#${esc(mahal.label)}</b></span></div>
      ${barisAcara(daftar, true)}
      <button type="button" class="tombol-teks lap-semua" data-aksi="acara-semua" hidden>${T('Lihat semua')} (${daftar.length})</button>${semuaTrxCari && daftar.length > 3 ? '' : kaki}</section>`;
}
async function muatAcara() {
  const data = S.data;
  if (muatAcaraKini === data) return;
  muatAcaraKini = data;
  let semua = null;
  try { semua = await api('cariTransaksi', '', ''); } catch (e) { /* offline: periode ini saja */ }
  if (muatAcaraKini === data) muatAcaraKini = null;
  if (S.data !== data) return; // bukunya sudah diganti atau datanya baru; tab ini meminta lagi
  if (semua) semuaTrxCari = semua;
  acaraOffline = !semua;
  const wadah = document.querySelector('.acara-muat');
  if (wadah) { const panel = wadah.closest('.lap-panel'); wadah.outerHTML = isiAcara(); if (panel) panel.classList.toggle('panel-acara', !panel.querySelector('.banyak-acara')); muatkanLaporan(); tandaiLaporan(); if (panel && panel.classList.contains('buka')) panel.querySelectorAll('.hitung').forEach(angkaNaik); }
  acaraOffline = false;
}
/** Semua acara dalam satu daftar, kalau tidak muat di layarnya. */
function bukaSemuaAcara() {
  bukaSheet(T('Label & acara'), `<div class="daftar-acara">${barisAcara(ringkasLabel(semuaTrxCari || S.data.transaksi))}</div>`);
}

/**
 * Anggaran hanya ditawarkan selama acaranya masih berjalan (transaksi terakhirnya paling lama 7 hari lalu). Acara yang sudah lewat
 * tidak perlu dianggarkan lagi; kalau dulu dianggarkan, hasilnya tetap tampil lewat meterLabel. Mode coba berisi transaksi
 * sampai Desember: acara yang belum tiba di sana sudah lengkap, jadi dianggap selesai.
 */
const acaraBerjalan = g => g.akhir >= geserHari(hariIni(), -7) && (!DEMO.aktif() || g.awal <= hariIni());

function bukaSatuLabel(label) {
  const g = ringkasLabel(semuaTrxCari || S.data.transaksi).find(x => x.label === label);
  if (!g) return;
  const perKategori = {};
  g.trx.filter(t => t.tipe === TIPE.KELUAR).forEach(t => { perKategori[t.kategori] = (perKategori[t.kategori] || 0) + t.jumlah; });
  const urut = Object.keys(perKategori).map(n => ({ ikon: ikonKategori(n, TIPE.KELUAR), nama: namaT(n), nilai: perKategori[n] })).sort((a, b) => b.nilai - a.nilai);
  const batas = (S.data.anggaranLabel || {})[label] || 0;
  bukaSheet('#' + label, `
    <div class="kpi" style="margin:6px 0 12px">
      <div class="tile"><small>${T('Pengeluaran')}</small><b>${rp(g.keluar)}</b><span>${T('{n} transaksi', { n: g.n })}</span></div>
      ${g.masuk ? `<div class="tile"><small>${T('Pemasukan')}</small><b>${rp(g.masuk)}</b></div>` : ''}
    </div>
    ${meterLabel(g)}
    ${acaraBerjalan(g) ? `<div class="grup-form" style="margin-top:12px">
      <label class="label" for="anggaran-label">${T('Acaranya masih berjalan? Pasang batas belanjanya (opsional)')}</label>
      <div style="display:flex;gap:8px">
        <input class="field input-rp" id="anggaran-label" inputmode="numeric" placeholder="${T('mis. 5.000.000')}" value="${batas ? formatAngka(batas) : ''}">
        <button type="button" class="btn btn-utama" style="flex:none" data-aksi="simpan-anggaran-label" data-label="${esc(label)}">${T('Simpan')}</button>
      </div>
    </div>` : ''}
    ${urut.length > 1 ? `<h4 class="judul-kecil">${T('Per kategori')}</h4><section class="kartu" style="padding:8px 14px">${barBerperingkat(urut, g.keluar)}</section>` : ''}
    <h4 class="judul-kecil">${T('Transaksi')}</h4>
    <section class="kartu" style="padding:4px 14px">${g.trx.map(itemTrx).join('')}</section>`);
}

// ---------- 7. Kalender di Riwayat ----------

function htmlKalenderRiwayat(trx) {
  const r = SERVER.rentangPeriode(S.bulan, S.data.mulaiPeriode || 1);
  const hari = [];
  for (let d = keTanggal(r.awal); tanggalIso(d) <= r.akhir; d.setDate(d.getDate() + 1)) hari.push(tanggalIso(d));
  // Warna hemat→boros dari pengeluaran di luar pengeluaran wajib (nafkah, kiriman orang tua, ...);
  // angka kecil di sel tetap total pengeluaran hari itu.
  const keluar = {}, bebas = {}, masuk = {};
  const wajib = namaKategoriWajib();
  trx.forEach(t => {
    if (t.tipe === TIPE.KELUAR) keluar[t.tanggal] = (keluar[t.tanggal] || 0) + t.jumlah;
    if (keluarBebas(t, wajib)) bebas[t.tanggal] = (bebas[t.tanggal] || 0) + t.jumlah;
    if (t.tipe === TIPE.MASUK) masuk[t.tanggal] = (masuk[t.tanggal] || 0) + t.jumlah;
  });
  const maks = Math.max(1, ...Object.values(bebas));
  const pilih = S.hariKalender && hari.includes(S.hariKalender) ? S.hariKalender : (hari.includes(hariIni()) ? hariIni() : '');
  const kosongAwal = (keTanggal(hari[0]).getDay() + 6) % 7; // Senin = kolom pertama
  const sel = tgl => {
    const k = keluar[tgl] || 0, b = bebas[tgl] || 0;
    const tingkat = b ? Math.min(4, 1 + Math.floor(b / maks * 3.999)) : k ? 1 : 0;
    return `<button type="button" class="hari-kal t${tingkat} ${tgl === pilih ? 'pilih' : ''} ${tgl === hariIni() ? 'ini' : ''} ${tgl > hariIni() ? 'nanti' : ''}"
      data-aksi="pilih-hari-kal" data-tgl="${tgl}" aria-label="${esc(labelTanggal(tgl))}${k ? ': ' + rp(k) : ''}">
      <span>${+tgl.slice(8)}</span>${k ? `<small>${rpPendek(k)}</small>` : masuk[tgl] ? '<i class="titik-masuk"></i>' : ''}</button>`;
  };
  const daftarHari = pilih ? trx.filter(t => t.tanggal === pilih) : [];
  return `<section class="kartu kalender-riwayat">
      <div class="kal-hari">${NAMA_HARI_PENDEK.map(h => `<span>${h}</span>`).join('')}</div>
      <div class="kal-grid">${'<span></span>'.repeat(kosongAwal)}${hari.map(sel).join('')}</div>
      <div class="kal-legenda"><span>${T('Hemat')}</span><i class="t1"></i><i class="t2"></i><i class="t3"></i><i class="t4"></i><span>${T('Boros')}</span></div>
    </section>
    ${pilih ? `<div class="grup-tanggal"><span>${esc(labelTanggal(pilih))}</span><span>${daftarHari.length ? rp(total(daftarHari, TIPE.MASUK) - total(daftarHari, TIPE.KELUAR)) : ''}</span></div>
      <section class="kartu daftar-hari-kal" style="padding:4px 16px">${daftarHari.length ? daftarHari.map(itemTrx).join('') : kosong('🌤️', T('Tidak ada transaksi di hari ini.'))}</section>` : ''}`;
}

// Geser kiri/kanan di kalender Riwayat = periode berikutnya/sebelumnya (sama dengan tombol ‹ › di kepala halaman).
// Saat kalender ditekan-tahan atau mulai digeser, muncul petunjuk di tepi kiri/kanan layar berisi nama periode
// tujuan; kalender ikut tertarik jari, dan petunjuk tujuan menyala (+ getar) begitu geseran cukup untuk pindah.
// Dipasang di document karena kalender dibuat ulang tiap render.
const AMBANG_GESER_KAL = 60;
const geserKal = { x: null, y: 0, kartu: null, aktif: false, tampil: false, lewat: 0, timer: 0 };

function labelGeserBulan(n) {
  const d = keTanggal(S.bulan);
  d.setMonth(d.getMonth() + n);
  const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  return (S.data.mulaiPeriode || 1) > 1 ? namaBulan(k) : keTanggal(k).toLocaleDateString(LOKAL, { month: 'short', year: 'numeric' });
}

function tampilPetunjukGeserKal() {
  if (geserKal.tampil || !geserKal.kartu) return;
  geserKal.tampil = true;
  const r = geserKal.kartu.getBoundingClientRect();
  const atas = Math.max(90, Math.min(innerHeight - 140, r.top + r.height / 2));
  // Kiri = periode sebelumnya (didapat dengan menggeser ke kanan), kanan = periode berikutnya.
  [[-1, 'kiri', 'kembali'], [1, 'kanan', 'maju']].forEach(([n, sisi, ikon]) => {
    const el = document.createElement('div');
    el.className = 'petunjuk-geser-kal ' + sisi;
    el.dataset.n = n;
    el.style.top = atas + 'px';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${svg(ikon)}<span>${esc(labelGeserBulan(n))}</span>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('muncul'));
  });
}

function aturGeserKal(dx) {
  const grid = geserKal.kartu && geserKal.kartu.querySelector('.kal-grid');
  if (grid) {
    grid.classList.add('ditarik');
    grid.style.transform = `translateX(${Math.max(-70, Math.min(70, dx * 0.4))}px)`;
  }
  const n = dx < 0 ? 1 : -1;
  const lewat = Math.abs(dx) > AMBANG_GESER_KAL ? n : 0;
  document.querySelectorAll('.petunjuk-geser-kal').forEach(el => {
    const ini = Number(el.dataset.n) === n && Math.abs(dx) > 10;
    el.classList.toggle('dekat', ini);
    el.classList.toggle('siap', ini && !!lewat);
    el.style.setProperty('--tarik', ini ? Math.min(1, Math.abs(dx) / AMBANG_GESER_KAL) : 0);
  });
  if (lewat && lewat !== geserKal.lewat && navigator.vibrate) navigator.vibrate(12);
  geserKal.lewat = lewat;
}

/** pindah: true = periode ganti (kalender dibiarkan tergeser sampai digambar ulang). */
function selesaiGeserKal(pindah) {
  clearTimeout(geserKal.timer);
  document.querySelectorAll('.petunjuk-geser-kal').forEach(el => {
    el.classList.add('hilang');
    setTimeout(() => el.remove(), 200);
  });
  const grid = geserKal.kartu && geserKal.kartu.querySelector('.kal-grid');
  if (grid) {
    grid.classList.remove('ditarik');
    if (pindah) { grid.style.transform = `translateX(${geserKal.lewat > 0 ? -40 : 40}px)`; grid.style.opacity = '.3'; }
    else grid.style.transform = '';
  }
  Object.assign(geserKal, { x: null, kartu: null, aktif: false, tampil: false, lewat: 0 });
}

document.addEventListener('touchstart', e => {
  if (geserKal.x != null) selesaiGeserKal(false);
  const kartu = e.touches.length === 1 && e.target.closest && e.target.closest('.kalender-riwayat');
  if (!kartu || S.tab !== 'riwayat') return;
  Object.assign(geserKal, { x: e.touches[0].clientX, y: e.touches[0].clientY, kartu });
  geserKal.timer = setTimeout(tampilPetunjukGeserKal, 250); // tekan-tahan: petunjuk muncul walau belum digeser
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (geserKal.x == null) return;
  const dx = e.touches[0].clientX - geserKal.x, dy = e.touches[0].clientY - geserKal.y;
  if (!geserKal.aktif) {
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return selesaiGeserKal(false); // sedang menggulir halaman
    if (Math.abs(dx) <= 10) return;
    geserKal.aktif = true;
    if (tarik.awal != null) { tarik.awal = null; tarik.jarak = 0; aturIndikatorTarik(); } // bukan tarik-untuk-memperbarui
    clearTimeout(geserKal.timer);
    tampilPetunjukGeserKal();
  }
  aturGeserKal(dx);
}, { passive: true });
document.addEventListener('touchend', () => {
  if (geserKal.x == null) return;
  const n = geserKal.aktif ? geserKal.lewat : 0;
  selesaiGeserKal(!!n);
  if (n) AKSI.bulan({ dataset: { geser: n } });
}, { passive: true });
document.addEventListener('touchcancel', () => { if (geserKal.x != null) selesaiGeserKal(false); }, { passive: true });

// ---------- 8. Perbandingan dengan periode lalu di hari yang sama ----------

function barisPembanding() {
  const p = S.data.pembanding;
  if (!p || !p.lalu || S.bulan !== S.data.bulan) return '';
  const persen = Math.round((p.ini - p.lalu) / p.lalu * 100);
  const isi = { hari: p.hariKe, persen: Math.abs(persen), ini: rp(p.ini), lalu: rp(p.lalu) };
  const teks = persen <= -3 ? T('📉 Sampai hari ke-{hari}, pengeluaran <b>{persen}% lebih hemat</b> dari periode lalu ({ini} vs {lalu})', isi)
    : persen >= 3 ? T('📈 Sampai hari ke-{hari}, pengeluaran <b>{persen}% lebih banyak</b> dari periode lalu ({ini} vs {lalu})', isi)
    : T('⚖️ Sampai hari ke-{hari}, pengeluaran mirip periode lalu ({ini} vs {lalu})', isi);
  return `<div class="baris-banding ${persen <= -3 ? 'hemat' : persen >= 3 ? 'boros' : ''}">${teks}</div>`;
}

// ---------- 9. Tur singkat untuk anggota baru ----------

const SLIDE_TUR = [
  ['✍️', T('Catat dalam hitungan detik'), T('Ketuk ＋ untuk mencatat. Transaksi yang sering diulang muncul sebagai tombol sekali ketuk di Beranda.')],
  ['🧭', T('Tahan ＋ untuk menu lain'), T('Menu seperti Catatan, Sholat, Anggaran, dan Pengaturan ada di balik tombol ＋. Tahan tombolnya, seret jempol ke menu yang dituju, lalu lepas.'), true],
  ['🎙️', T('Cukup ucapkan'), T('Ketuk ikon mic di form, lalu bicara, mis. "beli bensin 30 ribu pakai tunai kemarin". Bisa beberapa transaksi sekaligus.')],
  ['🧾', T('Foto struknya'), T('Foto struk belanja atau bukti transfer: nominal & kategori terisi otomatis, fotonya ikut tersimpan sebagai lampiran.')],
  ['👆', T('Geser & tekan lama'), T('Di Riwayat: geser kiri untuk hapus, geser kanan untuk catat lagi, tekan lama untuk memilih banyak transaksi sekaligus.')],
];
/** Di layar lebar semua menu sudah tampil di sisi kiri, jadi slide tentang menahan ＋ dilewati. */
const slideTur = () => SLIDE_TUR.filter(s => !s[3] || !navSidebar());
let tur = null;

function bukaTur() {
  tur = { i: 0 };
  let el = $('#tur');
  if (!el) {
    el = document.createElement('div');
    el.id = 'tur';
    el.className = 'tur';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
  }
  el.hidden = false;
  gambarTur();
}

function gambarTur() {
  const el = $('#tur');
  if (!el || !tur) return;
  const slide = slideTur();
  const [ikon, judul, teks] = slide[tur.i];
  const akhir = tur.i === slide.length - 1;
  el.setAttribute('aria-label', judul);
  el.innerHTML = `<div class="kartu-tur" style="--i:${tur.i}">
    <div class="ilus-tur">${ikon}</div>
    <h2>${judul}</h2>
    <p>${teks}</p>
    <div class="titik-tur">${slide.map((_, i) => `<i class="${i === tur.i ? 'aktif' : ''}"></i>`).join('')}</div>
    <div class="aksi-tur">
      ${akhir ? '<span></span>' : `<button type="button" class="tombol-teks" data-aksi="tur-tutup">${T('Lewati')}</button>`}
      <button type="button" class="btn btn-utama" data-aksi="${akhir ? 'tur-tutup' : 'tur-lanjut'}">${akhir ? T('Mulai pakai') : T('Lanjut')}</button>
    </div>
  </div>`;
  setTimeout(() => { const b = el.querySelector('.btn-utama'); if (b) b.focus(); }, 50);
}

function tutupTur() {
  const el = $('#tur');
  if (!el || el.hidden) return false;
  el.hidden = true;
  tur = null;
  tulisHp('dk_tur_tunda', null);
  return true;
}

/**
 * Ajakan mengaktifkan AI saat pengguna mau memakai fitur yang terbantu AI (mis. foto struk, catat suara),
 * kalau buku ini belum punya kunci Gemini. Tidak lagi muncul otomatis setelah masuk.
 * Benar = lembar ajakan ditampilkan; lanjut() dijalankan dari tombol "Lanjut tanpa AI" (masih ketukan pengguna,
 * jadi kamera/mikrofon tetap boleh dibuka). Salah = tidak perlu ajakan, pemanggil langsung lanjut sendiri.
 * Tidak muncul di mode coba, saat offline, atau saat lembar lain terbuka.
 * Sekali tampil = jeda 7 hari; "Jangan tampilkan lagi" = tidak muncul lagi di HP ini.
 */
const JEDA_AJAK_AI = 7 * 864e5;
let lanjutTanpaAi = null;
function ajakAiDulu(lanjut) {
  if (!S.data || S.data.perluSetup || DEMO.aktif() || S.offline || !navigator.onLine) return false;
  if ((S.data.kunciGemini || []).length || !$('#sheet').hidden) return false;
  const v = bacaHp('dk_ajak_ai');
  if (v === 'tolak' || (v && Date.now() - Number(v) < JEDA_AJAK_AI)) return false;
  tulisHp('dk_ajak_ai', String(Date.now()));
  lanjutTanpaAi = lanjut;
  bukaFormGemini(true);
  return true;
}
/** Tombol di lembar ajakan: tutup lembarnya, lalu jalankan fitur yang tadi diketuk (versi tanpa AI). */
function teruskanTanpaAi() {
  const lanjut = lanjutTanpaAi;
  lanjutTanpaAi = null;
  tutupSheet();
  if (lanjut) lanjut();
}

/** Dipanggil setelah data tampil: tur ditunda sampai setup/gabung selesai. */
function cekTur() {
  if (bacaHp('dk_tur_tunda') && S.data && !S.data.perluSetup && $('#sheet').hidden && !tur) setTimeout(bukaTur, 600);
}

Object.assign(AKSI, {
  'lihat-foto-trx': el => {
    const t = cariTrxId(el.dataset.id) || trxDetail;
    if (t && t.lampiran) lihatLampiranDrive(t.lampiran, t.id);
  },
  'ubah-trx-detail': () => { const t = trxDetail; if (t) bukaFormTrx(t); },
  'duplikat-trx': () => {
    const t = trxDetail;
    if (!t) return;
    bukaFormTrx(null, { tipe: t.tipe, jumlah: t.jumlah, kategori: t.kategori, dompet: t.dompet, dompetTujuan: t.dompetTujuan,
      catatan: t.catatan, tanggal: hariIni() }, T('Duplikat transaksi'));
  },
  'hapus-trx-detail': el => {
    const t = trxDetail;
    if (!t) return;
    kirim(el, 'hapusTransaksi', [t.id], baris => {
      trxTerhapus = baris;
      toast(T('Transaksi dihapus'), false, { label: T('Urungkan'), aksi: 'urungkan-hapus' });
    });
  },
  'filter-lampiran': () => { S.filter = Object.assign({}, S.filter, { lampiran: !S.filter.lampiran }); render(); },
  'batal-pilih': () => { S.pilih = null; render(); },
  'pilih-semua': () => {
    const semua = (S.trxTampil || []).map(t => t.id);
    S.pilih = semua.every(id => S.pilih.has(id)) ? new Set() : new Set(semua);
    render();
  },
  'pilih-kategori-banyak': () => {
    const daftar = trxDipilih();
    const tipe = Array.from(new Set(daftar.map(t => t.tipe)));
    if (tipe.length !== 1 || tipe[0] === TIPE.TRANSFER) return toast(T('Ganti kategori hanya untuk transaksi bertipe sama (semua pengeluaran atau semua pemasukan).'), true);
    bukaSheet(T('Ganti kategori {n} transaksi', { n: daftar.length }), `<div class="grid-pilih">${S.data.kategori.filter(k => k.tipe === tipe[0]).map(k =>
      `<button type="button" class="pilihan" data-aksi="terapkan-banyak" data-k="kategori" data-nama="${esc(k.nama)}"><span>${ilus(k.ikon)}</span>${esc(namaT(k.nama))}</button>`).join('')}</div>`);
  },
  'pilih-dompet-banyak': () => {
    const daftar = trxDipilih();
    if (daftar.some(trxEmas)) return toast(T('Transaksi emas tidak bisa dipindah dompetnya. Lepas pilihan transaksi emas dulu.'), true);
    bukaSheet(T('Ganti dompet {n} transaksi', { n: daftar.length }), `
      ${daftar.some(t => t.tipe === TIPE.TRANSFER) ? `<p class="info-kecil" style="text-align:left;margin-top:0">${T('Untuk transfer, yang diganti dompet asalnya.')}</p>` : ''}
      <div class="grid-pilih">${dompetBiasa().map(w =>
        `<button type="button" class="pilihan" data-aksi="terapkan-banyak" data-k="dompet" data-nama="${esc(w.nama)}"><span>${ilus(w.ikon)}</span>${esc(namaT(w.nama))}</button>`).join('')}</div>`);
  },
  'terapkan-banyak': el => {
    const ids = Array.from(S.pilih || []);
    if (!ids.length) return tutupSheet();
    kirim(el, 'ubahBanyak', [ids, { [el.dataset.k]: el.dataset.nama }], n => {
      S.pilih = null;
      render();
      toast(T('{n} transaksi diperbarui ✔', { n }));
    });
  },
  'hapus-banyak': el => {
    const ids = Array.from(S.pilih || []);
    if (!ids.length) return;
    kirim(el, 'hapusBanyak', [ids], baris => {
      trxTerhapusBanyak = baris;
      S.pilih = null;
      render();
      toast(T('{n} transaksi dihapus', { n: baris.length }), false, { label: T('Urungkan'), aksi: 'urungkan-hapus-banyak' });
    });
  },
  'urungkan-hapus-banyak': el => {
    const baris = trxTerhapusBanyak;
    trxTerhapusBanyak = null;
    $('#toast').hidden = true;
    if (baris) kirim(el, 'kembalikanBanyak', [baris], T('Transaksi dikembalikan'));
  },
  'tambah-label': el => {
    bacaFieldTrx();
    let l = el.dataset.label;
    const input = $('#f-catatan');
    if (!l) {
      F.catatan = (F.catatan ? F.catatan.trimEnd() + ' ' : '') + '#';
      renderFormTrx();
      const i = $('#f-catatan');
      if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); saranTagar(i); }
      return;
    }
    if (input) F.catatan = (F.catatan ? F.catatan.trimEnd() + ' ' : '') + '#' + l;
    renderFormTrx();
  },
  'pilih-tagar': el => {
    const input = document.getElementById(el.closest('.saran-tagar').dataset.untuk);
    const ketik = input && tagarDiKursor(input);
    if (ketik === null || ketik === undefined) return;
    const akhir = input.selectionStart;
    const teks = '#' + el.dataset.label + ' ';
    input.focus();
    input.setSelectionRange(akhir - ketik.length - 1, akhir);
    // execCommand dianggap ketikan biasa: batas panjang, urungkan, dan event input/change tetap jalan.
    if (!document.execCommand('insertText', false, teks)) input.setRangeText(teks, akhir - ketik.length - 1, akhir, 'end');
    saranTagar(input);
  },
  'acara-semua': () => bukaSemuaAcara(),
  'buka-satu-label': el => bukaSatuLabel(el.dataset.label),
  'simpan-anggaran-label': el => {
    const label = el.dataset.label;
    kirim(el, 'simpanAnggaranLabel', [label, angka($('#anggaran-label').value)], T('Anggaran #{label} tersimpan ✔', { label }))
      .then(ok => { if (ok) bukaSatuLabel(label); });
  },
  'mode-riwayat': () => {
    const paksaDaftar = S.filter.daftar && S.filter.kategori; // dari Laporan (lihat FILTER_KOSONG)
    S.modeRiwayat = S.modeRiwayat === 'kalender' && !paksaDaftar ? 'daftar' : 'kalender';
    S.filter = Object.assign({}, S.filter, { daftar: false });
    tulisHp('dk_mode_riwayat', S.modeRiwayat);
    render();
  },
  'pilih-hari-kal': el => { S.hariKalender = el.dataset.tgl; render(); },
  'tur': () => bukaTur(),
  'tips': () => bukaTips(),
  'semua-menu': () => {
    tutupSheet();
    if (navSidebar() || !bukaLaciMenu()) return;
    laciMenu.dariTombol = true;
    sorotLaci(-1);
  },
  'tur-lanjut': () => { if (tur) { tur.i = Math.min(slideTur().length - 1, tur.i + 1); gambarTur(); } },
  'tur-tutup': () => tutupTur(),
});

// Tekan lama (atau klik kanan di komputer) pada transaksi di Riwayat = mulai memilih banyak.
document.addEventListener('contextmenu', e => {
  const kotak = e.target.closest && e.target.closest('.trx-geser');
  if (!kotak || S.tab !== 'riwayat') return;
  e.preventDefault();
  if (e.pointerType === 'mouse' || !('ontouchstart' in window)) mulaiPilih(kotak.querySelector('.trx').dataset.id);
});

// ---------- Avatar: pilihan gambar bawaan atau foto sendiri ----------
// Disimpan di sheet Pengaturan buku ini (kunci "AVATAR:<email>"), jadi ikut ke HP lain & terlihat oleh anggota keluarga.
// Tanpa avatar: huruf pertama nama seperti sebelumnya.

/** Gambar bawaan per kelompok: [id (huruf a–z saja), emoji, warna latar]. */
const KELOMPOK_AVATAR = [
  [T('Orang'), [
    ['wanita', '👩', '#e11d48'], ['pria', '👨', '#0284c7'], ['hijab', '🧕', '#059669'], ['sorban', '👳‍♂️', '#0f766e'],
    ['jenggot', '🧔', '#92400e'], ['keritingwanita', '👩‍🦱', '#c026d3'], ['keritingpria', '👨‍🦱', '#4338ca'], ['pirang', '👱‍♀️', '#d97706'],
    ['nenek', '👵', '#9333ea'], ['kakek', '👴', '#4f46e5'], ['anak', '🧒', '#f59e0b'], ['anakperempuan', '👧', '#ec4899'],
    ['bayi', '👶', '#f472b6'], ['pelajar', '🧑‍🎓', '#1d4ed8'], ['guru', '🧑‍🏫', '#16a34a'], ['dokter', '🧑‍⚕️', '#0891b2'],
    ['koki', '🧑‍🍳', '#dc2626'], ['petani', '🧑‍🌾', '#65a30d'], ['kantor', '🧑‍💼', '#334155'], ['teknisi', '🧑‍🔧', '#ea580c'],
    ['programmer', '🧑‍💻', '#6366f1'], ['seniman', '🧑‍🎨', '#db2777'], ['polisi', '👮', '#1e40af'], ['pilot', '🧑‍✈️', '#0369a1'],
  ]],
  [T('Ekspresi'), [
    ['senyum', '😊', '#f59e0b'], ['keren', '😎', '#0ea5e9'], ['kutubuku', '🤓', '#8b5cf6'],
    ['malaikat', '😇', '#38bdf8'], ['sayang', '🥰', '#f43f5e'], ['peluk', '🤗', '#f97316'],
  ]],
  [T('Hewan'), [
    ['kucing', '🐱', '#f59e0b'], ['anjing', '🐶', '#b45309'], ['rubah', '🦊', '#ea580c'], ['panda', '🐼', '#475569'],
    ['koala', '🐨', '#64748b'], ['singa', '🦁', '#d97706'], ['harimau', '🐯', '#f97316'], ['kelinci', '🐰', '#ec4899'],
    ['beruang', '🐻', '#92400e'], ['beruangkutub', '🐻‍❄️', '#0284c7'], ['penguin', '🐧', '#0ea5e9'], ['burunghantu', '🦉', '#7c3aed'],
    ['monyet', '🐵', '#a16207'], ['katak', '🐸', '#16a34a'], ['anakayam', '🐥', '#eab308'], ['sapi', '🐮', '#57534e'],
    ['hamster', '🐹', '#c2410c'], ['serigala', '🐺', '#475569'],
  ]],
];
const AVATAR_BAWAAN = KELOMPOK_AVATAR.flatMap(k => k[1]);
const avatarDari = email => ((S.data && S.data.avatar) || {})[email] || null;

/** Avatar seseorang (foto / gambar bawaan / huruf pertama). kelas: '' | 'besar' | 'mini'. */
function htmlAvatar(email, kelas = '') {
  const a = avatarDari(email);
  if (a && a.f && /^data:image\//.test(a.f)) return `<span class="avatar avatar-foto ${kelas}" aria-hidden="true"><img src="${esc(a.f)}" alt=""></span>`;
  const b = a && a.p && AVATAR_BAWAAN.find(x => x[0] === a.p);
  if (b) return `<span class="avatar avatar-emoji ${kelas}" style="--av:${b[2]}" aria-hidden="true">${b[1]}</span>`;
  return `<span class="avatar ${kelas}" aria-hidden="true">${esc(namaPendek(email).charAt(0))}</span>`;
}

function htmlPilihAvatar() {
  const a = avatarDari(S.data.user);
  return `<div class="avatar-pratinjau">${htmlAvatar(S.data.user, 'besar')}
      <div><b>${esc(namaPendek(S.data.user))}</b><small>${T('Terlihat juga oleh anggota keluarga di buku ini.')}</small></div></div>
    <div class="aksi-form" style="margin:0 0 16px">
      <label class="btn btn-kedua tombol-unggah-avatar">${T('📷 Unggah foto')}<input type="file" id="avatar-file" accept="image/*" hidden></label>
      ${a ? `<button type="button" class="btn btn-hapus" data-aksi="avatar-reset">${T('Pakai inisial')}</button>` : ''}
    </div>
    ${KELOMPOK_AVATAR.map(([judul, daftar]) => `<span class="label label-avatar">${judul}</span>
    <div class="grid-avatar">${daftar.map(([id, e, w]) => `<button type="button" class="${a && a.p === id ? 'aktif' : ''}" data-aksi="avatar-pilih" data-id="${id}"
      style="--av:${w}" aria-pressed="${!!(a && a.p === id)}" aria-label="${e}"><span aria-hidden="true">${e}</span></button>`).join('')}</div>`).join('')}`;
}
function bukaGantiAvatar() {
  bukaSheet(T('Ganti avatar'), `<div id="isi-avatar">${htmlPilihAvatar()}</div>`);
}

/** Foto → persegi tengah, diperkecil sampai muat di satu sel spreadsheet (≤ 40.000 karakter). */
function fotoAvatar(file) {
  return new Promise((ok, gagal) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); gagal(new Error(T('Gambar tidak bisa dibuka. Coba foto lain (format JPG/PNG).'))); };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w, h);
      const c = document.createElement('canvas');
      let hasil = '';
      for (const [sisi, mutu] of [[192, 0.85], [160, 0.8], [128, 0.75], [96, 0.7]]) {
        c.width = c.height = sisi;
        const g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, sisi, sisi);
        g.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, sisi, sisi);
        hasil = c.toDataURL('image/jpeg', mutu);
        if (hasil.length <= 40000) break;
      }
      ok(hasil);
    };
    img.src = url;
  });
}

/** nilai: { p: id gambar bawaan } | { f: data URL foto } | null (kembali ke huruf pertama). */
async function simpanAvatar(nilai) {
  if (S.offline || !navigator.onLine) return toast(T('Butuh sinyal untuk mengganti avatar.'), true);
  loading(true);
  try {
    await api('simpanAvatar', nilai);
    const semua = Object.assign({}, S.data.avatar);
    if (nilai) semua[S.data.user] = nilai; else delete semua[S.data.user];
    S.data.avatar = semua;
    tulisLokal('data', S.data);
    getarHalus([12]);
    toast(T('Avatar diganti ✔'));
    if ($('#isi-avatar')) $('#isi-avatar').innerHTML = htmlPilihAvatar();
    render();
  } catch (e) {
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true);
  } finally {
    loading(false);
  }
}

Object.assign(AKSI, {
  'ganti-avatar': () => bukaGantiAvatar(),
  'avatar-pilih': el => simpanAvatar({ p: el.dataset.id }),
  'avatar-reset': () => simpanAvatar(null),
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'avatar-file' || !e.target.files || !e.target.files[0]) return;
  const file = e.target.files[0];
  e.target.value = '';
  try {
    await simpanAvatar({ f: await fotoAvatar(file) });
  } catch (err) {
    toast(pesanError(err), true);
  }
});

// ---------- Emas: berat (gram) + platform, nilainya dari harga hari ini ----------
// Harga per gram diambil dari logam-mulia-api (github.com/iamutaki/logam-mulia-api, publik & gratis) sekali sehari, lalu
// disimpan di HP dan di spreadsheet (Pengaturan HARGA_EMAS, dipakai bersama keluarga; bot juga memperbaruinya tiap pagi).
// Kalau sudah ada yang mengambil hari ini, aplikasi tidak menghubungi sumber harga lagi. Kalau sumbernya mati, harga
// terakhir tetap dipakai (dengan tanggalnya); platform "Lainnya" (atau yang belum tersedia) memakai harga yang diisi sendiri.
// Istilah dari sisi pengguna: harga BELI = harga saat kita membeli (sellPrice penjual), harga JUAL = buyback (buybackPrice).

const API_HARGA_EMAS = 'https://logam-mulia-api.iamutaki.workers.dev/api/prices/';
/** [id, nama tampil, sumber di API] */
const PLATFORM_EMAS = [
  ['pegadaian', 'Pegadaian', 'pegadaian'], ['bsi', 'BSI', 'bankbsi'], ['antam', 'Antam', 'anekalogam'], ['galeri24', 'Galeri 24', 'galeri24'],
  ['sampoerna', 'Sampoerna Gold', 'sampoernagold'], ['treasury', 'Treasury', 'treasury'], ['pluang', 'Pluang', 'pluang'], ['lainnya', T('Lainnya||platform'), ''],
];
const platformEmas = id => PLATFORM_EMAS.find(p => p[0] === id) || PLATFORM_EMAS[PLATFORM_EMAS.length - 1];
const namaPlatformEmas = id => platformEmas(id)[1];
/**
 * Satu baris harga dari daftar baris sumber (sudah disaring emas, harga > 0): ukuran 1 gram (kalau tidak ada, yang
 * terkecil), dan kalau ada beberapa produk (Galeri 24 menjual Galeri 24, UBS, Lotus Archi, Antam), produk yang
 * namanya sama dengan platform didahulukan. Dipakai harga hari ini & grafik supaya keduanya produk yang sama.
 */
function pilihBarisEmas(baris, id) {
  const berat = baris.some(b => Number(b.weight) === 1) ? 1 : Math.min(...baris.map(b => Number(b.weight)));
  const ukuran = baris.filter(b => Number(b.weight) === berat);
  const nama = namaPlatformEmas(id).toLowerCase();
  return ukuran.find(b => String(b.materialType || '').toLowerCase() === nama)
    || ukuran.find(b => String(b.materialType || '').toLowerCase().includes(nama)) || ukuran[0];
}
const infoEmas = w => ((S.data && S.data.emas) || {})[w.nama] || null;
const formatGram = g => T('{gram} gram', { gram: (Number(g) || 0).toLocaleString(LOKAL, { maximumFractionDigits: 4 }) });
const angkaGram = s => { const n = parseFloat(String(s || '').trim().replace(',', '.')); return Number.isFinite(n) ? n : 0; };

const KUNCI_HARGA_EMAS = 'dk_harga_emas_platform';
const kapanDiambil = h => String((h && (h.diambil || h.tgl)) || '');
/** Harga di HP digabung dengan harga bersama di spreadsheet; per platform dipakai yang paling baru diambil. */
function cacheHargaEmas() {
  let c = {};
  try { c = JSON.parse(bacaHp(KUNCI_HARGA_EMAS)) || {}; } catch (e) { /* kosong */ }
  const bersama = (S.data && S.data.hargaEmas) || {};
  Object.keys(bersama).forEach(k => { if (bersama[k] && bersama[k].beli && kapanDiambil(bersama[k]) > kapanDiambil(c[k])) c[k] = bersama[k]; });
  return c;
}
/** Harga per gram untuk satu detail emas: { beli, jual, waktu?, manual? } atau null. */
function hargaEmasUntuk(e) {
  const c = platformEmas(e.platform)[2] ? cacheHargaEmas()[e.platform] : null;
  if (c && c.beli) return c;
  if (e.hargaBeli || e.hargaJual) return { beli: e.hargaBeli || 0, jual: e.hargaJual || 0, manual: true };
  return null;
}
/** Nilai sekarang = berat × harga jual (buyback); kalau buyback tidak ada, pakai harga beli. null = harga belum ada. */
function nilaiDariEmas(e) {
  const h = hargaEmasUntuk(e);
  const perGram = h ? (h.jual || h.beli) : 0;
  return perGram ? Math.round(e.gram * perGram) : null;
}
function nilaiAset(w) {
  const e = infoEmas(w);
  const n = e ? nilaiDariEmas(e) : null;
  return n === null ? w.saldo : n;
}
let hargaEmasJalan = null;
const hargaEmasDicoba = new Set(); // platform yang sudah dicoba hari ini (gagal pun), supaya tidak mengulang terus
/** Ambil harga hari ini untuk platform-platform ini. paksa = abaikan cache. Hasil: true kalau semuanya berhasil. */
async function muatHargaEmas(ids, paksa) {
  if (hargaEmasJalan) await hargaEmasJalan.catch(() => {});
  const cache = cacheHargaEmas();
  const perlu = Array.from(new Set(ids)).filter(id => platformEmas(id)[2]
    && (paksa || (kapanDiambil(cache[id]) !== hariIni() && !hargaEmasDicoba.has(id + hariIni()))));
  if (!perlu.length || !navigator.onLine) return !perlu.length;
  const baruDiambil = {};
  hargaEmasJalan = Promise.all(perlu.map(async id => {
    hargaEmasDicoba.add(id + hariIni());
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(API_HARGA_EMAS + platformEmas(id)[2], { signal: ctrl.signal });
      const j = await r.json();
      const baris = (j && j.success && Array.isArray(j.data) ? j.data : [])
        .filter(x => x.material === 'gold' && Number(x.sellPrice) > 0 && Number(x.weight) > 0);
      if (!baris.length) return false;
      const x = pilihBarisEmas(baris, id);
      const beli = Math.round(x.sellPrice / x.weight), jual = Math.round((Number(x.buybackPrice) || 0) / x.weight);
      if (beli < 300000 || beli > 50000000) return false; // angka tidak masuk akal: abaikan
      const c = cacheHargaEmas();
      c[id] = { beli, jual, tgl: String(x.recordedDate || hariIni()).slice(0, 10), diambil: hariIni(), waktu: Date.now() };
      tulisHp(KUNCI_HARGA_EMAS, JSON.stringify(c));
      baruDiambil[id] = c[id];
      return true;
    } catch (e) {
      return false;
    } finally {
      clearTimeout(t);
    }
  }));
  try { return (await hargaEmasJalan).every(Boolean); } finally {
    hargaEmasJalan = null;
    // Dibagikan ke keluarga lewat spreadsheet (di latar; gagal tidak apa-apa, harga tetap ada di HP ini).
    if (Object.keys(baruDiambil).length && S.data && !S.offline) {
      S.data.hargaEmas = Object.assign({}, S.data.hargaEmas, baruDiambil);
      SERVER.simpanHargaEmas(baruDiambil).catch(e => console.warn('Harga emas tidak tersimpan di spreadsheet:', e));
    }
  }
}
/** Dipanggil saat daftar aset digambar: ambil harga yang belum diperbarui hari ini, lalu gambar ulang. */
function perbaruiHargaEmasNanti() {
  const ids = daftarAset().map(infoEmas).filter(Boolean).map(e => e.platform);
  if (ids.length) {
    setTimeout(async () => {
      const sebelum = JSON.stringify(cacheHargaEmas());
      await muatHargaEmas(ids);
      if (JSON.stringify(cacheHargaEmas()) !== sebelum && S.tab === 'dompet' && $('#sheet').hidden) render();
    }, 50);
  }
  return '';
}

function keteranganHargaEmas(h, platform) {
  if (!h) return T('Harga {platform} belum tersedia.', { platform: namaPlatformEmas(platform) });
  if (h.manual) return T('Harga diisi sendiri');
  const kapan = h.tgl === hariIni() ? T('hari ini') : tanggalPendek(h.tgl);
  return T('Harga {platform} {kapan}', { platform: namaPlatformEmas(platform), kapan });
}

function htmlFormEmas() {
  const e = F.emas;
  return `<div class="grup-form">
      <span class="label">${T('Jenis aset')}</span>
      <div class="chips"><button type="button" class="chip ${F.modeEmas ? 'aktif' : ''}" data-aksi="jenis-aset" data-v="emas">${T('🪙 Emas')}</button>
        <button type="button" class="chip ${F.modeEmas ? '' : 'aktif'}" data-aksi="jenis-aset" data-v="lain">${T('💎 Aset lain')}</button></div>
    </div>
    <div id="d-emas" ${F.modeEmas ? '' : 'hidden'}>
      <div class="grup-form">
        <span class="label">${T('Platform')}</span>
        <div class="chips" style="flex-wrap:wrap">${PLATFORM_EMAS.map(([id, nama]) => `<button type="button" class="chip ${e.platform === id ? 'aktif' : ''}" data-aksi="emas-platform" data-v="${id}">${esc(nama)}</button>`).join('')}</div>
      </div>
      <div class="grup-form">
        <label class="label" for="d-gram">${T('Berat (gram)')}</label>
        <input class="field" id="d-gram" inputmode="decimal" autocomplete="off" placeholder="${T('mis. 5,25')}" value="${e.gram ? String(e.gram).replace('.', ',') : ''}">
      </div>
      <div id="d-harga-emas">${htmlHargaFormEmas()}</div>
      <div class="grup-form">
        <label class="label" for="d-modal">${T('Total modal (opsional)')}</label>
        <input class="field input-rp" id="d-modal" inputmode="numeric" placeholder="0" value="${formatAngka(e.modal)}">
        <p class="info-kecil" style="text-align:left">${T('Total uang yang sudah dipakai untuk membeli emas ini, supaya untung/ruginya terlihat.')}</p>
      </div>
    </div>`;
}
/** Bagian harga di form: harga hari ini dari platform, atau isian harga sendiri kalau belum tersedia / platform Lainnya. */
function htmlHargaFormEmas(memuat) {
  const e = Object.assign({}, F.emas, { hargaBeli: 0, hargaJual: 0 });
  const h = platformEmas(e.platform)[2] ? hargaEmasUntuk(e) : null;
  if (memuat && !h) return `<p class="info-kecil" style="text-align:left">${T('Mengambil harga {platform}…', { platform: namaPlatformEmas(e.platform) })}</p>`;
  if (h) {
    return `<div class="kotak-harga-emas">
      <div class="baris-rincian"><span>${T('Harga beli /gram')}</span><b>${rp(h.beli)}</b></div>
      <div class="baris-rincian"><span>${T('Harga jual (buyback) /gram')}</span><b>${h.jual ? rp(h.jual) : '—'}</b></div>
      <div class="baris-rincian"><span>${T('Nilai sekarang')}</span><b id="d-nilai-emas">${htmlNilaiFormEmas()}</b></div>
      <small>${esc(keteranganHargaEmas(h, e.platform))}</small></div>`;
  }
  const lain = e.platform === 'lainnya';
  return `<p class="info-kecil" style="text-align:left">${lain ? T('Isi harga per gram dari platform Anda.') : T('Harga {platform} belum bisa diambil. Isi sendiri dulu; nanti diperbarui otomatis kalau sudah tersedia.', { platform: namaPlatformEmas(e.platform) })}</p>
    <div class="dua-kolom">
      <div class="grup-form"><label class="label" for="d-hbeli">${T('Harga beli /gram')}</label><input class="field input-rp" id="d-hbeli" inputmode="numeric" placeholder="0" value="${formatAngka(F.emas.hargaBeli)}"></div>
      <div class="grup-form"><label class="label" for="d-hjual">${T('Harga jual /gram')}</label><input class="field input-rp" id="d-hjual" inputmode="numeric" placeholder="0" value="${formatAngka(F.emas.hargaJual)}"></div>
    </div>
    <p class="info-kecil" style="text-align:left">${T('Nilai sekarang')}: <b id="d-nilai-emas">${htmlNilaiFormEmas()}</b></p>`;
}
function bacaFormEmas() {
  const v = id => ($(id) ? $(id).value : '');
  return {
    platform: F.emas.platform,
    gram: $('#d-gram') ? angkaGram(v('#d-gram')) : F.emas.gram || 0,
    modal: $('#d-modal') ? angka(v('#d-modal')) : F.emas.modal || 0,
    hargaBeli: $('#d-hbeli') ? angka(v('#d-hbeli')) : F.emas.hargaBeli || 0,
    hargaJual: $('#d-hjual') ? angka(v('#d-hjual')) : F.emas.hargaJual || 0,
  };
}
function htmlNilaiFormEmas() {
  const e = $('#d-gram') ? bacaFormEmas() : F.emas;
  const n = e.gram > 0 ? nilaiDariEmas(e) : null;
  return n === null ? '—' : rp(n);
}
async function gambarHargaFormEmas(ambil) {
  const el = $('#d-harga-emas');
  if (!el || !F) return;
  Object.assign(F.emas, bacaFormEmas());
  el.innerHTML = htmlHargaFormEmas(ambil && navigator.onLine);
  if (!ambil) return;
  const platform = F.emas.platform;
  await muatHargaEmas([platform]);
  if (F && F.emas && F.emas.platform === platform && $('#d-harga-emas')) {
    Object.assign(F.emas, bacaFormEmas());
    $('#d-harga-emas').innerHTML = htmlHargaFormEmas(false);
  }
}
document.addEventListener('input', e => {
  if (!F || !F.modeEmas || !['d-gram', 'd-hbeli', 'd-hjual'].includes(e.target.id)) return;
  if ($('#d-nilai-emas')) $('#d-nilai-emas').innerHTML = htmlNilaiFormEmas();
});

function htmlRiwayatEmas(e) {
  const r = (e.riwayat || []).slice(-8).reverse();
  if (!r.length) return '';
  return `<h4 class="sub-laporan">${T('Riwayat berat')}</h4>${r.map(x => `
    <div class="baris-rincian"><span>${x.gram > 0 ? '＋' : '−'} ${esc(formatGram(Math.abs(x.gram)))}<small class="ket-riwayat-emas">${esc(tanggalPendek(x.tgl))}${x.dompet ? ' · ' + esc(namaT(x.dompet)) : ' · ' + T('tanpa catat uang')}</small></span>
      <span>${x.rp ? rp(x.rp) : '—'}</span></div>`).join('')}`;
}

/** Form tambah (beli) / kurangi (jual) gram. Harga total diisi otomatis dari harga hari ini, bisa diubah. */
let ME = null;
function bukaMutasiEmas(w, arah) {
  const e = infoEmas(w);
  if (!e) return;
  const beli = arah === 'beli';
  ME = { nama: w.nama, beli, dompet: dompetBiasa()[0] ? dompetBiasa()[0].nama : '', rpManual: false };
  const pilihanDompet = dompetBiasa().concat(daftarTabungan());
  bukaSheet(beli ? T('Tambah emas') : T('Kurangi emas'), `
    <p class="info-kecil" style="text-align:left;margin-top:0">${esc(w.nama)} · ${T('sekarang {gram}', { gram: esc(formatGram(e.gram)) })}</p>
    <div class="grup-form">
      <label class="label" for="me-gram">${beli ? T('Tambah berapa gram') : T('Kurangi berapa gram')}</label>
      <input class="field" id="me-gram" inputmode="decimal" autocomplete="off" placeholder="${T('mis. 5,25')}">
    </div>
    <div class="grup-form">
      <label class="label" for="me-rp">${beli ? T('Harga total dibayar') : T('Uang yang diterima')}</label>
      <input class="field input-rp" id="me-rp" inputmode="numeric" autocomplete="off" placeholder="0">
      <p class="info-kecil" style="text-align:left" id="me-ket">${esc(keteranganMutasiEmas())}</p>
    </div>
    <div class="grup-form">
      <span class="label">${beli ? T('Dibayar dari') : T('Uangnya masuk ke')}</span>
      <div class="grid-pilih">${pilihanDompet.map(d => `<button type="button" class="pilihan ${d.nama === ME.dompet ? 'aktif' : ''}" data-aksi="me-dompet" data-nama="${esc(d.nama)}"><span>${ilus(d.ikon)}</span>${esc(namaT(d.nama))}</button>`).join('')}
        <button type="button" class="pilihan" data-aksi="me-dompet" data-nama=""><span>🎁</span>${T('Tanpa catat uang')}</button></div>
      <p class="info-kecil" style="text-align:left">${beli ? T('Uang dicatat sebagai transfer dari dompet ke emas ini, jadi tidak dihitung sebagai pengeluaran.') : T('Uang dicatat sebagai transfer dari emas ini ke dompet, jadi tidak dihitung sebagai pemasukan.')}</p>
    </div>
    <div class="grup-form">
      <label class="label" for="me-tgl">${T('Tanggal')}</label>
      <input class="field" id="me-tgl" type="date" value="${hariIni()}" max="${hariIni()}">
    </div>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-mutasi-emas">${T('Simpan')}</button></div>`);
  setTimeout(() => $('#me-gram') && $('#me-gram').focus(), 250);
}
function keteranganMutasiEmas() {
  const w = ME && S.data.dompet.find(d => d.nama === ME.nama);
  const h = w && hargaEmasUntuk(infoEmas(w));
  const perGram = h ? (ME.beli ? h.beli : (h.jual || h.beli)) : 0;
  return perGram ? T('Otomatis dari harga {jenis} hari ini {harga}/gram. Ubah kalau harga sebenarnya beda.', { jenis: ME.beli ? T('beli') : T('jual'), harga: rp(perGram) })
    : T('Isi harga totalnya.');
}
document.addEventListener('input', e => {
  if (!ME) return;
  if (e.target.id === 'me-rp') ME.rpManual = !!e.target.value;
  if (e.target.id !== 'me-gram' || ME.rpManual) return;
  const w = S.data.dompet.find(d => d.nama === ME.nama);
  const h = w && hargaEmasUntuk(infoEmas(w));
  const perGram = h ? (ME.beli ? h.beli : (h.jual || h.beli)) : 0;
  const g = angkaGram(e.target.value);
  if ($('#me-rp')) $('#me-rp').value = perGram && g > 0 ? formatAngka(Math.round(g * perGram)) : '';
});

/** Lembar detail emas: berat, harga beli & jual hari ini, nilai, dan untung/rugi terhadap modal. */
function bukaDetailEmas(w, sudahDimuat) {
  const e = infoEmas(w);
  if (!e) return bukaFormDompet(w);
  const h = hargaEmasUntuk(e);
  const nilaiJual = h && (h.jual || h.beli) ? Math.round(e.gram * (h.jual || h.beli)) : null;
  const nilaiBeli = h && h.beli ? Math.round(e.gram * h.beli) : null;
  const selisih = h && h.beli && h.jual ? Math.round((h.beli - h.jual) / h.beli * 1000) / 10 : null;
  const untung = e.modal && nilaiJual !== null ? nilaiJual - e.modal : null;
  const b = (label, nilai, kelas) => `<div class="baris-rincian"><span>${label}</span><b class="${kelas || ''}">${nilai}</b></div>`;
  bukaSheet(esc(w.nama), `
    <div class="ringkas-tabungan">
      <span class="ikon-bulat">${ilus(w.ikon)}</span>
      <div><small>${T('Nilai jual sekarang')}</small><b>${nilaiJual !== null ? rp(nilaiJual) : rp(w.saldo)}</b></div>
    </div>
    ${b(T('Berat'), esc(formatGram(e.gram)))}
    ${b(T('Platform'), esc(namaPlatformEmas(e.platform)))}
    <h4 class="sub-laporan">${esc(keteranganHargaEmas(h, e.platform))}</h4>
    ${h ? `
      ${b(T('Harga beli /gram'), rp(h.beli))}
      ${b(T('Harga jual (buyback) /gram'), h.jual ? rp(h.jual) : '—')}
      ${selisih !== null ? b(T('Selisih beli–jual'), selisih.toLocaleString(LOKAL) + '%') : ''}
      ${b(T('Kalau dijual sekarang'), nilaiJual !== null ? rp(nilaiJual) : '—')}
      ${b(T('Kalau dibeli sekarang'), nilaiBeli !== null ? rp(nilaiBeli) : '—')}` : `<p class="info-kecil" style="text-align:left">${T('Ketuk Perbarui harga, atau isi harga sendiri lewat Ubah.')}</p>`}
    ${e.modal ? `<h4 class="sub-laporan">${T('Untung / rugi')}</h4>
      ${b(T('Total modal'), rp(e.modal))}
      ${untung !== null ? b(untung >= 0 ? T('Untung') : T('Rugi'), (untung >= 0 ? '+' : '−') + rp(Math.abs(untung)) + ' (' + (Math.round(untung / e.modal * 1000) / 10).toLocaleString(LOKAL) + '%)', untung >= 0 ? 'masuk' : 'keluar') : ''}` : ''}
    <p class="info-kecil" style="text-align:left">${T('Harga beli = harga saat Anda membeli; harga jual = harga buyback saat Anda menjual. Sumber: data publik harga emas, bisa berbeda sedikit dengan aplikasi platform.')}</p>
    <div class="aksi-form" style="margin-bottom:10px">
      <button type="button" class="btn btn-kedua" data-aksi="mutasi-emas" data-arah="jual" data-nama="${esc(w.nama)}" ${e.gram > 0 ? '' : 'disabled'}>${T('− Kurangi gram')}</button>
      <button type="button" class="btn btn-utama" data-aksi="mutasi-emas" data-arah="beli" data-nama="${esc(w.nama)}">${T('＋ Tambah gram')}</button>
    </div>
    ${platformEmas(e.platform)[2] ? htmlKotakGrafikEmas(e.platform) : ''}
    ${htmlRiwayatEmas(e)}
    <div class="aksi-form">
      ${platformEmas(e.platform)[2] ? `<button type="button" class="btn btn-kedua" data-aksi="perbarui-harga-emas" data-nama="${esc(w.nama)}">${T('🔄 Perbarui harga')}</button>` : ''}
      <button type="button" class="btn btn-hapus" data-aksi="ubah-emas" data-nama="${esc(w.nama)}">${T('Ubah')}</button>
    </div>`);
  // Dimuat sekali per pembukaan, dan digambar ulang hanya kalau harganya benar-benar berubah (tanpa ini,
  // harga yang tanggalnya bukan hari ini membuat lembar ini membuka ulang dirinya terus-menerus dan halaman beku).
  if (!sudahDimuat && platformEmas(e.platform)[2] && (!h || h.tgl !== hariIni())) {
    const sebelum = JSON.stringify(cacheHargaEmas()[e.platform] || null);
    muatHargaEmas([e.platform]).then(ok => {
      if (ok && JSON.stringify(cacheHargaEmas()[e.platform] || null) !== sebelum && !$('#sheet').hidden && $('#sheet').textContent.includes(w.nama)) bukaDetailEmas(w, true);
    });
  }
}

// ---------- Grafik harga emas (beli & jual per gram) ----------
// Riwayat harian dari endpoint /history sumber yang sama (tersedia sejak ± Mei 2026). Diambil sekali sehari per
// platform lalu disimpan di HP. Sumber dengan banyak ukuran (Antam, Galeri 24) disaring ke 1 gram; satu harga per hari
// (yang paling akhir dicatat), dari satu produk yang sama dengan harga hari ini supaya garisnya tidak loncat antar produk.

const KUNCI_GRAFIK_EMAS = 'dk_grafik_emas_';
/** [kunci, label, jumlah hari] */
const RENTANG_GRAFIK_EMAS = [['7h', T('7 Hari'), 7], ['1b', T('1 Bulan'), 30], ['3b', T('3 Bulan'), 91], ['1t', T('1 Tahun'), 365]];
/** Grafik yang sedang tampil: { platform, seri ('jual' | 'beli'), rentang, titik: [[tgl, beli, jual]], x0, lebar } (dipakai saat grafik disentuh). */
const GE = { platform: '', seri: 'jual', rentang: '1b', titik: [] };

/** [[tgl 'yyyy-mm-dd', beli, jual]] urut lama → baru; dari HP kalau sudah diambil hari ini. null = gagal. */
async function muatGrafikEmas(id) {
  let c = null;
  try { c = JSON.parse(bacaHp(KUNCI_GRAFIK_EMAS + id)); } catch (e) { /* kosong */ }
  if (c && c.diambil === hariIni() && Array.isArray(c.data)) return c.data;
  if (!navigator.onLine) return c ? c.data : null;
  const ambil = async q => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    try {
      const j = await (await fetch(API_HARGA_EMAS + platformEmas(id)[2] + '/history?' + q, { signal: ctrl.signal })).json();
      return (j && j.success && Array.isArray(j.data) ? j.data : []).filter(x => x.material === 'gold' && Number(x.sellPrice) > 0 && Number(x.weight) > 0);
    } finally { clearTimeout(t); }
  };
  try {
    let baris = await ambil('weight=1&length=5000');
    if (!baris.length) baris = await ambil('length=5000'); // mis. Pegadaian dicatat per 0,01 gram
    if (!baris.length) return c ? c.data : null;
    // Produk yang sama dengan harga hari ini: pilihan pilihBarisEmas di hari terakhir yang tercatat.
    const terakhir = baris.reduce((a, x) => (String(x.recordedDate) > a ? String(x.recordedDate) : a), '');
    const acuan = pilihBarisEmas(baris.filter(x => String(x.recordedDate) === terakhir), id);
    const berat = Number(acuan.weight), jenis = acuan.materialType;
    baris = baris.filter(x => Number(x.weight) === berat);
    const perHari = {};
    baris.filter(x => x.materialType === jenis).forEach(x => {
      const tgl = String(x.recordedDate || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return;
      if (!perHari[tgl] || String(x.createdAt) > String(perHari[tgl].createdAt)) perHari[tgl] = x;
    });
    const data = Object.keys(perHari).sort().map(tgl => {
      const x = perHari[tgl];
      return [tgl, Math.round(x.sellPrice / berat), Math.round((Number(x.buybackPrice) || 0) / berat)];
    }).filter(r => r[1] >= 300000 && r[1] <= 50000000);
    tulisHp(KUNCI_GRAFIK_EMAS + id, JSON.stringify({ diambil: hariIni(), data }));
    return data;
  } catch (e) {
    return c ? c.data : null;
  }
}

// Tampilan: tab Harga Jual / Harga Beli (satu garis per tab), bilah tanggal + harga di atas grafik, grafik area,
// lalu pilihan rentang di bawahnya. Penanda (garis tegak + titik) ada di hari terakhir; sentuh/geser untuk hari lain.
function htmlKotakGrafikEmas(platform) {
  if (GE.platform !== platform) Object.assign(GE, { platform, seri: 'jual', rentang: '1b', titik: [] });
  setTimeout(() => gambarGrafikEmas(platform), 0);
  return `<h4 class="sub-laporan">${T('Grafik harga per gram')}</h4>
    <section class="kartu kartu-grafik-emas">
      <div class="tab-grafik-emas" role="tablist">${[['jual', T('Harga Jual Emas')], ['beli', T('Harga Beli Emas')]].map(([k, label]) =>
        `<button type="button" role="tab" aria-selected="${k === GE.seri}" class="${k === GE.seri ? 'aktif' : ''}" data-aksi="seri-grafik-emas" data-seri="${k}">${label}</button>`).join('')}</div>
      <div id="grafik-emas" class="kotak-grafik-emas"><p class="info-kecil">${T('Memuat grafik…')}</p></div>
      <div class="rentang-grafik-emas">${RENTANG_GRAFIK_EMAS.map(([k, label]) =>
        `<button type="button" class="${k === GE.rentang ? 'aktif' : ''}" data-aksi="rentang-grafik-emas" data-rentang="${k}">${label}</button>`).join('')}</div>
    </section>`;
}

async function gambarGrafikEmas(platform) {
  const data = await muatGrafikEmas(platform);
  const el = $('#grafik-emas');
  if (!el || GE.platform !== platform) return;
  if (!data) { el.innerHTML = `<p class="info-kecil">${T('Grafik belum bisa dimuat. Periksa internet, lalu buka lagi.')}</p>`; return; }
  const hari = RENTANG_GRAFIK_EMAS.find(r => r[0] === GE.rentang)[2];
  const d = keTanggal(hariIni());
  d.setDate(d.getDate() - hari);
  const f = GE.seri === 'jual' ? 2 : 1;
  const titik = data.filter(r => r[0] >= tanggalIso(d) && r[f] > 0);
  GE.titik = titik;
  if (titik.length < 2) { el.innerHTML = `<p class="info-kecil">${T('Data harga {platform} belum cukup untuk grafik.', { platform: namaPlatformEmas(platform) })}</p>`; return; }
  el.innerHTML = htmlGrafikEmas(titik, f, hari, data[0][0]);
}

function htmlGrafikEmas(titik, f, hari, awalData) {
  const W = 340, H = 170, kiri = 8, kanan = 8, atas = 10, bawah = 22;
  const nilai = titik.map(r => r[f]);
  const rendah = Math.min(...nilai), tinggi0 = Math.max(...nilai);
  const pad = Math.max((tinggi0 - rendah) * 0.12, tinggi0 * 0.002);
  const min = rendah - pad, maks = tinggi0 + pad;
  const lebar = W - kiri - kanan, tinggi = H - atas - bawah;
  const x = i => kiri + i / (titik.length - 1) * lebar;
  const y = v => atas + (1 - (v - min) / (maks - min)) * tinggi;
  Object.assign(GE, { kiri, lebar, W, atas, tinggi, min, maks, f });
  const p = titik.map((r, i) => [x(i), y(r[f])]);
  const jalur = jalurHalus(p);
  const area = `${jalur} L${p[p.length - 1][0]},${atas + tinggi} L${p[0][0]},${atas + tinggi} Z`;
  const grid = [0, 0.25, 0.5, 0.75, 1].map(k => `<line class="grid-emas" x1="${kiri}" x2="${W - kanan}" y1="${atas + k * tinggi}" y2="${atas + k * tinggi}"/>`).join('');
  const label = [0, Math.round((titik.length - 1) / 3), Math.round((titik.length - 1) * 2 / 3), titik.length - 1].map((i, n) =>
    `<text class="sumbu" x="${x(i)}" y="${H - 5}" text-anchor="${n === 0 ? 'start' : n === 3 ? 'end' : 'middle'}">${esc(tanggalSumbuEmas(titik[i][0], hari))}</text>`).join('');
  const akhir = titik.length - 1;
  const awal = titik[0][f], kini = titik[akhir][f], s = kini - awal, persen = Math.round(s / awal * 1000) / 10;
  const kurang = awalData > tanggalIso(new Date(Date.now() - (hari - 5) * 864e5));
  return `<div class="bilah-grafik-emas" id="info-grafik-emas">${infoTitikEmas(akhir)}</div>
    <svg class="grafik grafik-emas" viewBox="0 0 ${W} ${H}" role="img" aria-label="${GE.seri === 'jual' ? T('Grafik harga jual emas') : T('Grafik harga beli emas')}">
      <defs><linearGradient id="isi-grafik-emas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--primary)" stop-opacity=".32"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>
      ${grid}<path class="area-emas" d="${area}"/><path class="garis garis-emas" d="${jalur}" pathLength="1"/>${label}
      <line class="penanda-emas" id="penanda-emas" x1="${x(akhir)}" x2="${x(akhir)}" y1="${atas}" y2="${atas + tinggi}"/>
      <circle class="titik-emas" id="titik-emas" cx="${x(akhir)}" cy="${y(kini)}" r="4.5"/>
    </svg>
    <p class="ubah-grafik-emas"><span>${T('Perubahan {rentang}', { rentang: RENTANG_GRAFIK_EMAS.find(r => r[0] === GE.rentang)[1].toLowerCase() })}</span>
      <b class="${s > 0 ? 'masuk' : s < 0 ? 'keluar' : ''}">${s > 0 ? '▲ +' : s < 0 ? '▼ −' : ''}${rp(Math.abs(s))} (${Math.abs(persen).toLocaleString(LOKAL)}%)</b></p>
    ${kurang ? `<p class="info-kecil" style="text-align:left;margin:4px 0 0">${T('Data harga tersedia sejak {tgl}.', { tgl: esc(tanggalPendek(awalData)) })}</p>` : ''}`;
}

/** Label sumbu waktu: "27 Nov" (rentang pendek) atau "Nov 26" (1 tahun). */
function tanggalSumbuEmas(tgl, hari) {
  const d = keTanggal(tgl);
  return hari > 120 ? d.toLocaleDateString(LOKAL, { month: 'short', year: '2-digit' }) : d.toLocaleDateString(LOKAL, { day: 'numeric', month: 'short' });
}

function infoTitikEmas(i) {
  const r = GE.titik[i];
  if (!r) return '';
  const tgl = keTanggal(r[0]).toLocaleDateString(LOKAL, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  return `<span>${esc(tgl)}</span><b>${T('{harga}/gram', { harga: rp(r[GE.f || 2]) })}</b>`;
}

/** Sentuh / geser / arahkan kursor di grafik: penanda pindah ke hari terdekat dan harganya tampil di bilah atas. */
function sorotGrafikEmas(e) {
  const svgEl = e.target.closest && e.target.closest('.grafik-emas');
  if (!svgEl || GE.titik.length < 2) return;
  const r = svgEl.getBoundingClientRect();
  const px = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * GE.W;
  const i = Math.max(0, Math.min(GE.titik.length - 1, Math.round((px - GE.kiri) / GE.lebar * (GE.titik.length - 1))));
  const xi = GE.kiri + i / (GE.titik.length - 1) * GE.lebar;
  const yi = GE.atas + (1 - (GE.titik[i][GE.f] - GE.min) / (GE.maks - GE.min)) * GE.tinggi;
  const garis = $('#penanda-emas'), titik = $('#titik-emas');
  if (garis) { garis.setAttribute('x1', xi); garis.setAttribute('x2', xi); }
  if (titik) { titik.setAttribute('cx', xi); titik.setAttribute('cy', yi); }
  const info = $('#info-grafik-emas');
  if (info) info.innerHTML = infoTitikEmas(i);
}
document.addEventListener('pointermove', sorotGrafikEmas, { passive: true });
document.addEventListener('pointerdown', sorotGrafikEmas, { passive: true });
document.addEventListener('touchmove', sorotGrafikEmas, { passive: true });

Object.assign(AKSI, {
  'rentang-grafik-emas': el => {
    GE.rentang = el.dataset.rentang;
    document.querySelectorAll('.rentang-grafik-emas button').forEach(b => b.classList.toggle('aktif', b === el));
    gambarGrafikEmas(GE.platform);
  },
  'seri-grafik-emas': el => {
    GE.seri = el.dataset.seri;
    document.querySelectorAll('.tab-grafik-emas button').forEach(b => { b.classList.toggle('aktif', b === el); b.setAttribute('aria-selected', b === el); });
    gambarGrafikEmas(GE.platform);
  },
});

// ---------- Riwayat harga barang (dari struk yang difoto di aplikasi atau dikirim ke bot) ----------

IKON.harga = '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>';
PINTASAN.harga = ['harga', T('Harga barang'), 'riwayat-harga'];
FITUR.push(['🏷️', T('Riwayat harga barang'), 'harga barang struk termurah naik turun bandingkan toko belanja price history compare', 'riwayat-harga']);

let HARGA = null;        // [{ tanggal, toko, nama, harga, jumlah, idTrx, oleh }] terbaru dulu; null = belum dimuat
let hargaBuku = '';      // buku (ID spreadsheet) asal HARGA
/** HARGA milik buku yang sedang dibuka (pindah buku → dikosongkan dulu). */
function hargaBukuIni() {
  if (hargaBuku !== ((S.data && S.data.spreadsheetId) || '')) HARGA = null;
  return HARGA;
}
let janjiHarga = null;
let cariHarga = '';

/**
 * Dimuat saat dibutuhkan saja (sheet Harga bisa panjang). db.js menyimpan salinan 60 detik per buku dan
 * membuangnya begitu ada struk baru tercatat, jadi memanggil ini berulang kali tetap murah.
 * HARGA dipakai untuk menggambar seketika; gagal (offline, dsb.) → HARGA tidak berubah.
 */
function muatRiwayatHarga(segar) {
  if (!janjiHarga) {
    const buku = (S.data && S.data.spreadsheetId) || '';
    janjiHarga = api('riwayatHarga', !!segar).then(d => { HARGA = d; hargaBuku = buku; return d; }, () => hargaBukuIni()).finally(() => { janjiHarga = null; });
  }
  return janjiHarga;
}

/** Nama barang dibandingkan tanpa beda huruf besar-kecil & tanda baca ("Minyak Bimoli 2L" = "MINYAK BIMOLI, 2L"). */
const kunciBarang = n => String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const semuaKapital = s => /[A-Z]/.test(s) && s === s.toUpperCase();

/** Kelompok per barang, urut dari yang terakhir dibeli: [{ nama, kunci, beli: [baris…] (terbaru dulu) }]. */
function kelompokHarga(daftar) {
  const per = new Map();
  (daftar || []).forEach(x => {
    const k = kunciBarang(x.nama);
    if (!k) return;
    if (!per.has(k)) per.set(k, { nama: x.nama, kunci: k, beli: [] });
    const g = per.get(k);
    if (semuaKapital(g.nama) && !semuaKapital(x.nama)) g.nama = x.nama; // "MINYAK BIMOLI 2L" → "Minyak Bimoli 2L"
    g.beli.push(x);
  });
  return [...per.values()];
}

/** Pembelian sebelumnya untuk barang yang sama (bukan dari transaksi ini), untuk perbandingan. */
function hargaSebelumnya(nama, tanggal, idTrx) {
  const k = kunciBarang(nama);
  return (HARGA || []).find(x => x.idTrx !== idTrx && kunciBarang(x.nama) === k && x.tanggal <= tanggal) || null;
}

/** "▲ Rp2.500" / "▼ Rp1.000" / "" dibanding harga sebelumnya. */
function htmlUbahHarga(baru, lama) {
  if (!lama || lama === baru) return '';
  const naik = baru > lama;
  return `<span class="harga-ubah ${naik ? 'naik' : 'turun'}">${naik ? '▲' : '▼'} ${rp(Math.abs(baru - lama))}</span>`;
}

const teksJumlahBarang = j => (j === 1 ? '' : (Math.round(j * 1000) / 1000).toLocaleString(LOKAL) + ' × ');

function bukaRiwayatHarga(q) {
  if (typeof q === 'string') cariHarga = q;
  bukaSheet(T('Riwayat harga barang'), `
    <p class="info-kecil" style="text-align:left;margin-top:0">${T('Barang & harga dari struk yang difoto, di aplikasi maupun lewat bot Telegram. Ketuk barang untuk melihat semua pembeliannya.')}</p>
    <input class="field" id="cari-harga" type="search" enterkeyhint="search" autocomplete="off" placeholder="${T('Cari barang atau toko, mis. minyak')}" value="${esc(cariHarga)}">
    <div id="daftar-harga">${hargaBukuIni() ? htmlDaftarHarga() : KERANGKA_DAFTAR}</div>`);
  muatRiwayatHarga(true).then(() => { if ($('#daftar-harga')) $('#daftar-harga').innerHTML = htmlDaftarHarga(); });
}

function htmlDaftarHarga() {
  if (!HARGA) return `<p class="kosong"><span>📡</span>${T('Riwayat harga belum bisa dimuat. Periksa sinyal, lalu buka lagi.')}</p>`;
  if (!HARGA.length) {
    return `<p class="kosong"><span>🏷️</span>${T('Belum ada riwayat harga.')}<br><small>${(S.data.kunciGemini || []).length
      ? T('Foto struk belanja (di aplikasi atau kirim ke bot Telegram); barang & harganya otomatis tercatat di sini.')
      : T('Aktifkan AI di ⚙️ → Fitur AI (Gemini), lalu foto struk belanja; barang & harganya otomatis tercatat di sini.')}</small></p>`;
  }
  const kata = kunciBarang(cariHarga).split(' ').filter(Boolean);
  const grup = kelompokHarga(HARGA).filter(g => kata.every(k => (g.kunci + ' ' + kunciBarang(g.beli.map(x => x.toko).join(' '))).includes(k)));
  if (!grup.length) return `<p class="kosong"><span>🔍</span>${T('Tidak ada barang yang cocok dengan "{cari}".', { cari: esc(cariHarga) })}</p>`;
  const tampil = grup.slice(0, 80);
  return tampil.map(g => {
    const [akhir, lalu] = g.beli;
    const murah = g.beli.reduce((a, x) => (x.harga < a.harga ? x : a));
    const rata = Math.round(g.beli.reduce((a, x) => a + x.harga, 0) / g.beli.length);
    // Harga terakhir per toko: tempat belanja mana yang biasanya lebih murah.
    const perToko = [];
    g.beli.forEach(x => { if (x.toko && !perToko.some(p => p.toko.toLowerCase() === x.toko.toLowerCase())) perToko.push(x); });
    perToko.sort((a, b) => a.harga - b.harga);
    return `<details class="barang-harga">
      <summary>
        <span class="isi"><b>${esc(g.nama)}</b><small>${T('Terakhir {harga}', { harga: rp(akhir.harga) })}${akhir.toko ? ' · ' + esc(akhir.toko) : ''} · ${esc(tanggalPendek(akhir.tanggal))}</small></span>
        ${htmlUbahHarga(akhir.harga, lalu && lalu.harga)}
      </summary>
      <div class="barang-harga-isi">
        ${g.beli.length > 1 ? `
          <div class="baris-rincian"><span>${T('Termurah')}</span><b>${rp(murah.harga)}${murah.toko ? ' · ' + esc(murah.toko) : ''}</b></div>
          <div class="baris-rincian"><span>${T('Rata-rata ({n}× beli)', { n: g.beli.length })}</span><b>${rp(rata)}</b></div>` : ''}
        ${perToko.length > 1 ? `<h4 class="judul-kecil">${T('Harga terakhir per toko')}</h4>${perToko.map(x =>
          `<div class="baris-rincian"><span>${esc(x.toko)} <small>· ${esc(tanggalPendek(x.tanggal))}</small></span><b>${rp(x.harga)}</b></div>`).join('')}` : ''}
        <h4 class="judul-kecil">${T('Semua pembelian')}</h4>
        ${g.beli.slice(0, 30).map(x => `<div class="baris-rincian"><span>${esc(tanggalPendek(x.tanggal))}${x.toko ? ' · ' + esc(x.toko) : ''}</span>
          <b>${teksJumlahBarang(x.jumlah)}${rp(x.harga)}</b></div>`).join('')}
      </div>
    </details>`;
  }).join('') + (grup.length > tampil.length ? `<p class="info-kecil">${T('Menampilkan {n} dari {total} barang. Ketik nama barang untuk mencari.', { n: tampil.length, total: grup.length })}</p>` : '');
}

/** Daftar barang transaksi ini (dari struk), dengan perbandingan ke pembelian sebelumnya. */
function htmlBarangTrx(t) {
  const barang = (HARGA || []).filter(x => x.idTrx === t.id);
  if (!barang.length) return '';
  return `<h4 class="judul-kecil">${T('Barang di struk')}</h4>
    <div class="kartu-detail">${barang.map(x => {
      const lalu = hargaSebelumnya(x.nama, x.tanggal, t.id);
      return `<button type="button" class="baris-rincian baris-barang" data-aksi="riwayat-harga" data-cari="${esc(x.nama)}">
        <span>${esc(x.nama)}${lalu && lalu.harga !== x.harga ? `<small>${T('sebelumnya {harga}', { harga: rp(lalu.harga) })}${lalu.toko ? ' · ' + esc(lalu.toko) : ''}</small>` : ''}</span>
        <b>${teksJumlahBarang(x.jumlah)}${rp(x.harga)} ${htmlUbahHarga(x.harga, lalu && lalu.harga)}</b>
      </button>`;
    }).join('')}</div>`;
}

/** Ringkasan barang hasil baca struk di form (sebelum disimpan): yang harganya berubah dari pembelian terakhir. */
function htmlBarangStruk(h) {
  const barang = (h && h.barang) || [];
  if (!barang.length) return '';
  const tgl = (F && F.tanggal) || hariIni();
  const berubah = barang.map(x => ({ x, lalu: hargaSebelumnya(x.nama, tgl, '') })).filter(b => b.lalu && b.lalu.harga !== b.x.harga);
  return `<details class="barang-struk">
    <summary>🏷️ ${T('{n} barang terbaca · masuk riwayat harga', { n: barang.length })}${berubah.length ? ' · ' + T('{n} berubah harga', { n: berubah.length }) : ''}</summary>
    ${barang.map(x => {
      const lalu = hargaSebelumnya(x.nama, tgl, '');
      return `<div class="baris-rincian"><span>${esc(x.nama)}${lalu && lalu.harga !== x.harga ? `<small>${T('terakhir {harga}', { harga: rp(lalu.harga) })}${lalu.toko ? ' · ' + esc(lalu.toko) : ''}</small>` : ''}</span>
        <b>${teksJumlahBarang(x.jumlah)}${rp(x.harga)} ${htmlUbahHarga(x.harga, lalu && lalu.harga)}</b></div>`;
    }).join('')}
  </details>`;
}

Object.assign(AKSI, {
  'riwayat-harga': el => bukaRiwayatHarga(el && el.dataset.cari != null ? el.dataset.cari : ''),
});
document.addEventListener('input', e => {
  if (e.target.id !== 'cari-harga') return;
  cariHarga = e.target.value;
  if ($('#daftar-harga') && HARGA) $('#daftar-harga').innerHTML = htmlDaftarHarga();
});

if (ukuranDipilih()) document.documentElement.dataset.ukuran = ukuranDipilih();
// Dimulai setelah semua skrip (termasuk muda.js yang menambah fitur ke AKSI, PINTASAN, render) selesai dimuat.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai);
else mulai();
