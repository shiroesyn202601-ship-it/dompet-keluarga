// Dompet Keluarga · Lembar & form: transaksi, tampilan & keamanan, input cepat, rutin, aktivitas, pencarian, foto struk, dompet, kategori.
// Bagian dari aplikasi (dimuat berurutan di index.html: app.js → app-*.js → muda.js; semua berbagi lingkup global).

// ---------- Bottom sheet ----------

function bukaSheet(judul, html) {
  $('#sheet-judul').textContent = judul;
  if ($('#semua-menu')) $('#semua-menu').remove();
  $('#sheet-isi').innerHTML = html;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
}
function tutupSheet() {
  simpanDrafTrx();
  $('#sheet').hidden = true;
  // Lembar hanya disembunyikan, jadi video di dalamnya harus dihentikan. Sumbernya ikut dilepas supaya tidak bisa diputar lagi dari notifikasi media HP.
  document.querySelectorAll('#sheet-isi video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
  if (typeof tutupRingkasanSuara === 'function') tutupRingkasanSuara();
  document.body.style.overflow = '';
  F = null;
}

// ---------- Draf transaksi baru (lembar ditutup sebelum disimpan) ----------
const kunciDrafTrx = () => 'dk_draf_trx_' + (S.data && S.data.spreadsheetId || '');
function simpanDrafTrx() {
  if (!F || F.id || F._menyimpan || F.modeRutin || F.patungan || F.utang || F.dariRutin || F.dariJob || F.strukJob || !('tipe' in F) || !$('#f-jumlah')) return;
  try { bacaFieldTrx(); } catch (e) { return; }
  if (!F.jumlah && !String(F.catatan || '').trim()) return;
  tulisHp(kunciDrafTrx(), JSON.stringify({ waktu: Date.now(), isian: {
    tipe: F.tipe, jumlah: F.jumlah, kategori: F.kategori, dompet: F.dompet, dompetTujuan: F.dompetTujuan, tanggal: F.tanggal, catatan: F.catatan,
    biayaAdmin: F.biayaAdmin || 0, tipeDipilih: F.tipeDipilih,
  } }));
}
function bacaDrafTrx() {
  try {
    const d = JSON.parse(bacaHp(kunciDrafTrx()));
    return d && Date.now() - d.waktu < 12 * 3600e3 ? d.isian : null;
  } catch (e) { return null; }
}

/** tanganiGagal(e): opsional; kembalikan true kalau error sudah ditangani (mis. disimpan sebagai tertunda). */
/** pesan: teks toast, atau fungsi(hasil) yang menampilkan toast-nya sendiri. */
async function kirim(tombol, fungsi, args, pesan, tanganiGagal) {
  tombol.disabled = true;
  loading(true);
  try {
    const hasil = await api(fungsi, ...args);
    tutupSheet();
    await muat();
    if (typeof pesan === 'function') pesan(hasil);
    else toast(pesan);
    return true;
  } catch (e) {
    if (tanganiGagal && tanganiGagal(e)) return false;
    if (e.perluBayar) return false; // layar pembayaran sudah dibuka api()
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true); // kartu "Sesi login berakhir" sudah tampil
    return false;
  } finally {
    tombol.disabled = false;
    loading(false);
  }
}

/** Ikon umum yang ditampilkan dulu di pemilih ikon dompet (sebelum ubin merek). */
const IKON_DOMPET = ['💵', '👛', '🏦', '📱', '💳', '💰', '🐷', '🏪', '💼', '📈', '🎯', '🛡️'];
/** dompet: true → pemilih ikon dompet, dikelompokkan Umum · Bank · E-wallet · Kartu & investasi. */
function gridIkon(terpilih, dompet) {
  const tombol = i => `<button type="button" class="${i === terpilih ? 'aktif' : ''}" data-aksi="pilih-ikon" data-ikon="${esc(i)}" aria-label="${esc((typeof ILUSTRASI !== 'undefined' && ILUSTRASI.namaMerek(i)) || i)}">${ilus(i)}</button>`;
  if (!dompet || typeof ILUSTRASI === 'undefined' || !ILUSTRASI.merek) return `<div class="grid-ikon">${PILIHAN_IKON.map(tombol).join('')}</div>`;
  const m = ILUSTRASI.merek();
  return [[T('Umum'), IKON_DOMPET], [T('Bank'), m.bank], [T('E-wallet'), m.ewallet], [T('Kartu & investasi'), m.kartu]]
    .map(([judul, daftar]) => `<small class="sub-ikon">${judul}</small><div class="grid-ikon">${daftar.map(tombol).join('')}</div>`).join('');
}

// ---------- Form transaksi ----------

/** preset: isian awal untuk transaksi baru, mis. setor/tarik tabungan. */
function bukaFormTrx(t, preset, judul) {
  if (!t && terkunciBayar()) return bukaFormBayar(); // mengubah transaksi lama tetap boleh
  const sumberEmas = trxEmas(t) || trxEmas(Object.assign({ tipe: '' }, preset));
  if (sumberEmas) {
    const x = t || preset;
    const nama = adalahEmas(x.dompet) ? x.dompet : x.dompetTujuan;
    toast(t ? T('Transaksi emas tidak bisa diubah. Hapus transaksinya (gramnya ikut dikembalikan), lalu catat ulang dari detail emas.')
      : T('Emas dicatat dalam gram. Pakai Tambah gram / Kurangi gram di detail emas.'), true);
    const w = S.data.dompet.find(d => d.nama === nama);
    if (w && !t) return bukaDetailEmas(w);
    return;
  }
  const pertama = dompetBiasa()[0];
  F = t ? Object.assign({}, t) : Object.assign({
    tipe: TIPE.KELUAR, jumlah: 0, kategori: '', dompet: dompetIngatan(TIPE.KELUAR, '') || (pertama ? pertama.nama : ''), dompetTujuan: '',
    tanggal: hariIni(), catatan: '',
  }, preset);
  bukaSheet(t ? T('Ubah Transaksi') : judul || T('Catat Transaksi'), '<div id="form-trx"></div>');
  renderFormTrx();
  // Tidak fokus kalau form langsung diisi hasil struk (kartu konfirmasi muncul di atasnya, keyboard jangan terbuka).
  if (!t) setTimeout(() => F && !F.struk && !F.tanpaFokus && $('#f-jumlah') && $('#f-jumlah').focus(), 250);
}

function renderFormTrx() {
  const kategori = S.data.kategori.filter(k => k.tipe === F.tipe);
  // Tabungan hanya muncul untuk Transfer (setor/tarik); pemasukan & pengeluaran memakai dompet biasa.
  const pilihDompet = (aksi, terpilih, termasukTabungan) => `<div class="grid-pilih">${S.data.dompet
    // Orang (utang-piutang) hanya muncul kalau sedang terpilih, mis. saat mencatat pelunasan.
    .filter(w => w.jenis === JENIS.DOMPET || (termasukTabungan && (w.jenis === JENIS.TABUNGAN || (w.jenis === JENIS.ASET && !adalahEmas(w.nama)))) || w.nama === terpilih).map(w =>
    `<button type="button" class="pilihan ${w.nama === terpilih ? 'aktif' : ''}" data-aksi="${aksi}" data-nama="${esc(w.nama)}">
      <span>${ilus(w.ikon)}</span>${esc(namaT(w.nama))}</button>`).join('')}</div>`;

  // Form yang sama dipakai untuk: transaksi baru/ubah, membayar tagihan rutin (F.dariRutin),
  // dan membuat/mengubah tagihan rutin itu sendiri (F.modeRutin).
  const rutin = F.modeRutin;
  const bolehUlang = rutin || (!F.id && !F.dariRutin);
  const berikutUlang = F.ulang && !rutin ? SERVER.tanggalBerikut(F.tanggal || hariIni(), F.tanggal || hariIni(), F.ulang) : '';

  $('#form-trx').innerHTML = `
    ${F.galatSimpan ? `<div class="status-bar gagal galat-simpan" role="alert">⚠️ <span><b>${T('Gagal menyimpan.')}</b> ${esc(F.galatSimpan)}
      ${T('Periksa isiannya, lalu ketuk Simpan lagi.')}</span></div>` : ''}
    ${F.dariRutin ? `
      <div class="info-rutin">🔁 <span>${T('Setelah disimpan, jatuh tempo berikutnya <b>{tanggal}</b>.', { tanggal: esc(tanggalPendek(F.berikutRutin)) })}
        <button type="button" data-aksi="lewati-rutin">${T('Lewati kali ini')}</button></span></div>` : ''}

    ${rutin && !F.idRutin ? chipTemplat(TEMPLAT_RUTIN, 'templat-rutin') : ''}

    ${rutin ? `
      <div class="grup-form">
        <label class="label" for="f-nama">${T('Nama tagihan')}</label>
        <input class="field" id="f-nama" maxlength="60" placeholder="${T('mis. Listrik PLN, Internet, Cicilan motor, Gaji')}" value="${esc(F.nama)}">
      </div>` : ''}

    <div class="segmen">
      ${[TIPE.KELUAR, TIPE.MASUK, TIPE.TRANSFER].map(t =>
        `<button type="button" class="${F.tipe === t ? 'aktif' : ''}" data-aksi="f-tipe" data-tipe="${t}">${namaT(t)}</button>`).join('')}
    </div>

    <label class="input-jumlah">
      <span>Rp</span>
      <input id="f-jumlah" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${T('Jumlah')}"
        value="${F.jumlah ? new Intl.NumberFormat('id-ID').format(F.jumlah) : ''}">
    </label>
    ${F.struk ? infoStruk(F.struk) : ''}

    ${!rutin && !F.id && !F.dariRutin && !F.strukJob && !F.struk ? bagianCepat() : ''}

    ${F.strukJob ? `
      <div class="struk-proses" role="status"><span class="spinner kecil"></span>
        <span><b>${T('Membaca struk…')} <span class="detik" data-detik="${F.strukJob}"></span></b>
          <small class="tahap-struk" data-tahap="${F.strukJob}">${esc((ANTRIAN.find(j => j.id === F.strukJob) || {}).tahap || '')}</small>
          <small>${T('Isi lain boleh diisi dulu, atau tutup form ini. Hasilnya tetap muncul di bawah layar.')}</small></span></div>`
    : !F.id && !rutin && !F.struk && F.tipe === TIPE.KELUAR ? `
      <div class="chips chips-struk" aria-label="${T('Isi otomatis dari foto struk')}">
        <button type="button" class="chip" data-aksi="foto-struk" data-kamera="1">📷 ${T('Foto struk')}</button>
        <button type="button" class="chip" data-aksi="foto-struk">🖼️ ${T('Dari galeri')}</button>
      </div>` : ''}

    ${F.tipe !== TIPE.TRANSFER ? `
      <div class="grup-form">
        <span class="label">${T('Kategori')}</span>
        <div class="grid-pilih">${urutKategori(kategori).map(k =>
          `<button type="button" class="pilihan ${k.nama === F.kategori ? 'aktif' : ''}" data-aksi="f-kategori" data-nama="${esc(k.nama)}">
            <span>${ilus(k.ikon)}</span>${esc(namaT(k.nama))}</button>`).join('')}</div>
      </div>` : ''}

    <div class="grup-form">
      <span class="label">${F.tipe === TIPE.TRANSFER ? T('Dari dompet') : T('Dompet')}</span>
      ${pilihDompet('f-dompet', F.dompet, F.tipe === TIPE.TRANSFER)}
    </div>

    ${F.tipe === TIPE.TRANSFER ? `
      <div class="grup-form">
        <span class="label">${T('Ke dompet')}</span>
        ${pilihDompet('f-tujuan', F.dompetTujuan, true)}
      </div>` : ''}
    ${F.tipe === TIPE.TRANSFER && !F.id && !rutin ? bagianBiayaAdmin() : ''}

    <div class="grup-form">
      <label class="label" for="f-tanggal">${rutin ? T('Jatuh tempo berikutnya') : T('Tanggal')}</label>
      ${rutin ? inputTanggal('f-tanggal', F.tanggal) : pilihTanggalCepat()}
    </div>

    ${rutin ? bagianUlang(rutin, berikutUlang) : ''}

    <div class="grup-form">
      <label class="label" for="f-catatan">${T('Catatan (opsional)')}</label>
      <input class="field" id="f-catatan" maxlength="500" list="f-saran" autocomplete="off" placeholder="${T('mis. Belanja bulanan di Indomaret')}" value="${esc(F.catatan)}">
      <div class="chips saran-tagar" data-untuk="f-catatan" hidden></div>
      <datalist id="f-saran">${kebiasaan().saran.filter(s => s.tipe === F.tipe).map(s => `<option value="${esc(s.catatan)}">`).join('')}</datalist>
    </div>

    ${rutin ? '' : bagianTambahan(bolehUlang, berikutUlang)}

    ${F.oleh ? `<p class="info-kecil">${T('Dicatat oleh {nama}', { nama: esc(namaPendek(F.oleh)) })}</p>` : ''}
    ${F.mirip && !F.id ? htmlMirip(F.mirip) : ''}
    <div class="aksi-form">
      ${rutin
        ? `${F.idRutin ? `<button type="button" class="btn btn-hapus" data-aksi="hapus-rutin">${T('Hapus')}</button>` : ''}
           <button type="button" class="btn btn-utama" data-aksi="simpan-rutin">${T('Simpan')}</button>`
        : `${F.id ? `<button type="button" class="btn btn-hapus" data-aksi="hapus-trx">${T('Hapus')}</button>` : ''}
           <button type="button" class="btn btn-utama" data-aksi="simpan-trx">${F.mirip && !F.id ? T('Tetap simpan') : T('Simpan')}</button>`}
    </div>`;
}

/** Pilihan cepat biaya admin transfer (rupiah). */
const BIAYA_ADMIN = [1000, 2500, 6500];
/** Dompet yang membayar biaya admin: dompet asal, atau tujuan kalau asalnya aset / orang (sama dengan aturan di db.js). */
function dompetBiayaAdmin(t) {
  return [t.dompet, t.dompetTujuan].find(n => S.data.dompet.some(w => w.nama === n && (w.jenis === JENIS.DOMPET || w.jenis === JENIS.TABUNGAN))) || '';
}
/** Biaya admin transfer baru: ketuk pilihan atau isi sendiri; dicatat otomatis sebagai pengeluaran terpisah. */
function bagianBiayaAdmin() {
  const biaya = F.biayaAdmin || 0;
  const lain = F.biayaLain || (biaya > 0 && !BIAYA_ADMIN.includes(biaya));
  const chip = (v, label, aktif) => `<button type="button" class="chip ${aktif ? 'aktif' : ''}" data-aksi="f-admin" data-v="${v}" aria-pressed="${!!aktif}">${label}</button>`;
  const bayar = dompetBiayaAdmin(F);
  return `
    <div class="grup-form" id="grup-admin">
      <span class="label">${T('Biaya admin')}</span>
      <div class="chips" style="flex-wrap:wrap">${chip(0, T('Tanpa biaya'), !lain && !biaya)}${BIAYA_ADMIN.map(n => chip(n, formatAngka(n), !lain && biaya === n)).join('')}${chip('lain', T('Isi sendiri'), lain)}</div>
      ${lain ? `<input class="field input-rp" id="f-admin" inputmode="numeric" autocomplete="off" style="margin-top:8px" placeholder="${T('mis. 4.000')}" aria-label="${T('Biaya admin')}" value="${biaya ? formatAngka(biaya) : ''}">` : ''}
      ${(biaya || lain) && bayar ? `<p class="info-kecil" style="text-align:left">${T('Otomatis dicatat sebagai pengeluaran dari {dompet}.', { dompet: esc(namaT(bayar)) })}</p>` : ''}
    </div>`;
}

/** Hari ini · Kemarin · Pilih tanggal. Input tanggal tetap ada di halaman (dibaca bacaFieldTrx), disembunyikan kalau tidak perlu. */
function pilihTanggalCepat() {
  const kini = hariIni();
  const d = keTanggal(kini); d.setDate(d.getDate() - 1);
  const kemarin = tanggalIso(d);
  const tgl = F.tanggal || kini;
  const lain = F.tanggalPilih || (tgl !== kini && tgl !== kemarin);
  const chip = (nilai, label, aktif) => `<button type="button" class="chip ${aktif ? 'aktif' : ''}" data-aksi="f-tanggal-cepat" data-nilai="${nilai}" aria-pressed="${aktif}">${label}</button>`;
  return `<div class="chips chips-tanggal">
      ${chip(kini, T('Hari ini'), !lain && tgl === kini)}
      ${chip(kemarin, T('Kemarin'), !lain && tgl === kemarin)}
      ${chip('pilih', lain ? '📅 ' + esc(tanggalPendek(tgl)) : '📅 ' + T('Pilih tanggal'), lain)}
    </div>
    <div class="tanggal-lain" ${lain ? '' : 'hidden'}>${inputTanggal('f-tanggal', tgl)}</div>`;
}

function bagianUlang(rutin, berikutUlang) {
  return `
    <div class="grup-form">
      <span class="label">🔁 ${rutin ? T('Berulang') : T('Ulangi (tagihan rutin)')}</span>
      <div class="chips">${(rutin ? [] : [['', T('Tidak||ulang')]]).concat([['Bulanan', T('Tiap bulan')], ['Mingguan', T('Tiap minggu')], ['Tahunan', T('Tiap tahun')]]).map(([u, l]) =>
        `<button type="button" class="chip ${(F.ulang || '') === u ? 'aktif' : ''}" data-aksi="f-ulang" data-ulang="${u}">${l}</button>`).join('')}</div>
      ${berikutUlang ? `<p class="info-kecil" style="text-align:left">${T('Muncul lagi di Beranda menjelang {tanggal}, tinggal ketuk untuk mencatat.', { tanggal: esc(tanggalPendek(berikutUlang)) })}</p>` : ''}
    </div>`;
}

/** Ulangi tiap bulan, label acara, lampiran foto, patungan: semuanya langsung tampil di form. */
function bagianTambahan(bolehUlang, berikutUlang) {
  const patungan = !F.id && !F.dariRutin && F.tipe === TIPE.KELUAR;
  return `
    ${bolehUlang ? bagianUlang(false, berikutUlang) : ''}
    <div class="grup-form"><span class="label">${T('Label acara')}</span>${chipLabelForm()}</div>
    ${bagianLampiran()}
    ${patungan ? `<button type="button" class="tombol-teks" style="display:block;margin:-4px 0 8px;padding-left:0" data-aksi="buka-patungan">👥 ${T('Dibayar bareng teman? Bagi tagihan (patungan)')}</button>` : ''}`;
}

/** Kategori yang paling sering dipakai di HP ini & periode ini tampil lebih dulu; "Lainnya" selalu terakhir. */
function urutKategori(daftar) {
  let simpan = {};
  try { simpan = JSON.parse(bacaHp('dk_pakai_kategori')) || {}; } catch (e) { /* abaikan */ }
  const skor = {};
  S.data.transaksi.forEach(t => { const k = t.tipe + '|' + t.kategori; skor[k] = (skor[k] || 0) + 1; });
  const nilai = k => (k.nama === 'Lainnya' ? -1 : (skor[k.tipe + '|' + k.nama] || 0) + (simpan[k.tipe + '|' + k.nama] || 0));
  return daftar.map((k, i) => ({ k, i, n: nilai(k) })).sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.k);
}

/** Setelah transaksi baru disimpan: catat kategori yang dipakai & dompet terakhir per kategori (per HP). */
function catatPemakaian(t) {
  if (!t || t.id || t.tipe === TIPE.TRANSFER) return;
  try {
    const pakai = JSON.parse(bacaHp('dk_pakai_kategori')) || {};
    const k = t.tipe + '|' + t.kategori;
    pakai[k] = Math.min(999, (pakai[k] || 0) + 1);
    tulisHp('dk_pakai_kategori', JSON.stringify(pakai));
    const dompet = JSON.parse(bacaHp('dk_dompet_kategori')) || {};
    dompet[k] = t.dompet;
    tulisHp('dk_dompet_kategori', JSON.stringify(dompet));
    tulisHp('dk_dompet_terakhir', t.dompet);
  } catch (e) { /* abaikan */ }
}
/** Dompet yang terakhir dipakai untuk kategori ini (atau terakhir dipakai sama sekali), kalau masih ada. */
function dompetIngatan(tipe, kategori) {
  let nama = '';
  try { nama = (kategori && (JSON.parse(bacaHp('dk_dompet_kategori')) || {})[tipe + '|' + kategori]) || (!kategori && bacaHp('dk_dompet_terakhir')) || ''; } catch (e) { /* abaikan */ }
  return nama && dompetBiasa().some(w => w.nama === nama) ? nama : '';
}

/**
 * Lampiran foto struk di form transaksi: foto baru (F.lampiranData, diunggah saat Simpan),
 * lampiran yang sudah ada (F.lampiran = ID file Drive), atau tombol untuk melampirkan.
 */
function bagianLampiran() {
  if (F.lampiranData) {
    // Foto belum ada di Drive (diunggah saat Simpan), jadi dibuka dari data di HP.
    return `<div class="lampiran"><button type="button" class="lampiran-buka" data-aksi="lihat-lampiran" aria-label="${T('Lihat foto struk')}">
        ${F.lampiranThumb ? `<img src="${F.lampiranThumb}" alt="">` : '<span class="ikon-bulat">🧾</span>'}
        <span class="isi"><b>📎 ${T('Lihat foto struk')}</b><small>${T('Disimpan ke Google Drive saat transaksi disimpan')}</small></span></button>
      <button type="button" class="tombol-ikon" data-aksi="lampiran-hapus" aria-label="${T('Buang foto')}">✕</button></div>`;
  }
  if (F.lampiran) {
    const foto = fotoLampiranHp(F.lampiran, F.id);
    return `<div class="lampiran"><button type="button" class="lampiran-buka" data-aksi="lihat-lampiran" aria-label="${T('Lihat foto struk')}">
        ${foto ? `<img src="${foto}" alt="">` : '<span class="ikon-bulat">🧾</span>'}
        <span class="isi"><b>📎 ${T('Lihat foto struk')}</b><small>${T('Tersimpan di Google Drive')}</small></span></button>
      <button type="button" class="tombol-ikon" data-aksi="lampiran-hapus" aria-label="${T('Lepas lampiran')}">✕</button></div>`;
  }
  return `<button type="button" class="tombol-teks" style="display:block;margin:-4px 0 8px;padding-left:0" data-aksi="lampiran-pilih">📎 ${T('Lampirkan foto struk / bukti transfer')}</button>`;
}

/** Simpan isian field teks ke F sebelum form dirender ulang. */
function bacaFieldTrx() {
  if (!$('#f-jumlah')) return;
  const j = $('#f-jumlah');
  F.jumlah = j.dataset.nilai ? Number(j.dataset.nilai) : angka(j.value); // nilai akhir walau animasi hitung naik belum selesai
  F.tanggal = $('#f-tanggal').value;
  F.catatan = $('#f-catatan').value;
  if ($('#f-nama')) F.nama = $('#f-nama').value;
  if ($('#f-admin')) F.biayaAdmin = angka($('#f-admin').value);
}

// ---------- Tampilan & keamanan (disimpan per perangkat) ----------

function bacaHp(k) {
  try { return localStorage.getItem(k); } catch (e) { return null; }
}
function tulisHp(k, v) {
  try {
    if (v == null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch (e) { /* mode privat */ }
}

const WARNA_BILAH = { light: '#f4f5f8', dark: '#1b2327' }; // = --bg tiap tema
/** '' = belum memilih (ikut perangkat, bawaan), 'light', atau 'dark'. Dipasang awal di index.html supaya tidak berkedip. */
const temaDipilih = () => bacaHp('dk_tema') || '';
/** Tema yang sedang tampil: pilihan pengguna (Terang/Gelap), atau ikut tema perangkat selama belum memilih. */
const temaAktif = () => temaDipilih() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
/** Ukuran tampilan: '' (normal) | 'besar' | 'sangat' — seluruh aplikasi diperbesar (zoom), bukan hanya huruf. */
const ukuranDipilih = () => bacaHp('dk_ukuran') || '';
function aturUkuran(u) {
  tulisHp('dk_ukuran', u || null);
  if (u) document.documentElement.dataset.ukuran = u;
  else delete document.documentElement.dataset.ukuran;
}
/** Di PC (layar ≥ 960px): '' = tampilan web (sidebar, dua kolom), 'hp' = tampilan HP di tengah layar. Dipasang awal di index.html. */
const tampilanDipilih = () => bacaHp('dk_tampilan') || '';
const layarLebar = () => matchMedia('(min-width: 960px)').matches;
function aturTampilan(t) {
  tulisHp('dk_tampilan', t || null);
  if (t) document.documentElement.dataset.tampilan = t;
  else delete document.documentElement.dataset.tampilan;
}

function aturTema(t) {
  tulisHp('dk_tema', t || null);
  if (t) document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    m.content = WARNA_BILAH[t || (/dark/.test(m.media) ? 'dark' : 'light')];
  });
}

const modeSamar = () => bacaHp('dk_samar') === '1';
function aturSamar(ya) {
  tulisHp('dk_samar', ya ? '1' : null);
  document.body.classList.toggle('samar', ya);
}

/*
 * Kunci aplikasi: PIN (disimpan sebagai hash bergaram) + opsional sidik jari/wajah (WebAuthn, perangkat ini saja).
 * Hanya mengunci tampilan di HP ini supaya tidak dibuka orang lain; datanya sendiri tetap di Google Drive.
 */
const kunciTersimpan = () => { try { return JSON.parse(bacaHp('dk_kunci')); } catch (e) { return null; } };
async function hashPin(pin, garam) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(garam + ':' + pin));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
}
const keBase64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
const dariBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function bioTersedia() {
  try {
    return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch (e) {
    return false;
  }
}
/** Mendaftarkan sidik jari/wajah perangkat ini; hasilnya ID kredensial (base64). Harus dari ketukan tombol. */
async function daftarBio() {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'Dompet Keluarga' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: GOOGLE.email() || 'pengguna', displayName: 'Dompet Keluarga' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000,
    },
  });
  return keBase64(cred.rawId);
}
function cekBio(id) {
  return navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: dariBase64(id) }],
      userVerification: 'required',
      timeout: 60000,
    },
  });
}

let pinDiketik = '';
let waktuDisembunyikan = 0;
let timerJeda = 0;
const KUNCI_SETELAH_MS = 60 * 1000;
// PIN 4 angka hanya 10.000 kemungkinan: tiap 5× salah jeda 30 detik, 10× salah wajib masuk ulang dengan Google.
const SALAH_PER_JEDA = 5;
const JEDA_PIN_MS = 30 * 1000;
const SALAH_MAKS = 10;

/** { n: jumlah salah berturut-turut, sampai: waktu jeda berakhir }. Disimpan supaya tidak bisa direset dengan muat ulang. */
const pinSalah = () => { try { return JSON.parse(bacaHp('dk_pin_salah')) || { n: 0, sampai: 0 }; } catch (e) { return { n: 0, sampai: 0 }; } };
const sisaJedaPin = () => Math.max(0, pinSalah().sampai - Date.now());

/** Mencatat satu PIN salah; true kalau sudah terlalu sering sehingga kunci direset. */
function catatPinSalah() {
  const s = pinSalah();
  s.n++;
  if (s.n >= SALAH_MAKS) {
    resetKunci();
    toast(T('PIN salah {n} kali. Demi keamanan, silakan masuk lagi dengan akun Google.', { n: SALAH_MAKS }), true);
    return true;
  }
  if (s.n % SALAH_PER_JEDA === 0) s.sampai = Date.now() + JEDA_PIN_MS;
  tulisHp('dk_pin_salah', JSON.stringify(s));
  return false;
}

/** Lupa PIN / terlalu sering salah: kunci dimatikan, sesi Google & data di HP dihapus, lalu masuk ulang. */
function resetKunci() {
  tulisHp('dk_kunci', null);
  tulisHp('dk_pin_salah', null);
  tulisLokal('data', null);
  // PIN berlaku untuk semua akun di HP ini, jadi akun lain juga harus masuk ulang.
  GOOGLE.daftarAkun().forEach(email => { tulisHp('dk_data_' + email, null); GOOGLE.lupakanAkun(email); });
  GOOGLE.keluar();
  S.data = null;
  keHalamanAwal();
  bukaKunci();
  tampilMasuk();
}

function kunciLayar() {
  if (!kunciTersimpan()) return;
  pinDiketik = '';
  renderKunci();
  $('#kunci').hidden = false;
}
function bukaKunci() {
  pinDiketik = '';
  clearTimeout(timerJeda);
  $('#kunci').hidden = true;
  $('#kunci').innerHTML = '';
  setTimeout(cekPengingat, 300); // pengingat hari ini tampil setelah PIN dibuka
}
function renderKunci(salah) {
  const k = kunciTersimpan();
  const jeda = sisaJedaPin();
  clearTimeout(timerJeda);
  if (jeda) timerJeda = setTimeout(() => { if (!$('#kunci').hidden) renderKunci(); }, Math.min(jeda, 1000));
  $('#kunci').innerHTML = `
    <div class="kunci-isi">
      <div class="logo" aria-hidden="true">🔒</div>
      <b>${jeda ? T('Coba lagi dalam {n} detik', { n: Math.ceil(jeda / 1000) }) : T('Masukkan PIN')}</b>
      <div class="titik-pin ${salah ? 'salah' : ''}">${Array.from({ length: k.panjang || 4 }, (_, i) =>
        `<i class="${i < pinDiketik.length ? 'isi' : ''}"></i>`).join('')}</div>
      <div class="papan-pin">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-aksi="pin" data-n="${n}">${n}</button>`).join('')}
        ${k.bio ? `<button type="button" data-aksi="buka-bio" aria-label="${T('Pakai sidik jari atau wajah')}">👆</button>` : '<span></span>'}
        <button type="button" data-aksi="pin" data-n="0">0</button>
        <button type="button" data-aksi="pin-hapus" aria-label="${T('Hapus satu angka')}">⌫</button>
      </div>
      <button type="button" class="tombol-teks" data-aksi="lupa-pin">${T('Lupa PIN?')}</button>
    </div>`;
}

async function bukaFormKunci() {
  const k = kunciTersimpan();
  if (k) {
    return bukaSheet(T('Kunci Aplikasi'), `
      <p style="margin-top:0">${k.bio ? T('Kunci aktif: PIN + sidik jari/wajah. Diminta saat aplikasi dibuka atau ditinggal lebih dari 1 menit.') : T('Kunci aktif: PIN. Diminta saat aplikasi dibuka atau ditinggal lebih dari 1 menit.')}</p>
      <div class="grup-form">
        <label class="label" for="k-pin">${T('Masukkan PIN untuk mematikan kunci')}</label>
        <input class="field" id="k-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password">
      </div>
      <div class="aksi-form"><button type="button" class="btn btn-hapus" style="flex:1" data-aksi="hapus-kunci">${T('Matikan kunci')}</button></div>`);
  }
  const bio = await bioTersedia();
  bukaSheet(T('Kunci Aplikasi'), `
    <p style="margin-top:0">${T('PIN diminta setiap aplikasi dibuka, atau setelah ditinggal lebih dari 1 menit. Hanya berlaku di HP ini.')}</p>
    <div class="grup-form">
      <label class="label" for="k-pin">${T('PIN baru (4–6 angka)')}</label>
      <input class="field" id="k-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
    </div>
    <div class="grup-form">
      <label class="label" for="k-pin2">${T('Ulangi PIN')}</label>
      <input class="field" id="k-pin2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password">
    </div>
    ${bio ? `<label class="baris" style="cursor:pointer"><input type="checkbox" id="k-bio" checked>
      <span class="isi"><b>${T('Juga pakai sidik jari / wajah')}</b><small>${T('Lebih cepat dari mengetik PIN')}</small></span></label>` : ''}
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-kunci">${T('Aktifkan')}</button></div>
    <p class="info-kecil">${T('Lupa PIN? Cukup keluar lalu masuk lagi dengan akun Google. Data tidak hilang.')}</p>
    <p class="info-kecil">${T('Kunci ini menjaga dari orang yang meminjam HP. Kalau HP hilang, segera ganti sandi Google Anda dan keluarkan HP itu dari akun Google.')}</p>`);
}

// ---------- Input cepat ----------

const kebiasaan = () => S.data.cepat || { favorit: [], saran: [] }; // data offline versi lama belum punya

/**
 * Daftar kata (dipisah |) → pola. Tiap kata harus di awal kata ("makan" cocok di "makanan"); kata pendek (≤ 4 huruf)
 * juga harus utuh, supaya "tol" tidak cocok di "tolak angin" dan "les" tidak cocok di "lesehan".
 */
const polaKata = kata => new RegExp('\\b(?:' + kata.split('|').map(w => w.length <= 4 ? w + '\\b' : w).join('|') + ')');

/**
 * Kata kunci → kata yang biasanya ada di nama kategori (kategori bawaan: lihat KATEGORI_AWAL di db.js).
 * Dipakai ketik cepat & suara tanpa AI. Daftar yang sama ada di bot/Kode.gs (KATA_KATEGORI): ubah keduanya. Urutan penting: grup pertama yang cocok menang, jadi yang lebih khusus
 * di atas ("susu anak" → Anak sebelum "susu" → Belanja, "grabfood" → Makan sebelum "grab" → Transportasi).
 * Grup pemasukan (gaji, bonus, usaha, investasi) hanya terpakai kalau tipenya Pemasukan.
 */
const KATA_KATEGORI = [
  // Pengecualian yang harus menang lebih dulu: "nasi kucing" itu makanan (bukan hewan), "obat nyamuk" bukan obat.
  [polaKata('nasi kucing|sego kucing|burung dara|burung puyuh|kacang 2 kelinci|kacang dua kelinci'), ['makan']],
  // Nama yang memuat kata dari kelompok lain: alat dapur bukan makanan, warna baju bukan jajanan, bumbu bukan lauk matang.
  [polaKata('meja makan|kursi makan|alat makan|peralatan makan|perlengkapan makan|sendok makan|piring makan|kotak makan\\b(?! siang| malam| pagi)|kotak bekal|tempat bekal|botol minum|tempat minum|gelas kopi|gelas minum|mesin kopi|cetakan kue|loyang kue|toples kue|penanak nasi|tempat nasi|teko listrik|kompor listrik|ketel listrik|panci listrik|kabel listrik|terminal listrik|alat listrik|tukang listrik|servis listrik|instalasi listrik|raket nyamuk|pompa galon'), ['rumah']],
  [polaKata('sabun cuci baju|sabun cuci sepatu|sabun cuci piring|tukang sayur|tukang buah|tukang ikan|tukang daging|tukang galon|kertas nasi|kertas roti|beras ketan|tepung ketan|kulit lumpia|kulit pangsit|kulit risol|teh celup|kopi bubuk|kapal api|susu bubuk|pasta gigi|sikat gigi\\b(?! bayi)|benang gigi|soda kue|bumbu (?:rendang|soto|nasi|bakso|sate|gulai|opor|rawon|pecel|ayam|kari|instan)|tepung (?:roti|bakwan|pisang|ayam|martabak|donat)|pensil alis|korek kuping'), ['belanja', 'rumah']],
  [polaKata('(?:baju|kaos|kaus|celana|rok|jaket|hoodie|sweater|kemeja|gamis|daster|jilbab|kerudung|hijab|pashmina|bergo|mukena|topi|sepatu|sandal|sendal|tas|dress|blouse) (?:warna )?(?:coklat|cokelat|mocca|mocha|milo|latte|matcha|pastel|salem|salmon|lemon|peach|mangga|bawal)|tukang jahit'), ['pakaian']],
  [polaKata('tiket padang|pesawat padang|travel padang|bus padang|damri padang'), ['transport']],
  [polaKata('pancing|tenis meja|meja tenis|meja pingpong|meja biliar|meja billiard|karpet yoga|matras yoga'), ['hiburan']],
  [polaKata('amplop sunat|amplop khitan|kado sunat|kado khitan|beras zakat|beras fitrah|zakat beras'), ['sosial']],
  [polaKata('obat nyamuk|obat pel|obat rumput|obat semut|obat tikus|obat kecoa'), ['belanja', 'rumah']],
  // Nafkah & kiriman orang tua: kalimat yang jelas di atas semua grup; sebutan umum (istri, ortu) di bawah grup lain,
  // supaya "obat ortu" tetap Kesehatan dan "kado istri" tetap Sosial.
  [polaKata('nafkah|uang bulanan|jatah bulanan|bulanan istri|bulanan ortu|bulanan orang tua|bulanan mertua|jatah istri|uang belanja istri|uang dapur istri|transfer istri|kirim istri|kiriman ortu|kirim ortu|transfer ortu|kiriman orang tua|kirim orang tua|transfer orang tua|kirim mertua|transfer mertua|kirim ibu|kirim bapak|kirim mama|kirim mamah|kirim papa|kirim emak|kirim mak|kirim abah|kirim umi|kirim ayah|kirim bunda|kirim nenek|kirim kakek|kirim keluarga|kirim kampung|transfer ibu|transfer bapak|transfer mama|transfer papa|bulanan ibu|bulanan mama|bulanan bapak|jatah ibu|jatah mama|jatah ortu|uang dapur|uang belanja|kirim nyokap|kirim bokap|transfer nyokap|transfer bokap'), ['nafkah', 'orang tua', 'ortu']],
  // Hewan peliharaan: kategori buatan sendiri ("Hewan Peliharaan", "Kucing"); kalau tidak ada → Rumah Tangga.
  [polaKata('pakan kucing|makanan kucing|makan kucing|pakan anjing|makanan anjing|pakan burung|pakan ikan|pasir kucing|whiskas|royal canin|cat choize|me-o|pet shop|petshop|dokter hewan|klinik hewan|grooming|steril kucing|vaksin kucing|kucing|anjing|kelinci|hamster|ikan hias|akuarium|aquarium|peliharaan|anabul|cat food|dog food|wet food|dry food|friskies|me[- ]o|proplan|pro plan|catsan|pasir wangi kucing|pasir gumpal|cat litter|kandang|sangkar|burung\\b(?! dara| puyuh| walet)|jangkrik|ulat hongkong|kroto|voer|pur ayam|pelet ikan|pakan\\b|makanan ikan|makanan burung|makanan hamster|makanan kelinci|makanan hewan|cupang|ikan koi|ikan mas koki|ikan cupang|kura kura|kura.kura|iguana|ayam bangkok|dedak|bekatul|obat kutu kucing'), ['hewan', 'peliharaan', 'pet', 'kucing']],
  [polaKata('pakan kucing|makanan kucing|makan kucing|pakan anjing|makanan anjing|pakan burung|pakan ikan|pasir kucing|whiskas|royal canin|cat choize|me-o|pet shop|petshop|dokter hewan|klinik hewan|grooming|steril kucing|vaksin kucing|kucing|anjing|kelinci|hamster|ikan hias|akuarium|aquarium|peliharaan|anabul|cat food|dog food|wet food|dry food|friskies|me[- ]o|proplan|pro plan|catsan|pasir wangi kucing|pasir gumpal|cat litter|kandang|sangkar|burung\\b(?! dara| puyuh| walet)|jangkrik|ulat hongkong|kroto|voer|pur ayam|pelet ikan|pakan\\b|makanan ikan|makanan burung|makanan hamster|makanan kelinci|makanan hewan|cupang|ikan koi|ikan mas koki|ikan cupang|kura kura|kura.kura|iguana|ayam bangkok|dedak|bekatul|obat kutu kucing'), ['rumah']],
  // Rokok: kategori buatan sendiri ("Rokok"); kalau tidak ada → Belanja Harian.
  [polaKata('rokok|udud|ngudud|sebat|sampoerna|surya 12|surya 16|surya pro|gudang garam|djarum|marlboro|esse|dji sam soe|class mild|lucky strike|camel|tembakau|vape|vapor|liquid vape|pod|cerutu|korek|udut|ngudut|ngerokok|ngrokok|nyebat|kretek|sam soe|samsu\\b|a mild|amild|u mild|uni mild|la bold|la lights|la ice|gg mild|gg surya|garpit|garfit|dunhill|wismilak|bentoel|pall mall|mevius|win mild|on bold|tingwe|linting|iqos|terea|relx|freebase|salt nic|saltnic|catridge|sisha|shisha|zippo'), ['rokok']],
  [polaKata('rokok|udud|ngudud|sebat|sampoerna|surya 12|surya 16|surya pro|gudang garam|djarum|marlboro|esse|dji sam soe|class mild|lucky strike|camel|tembakau|vape|vapor|liquid vape|pod|cerutu|korek|udut|ngudut|ngerokok|ngrokok|nyebat|kretek|sam soe|samsu\\b|a mild|amild|u mild|uni mild|la bold|la lights|la ice|gg mild|gg surya|garpit|garfit|dunhill|wismilak|bentoel|pall mall|mevius|win mild|on bold|tingwe|linting|iqos|terea|relx|freebase|salt nic|saltnic|catridge|sisha|shisha|zippo'), ['belanja']],
  [polaKata('popok|pampers|diaper|mamypoko|merries|sweety|susu anak|susu formula|susu bayi|susu pertumbuhan|sufor|bebelac|dancow|sgm|lactogen|morinaga|chil kid|pediasure|mainan|lego|boneka|uang saku|uang jajan anak|jajan anak|daycare|penitipan anak|bayi|baby|bubur bayi|mpasi|imunisasi|posyandu|minyak telon|telon|bedak bayi|tisu basah|stroller|gendongan|car seat|baju anak|baju bayi|sepatu anak|pengasuh|babysitter|baby sitter|nanny|suster anak|pempers|pampes|pospak|goo.n|nepia|dot\\b|botol susu|botol bayi|botol dot|pompa asi|breast pump|kantong asi|asi booster|booster asi|milna|cerelac|promina|bubur sun\\b|nutrilon|enfamil|enfagrow|s26|s.26|vidoran|zwitsal|cussons|empeng|bedong|baby walker|bouncer|perlak|teether|slaber|sepeda anak|susu sgm|puzzle|pazel|slime|squishy|hot wheels|hotwheels|tamiya|rubik|yoyo|yo.yo|kelereng|gundu|layang.layang|layang layang|layangan|mobil.mobilan|motor.motoran|masak.masakan|robot.robotan|rumah.rumahan|pistol.pistolan|robot mainan|barbie|playdough|play doh|balon\\b(?! udara| lampu)|gelembung sabun|mandiin bayi|dolanan|ayunan bayi|kereta bayi|stroler'), ['anak']],
  [polaKata('obat|dokter|apotek|apotik|klinik|rumah sakit|rs|rsud|rsia|puskesmas|bidan|vitamin|suplemen|periksa|berobat|cek darah|cek lab|laboratorium|lab|rontgen|usg|mcu|medical check|check up|operasi|rawat inap|opname|igd|ugd|kontrol dokter|gigi|tambal gigi|cabut gigi|behel|kacamata|optik|lensa kontak|softlens|vaksin|masker|salep|paracetamol|panadol|bodrex|promag|oskadon|mixagrip|decolgen|komix|sanmol|tempra|neozep|insto|betadine|hansaplast|plester|antibiotik|amoxicillin|sirup obat|obat batuk|obat flu|tolak angin|antangin|minyak kayu putih|minyak angin|freshcare|koyo|halodoc|alodokter|k24|kimia farma|century|guardian|watsons|terapi|fisioterapi|psikolog|psikiater|pijat|urut|bekam|akupuntur|refleksi|kb|pil kb|suntik kb|test pack|kontrol kandungan|lahiran|melahirkan|persalinan|bersalin|sunat|khitan|tensi|cek gula|asam urat|kolesterol|kesehatan|kaca mata|termometer|thermometer|nebulizer|nebuliser|inhaler|oksigen|oksimeter|p3k|perban|kain kasa|kasa steril|kapas luka|alkohol 70|hand sanitizer|handsanitizer|rivanol|minyak tawon|minyak gosok|minyak kapak|minyak ikan\\b(?! goreng| bakar)|balsem|balsam|counterpain|salonpas|hot in cream|vicks|inza|procold|ultraflu|ultra flu|diapet|entrostop|norit|oralit|mylanta|polysilane|polisilan|antasida|lansoprazole|omeprazole|omeprazol|ibuprofen|parasetamol|pamol|cetirizine|loratadine|dexamethasone|ctm|asam mefenamat|ponstan|metformin|amlodipin|insulin|puyer|enervon|imboost|redoxon|cdr|hemaviton|sangobion|neurobion|blackmores|curcuma|tablet tambah darah|propolis|habbatussauda|habbats|konsul dokter|konseling|tes covid|swab|antigen|pcr|cuci darah|kemoterapi|kemo|transfusi|infus\\b|ambulans|ambulance|scaling|karang gigi|veneer|kursi roda|kruk|korset|alat bantu dengar|alat tensi|pap smear|surat sehat|tht|poli|kondom|durex|testpack|tespek|tes pack|lasik|kerokan|kerok|totok|batuk|pilek|demam|diare|mencret|masuk angin|perut kembung|rehab medik|posbindu|akupunktur|chiropractic|nyeri|kapsul|infus vitamin'), ['kesehatan']],
  [polaKata('sekolah|spp|uang gedung|uang pangkal|daftar ulang|ppdb|uang komite|komite|lks|buku paket|ukt|buku|kursus|les|privat|bimbel|bimbingan belajar|kuliah|kampus|semester|skripsi|tesis|wisuda|seminar|webinar|pelatihan|workshop|bootcamp|sertifikasi|toefl|ielts|alat tulis|atk|pensil|pulpen|bolpoin|penghapus|penggaris|crayon|krayon|fotokopi|fotocopy|print|ngeprint|jilid|seragam|tas sekolah|ujian|study tour|karya wisata|ruangguru|zenius|quipper|coursera|udemy|pesantren|pondok|mondok|syahriah|ngaji|mengaji|tpa|tpq|guru ngaji|paud|tk|pendidikan|madrasah|spidol|stabilo|rautan|serutan|tipe.x|tip ex|tipex|buku tulis|binder|map\\b|kertas hvs|kertas a4|kertas f4|kertas folio|kertas lipat|kertas karton|kertas gambar|kertas warna|kertas buffalo|hvs|kalkulator|cat air|sempoa|pianika|rapor|raport|rapot|ijazah|legalisir|toga|almamater|kkn|ospek|uts|uas|utbk|snbt|tryout|try out|cpns|pramuka|ekskul|ekstrakurikuler|kelas online|kelas bahasa|kelas memasak|kas kelas|uang kelas|uang sd\\b|uang smp\\b|uang sma\\b|masuk sd\\b|masuk smp\\b|masuk sma\\b|uang masuk sekolah|gramedia|gramed|iqro|juz amma|ngeprin|foto kopi|foto copy|potokopi|potocopy|poto kopi|laminating|skill academy|duolingo|english first|kampung inggris|guru les|tutor|praktikum|prakarya|mading|praktek kerja|perpus|ngampus|lem kertas|karya tulis|sidang skripsi|turnitin|ngaos'), ['pendidikan']],
  [polaKata('makan|minum|sarapan|lunch|dinner|brunch|jajan|ngemil|nyemil|cemilan|camilan|snack|ngopi|kopi|teh|es teh|ngeteh|jus|boba|thai tea|matcha|milo|resto|restoran|rumah makan|warung makan|warung(?! madura| sembako| kelontong| tetangga| sebelah)|warteg|warkop|warmindo|burjo|kantin|angkringan|lesehan|kafe|cafe|coffee shop|nongkrong|traktir|traktiran|bukber|buka bersama|buka puasa|takjil|sahur|gofood|go food|grabfood|grab food|shopeefood|shopee food|bakso|nasi|nasgor|mie|mi ayam|bakmi|bakmie|indomie|soto|sate|rawon|gudeg|coto|konro|ayam goreng|ayam geprek|ayam bakar|ayam penyet|ayam taliwang|bebek|pecel|lele|gado|ketoprak|lontong|bubur|martabak|terang bulan|gorengan|roti|kue|donat|pizza|burger|kfc|mcd|mekdi|hokben|richeese|solaria|gacoan|wingstop|starbucks|kopi kenangan|janji jiwa|fore|tomoro|chatime|mixue|haus|seblak|siomay|batagor|cilok|cimol|cireng|pempek|empek|tekwan|rendang|padang|nasi padang|dimsum|ramen|sushi|es krim|katering|catering|nasi box|nasi kotak|tumpeng|prasmanan|lauk|pentol|cilor|cimin|cilung|telur gulung|sempol|basreng|makaroni|keripik|kripik|kerupuk|krupuk|tahu bulat|tahu isi|tahu crispy|tahu tek|bakwan|risol|lumpia|pastel|cakwe|onde|klepon|cendol|dawet|es campur|es doger|es teler|es buah|es kelapa|kelapa muda|kebab|sosis bakar|corndog|takoyaki|bakpao|kerak telor|serabi|surabi|kwetiau|bihun|capcay|lalapan|penyetan|geprek|ikan bakar|ikan goreng|seafood|sop|sup|soup|tongseng|gulai|iga|steak|wedang|bajigur|bandrek|jamu|rujak|asinan|karedok|lotek|permen|coklat|cokelat|wafer|biskuit|chiki|ciki|air mineral|teh botol|teh pucuk|pocari|yakult|coca cola|sprite|fanta|le minerale|esteh|es jeruk|es batu|es cincau|es cingcau|es podeng|es puter|es putar|es tebu|es lilin|es mambo|es potong|es serut|es kacang|es tape|es lemon|es coklat|es cokelat|es susu|es durian|es oyen|es goyang|es gabus|es pisang|es pallu|es tung|es selendang|es kuwut|es timun|es blewah|es melon|es semangka|es sirup|es soda|es dung|es cream|es krem|eskrim|es kopyor|es degan|es nutrisari|es mangga|es alpukat|es kul|es dugan|ice cream|degan|air kelapa|air tebu|kopsus|kopken|teh tarik|latte|espresso|americano|cappuccino|cappucino|capuccino|capucino|kapucino|macchiato|mocha|moccacino|affogato|cold brew|frappe|smoothie|milkshake|milk shake|lemon squash|orange squash|mojito|lemonade|infused water|green tea|greentea|ice tea|iced tea|lemon tea|jeruk panas|jeruk hangat|jeruk anget|jeruk peras|susu jahe|susu kedelai|sari kedelai|air jeruk|kelapa bakar|yogurt|yoghurt|frestea|fruit tea|ale.ale|floridina|pulpy|buavita|mizone|hydro coco|kratingdaeng|extra joss|extrajoss|kuku bima|red bull|larutan cap|cap kaki tiga|adem sari|soda\\b(?! api| kue)|bir|soju|wine|tuak|sekoteng|sekuteng|ronde|cincau|sarabba|saraba|kunyit asam|kunir asem|beras kencur|temulawak|legen\\b|air putih|nutrisari|point coffee|excelso|jco|j.co|dunkin|breadtalk|bread talk|holland bakery|bakery|rotiboy|a&w|texas chicken|cfc|yoshinoya|marugame|pepper lunch|hoka bento|dcost|d.cost|kedai|depot makan|food court|foodcourt|pujasera|momoyo|ai.cha|menantea|subway|aice|campina|cornetto|paddle pop|gelato|pop mie|popmie|sarimi|supermi|mi\\b(?! band| fans| tv| box| stick| pad)|migor|migoreng|miayam|ifumie|nasduk|nasgep|nasbung|naskun|ketupat|kupat|opor|kebuli|biryani|briyani|mandhi|ayam kremes|ayam kecap|ayam pop|ayam kalasan|ayam suwir|ayam suir|ayam crispy|ayam krispi|ayam krispy|ayam betutu|ayam rica|ayam woku|ayam lodho|ayam pedas|ayam gepuk|ayam katsu|ayam gulai|ayam lada hitam|ayam pecak|sayap ayam|chicken|ciken|fried chicken|katsu|karage|karaage|bento\\b|teriyaki|yakiniku|yakitori|shabu|suki|hotpot|hot pot|bbq|barbeque|barbekyu|all you can eat|ayce|tteokbokki|topokki|toppoki|tteobokki|kimbap|kimchi|bibimbap|ramyeon|ramyun|udon|soba|gyoza|tempura|onigiri|okonomiyaki|donburi|gyudon|rice bowl|ricebowl|rice box|kwetiaw|kuetiau|cap cay|capcai|fuyunghai|fu yung hai|pangsit|wonton|bakcang|bacang|spaghetti|spageti|spagheti|pasta\\b(?! gigi)|lasagna|carbonara|fettuccine|sandwich|sandwic|sanwich|roti bakar|hotdog|hot dog|kentang goreng|french fries|popcorn|pop corn|salad\\b|puding|pudding|brownies|brownis|bolu|cake|cheesecake|tart|tiramisu|croissant|kroasan|croffle|waffle|wafel|pancake|panekuk|crepes|leker|churros|cromboloni|macaron|muffin|cookies|kukis|nastar|kastengel|putri salju|lapis legit|lapis surabaya|bika ambon|bika|pie|bakpia|wingko|bolen|dodol|wajik|jenang|getuk|gethuk|lemper|arem.arem|lupis|cenil|kue putu|putu ayu|putu bambu|nagasari|naga sari|apem|cucur|combro|misro|gemblong|ketan|tape singkong|tape ketan|tapai|peuyeum|rengginang|rempeyek|peyek|emping|opak|geplak|yangko|ting.ting|kuaci|kwaci|chitato|qtela|lays|cheetos|pringles|oreo|beng.beng|silverqueen|silver queen|cadbury|kitkat|kit kat|chocolatos|nabati|kacang garuda|kacang atom|kacang goreng|kacang rebus|kacang mete|kacang telur|kembang gula|gulali|agar.agar|jelly|betutu|babi guling|sei sapi|papeda|tinutuan|rica.rica|rica rica|woku|pallubasa|palu basa|barongko|jalangkote|buras|kapau|dendeng|gepuk|empal|nasi lengko|tahu gejrot|tahu sumedang|tahu campur|tahu petis|tahu gimbal|tahu walik|tahu bakso|tahu krispi|tahu goreng|tahu gedong|tahu mercon|tahu bacem|tempe goreng|tempe mendoan|tempe orek|tempe bacem|mendoan|semanggi|krengsengan|garang asem|mangut|brongkos|selat solo|tengkleng|timlo|oseng|krecek|perkedel|bergedel|bregedel|pepes|botok|urap|lodeh|sayur asem|sayur matang|sayur mateng|sayur jadi|laksa|semur|balado|sambal goreng|sambel goreng|tumis|cah kangkung|kolak|pindang|tempoyak|otak.otak|arsik|saksang|lawar|pisang goreng|pisang coklat|pisang cokelat|piscok|pisang nugget|nugget pisang|pisang keju|pisang bakar|pisang aroma|pisang ijo|pisang hijau|pisang epe|pisang molen|sale pisang|singkong goreng|singkong keju|ubi goreng|ubi bakar|ubi cilembu|jagung bakar|jagung rebus|jagung manis keju|jasuke|jamur crispy|jamur krispi|ceker|kulit ayam|usus goreng|sosis goreng|sosis solo|nugget goreng|bakaran|taichan|maklor|dadar gulung|kue cubit|pukis|pancong|carabikang|arumanis|baso|cuanki|cuangki|boci|cakue|odading|canai|roti maryam|shawarma|samosa|kari|curry|tom yum|tomyum|tom yam|tomyam|pho|wagyu|sirloin|udang goreng|udang bakar|udang saus|udang keju|cumi goreng|cumi bakar|kepiting saus|kepiting rebus|kepiting soka|kepiting lada|kerang rebus|kerang saus|kerang hijau rebus|gurame goreng|gurame bakar|gurami goreng|gurami bakar|nila goreng|nila bakar|bandeng presto|bandeng bakar|belut goreng|telur ceplok|telur dadar|telor ceplok|telor dadar|telur asin|dadar|durian kocok|sop durian|sup buah|pancake durian|buah potong|semangka potong|mangga potong|melon potong|nanas potong|maem|mangan\\b|madang|madhang|dahar|maksi|nyarap|nyeruput|kulineran|wiskul|bekal|nongki|ngafe|ngupi|ngombe|mukbang|nyate|ngebakso|nyeblak|ngeseblak|tahu bulet|sego'), ['makan']],
  [polaKata('bensin|pertalite|pertamax|dexlite|solar|spbu|pom bensin|isi bensin|isi angin|angin ban|nitrogen|parkir|parkiran|jukir|ojek|ojol|opang|grab|gojek|goride|gocar|grabbike|grabcar|maxim|indrive|indriver|tol|e-toll|e toll|etoll|e-money|emoney|brizzi|tapcash|flazz|kartu tol|busway|transjakarta|bus|bis|kereta|krl|mrt|lrt|commuter|angkot|mikrolet|bajaj|becak|delman|taksi|taxi|bluebird|damri|pesawat|tiket pesawat|tiket kereta|tiket bus|tiket kapal|kapal|ferry|feri|penyeberangan|travel|rental mobil|rental motor|sewa mobil|sewa motor|bengkel|servis motor|servis mobil|service motor|service mobil|ganti oli|oli|tambal ban|ban|aki|busi|kampas rem|sparepart|suku cadang|onderdil|helm|cuci motor|cuci mobil|stnk|sim|perpanjang sim|samsat|uji kir|pajak motor|pajak mobil|pajak kendaraan|tilang|derek|transport|bbm|pertalit|pertamak|bengsin|bensi\\b|pertadex|pertamina|shell|pom mini|tambal|tubles|tubeless|velg|pelek|peleg|kanvas rem|kampas kopling|rantai motor|gir motor|gear motor|gear set|shockbreaker|shock breaker|sokbreker|spion|knalpot|jok|klakson|wiper|radiator|coolant|filter udara|tune up|tuneup|spooring|balancing|turun mesin|cvt|vbelt|v.belt|v belt|kopling|servis rutin|service rutin|servis berkala|service berkala|servis sepeda|service sepeda|servis vario|servis beat|servis scoopy|servis nmax|servis avanza|service vario|service beat|steam motor|steam mobil|salon mobil|cat motor|cat mobil|ketok magic|kaca film|kaca mobil|kaca spion|kaca helm|kunci motor|kunci mobil|remote mobil|parfum mobil|pengharum mobil|pewangi mobil|karpet mobil|sarung jok|sarung motor|cover motor|cover mobil|bpkb|plat nomor|pelat nomor|balik nama|kir mobil|emisi|spklu|cas mobil|ngecas mobil|charging mobil|cas motor|ngecas motor|uber|bentor|pete.pete|oplet|bemo|andong|dokar|cidomo|speedboat|speed boat|speed bot|trans jakarta|tije|tj|transjogja|trans jogja|trans semarang|transjabodetabek|jaklingko|mikrotrans|whoosh|kai access|tiket kai|tiket com|tiket.com|airport tax|shuttle\\b|lion air|garuda indonesia|tiket garuda|citilink|batik air|airasia|air asia|super air jet|pelita air|wings air|sriwijaya air|bagasi|tiket mudik|mudik|ongkos jalan|ongkos kerja|ongkos kuliah|ongkos pulang|ongkos pergi|ongkos berangkat|ongkos naik|ongkos mobil|ongkos motor|uang jalan|angkutan|sewa bus|rental kendaraan|sopir|supir|driver\\b|valet|markir|gate tol|kartu etoll|isi etol|etol|pajek motor|pajek mobil|nambal ban|nambal|nebeng|go ride|go car|grab car|grab bike|taksol|taxol|ban sepeda'), ['transport']],
  [polaKata('listrik|pln|token|pdam|pam|tagihan air|bayar air|internet|wifi|indihome|biznet|first media|myrepublic|iconnet|telkom|pulsa|kuota|paket data|telkomsel|indosat|im3|xl|axis|smartfren|by.u|kartu halo|bpjs|tagihan|cicilan|angsuran|kredit motor|kredit mobil|kredit hp|cicilan hp|leasing|adira|fif|kredivo|akulaku|spaylater|paylater|pinjol|tagihan kartu kredit|bayar kartu kredit|kpr|iuran|ipl|sewa rumah|uang kos|kos|kost|kosan|kontrakan|uang kontrakan|apartemen|asuransi|prudential|allianz|manulife|pajak|pbb|tv kabel|icloud|google one|chatgpt|canva|utilitas|langganan tv|langganan internet|biaya admin|admin bank|potongan admin|admin bulanan|denda\\b|telpon|telepon|telfon|pascabayar|prabayar|kartu perdana|kartu tri|paketan|paket internet|orbit|starlink|oxygen|cbn|mnc play|transvision|nex parabola|parabola|tv berbayar|claude|gemini|copilot|chat gpt|gpt plus|microsoft 365|office 365|capcut|adobe|dropbox|google drive|google workspace|hosting|domain|vps|retribusi|air pam|air ledeng|air bulanan|pgn|gas pgn|angsur|nyicil|cicil\\b(?! emas)|kreditan|kredit rumah|kredit laptop|kredit barang|kredit bank|dp rumah|dp motor|dp mobil|dp kontrakan|dp kos|sewa kamar|sewa kontrakan|sewa kios|sewa ruko|sewa toko\\b|ngontrak|ngekos|kontrak rumah|indekos|rusun|pinjaman online|pinjaman bank|bunga pinjaman|bunga utang|bunga hutang|bunga kartu|gadai|home credit|homecredit|easycash|indodana|premi\\b|axa|jimpitan|pph|wipi|wi.fi|waifai|listik|lisrik|listrk|zoom\\b'), ['tagihan']],
  // Gawai & elektronik: kategori buatan sendiri ("Gadget", "Elektronik"); kalau tidak ada, pengguna memilih sendiri.
  [polaKata('hp baru|handphone|smartphone|iphone|samsung|xiaomi|redmi|oppo|realme|infinix|laptop|komputer|charger|casan|kabel data|headset|earphone|tws|powerbank|casing|anti gores|tempered glass|servis hp|service hp|servis laptop|ganti lcd|flashdisk|memory card|printer|tinta printer|gadget|elektronik|headphone|hetset|hedset|hp|hape|speaker|spiker|bluetooth|blutut|tablet|ipad|macbook|notebook|mouse|keyboard|kibod|monitor|ssd|hardisk|harddisk|ram laptop|ram hp|vga|webcam|kamera|drone|smartwatch|smart watch|smartband|mi band|airpods|airpod|tripod|tongsis|ring light|ringlight|proyektor|modem|router|mifi|stik ps|joystick|usb|hdmi|kabel charger|kabel usb|kabel hdmi|kabel lan|type c|sd card|memori card|memori hp|vivo|poco|huawei|asus|acer|lenovo|cas hp|cas laptop|cesan|kesing|softcase|soft case|lcd|ganti layar|layar hp|baterai hp|baterai laptop|batre hp|power bank|adaptor|mic|mikrofon|microphone|toner printer|pc rakitan|pc gaming'), ['gadget', 'elektronik', 'teknologi']],
  [polaKata('perabot|furnitur|furniture|kasur|lemari|kursi|meja|rak|sapu|alat pel|pel|ember|lampu|bohlam|servis ac|service ac|cuci ac|kulkas|mesin cuci|kompor|rice cooker|magic com|blender|dispenser|kipas|setrika|panci|wajan|piring|gelas|sendok|gorden|sprei|seprai|bantal|guling|handuk|karpet|tikar|tukang|renovasi|cat tembok|semen|pasir|keramik|genteng|plafon|pipa|keran|sedot wc|kuras|paku|gembok|tanaman|pupuk|pot|laundry|londri|dry clean|gaji art|gaji pembantu|art|pembantu|asisten rumah tangga|iuran sampah|sampah|satpam|keamanan|iuran rt|iuran warga|gas|isi gas|tabung gas|elpiji|lpg|bright gas|rumah tangga|selimut|sofa|spring bed|springbed|matras|bed cover|badcover|bedcover|taplak|keset|ac\\b(?! milan)|freon|kabel\\b(?! data| charger| hdmi| lan| usb| type)|stop kontak|colokan|stopkontak|saklar|steker|fitting|mcb|senter|lem|gunting\\b(?! rambut| kuku)|martil|obeng|tang|bor|gergaji|baut|sekrup|skrup|kuas\\b(?! make| makeup| rias| lukis| alis)|amplas|cangkul|sekop|linggis|golok|arit|solder|kawat|rafia|tali jemuran|pisau\\b(?! cukur)|talenan|rantang|termos|tumbler|tupperware|toples|mangkok|mangkuk|garpu|sutil|spatula|serbet|teko|ceret|dandang|kukusan|presto|loyang|teflon|cobek|ulekan|saringan|oven|microwave|mikrowave|mixer|air fryer|airfryer|toaster|juicer|chopper|vacuum|vakum|humidifier|air purifier|water heater|pemanas air|pompa|sanyo|toren|tandon|tangki|shower|wastafel|kloset|closet duduk|kran|selang|jemuran|hanger|gantungan baju|kontainer|container box|box plastik|laci|cermin|kaca\\b(?! mata)|jam dinding|jam weker|bingkai|pigura|vas bunga|wallpaper|stiker dinding|cat\\b(?! rambut| air| food| minyak| lukis| kuku| litter)|thinner|tiner|triplek|^kayu\\b(?! manis)|papan kayu|batu bata|bata merah|bata ringan|batako|batu kali|hebel|besi|gypsum|gipsum|asbes|seng|baja ringan|ubin|kanopi|las|gagang pintu|pintu rumah|pintu kamar|engsel|kunci\\b|teralis|toko bangunan|material bangunan|bahan bangunan|tv|televisi|tivi|antena|stb|set top box|payung\\b(?! pantai)|celemek|sikat wc|sikat kamar mandi|sikat baju|tong sampah|kemoceng|kain pel|lap\\b|serokan|alas tidur|tempat tidur|ranjang|dipan|kelambu|korden|gordyn|hordeng|tirai|meja belajar|kaktus|sukulen|monstera|aglonema|janda bolong|bibit\\b(?! parfum| lele| ikan)|benih|media tanam|sekam|kompos\\b|polybag|bunga mawar|bunga melati|bunga anggrek|bunga hias|bunga matahari|bunga potong|bunga segar|cuci baju|cuci karpet|cuci sepatu|cuci selimut|cuci gorden|cuci sofa|cuci kasur|loundry|laundri|laundy|londry|baterai\\b(?! hp| laptop| motor| mobil| kamera)|batere\\b(?! hp| laptop)|batre\\b(?! hp| laptop)|bateri\\b|mr diy|mr. diy|ace hardware|informa\\b|ikea|kuli|mandor|service kulkas|servis kulkas|ngecat|bocor|atap|talang|fogging|sumur|septic tank|wc mampet|saluran mampet|mbak art|prt|ganti keran'), ['rumah']],
  [polaKata('belanja|belanja bulanan|belanja dapur|bahan masak|sembako|sayur|sayuran|buah|bawang|cabe|cabai|tomat|wortel|kentang|bayam|kangkung|sawi|ayam|daging|ikan|udang|cumi|tongkol|indomaret|indomart|alfamart|alfamidi|lawson|circle k|family mart|yomart|superindo|hypermart|transmart|lotte|giant|hero|ranch market|grosir|toko kelontong|kelontong|warung madura|pasar|supermarket|minimarket|swalayan|sabun|sabun cuci|sunlight|mama lemon|so klin|molto|downy|sampo|shampo|odol|pasta gigi|sikat gigi|pepsodent|deodoran|skincare|kosmetik|bedak|lipstik|makeup|deterjen|detergen|rinso|pewangi|beras|minyak goreng|minyak|gula|garam|telur|telor|tepung|tahu|tempe|bumbu|kecap|saus|sambal|susu|galon|isi galon|aqua|tisu|tissue|pembalut|popok dewasa|kapur barus|semangka|durian|duren|mangga\\b(?! dua| 2$)|alpukat|alpokat|alpuket|avocado|anggur|jeruk|pisang|apel\\b(?! pagi| siang| malam| sore| upacara| kebangsaan| siaga| rumah| bendera)|^melon|pir|pear|nanas|pepaya|salak|rambutan|manggis|duku|langsat|kelengkeng|lengkeng|klengkeng|jambu|belimbing|sirsak|srikaya|sawo|nangka|cempedak|kedondong|markisa|kurma|leci|kiwi|stroberi|strawberry|strobery|blueberry|buah naga|blewah|timun|ketimun|mentimun|sukun|kesemek|matoa|bengkuang|bengkoang|terong|terung|brokoli|brokoly|kembang kol|kol|kubis|buncis|kacang panjang|kacang tanah|kacang hijau|kacang ijo|kacang merah|kacang kedelai|kedelai|labu|selada|seledri|daun singkong|daun pepaya|daun salam|daun jeruk|daun pisang|daun pandan|daun kelor|kelor|jagung|lobak|toge|tauge|touge|taoge|^jamur|rebung|genjer|pakcoy|pokcoy|pakcoi|kemangi|sereh|serai|lengkuas|jahe|kunyit|kunir|kencur|ketumbar|tumbar|merica|mrica|lada|kemiri|terasi|trasi|asam jawa|kayu manis|cengkeh|santan|kelapa\\b(?! gading| dua)|singkong|ketela|ubi|talas|petai|pete|jengkol|jering|oncom|melinjo|lombok rawit|lombok ijo|lombok abang|rawit|brambang|sledri|mbayung|janganan|lalap\\b|lalaban|kepiting|rajungan|kerang|lobster|gurame|gurami|mujair|tenggiri|bandeng|kakap|cakalang|patin|tuna\\b(?! netra| rungu| wisma| daksa| grahita| aksara)|belut|sosis|nugget|naget|nuget|frozen food|prozen|kornet|sarden|keju|mentega|margarin|blue band|blueband|mayones|mayonais|selai|meses|meises|madu|sereal|koko crunch|oatmeal|energen|havermut|ragi|baking powder|maizena|terigu|tapioka|sagu|nutrijell|santan kara|royco|masako|penyedap|micin|msg|ajinomoto|cuka|kaldu|saori|bango|bimoli|endog|ndog|endok|sirup|syrup|marjan|ultra milk|ultramilk|bear brand|indomilk|frisian flag|cimory|teh celup|kopi bubuk|kapal api|jeroan|ati ampela|ampela|tulang sapi|bakso mentah|sapi giling|wipol|super pell|vixal|porstex|bayclin|pemutih|vanish|daia|attack\\b|boom|rapika|kispray|stella jeruk|baygon|autan|soffell|sofell|kamper|karbol|pembersih|pengharum ruangan|spons cuci|spon|sabut|tusuk gigi|kapas|cotton bud|cutton bud|korek kuping|pisau cukur|silet|gillette|gunting kuku|charm|laurier|softex|kotex|tisue|tisyu|plastik sampah|kresek|kantong plastik|aluminium foil|plastik wrap|plastik es|karet gelang|lilin|korek api|body lotion|lotion|handbody|hand body|henbodi|vaseline|sunscreen|sunscren|sunblock|pelembab|toner\\b(?! printer)|serum|moisturizer|moisturiser|micellar|face wash|cleanser|sheet mask|parfum|parfume|perfume|hair oil|pomade|conditioner|kondisioner|semir rambut|cat rambut|cat kuku|wardah|somethinc|skintific|ms glow|scarlett|garnier|ponds|nivea|biore|lifebuoy|dettol|nuvo|giv\\b|pantene|sunsilk|rejoice|dove|rexona|listerine|eyeliner|eyeshadow|maskara|mascara|foundation|cushion|concealer|blush on|lip tint|liptint|liptin|lip balm|lipbalm|lip cream|lipcream|lip gloss|lipgloss|kutek|pensil alis|bulu mata|make up|mekap|micellar water|body wash|samphoo|gincu|alfa|alfagift|supermaket|super indo|segari|allofresh|warung tetangga|warung sebelah|warung sembako|warung kelontong|tukang sayur|tk sayur|mlijo|miniso|daiso|kebutuhan dapur|kebutuhan harian|kebutuhan bulanan|keperluan dapur|keperluan rumah|bulanan dapur|stok dapur|isi kulkas|blanja|blonjo|balanja|groceries|aci\\b'), ['belanja', 'rumah']],
  [polaKata('film|nonton|nobar|bioskop|xxi|cgv|cinepolis|netflix|spotify|joox|youtube premium|disney|vidio|viu|wetv|iqiyi|prime video|hbo|game|top up game|diamond|voucher game|mobile legends|free fire|pubg|genshin|steam|playstation|rental ps|liburan|wisata|rekreasi|piknik|healing|tiket masuk|kebun binatang|dufan|ancol|museum|pantai|camping|kemah|naik gunung|hiking|hotel|villa|penginapan|staycation|karaoke|konser|tiket konser|renang|gym|fitness|futsal|badminton|bulutangkis|sewa lapangan|biliar|billiard|bowling|golf|gowes|timezone|playground|mandi bola|hobi|mancing|main|jalan jalan|hiburan|raket\\b(?! nyamuk)|shuttlecock|satelkok|kok badminton|bola basket|bola voli|bola voly|bola sepak|bola futsal|bola kaki|bola tenis|bola bekel|bola plastik|sepak bola|sepakbola|pingpong|ping pong|mini soccer|minisoccer|skateboard|skate board|skuter|sepatu roda|papan skate|papan catur|barbel|dumbbell|dumbel|dumbell|treadmill|samsak|jump rope|lompat tali|fun run|lomba lari|lari pagi|marathon|maraton|ngegym|poundfit|muaythai|muay thai|boxing|tinju|panahan|berkuda|berenang|kolam renang|rafting|arung jeram|snorkeling|snorkling|diving|surfing|paralayang|flying fox|outbond|outbound|paintball|gokart|go kart|pancing|joran|umpan|kail|gitar|ukulele|piano|biola|suling|harmonika|angklung|studio musik|studio band|benang rajut|merajut|melukis|cat lukis|cat minyak|kuas lukis|kanvas lukis|manik.manik|diecast|gundam|action figure|photocard|lightstick|fanmeeting|novel|komik|webtoon|wattpad|majalah|movie|imax|drakor|apple music|youtube|yutub|hotstar|crunchyroll|twitch|netplix|netflik|roblox|robux|valorant|mobile legend|top up ml|topup ml|top up ff|topup ff|skin ml|google play|play store|playstore|app store|nintendo|xbox|ps5|ps4|ps3|main ps|sewa ps|psn\\b|gacha|warnet|kartu remi|kartu uno|board game|boardgame|monopoli|billiar|bilyard|bilyar|trampolin|waterboom|waterpark|water park|taman safari|jatim park|taman mini|tmii|ragunan|bonbin|kidzania|trans studio|seaworld|sea world|jungleland|jungle land|curug|air terjun|kebun raya|taman bermain|tempat bermain|taman hiburan|komidi putar|bianglala|odong.odong|odong odong|kora.kora|glamping|sleeping bag|tenda kemah|tenda dome|airbnb|reddoorz|red doorz|oyo|homestay|home stay|guest house|losmen|resort|trip|tour|paket wisata|tiket wisata|jalan.jalan|jalan2|pelesir|plesir|plesiran|dolan\\b|kencan|ngedate|pacaran|malmingan|malam mingguan|clubbing|dugem|stand up comedy|standup|teater|pameran|festival|sirkus|wayang|dangdutan|orkes|muncak|ngecamp|self photo|photobox|photo box|foto studio|studio foto'), ['hiburan']],
  [polaKata('baju|celana|sepatu|sneakers|sandal|sendal|kaos|kaus|kaos kaki|jaket|hoodie|sweater|kardigan|cardigan|blazer|kemeja|rok|gamis|daster|piyama|jilbab|kerudung|hijab|pashmina|bergo|mukena|sarung|peci|kopiah|topi|batik|jas|jeans|legging|pakaian dalam|celana dalam|tas|ikat pinggang|jam tangan|aksesoris|outfit|uniqlo|zara|pakaian|jahit|permak|dress|blouse|blus|tunik|kebaya|abaya|koko|kulot|jogger|parka|rompi|vest\\b|mantel|setelan|one set|oneset|piama|baju tidur|lingerie|daleman|dalaman|sempak|bra|bh|beha|kutang|boxer|singlet|tanktop|tank top|cd cowok|cd cewek|cd pria|cd wanita|khimar|ciput|cadar|syal|scarf|selendang|stocking|stoking|dasi|sabuk|belt|gesper|ransel|backpack|koper\\b|tote bag|totebag|sling bag|slingbag|waist bag|waistbag|handbag|pouch|dompet kulit|dompet baru|dompet pria|dompet cowok|dompet cewek|dompet wanita|gelang|kalung|cincin|anting|giwang|liontin|perhiasan|bros\\b|jepit rambut|jedai|bando\\b|ikat rambut|kunciran|karet rambut|jersey|jersi|boots|pantofel|wedges|high heels|heels|flatshoes|flat shoes|loafer|crocs|slop\\b|selop|swallow|nike|adidas|converse|ventela|aerostreet|erigo|h&m|levis|rabbani|elzatta|thrift|preloved|awul.awul|distro|kain\\b(?! kafan| kasa| kafannya)|benang|kancing|resleting|ritsleting|sleting|risleting|vermak|sablon|bordir|oblong|sweter|switer|jumper|crewneck|jaz|jins|jean|kathok|katok|klambi|sajadah|kimono|arloji|casio|g.shock|tali sepatu|semir sepatu|sol sepatu|jilbap|krudung|kudung|spatu|clana'), ['pakaian']],
  // Belanja online tanpa nama barang ("checkout shopee 150rb"); di bawah pakaian dll. supaya "sepatu shopee" tetap Pakaian.
  [polaKata('shopee|tokopedia|tokped|lazada|blibli|tiktok shop|olshop|online shop|belanja online|checkout|bukalapak|shopi|sopi|shope\\b|toped\\b|tiktokshop|tik tok shop|zalora|ongkir|ongkos kirim|kirim paket|jne|jnt|j&t|sicepat|anteraja|ninja express|cod'), ['belanja', 'rumah']],
  // Perawatan diri: kategori buatan sendiri ("Perawatan Diri", "Kecantikan"); kalau tidak ada, pengguna memilih sendiri.
  [polaKata('potong rambut|cukur|pangkas rambut|barbershop|barber|salon|creambath|smoothing|catok|facial|spa|nail art|lulur|waxing|perawatan wajah|perawatan|gunting rambut|manicure|manikur|menikur|pedicure|pedikur|meni pedi|menipedi|nail|sulam alis|sulam bibir|eyelash|hair extension|rebonding|keratin|bleaching|hair spa|totok wajah|cabut bulu|laser|botox|filler|ngecat rambut|warnain rambut|keramas|blow rambut'), ['perawatan', 'kecantikan', 'salon', 'pribadi', 'diri']],
  [polaKata('sedekah|zakat|fitrah|infaq|infak|wakaf|kurban|qurban|santunan|yatim|kotak amal|masjid|mushola|gereja|kitabisa|galang dana|kondangan|nikahan|hajatan|resepsi|buwuh|nyumbang|amplop|sumbangan|donasi|amal|kado|hadiah|bingkisan|parsel|hampers|oleh oleh|angpao|angpau|salam tempel|uang lebaran|takziah|melayat|jenguk|besuk|tahlilan|selamatan|syukuran|aqiqah|akikah|kolekte|perpuluhan|persembahan|arisan|patungan|sosial|shodaqoh|sodaqoh|sodakoh|shadaqah|sadaqah|sedakah|sodaqo|jariyah|fidyah|kafarat|panti asuhan|panti jompo|dhuafa|duafa|fakir|pengemis|pengamen|bencana|korban banjir|palestina|baznas|lazismu|lazisnu|musholla|musala|mesjid|vihara|klenteng|kelenteng|misa|canang|sesajen|dupa|umroh|umrah|biaya haji|daftar haji|ongkos haji|naik haji|manasik|ultah|ulang tahun|birthday|kenduri|kenduren|yasinan|pengajian|maulid|maulud|natalan|imlek|parcel|hantaran|seserahan|mahar|mas kawin|lamaran\\b(?! kerja| pekerjaan)|tunangan|souvenir|suvenir|belasungkawa|duka|layat|nyelawat|ngelayat|karangan bunga|papan bunga|bunga papan|buket|bucket bunga|pemakaman|kain kafan|ziarah|nyekar|nyadran|ruwahan|megengan|rewang|jagong|ondangan|undangan|mantenan|manten\\b|nikah|walimah|khitanan|tasyakuran|reuni|halal bihalal|halbil|ampao|angpaw|nengok|njenguk|tilik|uang duka|berbagi|bagi.bagi|berkat\\b|buah tangan|oleh.oleh|kas rt|kas rw|kas arisan|17 agustusan|agustusan|karang taruna|kas masjid|kotak infak|kotak infaq'), ['sosial']],
  [polaKata('istri|bini|ortu|orang tua|orangtua|mertua|bapak ibu|ayah ibu|mama papa|papa mama|ayah bunda|nyokap|bokap|ibu|bapak|mama|mamah|papa|emak|mak|abah|umi|ayah|bunda|nenek|kakek|eyang|suami|mbah|simbah|simbok|mbok|mamak|amak|ambu|abi|ummi|oma|opa|opung|oppung|mami|papi|kirim adik|kirim adek|kiriman adik|kiriman adek|kirim kakak|kirim suami|kirim saudara|kirim sodara|kirim keponakan|kirim ponakan|kirim simbah|transfer adik|transfer adek|transfer kakak|transfer ayah|transfer emak|transfer nenek|kasih adik|kasih adek|ngasih adik|ngasih adek|biaya adik|kiriman kampung'), ['nafkah', 'orang tua', 'ortu']],
  [polaKata('gaji|gajian|upah|honor|honorarium|lembur|uang lembur|payroll|salary|uang harian|gajih|pensiun|rapel|remunerasi|tukin|take home pay|thp|stipend|uang transport|uang makan|uang dinas|perjalanan dinas|sppd|perdin|bayaran|borongan|mburuh|buruh|uang mingguan|uang magang|pesangon'), ['gaji']],
  [polaKata('bonus|thr|insentif|komisi|tunjangan|jasa produksi|tantiem|cashback|hadiah|kado|angpao|angpau|salam tempel|doorprize|undian|menang|reward|giveaway|give away|cash back|kesbek|ampao|^amplop|persenan|gratifikasi|uang kaget|dikasih|dikasi\\b|pemberian|juara|lotre|gift|poin|referral|referal'), ['bonus']],
  [polaKata('jualan|jual|penjualan|dagangan|dagang|omzet|omset|laku|orderan|pesanan|pembeli|pelanggan|customer|klien|client|usaha|untung|laba|freelance|proyek|project|fee|endorse|affiliate|narik|ngojek|ongkos jasa|hasil panen|panen|hasil kebun|hasil tani|hasil ternak|hasil warung|hasil toko|hasil dagang|hasil jual|pendapatan toko|pendapatan warung|jastip|reseller|dropship|dropsip|setoran|invoice|adsense|monetisasi|sponsor|paid promote|ngonten|les privat|ngajar|ngelesin|terjual|dp pesanan|cuan|cateringan|hasil ngojek|hasil narik|ngegrab|ngegojek|servisan|jahitan|makelar|kejual|bakulan|payu\\b'), ['usaha']],
  [polaKata('dividen|deposito|bunga bank|bunga deposito|reksadana|reksa dana|saham|obligasi|kupon|sukuk|emas|logam mulia|antam|kripto|crypto|bitcoin|nabung|menabung|tabungan|celengan|investasi|imbal hasil|bagi hasil|hasil sewa|hasil kos|bunga tabungan|sbn|sbr|surat utang|ajaib\\b|stockbit|bareksa|bibit\\b|pluang|indodax|ethereum|usdt|btc|trading|forex|capital gain|^sewa kos|^sewa kontrakan|^sewa kamar|^sewa rumah|^sewa ruko|^sewa kios|^uang kontrakan|^uang kos|uang sewa|hasil kontrakan|royalti|shu'), ['investasi', 'tabungan', 'emas']],
  // Cadangan paling bawah: kata yang artinya baru jelas kalau tidak ada kata lain yang cocok ("lemari es" tetap Rumah Tangga,
  // "sepatu basket" tetap Pakaian, "langganan netflix" tetap Hiburan). Tanda ^ = hanya di awal kalimat.
  [polaKata('thr'), ['sosial']],
  [polaKata('^langganan|^berlangganan'), ['tagihan']],
  [polaKata('^es\\b(?! [a-z])|^kuliner|dessert'), ['makan']],
  [polaKata('salmon|kara|emina|stella matic|teri|plastik'), ['belanja', 'rumah']],
  [polaKata('motor bekas|motor baru|motor second|mobil bekas|mobil baru|mobil second'), ['transport']],
  [polaKata('^basket|voli|voly|tenis|tennis|yoga|senam|zumba|pilates|aerobik|jogging|joging|sepedaan|sepeda\\b(?! motor| listrik)|padel|koran|candi|borobudur|prambanan|bromo'), ['hiburan']],
];
/**
 * Kata kunci bahasa Inggris (hanya dipakai saat BAHASA === 'en'), menunjuk ke nama kategori bawaan yang sama.
 * Terpisah dari daftar Indonesia supaya kata seperti "gas" (elpiji) tidak salah terbaca untuk pengguna Indonesia.
 */
const KATA_KATEGORI_EN = [
  [/\b(cat food|dog food|pet food|pet shop|vet|veterinary|grooming|cat litter)\b/, ['hewan', 'peliharaan', 'pet', 'rumah']],
  [/\b(cigarettes?|smokes?|tobacco|vape)\b/, ['rokok', 'belanja']],
  [/\b(diapers?|baby|toys?|kids?|daycare|babysitter|nanny|formula milk)\b/, ['anak']],
  [/\b(medicine|meds|doctor|dentist|pharmacy|drugstore|clinic|hospital|vitamins?|supplements?|medical|check ?up|lab test|therapy|physio|glasses|contact lens)\b/, ['kesehatan']],
  [/\b(school|tuition|books?|textbooks?|course|lessons?|tutor|college|university|campus|stationery|seminar|workshop|training|exam|printing)\b/, ['pendidikan']],
  [/\b(food|eat|ate|meal|lunch|dinner|breakfast|brunch|coffee|latte|tea|drinks?|snacks?|restaurant|cafe|takeaway|takeout|delivery|pizza|burger|bakery|cake|juice|boba|starbucks|mcdonalds|kfc|gofood|grabfood|treat(?:ed)?)\b/, ['makan']],
  [/\b(fuel|gas|petrol|gasoline|parking|taxi|cab|uber|grab|gojek|bus|train|subway|metro|mrt|flight|airfare|plane tickets?|ferry|toll|tolls|fare|ride|car wash|oil change|mechanic|car service|bike service|tyres?|tires?|transport)\b/, ['transport']],
  [/\b(electricity|electric|water bill|internet|wifi|phone bill|mobile data|phone credit|credit top ?up|data plan|bills?|installment|loan|mortgage|rent|insurance|tax|taxes|subscription)\b/, ['tagihan']],
  [/\b(phone|laptop|charger|earphones?|headphones?|power ?bank|phone case|gadget|electronics)\b/, ['gadget', 'elektronik']],
  [/\b(furniture|appliance|repair|plumber|laundry|cleaning|cleaner|maid|housekeeper|lpg|gas refill|light bulb)\b/, ['rumah']],
  [/\b(groceries|grocery|supermarket|minimarket|market|vegetables|fruits?|rice|eggs|milk|bread|meat|chicken|fish|cooking oil|sugar|soap|shampoo|toothpaste|detergent|toiletries|tissues?|shopping|online shopping)\b/, ['belanja', 'rumah']],
  [/\b(movies?|cinema|netflix|spotify|disney|youtube premium|games?|gaming|steam|playstation|concert|museum|zoo|gym|swimming|karaoke|hotel|holiday|vacation|trip|staycation|hobby)\b/, ['hiburan']],
  [/\b(clothes|clothing|shirt|t-shirt|tee|pants|jeans|shoes|sneakers|sandals|jacket|hoodie|dress|skirt|socks|underwear|bag|watch|uniqlo|zara)\b/, ['pakaian']],
  [/\b(haircut|barber|salon|spa|facial|manicure|skincare|makeup|cosmetics)\b/, ['perawatan', 'kecantikan', 'salon']],
  [/\b(charity|donation|donate|zakat|tithe|offering|church|mosque|gift|present|wedding|birthday|condolence)\b/, ['sosial']],
  [/\b(allowance|parents?|mom|mum|dad|mother|father|wife|family support)\b/, ['nafkah', 'orang tua', 'parents', 'family support']],
  [/\b(salary|wages?|paycheck|payroll|overtime)\b/, ['gaji']],
  [/\b(bonus|cashback|prize|reward)\b/, ['bonus']],
  [/\b(sales?|sold|client|customer|invoice|freelance|commission|business|profit)\b/, ['usaha']],
  [/\b(dividends?|interest|stocks?|shares|crypto|bitcoin|gold|savings|investment)\b/, ['investasi', 'tabungan']],
];
/** Nominal gaul (dipakai kalau tidak ada angka di kalimat). */
const NOMINAL_SLANG = {
  gopek: 500, seceng: 1000, ceceng: 1000, noceng: 2000, goceng: 5000, ceban: 10000, noban: 20000, jiban: 20000, goban: 50000, gocap: 50000,
  cepek: 100000, cepe: 100000, nopek: 200000, cetiau: 1000000, sejeti: 1000000, sejuta: 1000000,
  // Bahasa Jawa / Sunda yang sering dipakai untuk harga ("bakso selawe" = 25 ribu).
  sewu: 1000, sarebu: 1000, selawe: 25000, seket: 50000, satus: 100000,
};
/**
 * Sebutan umum → kata di nama dompet, dipakai kalau nama dompetnya sendiri tidak disebut
 * ("bakso 25rb pakai gopay" → dompet "E-Wallet" kalau tidak ada dompet bernama GoPay).
 */
const SEBUTAN_DOMPET = [
  [polaKata('tunai|cash|kontan|uang tunai|uang cash|uang kes|receh|recehan|uang kecil|duit tunai'), ['tunai', 'cash', 'kas']],
  [polaKata('gopay|ovo|shopeepay|spay|linkaja|astrapay|isaku|i.saku|doku|sakuku|flip|e-wallet|ewallet|e wallet|dompet digital|dompet elektronik|saldo digital|qris|(?:pakai|pake|via|lewat) dana'), ['e-wallet', 'ewallet', 'e wallet', 'gopay', 'ovo', 'dana', 'shopeepay', 'digital']],
  [polaKata('kartu kredit|cc|credit card|kk|paylater'), ['kredit', 'credit', 'paylater']],
  [polaKata('bca|bri|bni|mandiri|btn|bsi|cimb|niaga|permata|danamon|ocbc|maybank|uob|panin|mega|btpn|jenius|jago|seabank|blu|allo|superbank|krom|neo|bank raya|line bank|bjb|bank jatim|bank dki|bpd|livin|brimo|wondr|mybca|klikbca|octo|debit|kartu debit|atm|rekening|norek|bank|transfer bank|tf|m-banking|mbanking|m banking|mobile banking'), ['bank', 'rekening', 'bca', 'bri', 'bni', 'mandiri', 'jago', 'debit']],
];

/**
 * "bakso 25rb gopay" → { tipe, jumlah, kategori, dompet, catatan }. Hanya aturan sederhana,
 * jadi cepat dan tetap jalan tanpa sinyal. Field yang tidak dikenali dikosongkan.
 */
/**
 * Kata bilangan → angka, untuk hasil suara / ketikan: "dua puluh lima ribu" → "25000", "satu setengah juta" → "1500000",
 * "seratus dua puluh ribu" → "120000". Kata lain dibiarkan apa adanya.
 */
const KATA_ANGKA = { nol: 0, satu: 1, se: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11,
  // Bahasa Jawa & Sunda (hanya kata yang tidak bentrok dengan kata Indonesia): "telu ewu" = 3.000, "genep rebu" = 6.000.
  siji: 1, telu: 3, papat: 4, limo: 5, enem: 6, pitu: 7, wolu: 8, songo: 9, hiji: 1, tilu: 3, opat: 4, genep: 6, dalapan: 8, salapan: 9, sapuluh: 10 };
/** Bilangan bahasa Inggris (hanya saat BAHASA === 'en'): "twenty five thousand" → "25000". */
const KATA_ANGKA_EN = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
function angkaDariKata(teks) {
  // "satu koma lima juta" / "2 koma 5 jt" → "1,5 juta" / "2,5 jt" (dibaca sebagai pecahan oleh bacaKetikCepat).
  const digit = w => (/^\d+$/.test(w) ? w : String(KATA_ANGKA[w.toLowerCase()]));
  const ANGKA_KATA = '(\\d+|nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh)';
  teks = String(teks).replace(new RegExp('\\b' + ANGKA_KATA + '\\s+koma\\s+' + ANGKA_KATA + '\\b', 'gi'), (_, a, b) => digit(a) + ',' + digit(b));
  const kata = teks.split(/\s+/);
  const hasil = [];
  const en = BAHASA === 'en';
  let total = 0, kelompok = 0, satuan = 0, aktif = false;
  const selesai = () => { if (aktif) hasil.push(String(Math.round(total + kelompok + satuan))); total = kelompok = satuan = 0; aktif = false; };
  for (const asli of kata) {
    const w = asli.toLowerCase();
    let m;
    if (en && Object.prototype.hasOwnProperty.call(KATA_ANGKA_EN, w)) { satuan += KATA_ANGKA_EN[w]; aktif = true; }
    else if (en && w === 'hundred' && aktif) { kelompok += (satuan || 1) * 100; satuan = 0; }
    else if (en && (m = w.match(/^(thousand|million|billion)$/)) && aktif) {
      total += ((kelompok + satuan) || 1) * { thousand: 1e3, million: 1e6, billion: 1e9 }[m[1]]; kelompok = satuan = 0;
    }
    else if (w in KATA_ANGKA && w !== 'se') { satuan += KATA_ANGKA[w]; aktif = true; }
    else if (w === 'belas' && aktif) { satuan += 10; }
    else if (w === 'puluh' && aktif) { kelompok += (satuan || 1) * 10; satuan = 0; }
    else if ((m = w.match(/^(se)?ratus$/)) && (aktif || m[1])) { kelompok += (m[1] ? 1 : (satuan || 1)) * 100; satuan = 0; aktif = true; }
    else if ((m = w.match(/^(se|sa)?(ribu|rebu|ewu|juta|jeti|yuta|miliar)$/)) && (aktif || m[1])) {
      const kali = { ribu: 1e3, rebu: 1e3, ewu: 1e3, juta: 1e6, jeti: 1e6, yuta: 1e6, miliar: 1e9 }[m[2]];
      total += ((m[1] ? 1 : (kelompok + satuan)) || 1) * kali; kelompok = satuan = 0; aktif = true;
    }
    else if (w === 'setengah' && aktif === false) { satuan = 0.5; aktif = true; }
    else if (w === 'setengah' && aktif) { satuan += 0.5; }
    else { selesai(); hasil.push(asli); }
  }
  selesai();
  return hasil.join(' ');
}

/**
 * Tanggal dari ucapan/ketikan → { tanggal 'yyyy-mm-dd', sisa (kalimat tanpa kata tanggal) }. Contoh:
 * "kemarin", "kemarin lusa", "3 hari lalu", "minggu lalu" (7 hari lalu; "hari Minggu lalu" = hari Minggu),
 * "2 minggu lalu", "sebulan yang lalu", "Sabtu minggu lalu" (minggu = Senin–Minggu sebelumnya),
 * "Sabtu lalu" / "Sabtu kemarin" (Sabtu terakhir sebelum hari ini), "tanggal 1", "tanggal 1 bulan kemarin",
 * "tanggal 17 Agustus". tanggal kosong kalau tidak ada kata tanggal.
 */
const NAMA_HARI_LISAN = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];
const NAMA_BULAN_LISAN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
function bacaTanggalLisan(teks) {
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const kini = keTanggal(hariIni());
  const geser = n => { const d = new Date(kini); d.setDate(d.getDate() + n); return iso(d); };
  const idxHari = (kini.getDay() + 6) % 7; // Senin = 0
  const HARI = "(senin|selasa|rabu|kamis|jum'?at|sabtu|minggu)";
  let sisa = ' ' + String(teks).replace(/jum'at/gi, 'jumat') + ' ';
  let tanggal = '';
  const coba = (re, f) => {
    if (tanggal) return;
    const m = sisa.match(re);
    if (!m) return;
    const t = f(m);
    if (!t) return;
    tanggal = t;
    sisa = sisa.replace(m[0], ' ');
  };
  // "Sabtu minggu lalu" / "Sabtu pekan kemarin": hari itu di minggu (Senin–Minggu) sebelumnya.
  coba(new RegExp('\\b(hari\\s+)?' + HARI + '\\s+(minggu|pekan)\\s+(lalu|kemarin|kemaren)\\b', 'i'),
    m => geser(-idxHari - 7 + NAMA_HARI_LISAN.indexOf(m[2].toLowerCase().replace("'", ''))));
  // "tanggal 1 bulan kemarin" / "tgl 15 bulan lalu"
  coba(/\b(tanggal|tgl)\s+(\d{1,2})\s+bulan\s+(lalu|kemarin|kemaren)\b/i, m => {
    const d = new Date(kini.getFullYear(), kini.getMonth() - 1, Number(m[2]));
    return d.getMonth() === (kini.getMonth() + 11) % 12 ? iso(d) : '';
  });
  // "tanggal 17 Agustus" (tahun ini; kalau masih di depan, tahun lalu)
  coba(new RegExp('\\b(tanggal\\s+|tgl\\s+)?(\\d{1,2})\\s+(' + NAMA_BULAN_LISAN.join('|') + ')\\b', 'i'), m => {
    const b = NAMA_BULAN_LISAN.indexOf(m[3].toLowerCase());
    let d = new Date(kini.getFullYear(), b, Number(m[2]));
    if (d.getMonth() !== b) return '';
    if (d > kini) d = new Date(kini.getFullYear() - 1, b, Number(m[2]));
    return iso(d);
  });
  // "tanggal 3" (bulan ini; kalau tanggalnya belum lewat, bulan lalu)
  coba(/\b(tanggal|tgl)\s+(\d{1,2})\b/i, m => {
    const n = Number(m[2]);
    let d = new Date(kini.getFullYear(), kini.getMonth(), n);
    if (d.getDate() !== n) return '';
    if (d > kini) d = new Date(kini.getFullYear(), kini.getMonth() - 1, n);
    return d.getDate() === n ? iso(d) : '';
  });
  coba(/\b(kemarin|kemaren)\s+(lusa|dulu)\b|\blusa\s+(kemarin|kemaren)\b/i, () => geser(-2));
  coba(/\b(\d{1,2})\s+hari\s+(yang\s+)?(lalu|kemarin|sebelumnya)\b/i, m => (Number(m[1]) <= 60 ? geser(-Number(m[1])) : ''));
  // "hari Minggu lalu" (dengan kata "hari") = hari Minggu terakhir sebelum hari ini.
  coba(/\bhari\s+minggu\s+(lalu|kemarin|kemaren)\b/i, () => geser(-(idxHari + 1)));
  // "minggu lalu" / "2 minggu lalu" / "seminggu yang lalu" / "sepekan lalu": mundur 7 hari per minggu.
  // Harus sesudah "Selasa minggu lalu" dan sebelum "Sabtu lalu" (yang juga mengenali "Minggu" sebagai nama hari).
  coba(/\b(?:(\d{1,2})\s+(?:minggu|pekan)|seminggu|sepekan|minggu|pekan)\s+(?:yang\s+)?(?:lalu|kemarin|kemaren|sebelumnya)\b/i, m => {
    const n = m[1] ? Number(m[1]) : 1;
    return n >= 1 && n <= 8 ? geser(-7 * n) : '';
  });
  // "1 bulan lalu" / "sebulan yang lalu": tanggal yang sama N bulan lalu (31 Maret − 1 bulan = akhir Februari).
  coba(/\b(?:(\d{1,2})\s+bulan|sebulan)\s+(?:yang\s+)?(?:lalu|kemarin|kemaren|sebelumnya)\b/i, m => {
    const n = m[1] ? Number(m[1]) : 1;
    if (n < 1 || n > 12) return '';
    const akhir = new Date(kini.getFullYear(), kini.getMonth() - n + 1, 0).getDate();
    return iso(new Date(kini.getFullYear(), kini.getMonth() - n, Math.min(kini.getDate(), akhir)));
  });
  // "Sabtu lalu" / "Sabtu kemarin": Sabtu terakhir sebelum hari ini.
  coba(new RegExp('\\b(hari\\s+)?' + HARI + '\\s+(lalu|kemarin|kemaren)\\b', 'i'), m => {
    const target = NAMA_HARI_LISAN.indexOf(m[2].toLowerCase().replace("'", ''));
    return geser(-(((idxHari - target + 7) % 7) || 7));
  });
  coba(/\b(kemarin|kemaren|kmrn|kmarin|kmren|kemrin)(\s+(pagi|siang|sore|malam|malem|subuh))?\b|\bsemalam\b|\bsemalem\b/i, () => geser(-1));
  coba(/\b(hari ini|pagi ini|siang ini|sore ini|malam ini|tadi pagi|tadi siang|tadi sore|tadi malam|tadi malem|tadi subuh|td pagi|td siang|td sore|td malam|barusan|baru saja|barusan aja)\b/i, () => hariIni());
  if (BAHASA === 'en') bacaTanggalInggris(coba, { kini, iso, geser, idxHari });
  return { tanggal, sisa: sisa.replace(/\s+/g, ' ').trim() };
}

/**
 * Tambahan untuk bahasa Inggris (hanya saat BAHASA === 'en'; pola Indonesia di atas tetap berlaku):
 * "today", "yesterday", "tomorrow", "day before yesterday", "3 days ago", "2 weeks ago", "a month ago", "last Saturday", "Saturday last week",
 * "17 August" / "Aug 17" / "17th of Aug", "on the 3rd".
 */
const NAMA_HARI_EN = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const NAMA_BULAN_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function bacaTanggalInggris(coba, { kini, iso, geser, idxHari }) {
  const HARI = '(' + NAMA_HARI_EN.join('|') + ')';
  const BULAN = '(' + NAMA_BULAN_EN.join('|') + '|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)';
  const keBulan = s => NAMA_BULAN_EN.findIndex(b => b.startsWith(s.toLowerCase().slice(0, 3)));
  const tanggalBulan = (b, n) => {
    let d = new Date(kini.getFullYear(), b, n);
    if (d.getMonth() !== b) return '';
    if (d > kini) d = new Date(kini.getFullYear() - 1, b, n);
    return iso(d);
  };
  coba(new RegExp('\\b(on\\s+)?' + HARI + '\\s+last\\s+week\\b', 'i'), m => geser(-idxHari - 7 + NAMA_HARI_EN.indexOf(m[2].toLowerCase())));
  coba(new RegExp('\\b(on\\s+)?(the\\s+)?(\\d{1,2})(st|nd|rd|th)?\\s+(of\\s+)?' + BULAN + '\\b', 'i'), m => tanggalBulan(keBulan(m[6]), Number(m[3])));
  coba(new RegExp('\\b(on\\s+)?' + BULAN + '\\s+(\\d{1,2})(st|nd|rd|th)?\\b', 'i'), m => tanggalBulan(keBulan(m[2]), Number(m[3])));
  // "on the 3rd" / "the 3rd" / "on the 3" (bulan ini; kalau belum lewat, bulan lalu)
  coba(/\b(?:on\s+)?the\s+(\d{1,2})(?:st|nd|rd|th)\b|\bon\s+the\s+(\d{1,2})\b/i, m => {
    const n = Number(m[1] || m[2]);
    let d = new Date(kini.getFullYear(), kini.getMonth(), n);
    if (d.getDate() !== n) return '';
    if (d > kini) d = new Date(kini.getFullYear(), kini.getMonth() - 1, n);
    return d.getDate() === n ? iso(d) : '';
  });
  coba(/\b(the\s+)?day\s+before\s+yesterday\b/i, () => geser(-2));
  coba(/\b(\d{1,2})\s+days?\s+ago\b/i, m => (Number(m[1]) <= 60 ? geser(-Number(m[1])) : ''));
  coba(/\blast\s+week\b/i, () => geser(-7));
  coba(/\b(\d{1,2}|a|one)\s+weeks?\s+ago\b/i, m => {
    const n = /^\d/.test(m[1]) ? Number(m[1]) : 1;
    return n >= 1 && n <= 8 ? geser(-7 * n) : '';
  });
  coba(/\b(\d{1,2}|a|one)\s+months?\s+ago\b/i, m => {
    const n = /^\d/.test(m[1]) ? Number(m[1]) : 1;
    if (n < 1 || n > 12) return '';
    const akhir = new Date(kini.getFullYear(), kini.getMonth() - n + 1, 0).getDate();
    return iso(new Date(kini.getFullYear(), kini.getMonth() - n, Math.min(kini.getDate(), akhir)));
  });
  coba(new RegExp('\\b(on\\s+)?last\\s+' + HARI + '\\b', 'i'), m => {
    const target = NAMA_HARI_EN.indexOf(m[2].toLowerCase());
    return geser(-(((idxHari - target + 7) % 7) || 7));
  });
  coba(/\byesterday\b/i, () => geser(-1));
  coba(/\btomorrow\b/i, () => geser(1));
  coba(/\b(today|this morning|this afternoon|this evening|tonight|just now)\b/i, () => hariIni());
}

/** Nominal pertama di teks → { jumlah, sisa } (jumlah 0 kalau tidak ada). */
function ambilNominal(sisa) {
  const en = BAHASA === 'en';
  let jumlah = 0, kata = '';
  // Angka pertama yang bersatuan (rb/jt) atau ≥ 100; "nasi 2 bungkus 30rb" → 30.000, bukan 2.
  // Bahasa Inggris menambah: 10m / 10 million (juta), 25 thousand (ribu). "M" tidak dipakai di bahasa Indonesia (= miliar).
  // Pengenal suara sering menulis nominal sebagai "Rp25.000" / "25.000 rupiah": awalan & akhiran mata uang ikut diambil.
  // Akhiran k = ribuan ("bensin 45K" → 45.000), boleh diikuti tanda baca ("bensin 45k, parkir 2k").
  // Bahasa lisan: "25 rebu", "lima ribu perak", "1 koma 5 juta" (lihat angkaDariKata).
  const re = en ? /(?:\b(?:rp|idr)\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|ribu|rebu|k|jt|juta|thousand|m|mn|mil|million)?(?:\s*(?:rupiah|rp|idr|perak))?(?=[\s,;!?]|\.(?!\d)|$)/g
    : /(?:\b(?:rp|idr)\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|rbu|ribu|rebu|ewu|ribuan|rebuan|rban|k|jt|jeti|juta|jutaan)?(?:\s*(?:rupiah|rp|idr|perak))?(?=[\s,;!?]|\.(?!\d)|$)/g;
  let m = null;
  for (let x; (x = re.exec(sisa));) {
    let n = Number(x[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
    if (/^(rb|rbu|ribu|rebu|ewu|ribuan|rebuan|rban|k|thousand)$/.test(x[2] || '')) n *= 1000;
    if (/^(jt|jeti|juta|jutaan|m|mn|mil|million)$/.test(x[2] || '')) n *= 1e6;
    if (x[2] || n >= 100) { m = x; jumlah = n; break; }
  }
  if (m) {
    kata = m[0].trim();
    sisa = sisa.replace(m[0], ' ');
  } else {
    const slang = Object.keys(NOMINAL_SLANG).find(s => sisa.includes(' ' + s + ' '));
    if (slang) { kata = slang; jumlah = NOMINAL_SLANG[slang]; sisa = sisa.replace(' ' + slang + ' ', ' '); }
  }
  return { jumlah: Math.round(jumlah), sisa, kata };
}

// Kata kerja memindahkan uang antar dompet sendiri.
const KATA_TRANSFER = /\b(transfer|transferin|tranfer|trf|tf|pindah|pindahin|pindahkan|mindahin|top ?up|isi (?:saldo|ulang)|tarik|setor|nabung|menabung|move|withdraw|deposit)\b/;
/** Sebutan tanpa merek; hanya dipakai kalau tidak langsung diikuti nama dompetnya ("ke rekening mandiri"). */
const SEBUTAN_UMUM = /^(rekening|norek|bank|atm|debit|kartu debit|e-wallet|ewallet|e wallet|dompet digital|dompet elektronik|saldo digital|m-banking|mbanking|m banking|mobile banking)$/;

/** Dompet & tabungan yang disebut di kalimat transfer, urut posisi: [{ nama, awal, akhir }]. */
function dompetDisebut(s) {
  const daftar = dompetTransfer().filter(w => w.jenis !== JENIS.UTANG);
  const hasil = [];
  const tutup = (awal, panjang, nama) => {
    hasil.push({ nama, awal, akhir: awal + panjang });
    s = s.slice(0, awal) + '\u0001'.repeat(panjang) + s.slice(awal + panjang);
  };
  const batas = c => !c || !/[\p{L}\p{N}]/u.test(c);
  const cari = (sebut, nama) => {
    for (let i = s.indexOf(sebut); i >= 0; i = s.indexOf(sebut, i + 1)) {
      if (batas(s[i - 1]) && batas(s[i + sebut.length])) return tutup(i, sebut.length, nama);
    }
  };
  // Nama lengkap, yang terpanjang dulu ("BCA Syariah" sebelum "BCA").
  daftar.flatMap(w => [[w.nama.toLowerCase(), w.nama], [namaT(w.nama).toLowerCase(), w.nama]])
    .sort((a, b) => b[0].length - a[0].length).forEach(([sebut, nama]) => cari(sebut, nama));
  // Merek / sebutan umum → dompet yang namanya memuat kata itu, lalu dompet berjenis sama ("gopay" → E-Wallet).
  // Bank yang tidak punya dompet sendiri tidak ditebak ke bank lain.
  for (const [pola, petunjuk] of SEBUTAN_DOMPET.concat([[/\bdana\b/, ['e-wallet', 'ewallet', 'e wallet', 'digital']]])) {
    for (const x of Array.from(s.matchAll(new RegExp(pola.source, 'g')))) {
      if (s.slice(x.index, x.index + x[0].length) !== x[0]) continue;
      const ucap = x[0].replace(/^(pakai|pake|via|lewat)\s+/, '');
      const umum = SEBUTAN_UMUM.test(ucap);
      if (umum && /^\s*\u0001/.test(s.slice(x.index + x[0].length))) continue;
      const memuat = p => daftar.find(w => w.nama.toLowerCase().includes(p));
      const w = memuat(ucap) || petunjuk.filter(p => umum || !/^(gopay|ovo|dana|shopeepay|bca|bri|bni|mandiri|jago)$/.test(p)).map(memuat).find(Boolean);
      if (w) tutup(x.index + x[0].length - ucap.length, ucap.length, w.nama);
    }
  }
  // Sebagian nama: "ke umroh" → "Tabungan Umroh".
  daftar.filter(w => !hasil.some(h => h.nama === w.nama)).forEach(w => {
    w.nama.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(k => k.length > 3 && !/^(tabungan|rekening|bank|dana|dompet|uang|saldo|wallet)$/.test(k))
      .some(k => { const n = hasil.length; cari(k, w.nama); return hasil.length > n; });
  });
  return { daftar: hasil.sort((a, b) => a.awal - b.awal), sisa: s };
}

/**
 * "transfer 500 ribu dari BCA ke GoPay biaya admin 2500" → isian transfer; null kalau bukan transfer antar dompet sendiri.
 * Di form Transfer kalimatnya boleh pendek ("500rb ke gopay"); di form lain harus ada kata kerja transfer dan dua dompet,
 * supaya "transfer ke Budi 100rb" tetap pengeluaran.
 */
function bacaTransfer(teks, tanggal) {
  let s = ' ' + teks.toLowerCase().replace(/[,;!?](?!\d)|\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const diForm = !!(F && F.tipe === TIPE.TRANSFER && $('#form-trx'));
  const kerja = KATA_TRANSFER.test(s);
  if (!kerja && (!diForm || /\b(beli|bayar|belanja|jajan|makan|gaji|gajian)\b/.test(s.replace(/\bbayar (biaya|admin)/g, ' ')))) return null;
  // Biaya admin diambil dulu supaya tidak tertukar dengan jumlah transfernya.
  let biayaAdmin = 0;
  const SEBUT = '(?:(?:biaya|ongkos|potongan|fee)\\s+(?:admin(?:istrasi)?|adm|transfer|tf)|admin(?:istrasi)?\\s+fee|transfer\\s+fee|admin(?:istrasi)?|adm|biaya|ongkos|potongan|fee)(?:nya)?';
  s = s.replace(new RegExp('\\b(?:tanpa|gratis|bebas|no|free)\\s+' + SEBUT + '\\b|\\b' + SEBUT + '\\s+(?:gratis|nol|0|free)(?=\\s)'), ' ');
  const x = s.match(new RegExp('\\b(?:(?:dan|sama|plus|dengan|kena|ada|with|and)\\s+)*' + SEBUT + '\\b'));
  if (x) {
    const depan = s.slice(0, x.index), ekor = s.slice(x.index + x[0].length);
    const n = ambilNominal(ekor);
    // Angka biaya harus langsung sesudah sebutannya; "admin 2500", "admin sebesar rp2.500".
    const langsung = n.jumlah && /^\s*(?:(?:sebesar|sekitar|cuma|kena|rp\.?|transfer|bank|of|is)\s*)*(?:\d|[a-z]+\s)/.test(ekor)
      && ambilNominal(' ' + ekor.trim().replace(/^(?:(?:sebesar|sekitar|cuma|kena|transfer|bank|of|is)\s+)+/, '').split(' ').slice(0, 3).join(' ') + ' ').jumlah === n.jumlah;
    if (langsung) {
      biayaAdmin = n.jumlah;
      s = depan + ' ' + n.sisa.replace(/^\s*(?:(?:sebesar|sekitar|cuma|kena|transfer|bank|of|is)\s+)+/, ' ');
    } else {
      // "…, 2500 adminnya": nominal terakhir sebelum sebutan, asalkan ada nominal lain untuk transfernya.
      const satu = ambilNominal(depan), dua = ambilNominal(satu.sisa);
      if (satu.jumlah && dua.jumlah) { biayaAdmin = dua.jumlah; s = depan.replace(depan.slice(depan.lastIndexOf(' ' + dua.kata)), ' ') + ekor; }
      else s = depan + ' ' + ekor;
    }
  }
  const nominal = ambilNominal(s);
  s = nominal.sisa.replace(/\b(transfer bank|transferin|transfer|tranfer|trf|tf)\b/g, ' ').replace(/\s+/g, ' ');
  const sebut = dompetDisebut(s);
  let asal = '', tujuan = '';
  const bebas = [];
  const ANTARA = '\\s+(?:(?:rekening|bank|saldo|dompet|tabungan|akun|uang|the|my)\\s+)*$';
  sebut.daftar.forEach(d => {
    const depan = s.slice(0, d.awal);
    if (!tujuan && new RegExp('\\b(?:ke|kepada|menuju|masuk|jadi|to|into)' + ANTARA).test(depan)) tujuan = d.nama;
    else if (!asal && new RegExp('\\b(?:dari|dr|pakai|pake|via|lewat|from|using)' + ANTARA).test(depan)) asal = d.nama;
    else bebas.push(d.nama);
  });
  // Tanpa "dari"/"ke": "top up gopay", "tarik tunai" = tujuan; selain itu yang disebut dulu = asal.
  const keDulu = /\b(top ?up|isi (?:saldo|ulang)|tarik|nabung|menabung|withdraw)\b/.test(s);
  bebas.forEach(n => {
    if (n === asal || n === tujuan) return;
    if (keDulu ? !tujuan : asal && !tujuan) tujuan = n;
    else if (!asal) asal = n;
  });
  if (asal === tujuan) asal = '';
  if (!diForm && !(asal && tujuan)) return null;
  const catatan = sebut.sisa.replace(/\u0001+/g, ' ')
    .replace(/\b(top ?up|isi (?:saldo|ulang)|pindah|pindahin|pindahkan|mindahin|tarik|setor|nabung|menabung|move|withdraw|deposit|rekening|norek|bank|saldo|dompet|tabungan|uang|duit|from|to|into|my|the|using)\b/g, ' ')
    .replace(KATA_PENGISI, ' ').replace(/(^|\s)(rp\.?|rupiah|idr|perak|dan|sama|plus|dr|jadi)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  return { tipe: TIPE.TRANSFER, jumlah: nominal.jumlah, kategori: '', dompet: asal, dompetTujuan: tujuan, biayaAdmin,
    catatan: catatan ? catatan.charAt(0).toUpperCase() + catatan.slice(1) : '', tanggal };
}

/** Kata pengisi lisan yang tidak perlu masuk catatan. */
const KATA_PENGISI = /\b(pakai|pake|pk|via|dari|ke|lewat|bayar|bayarin|membayar|ngebayar|beli|beliin|membeli|buat|untuk|utk|habis|abis|ngabisin|sebesar|seharga|harganya|totalnya|total|kena|catat|catet|catatin|tolong|dong|ya|yah|sih|deh|nih|tuh|kok|lho|loh|kan|nah|banget|aja|saja|doang|cuma|cuman|tadi|td|barusan|udah|udh|sudah|sekitar|sekitaran|kira kira|kurleb|kurang lebih|aku|saya|sy|gue|gua|gw|ane|kita|kami|pengeluaran|pemasukan)\b/g;

/**
 * tipeDipilih: tab yang dipilih sendiri oleh pengguna di form (F.tipeDipilih). Di tab Pemasukan, kalimat tanpa kata
 * pemasukan (mis. "uang kontrakan 2jt") tetap pemasukan; hanya kata "pengeluaran" yang memindahkannya.
 */
function bacaKetikCepat(teks, tipeDipilih) {
  teks = angkaDariKata(teks);
  const waktu = bacaTanggalLisan(teks);
  teks = waktu.sisa;
  const transfer = bacaTransfer(teks, waktu.tanggal);
  if (transfer) return transfer;
  let sisa = ' ' + teks.toLowerCase() + ' ';
  const en = BAHASA === 'en';
  const nominal = ambilNominal(sisa);
  const jumlah = nominal.jumlah;
  sisa = nominal.sisa;
  // Dompet: nama terpanjang dulu, supaya "BCA Syariah" tidak terbaca "BCA".
  // Bahasa Inggris: nama tampilannya juga dikenali ("cash" → Tunai, "bank account" → Rekening Bank).
  const sebutan = [];
  dompetBiasa().forEach(w => {
    sebutan.push({ w, s: w.nama.toLowerCase() });
    if (en && namaT(w.nama) !== w.nama) sebutan.push({ w, s: namaT(w.nama).toLowerCase() });
  });
  const cocok = sebutan.sort((a, b) => b.s.length - a.s.length).find(x => sisa.includes(' ' + x.s + ' '));
  let dompet = cocok ? cocok.w : null;
  if (cocok) sisa = sisa.replace(' ' + cocok.s + ' ', ' ');
  if (!dompet) {
    // Nama dompet tidak disebut: sebutan umum ("gopay", "cash", "bca", "debit") → dompet yang namanya memuat
    // kata itu, lalu dompet jenis yang sama ("E-Wallet", "Tunai", "Rekening Bank").
    const nama = w => w.nama.toLowerCase();
    for (const [pola, petunjuk] of SEBUTAN_DOMPET) {
      const x = sisa.match(pola);
      if (!x) continue;
      const ucap = x[0].replace(/^(pakai|pake|via|lewat)\s+/, '');
      const w = dompetBiasa().find(w => nama(w).includes(ucap))
        || petunjuk.map(p => dompetBiasa().find(w => nama(w).includes(p))).find(Boolean);
      if (w) { dompet = w; sisa = sisa.replace(x[0], ' '); break; }
    }
  }
  // Pemasukan atau pengeluaran, dibaca sebelum kata seperti "bayar"/"beli" dibuang dari catatan.
  const kataMasuk = /\b(gaji|gajian|terima|diterima|nerima|dapat|dapet|bonus|thr|masuk|pemasukan|pendapatan|penghasilan|transferan|ditransfer|dikirimin|dikasih|dikasi|dikasih uang|dibayar|bayaran|dana cair|uang cair|sudah cair|udah cair|gaji cair|thr cair|pencairan|upah|honor|honorarium|komisi|insentif|tunjangan|lembur|jual|jualan|penjualan|terjual|omzet|omset|laku|dividen|cashback|refund|uang kembali|untung|laba|menang|bunga (?:deposito|bank|tabungan))\b/;
  const bukanMasuk = /\b(bayar|bayarin|beli|beliin|belanja|pengeluaran|ngasih|kasih ke|kirim ke|transfer ke|terima kasih|masuk angin|tiket masuk|biaya masuk|masuk tol|masuk rumah sakit|masuk rs|uang masuk sekolah|masuk sekolah)\b|\b(gaji|upah|thr|bonus)\s+(art|pembantu|asisten|sopir|supir|tukang|karyawan|pegawai|satpam|babysitter|pengasuh|ob|kurir)\b/;
  const tetapMasuk = tipeDipilih === TIPE.MASUK && !(en ? /\b(pengeluaran|expenses?)\b/ : /\bpengeluaran\b/).test(sisa);
  const tipe = tetapMasuk || (kataMasuk.test(sisa) && !bukanMasuk.test(sisa))
    || (en && /\b(salary|wages?|paycheck|payroll|income|received|refund|sold|earned|got paid|dividends?|commission|cashback)\b/.test(sisa) && !/\b(paid for|bought|pay for)\b/.test(sisa)) ? TIPE.MASUK : TIPE.KELUAR;
  // Kata pengisi yang tidak perlu masuk catatan ("tadi beli bakso dong 25rb" → "Bakso").
  sisa = sisa.replace(/(^|\s)(rp\.?|rupiah|idr|perak)(?=\s|$)/g, ' ') // sisa mata uang yang tidak menempel ke angka
    .replace(/\b(pakai|pake|pk|dari|via|lewat)\s+(uang|duit|saldo)\b/g, ' ') // "pakai uang (dari) BCA": "uang" bukan catatan
    .replace(KATA_PENGISI, ' ')
    .replace(/\s+/g, ' ').trim();
  if (en) sisa = sisa.replace(/\b(with|using|paid|pay|by)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const catatan = sisa ? sisa.charAt(0).toUpperCase() + sisa.slice(1) : '';
  return { tipe, jumlah: Math.round(jumlah), kategori: tebakKategori(tipe, catatan), dompet: dompet ? dompet.nama : '', catatan, tanggal: waktu.tanggal };
}

/** Nama kategori bawaan buku baru (KATEGORI_AWAL di db.js). */
const KATEGORI_BAWAAN = ['Makan & Minum', 'Belanja Harian', 'Transportasi', 'Tagihan & Utilitas', 'Rumah Tangga', 'Kesehatan', 'Pendidikan',
  'Anak', 'Hiburan', 'Pakaian', 'Sosial & Donasi', 'Nafkah & Orang Tua', 'Gaji', 'Bonus', 'Usaha', 'Investasi'];
/** Kategori dari riwayat catatan yang sama, lalu dari nama kategori buatan sendiri, lalu dari kata kunci, lalu nama kategori bawaan. */
function tebakKategori(tipe, catatan) {
  const c = String(catatan || '').trim().toLowerCase();
  if (!c) return '';
  const daftar = S.data.kategori.filter(k => k.tipe === tipe);
  const ada = n => daftar.some(k => k.nama === n);
  const dulu = kebiasaan().saran.find(s => s.tipe === tipe && s.catatan.toLowerCase() === c && ada(s.kategori));
  if (dulu) return dulu.kategori;
  // "rumah sakit" / "rumah makan" tidak boleh cocok dengan kategori "Rumah Tangga" lewat kata "rumah".
  const kata = c.replace(/\brumah (sakit|makan|bersalin)\b/g, ' ').split(/\s+/).filter(w => w.length > 3);
  // Nama tampilan ikut dicocokkan (bahasa Inggris: "groceries" → Belanja Harian); namaT = nama asli di bahasa Indonesia.
  // Dicocokkan per kata dari awal kata ("makanan" ↔ "Makan", "transport" ↔ "Transportasi"), bukan potongan di
  // tengah kata, supaya "nasi" tidak cocok dengan "Do-nasi".
  const kataNama = k => (k.nama + ' ' + namaT(k.nama)).toLowerCase().split(/[^a-z0-9À-ɏ]+/).filter(x => x.length > 3);
  const namaCocok = daftar.find(k => k.nama !== 'Lainnya'
    && kata.some(w => kataNama(k).some(n => n.startsWith(w) || w.startsWith(n))));
  // Kategori buatan sendiri yang namanya disebut selalu menang. Nama kategori bawaan kalah dari kamus kata kunci,
  // supaya "spp sekolah anak" → Pendidikan (bukan Anak) dan "makan siang anak" → Makan & Minum.
  if (namaCocok && !KATEGORI_BAWAAN.includes(namaCocok.nama)) return namaCocok.nama;
  for (const [pola, petunjuk] of BAHASA === 'en' ? KATA_KATEGORI.concat(KATA_KATEGORI_EN) : KATA_KATEGORI) {
    if (!pola.test(c)) continue;
    const k = daftar.find(k => petunjuk.some(p => k.nama.toLowerCase().includes(p)));
    if (k) return k.nama;
  }
  return namaCocok ? namaCocok.nama : '';
}

/** Tombol "⚡ Sering dicatat" + kolom ketik cepat; hanya untuk transaksi baru biasa. */
function bagianCepat() {
  const transfer = F.tipe === TIPE.TRANSFER;
  const fav = transfer ? [] : kebiasaan().favorit;
  return `
    <div class="ketik-cepat">
      <input class="field" id="f-cepat" enterkeyhint="done" autocomplete="off" placeholder="${transfer ? T('⚡ Mis. 500rb dari BCA ke GoPay admin 2500') : T('⚡ Ketik cepat, mis. bakso 25rb gopay')}">
      <div class="chips saran-tagar" data-untuk="f-cepat" hidden></div>
    </div>
    ${fav.length ? `<div class="chips chips-geser" aria-label="${T('Sering dicatat')}">${fav.map((f, i) =>
      `<button type="button" class="chip" data-aksi="f-favorit" data-i="${i}">${ilus(ikonKategori(f.kategori, f.tipe))} ${esc(f.catatan || namaT(f.kategori))} <small>${rpPendek(f.jumlah)}</small></button>`).join('')}</div>` : ''}`;
}

/** Mengisi form dari hasil ketik cepat / favorit; field yang tidak dikenali tidak menimpa isian yang ada. */
function isiFormCepat(h) {
  bacaFieldTrx();
  const lama = { tipe: F.tipe, jumlah: F.jumlah, kategori: F.kategori, dompet: F.dompet, dompetTujuan: F.dompetTujuan, tanggal: F.tanggal, catatan: F.catatan, biayaAdmin: F.biayaAdmin };
  if (h.tipe && h.tipe !== F.tipe) { F.tipe = h.tipe; F.kategori = ''; }
  if (h.jumlah) F.jumlah = h.jumlah;
  if (h.kategori) F.kategori = h.kategori;
  if (h.dompet && (F.tipe === TIPE.TRANSFER ? dompetTransfer() : dompetBiasa()).some(w => w.nama === h.dompet)) { F.dompet = h.dompet; F.dompetDipilih = true; }
  else if (h.kategori && !F.dompetDipilih && F.tipe !== TIPE.TRANSFER) F.dompet = dompetIngatan(F.tipe, F.kategori) || F.dompet;
  if (h.dompetTujuan && F.tipe === TIPE.TRANSFER && dompetTransfer().some(w => w.nama === h.dompetTujuan)) F.dompetTujuan = h.dompetTujuan;
  if (h.biayaAdmin && F.tipe === TIPE.TRANSFER) { F.biayaAdmin = h.biayaAdmin; F.biayaLain = false; }
  if (h.tanggal) F.tanggal = h.tanggal;
  if (h.catatan) F.catatan = h.catatan;
  renderFormTrx();
  sorotTerisi(lama);
}

/**
 * Animasi untuk field yang baru saja terisi otomatis (suara / ketik cepat / favorit): menyala bergantian dari atas,
 * dan nominal "menghitung naik" ke nilainya. lama = nilai sebelum diisi.
 */
function sorotTerisi(lama) {
  const daftar = [];
  if (F.tipe !== lama.tipe) daftar.push(document.querySelector('#form-trx [data-aksi="f-tipe"].aktif'));
  if (F.jumlah && F.jumlah !== lama.jumlah) { daftar.push(document.querySelector('#form-trx .input-jumlah')); hitungNaik($('#f-jumlah'), F.jumlah); }
  if (F.kategori && F.kategori !== lama.kategori) daftar.push(document.querySelector('#form-trx [data-aksi="f-kategori"].aktif'));
  if (F.dompet && F.dompet !== lama.dompet) daftar.push(document.querySelector('#form-trx [data-aksi="f-dompet"].aktif'));
  if (F.dompetTujuan && F.dompetTujuan !== lama.dompetTujuan) daftar.push(document.querySelector('#form-trx [data-aksi="f-tujuan"].aktif'));
  if (F.biayaAdmin && F.biayaAdmin !== lama.biayaAdmin) daftar.push(document.querySelector('#grup-admin .chip.aktif'));
  if (F.tanggal && F.tanggal !== lama.tanggal) daftar.push(document.querySelector('#form-trx .input-tanggal, #f-tanggal'));
  if (F.catatan && F.catatan !== lama.catatan) daftar.push($('#f-catatan'));
  const ada = daftar.filter(Boolean);
  ada.forEach((el, i) => {
    el.classList.remove('terisi-otomatis');
    void el.offsetWidth; // mulai ulang animasi kalau diisi lagi
    el.style.setProperty('--tunda', (i * 110) + 'ms');
    el.classList.add('terisi-otomatis');
    el.addEventListener('animationend', function selesai(e) {
      if (e.animationName !== 'sorot-terisi') return;
      el.classList.remove('terisi-otomatis');
      el.removeEventListener('animationend', selesai);
    });
  });
  if (ada.length) getar();
}

/** Nominal menghitung naik dari 0 ke n (~0,5 detik), lalu kembali ke nilai sebenarnya. */
function hitungNaik(input, n) {
  if (!input || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fmt = v => new Intl.NumberFormat('id-ID').format(v);
  const mulai = performance.now(), lama = 520;
  input.dataset.nilai = n;
  const langkah = t => {
    if (!input.isConnected) return;
    const k = Math.min(1, Math.max(0, (t - mulai) / lama)); // frame pertama bisa bertanda waktu sebelum "mulai"
    const v = k < 1 ? Math.round(n * (1 - Math.pow(1 - k, 3)) / 100) * 100 : n;
    if (document.activeElement === input) { input.value = fmt(n); delete input.dataset.nilai; return; } // disentuh: langsung nilai akhir
    input.value = fmt(Math.min(v, n));
    if (k < 1) requestAnimationFrame(langkah);
    else { input.value = fmt(n); delete input.dataset.nilai; }
  };
  requestAnimationFrame(langkah);
}

// ---------- Sisa aman per hari & periode gajian ----------

/**
 * Berapa yang aman dibelanjakan per hari sampai akhir periode (hanya untuk periode berjalan).
 * Dasar: total anggaran kalau ada (hanya kategori beranggaran yang dihitung), kalau tidak: pemasukan periode ini.
 * Tagihan rutin yang masih akan jatuh tempo di periode ini ikut disisihkan. null kalau tidak berlaku.
 */
function hitungSisaAman() {
  if (S.bulan !== periodeSekarang()) return null;
  const r = SERVER.rentangPeriode(S.bulan, S.data.mulaiPeriode || 1);
  const beranggaran = kategoriBeranggaran();
  const pakaiAnggaran = beranggaran.length > 0;
  const lingkup = k => !pakaiAnggaran || beranggaran.some(x => x.nama === k);
  const per = pengeluaranPerKategori();
  const dasar = pakaiAnggaran ? beranggaran.reduce((a, k) => a + k.batas, 0) : total(S.data.transaksi, TIPE.MASUK);
  if (!dasar) return null;
  const terpakai = Object.keys(per).filter(lingkup).reduce((a, k) => a + per[k], 0);
  const tagihan = daftarRutin().filter(x => x.tipe === TIPE.KELUAR && x.berikutnya >= hariIni() && x.berikutnya <= r.akhir && lingkup(x.kategori))
    .reduce((a, x) => a + x.jumlah, 0);
  const hari = selisihHari(r.akhir) + 1;
  const sisa = dasar - terpakai - tagihan;
  return { pakaiAnggaran, dasar, terpakai, tagihan, hari, akhir: r.akhir, sisa, perHari: sisa > 0 ? Math.floor(sisa / hari / 500) * 500 : 0 };
}

function barisSisaAman() {
  const a = hitungSisaAman();
  if (!a) return '';
  return `<button type="button" class="tautan-putih aman" data-aksi="rincian-aman">
    ${a.sisa > 0 ? `🟢 ${T('Aman dibelanjakan <b>{jumlah}/hari</b> · {n} hari lagi', { jumlah: rp(a.perHari), n: a.hari })}` : `⚠️ ${T('Batas periode ini sudah terlewati')}`} ›</button>`;
}

function bukaRincianAman() {
  const a = hitungSisaAman();
  if (!a) return;
  const baris = (label, nilai, kelas = '') => `<div class="baris-rincian ${kelas}"><span>${label}</span><span>${nilai}</span></div>`;
  const kurang = n => (n ? '−' : '') + rp(n);
  bukaSheet(T('Aman Dibelanjakan'), `
    ${baris(a.pakaiAnggaran ? T('Total anggaran periode ini') : T('Pemasukan periode ini'), rp(a.dasar))}
    ${baris(a.pakaiAnggaran ? T('Terpakai (kategori beranggaran)') : T('Pengeluaran sejauh ini'), kurang(a.terpakai))}
    ${a.tagihan ? baris(T('Tagihan rutin sampai {tanggal}', { tanggal: tanggalPendek(a.akhir) }), kurang(a.tagihan)) : ''}
    ${baris(T('Sisa'), rp(a.sisa), 'jumlah')}
    <div class="baris-rincian hasil-aman ${a.sisa > 0 ? '' : 'habis'}"><span>${a.sisa > 0 ? T('Boleh dipakai') : T('Batas periode ini sudah terlewati')}<small>${a.sisa > 0 ? T('untuk {n} hari, sampai {tanggal}', { n: a.hari, tanggal: tanggalPendek(a.akhir) }) : T('masih {n} hari lagi, sampai {tanggal}', { n: a.hari, tanggal: tanggalPendek(a.akhir) })}</small></span>
      ${a.sisa > 0 ? `<b>${T('{jumlah}/hari', { jumlah: rp(a.perHari) })}</b>` : ''}</div>
    <p class="info-kecil" style="text-align:left">${a.pakaiAnggaran
      ? T('Dihitung dari anggaran per kategori. Pengeluaran di kategori tanpa anggaran tidak ikut dihitung.')
      : T('Belum ada anggaran, jadi dihitung dari pemasukan yang dicatat di periode ini. Atur anggaran supaya lebih tepat.')}</p>
    <button type="button" class="tombol-tambah" style="margin-top:4px" data-aksi="cek-beli">${T('🤔 Mau beli sesuatu? Cek dulu di sini')}</button>
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="atur-periode">${T('Periode gajian')}</button>
      <button type="button" class="btn btn-utama" data-aksi="atur-anggaran">${T('Atur anggaran')}</button>
    </div>`);
}

function bukaFormPeriode() {
  const kini = S.data.mulaiPeriode || 1;
  F = { mulai: kini };
  const contoh = n => {
    if (n === 1) return T('Periode = bulan kalender (1 – akhir bulan).');
    const r = SERVER.rentangPeriode(SERVER.periodeDari(hariIni(), n), n);
    return T('Periode berjalan: {awal} – {akhir}.', { awal: tanggalPendek(r.awal), akhir: tanggalPendek(r.akhir) });
  };
  bukaSheet(T('Periode Gajian'), `
    <p style="margin-top:0">${T('Tanggal berapa biasanya gajian? Ringkasan, anggaran, dan laporan dihitung dari tanggal itu sampai sehari sebelum gajian berikutnya.')}</p>
    <div class="grid-tanggal">${Array.from({ length: 28 }, (_, i) => i + 1).map(n =>
      `<button type="button" class="${n === kini ? 'aktif' : ''}" data-aksi="pilih-periode" data-n="${n}">${n}</button>`).join('')}</div>
    <p class="info-kecil" id="contoh-periode" style="text-align:left">${contoh(kini)}</p>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-periode">${T('Simpan')}</button></div>`);
  F.contoh = contoh;
}

// ---------- Tagihan & transaksi rutin ----------

const SEBUTAN_ULANG = { Bulanan: T('Tiap bulan'), Mingguan: T('Tiap minggu'), Tahunan: T('Tiap tahun') };
const daftarRutin = () => S.data.rutin || []; // data offline versi lama belum punya rutin

function ikonRutin(r) {
  return r.tipe === TIPE.TRANSFER ? (adalahTabungan(r.dompetTujuan) ? ikonDompet(r.dompetTujuan) : '🔁') : ikonKategori(r.kategori, r.tipe);
}

function selisihHari(tgl) {
  return Math.round((keTanggal(tgl) - keTanggal(hariIni())) / 864e5);
}

function labelJatuhTempo(tgl) {
  const n = selisihHari(tgl);
  if (n < 0) return T('⛔ Terlambat {n} hari · {tanggal}', { n: -n, tanggal: tanggalPendek(tgl) });
  if (n === 0) return T('⚠️ Jatuh tempo hari ini');
  if (n === 1) return T('Besok · {tanggal}', { tanggal: tanggalPendek(tgl) });
  return T('{n} hari lagi · {tanggal}', { n, tanggal: tanggalPendek(tgl) });
}

/** Kartu Beranda: rutin yang jatuh tempo dalam 7 hari atau sudah terlewat. */
// ---------- Aktivitas keluarga ----------

const kunciAktivitas = () => 'dk_aktivitas_' + (S.data && S.data.spreadsheetId || '');
const kataAksi = { catat: T('mencatat'), ubah: T('mengubah'), hapus: T('menghapus'), kembalikan: T('mengembalikan') };
const labelAksi = { ubah: T('Diubah'), hapus: T('Dihapus'), kembalikan: T('Dikembalikan') };

/** Gabungan log perubahan + transaksi baru periode ini, terbaru dulu. */
function daftarAktivitas() {
  const baru = (S.data.transaksi || []).filter(t => t.oleh && t.dibuat).map(t => ({ waktu: t.dibuat, oleh: t.oleh, aksi: 'catat', trx: t }));
  const semua = (S.data.log || []).concat(baru).sort((a, b) => String(b.waktu).localeCompare(String(a.waktu)));
  if (!DEMO.aktif()) return semua;
  // Data contoh terisi setahun penuh; yang tanggalnya belum tiba tidak ikut.
  const besok = new Date(); besok.setHours(24, 0, 0, 0);
  return semua.filter(x => new Date(String(x.waktu).replace(' ', 'T')) < besok);
}

function waktuRelatif(w) {
  const d = new Date(String(w).replace(' ', 'T'));
  if (isNaN(d)) return '';
  const menit = Math.round((Date.now() - d) / 60000);
  if (menit < 1) return T('baru saja');
  if (menit < 60) return T('{n} mnt lalu', { n: menit });
  if (menit < 24 * 60) return T('{n} jam lalu', { n: Math.round(menit / 60) });
  if (menit < 7 * 24 * 60) return T('{n} hari lalu', { n: Math.round(menit / 1440) });
  return d.toLocaleDateString(LOKAL, { day: 'numeric', month: 'short' });
}

/** Beranda: perubahan oleh anggota LAIN sejak terakhir dilihat (ubah/hapus saja, supaya tidak ramai). */
function kartuAktivitasBaru() {
  const terakhir = bacaHp(kunciAktivitas()) || '';
  const lain = (S.data.log || []).filter(x => x.oleh !== S.data.user && String(x.waktu) > terakhir && (x.aksi === 'ubah' || x.aksi === 'hapus'));
  if (!lain.length) return '';
  const x = lain[0];
  return `<button type="button" class="kartu kartu-aktivitas" data-aksi="aktivitas">
    <span class="ikon-bulat">${htmlAvatar(x.oleh)}</span>
    <span class="isi"><b>${T('{nama} {aksi} transaksi', { nama: esc(namaPendek(x.oleh)), aksi: kataAksi[x.aksi] || x.aksi })}</b>
      <small>${esc(x.ringkasan)}</small>
      ${lain.length > 1 ? `<small class="lagi">${T('+{n} perubahan lain · {waktu}', { n: lain.length - 1, waktu: esc(waktuRelatif(x.waktu)) })}</small>` : `<small class="lagi">${esc(waktuRelatif(x.waktu))}</small>`}</span>
    <span class="panah">${svg('maju')}</span>
  </button>`;
}

const namaPelaku = email => (email === S.data.user ? T('Anda') : namaPendek(email));

/** Isi satu aktivitas untuk ditampilkan. Log hanya menyimpan satu kalimat (lihat catatLog_ di db.js), jadi dipecah lagi; yang polanya lain tampil apa adanya. */
function uraiAktivitas(x) {
  const t = x.trx || (x.idTrx && (S.data.transaksi || []).find(y => y.id === x.idTrx));
  if (x.trx) {
    const info = infoTrx(t), catatan = String(t.catatan || '').trim();
    return { t, ikon: info.ikon, judul: catatan || info.judul, ket: catatan ? info.judul : '', nominal: info.tanda + rp(t.jumlah), kelas: info.kelas };
  }
  const teks = String(x.ringkasan || '');
  const ubah = x.aksi === 'ubah' && teks.match(/^(.+?) (Rp[\d.]+): (.+)$/);
  const lain = !ubah && !/^\d+ transaksi/.test(teks) && teks.match(/^(.+?) (Rp[\d.]+)(?: · (.*?))?(?: \(\d{4}-\d\d-\d\d\))?$/);
  const m = ubah || lain;
  if (!m) {
    const [, judul, rinci] = teks.match(/^(\d+ transaksi): (.+)$/) || [0, teks, '']; // banyak transaksi sekaligus
    return { t, ikon: x.aksi === 'hapus' ? '🗑️' : '📝', judul, ket: '', rinci: rinci.replace(/ \(\d{4}-\d\d-\d\d\)/g, ''), nominal: '', kelas: '' };
  }
  const k = S.data.kategori.find(y => y.nama === m[1]), catatan = ubah ? t && String(t.catatan || '').trim() : m[3];
  return { t, ikon: k ? k.ikon : /^Transfer /.test(m[1]) ? '🔁' : '📝', judul: catatan || namaT(m[1]), ket: catatan ? namaT(m[1]) : '', rinci: ubah ? m[3] : '', nominal: m[2], kelas: '' };
}

function barisAktivitas(x) {
  const u = uraiAktivitas(x), d = new Date(String(x.waktu).replace(' ', 'T'));
  const jam = isNaN(d) ? '' : d.toLocaleTimeString(LOKAL, { hour: '2-digit', minute: '2-digit' });
  const tag = u.t ? 'button' : 'div';
  return `<${tag} ${u.t ? `type="button" data-aksi="aktivitas-trx" data-id="${esc(u.t.id)}"` : ''} class="baris-aktivitas ${esc(x.aksi)}">
    <span class="ikon-pelaku"><span class="ikon-bulat">${ilus(u.ikon)}</span>${htmlAvatar(x.oleh, 'mini')}</span>
    <span class="isi"><b>${esc(u.judul)}</b>
      <small>${esc([namaPelaku(x.oleh), u.ket].filter(Boolean).join(' · '))}</small>
      ${labelAksi[x.aksi] ? `<small class="perubahan"><i>${labelAksi[x.aksi]}</i>${esc(u.rinci || '')}</small>` : ''}</span>
    <span class="kanan">${u.nominal ? `<span class="nominal ${u.kelas}">${esc(u.nominal)}</span>` : ''}<small>${esc(jam)}</small></span>
  </${tag}>`;
}

/** Riwayat perubahan satu transaksi (lembar Detail transaksi): transaksinya sudah jelas, jadi cukup siapa, apa, dan kapan. */
function barisRiwayatTrx(x) {
  const u = uraiAktivitas(x);
  return `<div class="baris-aktivitas ${esc(x.aksi)}">${htmlAvatar(x.oleh, 'sedang')}
    <span class="isi"><b>${esc(namaPelaku(x.oleh))} ${kataAksi[x.aksi] || esc(x.aksi)}</b><small class="penuh">${esc(u.rinci || x.ringkasan)}</small></span>
    <span class="kanan"><small>${esc(waktuRelatif(x.waktu))}</small></span></div>`;
}

/** Saringan lembar Aktivitas: '' = semua, 'ubahan' = selain pencatatan, selain itu email pencatat. */
const LANGKAH_AKTIVITAS = 60;
let saringAktivitas = '', batasAktivitas = LANGKAH_AKTIVITAS;

function htmlAktivitas() {
  const semua = daftarAktivitas();
  if (!semua.length) return kosong('👥', T('Belum ada aktivitas.'));
  const ubahan = semua.filter(x => x.aksi !== 'catat');
  const orang = [...new Set(semua.map(x => x.oleh))].sort((a, b) => (b === S.data.user) - (a === S.data.user));
  const daftar = !saringAktivitas ? semua : saringAktivitas === 'ubahan' ? ubahan : semua.filter(x => x.oleh === saringAktivitas);
  const chip = (nilai, isi, n) => `<button type="button" class="chip ${saringAktivitas === nilai ? 'aktif' : ''}" data-aksi="saring-aktivitas" data-nilai="${esc(nilai)}" aria-pressed="${saringAktivitas === nilai}">${isi} <small>${n}</small></button>`;
  const pilihan = [chip('', T('Semua'), semua.length)]
    .concat(orang.length > 1 ? orang.map(o => chip(o, `${htmlAvatar(o, 'mini')} ${esc(namaPelaku(o))}`, semua.filter(x => x.oleh === o).length)) : [])
    .concat(ubahan.length && ubahan.length < semua.length ? [chip('ubahan', T('Perubahan'), ubahan.length)] : []);
  const hari = new Map(), jumlahHari = {};
  daftar.forEach(x => { const h = String(x.waktu).slice(0, 10); jumlahHari[h] = (jumlahHari[h] || 0) + 1; });
  daftar.slice(0, batasAktivitas).forEach(x => { const h = String(x.waktu).slice(0, 10); hari.set(h, (hari.get(h) || []).concat(x)); });
  return `${pilihan.length > 1 ? `<div class="chips chips-aktivitas">${pilihan.join('')}</div>` : ''}
    ${[...hari].map(([h, isi]) => `<div class="grup-tanggal"><span>${esc(labelTanggal(h))}</span><span>${T('{n} aktivitas', { n: jumlahHari[h] })}</span></div>
      <div class="daftar-aktivitas">${isi.map(barisAktivitas).join('')}</div>`).join('')}
    ${daftar.length > batasAktivitas ? `<button type="button" class="btn btn-kedua lagi-aktivitas" data-aksi="lagi-aktivitas">${T('Tampilkan lebih banyak')}</button>` : ''}
    <p class="info-kecil">${T('Perubahan & penghapusan tercatat di sheet <b>Log</b> spreadsheet. Pencatatan baru dari periode ini.')}</p>`;
}

function bukaAktivitas() {
  const daftar = daftarAktivitas();
  if (daftar.length) tulisHp(kunciAktivitas(), String(daftar[0].waktu));
  saringAktivitas = ''; batasAktivitas = LANGKAH_AKTIVITAS;
  bukaSheet(bukuUsaha() ? T('Aktivitas') : T('Aktivitas keluarga'), `<div id="isi-aktivitas">${htmlAktivitas()}</div>`);
  if (S.tab === 'beranda') render();
}
/** Gambar ulang isi lembar setelah saringan atau batasnya berubah; deretan saringan tetap di posisi gesernya. */
function segarkanAktivitas() {
  const el = $('#isi-aktivitas');
  if (!el) return;
  const geser = ($('.chips-aktivitas') || {}).scrollLeft || 0;
  el.innerHTML = htmlAktivitas();
  if ($('.chips-aktivitas')) $('.chips-aktivitas').scrollLeft = geser;
}

// ---------- Cari fitur & Tips (fitur yang tidak kelihatan) ----------

/**
 * Fitur yang bisa ditemukan lewat 🔍: [ikon, judul, kata kunci (Indonesia + Inggris), aksi, tab?].
 * Judul ikut dicocokkan, jadi kata kunci cukup berisi sinonim.
 */
const FITUR = [
  ['🎯', T('Anggaran bulanan'), 'anggaran budget batas limit amplop envelope', 'atur-anggaran'],
  ['🔁', T('Tagihan & transaksi rutin'), 'tagihan rutin langganan cicilan listrik internet spp gaji berulang recurring bill subscription', 'kelola-rutin'],
  ['🏷️', T('Kelola kategori'), 'kategori category', 'kelola-kategori'],
  ['📅', T('Periode gajian'), 'periode gajian tanggal gaji payday salary period', 'atur-periode'],
  ['📒', T('Buku keuangan'), 'buku pribadi usaha bisnis book business personal', 'buku'],
  ['👨‍👩‍👧', T('Anggota keluarga'), 'anggota undang keluarga pasangan istri suami share invite member family', 'undang'],
  ['👥', T('Aktivitas keluarga'), 'aktivitas log siapa riwayat perubahan activity', 'aktivitas'],
  ['💬', T('Bot Telegram'), 'telegram bot chat', 'telegram'],
  ['🤖', T('Fitur AI (Gemini)'), 'gemini ai struk kunci api receipt key suara bot pintar baca struk lebih akurat', 'gemini'],
  ['💾', T('Unduh & cadangan data'), 'unduh cadangan backup excel csv ekspor export download', 'cadangan'],
  ['🌙', T('Tema'), 'tema gelap terang dark light mode theme', 'tab', 'lainnya'],
  ['🌐', 'Bahasa · Language', 'bahasa inggris language english', 'tab', 'lainnya'],
  ['🔠', T('Ukuran tampilan'), 'ukuran huruf besar font size zoom', 'tab', 'lainnya'],
  ['🔒', T('Kunci aplikasi'), 'kunci pin sidik jari wajah lock fingerprint', 'atur-kunci'],
  ['👁', T('Sembunyikan nominal'), 'samar sembunyi privasi hide privacy', 'samar'],
  ['⚡', T('Pintasan di Beranda'), 'pintasan shortcut tombol beranda', 'atur-pintasan'],
  ['🐷', T('Tambah tabungan'), 'tabungan target menabung savings goal', 'tambah-tabungan'],
  ['🤝', T('Catat utang / piutang'), 'utang piutang pinjam hutang debt loan', 'tambah-utang'],
  ['💎', T('Tambah aset'), 'aset emas reksadana kendaraan kekayaan asset gold net worth', 'tambah-aset'],
  ['🕌', T('Hitung zakat'), 'zakat maal penghasilan', 'buka-zakat'],
  ['🔁', T('Transfer'), 'transfer pindah saldo antar dompet', 'cepat-transfer'],
  ['🧾', T('Foto struk'), 'foto struk kamera receipt scan', 'cepat-struk'],
  ['📝', T('Catatan'), 'catatan kalender daftar belanja tugas pengingat notes calendar todo reminder', 'kalender'],
  ['🕋', T('Sholat'), 'sholat jadwal kiblat adzan prayer qibla', 'sholat'],
  ['⚖️', T('Bandingkan periode'), 'bandingkan komparasi perbandingan bulan tahun side by side compare month year versus', 'bandingkan'],
  ['📊', T('Laporan'), 'laporan grafik statistik report chart', 'tab', 'laporan'],
  ['👛', T('Dompet & Tabungan'), 'dompet saldo bank e-wallet wallet balance', 'tab', 'dompet'],
  ['💡', T('Tips & trik'), 'tips trik bantuan cara help how', 'tips'],
  ['🧭', T('Tur singkat aplikasi'), 'tur panduan tutorial tour guide', 'tur'],
  ['🆕', T('Apa yang baru'), 'baru update versi changelog new', 'log-update'],
];
function cariFitur(q) {
  const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
  return FITUR.filter(f => (f[0] !== '💬' || S.data.telegram.bot || S.data.telegram.pengguna.length)
    && kata.every(k => (f[1] + ' ' + f[2]).toLowerCase().includes(k))).slice(0, 5);
}
function htmlFitur(daftar) {
  if (!daftar.length) return '';
  return `<h4 class="sub-laporan">⚙️ ${T('Fitur')}</h4>` + daftar.map(([ikon, judul, , aksi, tab]) => `
    <button type="button" class="baris baris-fitur" data-aksi="${aksi}" ${tab ? `data-tab="${tab}"` : ''}>
      <span class="ikon-bulat">${ikon}</span><span class="isi"><b>${judul}</b></span><span class="panah">${svg('maju')}</span>
    </button>`).join('');
}

/** Tips & trik: gestur dan fitur yang tidak kelihatan dari tampilan, masing-masing dengan tombol "Coba". */
function bukaTips() {
  const ada = S.data.telegram.bot || S.data.telegram.pengguna.length;
  const tips = [
    navSidebar() ? null : ['🧭', T('Tahan ＋ untuk menu lain'), T('Menu seperti Catatan, Sholat, Anggaran, dan Pengaturan ada di balik tombol ＋. Tahan tombolnya, seret jempol ke menu yang dituju, lalu lepas.'), 'semua-menu'],
    ['⚡', T('Ketik cepat'), T('Di form catat, ketik <b>bakso 25rb gopay</b> lalu Enter: nominal, kategori, dan dompet terisi sendiri. Bisa juga <b>gaji 5jt bca</b> atau <b>kemarin bensin 30rb</b>.'), 'tambah-trx'],
    ['🎤', T('Catat dengan suara'), T('Ketuk mic lalu bicara, mis. <i>"makan siang 35 ribu pakai tunai, parkir 5 ribu"</i>. Beberapa transaksi sekaligus juga bisa.'), PengenalSuara ? 'cepat-suara' : ''],
    ['👆', T('Geser transaksi'), T('Geser ke <b>kiri</b> untuk hapus (bisa diurungkan), ke <b>kanan</b> untuk mencatat lagi hari ini.'), 'tab', 'riwayat'],
    ['✋', T('Tekan lama di Riwayat'), T('Tekan lama satu transaksi untuk memilih banyak sekaligus, lalu ganti kategori/dompet atau hapus bersamaan.'), 'tab', 'riwayat'],
    ['#️⃣', T('Label acara'), T('Tulis <b>#lebaran</b> atau <b>#liburan</b> di catatan transaksi. Totalnya lintas kategori muncul di Laporan, dan bisa diberi anggaran sendiri.'), ''],
    ['⚡', T('Sekali ketuk'), T('Transaksi yang sering diulang (kopi, parkir, bensin) muncul sebagai tombol di Beranda. Sekali ketuk langsung tercatat hari ini.'), ''],
    ['📅', T('Kalender di Riwayat'), T('Ketuk ikon kalender di Riwayat untuk melihat pengeluaran per hari. Salah tanggal? Tekan lama transaksi di bawah kalender lalu seret ke hari yang benar.'), 'tab', 'riwayat'],
    ['📎', T('Foto lampiran'), T('Ketuk 📎 di Riwayat untuk melihat foto struk. Filter <b>Ada lampiran</b> menampilkan semua transaksi berfoto.'), ''],
    ['👥', T('Patungan'), T('Di form pengeluaran, ketuk <b>Bagi tagihan</b>. Bagian Anda jadi pengeluaran, bagian teman jadi piutang.'), ''],
    ['📨', T('Anggaran amplop'), T('Centang Amplop di sebuah kategori supaya sisa anggaran bulan ini menambah anggaran bulan depan.'), 'atur-anggaran'],
    ['🔍', T('Cari apa saja'), T('Ikon 🔍 di Beranda mencari transaksi semua bulan, catatan, dan fitur aplikasi, mis. ketik "zakat" atau "tema gelap".'), 'cari-global'],
    ['👁', T('Samarkan angka'), T('Ketuk ikon mata di kartu saldo saat HP dilihat orang lain.'), ''],
    ada ? ['💬', T('Bot Telegram'), T('Catat cukup dengan chat ke bot, mis. <i>bensin 30rb pakai gopay</i>, atau kirim foto struknya.'), 'telegram'] : null,
  ].filter(Boolean);
  bukaSheet(T('Tips & Trik'), `<div class="daftar-tips">${tips.map(([ikon, judul, isi, aksi, tab]) => `
    <div class="tip">
      <span class="ikon-bulat">${ikon}</span>
      <div class="isi"><b>${judul}</b><p>${isi}</p>
        ${aksi ? `<button type="button" class="tombol-teks" data-aksi="${aksi}" ${tab ? `data-tab="${tab}"` : ''}>${T('Coba')} ›</button>` : ''}</div>
    </div>`).join('')}</div>`);
}

// ---------- Pencarian global (transaksi semua bulan + catatan) ----------
let semuaTrxCari = null; // dimuat sekali saat pencarian pertama
function bukaCariGlobal() {
  S.hasilGlobal = [];
  bukaSheet(T('Cari'), `
    <div class="kotak-cari-global"><input class="field" id="cari-global" type="search" enterkeyhint="search" autocomplete="off"
      placeholder="${T('mis. arisan, bpjs, 25000, zakat')}"></div>
    <div id="hasil-global"><p class="info-kecil">${T('Cari di semua transaksi (semua bulan), catatan, dan fitur aplikasi (mis. anggaran, zakat, tema gelap).')}</p></div>`);
  setTimeout(() => $('#cari-global') && $('#cari-global').focus(), 200);
}
let timerCari = 0;
async function jalankanCariGlobal(q) {
  const kotak = $('#hasil-global');
  if (!kotak) return;
  q = q.trim().toLowerCase();
  if (q.length < 2) { kotak.innerHTML = `<p class="info-kecil">${T('Ketik minimal 2 huruf.')}</p>`; return; }
  const angkaQ = q.replace(/\D/g, '');
  const cocokTrx = t => [t.catatan, t.kategori, t.dompet, t.dompetTujuan].some(x => String(x || '').toLowerCase().includes(q))
    || (angkaQ.length >= 3 && String(t.jumlah).includes(angkaQ));
  const catatan = daftarCatatan().filter(c => (c.judul + ' ' + polosMd(c.isi)).toLowerCase().includes(q)).slice(0, 10);
  const fitur = htmlFitur(cariFitur(q));
  if (!semuaTrxCari) {
    kotak.innerHTML = fitur + KERANGKA_DAFTAR;
    try { semuaTrxCari = await api('cariTransaksi', '', ''); } catch (e) { semuaTrxCari = null; }
    if (!$('#hasil-global')) return;
  }
  const sumber = semuaTrxCari || S.data.transaksi;
  const trx = sumber.filter(cocokTrx).slice(0, 40);
  S.hasilGlobal = trx;
  $('#hasil-global').innerHTML = fitur + (catatan.length ? `<h4 class="sub-laporan">📝 ${T('Catatan ({n})', { n: catatan.length })}</h4>` + catatan.map(c => `
      <button type="button" class="kal-item" data-aksi="ubah-catatan" data-id="${esc(c.id)}" style="--w:${warnaCatatan(c.warna)}">
        <span class="isi"><b>${esc(c.judul)}</b><small>${c.tanggal ? esc(labelHariPendek(c.tanggal)) : '📌 ' + T('Tanpa tanggal')}${c.isi ? ' · ' + esc(polosMd(c.isi).replace(/\[( |x)\] ?/gi, '').slice(0, 80)) : ''}</small></span>
      </button>`).join('') : '')
    + (trx.length ? `<h4 class="sub-laporan">💳 ${T('Transaksi ({n})', { n: trx.length + (trx.length === 40 ? '+' : '') })}</h4>` + trx.map(t => {
      const tgl = `<small class="tgl-cari">${esc(labelHariPendek(t.tanggal))}</small>`;
      return tgl + itemTrx(t);
    }).join('') : '')
    + (!fitur && !catatan.length && !trx.length ? kosong('🔍', T('Tidak ditemukan.')) : '')
    + (!semuaTrxCari ? `<p class="info-kecil">${T('Offline: hanya mencari di periode ini.')}</p>` : '');
}
document.addEventListener('input', e => {
  if (e.target.id !== 'cari-global') return;
  clearTimeout(timerCari);
  timerCari = setTimeout(() => jalankanCariGlobal(e.target.value), 250);
});

// Form dompet: mengetik "BCA", "GoPay Ayah", dst. langsung memilih ubin mereknya (kecuali ikon sudah dipilih sendiri).
document.addEventListener('input', e => {
  if (e.target.id !== 'd-nama' || !F || F.jenis !== JENIS.DOMPET || F.ikonDipilih || typeof ILUSTRASI === 'undefined') return;
  const m = ILUSTRASI.tebakMerek(e.target.value);
  const ikon = m || (F.ikonTebakan ? '👛' : F.ikon); // tebakan sebelumnya tidak cocok lagi → kembali ke ikon umum
  if (ikon === F.ikon) return;
  F.ikon = ikon;
  F.ikonTebakan = !!m;
  document.querySelectorAll('.grid-ikon button').forEach(b => b.classList.toggle('aktif', b.dataset.ikon === ikon));
});

// ---------- Petunjuk sekali lihat (fitur yang tidak kelihatan: geser, mic, sekali ketuk) ----------
let petunjukTampil = false;
function petunjukSekali(kunci, sasaran, teks) {
  if (!sasaran || petunjukTampil || bacaHp('dk_petunjuk_' + kunci)) return false;
  if ($('#ringkas-suara') && !$('#ringkas-suara').hidden) return false; // kartu konfirmasi sedang terbuka
  const r = sasaran.getBoundingClientRect();
  if (!r.width || r.top > innerHeight - 60 || r.bottom < 0) return false;
  tulisHp('dk_petunjuk_' + kunci, '1');
  petunjukTampil = true;
  const el = document.createElement('div');
  el.className = 'petunjuk';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span>${teks}</span><button type="button" aria-label="${T('Tutup petunjuk')}">${T('Oke')}</button>`;
  document.body.appendChild(el);
  const lebar = Math.min(300, innerWidth - 24);
  el.style.width = lebar + 'px';
  const kiri = Math.max(12, Math.min(innerWidth - lebar - 12, r.left + r.width / 2 - lebar / 2));
  const bawah = r.bottom + 12 + el.offsetHeight < innerHeight - 90;
  el.style.left = kiri + 'px';
  el.style.top = (bawah ? r.bottom + 10 : r.top - el.offsetHeight - 10) + 'px';
  el.style.setProperty('--panah', Math.max(16, Math.min(lebar - 16, r.left + r.width / 2 - kiri)) + 'px');
  el.classList.add(bawah ? 'bawah' : 'atas');
  const tutup = () => { el.remove(); petunjukTampil = false; document.removeEventListener('pointerdown', tutup, true); };
  setTimeout(() => document.addEventListener('pointerdown', tutup, true), 300);
  setTimeout(tutup, 7000);
  return true;
}
/** ＋ bisa ditahan: diulang paling banyak sekali sehari & 3 kali, berhenti begitu pernah ditahan. */
function petunjukTahan() {
  if (tahuTahan() || navSidebar() || !menuLaci().length) return false;
  const [n, tgl] = (bacaHp('dk_petunjuk_tahan') || '0|').split('|');
  if (Number(n) >= 3 || tgl === hariIni()) return false;
  const ke = Number(n) + 1;
  if (!petunjukSekali('tahan-' + ke, document.querySelector('#nav .fab'), T('👆 <b>Tahan</b> tombol ini lalu seret ke menu lain'))) return false;
  tulisHp('dk_petunjuk_tahan', ke + '|' + hariIni());
  return true;
}
function cekPetunjuk() {
  if (!S.data || $('#sheet').hidden === false && !$('.tombol-suara')) return;
  if (bukuUsaha()) {
    if (S.tab === 'beranda' && $('#sheet').hidden) petunjukTahan();
    return;
  }
  if (S.tab === 'riwayat') {
    const k = document.querySelector('#view .trx-geser');
    if (k && petunjukSekali('geser', k, T('👆 <b>Geser</b> transaksi: ← untuk <b>hapus</b>, → untuk <b>catat lagi</b>'))) {
      k.classList.add('contoh-geser');
      setTimeout(() => k.classList.remove('contoh-geser'), 2600);
    }
  } else if (S.tab === 'beranda' && $('#sheet').hidden) {
    petunjukTahan() || petunjukSekali('ketuk', document.querySelector('.sekali-ketuk'), T('⚡ Ketuk sekali, langsung tercatat hari ini. Bisa diurungkan.'));
  } else if (S.tab === 'catatan-edit') {
    petunjukSekali('dikte', $('#tombol-dikte'), T('🎤 Ketuk untuk <b>menulis dengan suara</b>. Bisa berkali-kali, teks ditambahkan.'));
  }
}

// ---------- Catat sekali ketuk (Beranda) ----------
let trxSekaliKetuk = null;
const daftarSekaliKetuk = () => kebiasaan().favorit.filter(f => f.tipe !== TIPE.TRANSFER && f.jumlah > 0).slice(0, 4);

function bagianSekaliKetuk() {
  const fav = daftarSekaliKetuk();
  if (!fav.length) return '';
  return `<div class="sekali-ketuk">
      <small>⚡ ${T('Catat sekali ketuk')}</small>
      <div class="chips chips-geser">${fav.map((f, i) => `<button type="button" class="chip chip-ketuk" data-aksi="ketuk-catat" data-i="${i}">
        ${ilus(ikonKategori(f.kategori, f.tipe))} ${esc(f.catatan || namaT(f.kategori))} <b>${f.tipe === TIPE.MASUK ? '+' : ''}${rpPendek(f.jumlah)}</b></button>`).join('')}</div>
    </div>`;
}

async function catatSekaliKetuk(el) {
  const f = daftarSekaliKetuk()[Number(el.dataset.i)];
  if (!f || el.disabled) return;
  const dompet = dompetBiasa().some(w => w.nama === f.dompet) ? f.dompet : (dompetBiasa()[0] || {}).nama;
  const t = { idBaru: crypto.randomUUID(), tipe: f.tipe, jumlah: f.jumlah, kategori: f.kategori, dompet, dompetTujuan: '', tanggal: hariIni(), catatan: f.catatan };
  getar();
  el.disabled = true;
  el.classList.add('mengirim');
  const nama = (f.catatan || namaT(f.kategori)) + ' ' + rp(f.jumlah);
  try {
    if (S.offline || !navigator.onLine) { simpanTertunda(t, true); return; }
    await api('simpanTransaksi', t);
    trxSekaliKetuk = t.idBaru;
    await muat();
    const a = pesanAnggaran(t);
    toast(T('Tercatat {nama} ✔', { nama }) + (a ? ' · ' + a.teks : ''), a && a.lewat, { label: T('Urungkan'), aksi: 'urungkan-ketuk' });
  } catch (e) {
    if (e.jaringan) simpanTertunda(t, true);
    else if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true);
  } finally {
    el.disabled = false;
    el.classList.remove('mengirim');
  }
}

/** Saran "jadikan tagihan rutin" (dari pola transaksi 3–4 bulan terakhir); bisa ditolak per saran. */
const kunciSaranDitolak = () => 'dk_saran_tolak_' + (S.data && S.data.spreadsheetId || '');
function kartuSaranRutin() {
  let tolak = [];
  try { tolak = JSON.parse(bacaHp(kunciSaranDitolak())) || []; } catch (e) { tolak = []; }
  const x = (S.data.saranRutin || []).find(s => !tolak.includes(s.kunci));
  if (!x) return '';
  return `<section class="kartu kartu-saran">
    <span class="ikon-bulat">${ilus(ikonKategori(x.kategori, x.tipe))}</span>
    <div class="isi"><small>💡 ${T('Sepertinya rutin')}</small>
      <b>${esc(namaT(x.nama))} · ${rp(x.jumlah)}</b>
      <span>${T('Tercatat {n} bulan terakhir, sekitar tanggal {tanggal}. Jadikan tagihan rutin supaya diingatkan?', { n: x.kali, tanggal: x.hari })}</span>
      <div class="aksi-saran">
        <button type="button" class="chip aktif" data-aksi="saran-rutin" data-kunci="${esc(x.kunci)}">${T('Jadikan rutin')}</button>
        <button type="button" class="chip" data-aksi="tolak-saran" data-kunci="${esc(x.kunci)}">${T('Bukan')}</button>
      </div>
    </div>
  </section>`;
}

function kartuTagihan() {
  const dibayarOffline = tertunda().map(t => t.dariRutin).filter(Boolean); // sudah dibayar, menunggu sinyal
  const daftar = daftarRutin().filter(r => selisihHari(r.berikutnya) <= 7 && !dibayarOffline.includes(r.id));
  // Utang-piutang yang belum lunas dan jatuh temponya dekat ikut diingatkan di sini.
  const pinjaman = daftarUtang().filter(w => w.saldo && w.tenggat && selisihHari(w.tenggat) <= 7);
  if (!daftar.length && !pinjaman.length) return '';
  const baris = (aksi, attr, ikon, judul, tgl, nominal) => `
      <button class="baris" data-aksi="${aksi}" ${attr}>
        <span class="ikon-bulat">${ilus(ikon)}</span>
        <span class="isi"><b>${esc(judul)}</b><small class="${selisihHari(tgl) < 0 ? 'terlambat' : ''}">${esc(labelJatuhTempo(tgl))}</small></span>
        <b class="nominal">${rp(nominal)}</b>
      </button>`;
  return `
    <h2 class="judul-bagian">${T('Tagihan mendatang')} <button data-aksi="kelola-rutin">${T('Kelola')}</button></h2>
    <section class="kartu" style="padding:4px 16px">
      ${daftar.map(r => baris('bayar-rutin', `data-id="${esc(r.id)}"`, ikonRutin(r), r.nama, r.berikutnya, r.jumlah)).join('')}
      ${pinjaman.map(w => baris('buka-utang', `data-nama="${esc(w.nama)}"`, w.ikon,
        w.saldo > 0 ? T('{nama} membayar utang', { nama: w.nama }) : T('Bayar utang ke {nama}', { nama: w.nama }), w.tenggat, Math.abs(w.saldo))).join('')}
    </section>`;
}

function bukaDaftarRutin() {
  const daftar = daftarRutin();
  bukaSheet(T('Tagihan & Transaksi Rutin'), `
    <p class="info-kecil" style="text-align:left;margin:0 0 8px">${T('Muncul di Beranda 7 hari sebelum jatuh tempo. Ketuk di sana untuk mencatat, nominal bisa diubah saat itu.')}</p>
    ${daftar.map(r => `
      <button class="baris" data-aksi="edit-rutin" data-id="${esc(r.id)}">
        <span class="ikon-bulat">${ilus(ikonRutin(r))}</span>
        <span class="isi"><b>${esc(r.nama)}</b><small>${T('{ulang} · berikutnya {tanggal}', { ulang: SEBUTAN_ULANG[r.ulang], tanggal: esc(tanggalPendek(r.berikutnya)) })}</small></span>
        <b class="nominal">${rp(r.jumlah)}</b>
      </button>`).join('') || kosong('🔁', T('Belum ada. Contoh: listrik, internet, cicilan, SPP, gaji.'))}
    <button class="tombol-tambah" data-aksi="tambah-rutin">＋ ${T('Tambah tagihan rutin')}</button>`);
}

function bukaFormRutin(r) {
  const pertama = dompetBiasa()[0];
  F = r
    ? Object.assign({}, r, { modeRutin: true, idRutin: r.id, id: '', tanggal: r.berikutnya })
    : { modeRutin: true, idRutin: '', nama: '', tipe: TIPE.KELUAR, jumlah: 0, kategori: '', dompet: pertama ? pertama.nama : '',
        dompetTujuan: '', tanggal: hariIni(), catatan: '', ulang: 'Bulanan' };
  bukaSheet(r ? T('Ubah Tagihan Rutin') : T('Tagihan Rutin Baru'), '<div id="form-trx"></div>');
  renderFormTrx();
}

/** Validasi bersama form transaksi & rutin; mengembalikan pesan kesalahan atau ''. */
function cekIsianTrx() {
  if (!F.jumlah) return T('Isi jumlahnya dulu.');
  if (F.tipe !== TIPE.TRANSFER && !F.kategori) return T('Pilih kategorinya dulu.');
  if (F.tipe === TIPE.TRANSFER && (!F.dompetTujuan || F.dompetTujuan === F.dompet)) return T('Pilih dompet tujuan yang berbeda.');
  return '';
}

// ---------- Foto struk (dibaca di latar belakang) ----------

/**
 * Antrian struk yang sedang/selesai dibaca: { id, file, status: 'proses' | 'siap' | 'gagal', thumb, hasil, pesan }.
 * Pengguna tetap bisa memakai aplikasi; hasilnya muncul di indikator di atas navigasi bawah.
 */
const ANTRIAN = [];
let nomorStruk = 0;
let sumberStruk = 'cepat'; // 'form' kalau foto dipilih dari dalam form transaksi

/**
 * Batas ukuran foto dihitung dari JUMLAH PIKSEL, bukan sisi terpanjang. Dengan batas sisi terpanjang,
 * struk panjang (1:4) atau screenshot panjang ikut menyempit sampai angkanya tidak terbaca.
 */
const PIKSEL_BACA = 5e6;   // untuk dibaca AI/OCR: cukup tajam untuk angka kecil di struk
const PIKSEL_ARSIP = 2e6;  // dikirim ke AI: cukup tajam, unggahan tetap kecil
const PIKSEL_LAMPIRAN = 1.2e6; // disimpan ke Drive sebagai lampiran: cukup untuk dilihat, cepat diunggah (±150–300 KB)
const SISI_MAKS = 4096;

/**
 * Menyiapkan foto. Hasil: { base64 (untuk OCR), arsip (untuk AI), lampiran (disimpan ke Drive), thumb (data URL kecil) };
 * base64/arsip/lampiran berupa JPEG tanpa awalan data URL.
 */
function kecilkanGambar(file) {
  return new Promise((ok, gagal) => {
    // Object URL: browser langsung membaca file, tanpa mengubah foto 5–10 MB menjadi teks base64 dulu.
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); gagal(new Error(T('Gambar tidak bisa dibuka. Coba foto lain (format JPG/PNG).'))); };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const w = img.naturalWidth, h = img.naturalHeight;
      const jpeg = (skala, mutu) => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * skala));
        c.height = Math.max(1, Math.round(h * skala));
        const ctx = c.getContext('2d');
        // Screenshot PNG transparan: tanpa latar putih, bagian transparan jadi hitam di JPEG dan teksnya hilang.
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/jpeg', mutu);
      };
      const skalaPiksel = batas => Math.min(1, Math.sqrt(batas / (w * h)), SISI_MAKS / Math.max(w, h));
      ok({
        base64: jpeg(skalaPiksel(PIKSEL_BACA), 0.88).split(',')[1],
        arsip: jpeg(skalaPiksel(PIKSEL_ARSIP), 0.8).split(',')[1],
        lampiran: jpeg(skalaPiksel(PIKSEL_LAMPIRAN), 0.72).split(',')[1],
        thumb: jpeg(Math.min(1, 120 / Math.max(w, h)), 0.7),
      });
    };
    img.src = url;
  });
}

/** otomatis: begitu terbaca, kartu konfirmasi langsung muncul (kalau pengguna tidak sedang membuka form lain). */
function mulaiStruk(file, dariForm, otomatis) {
  const job = { id: ++nomorStruk, file, status: 'proses', thumb: '', hasil: null, pesan: '', otomatis: !!otomatis };
  ANTRIAN.push(job);
  if (dariForm && F && $('#form-trx')) {
    bacaFieldTrx();
    F.strukJob = job.id;
    renderFormTrx();
  } else {
    toast(T('🧾 Struk sedang dibaca. Silakan lanjut pakai aplikasi.'));
  }
  jalankanStruk(job);
}

async function jalankanStruk(job) {
  job.status = 'proses';
  job.pesan = '';
  job.ulangOtomatis = '';
  job.mulai = Date.now();
  renderAntrian();
  try {
    if (!navigator.onLine) throw new Error(T('Tidak ada sinyal.'));
    tulisTahap(job, T('Menyiapkan foto…'));
    const g = await kecilkanGambar(job.file);
    job.thumb = g.thumb;
    job.base64 = g.lampiran; // versi kecil yang disimpan sebagai lampiran transaksi
    renderAntrian();
    // AI cukup versi ~2 MP (sama dengan lampiran) supaya unggahan dari HP kecil; OCR Drive tetap memakai versi tajam.
    job.hasil = await api('bacaStruk', g.base64, 'image/jpeg', { base64Ai: g.arsip, kabar: t => tulisTahap(job, t) });
    if (!ANTRIAN.includes(job)) return; // sudah dibuang pengguna
    job.status = 'siap';
    const kartuBebas = !$('#ringkas-suara') || $('#ringkas-suara').hidden;
    if (formMenungguStruk(job)) {
      terapkanStruk(job);
      hapusJob(job.id);
      if (kartuBebas) { tampilRingkasanStruk(); getar(); }
      else toast(T('Struk terbaca ✔ Cek sekilas sebelum disimpan.'));
    } else if (job.otomatis && kartuBebas && $('#sheet').hidden && $('#kunci').hidden && !kilas) {
      // Foto dari Beranda dan pengguna tidak sedang membuka apa-apa: langsung tampilkan konfirmasinya.
      bukaFormTrx(null, null, T('Tinjau Struk'));
      terapkanStruk(job);
      tampilRingkasanStruk();
      getar();
    } else {
      getar();
      toast(T('🧾 Struk siap ditinjau: {jumlah}', { jumlah: rp(job.hasil.jumlah) }));
    }
  } catch (e) {
    if (!ANTRIAN.includes(job)) return;
    job.status = 'gagal';
    job.pesan = pesanError(e);
    // Gagal karena sesi login / sinyal: dibaca ulang otomatis begitu tersambung (lihat ulangiStrukTertunda).
    if (e instanceof GOOGLE.PerluMasuk) job.ulangOtomatis = 'sesi';
    else if (e.jaringan || !navigator.onLine) job.ulangOtomatis = 'sinyal';
    if (job.ulangOtomatis) job.pesan = job.ulangOtomatis === 'sesi' ? T('Sesi login berakhir. Dibaca ulang otomatis setelah tersambung.') : T('Tidak ada sinyal. Dibaca ulang otomatis begitu online.');
    if (formMenungguStruk(job)) {
      F.strukJob = null;
      renderFormTrx();
      toast(T('Struk gagal dibaca: {pesan}', { pesan: job.pesan }), true);
    }
  }
  renderAntrian();
}

const formMenungguStruk = job => !!(F && F.strukJob === job.id && $('#form-trx'));

/** Tahap baca struk ("Mengunggah foto… 40%", "AI membaca struk…") di antrian & form, tanpa menggambar ulang form. */
function tulisTahap(job, teks) {
  job.tahap = teks;
  document.querySelectorAll(`[data-tahap="${job.id}"]`).forEach(el => { el.textContent = teks; });
}

/**
 * Menyimpan transaksi berfoto di latar belakang (unggah foto ke Drive bisa lama). Form langsung ditutup,
 * kemajuannya tampil di antrian bawah. Gagal → form dibuka lagi lengkap dengan isian & pesan errornya;
 * kalau pengguna sedang membuka form lain, cukup tombol "Buka" di antrian supaya isiannya tidak tertimpa.
 */
function simpanDiLatar(t, pesan) {
  const job = { id: ++nomorStruk, jenis: 'simpan', status: 'proses', t, thumb: t.lampiranThumb || '', pesan: '', mulai: Date.now() };
  ANTRIAN.push(job);
  // Hasil struk asalnya dibuang dari antrian (isinya sudah ada di t), supaya "Tinjau" tidak bisa mencatat dobel.
  if (t.dariJob) hapusJob(t.dariJob);
  tutupSheet();
  renderAntrian();
  toast(T('⏳ Menyimpan di latar belakang. Silakan lanjut pakai aplikasi.'));
  t.kabarUnggah = p => {
    job.persen = p;
    const el = document.querySelector('[data-persen="' + job.id + '"]');
    if (el) el.textContent = teksUnggah(job);
    const bar = document.querySelector('[data-bar-unggah="' + job.id + '"]');
    if (bar) bar.style.width = p + '%';
  };
  (async () => {
    try {
      const idTrx = await api('simpanTransaksi', t);
      FOTO_TRX[idTrx || t.id] = 'data:image/jpeg;base64,' + t.lampiranData;
      hapusJob(job.id);
      await muat(); // data baru dulu, supaya pesan sisa anggaran menghitung transaksi ini
      if (typeof pesan === 'function') pesan(idTrx); else toast(pesan);
    } catch (e) {
      if (!ANTRIAN.includes(job)) return;
      // Sinyal putus saat mencatat transaksi baru: masuk antrean tertunda seperti biasa (tanpa foto).
      if (!t.id && e.jaringan) {
        hapusJob(job.id);
        simpanTertunda(t, true);
        return;
      }
      job.status = 'gagal';
      job.pesan = pesanError(e);
      renderAntrian();
      if ($('#sheet').hidden && $('#kunci').hidden) bukaLagiSimpan(job);
      else toast(T('Gagal menyimpan {jumlah}: {pesan} Ketuk "Buka" di bawah layar.', { jumlah: rp(t.jumlah), pesan: job.pesan }), true);
    }
  })();
}

/** Membuka lagi form transaksi yang gagal disimpan di latar belakang, beserta pesan errornya. */
function bukaLagiSimpan(job) {
  hapusJob(job.id);
  F = Object.assign(job.t, { galatSimpan: job.pesan });
  bukaSheet(F.id ? T('Ubah Transaksi') : T('Catat Transaksi'), '<div id="form-trx"></div>');
  renderFormTrx();
  toast(T('Gagal menyimpan: {pesan}', { pesan: job.pesan }), true);
}

/** Struk yang gagal karena sesi login / sinyal dibaca ulang. jenis: 'sesi' | 'sinyal'. */
function ulangiStrukTertunda(jenis) {
  ANTRIAN.filter(j => j.status === 'gagal' && j.ulangOtomatis === jenis).forEach(jalankanStruk);
}

/** Lama membaca ("12 dtk") di antrian & form, supaya pengguna tahu prosesnya masih berjalan. */
setInterval(() => {
  document.querySelectorAll('[data-detik]').forEach(el => {
    const job = ANTRIAN.find(j => j.id === Number(el.dataset.detik));
    if (job && job.mulai) el.textContent = T('{n} dtk', { n: Math.round((Date.now() - job.mulai) / 1000) });
  });
}, 1000);

/** Mengisi form transaksi yang sedang terbuka dengan hasil struk. */
function terapkanStruk(job) {
  bacaFieldTrx();
  const h = job.hasil;
  F.tipe = TIPE.KELUAR;
  F.jumlah = h.jumlah;
  if (h.tanggal) F.tanggal = h.tanggal;
  if (h.kategori) F.kategori = h.kategori;
  if (h.catatan) F.catatan = h.catatan;
  F.struk = h;
  if (job.base64) { F.lampiranData = job.base64; F.lampiranThumb = job.thumb; }
  F.strukJob = null;
  F.dariJob = job.id; // dihapus dari antrian setelah transaksinya disimpan
  renderFormTrx();
  if ((h.barang || []).length && !hargaBukuIni()) {
    const f = F;
    muatRiwayatHarga().then(() => { if (F === f && $('#form-trx') && HARGA && HARGA.length) { bacaFieldTrx(); renderFormTrx(); } });
  }
}

function hapusJob(id) {
  const i = ANTRIAN.findIndex(j => j.id === Number(id));
  if (i >= 0) ANTRIAN.splice(i, 1);
  renderAntrian();
}

function getar() {
  try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* abaikan */ }
}

function teksUnggah(j) {
  if (j.persen == null) return T('Menyiapkan foto…');
  return j.persen >= 100 ? T('Menyimpan ke spreadsheet…') : T('Mengunggah foto {persen}%', { persen: j.persen });
}

function renderAntrian() {
  const el = $('#antrian');
  el.hidden = !ANTRIAN.length;
  document.body.classList.toggle('ada-antrian', ANTRIAN.length > 0);
  el.innerHTML = ANTRIAN.map(j => {
    const gambar = j.thumb ? `<img src="${j.thumb}" alt="">` : '<span class="antrian-ikon">🧾</span>';
    let isi, aksi;
    if (j.jenis === 'simpan') {
      const judul = rp(j.t.jumlah) + (j.t.kategori ? ' · ' + esc(namaT(j.t.kategori)) : '');
      if (j.status === 'proses') {
        isi = `<b>${T('Menyimpan {judul}', { judul })} <span class="detik" data-detik="${j.id}"></span></b><small><span data-persen="${j.id}">${teksUnggah(j)}</span> · ${T('boleh lanjut pakai aplikasi')}</small>
          <span class="bar-unggah"><i data-bar-unggah="${j.id}" style="width:${j.persen || 0}%"></i></span>`;
        aksi = `<span class="spinner kecil" aria-label="${T('Sedang menyimpan')}"></span>`;
      } else {
        isi = `<b>❌ ${T('Gagal menyimpan {judul}', { judul })}</b><small>${esc(j.pesan)}</small>`;
        aksi = `<button type="button" class="btn btn-utama kecil" data-aksi="buka-simpan" data-id="${j.id}">${T('Buka')}</button>`;
      }
    } else if (j.status === 'proses') {
      isi = `<b>${T('Membaca struk…')} <span class="detik" data-detik="${j.id}"></span></b><small><span data-tahap="${j.id}">${esc(j.tahap || '')}</span> · ${T('boleh lanjut pakai aplikasi')}</small>`;
      aksi = `<span class="spinner kecil" aria-label="${T('Sedang memproses')}"></span>`;
    } else if (j.status === 'siap') {
      isi = `<b>✅ ${T('Struk siap · {jumlah}', { jumlah: rp(j.hasil.jumlah) })}</b><small>${esc(j.hasil.catatan || namaT(j.hasil.kategori) || T('Ketuk Tinjau untuk menyimpan'))}</small>`;
      aksi = `<button type="button" class="btn btn-utama kecil" data-aksi="tinjau-struk" data-id="${j.id}">${T('Tinjau')}</button>`;
    } else {
      isi = `<b>❌ ${T('Gagal dibaca')}</b><small>${esc(j.pesan)}</small>`;
      aksi = `<button type="button" class="btn btn-hapus kecil" data-aksi="ulangi-struk" data-id="${j.id}">${T('Ulangi')}</button>`;
    }
    const tutup = j.status === 'proses' ? '' : `<button type="button" class="antrian-tutup" data-aksi="buang-struk" data-id="${j.id}" aria-label="${T('Buang')}">✕</button>`;
    return `<div class="antrian-item ${j.status}" role="status">${gambar}<span class="isi">${isi}</span>${aksi}${tutup}</div>`;
  }).join('');
}

/** Ringkasan hasil baca struk tanpa istilah teknis; kalau totalnya beda-beda, tampilkan pilihan. */
function infoStruk(h) {
  const pilihan = h.pilihanJumlah.length > 1 ? `
    <p class="label" style="margin:0 0 6px">${T('Ketuk total yang sesuai struk:')}</p>
    <div class="chips" style="margin-bottom:6px">${h.pilihanJumlah.map(p =>
      `<button type="button" class="chip ${p.jumlah === F.jumlah ? 'aktif' : ''}" data-aksi="f-pilih-jumlah" data-jumlah="${p.jumlah}">${rp(p.jumlah)}</button>`).join('')}</div>` : '';
  const kembar = teksStrukKembar();
  const peringatan = kembar ? `<p class="info-kecil peringatan-kembar">${kembar}</p>` : '';
  return `<div style="margin:-8px 0 16px">${pilihan}<p class="info-kecil" style="text-align:left;margin-top:0">${statusStruk(h)}</p>${peringatan}${tombolPecahStruk(h)}${htmlBarangStruk(h)}</div>`;
}

function statusStruk(h) {
  return h.yakin ? T('✅ Yakin, totalnya terbaca sama beberapa kali.')
    : h.pilihanJumlah.length > 1 ? T('⚠️ Hasil baca berbeda-beda. Cocokkan dengan struk.')
    : T('🔍 Cocokkan sekilas totalnya dengan struk.');
}

/** Peringatan kalau sudah ada pengeluaran dengan nominal & tanggal yang sama (struk mungkin sudah pernah dicatat). */
function teksStrukKembar() {
  const kembar = !F.id && S.data && (S.data.transaksi || []).find(t =>
    t.tipe === TIPE.KELUAR && t.jumlah === F.jumlah && t.tanggal === F.tanggal);
  return kembar ? T('⚠️ Sudah ada {kategori} {jumlah} di tanggal yang sama{catatan}. Pastikan struk ini belum pernah dicatat.', {
    kategori: esc(namaT(kembar.kategori)), jumlah: rp(kembar.jumlah), catatan: kembar.catatan ? ' (' + esc(kembar.catatan) + ')' : '' }) : '';
}

/** Tombol "Pecah jadi N transaksi" kalau struk berisi beberapa kategori yang jumlahnya pas dengan total. */
function tombolPecahStruk(h) {
  return (h.rincian || []).length >= 2 && h.rincian.reduce((a, x) => a + x.jumlah, 0) === F.jumlah && !F.id ? `
    <button type="button" class="tombol-pecah" data-aksi="pecah-struk">
      <span class="ikon-pecah">🧩</span>
      <span class="isi"><b>${T('Pecah jadi {n} transaksi per kategori', { n: h.rincian.length })}</b>
        <small>${h.rincian.map(x => esc(namaT(x.kategori)) + ' ' + rpPendek(x.jumlah)).join(' · ')}</small></span>
      <span class="panah">${svg('maju')}</span>
    </button>` : '';
}

/**
 * kode: kode penautan yang baru dibuat, ditampilkan beserta tombol pembuka Telegram.
 * muatan: isi /start untuk bot (bot bersama: "<ID spreadsheet>_<kode>", supaya bot tahu spreadsheet-nya).
 */
function bukaFormTelegram(kode, muatan = kode) {
  const t = S.data.telegram;
  bukaSheet(T('Bot Telegram'), `
    ${t.bot ? `<a class="baris" href="https://t.me/${esc(t.bot)}" target="_blank" rel="noopener">
      <span class="ikon-bulat">🤖</span>
      <span class="isi"><b>@${esc(t.bot)}</b><small>${T('Buka di Telegram')}</small></span>
      <span class="panah">${svg('maju')}</span>
    </a>` : ''}
    ${kode ? `
      <div class="kartu" style="margin:14px 0;text-align:center;background:var(--primary-soft);border:0">
        <small class="label" style="margin:0">${T('Kode penautan · berlaku 15 menit')}</small>
        <div style="font-size:30px;font-weight:800;letter-spacing:.2em;margin:6px 0 12px">${esc(kode)}</div>
        ${t.bot ? `<a class="btn btn-utama" style="display:block;text-decoration:none" href="https://t.me/${esc(t.bot)}?start=${esc(muatan)}" target="_blank" rel="noopener">${T('Buka Telegram & hubungkan')}</a>` : ''}
        <p class="info-kecil" style="margin-bottom:0;word-break:break-all">${t.bot
          ? T('Atau kirim <b>{perintah}</b> ke bot.', { perintah: '/hubungkan ' + esc(muatan) })
          : T('Kirim <b>{perintah}</b> ke bot.', { perintah: '/hubungkan ' + esc(muatan) })}</p>
      </div>` : ''}
    ${t.pengguna.length ? `<button type="button" class="baris" data-aksi="pengingat-telegram" role="switch" aria-checked="${t.pengingat !== false}">
      <span class="ikon-bulat">🔔</span>
      <span class="isi"><b>${T('Pengingat harian')}</b><small>${T('Tiap pagi ± jam 6: catatan berpengingat & tagihan yang jatuh tempo')}</small></span>
      <span class="saklar ${t.pengingat !== false ? 'nyala' : ''}" aria-hidden="true"></span>
    </button>
    <button type="button" class="baris" data-aksi="rekap-telegram" role="switch" aria-checked="${t.rekap !== false}">
      <span class="ikon-bulat">📊</span>
      <span class="isi"><b>${T('Rekap bulanan')}</b><small>${T('Di awal periode: pemasukan, pengeluaran & kategori terbesar bulan lalu')}</small></span>
      <span class="saklar ${t.rekap !== false ? 'nyala' : ''}" aria-hidden="true"></span>
    </button>` : ''}
    <span class="label" style="margin-top:14px">${T('Akun terhubung ({n})', { n: t.pengguna.length })}</span>
    ${t.pengguna.map(p => `
      <div class="baris">
        <span class="ikon-bulat">👤</span>
        <span class="isi"><b>${esc(p.nama)}</b><small>${esc(p.email)}${p.username ? ' · @' + esc(p.username) : ''}</small></span>
        <button type="button" class="tombol-ikon" data-aksi="putus-telegram" data-id="${esc(p.id)}" aria-label="${T('Putuskan {nama}', { nama: esc(p.nama) })}">✕</button>
      </div>`).join('') || `<p class="info-kecil" style="text-align:left;margin-top:0">${T('Belum ada.')}</p>`}
    ${kode ? '' : `<div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="kode-telegram">${T('Hubungkan akun Telegram saya')}</button></div>`}
    ${t.bersama ? `<p class="info-kecil" style="text-align:left">🔐 ${t.pengguna.length
      ? T('Buku ini dibagikan ke akun bot selama masih ada akun Telegram yang terhubung. Putuskan semua akun untuk mencabutnya.')
      : T('Saat menghubungkan, buku ini dibagikan ke akun bot supaya bot bisa mencatat.')}</p>` : ''}
    <details class="tabel-data">
      <summary>${T('Contoh pesan ke bot')}</summary>
      <ul class="panduan" style="padding-left:20px">
        <li><i>makan bakso 25rb</i></li>
        <li><i>bensin 30rb pakai gopay, parkir 5rb</i></li>
        <li><i>gaji masuk 8jt ke rekening bank</i></li>
        <li><i>setor dana darurat 500rb</i></li>
        <li><i>yang terakhir ubah jadi 30rb</i></li>
        <li><i>pengeluaran bulan ini berapa?</i></li>
        <li>${T('kirim foto struk 📸')}</li>
      </ul>
    </details>`);
}

/**
 * Fitur yang memakai AI Gemini: [ikon, judul, keadaan tanpa AI ('mati' | 'terbatas'), keterangan].
 * Ditampilkan di ⚙️ → Fitur AI dan di ajakan saat memakai fitur AI (ajakAiDulu di app-fitur.js).
 */
const FITUR_AI = () => [
  ['kamera', T('Baca foto struk dengan akurat'), 'terbatas', T('Toko, kategori, tanggal, dan tiap barang terbaca. Tanpa AI hanya nominal & tanggal yang ditebak.')],
  ['laporan', T('Riwayat harga barang'), 'mati', T('Harga tiap barang di struk tercatat, jadi tahu kapan dan di mana lebih murah.')],
  ['ramal', T('Penjelasan laporan'), 'mati', T('Ringkasan periode dalam bahasa sehari-hari, lengkap dengan saran hemat.')],
  ['tas', T('Pendapat AI di "{fitur}"', { fitur: T('Cek beli') }), 'mati', T('Saran sebelum belanja, dengan menimbang keuangan Anda bulan ini.')],
  ['mic', T('Catat dengan suara lebih tepat'), 'terbatas', T('Tanpa AI suara tetap jalan dan hasilnya langsung tampil. Dengan AI, kalimat bebas ikut diperiksa di belakang dan versi AI ditawarkan kalau berbeda.')],
  ['obrolan', T('Bot Telegram yang pintar'), 'mati', T('Kirim pesan suara, tanya "bulan ini habis berapa?", atau ngobrol bebas.')],
];
function daftarFiturAi(aktif) {
  return `<ul class="fitur-ai">${FITUR_AI().map(([ikon, judul, tanpa, ket]) => `
    <li><span class="ik-bulat">${svg(ikon)}</span><span class="isi"><b>${judul}</b><small>${ket}</small></span>
      <em class="status-ai ${aktif ? 'aktif' : tanpa}">${aktif ? T('Aktif') : tanpa === 'mati' ? T('Mati') : T('Terbatas')}</em></li>`).join('')}</ul>`;
}

/**
 * ⚙️ → Fitur AI. ajak = dibuka saat memakai fitur AI (buku belum punya kunci): ada tombol "Lanjut tanpa AI" & "Jangan tampilkan lagi".
 * Cukup satu kunci. Kunci cadangan (dipakai bergiliran saat kuota habis) disembunyikan di bagian lipat.
 */
function bukaFormGemini(ajak) {
  const daftar = S.data.kunciGemini;
  const isian = (label, tombol) => `
    <div class="grup-form">
      <label class="label" for="g-kunci">${label}</label>
      <input class="field" id="g-kunci" type="password" autocomplete="off" placeholder="AIza…">
    </div>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-gemini">${tombol}</button></div>`;
  bukaSheet(ajak ? T('Aktifkan AI, gratis') : T('Fitur AI (Gemini)'), `
    <p style="margin-top:0">${daftar.length
      ? T('AI Gemini <b>aktif untuk seluruh keluarga</b>, termasuk bot Telegram. Fitur di bawah ini sudah bisa dipakai.')
      : T('Dompet Keluarga jadi jauh lebih pintar dengan <b>AI Gemini dari Google</b>. Gratis, sekitar 2 menit, dan cukup sekali untuk seluruh keluarga, termasuk bot Telegram.')}</p>
    ${daftarFiturAi(daftar.length)}
    ${daftar.length ? '' : `<h4 class="sub-laporan">${T('Cara mengaktifkan')}</h4>`}
    ${daftar.length ? `
      <div style="margin-bottom:12px">${daftar.map((k, i) => `
        <div class="baris">
          <span class="ikon-bulat">🔑</span>
          <span class="isi"><b>${i ? T('Kunci cadangan {n}', { n: i }) : T('✅ Kunci aktif')}</b><small>${esc(k)}</small></span>
          <button type="button" class="tombol-ikon" data-aksi="hapus-gemini" data-kunci="${esc(k)}" aria-label="${T('Hapus kunci {n}', { n: i + 1 })}">🗑️</button>
        </div>`).join('')}</div>
      <details class="tabel-data">
        <summary>${T('Tambah kunci cadangan')}</summary>
        <p class="info-kecil" style="text-align:left">${T('Kalau kuota harian satu kunci habis, aplikasi otomatis memakai kunci berikutnya.')}</p>
        ${isian(T('Kunci cadangan'), T('Tambah'))}
      </details>` : `
      <ol class="panduan" style="padding-left:20px;margin-bottom:16px">
        <li>${T('Buka <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> dan masuk dengan akun Google.')}</li>
        <li>${T('Klik <b>Create API key</b>, lalu salin kuncinya.')}</li>
        <li>${T('Tempel di bawah, lalu ketuk Simpan.')}</li>
      </ol>
      ${isian(T('Kunci Gemini'), T('Simpan'))}`}
    <p class="info-kecil" style="text-align:left">${T('Kunci disimpan di spreadsheet keluarga, jadi otomatis dipakai semua anggota, dan <b>bisa dilihat semua anggota</b> yang membuka spreadsheet. Pakai kunci gratis khusus untuk aplikasi ini, jangan kunci yang terhubung ke penagihan (billing).')}</p>
    <p class="info-kecil" style="text-align:left">${T('Yang dikirim ke Gemini hanya yang diperlukan fitur itu (mis. foto struk). Pada kunci gratis, Google dapat memakai isi permintaan untuk meningkatkan layanannya. <a href="privasi.html">Selengkapnya</a>')}</p>
    ${ajak && !daftar.length ? `<div class="aksi-form">
      <button type="button" class="btn btn-kedua" data-aksi="ajak-ai-lanjut">${lanjutTanpaAi ? T('Lanjut tanpa AI') : T('Nanti saja')}</button>
    </div>
    <button type="button" class="tombol-teks" style="display:block;margin:4px auto 0" data-aksi="ajak-ai-tolak">${T('Jangan tampilkan lagi')}</button>` : ''}`);
}

// ---------- Versi penuh (pembayaran) ----------

/**
 * Layar beli versi penuh: transfer manual ke rekening pemilik, foto bukti diunggah dari sini, lalu pemilik menekan
 * Aktifkan di halaman admin (web/admin.html) dan versi penuh terpasang sendiri saat aplikasi dimuat
 * (lihat docs/PEMILIK.md → Versi penuh & pembayaran).
 */
let buktiBayar = null; // data URL JPEG bukti transfer yang dipilih, belum dikirim
/** Kalimat masa gratis sesuai aturan penjualan (jumlah transaksi / periode gajian / mana yang lebih dulu). */
function teksMasaGratis(l) {
  const trx = T('<b>{n} transaksi</b>', { n: l.batas }), per = T('<b>{n} periode gajian</b> pertama', { n: l.batasPeriode });
  const batas = l.aturan === 'periode' ? per : l.aturan === 'keduanya' ? T('{a} atau {b}, mana yang lebih dulu', { a: trx, b: per }) : trx;
  if (l.habis) return T('Masa gratis berlaku untuk {batas}, dan sudah habis. Semua data tetap aman dan tetap bisa dilihat, diubah, dan diunduh.', { batas });
  const posisi = [l.aturan !== 'periode' ? T('{terpakai} transaksi terpakai', { terpakai: l.terpakai }) : '',
    l.aturan !== 'transaksi' ? T('sekarang periode ke-{k}', { k: l.periodeKe }) : ''].filter(Boolean).join(', ');
  return T('Masa gratis berlaku untuk {batas}. Saat ini: {posisi}.', { batas, posisi });
}

/** Gambar QRIS yang sudah dimuat di layar Versi penuh (indeks rekening → data URL), untuk tampilan layar penuh. */
const QRIS_DIMUAT = {};
function bukaFormBayar() {
  const l = S.data && S.data.lisensi;
  if (!l) return;
  if (l.aktif) {
    return bukaSheet(T('Versi penuh'), `
      <p style="margin-top:0">${T('✅ <b>Versi penuh aktif</b> untuk buku ini, tanpa batas transaksi untuk seluruh keluarga, termasuk lewat bot Telegram. Terima kasih sudah mendukung Dompet Keluarga!')}</p>
      <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="tutup-sheet">${T('Tutup')}</button></div>`);
  }
  buktiBayar = null;
  const menunggu = l.permintaan === 'menunggu';
  // Kartu status aktivasi. Status diperiksa sendiri tiap layar ini dibuka, dan tiap 30 detik selama menunggu (lihat perbaruiFormBayar).
  const IKON_STATUS = {
    menunggu: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ditolak: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    nonaktif: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    belum: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  };
  const jenis = ['menunggu', 'ditolak', 'nonaktif'].includes(l.permintaan) ? l.permintaan : 'belum';
  const status = {
    menunggu: { judul: T('Menunggu konfirmasi admin'), isi: T('Bukti transfer sudah terkirim. Versi penuh aktif sendiri setelah dikonfirmasi, tanpa perlu apa-apa.') },
    ditolak: { judul: T('Bukti transfer ditolak'), isi: T('Perbaiki lalu kirim ulang bukti transfernya di bawah.') },
    nonaktif: { judul: T('Versi penuh dinonaktifkan admin'), isi: T('Kirim bukti transfer kalau ingin mengaktifkannya lagi.') },
    belum: { judul: T('Belum mengajukan aktivasi'), isi: T('Sudah transfer dan mengirim bukti dari HP lain? Statusnya diperiksa otomatis setiap layar ini dibuka.') },
  }[jenis];
  const kabar = `
    <section class="status-aktivasi ${jenis}" role="status">
      <div class="sa-kepala">
        <span class="sa-ikon" aria-hidden="true"><svg viewBox="0 0 24 24">${IKON_STATUS[jenis]}</svg></span>
        <span class="sa-judul"><small>${T('Status aktivasi')}</small><b>${status.judul}</b></span>
        <span class="sa-cek" role="status" aria-live="polite"><i aria-hidden="true"></i>${T('Memeriksa…')}</span>
      </div>
      ${jenis === 'ditolak' && l.alasan ? `<div class="sa-alasan"><small>${T('Alasan dari admin')}</small>${esc(l.alasan)}</div>` : ''}
      <p class="sa-ket">${status.isi}</p>
    </section>`;
  // Setiap rekening boleh punya satu QRIS, ditampilkan tepat di bawah rekeningnya (ketuk = layar penuh + Simpan gambar).
  const rekening = (l.rekening || []).map((r, i) => `
        <div class="baris">
          <span class="ikon-bulat">${/dana|ovo|gopay|shopee|linkaja|jago|flip/i.test(r.bank) ? '📱' : '🏦'}</span>
          <span class="isi"><b>${esc(r.bank)}${r.nomor ? ' ' + esc(r.nomor) : ''}</b>${r.atasNama ? `<small>${r.qris
            ? T('a.n. {nama} · pastikan nama ini yang muncul saat scan QRIS', { nama: esc(r.atasNama) })
            : T('a.n. {nama}', { nama: esc(r.atasNama) })}</small>` : ''}</span>
          ${r.nomor ? `<button type="button" class="tombol-teks" data-aksi="salin-rekening" data-nomor="${esc(r.nomor)}">${T('Salin')}</button>` : ''}
        </div>${r.qris ? `
        <div class="kotak-qris" data-rek="${i}" style="text-align:center;margin:4px 0 12px">
          <small style="display:block;color:var(--muted);margin-bottom:6px">${r.nomor ? T('Atau scan QRIS:') : T('Scan QRIS ini:')}</small>
          <!-- Ketuk = QRIS layar penuh; tombol Simpan gambar ada di sana. -->
          <button type="button" class="tombol-qris" data-aksi="lihat-qris" data-rek="${i}" data-nama="QRIS-${esc(r.bank.replace(/[^\w-]+/g, '-'))}.png" hidden
            aria-label="${T('Perbesar QRIS {bank}', { bank: esc(r.bank) })}"><img class="gambar-qris" alt="QRIS ${esc(r.bank)}"></button>
          <div class="memuat-qris info-kecil">${T('Memuat QRIS…')}</div>
        </div>` : ''}`).join('');
  bukaSheet(T('Beli versi penuh'), `${kabar}
    <p style="margin-top:0">${teksMasaGratis(l)}</p>
    <p>${T('Versi penuh: <b>{harga}</b>, sekali bayar untuk selamanya. Tanpa batas transaksi untuk seluruh keluarga di buku ini, termasuk lewat bot Telegram.', { harga: rp(l.harga) })}</p>
    <ol class="panduan" style="padding-left:20px;margin-bottom:16px">
      <li>${(l.rekening || []).length > 1
        ? ((l.rekening || []).every(r => r.nomor)
          ? T('Transfer <b>{harga}</b> ke <b>salah satu</b> rekening berikut:', { harga: rp(l.harga) })
          : T('Bayar <b>{harga}</b> ke <b>salah satu</b> rekening berikut (transfer atau scan QRIS):', { harga: rp(l.harga) }))
        : (l.rekening || []).every(r => r.nomor)
          ? T('Transfer <b>{harga}</b> ke:', { harga: rp(l.harga) })
          : T('Bayar <b>{harga}</b> dengan scan QRIS:', { harga: rp(l.harga) })}${rekening}
      </li>
      <li>${T('Pilih foto atau screenshot bukti transfer, lalu ketuk <b>Kirim bukti</b>.')}
        <label class="btn btn-kedua" style="display:block;margin:8px 0;text-align:center;cursor:pointer">
          <input type="file" id="bukti-bayar" accept="image/*" hidden>${menunggu ? T('📷 Ganti foto bukti') : T('📷 Pilih foto bukti transfer')}
        </label>
        <img id="pratinjau-bukti" alt="" hidden style="display:block;max-width:100%;max-height:240px;margin:0 auto 8px;border-radius:12px">
        <button type="button" class="btn btn-utama" style="display:block;width:100%" data-aksi="kirim-bukti" id="tombol-kirim-bukti" disabled>${T('Kirim bukti')}</button>
      </li>
      <li>${T('Admin mengecek transfernya. Setelah dikonfirmasi, versi penuh <b>aktif sendiri</b> untuk seluruh keluarga saat aplikasi dibuka lagi.')}</li>
    </ol>`);
  jadwalCekBayar();
  document.querySelectorAll('.kotak-qris[data-rek]').forEach(kotak => {
    delete QRIS_DIMUAT[kotak.dataset.rek];
    const gagal = () => { kotak.querySelector('.memuat-qris').textContent = T('QRIS belum bisa dimuat. Pakai rekening di atas, atau coba lagi nanti.'); };
    SERVER.ambilQris(kotak.dataset.rek).then(data => {
      if (!data) return gagal();
      QRIS_DIMUAT[kotak.dataset.rek] = data;
      kotak.querySelector('.gambar-qris').src = data;
      kotak.querySelector('.tombol-qris').hidden = false;
      kotak.querySelector('.memuat-qris').hidden = true;
    }).catch(gagal);
  });
  $('#bukti-bayar').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      buktiBayar = await kecilkanBukti(file);
      const img = $('#pratinjau-bukti');
      img.src = buktiBayar;
      img.hidden = false;
      $('#tombol-kirim-bukti').disabled = false;
    } catch (err) {
      toast(pesanError(err), true);
    }
  });
}

/**
 * Layar Versi penuh baru dibuka: harga, rekening, QRIS, dan status diambil ulang dari bot di belakang layar, lalu
 * layarnya digambar ulang kalau ada yang berubah (kecuali pembeli sudah memilih foto bukti).
 */
async function perbaruiFormBayar() {
  if (DEMO.aktif() || !S.data || !S.data.lisensi) return;
  // Penanda "Memeriksa…" di kartu status selama data terbaru diambil dari admin.
  const tanda = nyala => { const k = document.querySelector('#sheet .status-aktivasi'); if (k) k.classList.toggle('memeriksa', nyala); };
  tanda(true);
  try {
    const l = await SERVER.segarkanLisensi();
    tanda(false);
    if (!l) return;
    const berubah = JSON.stringify(l) !== JSON.stringify(S.data.lisensi);
    S.data.lisensi = l;
    tulisLokal('data', S.data);
    if (!berubah) return jadwalCekBayar();
    render();
    if ($('#sheet').hidden || !$('#bukti-bayar') || buktiBayar) return;
    if (l.aktif) { tutupSheet(); await muat(); return toast(T('Versi penuh aktif. Terima kasih! 🎉')); }
    bukaFormBayar();
  } catch (e) { tanda(false); jadwalCekBayar(); /* tetap memakai data terakhir */ }
}

/** Selama layar Versi penuh terbuka dan bukti transfer menunggu konfirmasi, status diperiksa ulang tiap 30 detik. */
let jedaCekBayar = null;
function jadwalCekBayar() {
  clearTimeout(jedaCekBayar);
  jedaCekBayar = setTimeout(() => {
    if (!$('#sheet').hidden && $('#bukti-bayar') && S.data && S.data.lisensi && S.data.lisensi.permintaan === 'menunggu') perbaruiFormBayar();
  }, 30000);
}

/**
 * Foto / screenshot bukti transfer diperkecil sebelum dikirim, supaya penyimpanan admin tidak cepat penuh, tapi nominal,
 * nama, dan tanggalnya tetap terbaca: sisi terpanjang ±1600 px (screenshot HP tetap tajam), WebP (JPEG kalau browser
 * tidak bisa), mutu diturunkan bertahap sampai ±200 KB. Hasil: data URL.
 */
function kecilkanBukti(file) {
  return new Promise((ok, gagal) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); gagal(new Error(T('Gambar tidak bisa dibuka. Coba foto lain (format JPG/PNG).'))); };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const w = img.naturalWidth, h = img.naturalHeight;
      const gambar = (sisi, mutu) => {
        const k = Math.min(1, sisi / Math.max(w, h));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k));
        c.height = Math.max(1, Math.round(h * k));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; // screenshot PNG transparan tidak berubah hitam
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const webp = c.toDataURL('image/webp', mutu);
        return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', mutu);
      };
      const BATAS = 200 * 1024 * 4 / 3; // ±200 KB (panjang teks base64)
      let hasil = '';
      for (const [sisi, mutu] of [[1600, 0.8], [1600, 0.7], [1400, 0.65], [1200, 0.6], [1000, 0.55]]) {
        hasil = gambar(sisi, mutu);
        if (hasil.length <= BATAS) break;
      }
      ok(hasil);
    };
    img.src = url;
  });
}

/** Mengirim bukti transfer yang dipilih di layar Beli versi penuh. */
async function kirimBuktiBayar(tombol) {
  if (!buktiBayar) return toast(T('Pilih foto bukti transfernya dulu.'), true);
  tombol.disabled = true;
  loading(true);
  try {
    const status = await api('mintaAktivasi', buktiBayar);
    if (status === 'aktif') {
      await muat();
      tutupSheet();
      return toast(T('Versi penuh aktif. Terima kasih! 🎉'));
    }
    S.data.lisensi.permintaan = 'menunggu';
    tulisLokal('data', S.data);
    bukaFormBayar();
    render();
    toast(T('Bukti terkirim ✔ Versi penuh aktif sendiri setelah dikonfirmasi admin.'));
  } catch (e) {
    tombol.disabled = false;
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true);
  } finally {
    loading(false);
  }
}

// ---------- Form dompet ----------

/** Form dompet biasa maupun tabungan (jenis diambil dari w, atau dari parameter untuk yang baru). */
function bukaFormDompet(w, jenis) {
  jenis = w ? w.jenis : jenis || JENIS.DOMPET;
  if (jenis === JENIS.UTANG) {
    // Orang utang-piutang: jumlahnya hanya berubah lewat transaksi, jadi yang bisa diubah cuma nama & jatuh tempo.
    F = { namaLama: w.nama, ikon: w.ikon, jenis, saldoAwal: w.saldoAwal, mutasi: 0, saldoTampil: '' };
    return bukaSheet(T('Ubah {nama}', { nama: w.nama }), `
      <div class="grup-form">
        <label class="label" for="d-nama">${T('Nama orang')}</label>
        <input class="field" id="d-nama" maxlength="40" value="${esc(w.nama)}">
      </div>
      <div class="grup-form">
        <label class="label" for="d-tenggat">${T('Jatuh tempo (opsional)')}</label>
        <input class="field" id="d-tenggat" type="date" value="${esc(w.tenggat)}">
      </div>
      <div class="aksi-form">
        <button type="button" class="btn btn-hapus" data-aksi="hapus-dompet">${T('Hapus')}</button>
        <button type="button" class="btn btn-utama" data-aksi="simpan-dompet">${T('Simpan')}</button>
      </div>
      <p class="info-kecil">${T('Hanya bisa dihapus kalau belum ada transaksinya.')}</p>`);
  }
  const tab = jenis === JENIS.TABUNGAN;
  const aset = jenis === JENIS.ASET;
  const usaha = bukuUsaha();
  const labelNama = tab ? T('Nama tabungan') : aset ? T('Nama aset') : usaha ? T('Nama tempat uang') : T('Nama dompet');
  const saldoTampil = formatAngka(w ? Math.max(0, w.saldo) : 0);
  const emas = aset && w ? infoEmas(w) : null;
  F = {
    modeEmas: aset && (w ? !!emas : true), emas: Object.assign({ platform: 'pegadaian' }, emas),
    namaLama: w ? w.nama : '', ikon: w ? w.ikon : (tab ? '🐷' : aset ? '🪙' : '👛'), jenis, // aset baru dimulai sebagai emas
    saldoAwal: w ? w.saldoAwal : 0, mutasi: w ? w.saldo - w.saldoAwal : 0, saldoTampil,
    // Ikon khusus yang sudah dipilih (bukan ikon umum / ubin merek) tidak ditimpa tebakan dari nama.
    ikonDipilih: !!w && !IKON_UMUM_DOMPET.includes(w.ikon || '') && !(typeof ILUSTRASI !== 'undefined' && ILUSTRASI.namaMerek(w.ikon)),
  };
  const ket = aset
    ? T('Perkiraan nilai jual saat ini. Perbarui sesekali (mis. ikuti harga emas atau nilai reksadana); riwayat transaksi tidak berubah.')
    : !w
      ? (tab ? T('Jumlah yang sudah terkumpul sebelum dicatat di aplikasi ini.') : T('Saldo saat Anda mulai mencatat di aplikasi ini.'))
      : tab ? T('Tidak sama dengan jumlah sebenarnya? Ganti dengan angka sebenarnya, saldo akan disesuaikan tanpa mengubah riwayat transaksi.')
        : T('Tidak sama dengan saldo di rekening/dompet asli? Ganti dengan angka sebenarnya, saldo akan disesuaikan tanpa mengubah riwayat transaksi.');
  const judul = w
    ? (tab ? T('Ubah Tabungan') : aset ? T('Ubah Aset') : usaha ? T('Ubah tempat uang') : T('Ubah Dompet'))
    : (tab ? T('Tambah Tabungan') : aset ? T('Tambah Aset') : usaha ? T('Tambah tempat uang') : T('Tambah Dompet'));
  bukaSheet(judul, `
    ${tab && !w ? chipTemplat(TEMPLAT_TABUNGAN, 'templat-tabungan') : ''}
    <div class="grup-form">
      <label class="label" for="d-nama">${labelNama}</label>
      <input class="field" id="d-nama" maxlength="40" placeholder="${tab ? T('mis. Dana Darurat, Liburan, Umroh') : aset ? T('mis. Emas Pegadaian, Reksadana, Motor') : T('mis. BCA, GoPay, Celengan')}" value="${esc(w ? w.nama : '')}">
    </div>
    ${aset ? htmlFormEmas() : ''}
    <div class="grup-form" id="d-grup-saldo" ${aset && F.modeEmas ? 'hidden' : ''}>
      <label class="label" for="d-saldo">${tab ? T('Terkumpul sekarang') : aset ? T('Nilai sekarang') : T('Saldo sekarang')}</label>
      <input class="field" id="d-saldo" inputmode="numeric" placeholder="0" value="${saldoTampil}">
      <p class="info-kecil" style="text-align:left">${ket}</p>
    </div>
    ${tab ? `
      <div class="grup-form">
        <label class="label" for="d-target">${T('Target (opsional)')}</label>
        <input class="field" id="d-target" inputmode="numeric" placeholder="${T('Tanpa batas')}" value="${formatAngka(w && w.target)}">
        <p class="info-kecil" style="text-align:left">${T('Kosongkan untuk tabungan tanpa batas.')}</p>
      </div>
      <div class="grup-form">
        <label class="label" for="d-tenggat">${T('Ingin tercapai pada (opsional)')}</label>
        <input class="field" id="d-tenggat" type="date" value="${esc(w ? w.tenggat : '')}">
      </div>` : ''}
    <div class="grup-form"><span class="label">${T('Ikon')}</span>${gridIkon(F.ikon, jenis === JENIS.DOMPET)}</div>
    <div class="aksi-form">
      ${w ? `<button type="button" class="btn btn-hapus" data-aksi="hapus-dompet">${T('Hapus')}</button>` : ''}
      <button type="button" class="btn btn-utama" data-aksi="simpan-dompet">${T('Simpan')}</button>
    </div>`);
  if (aset && F.modeEmas) gambarHargaFormEmas(true); // ambil harga hari ini platform terpilih
}

/** Perkiraan kapan target tercapai dari rata-rata setoran 3 bulan terakhir. */
function perkiraanTabungan(w) {
  if (!w.target || w.saldo >= w.target) return '';
  const rata = (S.data.setoranTabungan || {})[w.nama] || 0;
  const sisa = w.target - w.saldo;
  if (rata <= 0) return `<div class="perkiraan-tabungan">🔮 ${T('Belum ada setoran rutin 3 bulan terakhir. Setor sedikit tiap bulan supaya bisa diperkirakan.')}</div>`;
  const bulan = Math.ceil(sisa / rata);
  const d = new Date();
  d.setMonth(d.getMonth() + bulan);
  const kapan = d.toLocaleDateString(LOKAL, { month: 'long', year: 'numeric' });
  const telat = w.tenggat && d.toISOString().slice(0, 10) > w.tenggat;
  return `<div class="perkiraan-tabungan ${telat ? 'telat' : ''}">🔮 ${T('Dengan rata-rata setoran <b>{jumlah}/bulan</b>, target tercapai sekitar <b>{kapan}</b>', { jumlah: rp(rata), kapan })} ${bulan <= 1 ? T('(bulan depan!)') : T('({n} bulan lagi)', { n: bulan })}.${telat ? ' ⚠️ ' + T('Lewat tenggat, perlu setoran lebih besar.') : ''}</div>`;
}

/** Sekali per tabungan: perayaan saat target tercapai. */
function rayakanTabungan(w) {
  if (!w.target || w.saldo < w.target) return;
  const kunci = 'dk_tercapai_' + (S.data.spreadsheetId || '') + '_' + w.nama;
  if (bacaHp(kunci)) return;
  tulisHp(kunci, '1');
  const el = document.createElement('div');
  el.className = 'konfeti';
  el.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.round(Math.random() * 100)}%;--t:${(Math.random() * .6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg">${['🎉', '✨', '💰', '🎊', '⭐'][i % 5]}</i>`).join('');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
  getar();
  toast(T('🎉 Selamat! Target {nama} tercapai!', { nama: namaT(w.nama) }));
}

function bukaTabungan(w) {
  const p = progresTabungan(w);
  setTimeout(() => rayakanTabungan(w), 400);
  bukaSheet(namaT(w.nama), `
    <div class="ringkas-tabungan">
      <span class="ikon-bulat">${ilus(w.ikon)}</span>
      <div><small>${T('Terkumpul')}</small><b>${rp(w.saldo)}</b></div>
    </div>
    ${p.persen !== null ? `<span class="meter" role="meter" aria-label="${esc(w.nama)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.persen}"><i style="width:${p.persen}%"></i></span>` : ''}
    <p class="info-kecil" style="text-align:left;margin:8px 0 ${perkiraanTabungan(w) ? '8px' : '16px'}">${esc(p.teks)}</p>
    ${perkiraanTabungan(w)}
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="tarik-tabungan" data-nama="${esc(w.nama)}">${T('Tarik')}</button>
      <button type="button" class="btn btn-utama" data-aksi="setor-tabungan" data-nama="${esc(w.nama)}">${T('Setor')}</button>
    </div>
    <button type="button" class="tombol-tambah" style="margin-top:12px" data-aksi="edit-dompet" data-nama="${esc(w.nama)}">✏️ ${T('Ubah tabungan')}</button>`);
}

/**
 * Saran anggaran per kategori dari 3 periode terakhir (sebelum periode berjalan): rata-rata × 95%, dibulatkan
 * (kelipatan 50rb kalau ≥ 500rb, selain itu 10rb). Hanya kategori yang terpakai ≥ 2 dari 3 periode.
 */
function saranAnggaran() {
  const per = [];
  let k = periodeSekarang();
  for (let i = 0; i < 3; i++) { k = bulanSebelum(k); per.push(ringkasBulan(k)); }
  const hasil = {};
  S.data.kategori.filter(x => x.tipe === TIPE.KELUAR).forEach(x => {
    const nilai = per.map(r => r.kategori[x.nama] || 0);
    if (nilai.filter(Boolean).length < 2) return;
    const rata = nilai.reduce((a, b) => a + b, 0) / 3;
    const kelipatan = rata >= 500000 ? 50000 : 10000;
    const batas = Math.max(kelipatan, Math.round(rata * 0.95 / kelipatan) * kelipatan);
    hasil[x.nama] = { rata: Math.round(rata), batas };
  });
  return hasil;
}

function bukaFormAnggaran() {
  const daftar = S.data.kategori.filter(k => k.tipe === TIPE.KELUAR);
  const saran = saranAnggaran();
  bukaSheet(T('Anggaran Bulanan'), `
    <p class="info-kecil" style="text-align:left;margin:0 0 8px">${T('Batas belanja per kategori setiap bulan. Kosongkan kategori yang tidak perlu dibatasi.')}
      ${T('Centang <b>📨 Amplop</b> supaya sisa bulan ini menambah anggaran bulan depan (dan kelebihan menguranginya).')}</p>
    ${Object.keys(saran).length ? `<button type="button" class="tombol-pecah" data-aksi="isi-saran-anggaran" style="margin:0 0 12px">
      <span class="ikon-pecah">✨</span><span class="isi"><b>${T('Isi otomatis dari kebiasaan belanja')}</b>
      <small>${T('Berdasarkan rata-rata 3 bulan terakhir · {n} kategori', { n: Object.keys(saran).length })}</small></span></button>` : ''}
    ${daftar.map(k => `
      <div class="baris baris-input">
        <span class="ikon-bulat">${ilus(k.ikon)}</span>
        <span class="isi isi-anggaran"><b>${esc(namaT(k.nama))}</b>
          <span class="opsi-anggaran">${saran[k.nama] ? `<button type="button" class="saran-anggaran" data-aksi="pakai-saran-anggaran" data-nama="${esc(k.nama)}" data-n="${saran[k.nama].batas}" title="${T('Rata-rata 3 bulan: {jumlah}', { jumlah: rp(saran[k.nama].rata) })}">💡 ${T('Saran {jumlah}', { jumlah: rpPendek(saran[k.nama].batas) })}</button>` : ''}
          <label class="amplop"><input type="checkbox" class="input-amplop" data-nama="${esc(k.nama)}" ${k.bawaSisa ? 'checked' : ''}> 📨 ${T('Amplop')}</label></span></span>
        <input class="field input-rp input-anggaran" data-nama="${esc(k.nama)}" inputmode="numeric" placeholder="${T('Tanpa batas')}" aria-label="${T('Anggaran {nama}', { nama: esc(namaT(k.nama)) })}" value="${formatAngka(k.anggaran)}">
      </div>`).join('')}
    <p class="info-kecil" id="total-anggaran"></p>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-anggaran">${T('Simpan')}</button></div>`);
  hitungTotalAnggaran();
}

function hitungTotalAnggaran() {
  const total = Array.from(document.querySelectorAll('.input-anggaran')).reduce((a, el) => a + angka(el.value), 0);
  $('#total-anggaran').textContent = T('Total anggaran per bulan: {jumlah}', { jumlah: rp(total) });
}

// ---------- Kelola kategori ----------

function bukaDaftarKategori(tipe) {
  tipe = tipe || TIPE.KELUAR;
  const usaha = bukuUsaha();
  // Penjualan & Selisih kas dipakai perhitungan buku Usaha, jadi tidak bisa diubah.
  const daftar = S.data.kategori.filter(k => k.tipe === tipe && !(usaha && Object.values(KATEGORI_USAHA).includes(k.nama)));
  bukaSheet(T('Kelola Kategori'), `
    <div class="segmen">
      ${[TIPE.KELUAR, TIPE.MASUK].map(t =>
        `<button type="button" class="${t === tipe ? 'aktif' : ''}" data-aksi="daftar-kategori" data-tipe="${t}">${namaT(t)}</button>`).join('')}
    </div>
    ${daftar.map(k => `
      <button class="baris" data-aksi="edit-kategori" data-nama="${esc(k.nama)}" data-tipe="${esc(k.tipe)}">
        <span class="ikon-bulat">${ilus(k.ikon)}</span>
        <span class="isi"><b>${esc(namaT(k.nama))}</b>${usaha ? (tipe === TIPE.KELUAR ? `<small>${U().stok.includes(k.nama) ? '📦 ' + T('Belanja stok') : T('Biaya||usaha')}</small>` : '') : k.wajib ? `<small>🔒 ${T('Pengeluaran wajib')}</small>` : ''}</span>
        <span class="panah">${svg('maju')}</span>
      </button>`).join('')}
    ${tipe === TIPE.KELUAR && !usaha && !daftar.some(k => k.wajib || k.nama === KATEGORI_NAFKAH) ? `
      <button type="button" class="tombol-pecah" data-aksi="tambah-kategori-nafkah" style="margin-top:12px">
        <span class="ikon-pecah">👪</span><span class="isi"><b>${T('Tambah kategori {nama}', { nama: namaT(KATEGORI_NAFKAH) })}</b>
        <small>${T('Untuk nafkah istri, uang bulanan orang tua, dan pengeluaran wajib lain. Tidak dihitung boros.')}</small></span></button>` : ''}
    <button class="tombol-tambah" data-aksi="tambah-kategori" data-tipe="${tipe}">＋ ${tipe === TIPE.MASUK ? T('Tambah kategori pemasukan') : T('Tambah kategori pengeluaran')}</button>`);
}

/** Kategori bawaan untuk pengeluaran wajib keluarga (lihat KATEGORI_AWAL di db.js). */
const KATEGORI_NAFKAH = 'Nafkah & Orang Tua';

/** awal (opsional, kategori baru): isian awal { nama, ikon, wajib }. */
function bukaFormKategori(k, tipe, awal) {
  F = { namaLama: k ? k.nama : '', tipeLama: k ? k.tipe : tipe, tipe: k ? k.tipe : tipe, ikon: k ? k.ikon : (awal && awal.ikon) || '🏷️' };
  const nama = k ? k.nama : (awal && awal.nama) || '';
  const wajib = k ? k.wajib : !!(awal && awal.wajib);
  bukaSheet(k ? T('Ubah Kategori') : T('Tambah Kategori'), `
    <div class="grup-form">
      <label class="label" for="k-nama">${F.tipe === TIPE.MASUK ? T('Nama kategori pemasukan') : T('Nama kategori pengeluaran')}</label>
      <input class="field" id="k-nama" maxlength="40" placeholder="${T('mis. Jajan Anak')}" value="${esc(nama)}">
    </div>
    ${F.tipe === TIPE.KELUAR && bukuUsaha() ? `<label class="baris" style="cursor:pointer"><input type="checkbox" id="k-stok" ${k && U().stok.includes(k.nama) ? 'checked' : ''}>
      <span class="isi"><b>📦 ${T('Dihitung sebagai belanja stok')}</b><small>${T('Untuk barang atau bahan yang dijual lagi. Kalau tidak dicentang, dihitung sebagai biaya usaha.')}</small></span></label>`
    : F.tipe === TIPE.KELUAR ? `<label class="baris" style="cursor:pointer"><input type="checkbox" id="k-wajib" ${wajib ? 'checked' : ''}>
      <span class="isi"><b>🔒 ${T('Pengeluaran wajib')}</b><small>${T('Mis. nafkah istri, uang bulanan orang tua, cicilan. Tetap tercatat di laporan, tapi tidak dihitung boros.')}</small></span></label>` : ''}
    <div class="grup-form"><span class="label">${T('Ikon')}</span>${gridIkon(F.ikon)}</div>
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="daftar-kategori" data-tipe="${esc(F.tipe)}">${T('Kembali')}</button>
      ${k ? `<button type="button" class="btn btn-hapus" data-aksi="hapus-kategori">${T('Hapus')}</button>` : ''}
      <button type="button" class="btn btn-utama" data-aksi="simpan-kategori">${T('Simpan')}</button>
    </div>`);
}
