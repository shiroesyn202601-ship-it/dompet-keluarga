// Dompet Keluarga · Sholat & kiblat, gestur (kembali, geser, seret), suara, kilas balik, kartu konfirmasi suara/struk.
// Bagian dari aplikasi (dimuat berurutan di index.html: app.js → app-*.js → muda.js; semua berbagi lingkup global).

// ---------- Jadwal sholat & kiblat ----------

const NAMA_WAKTU = [['imsak', T('Imsak')], ['subuh', T('Subuh')], ['terbit', T('Terbit')], ['dzuhur', T('Dzuhur')], ['ashar', T('Ashar')], ['maghrib', T('Maghrib')], ['isya', T('Isya')]];
/** Nama arah mata angin dari SHOLAT.namaArah, diterjemahkan untuk tampilan. */
const NAMA_ARAH = {
  utara: T('utara'), 'timur laut': T('timur laut'), timur: T('timur'), tenggara: T('tenggara'),
  selatan: T('selatan'), 'barat daya': T('barat daya'), barat: T('barat'), 'barat laut': T('barat laut'),
};
const namaArahT = d => { const a = SHOLAT.namaArah(d); return NAMA_ARAH[a] || a; };
const WAKTU_SHOLAT = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
const bacaLokasi = () => { try { return JSON.parse(bacaHp('dk_lokasi')); } catch (e) { return null; } };
const jamMenit = m => String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0');
const zonaHp = () => -new Date().getTimezoneOffset() / 60;

function jadwalHari(lok, tanggal) {
  return SHOLAT.hitung(tanggal || new Date(), lok.lat, lok.lng, zonaHp());
}

/** Sholat berikutnya dari sekarang: { kunci, nama, menit (jam), sisa (menit) }; lewat Isya → Subuh besok. */
function sholatBerikut(lok) {
  const kini = new Date();
  const m = kini.getHours() * 60 + kini.getMinutes();
  const j = jadwalHari(lok);
  const k = WAKTU_SHOLAT.find(x => j[x] > m);
  if (k) return { kunci: k, nama: NAMA_WAKTU.find(n => n[0] === k)[1], menit: j[k], sisa: j[k] - m };
  const besok = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + 1);
  const jb = jadwalHari(lok, besok);
  return { kunci: 'subuh', nama: T('Subuh'), menit: jb.subuh, sisa: jb.subuh + 1440 - m };
}

const teksSisa = n => (n >= 60 ? T('{j} j {m} m lagi', { j: Math.floor(n / 60), m: n % 60 }) : T('{m} m lagi', { m: n % 60 }));

/** Kota terdekat dari koordinat (untuk nama lokasi GPS), kalau dalam 60 km. */
function kotaTerdekat(lat, lng) {
  let terbaik = null;
  SHOLAT.KOTA.forEach(([nama, a, b]) => {
    const km = Math.hypot((a - lat) * 111, (b - lng) * 111 * Math.cos(lat * Math.PI / 180));
    if (!terbaik || km < terbaik.km) terbaik = { nama, km };
  });
  return terbaik && terbaik.km < 60 ? terbaik.nama : '';
}

function bukaSholat() {
  bukaHalaman('sholat');
}

function viewSholat() {
  const kepala = `
    <div class="kepala kepala-kembali">
      <button class="tombol-ikon" data-aksi="tab" data-tab="beranda" aria-label="${T('Kembali')}">${svg('kembali')}</button>
      <h1>${T('Jadwal Sholat & Kiblat')}</h1>
    </div>`;
  const lok = bacaLokasi();
  if (!lok) {
    return kepala + `
    <section class="kartu halaman-sholat">
      <p style="margin-top:0">${T('Jadwal sholat dan arah kiblat dihitung dari lokasi Anda, langsung di HP (tanpa internet).')}</p>
      <div class="aksi-form" style="margin-bottom:14px"><button type="button" class="btn btn-utama" data-aksi="lokasi-gps">${T('📍 Pakai lokasi saya')}</button></div>
      ${pilihKota()}
    </section>`;
  }
  // Satu layar penuh tanpa scroll: jadwal ringkas di atas, kompas mengisi sisa tinggi layar.
  const j = jadwalHari(lok);
  const s = sholatBerikut(lok);
  const kiblat = SHOLAT.arahKiblat(lok.lat, lok.lng);
  const tanggal = new Date().toLocaleDateString(LOKAL, { weekday: 'long', day: 'numeric', month: 'long' });
  return `<div class="hal-sholat">${kepala}
    <div class="sholat-kepala">
      <div><small>${esc(tanggal)}</small><b>📍 ${esc(lok.nama)}</b><small id="status-lokasi" aria-live="polite"></small></div>
      <button type="button" class="chip" data-aksi="ganti-lokasi">${T('Ganti')}</button>
    </div>
    <div class="sholat-berikut">
      <div><small>${T('Berikutnya')}</small><b>${esc(s.nama)} · ${jamMenit(s.menit)}</b></div>
      <span data-sisa-sholat>${teksSisa(s.sisa)}</span>
    </div>
    <div class="jadwal-sholat">${WAKTU_SHOLAT.map(k => `
      <div class="${k === s.kunci ? 'berikut' : ''}"><span>${NAMA_WAKTU.find(n => n[0] === k)[1]}</span><b>${jamMenit(j[k])}</b></div>`).join('')}</div>
    <p class="sholat-pelengkap">${T('Imsak')} <b>${jamMenit(j.imsak)}</b> · ${T('Terbit')} <b>${jamMenit(j.terbit)}</b></p>
    <p class="sholat-pelengkap">${T("Metode Kemenag RI (Subuh 20°, Isya 18°, Ashar Syafi'i, ihtiyat 2 menit). Bisa berbeda 1–3 menit dengan jadwal masjid setempat.")}</p>

    <div class="area-kompas">${htmlKompas(kiblat)}${tombolKompas()}</div>
    <p class="teks-kiblat" id="teks-kiblat">${T('<b>Kiblat {derajat}°</b> dari utara', { derajat: Math.round(kiblat) })} · ${namaArahT(kiblat)}</p>
    <p class="sholat-pelengkap">${T('Letakkan HP mendatar dan jauhkan dari benda logam/magnet. Putar badan sampai 🕋 tepat di garis atas.')}</p>
  </div>`;
}

function pilihKota() {
  return `<div class="grup-form">
      <label class="label" for="pilih-kota">${T('Atau pilih kota terdekat')}</label>
      <select class="field" id="pilih-kota" data-pilih-kota>
        <option value="">${T('Pilih kota…')}</option>
        ${SHOLAT.KOTA.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join('')}
      </select>
    </div>`;
}

function simpanLokasi(lok) {
  cariLokasiKe++; // pilihan sendiri menang atas pencarian otomatis yang masih berjalan
  lokasiDipilih = true;
  tulisHp('dk_lokasi', JSON.stringify(lok));
  bukaSholat();
}

function lokasiDariGps(p) {
  const lat = p.coords.latitude, lng = p.coords.longitude;
  const kota = kotaTerdekat(lat, lng);
  return { nama: kota ? T('Sekitar {kota}', { kota }) : T('Lokasi Anda ({lat}, {lng})', { lat: lat.toFixed(2), lng: lng.toFixed(2) }), lat, lng };
}

let cariLokasiKe = 0;       // nomor pencarian terakhir; hasil pencarian yang lebih lama diabaikan
let lokasiDipilih = false;  // lokasi dipilih sendiri selama halaman ini terbuka: jangan ditimpa sampai halaman dibuka lagi
/**
 * Dipanggil tiap halaman Sholat dibuka (render) atau aplikasi kembali ke halaman itu: lokasi diperbarui di latar.
 * Jadwal dari lokasi terakhir tetap tampil sambil menunggu; kalau GPS gagal atau izin ditolak, lokasi terakhir dipakai.
 */
function perbaruiLokasiOtomatis(baruDibuka) {
  if (baruDibuka) lokasiDipilih = false;
  if (lokasiDipilih || !navigator.geolocation) return;
  const ke = ++cariLokasiKe;
  const status = teks => { const el = $('#status-lokasi'); if (el) el.textContent = teks; };
  status(T('Memperbarui lokasi…'));
  navigator.geolocation.getCurrentPosition(p => {
    if (ke !== cariLokasiKe) return;
    status('');
    const lama = bacaLokasi(), baru = lokasiDariGps(p);
    tulisHp('dk_lokasi', JSON.stringify(baru));
    // Bergeser kurang dari ±500 m tidak mengubah jadwal & arah kiblat: tidak perlu digambar ulang.
    const pindah = !lama || lama.nama !== baru.nama || Math.hypot(lama.lat - baru.lat, lama.lng - baru.lng) > 0.005;
    if (S.tab !== 'sholat' || !pindah) return;
    teksTengahTerakhir = ''; // tengah kompas digambar ulang
    render();
  }, err => {
    if (ke === cariLokasiKe) status(!bacaLokasi() ? '' : err.code === 1 ? T('Izin lokasi ditolak, memakai lokasi terakhir') : T('GPS tidak terbaca, memakai lokasi terakhir'));
  }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60 * 1000 });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && S.tab === 'sholat' && S.data) perbaruiLokasiOtomatis(false);
});

// Kompas: arah HP dari sensor. Android (Chrome): deviceorientationabsolute; iPhone: webkitCompassHeading (perlu izin).
/**
 * Kompas kiblat. Piringan (skala, U/T/S/B, penanda 🕋) berputar mengikuti arah HP; huruf & 🕋 diputar balik supaya
 * tetap tegak. Segitiga di atas = arah depan HP. Busur di tepi = sisa putaran menuju kiblat.
 * Nilai sensor dihaluskan & dianimasikan per frame, dan tidak melompat saat melewati 359° → 0°.
 */
function htmlKompas(kiblat) {
  const huruf = [[T('U||kompas'), 0, 'u'], [T('T||kompas'), 90, ''], [T('S||kompas'), 180, ''], [T('B||kompas'), 270, '']];
  return `<div class="kompas ${statusKompas === 'aktif' ? 'hidup' : ''}" id="kompas" style="--kiblat:${kiblat.toFixed(1)}deg;--hp:${tampilHp.toFixed(1)}deg">
      <div class="kompas-riak" aria-hidden="true"><i></i><i></i></div>
      <div class="kompas-cahaya" aria-hidden="true"></div>
      <div class="kompas-piringan" id="kompas-piringan">
        <div class="kompas-skala"></div>
        ${huruf.map(([h, d, c]) => `<div class="kompas-sudut" style="--a:${d}deg"><span class="mata-angin ${c}">${h}</span></div>`).join('')}
        <div class="kompas-sudut kompas-kiblat" style="--a:var(--kiblat)"><i class="garis-kiblat"></i><span class="ikon-kabah">🕋</span></div>
      </div>
      <div class="kompas-busur" aria-hidden="true"></div>
      <div class="penanda-atas" aria-hidden="true"></div>
      <div class="kompas-tengah" id="kompas-tengah" aria-live="polite">${isiTengahKompas(kiblat, null)}</div>
    </div>`;
}

function isiTengahKompas(kiblat, selisih) {
  if (selisih == null) return `<b>${Math.round(kiblat)}°</b><small>${namaArahT(kiblat)}</small>`;
  if (statusPas) return '<b class="cek">✓</b><small>' + T('Menghadap kiblat') + '</small>';
  return `<b>${Math.round(Math.abs(selisih))}°</b><small>${selisih > 0 ? T('putar ke kanan ↻') : T('putar ke kiri ↺')}</small>`;
}

// Tombol melayang di atas kompas & hilang saat kompas menyala.
// Status: 'mati' → 'menunggu' (izin diberikan, belum ada data sensor) → 'aktif'; 'tidak-ada' kalau sensor tak pernah mengirim data.
let statusKompas = 'mati';
let jenisKompas = '';
let statusPas = false;
let targetHp = 0;   // arah HP dari sensor, tidak "dibungkus" ke 0–360 supaya animasi tidak berputar balik
let tampilHp = 0;   // arah yang sedang digambar (mengejar targetHp)
let adaDataHp = false;
let frameKompas = 0;
let teksTengahTerakhir = '';
const LABEL_KOMPAS = {
  mati: T('🧭 Aktifkan kompas'),
  menunggu: T('⏳ Menunggu sensor kompas…'),
  aktif: T('🧭 Kompas aktif'),
  'tidak-ada': T('⚠️ HP ini tidak punya sensor kompas'),
};
function tombolKompas() {
  return `<button type="button" class="tombol-kompas ${statusKompas}" data-aksi="kompas" id="tombol-kompas"
    ${statusKompas === 'aktif' ? 'hidden' : ''}>${LABEL_KOMPAS[statusKompas]}</button>`;
}
function aturStatusKompas(st) {
  statusKompas = st;
  const t = $('#tombol-kompas');
  if (t) t.outerHTML = tombolKompas();
  const k = $('#kompas');
  if (k) k.classList.toggle('hidup', st === 'aktif');
}

function terimaArahHp(arah) {
  if (statusKompas === 'menunggu') aturStatusKompas('aktif');
  if (statusKompas !== 'aktif') return;
  if (!adaDataHp) { targetHp = tampilHp = arah; adaDataHp = true; }
  targetHp += ((arah - targetHp) % 360 + 540) % 360 - 180; // jalur terpendek ke arah baru
  if (!frameKompas) frameKompas = requestAnimationFrame(gambarKompas);
}

function gambarKompas() {
  frameKompas = 0;
  const kompas = $('#kompas');
  if (!kompas || statusKompas !== 'aktif') return;
  const sisa = targetHp - tampilHp;
  tampilHp = Math.abs(sisa) < 0.05 ? targetHp : tampilHp + sisa * 0.2; // pelembut gerak
  kompas.style.setProperty('--hp', tampilHp.toFixed(2) + 'deg');

  const kiblat = parseFloat(kompas.style.getPropertyValue('--kiblat')) || 0;
  const selisih = ((kiblat - tampilHp) % 360 + 540) % 360 - 180; // + = putar ke kanan
  const jarak = Math.abs(selisih);
  // Histeresis: masuk "pas" di bawah 3°, keluar baru di atas 6°, supaya tidak berkedip saat tangan bergetar.
  const pas = statusPas ? jarak < 6 : jarak < 3;
  if (pas && !statusPas && navigator.vibrate) navigator.vibrate([40, 60, 40]);
  statusPas = pas;
  kompas.classList.toggle('pas', pas);
  kompas.classList.toggle('dekat', !pas && jarak < 20);
  kompas.style.setProperty('--busur-mulai', (selisih < 0 ? selisih : 0).toFixed(2) + 'deg');
  kompas.style.setProperty('--busur', jarak.toFixed(2) + 'deg');
  const tengah = $('#kompas-tengah');
  const teks = isiTengahKompas(kiblat, selisih);
  if (tengah && teks !== teksTengahTerakhir) { tengah.innerHTML = teks; teksTengahTerakhir = teks; }
  if (tampilHp !== targetHp) frameKompas = requestAnimationFrame(gambarKompas);
}

function saatOrientasi(e) {
  if (typeof e.webkitCompassHeading === 'number') return terimaArahHp(e.webkitCompassHeading);
  if (e.absolute && typeof e.alpha === 'number') terimaArahHp(360 - e.alpha);
}

async function nyalakanKompas() {
  if (statusKompas === 'aktif' || statusKompas === 'menunggu') return matikanKompas();
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      if (await DeviceOrientationEvent.requestPermission() !== 'granted') return toast(T('Izin sensor arah ditolak.'), true);
    }
  } catch (e) { return toast(T('Sensor arah tidak bisa diakses.'), true); }
  jenisKompas = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  adaDataHp = false;
  window.addEventListener(jenisKompas, saatOrientasi);
  aturStatusKompas('menunggu');
  setTimeout(() => {
    if (statusKompas !== 'menunggu') return;
    window.removeEventListener(jenisKompas, saatOrientasi);
    aturStatusKompas('tidak-ada');
    toast(T('Sensor kompas tidak terbaca. Pakai derajat di atas dengan kompas biasa.'), true);
  }, 3000);
}

/** Matikan kompas & kembalikan tampilan ke arah utara di atas (dipanggil juga saat meninggalkan halaman). */
function matikanKompas() {
  if (jenisKompas) window.removeEventListener(jenisKompas, saatOrientasi);
  jenisKompas = '';
  statusPas = false;
  adaDataHp = false;
  targetHp = tampilHp = 0;
  teksTengahTerakhir = '';
  if (frameKompas) cancelAnimationFrame(frameKompas);
  frameKompas = 0;
  const k = $('#kompas');
  if (k) {
    k.classList.remove('pas', 'dekat');
    k.style.setProperty('--hp', '0deg');
    k.style.setProperty('--busur', '0deg');
    const kiblat = parseFloat(k.style.getPropertyValue('--kiblat')) || 0;
    const tengah = $('#kompas-tengah');
    if (tengah) tengah.innerHTML = isiTengahKompas(kiblat, null);
  }
  aturStatusKompas('mati');
}

// Hitung mundur sholat di halaman jadwal, tiap 30 detik.
setInterval(() => {
  const lok = bacaLokasi();
  const el = document.querySelectorAll('[data-sisa-sholat]');
  if (!lok || !el.length) return;
  const s = sholatBerikut(lok);
  el.forEach(x => { x.textContent = teksSisa(s.sisa); });
}, 30000);

document.addEventListener('change', e => {
  if (!e.target.matches('[data-pilih-kota]') || e.target.value === '') return;
  const [nama, lat, lng] = SHOLAT.KOTA[Number(e.target.value)];
  simpanLokasi({ nama, lat, lng });
});

Object.assign(AKSI, {
  'kalender': () => bukaKalender(),
  'kal-tgl': el => {
    S.kal.pilih = el.dataset.tgl;
    S.kal.bulan = el.dataset.tgl.slice(0, 7);
    renderKalender();
  },
  'kal-bulan': el => gantiBulanKalender(Number(el.dataset.geser)),
  // ＋ Catatan: pilih dulu catatan di tanggal terpilih atau tanpa tanggal.
  'tambah-catatan': () => {
    const tgl = (S.kal && S.kal.pilih) || hariIni();
    bukaSheet(T('Catatan baru'), `<div class="pilih-jenis-catatan">
      <button type="button" class="baris" data-aksi="catatan-baru" data-tgl="${tgl}">
        <span class="ikon-bulat">📅</span><span class="isi"><b>${esc(keteranganHari(tgl))}</b><small>${T('Bisa diingatkan & diulang')}</small></span><span class="panah">${svg('maju')}</span></button>
      <button type="button" class="baris" data-aksi="catatan-baru" data-tgl="">
        <span class="ikon-bulat">📌</span><span class="isi"><b>${T('Tanpa tanggal')}</b><small>${T('Mis. daftar belanja atau ide')}</small></span><span class="panah">${svg('maju')}</span></button>
    </div>`);
  },
  'catatan-baru': el => bukaFormCatatan(null, el.dataset.tgl),
  'c-tanpa-tanggal': () => jadikanCatatanTanpaTanggal(),
  'ubah-catatan': el => {
    const c = daftarCatatan().find(x => x.id === el.dataset.id);
    if (c) bukaFormCatatan(c);
  },
  'c-pengingat': el => {
    const on = S.formCatatan.pengingat = !S.formCatatan.pengingat;
    el.setAttribute('aria-checked', on);
    el.classList.toggle('nyala', on);
    el.textContent = on ? T('🔔 Ingatkan') : T('🔕 Ingatkan');
  },
  'c-warna': el => { // ketuk = warna berikutnya
    const i = WARNA_CATATAN.findIndex(w => w[0] === S.formCatatan.warna);
    S.formCatatan.warna = WARNA_CATATAN[(i + 1) % WARNA_CATATAN.length][0];
    el.setAttribute('aria-label', T('Ganti warna (sekarang {warna})', { warna: NAMA_WARNA[S.formCatatan.warna] || S.formCatatan.warna }));
    const f = $('.form-catatan');
    if (f) f.style.setProperty('--w', warnaCatatan(S.formCatatan.warna));
  },
  'c-sematkan': el => {
    const on = S.formCatatan.sematkan = !S.formCatatan.sematkan;
    el.setAttribute('aria-checked', on);
    el.classList.toggle('nyala', on);
  },
  // Arsipkan / keluarkan dari arsip dari form: perubahan terakhir disimpan dulu, lalu status arsipnya diubah.
  'c-arsip': () => {
    const { id, arsip } = S.formCatatan;
    bukaKalender('');
    aturDiPapan(id, { arsip: !arsip }, arsip ? T('Catatan dikeluarkan dari arsip') : T('Catatan diarsipkan'));
  },
  'mode-catatan': el => {
    aturModeCatatan(el.dataset.mode);
    S.lihatArsip = false;
    render();
  },
  'papan-baru': el => bukaFormCatatan(null, '', el.dataset.jenis),
  'papan-sematkan': el => {
    const c = daftarCatatan().find(x => x.id === el.dataset.id);
    if (c) aturDiPapan(c.id, { sematkan: !c.sematkan });
  },
  'papan-arsip': el => aturDiPapan(el.dataset.id, { arsip: el.dataset.v !== '0' }, el.dataset.v !== '0' ? T('Catatan diarsipkan') : T('Catatan dikeluarkan dari arsip')),
  'papan-arsip-urung': () => {
    $('#toast').hidden = true;
    if (arsipTerakhir) aturDiPapan(arsipTerakhir, { arsip: false });
    arsipTerakhir = '';
  },
  'papan-arsip-buka': () => { S.lihatArsip = true; render(); window.scrollTo(0, 0); },
  'papan-arsip-tutup': () => { S.lihatArsip = false; render(); },
  'hapus-catatan': async el => {
    const f = S.formCatatan, { id, tanggal } = f;
    hentikanDikte();
    clearTimeout(timerSimpanCatatan);
    f.dihapus = true; // ketikan terakhir tidak disimpan lagi
    el.disabled = true;
    if (mengirimCatatan) await mengirimCatatan; // kiriman yang sedang jalan jangan sampai memunculkan lagi catatan yang dihapus
    el.disabled = false;
    const antre = catatanTertunda().find(x => x.id === id);
    const lupakan = () => {
      buangAntreanCatatan(x => x.id === id);
      catatanTerkirim = catatanTerkirim.filter(t => t.x.id !== id);
      S.data.catatan = daftarCatatan().filter(c => c.id !== id);
      tulisLokal('data', S.data);
      buangDrafCatatan(id);
    };
    if (antre && antre.baru) { // belum pernah sampai ke spreadsheet: cukup dibuang dari HP
      lupakan();
      toast(T('Catatan dihapus'));
      return bukaKalender(tanggal);
    }
    buangAntreanCatatan(x => x.id === id);
    const ok = await kirim(el, 'hapusCatatan', [id], baris => {
      catatanTerhapus = baris;
      toast(T('Catatan dihapus'), false, { label: T('Urungkan'), aksi: 'urungkan-catatan' });
    });
    if (ok) { lupakan(); return bukaKalender(tanggal); }
    f.dihapus = false;
    if (antre) antreCatatan(antre); // gagal dihapus: perubahannya tetap dikirim nanti
  },
  'urungkan-catatan': el => {
    const baris = catatanTerhapus;
    catatanTerhapus = null;
    $('#toast').hidden = true;
    if (baris) kirim(el, 'kembalikanCatatan', [baris], T('Catatan dikembalikan'));
  },
  'ingat-ok': el => { tutupPengingat(el.dataset.id, el.dataset.tgl, 'ok'); setTimeout(cekPengingat, 300); },
  'ingat-tunda': el => {
    tutupPengingat(el.dataset.id, el.dataset.tgl, 'tunda:' + geserHari(hariIni(), 1));
    toast(T('Diingatkan lagi besok'));
    setTimeout(cekPengingat, 300);
  },
  'ingat-lihat': el => { tutupPengingat('', '', ''); pengingatDilewatiHari = hariIni(); bukaKalender(el.dataset.tgl); },
  'sholat': () => bukaSholat(),
  'ganti-lokasi': () => bukaSheet(T('Lokasi jadwal sholat'), `
    <div class="aksi-form" style="margin:0 0 14px"><button type="button" class="btn btn-utama" data-aksi="lokasi-gps">${T('📍 Pakai lokasi saya sekarang')}</button></div>
    ${pilihKota()}`),
  'lokasi-gps': el => {
    if (!navigator.geolocation) return toast(T('HP ini tidak mendukung lokasi. Pilih kota di bawah.'), true);
    el.disabled = true;
    el.textContent = T('📍 Mencari lokasi…');
    navigator.geolocation.getCurrentPosition(p => {
      simpanLokasi(lokasiDariGps(p));
    }, err => {
      el.disabled = false;
      el.textContent = T('📍 Pakai lokasi saya');
      toast(err.code === 1 ? T('Izin lokasi ditolak. Pilih kota terdekat di bawah.') : T('Lokasi tidak ditemukan. Pilih kota terdekat di bawah.'), true);
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 });
  },
  'kompas': () => nyalakanKompas(),
});

// Pengingat dicek setelah tampilan pertama, setelah PIN dibuka, dan saat aplikasi dibuka lagi (bisa sudah ganti hari).
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') setTimeout(cekPengingat, 600);
});

// ---------- Tombol kembali (Android) ----------
// Satu entri riwayat "penjaga" selalu dipasang di atas halaman, supaya tombol kembali tidak langsung
// menutup aplikasi. Saat ditekan: tutup dialog/form → kembali ke Beranda → di Beranda harus ditekan
// 2× dalam JEDA_KELUAR_MS untuk keluar.

// Posisi gulir diatur aplikasi sendiri. Kalau dipulihkan browser, menutup dialog dengan tombol kembali ikut melempar halaman ke posisi lama (di Laporan: ke tab pertama).
const gulirSendiri = () => { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; };
gulirSendiri();
let gulirTerakhir = scrollY; // dicatat dari kejadian gulir, jadi saat popstate isinya masih posisi sebelum browser sempat melompat
addEventListener('scroll', () => { gulirTerakhir = scrollY; }, { passive: true });
/** Dialog ditutup dengan tombol kembali: halaman di bawahnya tetap di tempatnya, walau entri riwayatnya dibuat sebelum aturan di atas berlaku (mis. aplikasi baru memperbarui diri). */
function tahanGulir(y) {
  const tab = S.tab, balik = () => { if (S.tab === tab && Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); };
  balik();
  requestAnimationFrame(() => { balik(); requestAnimationFrame(balik); });
}
const JEDA_KELUAR_MS = 2000;
let adaPenjaga = !!(history.state && history.state.dkJaga); // halaman dimuat ulang: penjaganya masih ada
let timerPenjaga = 0;

function pasangPenjaga() {
  clearTimeout(timerPenjaga);
  if (adaPenjaga) return;
  history.pushState({ dkJaga: 1 }, '');
  adaPenjaga = true;
}

/** Menutup lapisan paling atas yang boleh ditutup dengan tombol kembali; true kalau ada yang ditutup. */
function tutupLapisanAtas() {
  if (tutupLaciMenu()) return true;
  if (kilas) { tutupKilasBalik(); return true; }
  if (tutupFoto()) return true;
  if (tutupTur()) return true;
  if (S.pilih && $('#sheet').hidden) { S.pilih = null; render(); return true; }
  if ($('#tawaran-ai') && !$('#tawaran-ai').hidden) { AKSI['tawaran-ai-tidak'](); return true; }
  if ($('#ringkas-suara') && !$('#ringkas-suara').hidden) { tutupRingkasanSuara(); hasilSuara = null; return true; }
  if ($('#ingat') && !$('#ingat').hidden) {
    // Pengingat ditutup dengan tombol kembali: muncul lagi saat aplikasi dibuka besok / sesi berikutnya.
    tutupPengingat('', '', '');
    pengingatDilewatiHari = hariIni();
    return true;
  }
  if (!$('#tanya').hidden) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); // = Batal
    return true;
  }
  if (!$('#loading').hidden) return true; // sedang menyimpan: jangan diganggu
  if (!$('#sheet').hidden) {
    tutupSheet();
    return true;
  }
  return false;
}

window.addEventListener('popstate', e => {
  if (e.state && e.state.dkJaga) { adaPenjaga = true; return; } // maju lagi ke entri penjaga
  adaPenjaga = false;
  const letak = gulirTerakhir;
  gulirSendiri(); // aturan ini tersimpan per entri riwayat
  if (tutupLapisanAtas()) { tahanGulir(letak); return pasangPenjaga(); }
  if (S.tab === 'catatan-edit') { AKSI['keluar-catatan'](); return pasangPenjaga(); }
  if (S.tab === 'bandingkan' && KOMP.asal !== 'beranda' && $('#kunci').hidden && $('#sesi').hidden) { bukaHalaman(KOMP.asal); return pasangPenjaga(); }
  if (bukuUsaha() && INDUK_USAHA[S.tab] && $('#kunci').hidden && $('#sesi').hidden) { bukaHalaman(S.tab === 'pesanan-rinci' && S.asalPesanan ? S.asalPesanan : INDUK_USAHA[S.tab]); return pasangPenjaga(); }
  const bisaKeBeranda = S.data && !S.data.perluSetup && $('#kunci').hidden && $('#sesi').hidden && S.tab !== 'beranda';
  if (bisaKeBeranda) {
    S.tab = 'beranda';
    render();
    window.scrollTo(0, 0);
    return pasangPenjaga();
  }
  // Di Beranda: penjaga tidak dipasang dulu, jadi tekan kembali sekali lagi = keluar.
  toast(T('Tekan kembali sekali lagi untuk keluar'));
  timerPenjaga = setTimeout(pasangPenjaga, JEDA_KELUAR_MS);
});

// Chrome melewati (tidak berhenti di) entri riwayat yang dibuat sebelum pengguna menyentuh halaman,
// jadi penjaga baru dipasang setelah sentuhan pertama.
if (navigator.userActivation && navigator.userActivation.hasBeenActive) pasangPenjaga();
else document.addEventListener('pointerdown', function sentuhanPertama() {
  document.removeEventListener('pointerdown', sentuhanPertama);
  pasangPenjaga();
});

// ---------- Geser lembar ke bawah untuk menutup ----------
// Hanya dari garis pegangan & judul lembar, supaya tidak bentrok dengan menggulir isi form.

const geser = { awal: null, jarak: 0, waktu: 0 };
const panelSheet = () => $('#sheet .sheet-panel');

document.addEventListener('touchstart', e => {
  if (e.touches.length !== 1 || !e.target.closest('#sheet .grabber, #sheet .sheet-head') || e.target.closest('button')) return;
  geser.awal = e.touches[0].clientY;
  geser.jarak = 0;
  geser.waktu = Date.now();
  panelSheet().classList.add('ditarik');
  panelSheet().classList.remove('lepas');
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (geser.awal == null) return;
  geser.jarak = Math.max(0, e.touches[0].clientY - geser.awal);
  panelSheet().style.transform = `translate(-50%, ${geser.jarak}px)`;
}, { passive: true });

document.addEventListener('touchend', () => {
  if (geser.awal == null) return;
  const p = panelSheet();
  // Ditutup kalau digeser cukup jauh, atau dikibas cepat ke bawah.
  const kibas = geser.jarak > 40 && geser.jarak / Math.max(1, Date.now() - geser.waktu) > 0.6;
  const tutup = geser.jarak > Math.min(160, p.offsetHeight * 0.3) || kibas;
  geser.awal = null;
  p.classList.remove('ditarik');
  p.classList.add('lepas');
  p.style.transform = tutup ? 'translate(-50%, 100%)' : '';
  if (tutup) {
    setTimeout(() => {
      tutupSheet();
      p.classList.remove('lepas');
      p.style.transform = '';
    }, 200);
  }
});

// ---------- Getar singkat saat ada kesalahan (Android) ----------
const toastAsli = toast;
toast = function (pesan, error, tombol) { // eslint-disable-line no-func-assign
  if (error) { try { if (navigator.vibrate) navigator.vibrate([25, 40, 25]); } catch (e) { /* abaikan */ } }
  return toastAsli(pesan, error, tombol);
};

// Ketuk tanggal di kalender Laporan.
Object.assign(AKSI, { 'hari-laporan': el => pilihHariLaporan(el) });

// Pilihan tema (dropdown di Pengaturan).
document.addEventListener('change', e => {
  if (e.target.id === 'pilih-bahasa') gantiBahasa(e.target.value);
  if (e.target.id === 'pilih-gaya') { tulisHp('dk_gaya_ditawarkan', '1'); gantiGaya(e.target.value); }
  if (e.target.id === 'z-sumber') { tulisHp('dk_zakat_sumber', e.target.value); bukaZakat(); }
  if (e.target.id === 'pilih-tampilan') { aturTampilan(e.target.value); render(); }
  if (e.target.id === 'pilih-ukuran') { aturUkuran(e.target.value); render(); }
});

// ---------- Mencatat dengan suara ----------
// Tombol 🎤 di kotak "ketik cepat": ucapkan "bakso dua puluh lima ribu pakai gopay", teksnya diisi lalu
// dibaca sama seperti ketikan biasa. Hanya muncul kalau browser mendukung (Chrome Android, Safari iOS).

const PengenalSuara = window.SpeechRecognition || window.webkitSpeechRecognition;
let suaraAktif = null;

function pasangTombolSuara() {
  const kotak = document.querySelector('.ketik-cepat');
  if (!PengenalSuara || !kotak || kotak.querySelector('.tombol-suara')) return;
  kotak.classList.add('ada-suara');
  setTimeout(() => petunjukSekali('mic', kotak.querySelector('.tombol-suara'), T('🎤 Ketuk lalu ucapkan, mis. <i>"kemarin bakso 25 ribu pakai gopay"</i>')), 700);
  kotak.insertAdjacentHTML('beforeend', '<button type="button" class="tombol-suara" data-aksi="suara" aria-label="' + T('Catat dengan suara') + '">'
    + '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>');
}
// Form dirender ulang berkali-kali; tombol dipasang setiap kotak ketik cepat muncul.
new MutationObserver(pasangTombolSuara).observe(document.getElementById('sheet-isi'), { childList: true, subtree: true });

/**
 * Panel di bawah kotak ketik cepat selama mikrofon dipakai.
 * tahap: 'siap' (menyalakan mic) → 'dengar' (mic menyala, belum ada suara) → 'bicara' (suara tertangkap).
 */
function panelSuara(tahap, teks) {
  const kotak = document.querySelector('.ketik-cepat');
  if (!kotak) return;
  kotak.classList.toggle('sedang-dengar', !!tahap);
  const tombol = kotak.querySelector('.tombol-suara');
  if (tombol) {
    tombol.classList.toggle('dengar', !!tahap);
    tombol.setAttribute('aria-label', tahap ? T('Berhenti mendengarkan') : T('Catat dengan suara'));
  }
  let panel = document.getElementById('panel-suara');
  if (!tahap) { if (panel) panel.remove(); return; }
  if (!panel) {
    kotak.insertAdjacentHTML('afterend', `<div class="panel-suara" id="panel-suara">
        <div class="kepala-panel-suara" role="status" aria-live="polite">
          <div class="gelombang-suara" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
          <div class="teks-suara"><b></b><span></span></div>
          <button type="button" class="tombol-teks" data-aksi="suara">${T('Selesai')}</button>
        </div>
        <div class="contoh-suara">
          <small>${T('Susunan kalimat <i>(anjuran, tidak wajib)</i>')}</small>
          <ol class="susunan-suara">
            ${F && F.tipe === TIPE.TRANSFER ? `
            <li><b>${T('Berapa')}</b></li>
            <li><b>${T('Dari dompet')}</b><em>${T('boleh dilewati · dompet terpilih')}</em></li>
            <li><b>${T('Ke dompet')}</b></li>
            <li><b>${T('Biaya admin')}</b><em>${T('boleh dilewati · tanpa biaya')}</em></li>` : `
            <li><b>${T('Kapan')}</b><em>${T('boleh dilewati · hari ini')}</em></li>
            <li><b>${T('Untuk apa')}</b></li>
            <li><b>${T('Berapa')}</b></li>
            <li><b>${T('Uang dari mana')}</b><em>${T('boleh dilewati · dompet terpilih')}</em></li>`}
          </ol>
          <small>${T('Contoh yang bisa diucapkan <i>(ketuk untuk mencoba)</i>')}</small>
          <ul>${contohSuara().map(([kal, ket]) =>
            `<li><button type="button" data-aksi="contoh-suara" data-teks="${esc(kal)}"><span>“${esc(kal)}”</span><em>${esc(ket)}</em></button></li>`).join('')}</ul>
        </div>
      </div>`);
    panel = document.getElementById('panel-suara');
  }
  panel.dataset.tahap = tahap;
  panel.querySelector('b').textContent = tahap === 'siap' ? T('Menyalakan mikrofon…') : tahap === 'dengar' ? T('Mic menyala, silakan bicara') : T('Mendengarkan…');
  panel.querySelector('.teks-suara span').textContent = teks || (tahap === 'bicara' ? '' : T('Ucapkan transaksinya seperti mengobrol'));
}

/**
 * Contoh kalimat untuk input suara, memakai nama dompet milik pengguna supaya bisa langsung dicoba.
 * Hanya pola yang memang dikenali bacaKetikCepat: nominal angka/kata/rb/jt/slang, nama dompet, kata pemasukan.
 */
function contohSuara() {
  const dompet = dompetBiasa().map(w => w.nama);
  const nonTunai = dompet.filter(n => !/tunai|cash|dompet/i.test(n));
  const d1 = nonTunai[0] || dompet[0] || 'GoPay';
  const d2 = nonTunai[1] || dompet[1] || d1;
  const tunai = dompet.find(n => /tunai|cash/i.test(n)) || dompet[0] || 'tunai';
  if (F && F.tipe === TIPE.TRANSFER) {
    const ke = nonTunai.find(n => n !== d1 && /pay|ovo|dana|wallet/i.test(n)) || dompet.find(n => n !== d1) || (dompetTransfer().find(w => w.nama !== d1 && w.jenis === JENIS.TABUNGAN) || {}).nama || 'GoPay';
    return BAHASA === 'en' ? [
      [`Transfer 500k from ${d1} to ${ke} admin fee 2500`, 'How much · from · to · admin fee'],
      [`Yesterday transfer 1 million from ${d1} to ${ke}`, 'Without an admin fee'],
      [`200k to ${ke}`, 'From the wallet selected in the form'],
    ] : [
      [`Transfer 500 ribu dari ${d1} ke ${ke} biaya admin 2500`, 'Berapa · dari · ke · biaya admin'],
      [`Kemarin pindahkan 1 juta dari ${d1} ke ${ke}`, 'Tanpa biaya admin'],
      [`200 ribu ke ${ke} admin seribu`, 'Dari dompet yang terpilih di form'],
    ];
  }
  if (BAHASA === 'en') {
    // Contoh bahasa Inggris (dibaca bacaKetikCepat yang juga mengenali kata kunci Inggris).
    const cash = dompet.find(n => /tunai|cash/i.test(n)) ? namaT(tunai) : 'cash';
    return [
      [`Yesterday lunch 50k via ${d1}`, 'When · what for · how much · which wallet'],
      [`Gas 30k`, 'No date or wallet → today, wallet selected in the form'],
      [`This morning breakfast 15k ${cash}`, 'Expense · Food & Drinks'],
      [`Last Saturday groceries 75k ${cash}`, 'When: yesterday, last Saturday, on the 3rd, 3 days ago'],
      [`On the 5th electricity bill 350k via ${d2}`, 'Expense · Bills'],
      [`Medicine 45k via ${d1}`, 'Expense · Health'],
      [`Yesterday coffee 25k, parking 5k, gas 30k via ${d1}`, 'Several transactions at once'],
      [`Salary 5 million ${d2}`, 'Income · Salary'],
      [`Bonus 1.5 million`, 'Income · Bonus'],
      [`Fried rice 2 plates 40k`, 'Small numbers (2 plates) are not read as the amount'],
    ];
  }
  // Disusun: kapan → untuk apa → berapa → uang dari mana (kapan & dompet boleh dilewati).
  return [
    [`Kemarin beli bakso 25 ribu pakai ${d1}`, 'Kapan · untuk apa · berapa · uang dari mana'],
    [`Bensin motor 30 ribu`, 'Tanpa kapan & dompet → hari ini, dompet yang terpilih'],
    [`Tadi pagi sarapan nasi uduk 15 ribu ${tunai}`, 'Pengeluaran · Makan & Minum'],
    [`Sabtu lalu belanja sayur 75 ribu pakai uang ${tunai}`, 'Kapan: kemarin, Sabtu lalu, 3 hari lalu, tanggal 1'],
    [`Tanggal 5 bayar listrik 350 ribu dari ${d2}`, 'Pengeluaran · Tagihan'],
    [`Beli obat 45 ribu pakai ${d1}`, 'Pengeluaran · Kesehatan'],
    [`Kemarin bakso 25 ribu, parkir goceng, bensin 30 ribu pakai ${d1}`, 'Beberapa transaksi sekaligus'],
    [`Tanggal 25 gaji lima juta masuk ${d2}`, 'Pemasukan · Gaji'],
    [`Dapat bonus satu setengah juta`, 'Pemasukan · Bonus'],
    [`Parkir goceng`, 'Bahasa gaul: gopek, seceng, goceng, ceban, gocap, cepek'],
    [`Nasi padang 2 bungkus 40 ribu`, 'Angka kecil (2 bungkus) tidak dianggap nominal'],
  ];
}

// ---------- Peringatan anggaran setelah menyimpan pengeluaran ----------

/** Pengeluaran yang baru disimpan membuat kategorinya ≥ 80% anggaran? → { teks, lewat }; selain itu null. */
function pesanAnggaran(t) {
  if (!t || t.tipe !== TIPE.KELUAR || !t.kategori || !S.data) return null;
  if (SERVER.periodeDari(t.tanggal, S.data.mulaiPeriode || 1) !== S.data.bulan) return null; // anggaran periode yang tampil
  const k = kategoriBeranggaran().find(x => x.nama === t.kategori);
  if (!k || !k.batas) return null;
  const pakai = pengeluaranPerKategori()[k.nama] || 0;
  const persen = Math.round(pakai / k.batas * 100);
  if (persen >= 100) return { lewat: true, teks: T('⛔ anggaran {kategori} lewat {jumlah}', { kategori: namaT(k.nama), jumlah: rp(pakai - k.batas) }) };
  if (persen >= 80) return { lewat: false, teks: T('⚠️ {kategori} sudah {persen}% anggaran (sisa {sisa})', { kategori: namaT(k.nama), persen, sisa: rp(k.batas - pakai) }) };
  // Masih aman: tetap beri tahu sisanya, supaya terasa dampak transaksi barusan.
  return { lewat: false, teks: T('sisa anggaran {kategori} {sisa}', { kategori: namaT(k.nama), sisa: rp(k.batas - pakai) }) };
}

// ---------- Geser transaksi: kiri = hapus, kanan = catat lagi ----------
// Tidak berlaku di Laporan: di sana geser kiri/kanan = pindah tab. Hapus & catat lagi tetap ada di rincian transaksinya.

let geserTrx = null;
const BATAS_GESER = 90;
document.addEventListener('pointerdown', e => {
  const kotak = e.target.closest && e.target.closest('.trx-geser');
  // Daftar di bawah kalender Riwayat: tekan lama = seret ke tanggal lain (juga dengan mouse di komputer).
  const diKalender = !!(kotak && kotak.closest('.daftar-hari-kal'));
  if (!kotak || S.tab === 'laporan' || e.button > 0 || (e.pointerType === 'mouse' && !diKalender) || S.pilih || seretKal) return;
  const g = geserTrx = { kotak, x0: e.clientX, y0: e.clientY, dx: 0, arah: '', mouse: e.pointerType === 'mouse' };
  if (S.tab === 'riwayat') {
    g.timer = setTimeout(() => {
      if (geserTrx !== g || g.arah) return;
      geserTrx = null;
      abaikanKlikSampai = Infinity; // ketukan dari tekan lama ini tidak membuka detail
      document.addEventListener('pointerup', () => { abaikanKlikSampai = Date.now() + 350; }, { once: true });
      document.addEventListener('pointercancel', () => { abaikanKlikSampai = Date.now() + 350; }, { once: true });
      if (diKalender) mulaiSeretKal(kotak, g.x0, g.y0);
      else mulaiPilih(kotak.querySelector('.trx').dataset.id);
    }, diKalender ? 380 : 480);
  }
});
document.addEventListener('pointermove', e => {
  const g = geserTrx;
  if (!g) return;
  const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
  if (g.mouse) { // mouse hanya untuk tekan lama → seret; digerakkan sebelum waktunya = batal
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) { clearTimeout(g.timer); geserTrx = null; }
    return;
  }
  if (!g.arah) {
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    g.arah = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
    clearTimeout(g.timer);
    if (g.arah === 'x') g.kotak.classList.add('digeser');
  }
  if (g.arah !== 'x') return;
  g.dx = Math.max(-150, Math.min(150, dx));
  g.kotak.style.setProperty('--dx', g.dx + 'px');
  g.kotak.dataset.arah = g.dx < 0 ? 'hapus' : 'ulang';
  const lewat = Math.abs(g.dx) > BATAS_GESER;
  if (lewat !== g.kotak.classList.contains('lewat') && lewat && navigator.vibrate) navigator.vibrate(15);
  g.kotak.classList.toggle('lewat', lewat);
}, { passive: true });
function selesaiGeser() {
  const g = geserTrx;
  geserTrx = null;
  if (g) clearTimeout(g.timer);
  if (!g || g.arah !== 'x') return;
  const lewat = Math.abs(g.dx) > BATAS_GESER;
  g.kotak.classList.remove('digeser', 'lewat');
  g.kotak.style.setProperty('--dx', '0px');
  g.kotak.dataset.dicegah = '1'; // ketukan dari geseran ini tidak membuka form
  setTimeout(() => { delete g.kotak.dataset.dicegah; }, 60);
  if (!lewat) return;
  const tombol = g.kotak.querySelector('.trx');
  const t = S.data.transaksi.concat((S.cariData && S.cariData.transaksi) || []).find(x => x.id === tombol.dataset.id);
  if (!t) return;
  if (bukuUsaha() && pesananDariTrx(t.id)) return toast(T('Transaksi ini milik pesanan. Buka pesanannya untuk mengubah atau menghapus.'), true);
  if (g.dx < 0) {
    g.kotak.classList.add('terhapus');
    kirim(tombol, 'hapusTransaksi', [t.id], baris => {
      trxTerhapus = baris;
      toast(T('Transaksi dihapus'), false, { label: T('Urungkan'), aksi: 'urungkan-hapus' });
    }).then(ok => { if (!ok) g.kotak.classList.remove('terhapus'); });
  } else {
    bukaFormTrx(null, { tipe: t.tipe, jumlah: t.jumlah, kategori: t.kategori, dompet: t.dompet, dompetTujuan: t.dompetTujuan,
      catatan: t.catatan, tanggal: hariIni() }, T('Catat lagi'));
  }
}
document.addEventListener('pointerup', selesaiGeser);
document.addEventListener('pointercancel', selesaiGeser);
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.trx-geser[data-dicegah]')) { e.stopPropagation(); e.preventDefault(); }
}, true);

// ---------- Kalender Riwayat: tekan lama transaksi lalu seret ke hari lain = ganti tanggal ----------

let seretKal = null; // { t, kotak, hantu, x, y, tujuan, gulir }
function mulaiSeretKal(kotak, x, y) {
  const id = kotak.querySelector('.trx').dataset.id;
  const t = S.data.transaksi.find(v => v.id === id);
  if (!t) return;
  const hantu = kotak.querySelector('.trx').cloneNode(true);
  hantu.className = 'trx hantu-seret';
  hantu.removeAttribute('data-aksi');
  hantu.style.width = Math.min(280, innerWidth - 32) + 'px';
  hantu.insertAdjacentHTML('beforeend', `<span class="tujuan-seret">${T('Seret ke tanggal')}</span>`);
  document.body.appendChild(hantu);
  kotak.classList.remove('contoh-geser'); // animasi petunjuk geser tidak boleh jalan selagi diseret
  kotak.classList.add('diseret');
  document.body.classList.add('sedang-seret');
  seretKal = { t, kotak, hantu, x, y, tujuan: '' };
  getar();
  geserHantu();
  seretKal.gulir = requestAnimationFrame(gulirSeret);
}
function geserHantu() {
  const s = seretKal;
  // Melayang di atas jari (bukan di bawahnya), supaya sel hari yang dituju tetap terlihat.
  const w = s.hantu.offsetWidth, h = s.hantu.offsetHeight;
  const kiri = Math.max(12, Math.min(innerWidth - w - 12, s.x - w / 2));
  s.hantu.style.transform = `translate(${kiri}px, ${Math.max(8, s.y - h - 44)}px)`;
  // Hantu tidak menangkap pointer (CSS), jadi elemen di bawah jari bisa dicari langsung.
  const sel = document.elementFromPoint(s.x, s.y);
  const hari = sel && sel.closest && sel.closest('.hari-kal');
  const tgl = hari ? hari.dataset.tgl : '';
  if (tgl === s.tujuan) return;
  document.querySelectorAll('.hari-kal.tujuan').forEach(h => h.classList.remove('tujuan'));
  s.tujuan = tgl && tgl !== s.t.tanggal ? tgl : '';
  if (s.tujuan) { hari.classList.add('tujuan'); if (navigator.vibrate) navigator.vibrate(8); }
  s.hantu.querySelector('.tujuan-seret').textContent = s.tujuan
    ? T('→ {tanggal}', { tanggal: tanggalPendek(s.tujuan) })
    : tgl ? T('Tanggal yang sama') : T('Seret ke tanggal');
  s.hantu.classList.toggle('ada-tujuan', !!s.tujuan);
}
/** Jari di dekat tepi atas/bawah layar: halaman ikut bergulir (kalender ada di atas daftar). */
function gulirSeret() {
  const s = seretKal;
  if (!s) return;
  const tepi = 90;
  const v = s.y < tepi ? -Math.ceil((tepi - s.y) / 6) : s.y > innerHeight - tepi - 70 ? Math.ceil((s.y - (innerHeight - tepi - 70)) / 6) : 0;
  if (v) { window.scrollBy(0, v); geserHantu(); }
  s.gulir = requestAnimationFrame(gulirSeret);
}
function selesaiSeretKal(batal) {
  const s = seretKal;
  if (!s) return;
  seretKal = null;
  cancelAnimationFrame(s.gulir);
  s.hantu.remove();
  s.kotak.classList.remove('diseret');
  document.body.classList.remove('sedang-seret');
  document.querySelectorAll('.hari-kal.tujuan').forEach(h => h.classList.remove('tujuan'));
  if (!batal && s.tujuan) pindahTanggalTrx(s.t, s.tujuan, s.kotak.querySelector('.trx'));
}
/** Simpan tanggal baru; Riwayat langsung menampilkan hari tujuan. Bisa diurungkan dari toast. */
function pindahTanggalTrx(t, tgl, tombol) {
  if (S.offline || !navigator.onLine) return toast(T('Memindah tanggal butuh sinyal. Coba lagi nanti.'), true);
  const lama = t.tanggal;
  S.hariKalender = tgl;
  kirim(tombol, 'simpanTransaksi', [Object.assign({}, t, { tanggal: tgl })], () => {
    S.pindahTerakhir = { id: t.id, tanggal: lama };
    toast(T('Dipindah ke {tanggal} ✔', { tanggal: tanggalPendek(tgl) }), false, { label: T('Urungkan'), aksi: 'urungkan-pindah' });
  });
}
document.addEventListener('pointermove', e => {
  if (!seretKal) return;
  seretKal.x = e.clientX;
  seretKal.y = e.clientY;
  geserHantu();
});
document.addEventListener('pointerup', () => selesaiSeretKal(false));
document.addEventListener('pointercancel', () => selesaiSeretKal(true));
// Selama menyeret, layar tidak boleh ikut bergulir oleh jari (bergulir hanya lewat tepi layar).
document.addEventListener('touchmove', e => { if (seretKal && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('keydown', e => { if (seretKal && e.key === 'Escape') selesaiSeretKal(true); });
Object.assign(AKSI, {
  'urungkan-pindah': el => {
    const p = S.pindahTerakhir;
    const t = p && S.data.transaksi.find(v => v.id === p.id);
    $('#toast').hidden = true;
    if (!t) return;
    S.pindahTerakhir = null;
    S.hariKalender = p.tanggal;
    kirim(el, 'simpanTransaksi', [Object.assign({}, t, { tanggal: p.tanggal })], T('Tanggal dikembalikan'));
  },
});

// ---------- Kilas balik bulanan (gaya "story") ----------
// Muncul sekali saat aplikasi pertama dibuka di periode baru, untuk periode sebelumnya. Bisa diputar lagi dari Laporan.

let kilas = null; // { k, i, n, timer }
const kunciKilas = () => 'dk_kilas_' + (S.data && S.data.spreadsheetId || '');
let kilasDicek = false;

function cekKilasBalik() {
  if (kilas || kilasDicek || !S.data || S.data.perluSetup || S.tab !== 'beranda') return;
  kilasDicek = true;
  const lalu = bulanSebelum(periodeSekarang());
  const r = (S.data.bulanan || {})[lalu];
  if (!r || !(r.keluar || r.masuk) || bacaHp(kunciKilas()) === lalu) return;
  if (!$('#sheet').hidden || ($('#ingat') && !$('#ingat').hidden) || !$('#kunci').hidden || !$('#sesi').hidden) { kilasDicek = false; return; }
  tulisHp(kunciKilas(), lalu);
  bukaKilasBalik(lalu);
}

/**
 * Nilai rapor bulanan dari porsi pemasukan yang tersisa: A ≥ 20%, B ≥ 10%, C ≥ 0%, D minus.
 * Ritual tetap "Rapor Keuangan Keluarga" tiap awal periode; nama & tampilannya sengaja selalu sama.
 */
function nilaiRapor(r) {
  const rasio = r.masuk ? Math.round((r.masuk - r.keluar) / r.masuk * 100) : null;
  if (rasio === null) return { huruf: '–', label: T('Catat pemasukan dulu'), rasio, kelas: 'netral' };
  if (rasio >= 20) return { huruf: 'A', label: T('Sangat sehat'), rasio, kelas: 'a' };
  if (rasio >= 10) return { huruf: 'B', label: T('Sehat'), rasio, kelas: 'b' };
  if (rasio >= 0) return { huruf: 'C', label: T('Cukup, masih aman'), rasio, kelas: 'c' };
  return { huruf: 'D', label: T('Perlu perhatian'), rasio, kelas: 'd' };
}

/*
 * Tiap slide Rapor = satu poster warna rata, dan datanya sendiri yang jadi gambar (tanpa hiasan):
 * layar yang terisi pengeluaran, peta kotak kategori, kalender bulatan, dua batang raksasa, huruf nilai sepenuh layar.
 * Ukuran memakai var(--u) = 1% lebar panggung. Tiap slide: { s: suasana (warna, lihat .kilas-slide di styles.css), h: isi }.
 */
/** Ukuran huruf (satuan --u) supaya kata terpanjang muat selebar panggung. */
const muatKilas = (kata, maks, lebar = 88) => Math.min(maks, lebar / (Math.max(1, ...kata.map(x => String(x).length)) * .62)).toFixed(1);
const persenKilas = (a, b) => (b ? Math.round(a / b * 100) : 0);
/** Kategori terbesar untuk peta kotak: 4 teratas + gabungan sisanya. */
function bagianKategori(r) {
  const semua = Object.keys(r.kategori).map(n => ({ n, v: r.kategori[n], ikon: ikonKategori(n, TIPE.KELUAR), nama: namaT(n) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  if (semua.length <= 5) return semua;
  return semua.slice(0, 4).concat({ n: '', v: semua.slice(4).reduce((a, x) => a + x.v, 0), ikon: '', nama: T('{n} kategori lain', { n: semua.length - 4 }) });
}
/** Peta kotak: baris berisi 1 / 2 / 2 kotak, luasnya mengikuti jumlahnya (ada batas bawah supaya tulisannya tetap terbaca). → [{ x, y, w, h, d, i }] dalam 0–1. */
function petaKotak(daftar) {
  const baris = [daftar.slice(0, 1), daftar.slice(1, 3), daftar.slice(3, 5)].filter(b => b.length);
  const jml = b => b.reduce((a, x) => a + x.v, 0);
  const total = jml(daftar) || 1;
  const tinggi = baris.map((b, n) => Math.max(n ? .2 : .32, jml(b) / total));
  const jumlahTinggi = tinggi.reduce((a, x) => a + x, 0);
  const hasil = [];
  let y = 0, i = 0;
  baris.forEach((b, n) => {
    const h = tinggi[n] / jumlahTinggi;
    const kiri = b.length > 1 ? Math.min(.62, Math.max(.38, b[0].v / jml(b))) : 1;
    b.forEach((d, m) => hasil.push({ x: m ? kiri : 0, y, w: m ? 1 - kiri : kiri, h, d, i: i++ }));
    y += h;
  });
  return hasil;
}

/** k: 'yyyy-mm' = rapor bulanan, 'yyyy' = kilas balik setahun. aman = true: tanpa angka rupiah (untuk dibagikan), hanya persen. */
function slideKilas(k, aman) {
  if (k.length === 4) return slideTahun(k, aman);
  const uang = v => (aman ? 'Rp•••' : rp(v)), uangPendek = v => (aman ? 'Rp•••' : rpPendek(v));
  const r = ringkasBulan(k);
  const lalu = bulanSebelum(k), sebelum = ringkasBulan(lalu);
  const rentang = SERVER.rentangPeriode(k, S.data.mulaiPeriode || 1);
  const tgl = (iso, opsi) => keTanggal(iso).toLocaleDateString(LOKAL, opsi);
  const penuh = (S.data.mulaiPeriode || 1) === 1; // periode = bulan kalender
  const bulanPendek = b => tgl(SERVER.rentangPeriode(b, S.data.mulaiPeriode || 1).akhir, { month: 'short' });
  const peta = bagianKategori(r);
  const slide = [];

  // 1. Sampul: bulan sebesar layar; garis di bawah = porsi tiap kategori (dibuka di slide berikutnya).
  const judul = penuh ? [tgl(rentang.awal, { month: 'short' }), String(rentang.awal).slice(0, 4)] : [tgl(rentang.awal, { day: 'numeric', month: 'short' }), tgl(rentang.akhir, { day: 'numeric', month: 'short' })];
  slide.push({ s: 'buka', h: `<div class="kl-atas"><small>${T('Rapor Keuangan Keluarga')}</small></div>
    <h2 class="kl-raksasa" style="--f:${muatKilas(judul, 47)}" aria-label="${esc(namaBulan(k))}">${judul.map(x => `<span>${esc(x)}</span>`).join('')}</h2>
    <p class="kl-teks">${T('Halo {nama}, ini cerita uang keluarga bulan itu.', { nama: esc(namaPendek(S.data.user)) })}</p>
    <div class="kl-garis" aria-hidden="true">${peta.map((x, i) => `<i class="w${i}" style="flex-grow:${x.v}"></i>`).join('')}</div>` });

  // 2. Seluruh layar = pemasukan; yang terisi = pengeluaran.
  const sisa = r.masuk - r.keluar;
  const isi = r.masuk ? Math.min(1, r.keluar / r.masuk) : 1;
  const angkaKeluar = aman ? '•••' : formatAngka(r.keluar) || '0';
  const ketSisa = !r.masuk ? '' : `<span>${sisa >= 0 ? T('Sisa') : T('Minus')}</span><b>${uang(Math.abs(sisa))}</b>`;
  const longgar = r.masuk && 1 - isi >= .1;
  slide.push({ s: 'total', h: `<div class="kl-atas"><div class="kl-dua"><span>${T('Pemasukan')}</span><b>${r.masuk ? uang(r.masuk) : T('Belum dicatat')}</b></div></div>
    <div class="kl-tangki"><div class="kl-isi" style="--t:${(isi * 100).toFixed(1)}%">
      ${longgar ? `<div class="kl-dua sisa">${ketSisa}</div>` : ''}
      <div class="kl-bawah"><small>${T('Total pengeluaran')}</small><b class="kl-angka" style="--f:${muatKilas([angkaKeluar], 24)}"><i>Rp</i>${angkaKeluar}</b>
        ${ketSisa && !longgar ? `<div class="kl-dua">${ketSisa}</div>` : ''}
        ${r.masuk ? `<p class="kl-teks">${T('{persen}% dari pemasukan', { persen: persenKilas(r.keluar, r.masuk) })}</p>` : ''}</div>
    </div></div>` });

  // 3. Peta kotak: makin besar kotaknya, makin banyak uangnya.
  if (peta.length) {
    slide.push({ s: 'peta', h: `<div class="kl-atas"><h2>${T('Uangnya ke mana?')}</h2></div>
      <div class="kl-peta">${petaKotak(peta).map(({ x, y, w, h, d, i }) => `<div class="w${i} ${h < .24 ? 'pendek' : ''}" style="left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%;height:${(h * 100).toFixed(2)}%;--i:${i}">
        <div><strong>${persenKilas(d.v, r.keluar)}%</strong><span>${esc(d.nama)}</span><small>${uang(d.v)}</small></div>${i === 0 ? `<em aria-hidden="true">${ilus(d.ikon)}</em>` : ''}</div>`).join('')}</div>` });
  }

  // 4. Kalender: bulatan sebesar pengeluaran hari itu (di luar pengeluaran wajib, sama dengan "hari tanpa belanja").
  const jejak = S.data.jejak || {};
  const hari = [];
  for (let x = rentang.awal; x <= rentang.akhir; x = geserHari(x, 1)) hari.push({ x, v: (jejak[x] || {}).k || 0 });
  const puncak = hari.reduce((a, h) => (h.v > a.v ? h : a), hari[0]);
  if (puncak && puncak.v > 0 && hari.filter(h => h.v > 0).length >= 4) {
    const geser = (keTanggal(rentang.awal).getDay() + 6) % 7; // Senin lebih dulu
    const tanpa = hariTanpaBelanja(k);
    slide.push({ s: 'hari', h: `<div class="kl-atas"><small>${T('Belanja paling besar')}</small><h2>${esc(tgl(puncak.x, { weekday: 'long', day: 'numeric', month: 'short' }))}</h2><b class="kl-sedang">${uang(puncak.v)}</b></div>
      <div class="kl-kalender" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<small>${esc(new Date(2024, 0, 1 + i).toLocaleDateString(LOKAL, { weekday: 'short' }))}</small>`).join('')}
        ${hari.map((h, i) => `<span ${i ? '' : `style="grid-column:${geser + 1}"`}><i class="${h === puncak ? 'puncak' : h.v ? '' : 'nol'}" style="--d:${h.v ? Math.max(18, Math.sqrt(h.v / puncak.v) * 100).toFixed(0) : 10}%;--i:${i}"></i></span>`).join('')}</div>
      <div class="kl-bawah">${tanpa ? `<b class="kl-sedang">${T('{n} hari tanpa belanja', { n: tanpa })}</b>` : ''}<p class="kl-teks">${wajibDipakai(r) ? T('Makin besar bulatannya, makin banyak belanjanya. Pengeluaran wajib tidak dihitung.') : T('Makin besar bulatannya, makin banyak belanjanya.')}</p></div>` });
  }

  // 5. Dua batang raksasa. Naik/turun tanpa pengeluaran wajib (nafkah, kiriman orang tua): itu bukan pemborosan.
  const wajib = namaKategoriWajib();
  const kiniB = r.keluar - jumlahWajib(r, wajib), laluB = sebelum.keluar - jumlahWajib(sebelum, wajib);
  if (laluB > 0 && kiniB > 0) {
    const p = Math.round((kiniB - laluB) / laluB * 100), maks = Math.max(kiniB, laluB);
    const teksP = (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%';
    const batang = (b, v, kelas) => `<div class="${kelas}" style="--t:${Math.max(22, v / maks * 100).toFixed(1)}%"><span>${esc(bulanPendek(b))}</span><b>${uangPendek(v)}</b></div>`;
    slide.push({ s: p > 0 ? 'naik' : p < 0 ? 'hemat' : 'sama', h: `<div class="kl-atas"><small>${T('Dibanding {bulan}', { bulan: esc(namaBulan(lalu)) })}${wajib.size && (kiniB !== r.keluar || laluB !== sebelum.keluar) ? ' · ' + T('tanpa pengeluaran wajib') : ''}</small>
        <b class="kl-angka" style="--f:${muatKilas([teksP], 30)}">${teksP}</b>
        <p class="kl-teks">${p > 0 ? T('Pengeluaran naik {jumlah}. Cek lagi kategori yang membengkak, ya.', { jumlah: uang(kiniB - laluB) })
          : p < 0 ? T('Hemat {jumlah} dari bulan sebelumnya.', { jumlah: uang(laluB - kiniB) }) : T('Pengeluaran sama persis. Konsisten!')}</p></div>
      <div class="kl-batang">${batang(lalu, laluB, 'lalu')}${batang(k, kiniB, 'kini')}</div>` });
  }

  // 6. Julukan: satu kata satu baris.
  if (r.keluar || r.masuk) {
    const ps = personaBulan(r), kata = ps.nama.split(' ').filter(x => x !== '&');
    const f = Math.min(muatKilas(kata, 25), 88 / kata.length).toFixed(1);
    slide.push({ s: 'julukan', h: `<div class="kl-atas"><small>${T('Julukan Anda bulan itu')}</small><h2 class="kl-raksasa" style="--f:${f}">${kata.map(x => `<span>${esc(x)}</span>`).join('')}</h2><p class="kl-teks">${esc(ps.ket)}${ps.emoji !== '🏆' && wajibDipakai(r) ? ' ' + T('di luar pengeluaran wajib') : ''}</p></div>
      <div class="kl-ilus" aria-hidden="true">${ilus(ps.emoji)}</div>` });
  }

  // 7. Nilai sepenuh layar + penggaris A–D.
  const nilai = nilaiRapor(r), rasio = nilai.rasio;
  slide.push({ s: 'rapor-' + nilai.kelas, h: `<b class="kl-huruf" aria-label="${T('Nilai {huruf}', { huruf: nilai.huruf })}">${nilai.huruf}</b>
    <div class="kl-bawah">
      ${rasio === null ? '' : `<div class="kl-skala" aria-hidden="true" style="--x:${(Math.min(35, Math.max(-10, rasio)) + 10) / 45 * 100}%"><i></i>${[['D', 10], ['C', 10], ['B', 10], ['A', 15]].map(([h, l]) => `<span class="${h === nilai.huruf ? 'aktif' : ''}" style="flex-grow:${l}">${h}</span>`).join('')}</div>`}
      <h2>${rasio === null ? T('Terus mencatat!') : rasio >= 20 ? T('Keuangan sehat!') : rasio >= 0 ? T('Masih aman') : T('Bulan yang berat')}</h2>
      <p class="kl-teks">${rasio === null ? T('Catat pemasukan juga supaya rangkumannya lengkap.')
        : rasio >= 20 ? T('{persen}% pemasukan berhasil disisihkan. Pertahankan!', { persen: rasio })
        : rasio >= 0 ? T('Tersisa {persen}% pemasukan. Coba targetkan 20% bulan ini.', { persen: rasio })
        : T('Pengeluaran melebihi pemasukan. Pasang anggaran supaya bulan ini lebih terkendali.')}</p>
      <div class="kilas-aksi">
        <button type="button" data-aksi="kilas-bagikan">${T('Bagikan')}</button>
        <button type="button" class="utama" data-aksi="kilas-tutup">${T('Mulai bulan ini')}</button>
      </div></div>` });
  return slide;
}

/** Untuk gelembung di tab Kategori (app-halaman.js). Menata lingkaran (r, satuan --u) di kotak w × h tanpa bertumpuk, serapat mungkin ke tengah. → [{ x, y, r }] */
function tataKoin(nilai, w, h, kecil, besar) {
  const maks = Math.max(...nilai);
  for (let skala = 1; ; skala *= .95) {
    const hasil = [];
    for (const v of nilai) {
      const r = Math.max(kecil, besar * skala * Math.sqrt(v / maks)), pusat = hasil[0] || { x: w * .44, y: h * .42 };
      let baik = null;
      for (let y = r; y <= h - r; y++) for (let x = r; x <= w - r; x++) {
        const d = Math.hypot(x - pusat.x, y - pusat.y);
        if ((!baik || d < baik.d) && hasil.every(o => Math.hypot(x - o.x, y - o.y) >= r + o.r + 1.5)) baik = { x, y, r, d };
      }
      if (!baik) break;
      hasil.push(baik);
    }
    if (hasil.length === nilai.length || skala < .3) return hasil;
  }
}
/*
 * Kilas balik setahun: poster satu warna yang sekeluarga dengan Rapor bulanan, tetapi angka dan bentuknya jauh lebih besar, tanpa gambar
 * (hanya ikon garis). Suasananya berawalan "th-", kelasnya "kth-" di styles.css. Slide yang datanya belum cukup dilewati.
 */
const GARIS_KILAS = {
  keranjang: 'M2 3h3l2.6 12h11L21 7H6M9 20h.01M17 20h.01', mangkuk: 'M3 11h18a9 9 0 0 1-18 0zM8 7V4M12 7V4M16 7V4', mobil: 'M4 16V11l2-5h12l2 5v5zM4 11h16M7 16v3M17 16v3', petir: 'M13 2 5 14h6l-1 8 9-13h-7z',
  rumah: 'M3 11l9-8 9 8M5 9.500V20h14V9.500M10 20v-6h4v6', obat: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', buku: 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14', wajah: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14.500c1.5 2.3 5.5 2.3 7 0M9 9.500h.01M15 9.500h.01',
  film: 'M3 5h18v14H3zM10 9l5 3-5 3z', kaos: 'M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-1 2.5-7 2.5-8 0z', kado: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 7 2.5 9.5 2.500S12 7 12 7zM12 7c4 0 5-4.5 2.5-4.500S12 7 12 7z', orang: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 14 0v1M16 3.500a4 4 0 0 1 0 7.300M19 15a6 6 0 0 1 3 5v1',
  kopi: 'M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 11h1.500a2.5 2.5 0 0 1 0 5H17M8 5V3M12 5V3', koper: 'M4 8h16v12H4zM9 8V4h6v4M9 12v4M15 12v4', hp: 'M7 2h10v20H7zM11 18h2', piala: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v5M8 21h8', pensil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', tas: 'M5 8h14l1 13H4zM8.5 8a3.5 3.5 0 0 1 7 0',
};
const IKON_KILAS = { '🛒': 'keranjang', '🏪': 'keranjang', '🍜': 'mangkuk', '⛽': 'mobil', '🚗': 'mobil', '🛵': 'mobil', '🏍️': 'mobil', '💡': 'petir', '🏠': 'rumah', '💊': 'obat', '📚': 'buku', '🎓': 'buku', '👶': 'wajah', '🍼': 'wajah', '🧸': 'wajah', '🎬': 'film', '🎮': 'film', '👕': 'kaos', '🤲': 'kado', '🎁': 'kado',
  '👪': 'orang', '☕': 'kopi', '✈️': 'koper', '🏖️': 'koper', '📞': 'hp', '📱': 'hp', '🏆': 'piala', '📒': 'pensil' };
const garisKilas = (emoji, warna, tebal = 2, kelas = '', letak = 'xMidYMid') => `<svg class="${kelas}" viewBox="0 0 24 24" preserveAspectRatio="${letak} meet" fill="none" stroke="${warna}" stroke-width="${tebal}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GARIS_KILAS[IKON_KILAS[emoji] || 'tas']}"/></svg>`;

let TRX_TAHUN = null; // { data, th, trx }: transaksi setahun untuk slide hari, belanja terbesar, dan pencatat
const rentangTahun = th => ({ awal: SERVER.rentangPeriode(th + '-01', S.data.mulaiPeriode || 1).awal, akhir: SERVER.rentangPeriode(th + '-12', S.data.mulaiPeriode || 1).akhir });
/** Dipanggil sebelum slideKilas untuk setahun. Gagal atau terlalu lama (offline): slide yang membutuhkannya dilewati. */
async function siapkanTahun(th) {
  const data = S.data;
  if (TRX_TAHUN && TRX_TAHUN.data === data && TRX_TAHUN.th === th) return;
  const r = rentangTahun(th);
  const trx = await Promise.race([api('cariTransaksi', r.awal, r.akhir), new Promise(ok => setTimeout(ok, 8000))]).catch(() => null);
  TRX_TAHUN = trx ? { data, th, trx } : null;
}
/** Fakta setahun dari tiap transaksi. Belanja tidak menghitung pengeluaran wajib. → null kalau transaksinya tidak tersedia. */
function faktaTahun(th, aman) {
  if (!TRX_TAHUN || TRX_TAHUN.th !== th || TRX_TAHUN.data !== S.data) return null;
  const trx = TRX_TAHUN.trx, wajib = namaKategoriWajib(), belanja = trx.filter(t => t.tipe === TIPE.KELUAR && !wajib.has(t.kategori));
  const perHari = {}, tercatat = new Set(hariKosong()), oleh = {}, grup = {};
  trx.forEach(t => { tercatat.add(t.tanggal).add(String(t.dibuat || '').slice(0, 10)); if (t.oleh) oleh[t.oleh] = (oleh[t.oleh] || 0) + 1; });
  const catatan = t => String(t.catatan || '').replace(/#\S+/g, '').replace(/\s+/g, ' ').trim();
  belanja.forEach(t => {
    perHari[t.tanggal] = (perHari[t.tanggal] || 0) + t.jumlah;
    const nama = aman ? namaT(t.kategori) : catatan(t); // untuk dibagikan: nama kategori saja, catatannya bisa berisi hal pribadi
    if (nama) { const g = grup[nama.toLowerCase()] || (grup[nama.toLowerCase()] = { nama, n: 0 }); g.n++; }
  });
  const r = rentangTahun(th), kini = hariIni(), hari = [];
  const pertama = trx.reduce((a, t) => (t.tanggal < a ? t.tanggal : a), r.akhir);
  for (let x = pertama; x <= r.akhir && x <= kini; x = geserHari(x, 1)) hari.push({ x, v: perHari[x] || 0, kosong: !perHari[x] && tercatat.has(x) && x < kini });
  const minggu = [1, 2, 3, 4, 5, 6, 0].map(d => { const h = hari.filter(x => keTanggal(x.x).getDay() === d); return { d, v: h.length ? h.reduce((a, x) => a + x.v, 0) / h.length : 0 }; });
  const besar = belanja.reduce((a, t) => (!a || t.jumlah > a.jumlah ? t : a), null);
  return { jumlah: trx.length, hari, minggu, kosong: hari.filter(x => x.kosong).length, besar, namaBesar: besar && ((!aman && catatan(besar)) || namaT(besar.kategori)),
    sering: Object.values(grup).sort((a, b) => b.n - a.n).slice(0, 3), oleh: Object.keys(oleh).map(e => ({ nama: namaPendek(e), n: oleh[e] })).sort((a, b) => b.n - a.n) };
}
/** Ukuran huruf (--u) untuk tulisan bebas yang boleh lebih dari satu baris: makin panjang makin kecil, kata terpanjang tetap muat. */
const muatBebas = (teks, maks) => Math.min(maks * (teks.length > 26 ? .45 : teks.length > 12 ? .62 : 1), muatKilas(teks.split(' '), maks));
/**
 * Setengah lingkaran "Uangnya ke mana?": yang terbesar di atas, yang kecil di tengah (di sana tulisan mendatar paling muat).
 * Tiap juring punya sudut paling kecil 14° supaya namanya terbaca. Satuan: --u, jari-jari 80, pusat di tepi kanan.
 */
function juringTahun(bagian, jumlah) {
  const sisa = bagian.slice(1).sort((a, b) => b.v - a.v);
  const urut = [bagian[0]].concat(sisa.slice(1, 2), sisa.slice(3), sisa.slice(2, 3), sisa.slice(0, 1));
  const kecil = 14, mentah = urut.map(x => x.v / jumlah * 180), kurang = mentah.reduce((a, x) => a + Math.max(0, kecil - x), 0), lebih = mentah.reduce((a, x) => a + Math.max(0, x - kecil), 0);
  const R = 80, rad = x => x * Math.PI / 180, titik = (s, r) => [R - r * Math.sin(rad(s)), R - r * Math.cos(rad(s))].map(x => x.toFixed(2)); // s: sudut dari atas, berlawanan jarum jam
  let s = 0;
  return urut.map((d, i) => {
    const besar = mentah[i] < kecil ? kecil : mentah[i] - (lebih ? (mentah[i] - kecil) / lebih * kurang : 0), t = s + besar / 2, dari = s; s += besar;
    const sempit = besar < 31, lurus = sempit && Math.abs(t - 90) < 36, tumpuk = sempit && !lurus;
    const lebar = lurus ? 44 : tumpuk ? 21 : 40, [x, y] = titik(t, lurus ? 59 : tumpuk ? 62 : besar > 150 ? 42 : 52).map(Number);
    return { d, i, bentuk: `M${R} ${R}L${titik(dari, R).join(' ')}A${R} ${R} 0 0 0 ${titik(s, R).join(' ')}Z`, kelas: lurus ? 'lurus' : tumpuk ? 'kecil' : '', lebar, x: Math.max(0, Math.min(R - lebar + 1, x - lebar / 2)), y, f: Math.max(9, Math.min(17, 5 + besar / 4)) };
  });
}
function slideTahun(th, aman) {
  const uang = v => (aman ? 'Rp•••' : rp(v)), uangPendek = v => (aman ? 'Rp•••' : 'Rp' + rpPendek(v));
  const kini = periodeSekarang(), wajib = namaKategoriWajib(), slide = [], tambah = (s, h) => slide.push({ s: 'th-' + s, h });
  const bulan = Array.from({ length: 12 }, (_, i) => { const k = th + '-' + String(i + 1).padStart(2, '0'), x = ringkasBulan(k); return { k, x, nama: NAMA_BULAN_PENDEK[i], bebas: x.keluar - jumlahWajib(x, wajib) }; });
  const ada = bulan.filter(b => adaIsi(b.x)), jumlah = f => ada.reduce((a, b) => a + b.x[f], 0);
  const masuk = jumlah('masuk'), keluar = jumlah('keluar'), sisa = masuk - keluar, berjalan = bulan[11].k >= kini;
  const namaPenuh = b => keTanggal(SERVER.rentangPeriode(b.k, S.data.mulaiPeriode || 1).akhir).toLocaleDateString(LOKAL, { month: 'long' });
  const fakta = faktaTahun(th, aman), puncak = ada.slice().sort((a, b) => b.x.keluar - a.x.keluar)[0];
  const gerak = (jenis, d, lain = '') => `kth-${jenis}" style="--d:${d.toFixed(2)}s;${lain}`; // isi atribut class + style

  // 1. Sampul: angka tahun sepenuh layar; batang di bawah = pengeluaran tiap bulan.
  const batas = puncak && puncak.x.keluar || 1;
  tambah('buka', `<div class="kl-atas"><small>${T('Kilas balik setahun')}</small></div>
    <h2 class="kth-tahun" aria-label="${th}"><span class="${gerak('naik', .15)}">${th.slice(0, 2)}</span><span class="${gerak('naik', .3)}">${th.slice(2)}</span></h2>
    ${ada.length ? `<div class="kth-alas" aria-hidden="true">${bulan.map((b, i) => `<i class="w${i % 4} ${gerak('tumbuh', .5 + i * .04, `height:${(b.x.keluar / batas * 100).toFixed(1)}%`)}"></i>`).join('')}</div>` : `<p class="kl-teks">${T('Belum ada transaksi di tahun ini.')}</p>`}`);

  // 2. Seluruh layar = pemasukan; yang terisi = pengeluaran (sama dengan Rapor bulanan).
  if (keluar) {
    const isi = masuk ? Math.min(1, keluar / masuk) : 1, persen = persenKilas(keluar, masuk) + '%';
    tambah('total', `<div class="kl-atas"><div class="kl-dua"><span>${T('Pemasukan')}</span><b>${masuk ? uang(masuk) : T('Belum dicatat')}</b></div></div>
      <div class="kl-tangki"><div class="kl-isi" style="--t:${(isi * 100).toFixed(1)}%">${masuk && 1 - isi >= .1 ? `<div class="kl-dua sisa"><span>${T('Sisa')}</span><b>${uang(sisa)}</b></div>` : ''}</div>
        <div class="kth-dasar">${masuk ? `<b class="${gerak('naik', .7, `--f:${muatKilas([persen], 44, 84)}`)}">${persen}</b>` : ''}
          <div class="${gerak('naik', .9)}"><small>${masuk ? T('pemasukan terpakai selama setahun') : T('Total pengeluaran')}</small>${aman ? '' : `<strong style="--f:${muatKilas([uang(keluar)], 12)}">${uang(keluar)}</strong>`}
          ${masuk && sisa < 0 ? `<div class="kl-dua"><span>${T('Minus')}</span><b>${uang(-sisa)}</b></div>` : ''}</div></div></div>`);
  }

  // 3. Dua belas batang mendatar, bulan terbanyak disorot.
  if (puncak && puncak.x.keluar && ada.length > 1) {
    tambah('bulan', `<div class="kl-atas"><h2>${T('Dua belas bulan')}</h2><p class="kl-teks">${T('Paling banyak keluar di {bulan}', { bulan: esc(namaPenuh(puncak)) })}</p></div>
      <div class="kth-baris">${bulan.map((b, i) => {
    const w = b.x.keluar / batas * 100, dalam = w > 46;
    return `<div class="${b === puncak ? 'puncak' : ''}"><i class="${gerak('lebar', .2 + i * .06, `width:${w.toFixed(1)}%`)}"></i><span>${esc(b.nama)}</span>${b.x.keluar && !aman ? `<b class="${gerak('naik', .5 + i * .06, dalam ? `right:${(100 - w).toFixed(1)}%` : `left:${Math.max(18, w).toFixed(1)}%`)}">${rpPendek(b.x.keluar)}</b>` : ''}</div>`; }).join('')}</div>`);
  }

  // 4. Setengah lingkaran per kategori.
  const per = {};
  ada.forEach(b => Object.keys(b.x.kategori).forEach(n => { per[n] = (per[n] || 0) + b.x.kategori[n]; }));
  const bagian = bagianKategori({ kategori: per });
  if (bagian.length) {
    const warna = ['#c9f24b', '#ff6a3d', '#ffb1d8', '#9fd8ff', '#ffffff'], juring = juringTahun(bagian, bagian.reduce((a, x) => a + x.v, 0));
    tambah('kategori', `<div class="kth-juring" aria-hidden="true">${juring.map(x => `<svg class="${gerak('putar', .15 + x.i * .12)}" viewBox="0 0 80 160"><path d="${x.bentuk}" fill="${warna[x.i]}" stroke="#111412" stroke-width="1.3" stroke-linejoin="round"/></svg>`).join('')}</div>
      <div class="kth-juring">${juring.map(x => `<div class="kth-nama ${x.kelas}" style="left:calc(${x.x.toFixed(1)} * var(--u));top:calc(${x.y.toFixed(1)} * var(--u));width:calc(${x.lebar} * var(--u));--f:${x.f.toFixed(1)}"><div class="${gerak('naik', .45 + x.i * .1)}"><b>${persenKilas(x.d.v, keluar)}%</b> <span>${esc(x.d.nama)}</span></div></div>`).join('')}</div>
      <div class="kl-atas"><h2 class="kth-sempit">${T('Uangnya ke mana?')}</h2></div>`);
  }

  // 5. Juara tiap bulan, di luar pengeluaran wajib.
  const juara = ada.map(b => ({ b, n: Object.keys(b.x.kategori).filter(n => !wajib.has(n) && b.x.kategori[n] > 0).sort((p, q) => b.x.kategori[q] - b.x.kategori[p])[0] })).filter(x => x.n);
  if (juara.length > 2) {
    const kali = {};
    juara.forEach(x => { kali[x.n] = (kali[x.n] || 0) + 1; });
    const utama = Object.keys(kali).sort((a, b) => kali[b] - kali[a] || per[b] - per[a])[0];
    tambah('juara', `<div class="kl-atas"><b class="kl-angka ${gerak('naik', .15, '--f:44')}">${kali[utama]}×</b><h2>${T('{kategori} juara', { kategori: esc(namaT(utama)) })}</h2>
        <p class="kl-teks">${wajib.size ? T('dari {n} bulan, di luar pengeluaran wajib', { n: juara.length }) : T('dari {n} bulan', { n: juara.length })}</p></div>
      <div class="kth-juara" style="--n:${[3, 5, 6, 9].includes(juara.length) ? 3 : 4}">${juara.map((x, i) => `<div class="${x.n === utama ? '' : 'lain '}${gerak('pop', .3 + i * .06)}">${garisKilas(ikonKategori(x.n, TIPE.KELUAR), x.n === utama ? '#111412' : '#ffb1d8', 2.2)}<span>${esc(x.b.nama)}</span></div>`).join('')}</div>`);
  }

  // 6. Bulan paling hemat & paling banyak, hanya yang sudah selesai; tanpa pengeluaran wajib.
  const selesai = ada.filter(b => b.k < kini && b.bebas > 0), urutBebas = selesai.slice().sort((a, b) => a.bebas - b.bebas);
  if (selesai.length > 1) {
    const isi = (label, b, d) => `<div class="${gerak('naik', d)}"><small>${label}</small><b class="kl-angka" style="--f:${muatKilas([namaPenuh(b)], 25)}">${esc(namaPenuh(b))}</b>${aman ? '' : `<strong style="--f:11">${uangPendek(b.bebas)}</strong>`}</div>`;
    tambah('banding', `<svg class="kth-miring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#c9f24b" d="M0 0H100V37L0 59z"/></svg>
      <div class="kl-atas">${isi(T('Paling hemat'), urutBebas[0], .15)}</div><div class="kl-bawah">${isi(T('Paling banyak'), urutBebas[urutBebas.length - 1], .5)}${wajib.size ? `<small class="kth-kaki">${T('tanpa pengeluaran wajib')}</small>` : ''}</div>`);
  }

  // 7. Rata-rata belanja tiap hari dalam seminggu.
  const hariKe = (d, opsi) => new Date(2024, 0, 7 + d).toLocaleDateString(LOKAL, { weekday: opsi }); // 7 Januari 2024 = Minggu
  const ramai = fakta && fakta.hari.length >= 28 && fakta.minggu.slice().sort((a, b) => b.v - a.v)[0];
  if (ramai && ramai.v) {
    const nama = esc(hariKe(ramai.d, 'long'));
    tambah('hari', `<div class="kl-atas"><small>${T('Hari paling ramai belanja')}</small><b class="kl-angka ${gerak('naik', .15, `--f:${muatKilas([nama], 24)}`)}">${nama}</b>${aman ? '' : `<p class="kl-teks">${T('rata-rata {jumlah} tiap {hari}', { jumlah: rp(Math.round(ramai.v / 1000) * 1000), hari: nama })}</p>`}</div>
      <div class="kth-hari">${fakta.minggu.map((x, i) => `<div class="${x === ramai ? 'puncak ' : ''}${gerak('tumbuh', .3 + i * .08, `height:${Math.max(9, x.v / ramai.v * 100).toFixed(1)}%`)}"><span>${esc(hariKe(x.d, 'short'))}</span></div>`).join('')}</div>`);
  }

  // 8. Satu belanja terbesar. Tanpa nominal: tanggalnya yang jadi angka besar.
  if (fakta && fakta.besar) {
    const b = fakta.besar, tanggal = opsi => keTanggal(b.tanggal).toLocaleDateString(LOKAL, opsi), angka = aman ? tanggal({ day: 'numeric', month: 'short' }) : rpPendek(b.jumlah);
    tambah('besar', `<div class="kth-bulat ${gerak('pop', .1, `--b:${fakta.namaBesar.length > 26 ? 49 : fakta.namaBesar.length > 12 ? 40 : 31}`)}"></div><div class="kl-atas"><small>${T('Belanja terbesar setahun')}</small><b class="kth-bebas" style="--f:${muatBebas(fakta.namaBesar, 21).toFixed(1)}">${esc(fakta.namaBesar)}</b></div>
      <div class="kth-isi-bulat">${garisKilas(ikonKategori(b.kategori, TIPE.KELUAR), '#ff6a3d', 1.9, gerak('pop', .5))}<b class="kl-angka ${gerak('naik', .6, `--f:${muatKilas([angka], 30, 78)}`)}">${esc(angka)}</b>
        <p class="kl-teks">${esc(tanggal(aman ? { weekday: 'long' } : { weekday: 'long', day: 'numeric', month: 'long' }))}</p>${fakta.namaBesar === namaT(b.kategori) ? '' : `<small>${esc(namaT(b.kategori))}</small>`}</div>`);
  }

  // 9. Satu titik per hari; yang besar = hari tanpa belanja (yang tercatat).
  if (fakta && fakta.kosong && fakta.hari.length >= 28) {
    const baris = Math.ceil(fakta.hari.length / 18), letak = i => [(i % 18 + .5) / 18 * 100, (Math.floor(i / 18) + .5) / baris * 100];
    tambah('kosong', `<div class="kl-atas kth-sejajar"><b class="kl-angka ${gerak('naik', .15, `--f:${[0, 42, 36, 25][String(fakta.kosong).length]}`)}">${fakta.kosong}</b><div><h2>${T('hari tanpa belanja')}</h2><p class="kl-teks">${T('dari {n} hari', { n: fakta.hari.length })}</p></div></div>
      <div class="kth-titik" style="aspect-ratio:18/${baris}" aria-hidden="true"><svg viewBox="0 0 180 ${baris * 10}">${fakta.hari.map((h, i) => (h.kosong ? '' : `<circle cx="${i % 18 * 10 + 5}" cy="${Math.floor(i / 18) * 10 + 5}" r="2.2" fill="#3f7d80"/>`)).join('')}</svg>
        ${fakta.hari.map((h, i) => (h.kosong ? `<i class="${gerak('pop', .7 + i * .002, `left:${letak(i)[0].toFixed(2)}%;top:${letak(i)[1].toFixed(2)}%`)}"></i>` : '')).join('')}</div>`);
  }

  // 10. Yang paling sering dicatat.
  if (fakta && fakta.sering.length && fakta.sering[0].n > 2) {
    const [satu, ...lain] = fakta.sering;
    tambah('sering', `<div class="kl-atas"><small>${T('Paling sering dicatat')}</small><b class="kl-angka ${gerak('naik', .15, `--f:${[0, 58, 48, 36, 29][String(satu.n).length] || 22}`)}">${satu.n}×</b><b class="kth-bebas" style="--f:${muatBebas(satu.nama, 17).toFixed(1)}">${esc(satu.nama)}</b></div>
      <div class="kth-susul">${lain.map((x, i) => `<div class="${gerak('lebar', .5 + i * .15, `width:${Math.max(58, x.n / satu.n * 100).toFixed(1)}%`)}"><b>${x.n}×</b><span>${esc(x.nama)}</span></div>`).join('')}</div>`);
  }

  // 11. Paruh akhir dibanding paruh awal, jumlah bulannya sama; tanpa pengeluaran wajib.
  const paruh = Math.floor(selesai.length / 2);
  if (paruh > 1) {
    const awal = selesai.slice(0, paruh), akhir = selesai.slice(-paruh), isi = (d, n) => d.reduce((a, b) => a + (b.x.kategori[n] || 0), 0), dasar = awal.concat(akhir).reduce((a, b) => a + b.bebas, 0);
    const ubah = Object.keys(per).filter(n => !wajib.has(n)).map(n => ({ n, a: isi(awal, n), z: isi(akhir, n) })).filter(x => x.a && (x.a + x.z) / dasar >= .03).map(x => ({ n: x.n, p: Math.round((x.z - x.a) / x.a * 100) }));
    const pilih = ubah.filter(x => x.p < 0).sort((a, b) => a.p - b.p).slice(0, 2).concat(ubah.filter(x => x.p > 0).sort((a, b) => b.p - a.p).slice(0, 2).reverse());
    const maks = Math.max(...pilih.map(x => Math.abs(x.p))), rentang = d => d[0].nama + '–' + d[d.length - 1].nama;
    if (pilih.length > 1) {
      tambah('ubah', `<div class="kl-atas"><h2>${T('Yang naik, yang turun')}</h2><p class="kl-teks">${T('{akhir} dibanding {awal}', { akhir: esc(rentang(akhir)), awal: esc(rentang(awal)) })}${wajib.size ? ', ' + T('tanpa pengeluaran wajib') : ''}</p></div>
        <div class="kth-ubah">${pilih.map((x, i) => `<div class="${x.p < 0 ? 'turun' : 'naik'}"><div class="u${i} ${gerak(x.p < 0 ? 'turun' : 'tumbuh', .3 + i * .15, `height:${(14 + Math.abs(x.p) / maks * 28).toFixed(1)}%`)}"><b>${x.p < 0 ? '−' : '+'}${Math.abs(x.p)}%</b></div><span>${esc(namaT(x.n))}</span></div>`).join('')}<hr></div>`);
    }
  }

  // 12. Siapa yang mencatat: luas bagiannya mengikuti banyaknya catatan.
  if (fakta && fakta.oleh.length) {
    const dua = fakta.oleh.slice(0, 2), lebih = fakta.oleh.slice(2).reduce((a, x) => a + x.n, 0);
    tambah('catat', `<div class="kth-orang">${dua.map((x, i) => `<div style="flex-grow:${dua.length > 1 ? Math.min(60, Math.max(40, x.n / (dua[0].n + dua[1].n) * 100)).toFixed(0) : 1}">${i ? '' : `<small>${T('{n} catatan setahun', { n: fakta.jumlah.toLocaleString(LOKAL) })}</small>`}
      <b class="kl-angka ${gerak('naik', .15 + i * .3, `--f:${muatKilas([x.nama], 35)}`)}">${esc(x.nama)}</b><p><strong style="--f:16">${x.n.toLocaleString(LOKAL)}</strong> ${T('catatan')}</p>${i && lebih ? `<small>${T('{n} catatan lagi dari anggota lain', { n: lebih.toLocaleString(LOKAL) })}</small>` : ''}</div>`).join('')}</div>`);
  }

  // 13. Julukan setahun: satu kata satu baris.
  if (keluar) {
    const ps = personaBulan({ masuk, keluar, kategori: per }, berjalan), kata = ps.nama.split(' ').filter(x => x !== '&');
    tambah('julukan', `<div class="kl-atas"><small>${T('Julukan Anda tahun itu')}</small><h2 class="kl-raksasa" style="--f:${Math.min(muatKilas(kata, 26), 78 / kata.length).toFixed(1)}">${kata.map(x => `<span>${esc(x)}</span>`).join('')}</h2>
      <p class="kl-teks">${esc(ps.ket)}${ps.emoji !== '🏆' && wajib.size ? ' ' + T('di luar pengeluaran wajib') : ''}</p></div>${garisKilas(ps.emoji, '#111412', 2.3, gerak('pop', .6), 'xMaxYMax')}`);
  }

  // 14. Pemasukan setahun = 100 kotak; yang terang = yang tersisa.
  if (masuk) {
    const n = Math.round(sisa / masuk * 100), utuh = Math.max(0, Math.min(100, n));
    tambah('seratus', `<div class="kl-atas"><small>${T('Kalau pemasukan setahun = 100 kotak')}</small>${n > 0 ? `<b class="kth-bebas" style="--f:15">${T('{n} tersisa', { n })}</b>` : `<h2>${n === 0 ? T('Semuanya terpakai, pas habis') : T('Semuanya terpakai, dan masih kurang {n} kotak', { n: -n })}</h2>`}${n > 0 ? `<p class="kl-teks">${T('{n} kotak lain sudah terpakai sepanjang tahun.', { n: 100 - utuh })}</p>` : ''}</div>
      <div class="kth-seratus" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i >= 100 - utuh ? 'utuh ' : ''}${gerak('pop', .2 + i * .007 + (i >= 100 - utuh ? .3 : 0))}"></i>`).join('')}</div>`);
  }

  // 15. Penutup: huruf nilai setahun. Tahun yang masih berjalan belum dinilai.
  const nilai = nilaiRapor({ masuk, keluar }), dinilai = masuk && !berjalan, huruf = dinilai ? nilai.huruf : ada.length + '/12', persen = Math.abs(nilai.rasio || 0) + '%', akhir = aman ? persen : uang(Math.abs(sisa));
  tambah('tutup' + (dinilai ? '-' + nilai.kelas : ''), `<div class="kth-nilai"><b class="${gerak('naik', .2, `--f:${dinilai ? 90 : muatKilas([huruf], 40)}`)}" ${dinilai ? `aria-label="${T('Nilai {huruf}', { huruf })}"` : ''}>${huruf}</b>${dinilai ? '' : `<span>${T('Bulan yang tercatat')}</span>`}</div>
    <div class="kth-papan">${masuk ? `<small>${sisa < 0 ? T('Keluar melebihi pemasukan') : T('Tersisa dari setahun')}</small><strong style="--f:${muatKilas([akhir], 13)}">${akhir}</strong>` : ''}
      <h3>${berjalan ? T('Ceritanya belum selesai') : sisa < 0 ? T('Tahun yang berat') : T('Tahun yang layak dirayakan')}</h3>
      <p>${berjalan ? T('Tahun {tahun} masih berjalan. Putar lagi nanti untuk cerita lengkapnya.', { tahun: th }) : sisa < 0 ? T('Sudah tahu ke mana uangnya pergi, jadi tahun berikutnya lebih mudah diatur.') : T('Terima kasih sudah mencatat sepanjang tahun.')}</p>
      <div class="kilas-aksi">
        <button type="button" data-aksi="kilas-tutup">${T('Tutup')}</button>
        <button type="button" class="utama" data-aksi="kilas-bagikan">${T('Bagikan')}</button>
      </div></div>`);
  return slide;
}
const wajibDipakai = r => jumlahWajib(r, namaKategoriWajib()) > 0;

const LAMA_KILAS = 6000; // ms per slide (sama dengan animasi jalan-kilas di styles.css)
function bukaKilasBalik(k) {
  const slide = slideKilas(k);
  let el = $('#kilas');
  if (!el) {
    el = document.createElement('div');
    el.id = 'kilas';
    el.className = 'kilas';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
    // Tahan layar = jeda (untuk membaca); dilepas = lanjut dari sisa waktunya, tanpa pindah slide.
    el.addEventListener('pointerdown', e => { if (e.target.closest('.kilas-zona')) jedaKilas(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(j => el.addEventListener(j, lanjutKilas));
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  el.innerHTML = `<div class="kilas-panggung">
    ${slide.map((x, i) => `<section class="kilas-slide" data-i="${i}" data-suasana="${x.s}">${x.h}</section>`).join('')}
    <div class="kilas-bar">${slide.map(() => '<i><b></b></i>').join('')}</div>
    <button type="button" class="kilas-zona kiri" data-aksi="kilas-mundur" aria-label="${T('Sebelumnya')}"></button>
    <button type="button" class="kilas-zona kanan" data-aksi="kilas-maju" aria-label="${T('Berikutnya')}"></button>
    <button type="button" class="kilas-x" data-aksi="kilas-tutup" aria-label="${T('Tutup')}"><svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>`;
  el.setAttribute('aria-label', k.length === 4 ? T('Kilas balik {tahun}', { tahun: k }) : T('Rapor Keuangan Keluarga'));
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  kilas = { k, i: -1, n: slide.length, timer: 0 };
  keSlideKilas(0);
}

function keSlideKilas(i) {
  if (!kilas) return;
  if (i >= kilas.n) return; // slide terakhir tetap tampil sampai ditutup
  const dari = kilas.i;
  kilas.i = Math.max(0, i);
  const el = $('#kilas');
  el.classList.remove('jeda');
  if (kilas.i !== dari) {
    // Slide baru menyapu di atas slide lama yang diam, jadi tulisan keduanya tidak pernah bertumpuk.
    el.querySelectorAll('.kilas-slide').forEach((s, n) => {
      s.classList.toggle('aktif', n === kilas.i);
      s.classList.toggle('tadi', n === dari);
      s.classList.toggle('mundur', n === kilas.i && kilas.i < dari);
    });
    el.dataset.suasana = el.querySelectorAll('.kilas-slide')[kilas.i].dataset.suasana; // warna bar & tombol tutup
  }
  el.querySelectorAll('.kilas-bar i').forEach((b, n) => {
    b.className = n < kilas.i ? 'lewat' : n === kilas.i ? 'jalan' : '';
  });
  clearTimeout(kilas.timer);
  kilas.sisa = LAMA_KILAS;
  kilas.mulai = Date.now();
  kilas.jeda = 0;
  if (kilas.i < kilas.n - 1) kilas.timer = setTimeout(() => keSlideKilas(kilas.i + 1), LAMA_KILAS);
}
function jedaKilas() {
  if (!kilas || kilas.jeda) return;
  clearTimeout(kilas.timer);
  kilas.jeda = Date.now();
  kilas.sisa -= kilas.jeda - kilas.mulai;
  $('#kilas').classList.add('jeda');
}
function lanjutKilas() {
  if (!kilas || !kilas.jeda) return;
  if (Date.now() - kilas.jeda > 300) kilas.abaikan = Date.now() + 60; // ini menahan, bukan mengetuk
  kilas.jeda = 0;
  kilas.mulai = Date.now();
  $('#kilas').classList.remove('jeda');
  clearTimeout(kilas.timer);
  if (kilas.i < kilas.n - 1) kilas.timer = setTimeout(() => keSlideKilas(kilas.i + 1), Math.max(300, kilas.sisa));
}
const ketukKilas = arah => { if (kilas && !(kilas.abaikan > Date.now())) keSlideKilas(kilas.i + arah); };

function tutupKilasBalik() {
  if (!kilas) return;
  clearTimeout(kilas.timer);
  kilas = null;
  const el = $('#kilas');
  if (el) el.hidden = true;
  document.body.style.overflow = '';
}

Object.assign(AKSI, {
  'kilas-maju': () => ketukKilas(1),
  'kilas-mundur': () => ketukKilas(-1),
  'kilas-tutup': () => tutupKilasBalik(),
  'kilas-bagikan': el => { const k = el.dataset.bulan || (kilas && kilas.k); if (k) bagikanVideoRapor(k, true); },
  'video-rapor-ulang': () => { if (videoRapor) bagikanVideoRapor(videoRapor.k, videoRapor.aman, true); },
  'video-rapor-mode': el => { const v = videoRapor; if (v && v.aman !== (el.dataset.aman === '1')) bagikanVideoRapor(v.k, el.dataset.aman === '1'); },
  'kilas-putar': async el => {
    const k = el.dataset.bulan;
    if (k.length === 4) { el.disabled = true; try { await siapkanTahun(k); } finally { el.disabled = false; } }
    bukaKilasBalik(k);
  },
});

// ---------- Rapor bulanan jadi video ----------
// Dibuat di HP ini juga (video-rapor.js, dimuat saat diperlukan), lalu ditonton dulu sebelum dibagikan atau diunduh.

/*
 * Tiap pilihan (tanpa / dengan nominal) punya pekerjaan sendiri. Yang tidak sedang dilihat dijeda, lalu dilanjutkan dari persen terakhir
 * saat dibuka lagi; yang sudah jadi langsung diputar. Dibuat ulang hanya lewat tombol "Buat ulang".
 */
const KERJA_VIDEO = new Map(); // kunci → { k, aman, kunci, waktu (mulai dibuat), angka, kanvas, x (kemajuan 0–1), blob, batal, bangun }
const MAKS_VIDEO = 4;          // video jadi yang disimpan di memori selama aplikasi terbuka
let videoRapor = null; // pekerjaan yang sedang  sedang dibuat atau ditampilkan
const muatSkrip = src => new Promise((ok, gagal) => {
  const s = document.createElement('script');
  s.src = src; s.onload = ok; s.onerror = () => { s.remove(); gagal(Error(T('Tidak bisa memuat pembuat video. Periksa koneksi internet.'))); };
  document.head.appendChild(s);
});
const videoTampil = v => videoRapor === v && v.kanvas.isConnected && !$('#sheet').hidden;
/** Dipanggil pembuat video di tiap bingkai: menunggu selama pekerjaannya tidak sedang dilihat. → true kalau sempat menunggu. */
async function jedaVideo(v) {
  if (v.batal || videoTampil(v)) return false;
  while (!v.batal && !videoTampil(v)) await new Promise(ok => { v.bangun = ok; });
  return true;
}
function buangVideo(v) {
  v.batal = true;
  KERJA_VIDEO.delete(v.kunci);
  if (v.bangun) v.bangun();
}
const periodeVideo = k => (k.length === 4 ? Array.from({ length: 12 }, (_, i) => k + '-' + String(i + 1).padStart(2, '0')) : [k]);
const angkaVideo = k => JSON.stringify(periodeVideo(k).map(ringkasBulan));
/**
 * Video ini sudah ketinggalan? Ya kalau ada transaksi di periodenya yang ditambah atau diubah setelah video mulai dibuat.
 * Angkanya ikut dibandingkan, karena transaksi yang dihapus atau baru terkirim dari HP lain tidak ketahuan dari waktunya.
 */
const videoBasi = v => periodeVideo(v.k).some(b => ((S.data.ubahan || {})[b] || '') > v.waktu) || angkaVideo(v.k) !== v.angka;
/** k: bulan ('yyyy-mm') atau tahun ('yyyy'), lihat slideKilas. ulang: buang yang lama, mulai dari awal. */
async function bagikanVideoRapor(k, aman, ulang) {
  const tahunan = k.length === 4;
  const kunci = [S.data.spreadsheetId, k, aman ? 1 : 0].join('|');
  let v = KERJA_VIDEO.get(kunci);
  if (v && (ulang || (!v.blob && videoBasi(v)))) { buangVideo(v); v = null; } // setengah jadi dengan angka lama tidak dilanjutkan
  // Pekerjaan setengah jadi dari periode atau buku lain dilepas: pembuat video di HP terbatas.
  [...KERJA_VIDEO.values()].filter(x => !x.blob && (x.k !== k || x.buku !== S.data.spreadsheetId)).forEach(buangVideo);
  const baru = !v;
  if (baru) {
    const kanvas = document.createElement('canvas');
    kanvas.width = 1080; kanvas.height = 1920; kanvas.setAttribute('aria-hidden', 'true');
    const n = new Date(), waktu = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 19); // jam HP, sama dengan kolom Diubah Pada
    v = { k, aman, kunci, waktu, angka: angkaVideo(k), kanvas, buku: S.data.spreadsheetId, x: 0, blob: null, batal: false, bangun: null };
  }
  KERJA_VIDEO.delete(kunci); KERJA_VIDEO.set(kunci, v); // yang terakhir dibuka di urutan paling belakang
  [...KERJA_VIDEO.values()].slice(0, -MAKS_VIDEO).forEach(buangVideo);
  videoRapor = v;
  tutupKilasBalik(); // lembarnya ada di bawah layar rapor
  const judul = tahunan ? T('Kilas balik {tahun}', { tahun: k }) : T('Rapor {bulan}', { bulan: namaBulan(k) });
  bukaSheet(judul, `
    <div class="chips">
      <button type="button" class="chip ${aman ? 'aktif' : ''}" data-aksi="video-rapor-mode" data-aman="1" aria-pressed="${!!aman}">${T('🔒 Tanpa nominal')}</button>
      <button type="button" class="chip ${aman ? '' : 'aktif'}" data-aksi="video-rapor-mode" data-aman="0" aria-pressed="${!aman}">${T('Dengan nominal')}</button>
    </div>
    <p class="info-kecil">${aman ? T('Aman dibagikan: hanya persen & emoji, tanpa angka rupiah.') : T('Nominal rupiah ikut tampil. Bagikan hanya ke orang yang Anda percaya.')}</p>
    <div class="pratinjau-bagikan video-rapor"></div>
    <div class="aksi-form" id="aksi-video-rapor"><p class="maju-video" role="status"><span>${T('Membuat video…')}</span> <b></b><i></i></p></div>${KOTAK_AJAK()}`);
  const kotak = $('#sheet-isi .video-rapor');
  if (v.blob) return tampilVideoRapor(v, judul);
  kotak.appendChild(v.kanvas);
  majuVideo(v);
  tandaiVideoBasi();
  if (!baru) { if (v.bangun) v.bangun(); return; } // dilanjutkan oleh pekerjaan yang dijeda
  try {
    if (typeof VIDEO_RAPOR === 'undefined') await muatSkrip('assets/video-rapor.js');
    if (typeof Mp4Muxer === 'undefined') await muatSkrip('studio/mp4-muxer.js');
    if (typeof SUARA_ALAT === 'undefined') await muatSkrip('studio/suara.js').catch(() => {}); // tanpa ini videonya tetap jadi, hanya tidak bermusik
    if (tahunan) await siapkanTahun(k);
    const blob = await VIDEO_RAPOR.buat(slideKilas(k, aman), v.kanvas, x => { v.x = x; if (videoTampil(v)) majuVideo(v); }, () => v.batal, () => jedaVideo(v));
    if (!blob || v.batal) return;
    v.blob = blob;
    if (videoTampil(v)) tampilVideoRapor(v, judul);
    v.kanvas.width = v.kanvas.height = 0; // memori kanvas dilepas, tinggal videonya
  } catch (e) {
    const tampil = videoTampil(v), batal = v.batal;
    buangVideo(v);
    if (batal || !tampil) return; // dicoba lagi saat tabnya dibuka
    // Browser lama tidak bisa membuat video: gantinya satu gambar.
    toast(T('Video tidak bisa dibuat: {pesan}', { pesan: pesanError(e) }), true);
    await (tahunan ? bagikanTahunan(k, aman) : bukaBagikanStory(k));
  }
}
function majuVideo(v) {
  const maju = $('#aksi-video-rapor .maju-video');
  if (!maju) return;
  maju.querySelector('b').textContent = Math.round(v.x * 100) + '%'; maju.style.setProperty('--p', v.x);
}
/** Penanda kedaluwarsa: di atas video yang terbuka, dan titik di pilihan yang videonya sudah ketinggalan. Dipanggil lagi tiap data dimuat ulang. */
function tandaiVideoBasi() {
  const v = videoRapor;
  if (!v || $('#sheet').hidden || !$('#sheet-isi .video-rapor')) return;
  document.querySelectorAll('[data-aksi="video-rapor-mode"]').forEach(el => {
    const x = KERJA_VIDEO.get([v.buku, v.k, el.dataset.aman].join('|'));
    el.classList.toggle('basi', !!(x && x.blob && videoBasi(x)));
  });
  const ada = $('#video-basi'), basi = !!v.blob && videoBasi(v);
  if (!basi) { if (ada) ada.remove(); return; }
  if (ada) return;
  const d = new Date(v.waktu), jam = d.toLocaleDateString(LOKAL, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(LOKAL, { hour: '2-digit', minute: '2-digit' });
  $('#sheet-isi .video-rapor').insertAdjacentHTML('beforebegin', `<div class="video-basi" id="video-basi" role="status">${svg('peringatan')}<p><b>${T('Video ini kedaluwarsa')}</b>${T('Dibuat {waktu}. Setelah itu ada transaksi yang ditambah atau berubah.', { waktu: esc(jam) })}</p>
    <button type="button" class="btn" data-aksi="video-rapor-ulang">${T('Buat ulang')}</button></div>`);
}
/** Video yang sudah jadi di lembar yang terbuka. */
function tampilVideoRapor(v, judul) {
  const { k, aman, blob } = v, tahunan = k.length === 4, r = ringkasBulan(k), ps = personaBulan(r);
  const keterangan = tahunan ? keteranganTahun(k, aman) : aman ? T('Rangkuman {bulan} saya: {persona} {emoji}', { bulan: namaBulan(k), persona: ps.nama, emoji: ps.emoji }) : T('Ringkasan keuangan {bulan}: pemasukan {masuk}, pengeluaran {keluar}, selisih {selisih}.', { bulan: namaBulan(k), masuk: rp(r.masuk), keluar: rp(r.keluar), selisih: rp(r.masuk - r.keluar) });
  const bisaBagi = siapkanBagikan(blob, (tahunan ? 'kilas-balik-' : 'rapor-') + k + '.mp4', judul, keterangan);
  $('#sheet-isi .video-rapor').innerHTML = `<video src="${GAMBAR_BAGIKAN.url}" controls autoplay muted loop playsinline aria-label="${esc(judul)}"></video>`;
  $('#aksi-video-rapor').innerHTML = `
      <p class="info-kecil suara-video">${blob.bersuara ? T('🔊 Ada musiknya. Ketuk ikon suara di video untuk mendengar.') : T('HP ini belum bisa menambahkan musik, jadi videonya tanpa suara.')}</p>
      <button type="button" class="btn ${bisaBagi ? 'btn-kedua' : 'btn-utama'}" data-aksi="pratinjau-simpan">${T('⬇️ Unduh video')}</button>
      ${bisaBagi ? `<button type="button" class="btn btn-utama" data-aksi="pratinjau-bagikan">${T('📤 Bagikan')}</button>` : ''}
      <button type="button" class="tombol-teks ulang-video" data-aksi="video-rapor-ulang">${svg('ulang')}${T('Buat ulang')}</button>`;
  tandaiVideoBasi();
}

// ---------- Ringkasan hasil suara ----------
// Setelah bicara, hasil aturan biasa (tanpa AI, instan) langsung tampil di kartu: Simpan, Koreksi, atau Ulangi.
// Kalau ada kunci Gemini, AI ikut membaca kalimatnya di belakang layar. Begitu selesai dan hasilnya berbeda,
// muncul dialog "Pakai versi AI?": Ya = isian diganti versi AI (bisa dikembalikan), Tidak = versi AI diabaikan.

let hasilSuara = null; // { teks, h, sebelum, urutan, banyak, ai, versiAturan, daftarAi, cadangan }
let urutanSuara = 0;   // hasil AI yang datang terlambat (sudah bicara lagi / kartu ditutup) diabaikan
const BATAS_AI_SUARA = 20000;

/** Wadah kartu ringkasan (dibuat sekali). */
function kartuRingkasSuara() {
  let el = $('#ringkas-suara');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ringkas-suara';
    el.className = 'sesi ringkas-suara';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'ringkas-judul');
    document.body.appendChild(el);
  }
  return el;
}

/** Isian form yang diubah oleh hasil suara (untuk dikembalikan saat Ulangi / ganti versi). */
function ambilIsianSuara() {
  return { tipe: F.tipe, jumlah: F.jumlah, kategori: F.kategori, dompet: F.dompet, dompetTujuan: F.dompetTujuan,
    tanggal: F.tanggal, catatan: F.catatan, biayaAdmin: F.biayaAdmin || 0, biayaLain: F.biayaLain, dompetDipilih: F.dompetDipilih };
}

/** Hasil suara yang sedang tampil masih sama dengan sesi bicara `urutan` (belum ditutup / bicara lagi)? */
function sesiSuaraMasih(urutan) {
  return !!(F && hasilSuara && hasilSuara.urutan === urutan && urutan === urutanSuara && jenisRingkas === 'suara'
    && $('#ringkas-suara') && !$('#ringkas-suara').hidden);
}

/**
 * Hasil suara final → kartu ringkasan dari aturan biasa (bacaKetikCepat), tanpa menunggu apa pun.
 * Ada kunci Gemini & online → AI membaca kalimat yang sama di belakang (lihat pahamiSuaraDiBelakang).
 */
function tampilRingkasanSuara(teks) {
  if (!F) return;
  const urutan = ++urutanSuara;
  tutupTawaranAi();
  bacaFieldTrx();
  const pakaiAi = (S.data.kunciGemini || []).length && navigator.onLine;
  hasilSuara = { teks, urutan, sebelum: ambilIsianSuara(), ai: pakaiAi ? 'proses' : '' };
  ringkasEdit = '';
  terapkanVersiSuara(pecahKalimat(teks.slice(0, 300), F.tipeDipilih), true);
  hasilSuara.versiAturan = isiVersiSuara();
  getar();
  if (pakaiAi) pahamiSuaraDiBelakang(teks, urutan);
}

/** Pasang satu versi hasil (aturan / AI) ke kartu & form; form dimulai lagi dari isian sebelum bicara. */
function terapkanVersiSuara(daftar, pertama) {
  const st = hasilSuara;
  Object.assign(F, st.sebelum);
  renderFormTrx();
  jenisRingkas = 'suara';
  if (daftar.length > 1) { banyakSuara = null; return tampilBanyakSuara(st.teks, daftar, st); }
  banyakSuara = null;
  st.banyak = false;
  st.h = daftar[0] || Object.assign(bacaKetikCepat(st.teks.slice(0, 300), F.tipeDipilih), { sumber: 'aturan' });
  isiFormCepat(st.h);
  gambarRingkasSuara(pertama);
}

/** Isi versi yang sedang tampil, sebagai daftar transaksi (untuk dibandingkan dengan versi AI). */
function isiVersiSuara() {
  if (hasilSuara.banyak) return (banyakSuara || []).map(x => Object.assign({}, x));
  return [Object.assign({}, ambilIsianSuara())];
}

/** Salinan keadaan kartu sekarang, supaya versi yang lain bisa dikembalikan. */
function cadanganSuara() {
  return hasilSuara.banyak
    ? { banyak: (banyakSuara || []).map(x => Object.assign({}, x)) }
    : { isian: ambilIsianSuara(), h: hasilSuara.h };
}
function pulihkanSuara(c) {
  const st = hasilSuara;
  Object.assign(F, st.sebelum);
  renderFormTrx();
  if (c.banyak) {
    st.banyak = true;
    banyakSuara = c.banyak.map(x => Object.assign({}, x));
    gambarBanyakSuara(st.teks);
  } else {
    st.banyak = false;
    banyakSuara = null;
    st.h = c.h;
    Object.assign(F, c.isian);
    renderFormTrx();
    gambarRingkasSuara(false);
  }
}

/** AI membaca kalimat di belakang layar; kartu tidak ditahan. Gagal / lama → diam-diam tetap memakai versi tanpa AI. */
async function pahamiSuaraDiBelakang(teks, urutan) {
  const t0 = performance.now();
  let daftarAi = null;
  try {
    const konteks = {
      hariIni: hariIni(),
      tipeDipilih: F.tipeDipilih === TIPE.MASUK ? F.tipeDipilih : '',
      kategori: S.data.kategori.map(k => ({ nama: k.nama, tipe: k.tipe })),
      dompet: dompetBiasa().map(w => w.nama),
      tabungan: S.data.dompet.filter(w => !dompetBiasa().includes(w) && w.jenis !== JENIS.UTANG).map(w => w.nama),
    };
    const r = await Promise.race([
      api('pahamiKalimat', teks, konteks),
      new Promise((_, gagal) => setTimeout(() => gagal(new Error('lama')), BATAS_AI_SUARA)),
    ]);
    if (r) {
      const t = bacaTanggalLisan(angkaDariKata(teks)).tanggal;
      daftarAi = (Array.isArray(r.transaksi) ? r.transaksi : [r]).slice(0, 8).map(x => {
        const y = rapikanHasilAi(x);
        if (t) y.tanggal = t;
        return y;
      }).filter(y => y.jumlah || y.catatan);
    }
    console.log('suara: AI menjawab di belakang dalam ' + Math.round(performance.now() - t0) + ' ms');
  } catch (e) {
    console.warn('AI suara gagal setelah ' + Math.round(performance.now() - t0) + ' ms, tetap versi tanpa AI:', e.message);
  }
  if (!sesiSuaraMasih(urutan)) return; // sudah disimpan / ditutup / bicara lagi
  if (!daftarAi || !daftarAi.length) { hasilSuara.ai = ''; return perbaruiStatusAi(); }
  hasilSuara.daftarAi = daftarAi;
  if (!versiAiBeda(hasilSuara.versiAturan, daftarAi)) { hasilSuara.ai = 'sama'; return perbaruiStatusAi(); }
  hasilSuara.ai = 'tawar';
  perbaruiStatusAi();
  tampilTawaranAi();
}

/** Versi AI berbeda dari versi tanpa AI? Isian yang tidak disebut AI (kosong) dianggap sama; catatan tidak dibandingkan. */
function bedaIsian(a, b) {
  const beda = [];
  if ((b.tipe || TIPE.KELUAR) !== (a.tipe || TIPE.KELUAR)) beda.push('tipe');
  const nilai = (o, k) => (k === 'tanggal' ? o.tanggal || hariIni() : o[k]); // tanggal kosong = hari ini
  ['jumlah', 'kategori', 'dompet', 'dompetTujuan', 'tanggal', 'biayaAdmin'].forEach(k => { if (b[k] && nilai(b, k) !== nilai(a, k)) beda.push(k); });
  return beda;
}
function versiAiBeda(aturan, ai) {
  if (!aturan || aturan.length !== ai.length) return true;
  return ai.some((x, i) => bedaIsian(aturan[i], x).length);
}

/** Baris kecil di kartu tentang AI: sedang memeriksa / hasil sama / sedang memakai versi AI (bisa dikembalikan). */
function statusAiSuara() {
  const st = hasilSuara;
  const isi = !st ? '' : st.ai === 'proses' ? `<span class="titik-ai" aria-hidden="true"></span>${T('AI ikut memeriksa di belakang…')}`
    : st.ai === 'sama' ? T('🤖 AI membaca hal yang sama ✔')
    : st.ai === 'dipakai' ? `${T('🤖 Memakai versi AI')} <button type="button" class="tombol-teks" data-aksi="suara-versi-aturan">${T('↩ Kembali ke versi tanpa AI')}</button>`
    : st.ai === 'aturan' ? `${T('🎤 Versi tanpa AI')} <button type="button" class="tombol-teks" data-aksi="suara-versi-ai">${T('🤖 Pakai versi AI')}</button>`
    : st.ai === 'tawar' ? T('🤖 Versi AI sudah siap')
    : '';
  return `<p class="status-ai-suara" id="status-ai-suara" aria-live="polite" ${isi ? '' : 'hidden'}>${isi}</p>`;
}
/** Ganti baris status saja (kartu tidak digambar ulang, isian yang sedang diketik tidak hilang). */
function perbaruiStatusAi() {
  const el = $('#status-ai-suara');
  if (el) el.outerHTML = statusAiSuara();
}

/** Dialog di atas kartu: isi versi AI (yang berbeda ditandai), Ya / Tidak. */
function tampilTawaranAi() {
  const st = hasilSuara;
  let el = $('#tawaran-ai');
  if (!el) {
    el = document.createElement('div');
    el.id = 'tawaran-ai';
    el.className = 'sesi tawaran-ai';
    el.setAttribute('role', 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'tawaran-ai-judul');
    document.body.appendChild(el);
  }
  const aturan = st.versiAturan || [];
  const sejajar = aturan.length === st.daftarAi.length; // jumlah transaksi sama → bandingkan baris per baris
  el.innerHTML = `
    <div class="sesi-kartu kartu-ringkas kartu-tawaran-ai">
      <span class="label-ringkas" id="tawaran-ai-judul">${T('🤖 Pakai hasil AI?')}</span>
      <p class="status-ringkas">${aturan.length !== st.daftarAi.length
        ? T('AI membacanya sebagai {n} transaksi:', { n: st.daftarAi.length })
        : T('AI membaca kalimatmu sedikit berbeda (yang berbeda ditandai):')}</p>
      <div class="daftar-banyak">${st.daftarAi.map((x, i) => {
        const lama = sejajar ? aturan[i] : null;
        const beda = lama ? bedaIsian(lama, x) : [];
        const tanda = (k, teks) => ([].concat(k).some(x => beda.includes(x)) ? `<mark>${teks}</mark>` : teks);
        const transfer = x.tipe === TIPE.TRANSFER;
        const ikon = transfer ? '🔁' : x.kategori ? ikonKategori(x.kategori, x.tipe) : '🏷️';
        const dompet = x.dompet || (lama && lama.dompet) || st.sebelum.dompet || '';
        const rinci = [
          transfer ? tanda('dompet', esc(namaT(dompet))) + ' → ' + tanda('dompetTujuan', esc(namaT(x.dompetTujuan || '?')))
            : tanda('kategori', esc(x.kategori ? namaT(x.kategori) : T('Tanpa kategori'))),
          transfer ? (x.biayaAdmin ? tanda('biayaAdmin', T('admin {jumlah}', { jumlah: rp(x.biayaAdmin) })) : '') : tanda('dompet', esc(namaT(dompet))),
          tanda('tanggal', esc(labelHariPendek(x.tanggal || (lama && lama.tanggal) || st.sebelum.tanggal || hariIni()))),
        ].filter(Boolean).join(' · ');
        return `<div class="baris-banyak">
          <span class="ikon-ringkas">${ilus(ikon)}</span>
          <span class="isi"><b>${esc(x.catatan || namaT(x.kategori || x.tipe))}</b><small>${rinci}</small></span>
          <b class="nominal ${x.tipe === TIPE.MASUK ? 'masuk' : transfer ? '' : 'keluar'}">${tanda(['jumlah', 'tipe'],
            x.jumlah ? (x.tipe === TIPE.MASUK ? '+' : transfer ? '' : '−') + rp(x.jumlah) : '—')}</b>
        </div>`;
      }).join('')}</div>
      <p class="status-ringkas">${T('Ya = isian diganti versi AI (masih bisa dikembalikan). Tidak = tetap memakai versi sekarang.')}</p>
      <div class="aksi-ringkas">
        <button type="button" class="btn btn-hapus" data-aksi="tawaran-ai-tidak">${T('Tidak')}</button>
        <button type="button" class="btn btn-utama" data-aksi="tawaran-ai-ya">${T('Ya, pakai AI')}</button>
      </div>
    </div>`;
  el.hidden = false;
  getar();
  setTimeout(() => { const b = el.querySelector('[data-aksi="tawaran-ai-ya"]'); if (b) b.focus(); }, 50);
}
function tutupTawaranAi() {
  const el = $('#tawaran-ai');
  if (!el || el.hidden) return false;
  el.hidden = true;
  return true;
}

function gambarRingkasSuara(pertama) {
  if (!F || !hasilSuara || hasilSuara.banyak) return;
  jenisRingkas = 'suara';
  const kurang = kurangRingkas();
  const el = kartuRingkasSuara();
  el.innerHTML = `
    <div class="sesi-kartu kartu-ringkas ${pertama ? '' : 'diam'}">
      <span class="label-ringkas" id="ringkas-judul">${hasilSuara.h && hasilSuara.h.sumber === 'ai' ? T('🤖 Dipahami AI · yang akan dicatat') : T('🎤 Yang akan dicatat')}</span>
      <p class="kutipan-suara">“${esc(hasilSuara.teks)}”</p>
      ${statusAiSuara()}
      ${nominalRingkas()}
      ${isianRingkas()}
      <p class="peringatan-ringkas" id="kurang-ringkas" ${kurang.length ? '' : 'hidden'}>⚠️ ${kurang.join(' · ')}</p>
      <div class="aksi-ringkas">
        <button type="button" class="btn btn-hapus" data-aksi="ringkas-koreksi">${T('✏️ Koreksi')}</button>
        <button type="button" class="btn btn-utama" data-aksi="ringkas-simpan" ${kurang.length ? 'disabled' : ''}>${T('✔ Simpan')}</button>
      </div>
      <button type="button" class="tombol-teks" data-aksi="ringkas-ulang">${T('🎤 Ulangi bicara')}</button>
    </div>`;
  el.hidden = false;
  if (pertama) setTimeout(() => { const b = el.querySelector('#r-jumlah') || el.querySelector('[data-aksi="ringkas-simpan"]:not([disabled])') || el.querySelector('[data-aksi="ringkas-koreksi"]'); if (b) b.focus(); }, 50);
}

// ---------- Kartu konfirmasi (suara & struk): isian bisa dilengkapi langsung di kartu ----------

let ringkasEdit = '';   // bagian yang sedang dibuka untuk diubah: 'jumlah' | 'kategori' | 'dompet' | 'tujuan' | 'tanggal' | 'label-baru'
let jenisRingkas = '';  // 'suara' | 'struk'

function kurangRingkas() {
  const k = [];
  if (!F.jumlah) k.push(T('Nominal belum terbaca'));
  if (F.tipe !== TIPE.TRANSFER && !F.kategori) k.push(T('Kategori belum dipilih'));
  if (!F.dompet) k.push(T('Dompet belum dipilih'));
  if (F.tipe === TIPE.TRANSFER && (!F.dompetTujuan || F.dompetTujuan === F.dompet)) k.push(T('Dompet tujuan belum dipilih'));
  return k;
}

/** Nominal besar (ketuk untuk mengubah); kosong → langsung kotak isian. */
function nominalRingkas() {
  const masuk = F.tipe === TIPE.MASUK, transfer = F.tipe === TIPE.TRANSFER;
  const tanda = masuk ? '+' : transfer ? '' : '−';
  const isi = !F.jumlah || ringkasEdit === 'jumlah';
  return `<button type="button" class="nominal-ringkas ${masuk ? 'masuk' : transfer ? '' : 'keluar'} ${F.jumlah ? '' : 'belum'}" data-aksi="ringkas-edit" data-k="jumlah" aria-label="${T('Ubah nominal')}">
      <small>${esc(namaT(F.tipe))}</small><span id="angka-ringkas">${F.jumlah ? tanda + rp(F.jumlah) : 'Rp —'}</span></button>
    ${isi ? `<label class="isi-jumlah-ringkas"><span>Rp</span><input id="r-jumlah" class="input-rp" inputmode="numeric" autocomplete="off" placeholder="${T('Isi nominal')}" value="${F.jumlah ? formatAngka(F.jumlah) : ''}"></label>` : ''}`;
}

/** Baris kategori / dompet / tanggal / label: yang kosong langsung terbuka pilihannya, yang terisi bisa diketuk untuk diubah. */
function isianRingkas() {
  const transfer = F.tipe === TIPE.TRANSFER;
  const baris = (k, ikon, label, nilai, kosong) => {
    const buka = ringkasEdit === k || kosong;
    return `<button type="button" class="baris-ringkas bisa-ubah ${kosong ? 'belum' : ''}" data-aksi="ringkas-edit" data-k="${k}" aria-expanded="${buka}">
      <span class="ikon-ringkas">${ikon}</span><span class="isi"><small>${label}</small><b>${nilai}</b></span>
      <span class="ubah-ringkas">${kosong ? T('Pilih') : buka ? T('Tutup') : T('Ubah')}</span></button>`;
  };
  const pilihan = (k, daftar, terpilih) => `<div class="pilih-ringkas">${daftar.map(([nama, ikon]) =>
    `<button type="button" class="chip ${nama === terpilih ? 'aktif' : ''}" data-aksi="ringkas-isi" data-k="${k}" data-v="${esc(nama)}"><span class="ilus-chip">${ilus(ikon)}</span>${esc(namaT(nama))}</button>`).join('')}</div>`;
  const dompet = S.data.dompet.find(w => w.nama === F.dompet);
  const tujuan = S.data.dompet.find(w => w.nama === F.dompetTujuan);
  const daftarDompet = (transfer ? dompetTransfer().filter(w => w.jenis !== JENIS.UTANG) : dompetBiasa()).map(w => [w.nama, w.ikon]);
  const tujuanSalah = !F.dompetTujuan || F.dompetTujuan === F.dompet;
  const label = labelDari(F.catatan)[0] || '';
  const semuaLabel = Array.from(new Set((label ? [label] : []).concat(labelTerakhir())));
  const tgl = F.tanggal || hariIni();
  let h = '<div class="daftar-ringkas">';
  if (!transfer) {
    h += baris('kategori', ilus(F.kategori ? ikonKategori(F.kategori, F.tipe) : '🏷️'), T('Kategori'), F.kategori ? esc(namaT(F.kategori)) : T('Belum dipilih'), !F.kategori);
    if (ringkasEdit === 'kategori' || !F.kategori) h += pilihan('kategori', S.data.kategori.filter(k => k.tipe === F.tipe).map(k => [k.nama, k.ikon]), F.kategori);
  }
  h += baris('dompet', ilus(dompet ? dompet.ikon : '👛'), transfer ? T('Dari dompet') : T('Dompet'), F.dompet ? esc(namaT(F.dompet)) : T('Belum dipilih'), !F.dompet);
  if (ringkasEdit === 'dompet' || !F.dompet) h += pilihan('dompet', daftarDompet, F.dompet);
  if (transfer) {
    h += baris('tujuan', ilus(tujuan ? tujuan.ikon : '👛'), T('Ke dompet'), F.dompetTujuan ? esc(namaT(F.dompetTujuan)) : T('Belum dipilih'), tujuanSalah);
    if (ringkasEdit === 'tujuan' || tujuanSalah) h += pilihan('tujuan', daftarDompet.filter(([n]) => n !== F.dompet), F.dompetTujuan);
    if (!F.id) {
      const biaya = F.biayaAdmin || 0;
      h += baris('admin', '🧾', T('Biaya admin'), biaya ? T('{jumlah} · jadi pengeluaran', { jumlah: rp(biaya) }) : T('Tanpa biaya'), false);
      if (ringkasEdit === 'admin') h += `<div class="pilih-ringkas">${[0].concat(BIAYA_ADMIN).map(n =>
        `<button type="button" class="chip ${n === biaya ? 'aktif' : ''}" data-aksi="ringkas-isi" data-k="admin" data-v="${n}">${n ? formatAngka(n) : T('Tanpa biaya')}</button>`).join('')}
        <input class="field input-rp" id="r-admin" inputmode="numeric" autocomplete="off" style="background:var(--card)" placeholder="${T('Isi sendiri')}" aria-label="${T('Biaya admin')}" value="${biaya && !BIAYA_ADMIN.includes(biaya) ? formatAngka(biaya) : ''}"></div>`;
    }
  }
  if (F.catatan) h += `<div class="baris-ringkas"><span class="ikon-ringkas">📝</span><span class="isi"><small>${T('Catatan')}</small><b>${esc(F.catatan)}</b></span></div>`;
  h += baris('tanggal', '📅', T('Tanggal'), esc(labelHariPendek(tgl)), false);
  if (ringkasEdit === 'tanggal') h += `<div class="pilih-ringkas"><input class="field" type="date" id="r-tanggal" value="${esc(tgl)}" max="${geserHari(hariIni(), 1)}"></div>`;
  h += `<div class="baris-ringkas"><span class="ikon-ringkas">🏷️</span><span class="isi"><small>${T('Label (opsional)')}</small>
      <select id="r-label" class="pilih-label" aria-label="${T('Label (opsional)')}">
        <option value="">${T('Tanpa label')}</option>
        ${semuaLabel.map(l => `<option value="${esc(l)}" ${l === label ? 'selected' : ''}>#${esc(l)}</option>`).join('')}
        <option value="__baru">${T('＋ Label baru…')}</option>
      </select></span></div>`;
  if (ringkasEdit === 'label-baru') {
    h += `<div class="pilih-ringkas label-baru-ringkas"><span>#</span><input class="field" id="r-label-baru" maxlength="30" autocomplete="off" placeholder="${T('mis. lebaran')}">
      <button type="button" class="btn btn-utama btn-kecil" data-aksi="ringkas-label-pakai">${T('Pakai')}</button></div>`;
  }
  return h + '</div>';
}

/** Gambar ulang kartu yang sedang tampil setelah isian diubah (tanpa animasi masuk). */
function segarkanRingkas() {
  if (!F) return;
  renderFormTrx(); // form di belakang ikut berubah
  if (jenisRingkas === 'struk') tampilRingkasanStruk(false);
  else gambarRingkasSuara(false);
}

/** Nominal diketik di kartu: form & tombol Simpan ikut berubah tanpa menggambar ulang kartu (fokus tidak hilang). */
document.addEventListener('input', e => {
  if (e.target.id !== 'r-jumlah' || !F) return;
  F.jumlah = angka(e.target.value);
  if ($('#f-jumlah')) $('#f-jumlah').value = F.jumlah ? formatAngka(F.jumlah) : '';
  const angkaEl = $('#angka-ringkas');
  if (angkaEl) angkaEl.parentElement.classList.toggle('belum', !F.jumlah);
  if (angkaEl) angkaEl.textContent = F.jumlah ? (F.tipe === TIPE.MASUK ? '+' : F.tipe === TIPE.TRANSFER ? '' : '−') + rp(F.jumlah) : 'Rp —';
  const kurang = kurangRingkas();
  const p = $('#kurang-ringkas');
  if (p) { p.hidden = !kurang.length; p.textContent = '⚠️ ' + kurang.join(' · '); }
  const tombol = document.querySelector('#ringkas-suara [data-aksi="ringkas-simpan"], #ringkas-suara [data-aksi="ringkas-struk-simpan"]');
  if (tombol) tombol.disabled = !!kurang.length;
});
document.addEventListener('change', e => {
  if (!F || !e.target.closest || !e.target.closest('#ringkas-suara')) return;
  if (e.target.id === 'r-tanggal' && e.target.value) {
    bacaFieldTrx();
    F.tanggal = e.target.value;
    ringkasEdit = '';
    segarkanRingkas();
  }
  if (e.target.id === 'r-admin') {
    bacaFieldTrx();
    F.biayaAdmin = angka(e.target.value);
    F.biayaLain = false;
    ringkasEdit = '';
    segarkanRingkas();
  }
  if (e.target.id === 'r-label') {
    if (e.target.value === '__baru') {
      ringkasEdit = 'label-baru';
      segarkanRingkas();
      setTimeout(() => $('#r-label-baru') && $('#r-label-baru').focus(), 50);
      return;
    }
    bacaFieldTrx();
    pasangLabel(e.target.value);
    ringkasEdit = '';
    segarkanRingkas();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'r-label-baru') { e.preventDefault(); AKSI['ringkas-label-pakai'](); }
  if (e.key === 'Enter' && e.target.id === 'r-jumlah') { e.preventDefault(); e.target.blur(); }
});

/** Satu label per transaksi dari kartu: label lama di catatan diganti. */
function pasangLabel(label) {
  const bersih = String(F.catatan || '').replace(POLA_LABEL, '').replace(/\s{2,}/g, ' ').trim();
  F.catatan = label ? (bersih ? bersih + ' ' : '') + '#' + label : bersih;
}

Object.assign(AKSI, {
  'ringkas-edit': el => {
    const k = el.dataset.k;
    if (k === 'jumlah' && !F.jumlah) return $('#r-jumlah') && $('#r-jumlah').focus();
    ringkasEdit = ringkasEdit === k ? '' : k;
    bacaFieldTrx();
    segarkanRingkas();
    if (ringkasEdit === 'jumlah') setTimeout(() => { const i = $('#r-jumlah'); if (i) { i.focus(); i.select(); } }, 50);
  },
  'ringkas-isi': el => {
    if (!F) return;
    bacaFieldTrx();
    const v = el.dataset.v;
    if (el.dataset.k === 'kategori') F.kategori = v;
    if (el.dataset.k === 'dompet') { F.dompet = v; if (F.dompetTujuan === v) F.dompetTujuan = ''; }
    if (el.dataset.k === 'tujuan') F.dompetTujuan = v;
    if (el.dataset.k === 'admin') { F.biayaAdmin = Number(v); F.biayaLain = false; }
    ringkasEdit = '';
    segarkanRingkas();
  },
  'ringkas-label-pakai': () => {
    const i = $('#r-label-baru');
    const l = i ? i.value.replace(/^#/, '').replace(/[^\p{L}\p{N}_-]/gu, '').toLowerCase().slice(0, 30) : '';
    if (l.length < 2) return toast(T('Label minimal 2 huruf, tanpa spasi.'), true);
    bacaFieldTrx();
    pasangLabel(l);
    ringkasEdit = '';
    segarkanRingkas();
  },
});

/**
 * Aturan biasa untuk kalimat berisi beberapa transaksi: "bakso 25rb, parkir 5rb dan bensin 30rb pakai gopay".
 * Dipecah di koma / "dan" / "terus" kalau tiap bagian punya nominal; dompet & tanggal yang disebut sekali berlaku untuk semua.
 */
function pecahKalimat(teks, tipeDipilih) {
  const utuh = Object.assign(bacaKetikCepat(teks, tipeDipilih), { sumber: 'aturan' });
  // Penyambung lisan: "bakso 25rb sama es teh 5rb", "bensin 30rb trus parkir 5rb", "abis itu".
  const bagian = angkaDariKata(teks).split(/\s*(?:,|;|\+|\bdan\b|\bterus\b|\btrus\b|\btrs\b|\bsama\b|\bsm\b|\bplus\b|\bditambah\b|\bkemudian\b|\bserta\b|\b(?:abis|habis|setelah|sesudah|udah|lalu) itu\b)\s*/i).map(x => x.trim()).filter(Boolean)
    // "transfer 500rb dari BCA ke GoPay, biaya admin 2500": biaya adminnya bagian dari transfer itu, bukan transaksi sendiri.
    .reduce((a, b) => {
      if (a.length && /^(?:(?:kena|ada|dengan)\s+)?(?:(?:biaya|ongkos|potongan|fee)\b|admin|adm\b)/i.test(b) && bacaKetikCepat(a[a.length - 1]).tipe === TIPE.TRANSFER) a[a.length - 1] += ' ' + b;
      else a.push(b);
      return a;
    }, []);
  if (bagian.length < 2) return [utuh];
  let hasil = bagian.map(b => Object.assign(bacaKetikCepat(b), { sumber: 'aturan' }));
  // Ada bagian yang jelas pemasukan ("gaji 5jt, bensin 30rb") = kalimat campuran, dibaca dari kata-katanya saja.
  if (!hasil.some(x => x.tipe === TIPE.MASUK)) hasil = bagian.map(b => Object.assign(bacaKetikCepat(b, tipeDipilih), { sumber: 'aturan' }));
  if (hasil.filter(x => x.jumlah).length < 2) return [utuh]; // bukan daftar transaksi, mis. "nasi dan teh 20rb"
  return hasil.filter(x => x.jumlah).map(x => Object.assign(x, {
    dompet: x.dompet || utuh.dompet,
    tanggal: x.tanggal || utuh.tanggal,
  }));
}

let banyakSuara = null; // [{ ...transaksi siap simpan, kurang: [] }]

/**
 * Kartu ringkasan untuk beberapa transaksi sekaligus: tiap baris bisa dibuang (✕), lalu Simpan semua.
 * st = keadaan sesi suara yang dipertahankan (versi aturan/AI); kosong untuk struk yang dipecah.
 */
function tampilBanyakSuara(teks, daftar, st) {
  bacaFieldTrx();
  banyakSuara = daftar.map(h => {
    const x = { tipe: h.tipe || TIPE.KELUAR, jumlah: h.jumlah, kategori: h.kategori || '', dompet: h.dompet || F.dompet,
      dompetTujuan: h.dompetTujuan || '', tanggal: h.tanggal || F.tanggal || hariIni(), catatan: h.catatan || '', biayaAdmin: h.biayaAdmin || 0, sumber: h.sumber };
    if (x.tipe !== TIPE.TRANSFER && !(x.tipe === TIPE.KELUAR ? dompetBiasa() : dompetBiasa()).some(w => w.nama === x.dompet)) x.dompet = F.dompet;
    x.kurang = [];
    if (!x.jumlah) x.kurang.push(T('nominal'));
    if (x.tipe !== TIPE.TRANSFER && !x.kategori) x.kurang.push(T('kategori'));
    if (x.tipe === TIPE.TRANSFER && (!x.dompetTujuan || x.dompetTujuan === x.dompet)) x.kurang.push(T('dompet tujuan'));
    return x;
  });
  hasilSuara = Object.assign(st || {}, { teks, banyak: true });
  gambarBanyakSuara(teks);
  getar();
}

function gambarBanyakSuara(teks) {
  const el = kartuRingkasSuara();
  const daftar = banyakSuara;
  const lengkap = daftar.filter(x => !x.kurang.length);
  const total = lengkap.reduce((a, x) => a + (x.tipe === TIPE.KELUAR ? x.jumlah : x.tipe === TIPE.TRANSFER ? x.biayaAdmin || 0 : 0), 0);
  const ai = daftar.some(x => x.sumber === 'ai');
  el.innerHTML = `
    <div class="sesi-kartu kartu-ringkas">
      <span class="label-ringkas" id="ringkas-judul">${ai ? T('🤖 Dipahami AI · {n} transaksi', { n: daftar.length }) : T('🎤 Terbaca · {n} transaksi', { n: daftar.length })}</span>
      <p class="kutipan-suara">“${esc(teks || hasilSuara.teks)}”</p>
      ${statusAiSuara()}
      <div class="daftar-banyak">${daftar.map((x, i) => {
        const ikon = x.tipe === TIPE.TRANSFER ? '🔁' : x.kategori ? ikonKategori(x.kategori, x.tipe) : '🏷️';
        return `<div class="baris-banyak ${x.kurang.length ? 'belum' : ''}">
          <span class="ikon-ringkas">${ilus(ikon)}</span>
          <span class="isi"><b>${esc(x.catatan || namaT(x.kategori || x.tipe))}</b>
            <small>${x.kurang.length ? T('⚠️ {daftar} belum terbaca', { daftar: x.kurang.join(', ') })
              : esc([x.tipe === TIPE.TRANSFER ? namaT(x.dompet) + ' → ' + namaT(x.dompetTujuan) : namaT(x.kategori), x.tipe !== TIPE.TRANSFER ? namaT(x.dompet) : x.biayaAdmin ? T('admin {jumlah}', { jumlah: rp(x.biayaAdmin) }) : '', labelHariPendek(x.tanggal)].filter(Boolean).join(' · '))}</small></span>
          <b class="nominal ${x.tipe === TIPE.MASUK ? 'masuk' : x.tipe === TIPE.TRANSFER ? '' : 'keluar'}">${x.jumlah ? (x.tipe === TIPE.MASUK ? '+' : x.tipe === TIPE.TRANSFER ? '' : '−') + rp(x.jumlah) : '—'}</b>
          <button type="button" class="buang-banyak" data-aksi="buang-banyak" data-i="${i}" aria-label="${T('Buang transaksi ini')}">✕</button>
        </div>`;
      }).join('')}</div>
      ${total ? `<div class="total-banyak"><span>${T('Total pengeluaran')}</span><b>${rp(total)}</b></div>` : ''}
      ${lengkap.length < daftar.length ? `<p class="peringatan-ringkas">${T('⚠️ Yang belum lengkap tidak ikut disimpan. Buang (✕) atau catat manual nanti.')}</p>` : ''}
      <div class="aksi-ringkas">
        <button type="button" class="btn btn-hapus" data-aksi="ringkas-ulang">${T('🎤 Ulangi')}</button>
        <button type="button" class="btn btn-utama" data-aksi="simpan-banyak" ${lengkap.length ? '' : 'disabled'}>${lengkap.length > 1 ? T('✔ Simpan semua ({n})', { n: lengkap.length }) : T('✔ Simpan') + ' '}</button>
      </div>
    </div>`;
  el.hidden = false;
}

function tutupRingkasanSuara() {
  tutupTawaranAi();
  const el = $('#ringkas-suara');
  if (el) el.hidden = true;
}

/**
 * Foto struk layar penuh (sebelum diunggah ke Drive). Ketuk di mana saja atau tombol kembali untuk menutup.
 * unduh (opsional) = { nama, label, alt }: tampilkan tombol untuk menyimpan gambarnya (mis. QRIS Versi penuh).
 */
function lihatFoto(src, unduh) {
  let el = $('#lihat-foto');
  if (!el) {
    el = document.createElement('div');
    el.id = 'lihat-foto';
    el.className = 'lihat-foto';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', T('Foto struk||gambar'));
    el.dataset.aksi = 'tutup-foto';
    document.body.appendChild(el);
  }
  el.innerHTML = `<img src="${src}" alt="${unduh ? esc(unduh.alt || '') : T('Foto struk||gambar')}"><button type="button" class="tutup-foto" data-aksi="tutup-foto" aria-label="${T('Tutup')}">✕</button>`
    + (unduh ? `<button type="button" class="unduh-foto" data-aksi="unduh-foto" data-nama="${esc(unduh.nama)}"><svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/></svg>${esc(unduh.label)}</button>` : '');
  el.classList.toggle('ada-unduh', !!unduh);
  el.hidden = false;
  setTimeout(() => el.querySelector('.tutup-foto').focus(), 50);
}

/** Foto lampiran yang sudah pernah dibuka / baru disimpan dari HP ini (data URL / object URL), supaya langsung tampil. */
const FOTO_TRX = {};   // ID transaksi → foto (yang baru disimpan dari HP ini)
const FOTO_DRIVE = {}; // ID file Drive → object URL (sudah pernah diunduh)
function fotoLampiranHp(idFile, idTrx) {
  return FOTO_DRIVE[idFile] || (idTrx && FOTO_TRX[idTrx]) || '';
}

/**
 * Membuka foto lampiran di aplikasi: diunduh lewat API Drive dengan login aplikasi (tanpa ditanya akun Google lagi).
 * Kalau gagal (mis. foto milik anggota lain yang belum bisa dibaca aplikasi), baru dibuka di Google Drive.
 */
const unduhanFoto = {};
/** Object URL foto lampiran (diunduh sekali lewat API Drive, lalu diingat). */
function muatFotoLampiran(idFile) {
  if (FOTO_DRIVE[idFile]) return Promise.resolve(FOTO_DRIVE[idFile]);
  if (!unduhanFoto[idFile]) {
    unduhanFoto[idFile] = api('ambilLampiran', idFile)
      .then(blob => (FOTO_DRIVE[idFile] = URL.createObjectURL(blob)))
      .finally(() => { delete unduhanFoto[idFile]; });
  }
  return unduhanFoto[idFile];
}

async function lihatLampiranDrive(idFile, idTrx) {
  const ada = fotoLampiranHp(idFile, idTrx);
  if (ada) return lihatFoto(ada);
  lihatFoto('');
  const el = $('#lihat-foto');
  el.insertAdjacentHTML('afterbegin', '<p class="muat-foto">' + T('Memuat foto…') + '</p>');
  el.querySelector('img').remove();
  try {
    await muatFotoLampiran(idFile);
    if (el.hidden) return; // sudah ditutup pengguna
    lihatFoto(FOTO_DRIVE[idFile]);
    if ($('#form-trx') && F && F.lampiran === idFile) renderFormTrx(); // tampilkan foto kecilnya di form
  } catch (e) {
    if (el.hidden) return;
    tutupFoto();
    if (e.jaringan) return toast(T('Butuh internet untuk membuka foto struk.'), true);
    window.open('https://drive.google.com/file/d/' + encodeURIComponent(idFile) + '/view', '_blank', 'noopener');
  }
}

function tutupFoto() {
  const el = $('#lihat-foto');
  if (!el || el.hidden) return false;
  el.hidden = true;
  el.innerHTML = ''; // lepas gambar besar dari memori
  return true;
}

Object.assign(AKSI, {
  'lihat-lampiran': () => {
    if (F && F.lampiranData) lihatFoto('data:image/jpeg;base64,' + F.lampiranData);
    else if (F && F.lampiran) lihatLampiranDrive(F.lampiran, F.id);
    else if (F && F.lampiranThumb) lihatFoto(F.lampiranThumb);
  },
  'tutup-foto': () => tutupFoto(),
  // Klik tautan biasa di dalam lapisan foto akan dicegah (lapisannya ber-data-aksi tutup), jadi unduh lewat tautan sementara.
  'unduh-foto': el => {
    const a = document.createElement('a');
    a.href = $('#lihat-foto img').src;
    a.download = el.dataset.nama || 'gambar.png';
    a.click();
  },
});

/**
 * Kartu konfirmasi hasil foto struk (sama seperti hasil suara): Simpan langsung, Koreksi di form, atau Foto ulang.
 * Form transaksi sudah diisi terapkanStruk(); kartu ini hanya menampilkan isian F.
 */
function tampilRingkasanStruk(pertama = true) {
  if (!F || !F.struk) return;
  const h = F.struk;
  jenisRingkas = 'struk';
  if (pertama) ringkasEdit = '';
  const kembar = teksStrukKembar();
  const kurang = kurangRingkas();

  const el = kartuRingkasSuara();
  el.innerHTML = `
    <div class="sesi-kartu kartu-ringkas ${pertama ? '' : 'diam'}">
      <span class="label-ringkas" id="ringkas-judul">${T('🧾 Struk terbaca · yang akan dicatat')}</span>
      <div class="kepala-ringkas-struk">
        <div class="nominal-struk">${nominalRingkas()}</div>
        ${F.lampiranThumb ? `<button type="button" class="thumb-ringkas" data-aksi="lihat-lampiran" aria-label="${T('Lihat foto struk')}"><img src="${F.lampiranThumb}" alt=""></button>` : ''}
      </div>
      ${h.pilihanJumlah.length > 1 ? `
        <div class="pilih-total-ringkas"><small>${T('Total terbaca berbeda-beda, ketuk yang sesuai struk:')}</small>
          <div class="chips">${h.pilihanJumlah.map(p =>
            `<button type="button" class="chip ${p.jumlah === F.jumlah ? 'aktif' : ''}" data-aksi="ringkas-struk-jumlah" data-jumlah="${p.jumlah}">${rp(p.jumlah)}</button>`).join('')}</div>
        </div>` : ''}
      <p class="status-ringkas">${statusStruk(h)}</p>
      ${isianRingkas()}
      ${kembar ? `<p class="peringatan-ringkas">${kembar}</p>` : ''}
      <p class="peringatan-ringkas" id="kurang-ringkas" ${kurang.length ? '' : 'hidden'}>⚠️ ${kurang.join(' · ')}</p>
      ${tombolPecahStruk(h)}
      <div class="aksi-ringkas">
        <button type="button" class="btn btn-hapus" data-aksi="ringkas-struk-koreksi">${T('✏️ Koreksi')}</button>
        <button type="button" class="btn btn-utama" data-aksi="ringkas-struk-simpan" ${kurang.length ? 'disabled' : ''}>${T('✔ Simpan')}</button>
      </div>
      <button type="button" class="tombol-teks" data-aksi="ringkas-struk-ulang">${T('📷 Foto ulang')}</button>
    </div>`;
  el.hidden = false;
  if (pertama) setTimeout(() => { const b = el.querySelector('[data-aksi="ringkas-struk-simpan"]:not([disabled])') || el.querySelector('[data-aksi="ringkas-struk-koreksi"]'); if (b) b.focus(); }, 50);
}

Object.assign(AKSI, {
  'ringkas-struk-jumlah': el => {
    if (!F) return;
    bacaFieldTrx();
    F.jumlah = Number(el.dataset.jumlah);
    ringkasEdit = '';
    renderFormTrx();
    tampilRingkasanStruk(false);
  },
  'ringkas-struk-simpan': () => {
    tutupRingkasanSuara();
    const tombol = document.querySelector('#form-trx [data-aksi="simpan-trx"], #sheet [data-aksi="simpan-trx"]');
    if (F && tombol) AKSI['simpan-trx'](tombol);
  },
  // Form di belakang kartu sudah terisi: cukup tutup kartunya.
  'ringkas-struk-koreksi': () => {
    tutupRingkasanSuara();
    setTimeout(() => $('#f-jumlah') && $('#f-jumlah').focus(), 50);
  },
  'ringkas-struk-ulang': () => {
    tutupRingkasanSuara();
    if (!F) return;
    bacaFieldTrx();
    // Hasil lama dibuang (juga dari antrian), supaya tidak bisa tercatat dobel.
    if (F.dariJob) hapusJob(F.dariJob);
    Object.assign(F, { jumlah: 0, kategori: '', catatan: '', struk: null, dariJob: null, lampiranData: '', lampiranThumb: '' });
    renderFormTrx();
    sumberStruk = 'form';
    $('#input-struk-kamera').click();
  },
});

/** Hasil Gemini dicek ulang terhadap data buku: nama harus persis ada, tanggal wajar, nominal bulat positif. */
function rapikanHasilAi(r) {
  const tipe = [TIPE.KELUAR, TIPE.MASUK, TIPE.TRANSFER].includes(r.tipe) ? r.tipe : TIPE.KELUAR;
  const ada = (daftar, n) => daftar.some(w => w.nama === n) ? n : '';
  const tanggalOk = /^\d{4}-\d{2}-\d{2}$/.test(r.tanggal || '') && !isNaN(keTanggal(r.tanggal))
    && r.tanggal <= geserHari(hariIni(), 1) && r.tanggal >= geserHari(hariIni(), -400);
  return {
    sumber: 'ai',
    tipe,
    jumlah: Math.max(0, Math.round(Number(r.jumlah) || 0)),
    kategori: tipe === TIPE.TRANSFER ? '' : ada(S.data.kategori.filter(k => k.tipe === tipe), r.kategori),
    dompet: ada(tipe === TIPE.TRANSFER ? dompetTransfer() : dompetBiasa(), r.dompet),
    dompetTujuan: tipe === TIPE.TRANSFER ? ada(dompetTransfer(), r.dompetTujuan) : '',
    biayaAdmin: tipe === TIPE.TRANSFER ? Math.max(0, Math.round(Number(r.biayaAdmin) || 0)) : 0,
    tanggal: tanggalOk ? r.tanggal : '',
    // Pengaman: nominal yang ikut masuk catatan ("Bakso Rp25.000" / "Bakso Rp") dibuang, jumlah sudah terisi sendiri.
    catatan: String(r.catatan || '').replace(/(^|\s)(?:rp\.?|idr)\s*[\d.,]*(?=\s|$)|(^|\s)rupiah(?=\s|$)/gi, ' ')
      .replace(/\s+/g, ' ').trim().replace(/^./, h => h.toUpperCase()).slice(0, 100),
  };
}

Object.assign(AKSI, {
  // Mengetuk contoh = seolah diucapkan: mic berhenti, kartu ringkasan muncul.
  'contoh-suara': el => {
    if (suaraAktif) { suaraAktif.onresult = null; try { suaraAktif.stop(); } catch (e) { /* sudah berhenti */ } }
    const input = $('#f-cepat');
    if (input) input.value = el.dataset.teks;
    if (F) F.tipeDipilih = ''; // contohnya sudah menentukan sendiri pemasukan / pengeluaran
    tampilRingkasanSuara(el.dataset.teks);
  },
  // Dialog versi AI: Ya = isian diganti versi AI (keadaan sekarang dicadangkan), Tidak = versi AI diabaikan.
  'tawaran-ai-ya': () => {
    tutupTawaranAi();
    if (!hasilSuara || !hasilSuara.daftarAi || !F) return;
    hasilSuara.cadangan = cadanganSuara();
    hasilSuara.ai = 'dipakai';
    ringkasEdit = '';
    terapkanVersiSuara(hasilSuara.daftarAi, false);
  },
  'tawaran-ai-tidak': () => {
    tutupTawaranAi();
    if (!hasilSuara) return;
    hasilSuara.ai = '';
    perbaruiStatusAi();
  },
  // Sesudah memilih versi AI: bolak-balik ke versi tanpa AI (isian yang sudah diubah di versi itu ikut kembali).
  'suara-versi-aturan': () => {
    if (!hasilSuara || !hasilSuara.cadangan || !F) return;
    const c = hasilSuara.cadangan;
    hasilSuara.cadangan = cadanganSuara();
    hasilSuara.ai = 'aturan';
    ringkasEdit = '';
    pulihkanSuara(c);
  },
  'suara-versi-ai': () => {
    if (!hasilSuara || !hasilSuara.cadangan || !F) return;
    const c = hasilSuara.cadangan;
    hasilSuara.cadangan = cadanganSuara();
    hasilSuara.ai = 'dipakai';
    ringkasEdit = '';
    pulihkanSuara(c);
  },
  // Struk berisi beberapa kategori → kartu "Simpan semua" (sama dengan suara banyak transaksi).
  'pecah-struk': () => {
    if (!F || !F.struk || !(F.struk.rincian || []).length) return;
    bacaFieldTrx();
    const toko = String(F.catatan || F.struk.catatan || '').split(/\s+-\s+/)[0].trim();
    const daftar = F.struk.rincian.map(x => ({
      sumber: 'struk', tipe: TIPE.KELUAR, jumlah: x.jumlah, kategori: x.kategori, dompet: F.dompet, tanggal: F.tanggal,
      catatan: [toko, x.barang].filter(Boolean).join(' - ').slice(0, 100),
    }));
    if ((F.struk.barang || []).length) daftar[0].struk = { toko: F.struk.toko || toko, barang: F.struk.barang };
    tampilBanyakSuara(T('Struk {toko} · total {jumlah}', { toko: toko || '', jumlah: rp(F.jumlah) }), daftar);
    const label = $('#ringkas-judul');
    if (label) label.textContent = T('🧾 Struk dipecah · {n} transaksi', { n: daftar.length });
  },
  'buang-banyak': el => {
    if (!banyakSuara) return;
    banyakSuara.splice(Number(el.dataset.i), 1);
    if (!banyakSuara.length) { tutupRingkasanSuara(); banyakSuara = null; return; }
    gambarBanyakSuara();
  },
  'simpan-banyak': async el => {
    const daftar = (banyakSuara || []).filter(x => !x.kurang.length);
    if (!daftar.length) return;
    const job = F && F.dariJob; // struk dari antrean baca di latar: dibersihkan setelah tersimpan
    el.disabled = true;
    loading(true);
    let tersimpan = 0;
    try {
      for (const x of daftar) {
        await api('simpanTransaksi', { idBaru: crypto.randomUUID(), tipe: x.tipe, jumlah: x.jumlah, kategori: x.kategori, dompet: x.dompet,
          dompetTujuan: x.dompetTujuan, tanggal: x.tanggal, catatan: x.catatan, biayaAdmin: x.biayaAdmin || 0, struk: x.struk });
        tersimpan++;
      }
    } catch (e) {
      if (!(e instanceof GOOGLE.PerluMasuk)) toast(T('{n} tersimpan, sisanya gagal: {pesan}', { n: tersimpan, pesan: pesanError(e) }), true);
    }
    loading(false);
    el.disabled = false;
    if (!tersimpan) return;
    tutupRingkasanSuara();
    banyakSuara = null;
    hasilSuara = null;
    if (job && typeof hapusJob === 'function') hapusJob(job);
    tutupSheet();
    await muat();
    if (tersimpan === daftar.length) toast(T('{n} transaksi tersimpan ✔', { n: tersimpan }));
  },
  'ringkas-simpan': () => {
    if (!hasilSuara || !F) return tutupRingkasanSuara();
    tutupRingkasanSuara();
    hasilSuara = null;
    const tombol = document.querySelector('#form-trx [data-aksi="simpan-trx"], #sheet [data-aksi="simpan-trx"]');
    if (tombol) AKSI['simpan-trx'](tombol);
  },
  'ringkas-koreksi': () => {
    tutupRingkasanSuara();
    if (!hasilSuara || !F) return;
    $('#f-cepat') && ($('#f-cepat').value = hasilSuara.teks);
    hasilSuara = null;
    setTimeout(() => $('#f-jumlah') && $('#f-jumlah').focus(), 50);
  },
  'ringkas-ulang': () => {
    tutupRingkasanSuara();
    if (hasilSuara && hasilSuara.sebelum && F) { Object.assign(F, hasilSuara.sebelum); renderFormTrx(); }
    hasilSuara = null;
    const t = document.querySelector('.tombol-suara');
    if (t) AKSI.suara(t);
  },
});

// ---------- Meter suara: batang .gelombang-suara naik-turun mengikuti suara yang masuk ke mikrofon ----------
// Pengenal suara browser tidak memberi level suara, jadi mikrofon dibuka sekali lagi lewat getUserMedia dan
// dibaca dengan AnalyserNode. Gagal / tidak didukung → batang tetap memakai animasi CSS biasa.
// Di sebagian HP mikrofon tidak bisa dipakai dua kali sekaligus (pengenal galat 'audio-capture'):
// meter dimatikan permanen di HP itu (dk_meter_mati), supaya pencatatan suara tetap jalan.
// Di Android/iPhone meter tidak pernah dipakai: pengenal suara Google menolak merekam ("cannot record now as Chrome
// is recording") tanpa galat 'audio-capture', jadi bentrokannya tidak bisa dideteksi dan pencatatan suara gagal terus.
const HP_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
let meterSesi = 0, meter = null;
function mulaiMeterSuara() {
  if (meter || HP_MOBILE || bacaHp('dk_meter_mati')) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sesi = ++meterSesi;
  navigator.mediaDevices.getUserMedia({ audio: true }).then(aliran => {
    if (sesi !== meterSesi || meter) { aliran.getTracks().forEach(t => t.stop()); return; } // sudah dihentikan
    const ctx = new Ctx();
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    an.smoothingTimeConstant = 0.55;
    ctx.createMediaStreamSource(aliran).connect(an);
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const data = new Uint8Array(an.frequencyBinCount);
    // Pita suara manusia ±150 Hz–4 kHz ≈ bin 1–22 (lebar bin = sampleRate / fftSize).
    const lebarBin = ctx.sampleRate / an.fftSize;
    const binAwal = Math.max(1, Math.round(150 / lebarBin)), binAkhir = Math.round(4000 / lebarBin);
    meter = { aliran, ctx, rAF: 0 };
    const gambar = () => {
      if (!meter) return;
      an.getByteFrequencyData(data);
      document.querySelectorAll('.gelombang-suara').forEach(g => {
        const bar = g.children, n = bar.length;
        if (!n) return;
        g.classList.add('hidup');
        const tinggi = g.clientHeight || 30;
        for (let i = 0; i < n; i++) {
          // Batang tengah = frekuensi rendah (paling keras saat bicara), makin ke tepi makin tinggi frekuensinya.
          const jarak = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1);
          const dari = Math.round(binAwal + jarak * (binAkhir - binAwal) * 0.8);
          let jumlah = 0;
          for (let b = dari; b < dari + 3; b++) jumlah += data[b] || 0;
          const v = Math.min(1, (jumlah / 3 / 255) * (1.3 + jarak * 0.6)); // frekuensi tinggi lebih pelan → dikuatkan
          bar[i].style.height = Math.round(5 + v * (tinggi - 5)) + 'px';
        }
      });
      meter.rAF = requestAnimationFrame(gambar);
    };
    gambar();
  }).catch(() => { /* izin ditolak / mic sibuk: animasi CSS biasa */ });
}
function hentikanMeterSuara() {
  meterSesi++;
  const m = meter;
  meter = null;
  if (m) {
    cancelAnimationFrame(m.rAF);
    m.aliran.getTracks().forEach(t => t.stop());
    m.ctx.close().catch(() => {});
  }
  document.querySelectorAll('.gelombang-suara.hidup').forEach(g => {
    g.classList.remove('hidup');
    [...g.children].forEach(i => { i.style.height = ''; });
  });
}
/** Pengenal suara gagal karena mikrofon dipakai meter: matikan meter di HP ini. */
function meterBentrok(galat) {
  if (galat !== 'audio-capture' || !meter) return false;
  tulisHp('dk_meter_mati', '1');
  hentikanMeterSuara();
  return true;
}

AKSI.suara = el => {
  if (suaraAktif) { suaraAktif.stop(); return; }
  const r = new PengenalSuara();
  r.lang = BAHASA === 'en' ? 'en-US' : 'id-ID';
  r.interimResults = true;
  r.maxAlternatives = 1;
  suaraAktif = r;
  panelSuara('siap');
  const input = $('#f-cepat');
  // Catatan waktu (lihat console): di mana lamanya, di pengenal suara atau di AI.
  const w = { mulai: performance.now() };
  const ms = (a, b) => (a && b ? Math.round(b - a) + ' ms' : '-');
  r.onaudiostart = () => { w.mik = performance.now(); panelSuara('dengar'); if (navigator.vibrate) navigator.vibrate(30); mulaiMeterSuara(); };
  r.onspeechstart = () => { w.bicara = performance.now(); panelSuara('bicara'); };
  let teksSebelum = '';
  r.onresult = ev => {
    const teks = Array.from(ev.results).map(x => x[0].transcript).join(' ').trim();
    if (teks !== teksSebelum) { teksSebelum = teks; w.kataTerakhir = performance.now(); }
    if (input) input.value = teks;
    panelSuara('bicara', teks ? '“' + teks + '”' : '');
    if (ev.results[ev.results.length - 1].isFinal && teks) {
      w.final = performance.now();
      console.log('suara: mikrofon siap ' + ms(w.mulai, w.mik) + ', mulai bicara ' + ms(w.mulai, w.bicara)
        + ', menunggu hasil final setelah kata terakhir ' + ms(w.kataTerakhir, w.final) + ', total sampai final ' + ms(w.mulai, w.final));
      try { r.stop(); } catch (e) { /* sudah berhenti */ }
      tampilRingkasanSuara(teks);
    }
  };
  r.onerror = ev => {
    if (meterBentrok(ev.error)) toast(T('Mikrofon terputus. Ketuk 🎤 sekali lagi.'), true);
    else if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') toast(T('Izinkan akses mikrofon untuk mencatat dengan suara.'), true);
    else if (ev.error === 'no-speech') toast(T('Suara tidak terdengar. Coba lagi lebih dekat ke HP.'), true);
    else if (ev.error === 'network') toast(T('Pengenalan suara butuh sinyal internet.'), true);
  };
  r.onend = () => {
    suaraAktif = null;
    hentikanMeterSuara();
    panelSuara('');
  };
  try { r.start(); } catch (e) { suaraAktif = null; panelSuara(''); }
};
