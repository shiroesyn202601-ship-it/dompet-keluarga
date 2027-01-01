// Dompet Keluarga · Halaman utama: Beranda, Riwayat, Dompet (aset, zakat, utang, buku, patungan), Laporan, Setup, Lainnya, anggota, cadangan.
// Bagian dari aplikasi (dimuat berurutan di index.html: app.js → app-*.js → muda.js; semua berbagi lingkup global).

// ---------- Halaman: Beranda ----------

/** Tanda per perangkat untuk kartu "Mulai di sini": { undang: 1, tutup: 1 }. */
const tandaTips = () => { try { return JSON.parse(bacaHp('dk_tips')) || {}; } catch (e) { return {}; } };
function tandaiTips(kunci) {
  const t = tandaTips();
  if (t[kunci]) return;
  t[kunci] = 1;
  tulisHp('dk_tips', JSON.stringify(t));
}

/** Daftar langkah pertama untuk pengguna baru. Hilang kalau semua selesai atau ditutup. */
function kartuMulai() {
  const t = tandaTips();
  if (t.tutup || S.data.transaksi.length >= 15) return ''; // pengguna lama tidak perlu panduan
  const langkah = [
    [S.data.transaksi.length > 0, T('Catat transaksi pertama'), T('Ketik saja "bakso 25rb gopay" lalu Enter'), 'tambah-trx', ''],
    [S.data.kategori.some(k => k.anggaran > 0), T('Atur anggaran belanja'), T('Diberi tahu sebelum belanja kebablasan'), 'atur-anggaran', ''],
    [!!t.undang, T('Undang pasangan / keluarga'), T('Catat bersama di satu buku'), 'undang', ''],
    [MODE_APLIKASI, T('Pasang di layar utama HP'), T('Buka cepat seperti aplikasi biasa'), 'tab', 'lainnya'],
  ];
  const sisa = langkah.filter(l => !l[0]).length;
  if (!sisa) return '';
  return `
    <section class="kartu mulai">
      <h3><span>${T('👋 Mulai di sini · {selesai}/{total}', { selesai: langkah.length - sisa, total: langkah.length })}</span>
        <button type="button" data-aksi="tutup-tips" aria-label="${T('Tutup panduan')}">${T('Tutup')}</button></h3>
      ${langkah.map(([selesai, judul, ket, aksi, tab]) => `
        <button class="baris ${selesai ? 'selesai' : ''}" data-aksi="${aksi}"${tab ? ` data-tab="${tab}"` : ''}>
          <span class="ikon-bulat">${selesai ? '✅' : '⬜'}</span>
          <span class="isi"><b>${judul}</b><small>${ket}</small></span>
          <span class="panah">${svg('maju')}</span>
        </button>`).join('')}
    </section>`;
}

/** Ikon mata di kartu saldo (buku Keluarga & Usaha): satu-satunya tombol untuk menyamarkan angka. */
function tombolMata() {
  return `<button type="button" class="tombol-mata" data-aksi="samar" aria-label="${modeSamar() ? T('Tampilkan nominal') : T('Sembunyikan nominal')}" aria-pressed="${modeSamar()}">${modeSamar()
    ? '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="m2 2 20 20"/></svg>'
    : '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-8 10-8 10 8 10 8-3.5 8-10 8-10-8-10-8z"/><circle cx="12" cy="12" r="3"/></svg>'}</button>`;
}

function viewBeranda() {
  const d = S.data;
  const trx = d.transaksi;
  const masuk = total(trx, TIPE.MASUK);
  const keluar = total(trx, TIPE.KELUAR);
  const saldo = dompetBiasa().reduce((a, w) => a + w.saldo, 0);
  const per = pengeluaranPerKategori();
  const urut = Object.keys(per).map(n => ({ ikon: ikonKategori(n, TIPE.KELUAR), nama: namaT(n), nilai: per[n] })).sort((a, b) => b.nilai - a.nilai);
  const nama = namaPendek(d.user);

  return `
    <div class="kepala">
      <div class="sapa">
        <span class="avatar-bungkus"><button type="button" class="avatar-tombol" data-aksi="ganti-avatar" aria-label="${T('Ganti avatar')}">${htmlAvatar(d.user)}</button>${typeof chipStreak === 'function' ? chipStreak() : ''}</span>
        <div style="min-width:0"><small>${T('Halo,')}</small><h1>${esc(nama)}</h1></div>
      </div>
      <div class="kepala-kanan">${pemilihBulan(true)}<button type="button" class="tombol-ikon tombol-cari" data-aksi="cari-global" aria-label="${T('Cari transaksi, catatan & fitur')}">${svg('cari')}</button><button type="button" class="tombol-ikon tombol-cari" data-aksi="tab" data-tab="lainnya" aria-label="${T('Pengaturan')}">${svg('gear')}</button></div>
    </div>

    <section class="kartu kartu-saldo">
      <div class="atas-saldo">
        <small>${T('Total saldo dompet')}</small>
        <button type="button" class="chip-buku-saldo" data-aksi="buku" aria-label="${T('Buku keuangan: {nama}. Ketuk untuk ganti buku', { nama: esc(namaT(d.namaBuku) || T('Buku')) })}">
          <svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>
          <span>${esc(namaT(d.namaBuku) || T('Buku'))}</span>
          <svg class="ik panah-buku" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
      </div>
      <div class="baris-saldo">
        <div class="besar" data-gulir="saldo-beranda" data-nilai="${saldo}">${rpBesar(saldo)}</div>
        ${tombolMata()}
      </div>
      <button type="button" class="ringkas" data-aksi="ringkas-periode" aria-label="${T('Rincian periode ini')}">
        <div><span class="panah-bulat masuk" aria-hidden="true">↓</span><span><small>${T('Pemasukan')}</small><b>${rp(masuk)}</b></span></div>
        <div><span class="panah-bulat keluar" aria-hidden="true">↑</span><span><small>${T('Pengeluaran')} ${lencanaBanding()}</small><b>${rp(keluar)}</b></span></div>
      </button>
      ${barisSisaAman() || `<div class="selisih">${T('Selisih {bulan}: <b>{jumlah}</b>', { bulan: esc(namaBulan(S.bulan)), jumlah: rp(masuk - keluar) })}</div>`}
    </section>

    ${typeof barisInsight === 'function' ? barisInsight() : ''}
    ${aksiCepat()}
    ${bagianSekaliKetuk()}

    ${kartuDinamis()}

    <div class="bento">${tileAnggaran(per)}${tileTabungan()}</div>

    <h2 class="judul-bagian">${T('Pengeluaran per kategori')} ${urut.length > 5 ? `<button data-aksi="tab" data-tab="laporan">${T('Semua')}</button>` : ''}</h2>
    <section class="kartu">
      ${urut.length ? barBerperingkat(urut.slice(0, 5)) : kosong('🧾', T('Belum ada pengeluaran bulan ini.'))}
    </section>

    <h2 class="judul-bagian">${T('Transaksi terakhir')} ${trx.length ? `<button data-aksi="tab" data-tab="riwayat">${T('Lihat semua')}</button>` : ''}</h2>
    <section class="kartu" style="padding:4px 18px">
      ${trx.length ? trx.slice(0, 5).map(itemTrx).join('') : kosong('✍️', T('Belum ada transaksi. Ketuk tombol ＋ untuk mencatat.'))}
    </section>`;
}

/** Lencana kecil di samping "Pengeluaran": ▼12% (lebih hemat) / ▲8% dibanding periode lalu di hari yang sama. */
function lencanaBanding() {
  const p = S.data.pembanding;
  if (!p || !p.lalu || S.bulan !== S.data.bulan) return '';
  const persen = Math.round((p.ini - p.lalu) / p.lalu * 100);
  if (Math.abs(persen) < 3) return '';
  return `<span class="lencana-banding ${persen < 0 ? 'hemat' : 'boros'}">${persen < 0 ? '▼' : '▲'}${Math.abs(persen)}%</span>`;
}

/** Ketuk Pemasukan/Pengeluaran di kartu saldo: selisih + perbandingan dengan periode lalu. */
function bukaRingkasPeriode() {
  const trx = S.data.transaksi;
  const masuk = total(trx, TIPE.MASUK), keluar = total(trx, TIPE.KELUAR);
  const baris = (label, nilai, tebal) => `<div class="baris-rincian"><span>${label}</span>${tebal ? `<b>${nilai}</b>` : `<span>${nilai}</span>`}</div>`;
  bukaSheet(namaBulan(S.bulan), `
    ${baris(T('Pemasukan'), rp(masuk))}
    ${baris(T('− Pengeluaran'), rp(keluar))}
    ${baris(T('= Selisih'), rp(masuk - keluar), true)}
    ${barisPembanding()}
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="tab" data-tab="riwayat">${T('Riwayat')}</button>
      <button type="button" class="btn btn-utama" data-aksi="tab" data-tab="laporan">${T('Lihat laporan')}</button>
    </div>`);
}

/**
 * Pintasan di bawah kartu saldo, bisa diatur per HP (⚙️ di ujung baris). Catat & Dompet tidak perlu di sini:
 * sudah ada tombol ＋ dan tab Dompet di bawah layar. [ikon, label, aksi, atribut tambahan, tersedia?]
 */
const PINTASAN = {
  struk: ['kamera', T('Foto struk'), 'cepat-struk'],
  suara: ['mic', T('Suara'), 'cepat-suara', '', () => !!PengenalSuara],
  transfer: ['transfer', T('Transfer'), 'cepat-transfer'],
  catatan: ['kalender', T('Catatan'), 'kalender'],
  sholat: ['masjid', T('Sholat'), 'sholat'],
  anggaran: ['target', T('Anggaran'), 'atur-anggaran'],
  tabungan: ['celengan', T('Tabungan'), 'tambah-tabungan'],
  utang: ['tangan', T('Utang'), 'tambah-utang'],
  rutin: ['tagihan', T('Tagihan'), 'kelola-rutin'],
  catat: ['plus', T('Catat'), 'tambah-trx'],
  banding: ['banding', T('Bandingkan'), 'bandingkan'],
};
const PINTASAN_AWAL = ['struk', 'suara', 'transfer', 'catatan', 'sholat'];
const MAKS_PINTASAN = 5;
const pintasanAda = k => PINTASAN[k] && (!PINTASAN[k][4] || PINTASAN[k][4]());
function pintasanDipilih() {
  let p = null;
  try { p = JSON.parse(bacaHp('dk_pintasan')); } catch (e) { /* abaikan */ }
  return (Array.isArray(p) ? p : PINTASAN_AWAL).filter(pintasanAda).slice(0, MAKS_PINTASAN);
}
/** 5 pintasan pilihan tampil lebih dulu; pintasan lain tetap ada sesudahnya, terlihat dengan geser ke samping (tanpa scrollbar). */
function aksiCepat() {
  const dipilih = pintasanDipilih();
  const urut = dipilih.concat(Object.keys(PINTASAN).filter(k => pintasanAda(k) && !dipilih.includes(k)));
  return `<div class="aksi-cepat">
    <div class="aksi-cepat-geser">${urut.map(k => { const [ikon, label, aksi] = PINTASAN[k];
      return `<button data-aksi="${aksi}"><span class="kotak">${svg(ikon)}</span>${label}</button>`; }).join('')}</div>
    <button data-aksi="atur-pintasan" class="atur-pintasan" aria-label="${T('Atur pintasan')}"><span class="kotak">${svg('pensil')}</span>${T('Atur||pintasan')}</button>
  </div>`;
}
function isiAturPintasan() {
  const dipilih = pintasanDipilih();
  return `
    <p style="margin-top:0">${T('Pilih sampai {n} pintasan yang tampil di Beranda. Urutannya mengikuti urutan Anda memilih. Pintasan lain tetap ada, geser ke samping untuk melihatnya.', { n: MAKS_PINTASAN })}</p>
    <div class="grid-pilih">${Object.keys(PINTASAN).filter(pintasanAda).map(k => {
      const i = dipilih.indexOf(k);
      return `<button type="button" class="pilihan ${i >= 0 ? 'aktif' : ''}" data-aksi="pilih-pintasan" data-k="${k}" aria-pressed="${i >= 0}">
        <span class="ikon-pintasan">${svg(PINTASAN[k][0])}${i >= 0 ? `<i class="urutan">${i + 1}</i>` : ''}</span>${PINTASAN[k][1]}</button>`; }).join('')}</div>
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="pintasan-awal">${T('Kembalikan semula')}</button>
      <button type="button" class="btn btn-utama" data-aksi="tutup-sheet">${T('Selesai')}</button>
    </div>`;
}
function bukaAturPintasan() {
  bukaSheet(T('Atur Pintasan'), `<div id="atur-pintasan">${isiAturPintasan()}</div>`);
}
function simpanPintasan(daftar) {
  tulisHp('dk_pintasan', daftar ? JSON.stringify(daftar) : null);
  if ($('#atur-pintasan')) $('#atur-pintasan').innerHTML = isiAturPintasan();
  if (S.tab === 'beranda') render();
}

/**
 * Kartu yang muncul menurut keadaan (tagihan jatuh tempo, panduan awal, saran rutin, aktivitas keluarga).
 * Paling banyak dua sekaligus, menurut urutan pentingnya, supaya Beranda tidak menumpuk.
 */
const MAKS_KARTU_DINAMIS = 2;
function kartuDinamis() {
  return [kartuTagihan, kartuMulai, kartuSaranRutin, kartuAktivitasBaru, window.kartuGaya, window.kartuTantangan]
    .filter(f => typeof f === 'function') // kartuGaya & kartuTantangan ada di muda.js
    .map(f => f()).filter(h => h && h.trim()).slice(0, MAKS_KARTU_DINAMIS).join('');
}

// ---------- Halaman: Riwayat ----------

// Filter Riwayat. rentang 'periode' = data periode yang sedang dilihat (sudah dimuat);
// selain itu transaksi dibaca dari spreadsheet saat dibutuhkan (S.cariData).
const FILTER_KOSONG = { rentang: 'periode', dari: '', sampai: '', kategori: '', dompet: '', oleh: '', lampiran: false,
  daftar: false }; // daftar: true = dibuka dari Laporan, tampil sebagai daftar walau pilihan terakhir kalender (selama filter kategorinya aktif)
const PILIHAN_RENTANG = [['periode', T('Periode ini')], ['3bulan', T('3 bulan terakhir')], ['tahun', T('Tahun ini')], ['semua', T('Semua waktu')], ['kustom', T('Pilih tanggal')]];

function tanggalIso(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/** { dari, sampai } untuk filter rentang, atau null kalau cukup data periode yang sudah dimuat. */
function rentangFilter() {
  const f = S.filter;
  if (f.rentang === 'periode') return null;
  if (f.rentang === '3bulan') { const d = new Date(); d.setMonth(d.getMonth() - 3); return { dari: tanggalIso(d), sampai: hariIni() }; }
  if (f.rentang === 'tahun') return { dari: hariIni().slice(0, 4) + '-01-01', sampai: hariIni() };
  if (f.rentang === 'kustom') return { dari: f.dari, sampai: f.sampai };
  return { dari: '', sampai: '' };
}

function labelRentang() {
  const f = S.filter;
  if (f.rentang === 'kustom') return [f.dari, f.sampai].map(t => (t ? tanggalPendek(t) : '…')).join(' – ');
  return (PILIHAN_RENTANG.find(p => p[0] === f.rentang) || [])[1];
}

/** Transaksi untuk Riwayat sesuai rentang; null = sedang dimuat dari spreadsheet. */
function sumberRiwayat() {
  const r = rentangFilter();
  if (!r) return S.data.transaksi;
  const kunci = r.dari + '|' + r.sampai;
  if (S.cariData && S.cariData.kunci === kunci) return S.cariData.memuat ? null : S.cariData.transaksi;
  S.cariData = { kunci, memuat: true, transaksi: [] };
  api('cariTransaksi', r.dari, r.sampai).then(daftar => {
    if (!S.cariData || S.cariData.kunci !== kunci) return;
    S.cariData = { kunci, transaksi: daftar };
    if (S.tab === 'riwayat') render();
  }, e => {
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(e.jaringan ? T('Pencarian lintas bulan butuh sinyal.') : pesanError(e), true);
    S.filter = Object.assign({}, S.filter, { rentang: 'periode' });
    S.cariData = null;
    if (S.tab === 'riwayat') render();
  });
  return null;
}

function viewRiwayat() {
  if (bukuUsaha()) return viewRiwayatUsaha();
  const f = S.filter;
  const sumber = sumberRiwayat();
  const q = S.cari.toLowerCase();
  const trx = (sumber || []).filter(t =>
    (S.filterTipe === 'Semua' || t.tipe === S.filterTipe) &&
    (!f.kategori || t.kategori === f.kategori) &&
    (!f.dompet || t.dompet === f.dompet || t.dompetTujuan === f.dompet) &&
    (!f.oleh || t.oleh === f.oleh) &&
    (!f.lampiran || t.lampiran) &&
    (!q || [t.kategori, t.catatan, t.dompet, t.dompetTujuan, String(t.jumlah)].join(' ').toLowerCase().includes(q))
  );

  const grup = {};
  trx.slice(0, S.batasRiwayat).forEach(t => (grup[t.tanggal] = grup[t.tanggal] || []).push(t));

  const isi = Object.keys(grup).sort().reverse().map(tgl => {
    const daftar = grup[tgl];
    const bersih = total(daftar, TIPE.MASUK) - total(daftar, TIPE.KELUAR);
    return `<div class="grup-tanggal"><span>${esc(labelTanggal(tgl))}</span><span>${bersih ? rp(bersih) : ''}</span></div>
      <section class="kartu" style="padding:4px 16px">${daftar.map(itemTrx).join('')}</section>`;
  }).join('');

  // Ringkasan hasil, mis. "berapa total jajan kopi tahun ini" — muncul kalau sedang mencari/memfilter.
  S.trxTampil = trx.slice(0, S.batasRiwayat);
  const menyaring = q || f.rentang !== 'periode' || f.kategori || f.dompet || f.oleh || f.lampiran || S.filterTipe !== 'Semua';
  const kalender = S.modeRiwayat === 'kalender' && !(f.daftar && f.kategori) && f.rentang === 'periode' && !S.pilih;
  const ringkas = menyaring && trx.length ? `<p class="ringkas-cari">${T('{n} transaksi', { n: trx.length })}
    ${total(trx, TIPE.KELUAR) ? ` · ${T('Keluar||uang')} <b>${rp(total(trx, TIPE.KELUAR))}</b>` : ''}
    ${total(trx, TIPE.MASUK) ? ` · ${T('Masuk||uang')} <b>${rp(total(trx, TIPE.MASUK))}</b>` : ''}</p>` : '';
  const lagi = trx.length > S.batasRiwayat
    ? `<button class="tombol-tambah" data-aksi="riwayat-lagi">${T('Tampilkan lebih banyak ({n} lagi)', { n: trx.length - S.batasRiwayat })}</button>` : '';
  const chipFilter = [
    f.kategori && ['kategori', '🏷️ ' + namaT(f.kategori)],
    f.dompet && ['dompet', '👛 ' + namaT(f.dompet)],
    f.oleh && ['oleh', '👤 ' + namaPendek(f.oleh)],
  ].filter(Boolean);
  const jumlahFilter = chipFilter.length + (f.rentang !== 'periode' ? 1 : 0);

  return `
    <div class="kepala"><h1>${T('Riwayat')}</h1><div class="kepala-kanan">${f.rentang === 'periode' ? `<button type="button" class="tombol-ikon ${kalender ? 'aktif' : ''}" data-aksi="mode-riwayat" aria-pressed="${kalender}" aria-label="${kalender ? T('Tampilkan sebagai daftar') : T('Tampilkan sebagai kalender')}">${svg('kalender')}</button>` : ''}${f.rentang === 'periode' ? pemilihBulan()
      : `<button class="chip aktif" data-aksi="hapus-filter" data-k="rentang" aria-label="${T('Kembali ke periode ini')}">📅 ${esc(labelRentang())} ✕</button>`}</div></div>
    <input class="cari" id="cari" type="search" placeholder="${T('Cari catatan, kategori, nominal…')}" value="${esc(S.cari)}">
    <div class="chips">
      <button class="chip ${jumlahFilter ? 'aktif' : ''}" data-aksi="buka-filter">⚙︎ ${T('Filter')}${jumlahFilter ? ' (' + jumlahFilter + ')' : ''}</button>
      ${['Semua', TIPE.KELUAR, TIPE.MASUK, TIPE.TRANSFER].map(t =>
        `<button class="chip ${S.filterTipe === t ? 'aktif' : ''}" data-aksi="filter-tipe" data-tipe="${t}">${t === 'Semua' ? T('Semua') : namaT(t)}</button>`).join('')}
      <button class="chip ${f.lampiran ? 'aktif' : ''}" data-aksi="filter-lampiran" aria-pressed="${!!f.lampiran}">📎 ${T('Ada lampiran')}</button>
    </div>
    ${chipFilter.length ? `<div class="chips">${chipFilter.map(([k, l]) =>
      `<button class="chip aktif" data-aksi="hapus-filter" data-k="${k}">${esc(l)} ✕</button>`).join('')}</div>` : ''}
    <div id="hasil-riwayat">${sumber === null
      ? KERANGKA_DAFTAR
      : kalender ? htmlKalenderRiwayat(trx)
      : ringkas + (isi || kosong('🔍', T('Tidak ada transaksi yang cocok.'))) + lagi}</div>
    ${barPilih()}`;
}

function bukaFilter() {
  const f = S.filter;
  F = { rentang: f.rentang };
  const daftar = (S.cariData && S.cariData.transaksi) || S.data.transaksi;
  const anggota = Array.from(new Set([S.data.user].concat(daftar.map(t => t.oleh)).filter(Boolean)));
  const pilih = (id, label, kosongLabel, opsi, nilai) => `
    <div class="grup-form">
      <label class="label" for="${id}">${label}</label>
      <select class="field" id="${id}"><option value="">${kosongLabel}</option>${opsi.map(([v, l]) =>
        `<option value="${esc(v)}" ${v === nilai ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    </div>`;
  const namaKategori = Array.from(new Set(S.data.kategori.map(k => k.nama)));
  bukaSheet(T('Filter Riwayat'), `
    <span class="label">${T('Rentang waktu')}</span>
    <div class="chips" style="flex-wrap:wrap">${PILIHAN_RENTANG.map(([k, l]) =>
      `<button type="button" class="chip ${f.rentang === k ? 'aktif' : ''}" data-aksi="pilih-rentang" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="dua-kolom" id="filter-kustom" ${f.rentang === 'kustom' ? '' : 'hidden'}>
      <div class="grup-form"><label class="label" for="fl-dari">${T('Dari')}</label><input class="field" id="fl-dari" type="date" value="${esc(f.dari)}"></div>
      <div class="grup-form"><label class="label" for="fl-sampai">${T('Sampai')}</label><input class="field" id="fl-sampai" type="date" value="${esc(f.sampai)}"></div>
    </div>
    ${pilih('fl-kategori', T('Kategori'), T('Semua kategori'), namaKategori.map(n => [n, namaT(n)]), f.kategori)}
    ${pilih('fl-dompet', T('Dompet'), T('Semua dompet'), S.data.dompet.map(w => [w.nama, emojiIkon(w.ikon) + ' ' + namaT(w.nama)]), f.dompet)}
    ${anggota.length > 1 ? pilih('fl-oleh', T('Dicatat oleh'), T('Semua anggota'), anggota.map(e => [e, namaPendek(e)]), f.oleh) : ''}
    <div class="aksi-form">
      <button type="button" class="btn btn-hapus" data-aksi="reset-filter">${T('Reset')}</button>
      <button type="button" class="btn btn-utama" data-aksi="terapkan-filter">${T('Terapkan')}</button>
    </div>`);
}

// ---------- Halaman: Dompet ----------

function viewDompet() {
  const dompet = dompetBiasa();
  const tabungan = daftarTabungan();
  const saldo = dompet.reduce((a, w) => a + w.saldo, 0);
  const totalTabungan = tabungan.reduce((a, w) => a + w.saldo, 0);
  return `
    <div class="kepala"><h1>${T('Dompet & Tabungan')}</h1></div>
    <section class="kartu kartu-saldo">
      <small>${T('Total saldo dompet')}</small>
      <div class="besar" style="margin-bottom:0" data-gulir="saldo-dompet" data-nilai="${saldo}">${rpBesar(saldo)}</div>
      ${tabungan.length ? `<div class="selisih">${T('🐷 Total tabungan: <b>{jumlah}</b>', { jumlah: rp(totalTabungan) })}</div>` : ''}
    </section>

    <h2 class="judul-bagian">${T('Dompet||jamak')}</h2>
    ${typeof deretKartuDompet === 'function' ? deretKartuDompet(dompet) : `<section class="kartu" style="padding:4px 16px">
      ${dompet.map(w => `
        <button class="baris" data-aksi="edit-dompet" data-nama="${esc(w.nama)}">
          <span class="ikon-bulat">${ilus(w.ikon)}</span>
          <span class="isi"><b>${esc(namaT(w.nama))}</b></span>
          <b class="nominal ${w.saldo < 0 ? 'minus' : ''}">${rp(w.saldo)}</b>
        </button>`).join('') || kosong('👛', T('Belum ada dompet.'))}
    </section>`}
    ${dompet.length ? `<p class="info-kecil" style="margin-top:8px">${T('Saldo tidak cocok dengan aslinya? Ketuk dompetnya, lalu ganti angka saldo sekarang.')}</p>` : ''}
    <button class="tombol-tambah" data-aksi="tambah-dompet">${T('＋ Tambah dompet')}</button>

    <h2 class="judul-bagian">${T('Tabungan')}</h2>
    ${tabungan.length
      ? `<section class="kartu" style="padding:4px 16px">${tabungan.map(itemTabungan).join('')}</section>`
      : `<section class="kartu">${kosong('🐷', T('Belum ada tabungan. Buat tabungan dengan target (mis. dana darurat, liburan) atau tanpa batas.'))}</section>`}
    <button class="tombol-tambah" data-aksi="tambah-tabungan">${T('＋ Tambah tabungan')}</button>

    ${bagianUtang()}

    ${bagianAset()}`;
}

// ---------- Aset & kekayaan bersih ----------

/** Kekayaan bersih = dompet + tabungan + aset + piutang − utang. */
function hitungKekayaan() {
  const jumlah = daftar => daftar.reduce((a, w) => a + w.saldo, 0);
  const utang = daftarUtang();
  const r = {
    dompet: jumlah(dompetBiasa()),
    tabungan: jumlah(daftarTabungan()),
    aset: daftarAset().reduce((a, w) => a + nilaiAset(w), 0),
    piutang: utang.filter(w => w.saldo > 0).reduce((a, w) => a + w.saldo, 0),
    utang: utang.filter(w => w.saldo < 0).reduce((a, w) => a - w.saldo, 0),
  };
  r.bersih = r.dompet + r.tabungan + r.aset + r.piutang - r.utang;
  return r;
}

function bagianAset() {
  const k = hitungKekayaan();
  const baris = (label, nilai, minus) => nilai ? `<div class="baris-rincian"><span>${label}</span><span>${minus ? '−' : ''}${rp(nilai)}</span></div>` : '';
  return `
    <h2 class="judul-bagian">${T('Aset & Kekayaan Bersih')}</h2>
    <section class="kartu">
      <small class="label" style="margin:0">${T('Kekayaan bersih')}</small>
      <div class="kekayaan ${k.bersih < 0 ? 'minus' : ''}">${rp(k.bersih)}</div>
      ${baris(T('👛 Dompet'), k.dompet)}${baris(T('🐷 Tabungan'), k.tabungan)}${baris(T('💎 Aset'), k.aset)}
      ${baris(T('🤝 Piutang (orang berutang ke Anda)'), k.piutang)}${baris(T('🤝 Utang Anda'), k.utang, true)}
      <p class="info-kecil" style="text-align:left">${T('Semua yang dimiliki dikurangi utang. Nilai emas mengikuti harga hari ini; aset lain diperbarui manual.')}</p>
    </section>
    ${daftarAset().length ? `<section class="kartu" style="padding:4px 16px">${daftarAset().map(w => {
      const e = infoEmas(w);
      return `
      <button class="baris" data-aksi="${e ? 'lihat-emas' : 'edit-dompet'}" data-nama="${esc(w.nama)}">
        <span class="ikon-bulat">${ilus(w.ikon)}</span>
        <span class="isi"><b>${esc(w.nama)}</b><small>${e ? esc(formatGram(e.gram) + ' · ' + namaPlatformEmas(e.platform)) : T('Ketuk untuk memperbarui nilai')}</small></span>
        <b class="nominal">${rp(nilaiAset(w))}</b>
      </button>`; }).join('')}</section>` : ''}${perbaruiHargaEmasNanti()}
    <button class="tombol-tambah" data-aksi="tambah-aset">${T('＋ Tambah aset (emas, reksadana, properti…)')}</button>
    <button class="tombol-tambah" style="margin-top:10px" data-aksi="buka-zakat">${T('🕌 Hitung zakat')}</button>`;
}

// ---------- Kalkulator zakat ----------

const NISAB_EMAS_GRAM = 85;
const KADAR_ZAKAT = 0.025;

/**
 * Perkiraan zakat dari data yang ada. Maal: harta (dompet + tabungan + aset + piutang − utang) ≥ nisab 85 g emas.
 * Penghasilan: pemasukan periode ini ≥ nisab/12 (pendapat yang umum dipakai di Indonesia). Haul tidak diperiksa.
 */
/** Sumber harga emas zakat: id platform (harga beli otomatis, sama dengan aset emas) atau 'manual' (diisi sendiri). */
const sumberHargaZakat = () => bacaHp('dk_zakat_sumber') || (bacaHp('dk_harga_emas') ? 'manual' : 'antam');
function bukaZakat(sudahDimuat) {
  const sumber = sumberHargaZakat();
  const otomatis = sumber !== 'manual' && !!platformEmas(sumber)[2];
  const hEmas = otomatis ? cacheHargaEmas()[sumber] : null;
  const hargaEmas = otomatis ? (hEmas && hEmas.beli) || 0 : Number(bacaHp('dk_harga_emas')) || 0;
  const memuat = otomatis && !sudahDimuat && navigator.onLine && kapanDiambil(hEmas) !== hariIni();
  const k = hitungKekayaan();
  const harta = k.bersih;
  const masuk = total(S.data.transaksi, TIPE.MASUK);
  const nisab = hargaEmas * NISAB_EMAS_GRAM;
  const maal = hargaEmas && harta >= nisab ? Math.round(harta * KADAR_ZAKAT) : 0;
  const penghasilan = hargaEmas && masuk >= nisab / 12 ? Math.round(masuk * KADAR_ZAKAT) : 0;
  const hasil = (judul, dasar, batas, zakat, jenis) => `
    <section class="kartu" style="margin:12px 0 0">
      <h3 style="margin-bottom:6px">${judul}</h3>
      <div class="baris-rincian"><span>${jenis === 'maal' ? T('Harta bersih saat ini') : T('Pemasukan {bulan}', { bulan: esc(namaBulan(S.bulan)) })}</span><span>${rp(dasar)}</span></div>
      <div class="baris-rincian"><span>${jenis === 'maal' ? T('Nisab ({gram} g emas)', { gram: NISAB_EMAS_GRAM }) : T('Nisab per bulan')}
        <button type="button" class="info-nisab" data-aksi="info-nisab" data-id="nisab-${jenis}" aria-expanded="false" aria-controls="nisab-${jenis}" aria-label="${T('Dasar perhitungan nisab')}">
          <svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5v.01"/></svg></button></span>
        <span>${hargaEmas ? rp(Math.round(batas)) : '—'}</span></div>
      <div class="ket-nisab" id="nisab-${jenis}" hidden>${jenis === 'maal' ? `
        <p>${T('Nisab zakat maal adalah {gram} gram emas. Dasarnya hadis: "Tidak ada kewajiban zakat atasmu (pada emas) hingga engkau memiliki 20 dinar" (HR. Abu Dawud). 1 dinar = 4,25 gram emas, jadi 20 dinar = 85 gram. Ukuran ini juga dipakai BAZNAS.', { gram: NISAB_EMAS_GRAM })}</p>
        <p class="rumus">${hargaEmas ? T('{gram} gram × {harga} = {nisab}', { gram: NISAB_EMAS_GRAM, harga: rp(hargaEmas), nisab: rp(Math.round(batas)) }) : T('Isi harga emas dulu untuk melihat hitungannya.')}</p>
        <p>${T('Zakat 2,5% wajib bila harta bersih (dompet, tabungan, aset, dan piutang dikurangi utang) mencapai nisab dan sudah dimiliki selama 1 tahun hijriah (haul).')}</p>` : `
        <p>${T('Nisab zakat penghasilan disamakan dengan nisab emas, {gram} gram per tahun, mengikuti Fatwa MUI No. 3 Tahun 2003 dan ketentuan BAZNAS. Karena penghasilan diterima tiap bulan, nisabnya dibagi 12.', { gram: NISAB_EMAS_GRAM })}</p>
        <p class="rumus">${hargaEmas ? T('{gram} gram × {harga} ÷ 12 = {nisab}', { gram: NISAB_EMAS_GRAM, harga: rp(hargaEmas), nisab: rp(Math.round(batas)) }) : T('Isi harga emas dulu untuk melihat hitungannya.')}</p>
        <p>${T('Zakat 2,5% dari pemasukan bulan ini wajib bila pemasukan mencapai nisab per bulan.')}</p>`}
        <p class="sumber-harga">${hargaEmas ? T('Sumber: {sumber}, harga beli per gram.', { sumber: esc(otomatis ? keteranganHargaEmas(hEmas, sumber) : T('Harga diisi sendiri')) }) : ''}</p>
      </div>
      <div class="baris-rincian"><span><b>${T('Zakat 2,5%')}</b></span><b>${!hargaEmas ? T('Isi harga emas') : zakat ? rp(zakat) : T('Belum wajib')}</b></div>
      ${zakat ? `<button type="button" class="tombol-tambah" style="margin-top:10px" data-aksi="catat-zakat" data-jumlah="${zakat}" data-jenis="${jenis}">${T('Catat pembayaran {jumlah}', { jumlah: rp(zakat) })}</button>` : ''}
    </section>`;
  bukaSheet(T('Kalkulator Zakat'), `
    <div class="grup-form">
      <label class="label" for="z-sumber">${T('Harga emas per gram')}</label>
      <select class="field" id="z-sumber">${PLATFORM_EMAS.filter(p => p[2]).map(p =>
        `<option value="${p[0]}" ${sumber === p[0] ? 'selected' : ''}>${T('Otomatis · {platform}', { platform: esc(p[1]) })}</option>`).join('')}
        <option value="manual" ${otomatis ? '' : 'selected'}>${T('Isi sendiri')}</option></select>
    </div>
    ${otomatis ? `
      <div class="kotak-harga-emas">
        <div class="baris-rincian"><span>${T('Harga beli /gram')}</span><b>${hargaEmas ? rp(hargaEmas) : memuat ? T('Mengambil…') : '—'}</b></div>
        <small>${hargaEmas ? esc(keteranganHargaEmas(hEmas, sumber)) : memuat ? T('Mengambil harga hari ini…') : T('Harga {platform} belum bisa diambil. Coba lagi nanti.', { platform: namaPlatformEmas(sumber) })}</small>
      </div>
      <div class="aksi-form" style="margin-top:0"><button type="button" class="btn btn-kedua" style="flex:1" data-aksi="perbarui-harga-zakat" ${memuat ? 'disabled' : ''}>${T('🔄 Perbarui harga')}</button></div>` : `
      <div class="grup-form">
        <input class="field input-rp" id="z-emas" inputmode="numeric" aria-label="${T('Harga emas per gram (Rp)')}" placeholder="${T('mis. 1.500.000')}" value="${formatAngka(hargaEmas)}">
        <p class="info-kecil" style="text-align:left">${T('Lihat harga emas hari ini (mis. di situs Antam), lalu ketuk Hitung. Disimpan di HP ini.')}</p>
      </div>
      <div class="aksi-form" style="margin-top:0"><button type="button" class="btn btn-hapus" style="flex:1" data-aksi="hitung-zakat">${T('Hitung')}</button></div>`}
    ${hasil(T('💰 Zakat maal (harta)'), harta, nisab, maal, 'maal')}
    ${hasil(T('💼 Zakat penghasilan'), masuk, nisab / 12, penghasilan, 'penghasilan')}
    <p class="info-kecil" style="text-align:left">${T('Ini perkiraan. Zakat maal juga mensyaratkan harta sudah dimiliki selama 1 tahun (haul). Untuk kepastian, tanyakan ke lembaga amil zakat atau ustadz.')}</p>`);
  // Harga hari ini diambil sekali saat lembar dibuka (sudahDimuat mencegah lembar membuka ulang dirinya terus-menerus).
  if (memuat) muatHargaEmas([sumber]).finally(() => { if ($('#z-sumber') && sumberHargaZakat() === sumber) bukaZakat(true); });
}

// ---------- Templat cepat (tabungan & tagihan rutin) ----------

const TEMPLAT_TABUNGAN = [['🛡️', T('Dana Darurat')], ['🕌', T('Lebaran & THR')], ['🕋', T('Umroh / Haji')], ['🏖️', T('Liburan')],
  ['🎓', T('Pendidikan Anak')], ['🏠', T('DP Rumah')], ['💍', T('Pernikahan')], ['🏍️', T('Kendaraan')]];
const TEMPLAT_RUTIN = [['💡', T('Listrik PLN'), TIPE.KELUAR], ['📶', T('Internet / WiFi'), TIPE.KELUAR], ['🎯', T('Arisan'), TIPE.KELUAR],
  ['🏍️', T('Cicilan motor'), TIPE.KELUAR], ['🎓', T('SPP sekolah'), TIPE.KELUAR], ['🛡️', T('BPJS Kesehatan'), TIPE.KELUAR],
  ['📱', T('Pulsa & kuota'), TIPE.KELUAR], ['💼', T('Gaji||templat'), TIPE.MASUK]];

function chipTemplat(daftar, aksi) {
  return `<div class="chips" aria-label="${T('Templat')}">${daftar.map((t, i) =>
    `<button type="button" class="chip" data-aksi="${aksi}" data-i="${i}">${t[0]} ${esc(t[1])}</button>`).join('')}</div>`;
}

// ---------- Utang & piutang ----------

/** Teks status satu orang. saldo > 0: dia berutang ke kita; < 0: kita berutang ke dia. */
function statusUtang(w) {
  if (!w.saldo) return T('✅ Lunas');
  const teks = w.saldo > 0 ? T('Berutang ke Anda {jumlah}', { jumlah: rp(w.saldo) }) : T('Anda berutang {jumlah}', { jumlah: rp(-w.saldo) });
  return teks + (w.tenggat ? ' · ' + labelJatuhTempo(w.tenggat).replace(/ · .*$/, '') : '');
}

function itemUtang(w) {
  return `
    <button class="baris" data-aksi="buka-utang" data-nama="${esc(w.nama)}">
      <span class="ikon-bulat">${ilus(w.ikon)}</span>
      <span class="isi"><b>${esc(w.nama)}</b><small class="${w.saldo && w.tenggat && selisihHari(w.tenggat) < 0 ? 'terlambat' : ''}">${esc(statusUtang(w))}</small></span>
      <b class="nominal ${w.saldo < 0 ? 'minus' : ''}">${w.saldo ? rp(Math.abs(w.saldo)) : ''}</b>
    </button>`;
}

function bagianUtang() {
  const semua = daftarUtang();
  const aktif = semua.filter(w => w.saldo);
  const lunas = semua.filter(w => !w.saldo);
  const piutang = aktif.filter(w => w.saldo > 0).reduce((a, w) => a + w.saldo, 0);
  const utang = aktif.filter(w => w.saldo < 0).reduce((a, w) => a - w.saldo, 0);
  return `
    <h2 class="judul-bagian">${T('Utang & Piutang')}</h2>
    ${aktif.length ? `
      <div class="kpi">
        <div class="tile"><small>${T('Orang berutang ke Anda')}</small><b>${rp(piutang)}</b></div>
        <div class="tile"><small>${T('Anda berutang')}</small><b>${rp(utang)}</b></div>
      </div>
      <section class="kartu" style="padding:4px 16px">${aktif.map(itemUtang).join('')}</section>`
    : `<section class="kartu">${kosong('🤝', T('Tidak ada utang-piutang. Catat saat meminjamkan atau meminjam uang, supaya tidak lupa.'))}</section>`}
    ${lunas.length ? `
      <details class="tabel-data"><summary>${T('Sudah lunas ({n})', { n: lunas.length })}</summary>
        <section class="kartu" style="padding:4px 16px">${lunas.map(itemUtang).join('')}</section></details>` : ''}
    <button class="tombol-tambah" data-aksi="tambah-utang">${T('＋ Catat utang / piutang')}</button>`;
}

/** Form pinjaman baru (atau tambahan pinjaman ke orang yang sama). */
function bukaFormUtang(nama, arah) {
  const pertama = dompetBiasa()[0];
  F = { utang: true, arah: arah || 'piutang', nama: nama || '', dompet: pertama ? pertama.nama : '', jumlah: 0, tanggal: hariIni(), tenggat: '', catatan: '' };
  bukaSheet(nama ? T('Pinjaman · {nama}', { nama }) : T('Catat Utang / Piutang'), '<div id="form-utang"></div>');
  renderFormUtang();
}

function renderFormUtang() {
  const keOrang = F.arah === 'piutang';
  $('#form-utang').innerHTML = `
    <div class="segmen">
      <button type="button" class="${keOrang ? 'aktif' : ''}" data-aksi="u-arah" data-arah="piutang">${T('Saya meminjamkan')}</button>
      <button type="button" class="${keOrang ? '' : 'aktif'}" data-aksi="u-arah" data-arah="utang">${T('Saya meminjam')}</button>
    </div>
    <div class="grup-form">
      <label class="label" for="u-nama">${keOrang ? T('Dipinjamkan ke') : T('Pinjam dari')}</label>
      <input class="field" id="u-nama" maxlength="40" list="u-daftar" placeholder="${T('Nama orang, mis. Budi')}" value="${esc(F.nama)}">
      <datalist id="u-daftar">${daftarUtang().map(w => `<option value="${esc(w.nama)}">`).join('')}</datalist>
    </div>
    <label class="input-jumlah">
      <span>Rp</span>
      <input id="u-jumlah" class="input-rp" inputmode="numeric" autocomplete="off" placeholder="0" value="${formatAngka(F.jumlah)}">
    </label>
    <div class="grup-form">
      <span class="label">${keOrang ? T('Uangnya keluar dari') : T('Uangnya masuk ke')}</span>
      <div class="grid-pilih">${dompetBiasa().map(w =>
        `<button type="button" class="pilihan ${w.nama === F.dompet ? 'aktif' : ''}" data-aksi="u-dompet" data-nama="${esc(w.nama)}"><span>${ilus(w.ikon)}</span>${esc(namaT(w.nama))}</button>`).join('')}</div>
    </div>
    <div class="grup-form">
      <label class="label" for="u-tanggal">${T('Tanggal')}</label>
      ${inputTanggal('u-tanggal', F.tanggal)}
    </div>
    <div class="grup-form">
      <label class="label" for="u-tenggat">${T('Jatuh tempo (opsional)')}</label>
      <input class="field" id="u-tenggat" type="date" value="${esc(F.tenggat)}">
      <p class="info-kecil" style="text-align:left">${T('Diingatkan di Beranda menjelang tanggal ini.')}</p>
    </div>
    <div class="grup-form">
      <label class="label" for="u-catatan">${T('Catatan (opsional)')}</label>
      <input class="field" id="u-catatan" maxlength="500" placeholder="${T('mis. untuk bayar kos')}" value="${esc(F.catatan)}">
    </div>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-utang">${T('Simpan')}</button></div>
    <p class="info-kecil">${T('Pinjam-meminjam tidak dihitung sebagai pemasukan atau pengeluaran.')}</p>`;
}

function bacaFormUtang() {
  F.nama = $('#u-nama').value.trim();
  F.jumlah = angka($('#u-jumlah').value);
  F.tanggal = $('#u-tanggal').value;
  F.tenggat = $('#u-tenggat').value;
  F.catatan = $('#u-catatan').value;
}

// ---------- Beberapa buku keuangan ----------

const TEMPLAT_BUKU = [T('Pribadi'), T('Orang Tua'), T('Arisan||buku'), T('Kos / Kontrakan')];

function bukaDaftarBuku() {
  const daftar = S.data.buku || [];
  bukaSheet(T('Buku Keuangan'), `
    ${tombolCekUndangan()}
    <p class="info-kecil" style="text-align:left;margin:0 0 8px">${T('Tiap buku punya dompet, kategori, dan catatan sendiri (spreadsheet terpisah), dan bisa dibagikan ke orang yang berbeda. Mis. buku Keluarga dengan pasangan, buku Usaha dengan karyawan.')}</p>
    ${daftar.map(b => `
      <div class="kartu-buku ${b.aktif ? 'aktif' : ''}">
        <div class="baris">
          <button type="button" class="isi tombol-buku" data-aksi="pindah-buku" data-id="${esc(b.id)}" ${b.aktif ? 'disabled' : ''}>
            <span class="ikon-bulat">${/(^| - )deleted$/i.test(b.nama) ? '🗑️' : b.jenis === JENIS_BUKU.USAHA ? '🏪' : '📒'}</span>
            <span><b>${esc(namaT(b.nama))} ${b.jenis ? `<span class="lencana-jenis ${b.jenis === JENIS_BUKU.USAHA ? 'usaha' : ''}">${b.jenis === JENIS_BUKU.USAHA ? T('Usaha||judul') : T('Keluarga||jenis buku')}</span>` : ''}</b><small>${b.aktif ? T('✅ Sedang dibuka') : /(^| - )deleted$/i.test(b.nama) ? T('Sudah dihapus pemiliknya') : T('Ketuk untuk membuka')}</small></span>
          </button>
          <span class="slot-hapus" data-buku-hapus="${esc(b.id)}"></span>
        </div>
        <button type="button" class="anggota-buku" data-aksi="anggota-buku" data-id="${esc(b.id)}">
          <span class="ringkas-anggota" data-buku-anggota="${esc(b.id)}">${T('👥 Memuat siapa saja yang bisa mencatat…')}</span>
          <span class="undang-buku">${T('＋ Undang')}</span>
        </button>
      </div>`).join('')}
    <button type="button" class="tombol-tambah" style="margin:16px 0 4px" data-aksi="buku-baru">${T('＋ Buat buku baru')}</button>
    <p class="info-kecil" style="text-align:left">${T('🗑️ Hapus buku hanya bisa oleh pemiliknya: buku hilang dari daftar, dan spreadsheet-nya di Google Drive diberi nama "… - deleted" (datanya tidak hilang). ✕ pada buku milik orang lain hanya menghapusnya dari daftar Anda. Buku yang sedang dibuka tidak bisa dihapus, pindah ke buku lain dulu.')}</p>`);
  muatRingkasAnggota(daftar);
}

/** Kartu "Cek undangan": membuka daftar spreadsheet yang dibagikan orang lain ke akun ini. */
function tombolCekUndangan() {
  return `<button type="button" class="kartu-undangan" data-aksi="cek-undangan">
      <span class="ikon-bulat">📩</span>
      <span class="isi"><b>${T('Diundang ke buku orang lain?')}</b><small>${T('Cek undangan, lalu pilih satu atau beberapa buku')}</small></span>
      <span class="panah">${svg('maju')}</span>
    </button>`;
}

/**
 * Ringkasan anggota tiap buku ("👑 Anda · Rina, Budi"), dimuat bersamaan setelah lembar terbuka.
 * Sekalian menentukan tombol di kanan: 🗑️ Hapus buku (pemilik) atau ✕ Keluarkan dari daftar (bukan pemilik).
 */
function muatRingkasAnggota(daftar) {
  const saya = String(GOOGLE.email() || '').toLowerCase();
  daftar.forEach(async b => {
    const el = () => document.querySelector(`[data-buku-anggota="${CSS.escape(b.id)}"]`);
    const slot = () => document.querySelector(`[data-buku-hapus="${CSS.escape(b.id)}"]`);
    let teks, milikSaya = null;
    try {
      const anggota = await api('daftarAnggota', b.aktif ? '' : b.id);
      const nama = a => (a.email.toLowerCase() === saya ? T('Anda') : (a.nama || a.email).split(/[ @]/)[0]);
      const pemilik = anggota.find(a => a.peran === 'owner');
      milikSaya = !!pemilik && pemilik.email.toLowerCase() === saya;
      const lain = anggota.filter(a => a !== pemilik).map(nama);
      teks = (pemilik ? '👑 ' + nama(pemilik) : '👥') + (lain.length ? ' · ' + lain.join(', ') : '')
        + (anggota.length > 1 ? ' ' + T('({n} orang)', { n: anggota.length }) : ' · ' + T('belum dibagikan'));
    } catch (e) {
      if (e instanceof GOOGLE.PerluMasuk) return;
      teks = T('👥 Daftar anggota tidak bisa dimuat');
    }
    if (el()) el().textContent = teks;
    if (!slot() || b.aktif) return;
    slot().innerHTML = milikSaya
      ? `<button type="button" class="tombol-ikon" data-aksi="hapus-buku" data-id="${esc(b.id)}" aria-label="${T('Hapus buku {nama}', { nama: esc(b.nama) })}">🗑️</button>`
      : `<button type="button" class="tombol-ikon" data-aksi="lupakan-buku" data-id="${esc(b.id)}" aria-label="${T('Hapus {nama} dari daftar Anda', { nama: esc(b.nama) })}">✕</button>`;
  });
}

/** Setelah "Cek undangan" menambah beberapa buku sekaligus: pilih mana yang dibuka dulu. */
function bukaPilihBukuUndangan(buku) {
  bukaSheet(T('Buka buku yang mana?'), `
    <p class="info-kecil" style="text-align:left;margin:0 0 8px">${T('{n} buku sudah masuk ke daftar Anda. Pilih yang mau dibuka sekarang; yang lain bisa dibuka kapan saja dari ⚙️ Pengaturan → Buku keuangan.', { n: buku.length })}</p>
    ${buku.map(b => `
      <button type="button" class="baris" data-aksi="buka-undangan" data-id="${esc(b.id)}" data-nama="${esc(b.nama)}">
        <span class="ikon-bulat">📒</span>
        <span class="isi"><b>${esc(b.nama)}</b><small>${T('Ketuk untuk membuka')}</small></span>
        <span class="panah">${svg('maju')}</span>
      </button>`).join('')}`);
}

/** Setelah pindah/buat buku: semua yang terkait buku lama dibuang, lalu muat ulang. */
async function gantiBuku(fungsi, args, pesan) {
  loading(true);
  try {
    await api(fungsi, ...args);
    S.bulan = '';
    S.cariData = null;
    S.filter = Object.assign({}, FILTER_KOSONG);
    S.tab = 'beranda';
    letakLaporan = null;
    await muatDariAwal();
    toast(pesan);
  } catch (e) {
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true);
  } finally {
    loading(false);
  }
}

// ---------- Patungan ----------

/** dari: isian form transaksi yang sedang dibuka (total, kategori, dompet, tanggal, catatan). */
function bukaFormPatungan(dari) {
  const pertama = dompetBiasa()[0];
  F = Object.assign({ patungan: true, total: 0, kategori: '', dompet: pertama ? pertama.nama : '', tanggal: hariIni(), catatan: '' }, dari,
    { patungan: true, ikut: true, peserta: [] });
  bukaSheet(T('Patungan'), '<div id="form-patungan"></div>');
  renderFormPatungan();
}

/** Bagian rata; sisa pembulatan masuk ke bagian kita (atau orang pertama kalau kita tidak ikut). */
function bagiRata() {
  const orang = F.peserta.length + (F.ikut ? 1 : 0);
  if (!orang) return;
  const per = Math.floor(F.total / orang);
  F.peserta.forEach(p => { p.jumlah = per; });
  if (!F.ikut && F.peserta.length) F.peserta[0].jumlah += F.total - per * orang;
}

const bagianSaya = () => (F.ikut ? F.total - F.peserta.reduce((a, p) => a + p.jumlah, 0) : 0);

function renderFormPatungan() {
  const kenal = daftarUtang().map(w => w.nama).filter(n => !F.peserta.some(p => p.nama.toLowerCase() === n.toLowerCase()));
  const saya = bagianSaya();
  const selisih = F.total - F.peserta.reduce((a, p) => a + p.jumlah, 0) - (F.ikut ? saya : 0);
  $('#form-patungan').innerHTML = `
    <p class="info-kecil" style="text-align:left;margin:0 0 12px">${T('Anda membayar dulu. Bagian Anda dicatat sebagai pengeluaran, bagian orang lain jadi <b>piutang</b> (bisa ditagih lewat WhatsApp dari tab Dompet).')}</p>
    <label class="input-jumlah"><span>Rp</span>
      <input id="p-total" class="input-rp" inputmode="numeric" autocomplete="off" placeholder="${T('Total tagihan')}" value="${formatAngka(F.total)}"></label>
    <div class="grup-form">
      <label class="label" for="p-catatan">${T('Untuk apa')}</label>
      <input class="field" id="p-catatan" maxlength="200" placeholder="${T('mis. Makan bareng di Solaria')}" value="${esc(F.catatan)}">
    </div>
    <div class="grup-form">
      <span class="label">${T('Siapa saja yang ikut?')}</span>
      ${F.peserta.map((p, i) => `
        <div class="baris baris-input">
          <span class="ikon-bulat">👤</span>
          <span class="isi"><b>${esc(p.nama)}</b></span>
          <input class="field input-rp input-bagian" data-i="${i}" inputmode="numeric" aria-label="${T('Bagian {nama}', { nama: esc(p.nama) })}" value="${formatAngka(p.jumlah)}">
          <button type="button" class="hapus-peserta" data-aksi="p-hapus" data-i="${i}" aria-label="${T('Hapus {nama}', { nama: esc(p.nama) })}">✕</button>
        </div>`).join('')}
      <div class="salin" style="margin-top:8px">
        <input class="field" id="p-nama" maxlength="40" list="p-kenal" placeholder="${T('Nama teman, lalu Tambah')}">
        <datalist id="p-kenal">${kenal.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <button type="button" class="btn btn-hapus" data-aksi="p-tambah">${T('Tambah')}</button>
      </div>
      <label class="amplop" style="margin-top:10px"><input type="checkbox" id="p-ikut" data-aksi="p-ikut" ${F.ikut ? 'checked' : ''}> ${T('Saya juga ikut menanggung')}</label>
      ${F.peserta.length ? `<p class="info-kecil" style="text-align:left">
        ${F.ikut ? `${T('Bagian Anda: <b>{jumlah}</b>', { jumlah: rp(saya) })} · ` : ''}<button type="button" class="tombol-teks" style="padding:0;font-size:12px" data-aksi="p-rata">${T('Bagi rata lagi')}</button>
        ${saya < 0 || (!F.ikut && selisih) ? `<br>${T('⚠️ Jumlah bagian belum sama dengan total.')}` : ''}</p>` : ''}
    </div>
    ${F.ikut ? `
      <div class="grup-form">
        <label class="label" for="p-kategori">${T('Kategori bagian Anda')}</label>
        <select class="field" id="p-kategori">${S.data.kategori.filter(k => k.tipe === TIPE.KELUAR).map(k =>
          `<option value="${esc(k.nama)}" ${k.nama === F.kategori ? 'selected' : ''}>${esc(k.ikon + ' ' + namaT(k.nama))}</option>`).join('')}</select>
      </div>` : ''}
    <div class="grup-form">
      <label class="label" for="p-dompet">${T('Dibayar dari')}</label>
      <select class="field" id="p-dompet">${dompetBiasa().map(w =>
        `<option value="${esc(w.nama)}" ${w.nama === F.dompet ? 'selected' : ''}>${esc(emojiIkon(w.ikon) + ' ' + namaT(w.nama))}</option>`).join('')}</select>
    </div>
    <div class="grup-form">
      <label class="label" for="p-tanggal">${T('Tanggal')}</label>
      ${inputTanggal('p-tanggal', F.tanggal)}
    </div>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="simpan-patungan">${T('Simpan patungan')}</button></div>`;
}

function bacaFormPatungan() {
  const totalBaru = angka($('#p-total').value);
  F.catatan = $('#p-catatan').value;
  F.tanggal = $('#p-tanggal').value;
  F.dompet = $('#p-dompet').value;
  if ($('#p-kategori')) F.kategori = $('#p-kategori').value;
  document.querySelectorAll('.input-bagian').forEach(i => { F.peserta[Number(i.dataset.i)].jumlah = angka(i.value); });
  if (totalBaru !== F.total) { F.total = totalBaru; bagiRata(); } // total berubah → bagi rata ulang
}

/** Ringkasan satu orang: pelunasan, tambah pinjaman, ingatkan lewat WhatsApp. */
function bukaUtang(w) {
  const dia = w.saldo > 0;
  const pesanWa = w.tenggat
    ? T('Halo {nama}, mau mengingatkan pinjaman {jumlah} (jatuh tempo {tanggal}). Terima kasih 🙏', { nama: w.nama, jumlah: rp(w.saldo), tanggal: tanggalPendek(w.tenggat) })
    : T('Halo {nama}, mau mengingatkan pinjaman {jumlah}. Terima kasih 🙏', { nama: w.nama, jumlah: rp(w.saldo) });
  bukaSheet(w.nama, `
    <div class="ringkas-tabungan">
      <span class="ikon-bulat">${ilus(w.ikon)}</span>
      <div><small>${w.saldo ? (dia ? T('Berutang ke Anda') : T('Anda berutang')) : T('Status')}</small><b>${w.saldo ? rp(Math.abs(w.saldo)) : T('✅ Lunas')}</b></div>
    </div>
    ${w.tenggat && w.saldo ? `<p class="info-kecil" style="text-align:left;margin:8px 0 0">${T('Jatuh tempo: {tanggal}', { tanggal: esc(labelJatuhTempo(w.tenggat)) })}</p>` : ''}
    ${w.saldo ? `
      <div class="aksi-form">
        <button type="button" class="btn btn-utama" data-aksi="lunasi-utang" data-nama="${esc(w.nama)}">${dia ? T('Terima pembayaran') : T('Bayar utang')}</button>
      </div>` : ''}
    ${dia ? `<a class="tombol-tambah" style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="https://wa.me/?text=${encodeURIComponent(pesanWa)}" target="_blank" rel="noopener">${T('💬 Ingatkan lewat WhatsApp')}</a>` : ''}
    <button type="button" class="tombol-tambah" style="margin-top:12px" data-aksi="tambah-utang" data-nama="${esc(w.nama)}" data-arah="${w.saldo < 0 ? 'utang' : 'piutang'}">${T('＋ Tambah pinjaman')}</button>
    <button type="button" class="tombol-tambah" style="margin-top:12px" data-aksi="edit-dompet" data-nama="${esc(w.nama)}">${T('✏️ Ubah nama / jatuh tempo')}</button>
    <p class="info-kecil">${T('Riwayatnya bisa dicari di tab Riwayat dengan mengetik "{nama}".', { nama: esc(w.nama) })}</p>`);
}

function tanggalPendek(s) {
  return keTanggal(s).toLocaleDateString(LOKAL, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "Hari ini · Kamis, 5 November 2026" (juga Kemarin / Besok) untuk keterangan di bawah isian tanggal. */
function keteranganHari(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return '';
  const selisih = Math.round((keTanggal(s) - keTanggal(hariIni())) / 864e5);
  const dekat = { '-1': T('Kemarin'), 0: T('Hari ini'), 1: T('Besok') }[selisih];
  const lengkap = keTanggal(s).toLocaleDateString(LOKAL, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return (dekat ? dekat + ' · ' : '') + lengkap;
}

/** Isian tanggal dengan tombol ‹ › (hari sebelumnya / berikutnya) dan nama hari di bawahnya. */
function inputTanggal(id, nilai) {
  const tombol = (geser, label, ikon) =>
    `<button type="button" class="geser-tanggal" data-aksi="geser-tanggal" data-untuk="${id}" data-geser="${geser}" aria-label="${label}">${ikon}</button>`;
  return `<div class="input-tanggal">
      ${tombol(-1, T('Hari sebelumnya'), svg('kembali'))}
      <input class="field" id="${id}" type="date" value="${esc(nilai)}" aria-describedby="${id}-hari">
      ${tombol(1, T('Hari berikutnya'), svg('maju'))}
    </div>
    <p class="hari-tanggal" id="${id}-hari">${esc(keteranganHari(nilai))}</p>`;
}
function perbaruiHari(input) {
  const ket = document.getElementById(input.id + '-hari');
  if (ket) ket.textContent = keteranganHari(input.value);
}

/** Progres tabungan: { persen, teks }. Tanpa target → persen null. */
function progresTabungan(w) {
  if (!w.target) return { persen: null, teks: T('Tanpa target') };
  const persen = Math.max(0, Math.min(100, Math.floor(w.saldo / w.target * 100)));
  if (w.saldo >= w.target) return { persen: 100, teks: T('🎉 Target {jumlah} tercapai', { jumlah: rp(w.target) }) };
  const sisa = w.target - w.saldo;
  let teks = T('{persen}% dari {target} · kurang {sisa}', { persen, target: rp(w.target), sisa: rp(sisa) });
  if (w.tenggat) {
    if (w.tenggat < hariIni()) {
      teks += ' · ' + T('⚠️ lewat tenggat {tanggal}', { tanggal: tanggalPendek(w.tenggat) });
    } else {
      const [y1, m1] = hariIni().split('-').map(Number);
      const [y2, m2] = w.tenggat.split('-').map(Number);
      const bulanLagi = Math.max(1, (y2 - y1) * 12 + (m2 - m1));
      teks += ' · ' + T('{jumlah}/bulan s.d. {tanggal}', { jumlah: rp(Math.ceil(sisa / bulanLagi)), tanggal: tanggalPendek(w.tenggat) });
    }
  }
  return { persen, teks };
}

function itemTabungan(w) {
  const p = progresTabungan(w);
  return `
    <button class="baris" data-aksi="buka-tabungan" data-nama="${esc(w.nama)}">
      <span class="ikon-bulat">${ilus(w.ikon)}</span>
      <span class="isi"><b>${esc(w.nama)}</b>
        ${p.persen !== null ? `<span class="meter" role="meter" aria-label="${esc(w.nama)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.persen}"><i style="width:${p.persen}%"></i></span>` : ''}
        <small>${esc(p.teks)}</small></span>
      <b class="nominal">${rp(w.saldo)}</b>
    </button>`;
}

// ---------- Halaman: Laporan ----------

const NAMA_BULAN_PENDEK = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString(LOKAL, { month: 'short' }));
const RINGKAS_KOSONG = { masuk: 0, keluar: 0, ditabung: 0, kategori: {}, oleh: {} };
const ringkasBulan = k => S.data.bulanan[k] || RINGKAS_KOSONG;

/** Kunci periode digeser n bulan: geserPeriode('2026-01', -1) → '2025-12'. */
function geserPeriode(k, n) {
  const d = keTanggal(k);
  d.setMonth(d.getMonth() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function bulanSebelum(k) { return geserPeriode(k, -1); }
function tahunLaluDari(k) { return geserPeriode(k, -12); }
function adaIsi(x) { return !!(x.masuk || x.keluar); }

/**
 * Pembanding pengeluaran yang adil. Untuk periode berjalan: kedua periode dihitung sampai hari ke-N yang sama
 * (dari S.data.setara); periode yang sudah selesai: dibanding penuh. mode: 'lalu' (periode sebelumnya) | 'tahun'.
 * → { kini: { keluar, kategori }, lalu: { keluar, kategori }, bulanLalu, sebagian, hariKe }
 */
function bandingPeriode(pilih, mode) {
  const st = S.data.setara;
  if (st && st.bulan === pilih) {
    const b = mode === 'tahun' ? st.tahunLalu : st.lalu;
    return { kini: st.ini, lalu: b, bulanLalu: b.bulan, sebagian: true, hariKe: st.hariKe };
  }
  const bulanLalu = mode === 'tahun' ? tahunLaluDari(pilih) : bulanSebelum(pilih);
  return { kini: ringkasBulan(pilih), lalu: ringkasBulan(bulanLalu), bulanLalu, sebagian: false };
}

const tahunBerjalan = () => Number(periodeSekarang().slice(0, 4));
/**
 * Periode yang dilihat di Laporan. Dengan tanggal gajian selain 1, awal Januari masih masuk periode Desember tahun lalu,
 * jadi S.tahun (tahun kalender) tidak boleh melewati tahun periode berjalan: dulu Laporan melompat ke Desember tahun depan.
 */
function periodeLaporan() {
  S.tahun = Math.min(S.tahun, tahunBerjalan());
  return S.bulan.slice(0, 4) === String(S.tahun) ? S.bulan : S.tahun + '-12';
}

/**
 * Laporan dibaca per layar penuh: sekali geser = satu topik (scroll-snap, lihat .lap di styles.css).
 * Di HP tiap .lap-panel satu layar; di layar lebar satu .lap-layar berisi dua panel berdampingan.
 * Daftar panjang (.lap-daftar) dipotong pas setinggi layar oleh muatkanLaporan(), sisanya lewat "Lihat semua".
 */
function viewLaporan() {
  const pilih = periodeLaporan();
  const th = S.tahun;
  const bulan = Array.from({ length: 12 }, (_, i) => th + '-' + String(i + 1).padStart(2, '0'));
  const data = bulan.map(ringkasBulan);
  const rinci = trxLaporan(pilih);
  // Urutan tab dipakai styles.css (.lap-layar[data-i]). [nama di tab, [[nama panel, isi], …]]; panel tanpa isi dilewati.
  const layar = [
    [T('Ringkasan'), [[T('Ringkasan'), kartuRingkasLaporan(pilih) + kartuSorotan(pilih)], [T('Perbandingan'), kartuBanding(pilih) + kartuPintuBanding()]]],
    [T('Kategori'), [[T('Kategori'), kartuKategoriLaporan(pilih, data)], [T('Anggaran'), kartuAnggaranLaporan(pilih)]]],
    [T('Harian'), [[T('Pola belanja harian'), rinci ? kartuPolaBelanja(pilih) || `<section class="kartu"><h3>${T('Pola belanja harian')}</h3>${kosong('🗓️', T('Belum ada pengeluaran.'))}</section>` : kartuRincianMenunggu(pilih)],
      [T('Pengeluaran terbesar'), kartuTerbesar(pilih) + kartuAnggota(pilih) + kartuSelaTerbesar(pilih)]]],
    [T('Setahun'), [[T('Setahun {tahun}', { tahun: th }), kartuSetahun(bulan, data, pilih)], [T('Kekayaan bersih'), kartuKekayaan(bulan)]]],
    [T('Acara'), [[T('Label & acara'), isiAcara()]]],
    [T('Bagikan'), [[T('Bagikan & alat lain'), kartuAlatLaporan(pilih)]]],
  ].map(([nama, panel]) => [nama, panel.filter(p => p[1])]);
  const urut = layar.flatMap(l => l[1]);

  return `
    <div class="lap-atas">
      <div class="kepala">
        <h1>${T('Laporan')}</h1>
        <div class="pemilih-bulan">
          <button type="button" data-aksi="lap-geser" data-geser="-1" aria-label="${T('Periode sebelumnya')}">${svg('kembali')}</button>
          <span>${esc(namaBulan(pilih))}</span>
          <button type="button" data-aksi="lap-geser" data-geser="1" aria-label="${T('Periode berikutnya')}" ${pilih < periodeTerakhir() ? '' : 'disabled'}>${svg('maju')}</button>
        </div>
      </div>
      <nav class="lap-tab" aria-label="${T('Bagian laporan')}">${layar.map(([nama], i) =>
        `<button type="button" data-aksi="lap-ke" data-i="${i}" ${i ? '' : 'class="aktif" aria-current="true"'}>${nama}</button>`).join('')}</nav>
    </div>
    <p class="judul-cetak">${T('Laporan keuangan {tahun}', { tahun: th })}${S.data.namaBuku ? ' · ' + esc(namaT(S.data.namaBuku)) : ''} · ${T('dicetak {tanggal}', { tanggal: esc(tanggalPendek(hariIni())) })}</p>
    <div class="lap">${layar.map(([nama, panel], i) => `
      <div class="lap-layar ${panel.length < 2 ? 'satu' : ''}" data-i="${i}">${panel.map(p => {
        const lanjut = urut[urut.indexOf(p) + 1];
        return `<section class="lap-panel ${/^<section class="kartu acara-/.test(p[1]) ? 'panel-acara' : ''}" aria-label="${p[0]}">${p[1]}
          ${lanjut ? `<button type="button" class="lap-lanjut" data-aksi="lap-lanjut">${lanjut[0]}${svg('maju')}</button>` : ''}</section>`;
      }).join('')}</div>`).join('')}
    </div>`;
}

/** Batang kecil pengeluaran tiap hari satu periode (hanya periode yang sedang dimuat), di bawah angka pengeluaran. */
function harianMini(pilih) {
  const keluar = (trxLaporan(pilih) || []).filter(t => t.tipe === TIPE.KELUAR);
  if (!keluar.length) return '';
  const rentang = SERVER.rentangPeriode(pilih, S.data.mulaiPeriode || 1), per = {}, hari = [], kini = hariTerakhirLaporan();
  keluar.forEach(t => { per[t.tanggal] = (per[t.tanggal] || 0) + t.jumlah; });
  for (const d = keTanggal(rentang.awal); ; d.setDate(d.getDate() + 1)) {
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (iso > rentang.akhir) break;
    hari.push(iso);
  }
  const maks = Math.max(1, ...hari.map(x => per[x] || 0)), puncak = hari.find(x => per[x] === maks);
  if (!puncak) return '';
  return `<div class="harian-mini lap-bila-muat"><p><span>${T('Per hari')}</span><span>${T('Terbanyak {hari}: {jumlah}', { hari: esc(labelHariPendek(puncak)), jumlah: rpPendek(maks) })}</span></p>
      <div aria-hidden="true">${hari.map(x => `<i class="${x === puncak ? 'puncak' : x > kini ? 'nanti' : ''}" title="${esc(labelHariPendek(x))}: ${rp(per[x] || 0)}" style="height:${per[x] ? Math.max(6, per[x] / maks * 100).toFixed(1) : 3}%"></i>`).join('')}</div>
      <p class="tgl-mini" aria-hidden="true">${hari.map((x, i) => (i % 7 ? '' : `<span style="left:${((i + .5) / hari.length * 100).toFixed(1)}%">${Number(x.slice(8))}</span>`)).join('')}</p></div>`;
}

/** Layar pertama: angka periode ini dalam satu kartu ringkas, supaya sisa layarnya untuk daftar Sorotan. */
function kartuRingkasLaporan(pilih) {
  const r = ringkasBulan(pilih), selisih = r.masuk - r.keluar;
  const persen = r.masuk ? Math.round(r.keluar / r.masuk * 100) : null;
  return `<div class="tile lap-ringkas">
      <div class="angka-ringkas"><div><small>${T('Pengeluaran')}</small><b>${rp(r.keluar)}</b></div>
        <div class="dua-ringkas"><p><small>${T('Pemasukan')}</small><b>${rp(r.masuk)}</b></p><p><small>${T('Selisih')}</small><b class="${selisih < 0 ? 'minus' : selisih ? 'plus' : ''}">${rp(selisih)}</b></p></div></div>
      ${persen === null ? '' : `<i class="lap-meter ${persen > 100 ? 'lewat' : ''}" aria-hidden="true"><i style="width:${Math.min(100, persen)}%"></i></i><span class="ket-meter"><span>${T('{persen}% dari pemasukan', { persen })}</span><span>${persen > 100 ? T('Lewat {jumlah}', { jumlah: rp(-selisih) }) : T('Sisa {persen}%', { persen: 100 - persen })}</span></span>`}
      ${harianMini(pilih)}
    </div>`;
}

function kartuPintuBanding() {
  return `<section class="kartu kartu-baris">
      <button class="baris" data-aksi="bandingkan">
        <span class="ikon-bulat">⚖️</span>
        <span class="isi"><b>${T('Bandingkan periode')}</b><small>${T('Sampai 6 bulan atau tahun sekaligus')}</small></span>
        <span class="panah">${svg('maju')}</span>
      </button>
    </section>`;
}

/** Angka & grafik satu tahun, dengan pemilih tahunnya sendiri. */
function kartuSetahun(bulan, data, pilih) {
  const th = S.tahun;
  const jumlah = f => data.reduce((a, x) => a + x[f], 0);
  const masuk = jumlah('masuk'), keluar = jumlah('keluar'), ditabung = jumlah('ditabung');
  const rasio = masuk ? Math.round((masuk - keluar) / masuk * 100) : null;
  const r = ringkasBulan(pilih), rata = rataPengeluaran(bulan, data);
  const tile = (label, nilai, ket) => `<div class="tile"><small>${label}</small><b>${nilai}</b>${ket ? `<span>${ket}</span>` : ''}</div>`;
  return `<section class="kartu">
      <div class="kepala-kartu"><h3>${T('Setahun {tahun}', { tahun: th })}</h3>
        <div class="pemilih-bulan mini">
          <button type="button" data-aksi="tahun" data-geser="-1" aria-label="${T('Tahun sebelumnya')}">${svg('kembali')}</button>
          <span>${th}</span>
          <button type="button" data-aksi="tahun" data-geser="1" aria-label="${T('Tahun berikutnya')}" ${th < tahunBerjalan() ? '' : 'disabled'}>${svg('maju')}</button>
        </div></div>
      <div class="kpi kpi-tahun">
        ${tile(T('Pemasukan'), rp(masuk))}
        ${tile(T('Pengeluaran'), rp(keluar))}
        ${tile(T('Selisih'), rp(masuk - keluar), rasio !== null ? T('{persen}% dari pemasukan', { persen: rasio }) : '')}
        ${tile(T('Rata-rata pengeluaran'), rp(rata.nilai), rata.ket)}
        ${ditabung ? tile(T('Masuk tabungan'), rp(ditabung), T('setoran − penarikan')) : ''}
      </div>
      ${geserGrafik(pilih)}
      <p class="detail-bulan"><b>${esc(namaBulan(pilih))}</b> · ${T('Pemasukan {jumlah}', { jumlah: rp(r.masuk) })} · ${T('Pengeluaran {jumlah}', { jumlah: rp(r.keluar) })}</p>
      <details class="tabel-data ganti-grafik">
        <summary><span>${T('Lihat sebagai tabel')}</span><span>${T('Kembali ke grafik')}</span></summary>
        <table>
          <thead><tr><th>${T('Bulan')}</th><th>${T('Pemasukan')}</th><th>${T('Pengeluaran')}</th><th>${T('Selisih')}</th></tr></thead>
          <tbody>${data.map((x, i) => `<tr><td>${NAMA_BULAN_PENDEK[i]}</td><td>${rp(x.masuk)}</td><td>${rp(x.keluar)}</td><td>${rp(x.masuk - x.keluar)}</td></tr>`).join('')}</tbody>
        </table>
      </details>
    </section>`;
}

/**
 * Layar terakhir: Rapor bulanan (cincin sisa pemasukan + huruf nilai) dan Kilas balik setahun (batang pengeluaran tiap bulan),
 * masing-masing bisa diputar atau dijadikan video, lalu gambar ringkasan dan riwayat harga. Tanpa ilustrasi: hanya angka, grafik, dan ikon garis.
 */
function kartuAlatLaporan(pilih) {
  const r = ringkasBulan(pilih), nilai = nilaiRapor(r), th = S.tahun;
  const bulan = Array.from({ length: 12 }, (_, i) => th + '-' + String(i + 1).padStart(2, '0')), data = bulan.map(ringkasBulan);
  const isi = data.filter(adaIsi), keluar = data.reduce((a, x) => a + x.keluar, 0), maks = Math.max(1, ...data.map(x => x.keluar));
  const ada = adaIsi(r), selesai = pilih < periodeSekarang() && nilai.rasio !== null, belum = T('Belum ada transaksi.');
  const tombol = (k, aktif, judul) => `<div class="aksi-cerita">
        <button type="button" class="btn putar-cerita" data-aksi="kilas-putar" data-bulan="${esc(k)}" aria-label="${T('Putar')}: ${judul}" ${aktif ? '' : 'disabled'}>${svg('putar')}${T('Putar')}</button>
        <button type="button" class="btn video-cerita" data-aksi="kilas-bagikan" data-bulan="${esc(k)}" aria-label="${T('Buat video')}: ${judul}" ${aktif ? '' : 'disabled'}>${svg('video')}${T('Buat video')}</button></div>`;
  const alat = (ikon, judul, ket, aksi, atribut = '') => `
      <button type="button" class="kartu kartu-alat" data-aksi="${aksi}" ${atribut}>${svg(ikon)}<b>${judul}</b><small>${ket}</small></button>`;
  const sisa = nilai.rasio === null ? null : Math.max(0, Math.min(100, nilai.rasio));
  // Ujung busur membulat menambah panjangnya 1,7% di tiap sisi, jadi garisnya dipendekkan supaya tetap sesuai persennya.
  const busur = nilai.rasio < 0 || sisa === 100 ? 'stroke-dasharray="100 100"' : sisa ? `stroke-linecap="round" stroke-dasharray="${Math.max(.1, sisa - 3.4).toFixed(1)} 200" stroke-dashoffset="-1.7"` : 'stroke-dasharray="0 200"';
  return `<section class="kartu kartu-rapor">
      <div class="isi-rapor"><div><h3>${T('Rapor bulanan')}</h3><p class="utama-rapor">${!ada ? belum : selesai ? nilai.label : esc(namaBulan(pilih))}</p>
          <p>${nilai.rasio === null ? T('Ke mana uangnya pergi, dalam beberapa slide') : nilai.rasio >= 0 ? T('{persen}% pemasukan tersisa', { persen: nilai.rasio }) : T('Pengeluaran melebihi pemasukan')}</p></div>
        <div class="cincin-rapor ${nilai.rasio < 0 ? 'lewat' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/>${sisa === null ? '' : `<circle class="isi" cx="50" cy="50" r="43" pathLength="100" ${busur}/>`}</svg>
          <b class="${selesai ? 'huruf' : 'hitung'}">${selesai ? nilai.huruf : sisa === null ? '–' : nilai.rasio + '%'}</b></div></div>
      ${tombol(pilih, ada, T('Rapor bulanan'))}
    </section>
    <section class="kartu kartu-tahun">
      <div class="atas-tahun"><div><h3>${T('Kilas balik setahun')}</h3><p class="utama-tahun">${isi.length ? T('{jumlah} keluar', { jumlah: `<b class="hitung">${rp(keluar)}</b>` }) : belum}</p></div><span>${th}</span></div>
      <div class="batang-tahun" aria-hidden="true">${data.map((x, i) => `<span class="${bulan[i] === pilih ? 'kini' : ''}" style="--i:${i}"><i style="height:${x.keluar ? Math.max(4, x.keluar / maks * 100).toFixed(1) : 2}%"></i><small>${NAMA_BULAN_PENDEK[i][0]}</small></span>`).join('')}</div>
      ${tombol(String(th), !!isi.length, T('Kilas balik setahun'))}
    </section>
    <div class="duo-alat">
      ${alat('gambar', T('Ringkasan {bulan}', { bulan: esc(namaBulan(pilih)) }), T('Satu gambar berisi angka dan kategori'), 'bagikan-laporan', `data-bulan="${esc(pilih)}"`)}
      ${alat('label', T('Riwayat harga barang'), T('Dari struk yang pernah difoto'), 'riwayat-harga')}
    </div>`;
}

// ---------- Laporan: layar penuh ----------

const lapLebar = () => { const l = document.querySelector('.lap-layar'); return !!l && getComputedStyle(l).display !== 'contents'; };
/** Satuan geser: panel di HP, sepasang panel di layar lebar. */
const halamanLaporan = () => [...document.querySelectorAll(lapLebar() ? '.lap-layar' : '.lap-panel')];

/**
 * Bulan yang digambar di grafik setahun: dari yang pertama sampai terakhir berisi, paling sedikit empat.
 * Bulan sebelum mulai mencatat tidak ikut, supaya batangnya tidak menumpuk di satu sisi.
 */
function bulanGrafik() {
  const semua = Array.from({ length: 12 }, (_, i) => S.tahun + '-' + String(i + 1).padStart(2, '0'));
  const ada = semua.map((k, i) => (k === periodeLaporan() || adaIsi(ringkasBulan(k)) ? i : -1)).filter(i => i >= 0);
  if (!ada.length) return semua;
  let a = ada[0], b = ada[ada.length - 1];
  while (b - a < 3) { if (a > 0) a--; else b++; }
  return semua.slice(a, b + 1);
}
const bulanPendek = k => NAMA_BULAN_PENDEK[Number(k.slice(5)) - 1];

/** Grafik .lentur digambar ulang seukuran tempatnya (1 satuan = 1 px), jadi hurufnya tetap wajar di layar mana pun. */
const tinggiLentur = g => (innerHeight <= 740 ? 140 : g === 'k' ? 170 : 180);
function gambarLentur(el, tambah) {
  const w = Math.round(el.clientWidth);
  if (!w) return;
  const g = el.dataset.g, h = tinggiLentur(g) + Math.round(tambah), ukuran = w + 'x' + h;
  if (el.dataset.ukuran === ukuran) return;
  el.dataset.ukuran = ukuran;
  const bulan = bulanGrafik();
  el.innerHTML = g === 'k' ? grafikKekayaan(bulan, w, h) : JENIS_GRAFIK[g].gambar(bulan, bulan.map(ringkasBulan), periodeLaporan(), w, h);
}

/**
 * Tiap panel dibuat pas satu layar. Kepanjangan: butir terakhir daftar disembunyikan dan "Lihat semua" muncul.
 * Masih lega: rincian tambahan (.lap-rinci di daftar, lalu .lap-tambahan) ditampilkan selama muat, dan sisa tingginya
 * dibagi ke grafik dan baris lewat --sisa (px satu panel) dan --lega (px per baris), lihat styles.css.
 */
function muatkanLaporan() {
  const lap = document.querySelector('.lap');
  if (!lap) return;
  // Baris di atas kepala (mode coba, offline, …) ikut menempati layar pertama.
  const atas = document.querySelector('.lap-atas');
  let sela = 0;
  for (let e = atas.previousElementSibling; e; e = e.previousElementSibling) sela += e.offsetHeight + (parseFloat(getComputedStyle(e).marginBottom) || 0);
  lap.style.setProperty('--lap-sela', Math.round(sela) + 'px');
  const lebar = lapLebar();
  const semua = [...lap.querySelectorAll('.lap-panel')].map(panel => {
    const wadah = lebar ? panel.parentElement : panel, gaya = getComputedStyle(wadah);
    return { panel, batas: parseFloat(gaya.minHeight) - (lebar ? parseFloat(gaya.paddingTop) + parseFloat(gaya.paddingBottom) : 0) };
  });
  lap.classList.add('ukur'); // tinggi asli tiap panel, belum ditarik setinggi layar
  semua.forEach(({ panel, batas }) => {
    const lentur = [...panel.querySelectorAll('.lentur')], tambahan = [...panel.querySelectorAll('.lap-tambahan')], rinci = [...panel.querySelectorAll('[data-rinci]')];
    panel.style.removeProperty('--sisa');
    panel.style.removeProperty('--lega');
    tambahan.forEach(x => x.classList.add('tutup'));
    rinci.forEach(x => x.classList.remove('rinci'));
    lentur.forEach(x => gambarLentur(x, 0));
    const daftar = [...panel.querySelectorAll('.lap-daftar')].map(el => ({ isi: [...el.children], tampil: el.children.length, tombol: el.parentElement.querySelector('.lap-semua') }));
    daftar.forEach(d => { d.isi.forEach(x => x.classList.remove('tutup')); if (d.tombol) d.tombol.hidden = true; });
    const pangkas = () => {
      while (panel.offsetHeight > batas + 1) {
        const d = daftar.filter(x => x.tombol && x.tampil > 2).sort((a, b) => b.tampil - a.tampil)[0];
        if (!d) return false;
        d.tombol.hidden = false;
        d.isi[--d.tampil].classList.add('tutup');
      }
      return true;
    };
    // .lap-bila-muat (grafik kecil) mengalah kalau dengan dia pun layarnya tetap kepenuhan.
    const mengalah = [...panel.querySelectorAll('.lap-bila-muat')];
    mengalah.forEach(x => x.classList.remove('tutup'));
    if (!pangkas() && mengalah.length) {
      mengalah.forEach(x => x.classList.add('tutup'));
      daftar.forEach(d => { d.tampil = d.isi.length; d.isi.forEach(x => x.classList.remove('tutup')); if (d.tombol) d.tombol.hidden = true; });
      pangkas();
    }
    if (panel.classList.contains('panel-acara')) return; // kartu acara sudah berbagi tinggi layar sendiri
    if (daftar.every(d => d.tampil === d.isi.length)) {
      const coba = (x, buka, tutup) => { buka(x); if (panel.offsetHeight > batas) tutup(x); };
      rinci.forEach(x => coba(x, e => e.classList.add('rinci'), e => e.classList.remove('rinci')));
      tambahan.forEach(x => coba(x, e => e.classList.remove('tutup'), e => e.classList.add('tutup')));
    }
    const sisa = Math.max(0, batas - panel.offsetHeight);
    let baris = 0;
    panel.querySelectorAll('.kartu:not(.tutup, .kartu-baris)').forEach(k => {
      const n = k.querySelectorAll('.lap-daftar > :not(.tutup)').length;
      baris += n;
      k.style.flexGrow = n || 1;
    });
    panel.style.setProperty('--sisa', Math.round(sisa) + 'px');
    panel.style.setProperty('--lega', Math.round(Math.min(44, sisa / Math.max(1, baris))) + 'px');
    if (!panel.querySelector('.ganti-grafik[open]')) lentur.forEach(x => gambarLentur(x, lentur.length && x.dataset.g === 'k' ? Math.max(0, batas - panel.offsetHeight) : sisa));
  });
  lap.classList.remove('ukur');
  halamanLaporan().forEach(el => el.classList.toggle('tinggi', el.offsetHeight > parseFloat(getComputedStyle(el).minHeight) + 1));
}

/** Tab di atas mengikuti layar yang sedang dilihat; grafik beranimasi saat layarnya didatangi. */
let panelLaporan = null;
function tandaiLaporan() {
  const atas = document.querySelector('.lap-atas');
  if (!atas) { panelLaporan = null; return; }
  const garis = atas.getBoundingClientRect().bottom + innerHeight * .35;
  const kini = halamanLaporan().find(p => p.getBoundingClientRect().bottom > garis);
  if (!kini) return;
  const i = (kini.closest('.lap-layar')).dataset.i;
  atas.querySelectorAll('.lap-tab button').forEach(b => {
    const aktif = b.dataset.i === i;
    b.classList.toggle('aktif', aktif);
    if (aktif && !b.hasAttribute('aria-current')) b.parentElement.scrollTo({ left: b.offsetLeft - (b.parentElement.clientWidth - b.offsetWidth) / 2 }); // HP sempit: tabnya bisa digeser
    if (aktif) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  if (kini.querySelector('.acara-muat')) muatAcara();
  if (panelLaporan && panelLaporan.isConnected && panelLaporan !== kini) {
    const g = kini.querySelector('#geser-grafik');
    if (g) putarGrafik(g, S.grafikLaporan || 0, gerakSedikit());
  }
  animasiLayar(kini, panelLaporan !== kini && (!panelLaporan || panelLaporan.isConnected));
  panelLaporan = kini;
  const dulu = letakLaporan && letakLaporan.i;
  letakLaporan = { i: halamanLaporan().indexOf(kini), geser: scrollY - awalLaporan(kini) };
  if (letakLaporan.i !== dulu) simpanPosisi();
}
/**
 * Layar Kategori, Harian, dan Bagikan beranimasi setiap kali didatangi: cincin melingkar, batang tumbuh, angkanya menghitung naik (lihat .siaga dan .buka di styles.css).
 * Selama layar lain yang dilihat, grafiknya siaga dalam keadaan kosong supaya tidak berkedip saat digeser masuk.
 * baru = benar-benar baru dibuka; digambar ulang karena datanya berubah tidak mengulang animasi.
 */
function animasiLayar(kini, baru) {
  if (gerakSedikit()) return;
  document.querySelectorAll('.cincin-kat, .kartu-kal, .kartu-rapor').forEach(x => {
    const panel = x.closest('.lap-panel'), dilihat = kini.contains(panel);
    panel.classList.toggle('siaga', !dilihat);
    if (!dilihat) panel.classList.remove('buka');
    else if (baru) { panel.classList.add('buka'); panel.querySelectorAll('.hitung').forEach(angkaNaik); }
  });
}
/** Angka di dalam teks (Rp123.000, 23%) dihitung naik dari nol, lalu kembali persis ke tulisan aslinya. */
function angkaNaik(el) {
  const teks = el.dataset.teks || (el.dataset.teks = el.textContent), m = teks.match(/\d[\d.,]*/);
  if (!m) return;
  const tujuan = Number(m[0].replace(/\D/g, '')), pisah = (m[0].match(/[.,]/) || [''])[0], mulai = performance.now();
  const giliran = el.dataset.giliran = String(mulai); // dibuka lagi sebelum selesai: hitungan yang lama berhenti
  const langkah = kini => {
    if (!el.isConnected || el.dataset.giliran !== giliran) return;
    const t = Math.min(1, Math.max(0, kini - mulai) / 900);
    el.textContent = t === 1 ? teks : teks.replace(m[0], String(Math.round(tujuan * (1 - (1 - t) ** 3))).replace(/\B(?=(\d{3})+$)/g, pisah));
    if (t < 1) requestAnimationFrame(langkah);
  };
  langkah(mulai);
}
/** Posisi gulir halaman saat satu layar tepat di tempatnya. */
const awalLaporan = el => (el === halamanLaporan()[0] ? 0 : Math.max(0, scrollY + el.getBoundingClientRect().top - document.querySelector('.lap-atas').offsetHeight * skalaLaporan()));
const skalaLaporan = () => ({ besar: 1.12, sangat: 1.25 })[document.documentElement.dataset.ukuran] || 1;
let letakLaporan = null; // layar yang terakhir dilihat: dipulihkan setelah render ulang (ganti bulan, filter, data baru) dan saat kembali ke Laporan
const gerakSedikit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const keLayarLaporan = el => { if (el) scrollTo({ top: awalLaporan(el), behavior: gerakSedikit() ? 'auto' : 'smooth' }); };

/** Halaman yang baru dibuka tampil dari atas, kecuali Laporan: kembali ke tab yang terakhir dilihat (sudah diatur pasangLaporan). */
const keAtasHalaman = asal => { if (S.tab !== 'laporan' || asal === 'laporan' || !document.querySelector('.lap') || !letakLaporan || !letakLaporan.i) window.scrollTo(0, 0); };

// ---------- Laporan: pindah tab dengan geser kiri/kanan ----------
// Tab sebelah ditaruh sementara tepat di samping layar yang terlihat (hanya lewat transform), ikut jari, lalu halaman melompat ke tempat aslinya.
const tujuanTab = i => { const l = document.querySelector(`.lap-layar[data-i="${i}"]`); return l && (lapLebar() ? l : l.querySelector('.lap-panel')); };
const tabLaporanKini = () => { const b = document.querySelector('.lap-tab .aktif'); return b ? Number(b.dataset.i) : 0; };
let geserLap = null; // { lap, lebar, skala, ke: nomor tab tujuan, el, arah, dx, jalan }
function siapkanGeserLap(ke, arah) {
  const lap = document.querySelector('.lap'), atas = document.querySelector('.lap-atas'), skala = skalaLaporan();
  const g = { lap, lebar: lap.offsetWidth + 32, skala, ke, arah, el: tujuanTab(ke), dx: 0, jalan: false };
  document.documentElement.style.scrollSnapType = 'none';
  lap.style.willChange = 'transform';
  if (g.el) g.el.style.transform = `translate(${arah * g.lebar}px, ${(atas.getBoundingClientRect().bottom - g.el.getBoundingClientRect().top) / skala}px)`;
  return g;
}
function beresGeserLap(pindah) {
  const g = geserLap;
  geserLap = null;
  if (!g) return;
  g.lap.style.transform = g.lap.style.willChange = '';
  if (g.el) g.el.style.transform = '';
  if (pindah && g.el && g.el.isConnected) scrollTo({ top: awalLaporan(g.el), behavior: 'instant' });
  document.documentElement.style.scrollSnapType = '';
  tandaiLaporan();
}
/** Menyelesaikan geseran: ke tab tujuan, atau kembali ke tempat semula. */
function lepasGeserLap(pindah) {
  const g = geserLap;
  if (!g || g.jalan) return;
  g.jalan = true;
  g.pindah = pindah;
  const ujung = pindah ? -g.arah * g.lebar : 0;
  const a = g.lap.animate([{ transform: `translateX(${g.dx}px)` }, { transform: `translateX(${ujung}px)` }], { duration: gerakSedikit() ? 0 : Math.max(140, 300 * Math.abs(ujung - g.dx) / g.lebar), easing: 'cubic-bezier(.2, .8, .2, 1)' });
  g.lap.style.transform = `translateX(${ujung}px)`;
  a.onfinish = a.oncancel = () => { if (geserLap === g) beresGeserLap(pindah); };
}
function pindahTabLaporan(i) {
  if (geserLap) beresGeserLap(false);
  const kini = tabLaporanKini();
  if (i === kini || !tujuanTab(i)) return keLayarLaporan(tujuanTab(i));
  geserLap = siapkanGeserLap(i, i > kini ? 1 : -1);
  lepasGeserLap(true);
}
{
  let awal = null;
  /** Ada bagian yang bisa digeser sendiri (grafik, deretan) dan belum mentok ke arah itu? */
  const bisaSendiri = (el, arah) => {
    for (; el && !el.classList.contains('lap'); el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX) && (arah > 0 ? el.scrollLeft < el.scrollWidth - el.clientWidth - 2 : el.scrollLeft > 2)) return true;
    }
    return false;
  };
  addEventListener('touchstart', e => {
    if (geserLap && geserLap.jalan) beresGeserLap(geserLap.pindah); // digeser lagi sebelum selesai
    const t = e.touches[0];
    awal = e.touches.length === 1 && e.target.closest && e.target.closest('.lap') && $('#sheet').hidden ? { x: t.clientX, y: t.clientY, t: performance.now(), el: e.target } : null;
    if (!awal && geserLap && !geserLap.jalan) lepasGeserLap(false); // jari kedua: batal
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!awal) return;
    const t = e.touches[0], dx = t.clientX - awal.x, dy = t.clientY - awal.y;
    if (!geserLap) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) < 1.3 * Math.abs(dy) || bisaSendiri(awal.el, dx < 0 ? 1 : -1)) { awal = null; return; }
      if (tarik.awal != null) { tarik.awal = null; tarik.jarak = 0; aturIndikatorTarik(); } // bukan tarik-untuk-memperbarui
    }
    const arah = dx < 0 ? 1 : -1;
    if (!geserLap || geserLap.arah !== arah) {
      if (geserLap && geserLap.el) geserLap.el.style.transform = '';
      if (geserLap) geserLap.lap.style.transform = '';
      geserLap = siapkanGeserLap(tabLaporanKini() + arah, arah);
    }
    geserLap.dx = dx / geserLap.skala * (geserLap.el ? 1 : .22); // tab paling ujung: terasa mentok
    geserLap.lap.style.transform = `translateX(${geserLap.dx}px)`;
  }, { passive: true });
  const selesai = batal => {
    const g = geserLap, a = awal;
    awal = null;
    if (!a || !g || g.jalan) return;
    const laju = Math.abs(g.dx) / Math.max(1, performance.now() - a.t);
    lepasGeserLap(!batal && !!g.el && (Math.abs(g.dx) > g.lebar * .25 || (Math.abs(g.dx) > 30 && laju > .35)));
  };
  addEventListener('touchend', () => selesai(false), { passive: true });
  addEventListener('touchcancel', () => selesai(true), { passive: true });
}

/** Dipanggil render(). */
function pasangLaporan() {
  tandaiVideoBasi();
  if (geserLap) { geserLap = null; document.documentElement.style.scrollSnapType = ''; } // digambar ulang di tengah geseran
  const ada = !!document.querySelector('.lap'), dulu = ada ? letakLaporan : null;
  document.documentElement.classList.toggle('lap-halaman', ada);
  muatkanLaporan();
  const el = dulu && dulu.i > 0 && halamanLaporan()[dulu.i];
  if (el) scrollTo({ top: awalLaporan(el) + dulu.geser, behavior: 'instant' });
  tandaiLaporan();
}
{
  let antre = 0;
  addEventListener('scroll', () => { if (!antre && document.querySelector('.lap')) antre = requestAnimationFrame(() => { antre = 0; tandaiLaporan(); }); }, { passive: true });
  /** Posisi gulir satu langkah berikutnya: ujung layar ini dulu kalau isinya lebih tinggi dari HP, baru layar sebelahnya. null = sudah mentok. */
  const layarBerikut = arah => {
    const semua = halamanLaporan(), i = letakLaporan ? letakLaporan.i : 0, el = semua[i];
    if (!el) return null;
    const awal = awalLaporan(el), ujung = Math.max(awal, scrollY + el.getBoundingClientRect().bottom - innerHeight);
    if (arah > 0 && ujung > scrollY + 40) return ujung;
    if (arah < 0 && awal < scrollY - 40) return awal;
    return semua[i + arah] ? awalLaporan(semua[i + arah]) : null;
  };
  const geserKe = top => scrollTo({ top, behavior: gerakSedikit() ? 'auto' : 'smooth' });
  // Geseran jari yang pelan atau pendek pun tetap pindah satu layar, tidak kembali ke tempat semula.
  let jari = null;
  addEventListener('touchstart', e => {
    const t = e.touches[0];
    jari = e.touches.length === 1 && document.querySelector('.lap') && $('#sheet').hidden && e.target.closest('#view')
      ? { x: t.clientX, y: t.clientY, maju: layarBerikut(1), mundur: layarBerikut(-1) } : null;
  }, { passive: true });
  addEventListener('touchend', e => {
    const j = jari, t = e.changedTouches[0];
    jari = null;
    if (!j || !t) return;
    const dy = j.y - t.clientY, tujuan = dy > 0 ? j.maju : j.mundur;
    if (tujuan != null && Math.abs(dy) > 45 && Math.abs(dy) > 1.5 * Math.abs(j.x - t.clientX)) requestAnimationFrame(() => geserKe(tujuan));
  }, { passive: true });
  addEventListener('touchcancel', () => { jari = null; }, { passive: true });
  // Tabel setahun dibuka/ditutup: tinggi layarnya berubah, jadi titik hentinya dihitung ulang dan layarnya diluruskan.
  document.addEventListener('toggle', e => {
    if (!e.target.matches('.lap .ganti-grafik')) return;
    muatkanLaporan();
    keLayarLaporan(e.target.closest(lapLebar() ? '.lap-layar' : '.lap-panel'));
  }, true);
  // Roda mouse / touchpad: satu gerakan = satu layar (snap bawaan browser kembali ke tempat semula kalau gerakannya kecil).
  let terkunci = 0, terakhir = 0;
  addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !document.querySelector('.lap') || !(e.target.closest && e.target.closest('#view')) || !$('#sheet').hidden) return;
    const kini = performance.now(), lanjutan = kini - terakhir < 90; // sisa dorongan touchpad
    terakhir = kini;
    if (kini < terkunci || (lanjutan && kini < terkunci + 900)) return e.preventDefault();
    const tujuan = layarBerikut(e.deltaY > 0 ? 1 : -1);
    if (tujuan === null) return;
    e.preventDefault();
    terkunci = kini + 450;
    geserKe(tujuan);
  }, { passive: false });
  let lebarDulu = innerWidth, tinggiDulu = innerHeight;
  addEventListener('resize', () => { // bilah alamat browser HP yang muncul/hilang bukan perubahan ukuran
    if (innerWidth === lebarDulu && Math.abs(innerHeight - tinggiDulu) < 120) return;
    lebarDulu = innerWidth; tinggiDulu = innerHeight;
    muatkanLaporan(); tandaiLaporan();
  });
}
const TOMBOL_SEMUA = () => `<button type="button" class="tombol-teks lap-semua" data-aksi="lap-semua" hidden>${T('Lihat semua')}</button>`;

/**
 * Rata-rata pengeluaran per bulan dari periode yang sudah selesai saja: periode berjalan belum penuh dan akan
 * menurunkan rata-ratanya. Kalau belum ada periode yang selesai di tahun ini, pakai periode berjalan apa adanya.
 */
function rataPengeluaran(bulan, data) {
  const kini = periodeSekarang();
  const selesai = data.filter((x, i) => (DEMO.aktif() || bulan[i] < kini) && adaIsi(x)); // mode coba: semua bulan terisi penuh
  if (selesai.length) {
    return { nilai: Math.round(selesai.reduce((a, x) => a + x.keluar, 0) / selesai.length), ket: T('per bulan · {n} periode selesai', { n: selesai.length }) };
  }
  const berjalan = data.filter((x, i) => bulan[i] === kini && adaIsi(x));
  return { nilai: berjalan.length ? berjalan[0].keluar : 0, ket: berjalan.length ? T('periode berjalan, belum penuh') : T('per bulan') };
}

/** Pengganti kartu pola belanja & transaksi terbesar selama transaksi periode terpilih belum dimuat. */
function kartuRincianMenunggu(pilih) {
  if (S.offline || S.sesiHabis || !navigator.onLine) {
    return `<section class="kartu"><p class="info-kecil" style="margin:0">${T('Pola belanja harian & transaksi terbesar {bulan} butuh sinyal untuk dimuat.', { bulan: esc(namaBulan(pilih)) })}</p>
      <button type="button" class="tombol-tambah" style="margin-top:10px" data-aksi="lap-bulan" data-bulan="${esc(pilih)}">${T('Coba lagi')}</button></section>`;
  }
  return `<section class="kartu" aria-busy="true"><h3>${T('Memuat rincian {bulan}…', { bulan: esc(namaBulan(pilih)) })}</h3>${KERANGKA_DAFTAR}</section>`;
}

/**
 * Kekayaan bersih di akhir tiap periode, dihitung mundur dari kekayaan bersih sekarang: transfer antar dompet,
 * tabungan, aset, dan utang tidak mengubah totalnya, jadi akhir periode k = sekarang − Σ (masuk − keluar) setelah k.
 */
function deretKekayaan(bulan) {
  const kini = periodeTerakhir();
  const semua = Object.keys(S.data.bulanan || {}).sort();
  if (!semua.length) return [];
  const pertama = semua[0];
  const sekarang = hitungKekayaan().bersih;
  return bulan.map(k => {
    if (k > kini || k < pertama) return null;
    const sesudah = semua.filter(p => p > k).reduce((a, p) => a + ringkasBulan(p).masuk - ringkasBulan(p).keluar, 0);
    return sekarang - sesudah;
  });
}

/** Garis kekayaan bersih akhir tiap periode; ukurannya ditentukan gambarLentur(). */
function grafikKekayaan(bulan, W = 340, H = 170) {
  const ada = deretKekayaan(bulan).map((v, i) => ({ v, i })).filter(x => x.v !== null);
  const kiri = 40, bawah = 22, atas = 20;
  const tinggi = H - bawah - atas;
  const nilai = ada.map(x => x.v);
  let lo = Math.min(0, ...nilai), hi = Math.max(...nilai);
  if (hi === lo) hi = lo + 1;
  const skala = angkaBulat(Math.max(Math.abs(hi), Math.abs(lo)));
  const atasSkala = hi > 0 ? skala : 0, bawahSkala = lo < 0 ? -skala : 0;
  const y = v => atas + (atasSkala - v) / ((atasSkala - bawahSkala) || 1) * tinggi;
  const lebarGrup = (W - kiri) / bulan.length;
  const cx = i => kiri + i * lebarGrup + lebarGrup / 2;
  const titik = ada.map(x => [cx(x.i), y(x.v)]);
  const jalur = jalurHalus(titik);
  const grid = [atasSkala, bawahSkala].filter(v => v).map(v => `
    <line class="grid" x1="${kiri}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="sumbu" x="${kiri - 6}" y="${y(v) + 3}" text-anchor="end">${v < 0 ? '−' : ''}${rpPendek(Math.abs(v))}</text>`).join('');
  const label = bulan.map((k, i) => `<text class="sumbu" x="${cx(i)}" y="${H - 6}" text-anchor="middle">${bulanPendek(k)}</text>`).join('');
  const ketuk = ada.map(x => `<rect class="hit" x="${kiri + x.i * lebarGrup}" y="0" width="${lebarGrup}" height="${H}">
    <title>${T('Akhir {bulan}: {jumlah}', { bulan: namaBulan(bulan[x.i]), jumlah: rp(x.v) })}</title></rect>`).join('');
  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Tren kekayaan bersih per bulan')}">
        ${grid}${label}<line class="dasar" x1="${kiri}" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>
        <path class="area seri-1" d="${jalur} L${titik[titik.length - 1][0]},${y(0)} L${titik[0][0]},${y(0)} Z"/>
        <path class="garis seri-1" d="${jalur}" pathLength="1"/>
        ${titik.map(([x, yy], n) => `<circle class="titik seri-1" cx="${x}" cy="${yy}" r="${n === titik.length - 1 ? 4.5 : 2.8}"/>`).join('')}${lebarGrup < 40 ? '' : titik.map(([x, yy], n) => `<text class="angka ${n === titik.length - 1 ? 'aktif' : ''}" x="${Math.min(x, W - 18)}" y="${yy - 9}" text-anchor="middle">${ada[n].v < 0 ? '−' : ''}${rpPendek(Math.abs(ada[n].v))}</text>`).join('')}${ketuk}
      </svg>`;
}

function kartuKekayaan(bulan) {
  const ada = deretKekayaan(bulan).map((v, i) => ({ v, i })).filter(x => x.v !== null);
  if (ada.length < 2) return '';
  const awal = ada[0], akhir = ada[ada.length - 1];
  const naik = akhir.v - awal.v;
  const ubah = ada.map((x, n) => ({ i: x.i, v: x.v, d: n ? x.v - ada[n - 1].v : null })).filter(x => x.d !== null).reverse();
  return `<section class="kartu">
    <h3>${T('Kekayaan bersih')}</h3>
    <div class="banding" style="border:0;padding-top:0">
      <span class="isi"><b>${rp(akhir.v)}</b><small>${T('akhir {bulan}', { bulan: esc(namaBulan(bulan[akhir.i])) })}</small></span>
      ${naik ? `<span class="${naik > 0 ? 'turun' : 'naik'}">${naik > 0 ? '▲' : '▼'} ${rp(Math.abs(naik))}<small>${T('sejak {bulan}', { bulan: esc(NAMA_BULAN_PENDEK[awal.i]) })}</small></span>` : ''}
    </div>
    <div class="slide-grafik diam" style="padding:0"><div class="lentur" data-g="k">${grafikKekayaan(bulanGrafik())}</div></div>
    <h4 class="sub-laporan">${T('Perubahan per bulan')}</h4>
    <div class="lap-daftar">${ubah.map(x => `
      <div class="banding"><span class="isi"><b>${esc(namaBulan(bulan[x.i]))}</b><small>${rp(x.v)}</small></span>
        ${x.d ? `<span class="${x.d > 0 ? 'turun' : 'naik'}">${x.d > 0 ? '▲' : '▼'} ${rp(Math.abs(x.d))}</span>` : `<span>${T('sama')}</span>`}</div>`).join('')}</div>
    ${TOMBOL_SEMUA()}
    <p class="info-kecil" style="text-align:left;margin-top:6px">${T('Dompet + tabungan + aset + piutang − utang. Dihitung mundur dari saldo sekarang, jadi perubahan nilai aset atau saldo yang disesuaikan tidak tercatat per bulan.')}</p>
  </section>`;
}

/** Poster ringkasan satu periode, tegak 9:16 (1080×1920, pas untuk Status WhatsApp & Story), segaya Rapor & kilas balik. */
async function gambarRingkasan(c, k) {
  const r = ringkasBulan(k);
  const W = 1080, H = 1920, P = 84, LB = W - P * 2;
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g.roundRect) g.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); }; // browser lama: sudut kotak biasa
  try { await document.fonts.ready; } catch (e) { /* font cadangan */ }
  const { teks, kotak, muat, rapat } = alatPoster(g);
  const { HITAM } = POSTER;
  const nilai = k < periodeSekarang() ? nilaiRapor(r) : null; // periode berjalan belum dinilai
  const latar = latarPoster(nilai);
  g.fillStyle = latar; g.fillRect(0, 0, W, H);

  kopMerek(g, P, 150, 36, HITAM);
  teks(T('Ringkasan keuangan'), P, 262, 42, HITAM, 700);
  rapat('-5px');
  teks(namaBulan(k), P - 4, 388, muat(namaBulan(k), 140, LB), HITAM, 800);
  rapat('0px');

  const peta = bagianKategori(r);
  if (peta.length) gambarPetaKotak(g, peta, r.keluar, [P - 4, 446, LB + 8, 700], latar);
  else teks(T('Belum ada pengeluaran.'), P, 560, 44, HITAM, 700);

  // Pemasukan (putih) dan pengeluaran (hitam): angkanya, lalu dua batang dengan skala yang sama.
  const maks = Math.max(1, r.masuk, r.keluar);
  const uang = [[T('Pemasukan'), r.masuk, '#ffffff'], [T('Pengeluaran'), r.keluar, HITAM]];
  const besarUang = Math.min(...uang.map(([, v]) => muat(rp(v), 66, LB / 2 - 30)));
  uang.forEach(([label, v, warna], i) => {
    const x = P + i * LB / 2;
    kotak(x, 1206, 32, 32, warna, 7);
    teks(label, x + 48, 1235, 36, HITAM, 600, 'left', LB / 2 - 68);
    rapat('-2px');
    teks(rp(v), x, 1312, besarUang, HITAM, 800);
    rapat('0px');
    if (v > 0) { g.fillStyle = warna; g.fillRect(P, 1350 + i * 34, Math.max(6, LB * v / maks), 34); }
  });

  // Tiga angka, dipisah garis
  const selisih = r.masuk - r.keluar;
  g.fillStyle = HITAM; g.fillRect(P, 1470, LB, 5);
  const angka = [[T('Selisih'), (selisih < 0 ? '−' : '') + 'Rp' + rpPendek(Math.abs(selisih))],
    [T('Disisihkan'), r.masuk ? Math.round(selisih / r.masuk * 100) + '%' : '–'],
    nilai ? [T('Nilai'), nilai.huruf] : [T('Tanpa belanja'), T('{n} hari', { n: hariTanpaBelanja(k) })]];
  const besar = Math.min(...angka.map(([, isi]) => muat(isi, 90, LB / 3 - 36)));
  angka.forEach(([label, isi], i) => {
    const x = P + i * LB / 3;
    teks(label, x, 1542, 36, HITAM, 600, 'left', LB / 3 - 18);
    rapat('-3px');
    teks(isi, x, 1642, besar, HITAM, 800);
    rapat('0px');
  });

  kotak(P, 1734, LB, 116, HITAM, 58);
  teks(TAUTAN_PROMO, W / 2, 1806, 42, '#ffffff', 800, 'center');
}

/** Gambar ringkasan satu periode → lembar pratinjau. Dibagikan lewat menu berbagi HP; kalau tidak didukung, gambarnya diunduh. */
async function bagikanLaporan(k) {
  const r = ringkasBulan(k), c = document.createElement('canvas');
  await gambarRingkasan(c, k);
  const keterangan = T('Ringkasan keuangan {bulan}: pemasukan {masuk}, pengeluaran {keluar}, selisih {selisih}.', { bulan: namaBulan(k), masuk: rp(r.masuk), keluar: rp(r.keluar), selisih: rp(r.masuk - r.keluar) });
  await bagikanKanvas(c, 'ringkasan-' + k + '.png', T('Ringkasan {bulan}', { bulan: namaBulan(k) }), keterangan);
}

// ---------- Merek di gambar bagikan (ringkasan, kilas balik, Story) ----------
// Logo + nama di atas, ajakan + alamat aplikasi di bawah, supaya yang melihat tahu harus membuka apa.
// Alamat diarahkan ke halaman pengenalan (tombol "Coba tanpa akun"); ganti di sini kalau nanti ada link pendek.
const TAUTAN_PROMO = 'bit.ly/dompet-keluarga'; // → tentang.html (dibuat di bitly.com)
const FONT_MEREK = (ukuran, tebal) => `${tebal} ${ukuran}px "Plus Jakarta Sans", system-ui, sans-serif`;
/** Logo dompet-rumah + dua lembar uang (= ikon/logo.svg) di (x, y) dengan sisi s piksel. */
function gambarLogo(g, x, y, s) {
  const atap = new Path2D('M256 108 418 222V384a32 32 0 0 1-32 32H126a32 32 0 0 1-32-32V222Z');
  const kotak = (bx, by, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(bx, by, w, h, r); else g.rect(bx, by, w, h); };
  const bulat = (bx, by, w, h, r) => { kotak(bx, by, w, h, r); g.fill(); };
  /** Lembar uang 210×124 berpusat di (cx, cy), diputar r derajat. */
  const uang = (cx, cy, r, isi, aksen) => {
    g.save(); g.translate(cx, cy); g.rotate(r * Math.PI / 180);
    g.fillStyle = isi; bulat(-105, -62, 210, 124, 16);
    g.globalAlpha = 0.55; g.strokeStyle = aksen; g.lineWidth = 7; kotak(-91, -48, 182, 96, 8); g.stroke();
    g.fillStyle = aksen; g.beginPath(); g.arc(0, 0, 29.5, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  g.save();
  g.translate(x, y); g.scale(s / 512, s / 512);
  g.fillStyle = '#fff4e3'; bulat(0, 0, 512, 512, 112);
  uang(193, 132, -16, '#5fb48e', '#2f7f5f');
  uang(325, 132, 14, '#7cc8a4', '#3f9a76');
  g.fillStyle = g.strokeStyle = '#0e7c86'; g.lineWidth = 20; g.lineJoin = 'round'; g.fill(atap); g.stroke(atap);
  g.fillStyle = '#f5a524'; bulat(300, 278, 138, 84, 42);
  g.fillStyle = '#fff4e3'; g.beginPath(); g.arc(352, 320, 17, 0, Math.PI * 2); g.fill();
  g.restore();
}
/** Logo + "Dompet Keluarga"; y = garis dasar teks. */
function kopMerek(g, x, y, ukuran, warna) {
  const s = Math.round(ukuran * 1.75);
  gambarLogo(g, x, Math.round(y - ukuran * 0.36 - s / 2), s);
  g.font = FONT_MEREK(ukuran, 800); g.fillStyle = warna; g.textAlign = 'left';
  g.fillText('Dompet Keluarga', x + s + Math.round(ukuran * 0.45), y);
}
/** Ajakan + alamat aplikasi di tengah bawah; y = garis dasar baris alamat (paling bawah). */
function kakiMerek(g, W, y, ukuran, warna) {
  g.textAlign = 'center';
  g.font = FONT_MEREK(ukuran, 600); g.fillStyle = warna;
  g.fillText(T('Dicatat dengan Dompet Keluarga · coba gratis'), W / 2, y - Math.round(ukuran * 1.5));
  g.font = FONT_MEREK(ukuran, 800); g.fillStyle = '#ffffff';
  g.fillText(TAUTAN_PROMO, W / 2, y);
}

/**
 * Kanvas → PNG → lembar pratinjau: gambarnya ditampilkan dulu, baru tombol Bagikan (menu berbagi HP) & Simpan gambar.
 * Dipakai "Bagikan ringkasan" dan "Bagikan kilas balik". Berbagi file harus dari ketukan pengguna, jadi
 * kirimGambar dipanggil dari tombol di lembar ini (AKSI 'pratinjau-bagikan' / 'pratinjau-simpan').
 */
let GAMBAR_BAGIKAN = null; // { blob, file, nama, judul, keterangan, url }
/** Menyiapkan gambar/video untuk tombol Bagikan & Simpan → true kalau HP ini bisa membagikan berkasnya. */
function siapkanBagikan(blob, nama, judul, keterangan) {
  if (GAMBAR_BAGIKAN) URL.revokeObjectURL(GAMBAR_BAGIKAN.url);
  const file = new File([blob], nama, { type: blob.type });
  GAMBAR_BAGIKAN = { blob, file, nama, judul, keterangan, url: URL.createObjectURL(blob) };
  return !!(navigator.canShare && navigator.canShare({ files: [file] }));
}
async function bagikanKanvas(c, nama, judul, keterangan, tambahan) {
  const bisaBagi = siapkanBagikan(await new Promise(ok => c.toBlob(ok, 'image/png')), nama, judul, keterangan);
  bukaSheet(judul, `
    <div class="pratinjau-bagikan"><img src="${GAMBAR_BAGIKAN.url}" alt="${esc(T('Pratinjau gambar {judul}', { judul }))}"></div>
    <div class="aksi-form">
      <button type="button" class="btn ${bisaBagi ? 'btn-kedua' : 'btn-utama'}" data-aksi="pratinjau-simpan">${T('⬇️ Simpan gambar')}</button>
      ${bisaBagi ? `<button type="button" class="btn btn-utama" data-aksi="pratinjau-bagikan">${T('📤 Bagikan')}</button>` : ''}
    </div>${tambahan || ''}`);
}

/**
 * Bagikan gambar atau video lewat menu berbagi HP; kalau browser tidak mendukung berbagi file (atau simpan = true), berkasnya diunduh.
 * iPhone/iPad: berkas buatan halaman sering tidak bisa diunduh, jadi menyimpan pun lewat menu berbagi ("Simpan Video" / "Simpan Gambar").
 */
const APPLE_MOBILE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function kirimGambar(blob, nama, judul, keterangan, simpan) {
  const file = new File([blob], nama, { type: blob.type });
  if ((!simpan || APPLE_MOBILE) && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share(simpan ? { files: [file] } : { files: [file], title: judul, text: keterangan });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return; // dibatalkan pengguna; selain itu (ditolak HP) berkasnya diunduh saja
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nama;
  a.hidden = true;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 10 * 60000); // lama: HP bisa bertanya dulu mau disimpan di mana
  toast(blob.type.startsWith('video') ? T('Video sedang diunduh. Cek notifikasi atau folder Unduhan.') : T('Gambar disimpan ke folder unduhan ✔'));
}

/** Warna poster rata gambar bagikan, sama dengan slide Rapor (.kilas di styles.css). Latar mengikuti nilai rapor; tanpa nilai = lime. */
const POSTER = { HITAM: '#111412', BIRU: '#9fd8ff', PINK: '#ffb1d8', ORANYE: '#ff6a3d', LIME: '#c9f24b', KUNING: '#f7b23b' };
const latarPoster = nilai => (nilai ? { a: POSTER.LIME, b: POSTER.BIRU, c: POSTER.KUNING, d: POSTER.ORANYE, netral: '#e8eaef' }[nilai.kelas] : POSTER.LIME);

/** Alat gambar poster: teks (dipotong "…" kalau melebihi lebarMaks), kotak bersudut bulat, ukuran huruf yang muat, dan jarak huruf. */
function alatPoster(g) {
  const huruf = (ukuran, tebal) => { g.font = `${tebal || 700} ${ukuran}px "Plus Jakarta Sans", system-ui, sans-serif`; };
  return {
    teks(s, x, y, ukuran, warna, tebal, rata, lebarMaks) {
      huruf(ukuran, tebal);
      g.fillStyle = warna; g.textAlign = rata || 'left';
      let t = String(s);
      if (lebarMaks && g.measureText(t).width > lebarMaks) {
        while (t.length > 1 && g.measureText(t + '…').width > lebarMaks) t = t.slice(0, -1);
        t = t.trimEnd() + '…';
      }
      g.fillText(t, x, y);
    },
    kotak(x, y, w, h, isi, rad) { g.fillStyle = isi; g.beginPath(); g.roundRect(x, y, w, h, rad || 36); g.fill(); },
    /** Ukuran huruf terbesar (≤ maks) supaya teks muat selebar w. */
    muat(s, maks, w) { huruf(maks, 800); return Math.floor(Math.min(maks, maks * w / g.measureText(s).width)); },
    rapat(v) { if ('letterSpacing' in g) g.letterSpacing = v; },
  };
}

/** Peta kotak kategori di gambar poster: makin besar kotaknya, makin banyak uangnya. aman: tanpa nominal. */
function gambarPetaKotak(g, peta, total, [X, Y, LB, TG], latar, aman) {
  const { teks, kotak, muat, rapat } = alatPoster(g);
  const { HITAM, BIRU, PINK, ORANYE, LIME, KUNING } = POSTER;
  const warna = [HITAM, latar === ORANYE ? KUNING : ORANYE, latar === PINK ? LIME : PINK, latar === BIRU ? LIME : BIRU, '#ffffff'];
  petaKotak(peta).forEach(({ x, y, w, h, d, i }) => {
    const bx = X + x * LB + 4, by = Y + y * TG + 4, bw = w * LB - 8, bh = h * TG - 8, tinta = i ? HITAM : '#ffffff';
    const persen = persenKilas(d.v, total) + '%';
    kotak(bx, by, bw, bh, warna[i], 12);
    if (!i) { // kotak terbesar memanjang: persen di kiri, nama di kanan
      g.font = FONT_MEREK(46, 800);
      const besar = muat(persen, Math.min(170, bh * .8), bw - 92 - Math.min(bw * .52, g.measureText(d.nama).width)); // tidak menyentuh namanya
      rapat('-7px');
      teks(persen, bx + 28, by + bh / 2 + besar * .36, besar, latar, 800);
      rapat('0px');
      teks(d.nama, bx + bw - 32, by + bh / 2 + (aman ? 16 : -6), 46, tinta, 800, 'right', bw * .52);
      if (!aman) teks('Rp' + rpPendek(d.v), bx + bw - 32, by + bh / 2 + 46, 36, tinta, 600, 'right');
      return;
    }
    if (bh < (aman ? 150 : 204)) { // kotak pendek: persen di kiri, nama & jumlah di kanannya, supaya tidak bertumpuk
      rapat('-2px');
      teks(persen, bx + 22, by + bh / 2 + 19, 52, tinta, 800);
      const lp = g.measureText(persen).width + 40;
      rapat('0px');
      const kecil = bh < 68 ? 4 : 0; // kotak paling tipis: hurufnya sedikit lebih kecil
      teks(d.nama, bx + bw - 22, by + bh / 2 + (aman ? 10 : -7 + kecil / 2), 28 - kecil, tinta, 800, 'right', bw - lp - 22);
      if (!aman) teks('Rp' + rpPendek(d.v), bx + bw - 22, by + bh / 2 + 24 - kecil / 2, 26 - kecil, tinta, 600, 'right', bw - lp - 22);
      return;
    }
    rapat('-3px');
    teks(persen, bx + 28, by + 84, 72, tinta, 800, 'left', bw - 50);
    rapat('0px');
    teks(d.nama, bx + 28, by + bh - (aman ? 28 : 66), 32, tinta, 800, 'left', bw - 50);
    if (!aman) teks('Rp' + rpPendek(d.v), bx + 28, by + bh - 26, 30, tinta, 600, 'left', bw - 50);
  });
}

/**
 * Kilas balik satu tahun sebagai satu gambar 1080×1920: cadangan untuk browser yang belum bisa membuat video (slide-nya di app-interaksi.js).
 * aman: tanpa nominal.
 */
async function bagikanTahunan(th, aman) {
  const rpA = v => (aman ? 'Rp•••' : rp(v)), rpPendekA = v => (aman ? 'Rp•••' : 'Rp' + rpPendek(v));
  const bulan = Array.from({ length: 12 }, (_, i) => th + '-' + String(i + 1).padStart(2, '0'));
  const data = bulan.map(ringkasBulan);
  const masuk = data.reduce((a, x) => a + x.masuk, 0), keluar = data.reduce((a, x) => a + x.keluar, 0);
  const per = {};
  data.forEach(x => Object.keys(x.kategori).forEach(n => { per[n] = (per[n] || 0) + x.kategori[n]; }));
  const kini = periodeSekarang();
  const selesai = bulan.map((k, i) => ({ k, x: data[i] })).filter(o => o.k < kini && o.x.keluar);
  // Terhemat/terboros dibandingkan tanpa pengeluaran wajib; angka yang ditulis tetap total pengeluaran bulan itu.
  const wajib = namaKategoriWajib();
  const bebas = o => o.x.keluar - jumlahWajib(o.x, wajib);
  const hemat = selesai.slice().sort((a, b) => bebas(a) - bebas(b))[0];
  const boros = selesai.slice().sort((a, b) => bebas(b) - bebas(a))[0];
  const rata = rataPengeluaran(bulan, data);

  // 1080×1920 (9:16, pas untuk Status WhatsApp & Story Instagram): satu warna rata, datanya yang jadi gambar (lihat gambarStory di muda.js).
  const W = 1080, H = 1920, P = 84, LB = W - P * 2;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (!g.roundRect) g.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  try { await document.fonts.ready; } catch (e) { /* font cadangan */ }
  const { teks, kotak, muat, rapat } = alatPoster(g);
  const { HITAM } = POSTER;
  const latar = latarPoster(bulan[11] < kini ? nilaiRapor({ masuk, keluar }) : null); // tahun berjalan belum dinilai
  g.fillStyle = latar; g.fillRect(0, 0, W, H);

  kopMerek(g, P, 150, 36, HITAM);
  teks(T('Kilas balik'), P, 246, 40, HITAM, 700);
  rapat('-12px');
  teks(String(th), P - 8, 454, 226, HITAM, 800);
  rapat('0px');

  const peta = bagianKategori({ kategori: per });
  if (peta.length) gambarPetaKotak(g, peta, keluar, [P, 500, LB, 520], latar, aman);
  else teks(T('Belum ada pengeluaran.'), P, 620, 44, HITAM, 700);

  // Jumlah setahun, sekaligus keterangan warna grafik: pemasukan putih, pengeluaran hitam.
  [[T('Pemasukan'), masuk, '#ffffff'], [T('Pengeluaran'), keluar, HITAM]].forEach(([label, v, warna], i) => {
    const x = P + i * LB / 2;
    kotak(x, 1066, 28, 28, warna, 6);
    teks(label, x + 42, 1092, 32, HITAM, 600, 'left', LB / 2 - 62);
    rapat('-2px');
    teks(rpA(v), x, 1158, muat(rpA(v), 58, LB / 2 - 30), HITAM, 800);
    rapat('0px');
  });

  // Grafik 12 bulan, rata di garis dasar. Bulan tanpa catatan: titik kecil.
  const sorot = hemat && boros && hemat.k !== boros.k;
  const dasar = sorot ? 1382 : 1426, tinggi = dasar - 1196, kolom = LB / 12, bw = (kolom - 14) / 2;
  const maks = Math.max(1, ...data.map(x => Math.max(x.masuk, x.keluar)));
  data.forEach((x, i) => {
    const kx = P + i * kolom + 7;
    if (!x.masuk && !x.keluar) { g.fillStyle = 'rgba(17,20,18,.35)'; g.beginPath(); g.arc(kx + bw, dasar - 7, 7, 0, Math.PI * 2); g.fill(); }
    [[x.masuk, '#ffffff'], [x.keluar, HITAM]].forEach(([v, warna], n) => {
      if (v > 0) { const t = Math.max(6, v / maks * tinggi); g.fillStyle = warna; g.fillRect(kx + n * bw, dasar - t, bw, t); }
    });
    teks(NAMA_BULAN_PENDEK[i], kx + bw, dasar + 40, 26, HITAM, 700, 'center');
  });
  if (sorot) {
    const isi = o => ({ bulan: NAMA_BULAN_PENDEK[bulan.indexOf(o.k)], jumlah: rpPendekA(o.x.keluar) });
    const polos = t => t.replace(/^\S+\s/, ''); // tanpa emoji di depan
    teks(polos(T('🌱 Paling hemat: {bulan} ({jumlah})', isi(hemat))), P, 1482, 30, HITAM, 700, 'left', LB / 2 - 16);
    teks(polos(T('🔥 Paling boros: {bulan} ({jumlah})', isi(boros))), W - P, 1482, 30, HITAM, 700, 'right', LB / 2 - 16);
  }

  // Tiga angka, dipisah garis
  const selisih = masuk - keluar;
  g.fillStyle = HITAM; g.fillRect(P, 1512, LB, 5);
  const angka = [[T('Selisih'), (selisih < 0 && !aman ? '−' : '') + rpPendekA(Math.abs(selisih))], [T('Rata-rata / bulan'), rpPendekA(rata.nilai)],
    [T('Disisihkan'), masuk ? Math.round(selisih / masuk * 100) + '%' : '–']];
  const besar = Math.min(...angka.map(([, isi]) => muat(isi, 84, LB / 3 - 40)));
  angka.forEach(([label, isi], i) => {
    const x = P + i * LB / 3;
    teks(label, x, 1572, 32, HITAM, 600, 'left', LB / 3 - 20);
    rapat('-3px');
    teks(isi, x, 1664, besar, HITAM, 800);
    rapat('0px');
  });

  kotak(P, 1734, LB, 116, HITAM, 58);
  teks(TAUTAN_PROMO, W / 2, 1806, 42, '#ffffff', 800, 'center');

  await bagikanKanvas(c, 'kilas-balik-' + th + '.png', T('Kilas balik {tahun}', { tahun: th }), keteranganTahun(th, aman));
}
function keteranganTahun(th, aman) {
  if (aman) return T('Kilas balik keuangan saya sepanjang {tahun}', { tahun: th });
  const t = [0, 0];
  for (let i = 1; i < 13; i++) { const x = ringkasBulan(th + '-' + String(i).padStart(2, '0')); t[0] += x.masuk; t[1] += x.keluar; }
  return T('Kilas balik keuangan {tahun}: pemasukan {masuk}, pengeluaran {keluar}, selisih {selisih}.', { tahun: th, masuk: rp(t[0]), keluar: rp(t[1]), selisih: rp(t[0] - t[1]) });
}

/** Grafik batang berkelompok: 2 seri, satu sumbu, ujung atas membulat 4px, celah 2px antar batang. */
function grafikBulanan(bulan, data, pilih, W = 340, H = 190) {
  const kiri = 36, bawah = 22, atas = 18;
  const tinggi = H - bawah - atas;
  const skala = angkaBulat(Math.max(1, ...data.map(x => Math.max(x.masuk, x.keluar))));
  const y = v => atas + tinggi - v / skala * tinggi;
  const lebarGrup = (W - kiri) / bulan.length;
  const bw = Math.min(38, (lebarGrup - 10) / 2);
  const dasar = y(0);

  const grid = [skala / 2, skala].map(v => `
    <line class="grid" x1="${kiri}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="sumbu" x="${kiri - 6}" y="${y(v) + 3}" text-anchor="end">${rpPendek(v)}</text>`).join('');

  const grup = bulan.map((k, i) => {
    const x0 = kiri + i * lebarGrup;
    const cx = x0 + lebarGrup / 2;
    const d = data[i];
    const aktif = k === pilih;
    return `
      ${aktif ? `<rect class="pilih" x="${x0 + 1}" y="${atas}" width="${lebarGrup - 2}" height="${tinggi}" rx="6"/>` : ''}
      ${batang(cx - 1 - bw, y(d.masuk), bw, dasar, 'seri-1', i * 35)}
      ${batang(cx + 1, y(d.keluar), bw, dasar, 'seri-2', i * 35 + 20)}
      ${lebarGrup < 76 ? '' : [[d.masuk, -1], [d.keluar, 1]].map(([v, s]) => (v ? `<text class="angka ${aktif ? 'aktif' : ''}" x="${cx + s * Math.max(20, 1 + bw / 2)}" y="${y(v) - 5}" text-anchor="middle">${rpPendek(v)}</text>` : '')).join('')}
      <text class="sumbu ${aktif ? 'aktif' : ''}" x="${cx}" y="${H - 6}" text-anchor="middle">${bulanPendek(k)}</text>
      <rect class="hit" x="${x0}" y="0" width="${lebarGrup}" height="${H}" data-aksi="lap-bulan" data-bulan="${k}">
        <title>${T('{bulan}: pemasukan {masuk}, pengeluaran {keluar}', { bulan: namaBulan(k), masuk: rp(d.masuk), keluar: rp(d.keluar) })}</title></rect>`;
  }).join('');

  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Pemasukan dan pengeluaran per bulan')}">
    ${grid}<line class="dasar" x1="${kiri}" x2="${W}" y1="${dasar}" y2="${dasar}"/>${grup}</svg>`;
}

/** Tren pemasukan & pengeluaran sebagai garis, titik tiap bulan. */
function grafikGaris(bulan, data, pilih, W = 340, H = 190) {
  const kiri = 36, bawah = 22, atas = 10;
  const tinggi = H - bawah - atas;
  const skala = angkaBulat(Math.max(1, ...data.map(x => Math.max(x.masuk, x.keluar))));
  const y = v => atas + tinggi - v / skala * tinggi;
  const lebarGrup = (W - kiri) / bulan.length;
  const cx = i => kiri + i * lebarGrup + lebarGrup / 2;
  // Bulan setelah bulan ini (tahun berjalan) belum terjadi: garis berhenti di bulan terakhir yang ada datanya.
  const akhir = data.reduce((a, d, i) => (d.masuk || d.keluar ? i : a), -1);
  const garis = (f, kelas) => {
    if (akhir < 0) return '';
    const titik = data.slice(0, akhir + 1).map((d, i) => [cx(i), y(d[f])]);
    const jalur = jalurHalus(titik);
    const area = titik.length > 1 ? `${jalur} L${titik[titik.length - 1][0]},${y(0)} L${titik[0][0]},${y(0)} Z` : '';
    return `
      ${area ? `<path class="area ${kelas}" d="${area}"/>` : ''}
      <path class="garis ${kelas}" d="${jalur}" pathLength="1"/>
      ${titik.map(([x, yy], i) => `<circle class="titik ${kelas}" cx="${x}" cy="${yy}" r="${bulan[i] === pilih ? 4.5 : 2.8}" style="animation-delay:${(0.35 + i * 0.05).toFixed(2)}s"/>`).join('')}`;
  };

  const grid = [skala / 2, skala].map(v => `
    <line class="grid" x1="${kiri}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="sumbu" x="${kiri - 6}" y="${y(v) + 3}" text-anchor="end">${rpPendek(v)}</text>`).join('');
  const label = bulan.map((k, i) => `
    ${k === pilih ? `<rect class="pilih" x="${kiri + i * lebarGrup + 1}" y="${atas - 4}" width="${lebarGrup - 2}" height="${tinggi + 4}" rx="6"/>` : ''}
    <text class="sumbu ${k === pilih ? 'aktif' : ''}" x="${cx(i)}" y="${H - 6}" text-anchor="middle">${bulanPendek(k)}</text>`).join('');

  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Tren pemasukan dan pengeluaran per bulan')}">
    ${grid}${label}<line class="dasar" x1="${kiri}" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>
    ${garis('masuk', 'seri-1')}${garis('keluar', 'seri-2')}${areaKetuk(bulan, data, kiri, lebarGrup, H)}</svg>`;
}

/**
 * Kurva halus melewati semua titik (spline kubik monoton, Fritsch–Carlson): melengkung tanpa "melampaui"
 * nilai aslinya, jadi tidak pernah tergambar di bawah nol atau di atas nilai tertinggi.
 */
function jalurHalus(t) {
  const f = v => Math.round(v * 10) / 10;
  if (t.length < 3) return t.map(([x, y], i) => (i ? 'L' : 'M') + f(x) + ',' + f(y)).join(' ');
  const n = t.length, dx = [], s = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = t[i + 1][0] - t[i][0]; s[i] = (t[i + 1][1] - t[i][1]) / dx[i]; }
  m[0] = s[0];
  m[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / s[i], b = m[i + 1] / s[i], h = a * a + b * b;
    if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * s[i]; m[i + 1] = k * b * s[i]; }
  }
  let d = 'M' + f(t[0][0]) + ',' + f(t[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${f(t[i][0] + h)},${f(t[i][1] + m[i] * h)} ${f(t[i + 1][0] - h)},${f(t[i + 1][1] - m[i + 1] * h)} ${f(t[i + 1][0])},${f(t[i + 1][1])}`;
  }
  return d;
}

/** Selisih (pemasukan − pengeluaran) per bulan: batang ke atas = surplus, ke bawah = defisit. */
function grafikSelisih(bulan, data, pilih, W = 340, H = 190) {
  const kiri = 36, bawah = 22, atas = 18;
  const tinggi = H - bawah - atas;
  const nilai = data.map(d => d.masuk - d.keluar);
  const skala = angkaBulat(Math.max(1, ...nilai.map(Math.abs)));
  const adaMinus = nilai.some(v => v < 0);
  const bawahSkala = adaMinus ? -skala : 0;
  const y = v => atas + (skala - v) / (skala - bawahSkala) * tinggi;
  const lebarGrup = (W - kiri) / bulan.length;
  const bw = Math.min(36, lebarGrup - 8);
  const nol = y(0);

  const grid = (adaMinus ? [skala, -skala] : [skala / 2, skala]).map(v => `
    <line class="grid" x1="${kiri}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="sumbu" x="${kiri - 6}" y="${y(v) + 3}" text-anchor="end">${v < 0 ? '−' : ''}${rpPendek(Math.abs(v))}</text>`).join('');
  const grup = bulan.map((k, i) => {
    const x0 = kiri + i * lebarGrup;
    const cx = x0 + lebarGrup / 2;
    const v = nilai[i];
    const h = Math.abs(y(v) - nol);
    return `
      ${k === pilih ? `<rect class="pilih" x="${x0 + 1}" y="${atas}" width="${lebarGrup - 2}" height="${tinggi}" rx="6"/>` : ''}
      ${h >= 0.5 ? `<rect class="${v >= 0 ? 'surplus' : 'defisit'} tumbuh" style="animation-delay:${i * 35}ms" x="${cx - bw / 2}" y="${Math.min(y(v), nol)}" width="${bw}" height="${h}" rx="${Math.min(5, h / 2, bw / 2)}"/>` : ''}
      ${v && lebarGrup >= 40 ? `<text class="angka ${k === pilih ? 'aktif' : ''}" x="${cx}" y="${(v > 0 ? y(v) : nol) - 5}" text-anchor="middle">${v < 0 ? '−' : ''}${rpPendek(Math.abs(v))}</text>` : ''}
      <text class="sumbu ${k === pilih ? 'aktif' : ''}" x="${cx}" y="${H - 6}" text-anchor="middle">${bulanPendek(k)}</text>`;
  }).join('');

  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Selisih pemasukan dan pengeluaran per bulan')}">
    ${grid}<line class="dasar" x1="${kiri}" x2="${W}" y1="${nol}" y2="${nol}"/>${grup}${areaKetuk(bulan, data, kiri, lebarGrup, H)}</svg>`;
}

/** Area ketuk per bulan (sama untuk semua jenis grafik bulanan): membuka rincian bulan itu. */
function areaKetuk(bulan, data, kiri, lebarGrup, H) {
  return bulan.map((k, i) => `<rect class="hit" x="${kiri + i * lebarGrup}" y="0" width="${lebarGrup}" height="${H}" data-aksi="lap-bulan" data-bulan="${k}">
    <title>${T('{bulan}: pemasukan {masuk}, pengeluaran {keluar}, selisih {selisih}', { bulan: namaBulan(k), masuk: rp(data[i].masuk), keluar: rp(data[i].keluar), selisih: rp(data[i].masuk - data[i].keluar) })}</title></rect>`).join('');
}

/** Jenis grafik bulanan di Laporan; digeser ke samping (scroll-snap) atau lewat titik di bawahnya. */
const JENIS_GRAFIK = [
  { judul: T('Batang'), legenda: `<span><i class="sw seri-1"></i>${T('Pemasukan')}</span><span><i class="sw seri-2"></i>${T('Pengeluaran')}</span>`, gambar: grafikBulanan },
  { judul: T('Tren'), legenda: `<span><i class="sw seri-1"></i>${T('Pemasukan')}</span><span><i class="sw seri-2"></i>${T('Pengeluaran')}</span>`, gambar: grafikGaris },
  { judul: T('Selisih'), legenda: `<span><i class="sw surplus"></i>${T('Surplus')}</span><span><i class="sw defisit"></i>${T('Defisit')}</span>`, gambar: grafikSelisih },
];

/**
 * Animasi grafik diputar setiap kali sebuah grafik tampil: saat Laporan dibuka / tahun diganti, dan setiap kali
 * pengguna menggeser ke grafik lain (lihat putarGrafik). Digambar ulang karena ketuk bulan → tanpa animasi (diam).
 */
let kunciAnimasiGrafik = '';

function geserGrafik(pilih) {
  const bulan = bulanGrafik(), data = bulan.map(ringkasBulan);
  const aktif = S.grafikLaporan || 0;
  const diam = kunciAnimasiGrafik === String(S.tahun);
  kunciAnimasiGrafik = String(S.tahun);
  return `
    <div class="titik-grafik segmen segmen-kecil" role="tablist" aria-label="${T('Jenis grafik')}">
      ${JENIS_GRAFIK.map((j, i) => `<button type="button" role="tab" class="${i === aktif ? 'aktif' : ''}" aria-selected="${i === aktif}"
        data-aksi="jenis-grafik" data-i="${i}">${j.judul}</button>`).join('')}
    </div>
    <div class="geser-grafik" id="geser-grafik" data-diam="${diam ? '1' : ''}" aria-roledescription="carousel" aria-label="${T('Grafik per bulan, geser untuk ganti jenis')}">
      ${JENIS_GRAFIK.map((j, i) => `
        <div class="slide-grafik" role="group" aria-label="${T('{judul} ({i} dari {n})', { judul: j.judul, i: i + 1, n: JENIS_GRAFIK.length })}">
          <div class="legenda">${j.legenda}</div>
          <div class="lentur" data-g="${i}">${j.gambar(bulan, data, pilih)}</div>
        </div>`).join('')}
    </div>`;
}

/** Setelah render: kembalikan posisi geser grafik & pantau geserannya. */
/** Putar ulang animasi satu slide grafik; slide lain dikembalikan ke keadaan awal supaya beranimasi lagi saat didatangi. */
function putarGrafik(el, i, tanpaAnimasi) {
  el.querySelectorAll('.slide-grafik').forEach((slide, n) => {
    slide.classList.remove('main', 'diam');
    if (n !== i) return;
    if (tanpaAnimasi) { slide.classList.add('diam'); return; }
    void slide.offsetWidth; // paksa browser memulai animasi dari awal
    slide.classList.add('main');
  });
}

function pasangGeserGrafik() {
  const el = $('#geser-grafik');
  if (!el) return;
  el.scrollLeft = (S.grafikLaporan || 0) * el.clientWidth;
  putarGrafik(el, S.grafikLaporan || 0, el.dataset.diam === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Di grafik pertama dan terakhir, geseran yang sudah mentok diteruskan jadi pindah tab.
  const izin = () => { el.style.touchAction = (el.scrollLeft < 2 ? 'pan-right' : el.scrollLeft > el.scrollWidth - el.clientWidth - 2 ? 'pan-left' : 'pan-x') + ' pan-y'; };
  izin();
  let timer = 0;
  el.addEventListener('scroll', () => {
    izin();
    clearTimeout(timer);
    timer = setTimeout(() => {
      const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      if (i === (S.grafikLaporan || 0)) return;
      S.grafikLaporan = i;
      putarGrafik(el, i, matchMedia('(prefers-reduced-motion: reduce)').matches);
      document.querySelectorAll('.titik-grafik button').forEach((b, n) => {
        b.classList.toggle('aktif', n === i);
        b.setAttribute('aria-selected', n === i);
      });
    }, 80);
  }, { passive: true });
}

/** Batang vertikal dengan sudut atas membulat, menempel di garis dasar; tumbuh dari bawah setelah `jeda` ms. */
function batang(x, yAtas, w, yDasar, kelas, jeda = 0) {
  const h = yDasar - yAtas;
  if (h < 0.5) return '';
  const r = Math.min(5, h, w / 2);
  return `<path class="${kelas} tumbuh" style="animation-delay:${jeda}ms" d="M${x},${yDasar} V${yAtas + r} Q${x},${yAtas} ${x + r},${yAtas} H${x + w - r} Q${x + w},${yAtas} ${x + w},${yAtas + r} V${yDasar} Z"/>`;
}

/** Membulatkan ke atas ke angka "rapi" untuk batas sumbu: 1, 2, 2,5, 5 × 10^n. */
function angkaBulat(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

/** Per kategori dari ringkasan periode: pengeluaran (kategori) atau pemasukan (kategoriMasuk). */
function kategoriRingkas(x, tipe) {
  return (tipe === TIPE.MASUK ? x.kategoriMasuk : x.kategori) || {};
}

function kartuKategoriLaporan(pilih, data) {
  const setahun = S.lapKategori === 'tahun';
  const tipe = S.lapTipe === TIPE.MASUK ? TIPE.MASUK : TIPE.KELUAR;
  const per = {};
  (setahun ? data : [ringkasBulan(pilih)]).forEach(x => {
    const k = kategoriRingkas(x, tipe);
    Object.keys(k).forEach(n => { per[n] = (per[n] || 0) + k[n]; });
  });
  const trx = setahun ? null : trxLaporan(pilih), isiBulan = setahun ? data.filter(x => kategoriRingkas(x, tipe) && adaIsi(x)).length : 0;
  const rinci = n => {
    if (setahun) return isiBulan > 1 ? T('{jumlah} per bulan', { jumlah: rp(Math.round(per[n] / isiBulan)) }) : '';
    const k = trx ? trx.filter(t => t.tipe === tipe && t.kategori === n).length : 0;
    return k ? T('{n} transaksi', { n: k }) : '';
  };
  const urut = Object.keys(per).filter(n => per[n] > 0).map(n => ({ asli: n, ikon: ikonKategori(n, tipe), nama: namaT(n), nilai: per[n], rinci: rinci(n) })).sort((a, b) => b.nilai - a.nilai);
  urut.forEach((x, i) => { x.warna = WARNA_CINCIN[Math.min(i, WARNA_CINCIN.length - 1)]; }); // titik di daftar sewarna dengan ruasnya
  const total = urut.reduce((a, x) => a + x.nilai, 0);
  const pil = (aksi, nilai, aktif, label) => `<button type="button" class="${aktif ? 'aktif' : ''}" aria-pressed="${aktif}" data-aksi="${aksi}" data-mode="${esc(nilai)}">${label}</button>`;
  return `<section class="kartu">
    <h3 class="sr-only">${tipe === TIPE.MASUK ? T('Pemasukan per kategori') : T('Pengeluaran per kategori')}</h3>
    <div class="lap-saring">
      <div class="segmen segmen-kecil" role="group">${pil('lap-tipe', TIPE.KELUAR, tipe === TIPE.KELUAR, T('Pengeluaran'))}${pil('lap-tipe', TIPE.MASUK, tipe === TIPE.MASUK, T('Pemasukan'))}</div>
      <div class="segmen segmen-kecil" role="group">${pil('lap-kategori', 'bulan', !setahun, T('Bulan'))}${pil('lap-kategori', 'tahun', setahun, T('Tahun'))}</div>
    </div>
    ${urut.length
      ? cincinKategori(urut, total, tipe) + TOMBOL_SEMUA()
      : kosong('🧾', tipe === TIPE.MASUK ? T('Belum ada pemasukan.') : T('Belum ada pengeluaran.'))}
  </section>`;
}

/** Lembar tren satu kategori: 12 bulan di tahun yang dilihat, garis anggaran, dan pintu ke transaksinya di Riwayat. */
function bukaTrenKategori(nama, tipe) {
  const th = S.tahun;
  const bulan = Array.from({ length: 12 }, (_, i) => th + '-' + String(i + 1).padStart(2, '0'));
  const nilai = bulan.map(k => kategoriRingkas(ringkasBulan(k), tipe)[nama] || 0);
  const pilih = periodeLaporan();
  const kini = periodeSekarang();
  const selesai = nilai.filter((v, i) => (DEMO.aktif() || bulan[i] < kini) && adaIsi(ringkasBulan(bulan[i])));
  const rata = selesai.length ? Math.round(selesai.reduce((a, v) => a + v, 0) / selesai.length) : 0;
  const totalTahun = nilai.reduce((a, v) => a + v, 0);
  const kat = tipe === TIPE.KELUAR ? S.data.kategori.find(k => k.nama === nama && k.tipe === tipe) : null;
  const batas = kat && kat.anggaran > 0 ? kat.anggaran : 0;

  const W = 340, H = 170, kiri = 36, bawah = 22, atas = 8;
  const tinggi = H - bawah - atas;
  const skala = angkaBulat(Math.max(1, batas, ...nilai));
  const y = v => atas + tinggi - v / skala * tinggi;
  const lebarGrup = (W - kiri) / 12;
  const bw = Math.min(14, lebarGrup - 8);
  const kelas = tipe === TIPE.MASUK ? 'seri-1' : 'seri-2';
  const grafik = `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Tren {nama} per bulan', { nama: esc(namaT(nama)) })}">
    ${[skala / 2, skala].map(v => `<line class="grid" x1="${kiri}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>
      <text class="sumbu" x="${kiri - 6}" y="${y(v) + 3}" text-anchor="end">${rpPendek(v)}</text>`).join('')}
    <line class="dasar" x1="${kiri}" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>
    ${bulan.map((k, i) => {
      const cx = kiri + i * lebarGrup + lebarGrup / 2;
      const lewat = batas && nilai[i] > batas;
      return `${k === pilih ? `<rect class="pilih" x="${kiri + i * lebarGrup + 1}" y="${atas}" width="${lebarGrup - 2}" height="${tinggi}" rx="6"/>` : ''}
        ${batang(cx - bw / 2, y(nilai[i]), bw, y(0), lewat ? 'defisit' : kelas, i * 35)}
        <text class="sumbu ${k === pilih ? 'aktif' : ''}" x="${cx}" y="${H - 6}" text-anchor="middle">${NAMA_BULAN_PENDEK[i]}</text>
        <rect class="hit" x="${kiri + i * lebarGrup}" y="0" width="${lebarGrup}" height="${H}"><title>${esc(namaBulan(k))}: ${rp(nilai[i])}</title></rect>`;
    }).join('')}
    ${batas ? `<line class="garis-batas" x1="${kiri}" x2="${W}" y1="${y(batas)}" y2="${y(batas)}"/>` : ''}
  </svg>`;
  const tile = (label, isi, ket) => `<div class="tile"><small>${label}</small><b>${isi}</b>${ket ? `<span>${ket}</span>` : ''}</div>`;
  const lewatKali = batas ? nilai.filter(v => v > batas).length : 0;
  bukaSheet(`${ikonKategori(nama, tipe)} ${namaT(nama)}`, `
    <div class="kpi" style="margin-bottom:10px">
      ${tile(esc(namaBulan(pilih)), rp(kategoriRingkas(ringkasBulan(pilih), tipe)[nama] || 0), batas ? T('anggaran {jumlah}', { jumlah: rp(batas) }) : '')}
      ${tile(T('Rata-rata per bulan'), rp(rata), selesai.length ? T('{n} periode selesai', { n: selesai.length }) : '')}
      ${tile(T('Setahun {tahun}', { tahun: th }), rp(totalTahun), batas ? (lewatKali ? T('lewat anggaran {n}×', { n: lewatKali }) : T('selalu dalam anggaran 👍')) : '')}
    </div>
    <div class="slide-grafik main" style="padding:0">${grafik}</div>
    ${batas ? `<p class="info-kecil" style="text-align:left;margin-top:6px">${T('Garis putus-putus = anggaran saat ini. Batang merah = lewat anggaran.')}</p>` : ''}
    <div class="aksi-form" style="flex-direction:column;gap:8px;margin-top:14px">
      <button type="button" class="btn btn-utama" data-aksi="lap-riwayat" data-nama="${esc(nama)}" data-tipe="${esc(tipe)}" data-rentang="periode" data-bulan="${esc(pilih)}">${T('Lihat transaksi {bulan}', { bulan: esc(namaBulan(pilih)) })}</button>
      <button type="button" class="btn" data-aksi="lap-riwayat" data-nama="${esc(nama)}" data-tipe="${esc(tipe)}" data-rentang="tahun" data-bulan="${esc(pilih)}">${T('Lihat transaksi setahun {tahun}', { tahun: th })}</button>
    </div>`);
}

/**
 * Laporan → Anggaran: tiap kategori beranggaran, terpakai berapa dari batasnya di periode yang dilihat, lalu batang beberapa
 * periode terakhir terhadap garis batas. Memakai anggaran yang berlaku sekarang (riwayat anggaran tidak disimpan).
 */
function kartuAnggaranLaporan(pilih) {
  const kat = S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && k.anggaran > 0);
  if (!kat.length) {
    return `<section class="kartu" style="padding:4px 16px">
      <button class="baris" data-aksi="atur-anggaran"><span class="ikon-bulat">🎯</span>
        <span class="isi"><b>${T('Anggaran vs realisasi')}</b><small>${T('Atur anggaran per kategori untuk melihat bulan mana yang kebablasan')}</small></span>
        <span class="panah">${svg('maju')}</span></button></section>`;
  }
  // Batang riwayat: sampai 6 periode terakhir yang ada isinya, berakhir di periode yang dilihat.
  const deret = Array.from({ length: 6 }, (_, i) => geserPeriode(pilih, i - 5)).filter(b => b === pilih || adaIsi(ringkasBulan(b)));
  const status = (v, batas) => (v > batas ? 'lewat' : v >= batas * 0.8 ? 'hampir' : 'aman');
  const baris = kat.map(k => ({ k, v: ringkasBulan(pilih).kategori[k.nama] || 0, riwayat: deret.map(b => ({ b, v: ringkasBulan(b).kategori[k.nama] || 0 })) }))
    .sort((a, b) => b.v / b.k.anggaran - a.v / a.k.anggaran);
  const pakai = baris.reduce((a, x) => a + x.v, 0), batas = kat.reduce((a, k) => a + k.anggaran, 0);
  const grafik = ({ k, riwayat }) => {
    const maks = Math.max(k.anggaran * 1.15, ...riwayat.map(x => x.v));
    return `<span class="riwayat-anggaran lap-rinci"><span class="ra-batang" style="--batas:${(k.anggaran / maks * 100).toFixed(1)}%" aria-hidden="true">${riwayat.map(x => `<span><i class="${status(x.v, k.anggaran)}" style="height:${(x.v / maks * 100).toFixed(1)}%"></i></span>`).join('')}</span>
          <span class="ra-ket">${riwayat.map(x => `<small class="${x.b === pilih ? 'kini' : ''}">${esc(NAMA_BULAN_PENDEK[Number(x.b.slice(5, 7)) - 1])}<b>${rpPendek(x.v)}</b></small>`).join('')}</span></span>`;
  };
  return `<section class="kartu">
    <h3>${T('Anggaran')}</h3>
    <div class="total-anggaran ${pakai > batas ? 'lewat' : ''}"><small>${pakai > batas ? T('Lewat anggaran') : T('Sisa anggaran')} · ${esc(namaBulan(pilih))}</small><b>${rp(Math.abs(batas - pakai))}</b>
      <i class="lap-meter ${pakai > batas ? 'lewat' : ''}" aria-hidden="true"><i style="width:${Math.min(100, pakai / batas * 100)}%"></i></i>
      <small class="ket-meter"><span>${T('Terpakai {jumlah}', { jumlah: rp(pakai) })}</span><span>${T('dari {jumlah}', { jumlah: rp(batas) })}</span></small></div>
    <div class="daftar-anggaran-lap lap-daftar" data-rinci>${baris.map(x => { const st = status(x.v, x.k.anggaran), sisa = x.k.anggaran - x.v; return `
      <button type="button" class="baris-anggaran-lap ${st}" data-aksi="tren-kategori" data-nama="${esc(x.k.nama)}" data-tipe="${esc(TIPE.KELUAR)}">
        <span class="ikon">${ilus(ikonKategori(x.k.nama, TIPE.KELUAR))}</span>
        <span class="isi"><b>${esc(namaT(x.k.nama))}</b>
          <small>${T('dari {jumlah}', { jumlah: rp(x.k.anggaran) })}</small></span>
        <span class="nilai">${st === 'lewat' ? T('Lewat {jumlah}', { jumlah: rp(-sisa) }) : T('Sisa {jumlah}', { jumlah: rp(sisa) })}<small>${st === 'hampir' ? T('hampir habis') : T('{persen}% terpakai', { persen: Math.floor(x.v / x.k.anggaran * 100) })}</small></span>
        <span class="bar"><i style="width:${Math.min(100, x.v / x.k.anggaran * 100)}%"></i></span>
        ${deret.length > 1 ? grafik(x) : ''}
      </button>`; }).join('')}</div>
    ${TOMBOL_SEMUA()}
    ${deret.length > 1 ? `<p class="info-kecil ket-batas lap-tambahan">${T('Garis putus-putus = batas anggaran sekarang. Batang yang melewatinya berwarna merah.')}</p>` : ''}
  </section>`;
}

// ---------- Laporan: sorotan, donat kategori, pola belanja, transaksi terbesar ----------

/** Transaksi rinci hanya tersedia untuk periode yang sedang dimuat (S.data.bulan); periode lain cukup ringkasan bulanan. */
const trxLaporan = pilih => (S.data.bulan === pilih ? S.data.transaksi : null);
const WARNA_DONAT = ['#0E7C86', '#F5A524', '#2A78D6', '#E8553E', '#65A30D', '#94A3B8']; // teal dan amber merek lebih dulu, tanpa pink/ungu
const WARNA_CINCIN = ['#17858d', '#c47a0c', '#3274c4', '#c9513d', '#5a8a1c', '#4b6fa8', '#2a8aa8', '#8a7a55', '#6b7c86']; // ruas cincin Laporan: cukup gelap untuk kartu terang, cukup terang untuk kartu gelap
const NAMA_HARI_SEMINGGU = [T('Sen'), T('Sel'), T('Rab'), T('Kam'), T('Jum'), T('Sab'), T('Min')];

/** Wawasan otomatis untuk periode terpilih, disusun dari yang paling berguna. */
function kartuSorotan(pilih) {
  const r = ringkasBulan(pilih);
  const trx = trxLaporan(pilih);
  const rentang = SERVER.rentangPeriode(pilih, S.data.mulaiPeriode || 1);
  const hari = hariTerakhirLaporan();
  const akhir = rentang.akhir < hari ? rentang.akhir : hari;
  const jumlahHari = Math.max(1, Math.round((keTanggal(akhir) - keTanggal(rentang.awal)) / 864e5) + 1);
  const butir = [];
  const tambah = (ikon, judul, ket, kelas) => butir.push({ ikon, judul, ket, kelas: kelas || '' });

  if (r.keluar) tambah(svg('kalender'), T('{jumlah} per hari', { jumlah: rp(Math.round(r.keluar / jumlahHari)) }), T('Rata-rata pengeluaran selama {n} hari', { n: jumlahHari }));
  if (r.masuk) {
    const rasio = Math.round((r.masuk - r.keluar) / r.masuk * 100);
    tambah(svg(rasio >= 20 ? 'celengan' : rasio >= 0 ? 'senyum' : 'peringatan'), rasio >= 0 ? T('Tersisa {persen}% dari pemasukan', { persen: Math.abs(rasio) }) : T('Minus {persen}% dari pemasukan', { persen: Math.abs(rasio) }),
      rasio >= 20 ? T('Bagus! Di atas 20% yang biasa disarankan') : rasio >= 0 ? T('Coba sisihkan minimal 20% untuk ditabung') : T('Pengeluaran lebih besar dari pemasukan'),
      rasio >= 20 ? 'baik' : rasio < 0 ? 'buruk' : '');
  }
  // Naik/turun dibanding periode lalu tanpa pengeluaran wajib, supaya kiriman bulanan tidak terbaca boros.
  const wajib = namaKategoriWajib();
  const pb = bandingPeriode(pilih, 'lalu');
  const kiniBebas = pb.kini.keluar - jumlahWajib(pb.kini, wajib), laluBebas = pb.lalu.keluar - jumlahWajib(pb.lalu, wajib);
  if (kiniBebas > 0 && laluBebas > 0) {
    const p = Math.round((kiniBebas - laluBebas) / laluBebas * 100);
    const tanpaWajib = wajib.size && (kiniBebas !== pb.kini.keluar || laluBebas !== pb.lalu.keluar) ? ' · ' + T('tanpa pengeluaran wajib') : '';
    const ket = (pb.sebagian
      ? T('Dibanding {bulan} di hari ke-{n} yang sama ({jumlah})', { bulan: namaBulan(pb.bulanLalu), n: pb.hariKe, jumlah: rp(laluBebas) })
      : T('Dibanding {bulan} ({jumlah})', { bulan: namaBulan(pb.bulanLalu), jumlah: rp(laluBebas) })) + tanpaWajib;
    if (p) tambah(svg(p > 0 ? 'naik' : 'turun'), p > 0 ? T('Pengeluaran naik {persen}%', { persen: Math.abs(p) }) : T('Pengeluaran turun {persen}%', { persen: Math.abs(p) }), ket, p > 0 ? 'buruk' : 'baik');
  }
  const ramal = perkiraanAkhir(pilih);
  if (ramal) butir.unshift({ ikon: svg('ramal'), judul: T('Perkiraan akhir: {jumlah}', { jumlah: rp(ramal.nilai) }), ket: ramal.ket, kelas: ramal.kelas });
  const kat = Object.keys(r.kategori).map(n => ({ n, v: r.kategori[n] })).sort((a, b) => b.v - a.v)[0];
  if (kat && r.keluar) tambah(ilus(ikonKategori(kat.n, TIPE.KELUAR)), T('{nama} paling besar', { nama: esc(namaT(kat.n)) }), T('{jumlah} · {persen}% dari pengeluaran', { jumlah: rp(kat.v), persen: Math.round(kat.v / r.keluar * 100) }));
  const totalWajib = jumlahWajib(r, wajib);
  if (totalWajib) {
    const nama = Object.keys(r.kategori).filter(n => wajib.has(n) && r.kategori[n]).map(n => namaT(n)).join(', ');
    tambah(svg('gembok'), T('Pengeluaran wajib {jumlah}', { jumlah: rp(totalWajib) }), T('{nama} · {persen}% dari pengeluaran, tidak dihitung boros', { nama, persen: Math.round(totalWajib / r.keluar * 100) }));
  }
  if (trx) {
    const keluar = trx.filter(t => t.tipe === TIPE.KELUAR);
    const perHari = {};
    keluar.filter(t => keluarBebas(t, wajib)).forEach(t => { perHari[t.tanggal] = (perHari[t.tanggal] || 0) + t.jumlah; });
    const boros = Object.keys(perHari).sort((a, b) => perHari[b] - perHari[a])[0];
    if (boros) tambah(svg('nyala'), T('Paling boros: {hari}', { hari: esc(labelHariPendek(boros)) }), T('{jumlah} dalam sehari', { jumlah: rp(perHari[boros]) }));
    const tanpa = jumlahHari - Object.keys(perHari).filter(t => t >= rentang.awal && t <= akhir).length;
    if (keluar.length && tanpa > 0) tambah(svg('tunas'), T('{n} hari tanpa pengeluaran', { n: tanpa }), T('Hari tanpa jajan bikin saldo awet'), 'baik');
  }
  if (!butir.length) return '';
  const ai = (S.ringkasAi || {})[pilih];
  const bisaAi = S.data.kunciGemini && S.data.kunciGemini.length;
  return `<section class="kartu">
    <div class="kepala-kartu"><h3>${T('✨ Sorotan')}</h3>${TOMBOL_SEMUA()}
      <button type="button" class="chip chip-kilas" data-aksi="kilas-putar" data-bulan="${esc(pilih)}">${T('▶ Rapor bulanan')}</button></div>
    <div id="ringkas-ai">${ai ? kotakRingkasAi(ai, pilih) : ''}</div>
    <div class="sorotan lap-daftar">${butir.map(b => `
      <div class="butir-sorotan ${b.kelas}"><span class="ikon-sorotan">${b.ikon}</span>
        <span class="isi"><b>${b.judul}</b><small>${esc(b.ket)}</small></span></div>`).join('')}</div>
    ${bisaAi && !ai ? `<button type="button" class="tombol-tambah" style="margin-top:10px" data-aksi="ai-laporan" data-bulan="${esc(pilih)}">${T('✨ Jelaskan periode ini dengan AI')}</button>`
      : !bisaAi && !DEMO.aktif() ? `<button type="button" class="tombol-tambah" style="margin-top:10px" data-aksi="gemini">${T('✨ Aktifkan AI untuk penjelasan periode ini')}</button>` : ''}
  </section>`;
}

/**
 * Perkiraan pengeluaran di akhir periode berjalan, dari laju sejauh ini (mulai hari ke-5 supaya tidak liar).
 * Dibanding total anggaran kalau ada (hanya kategori yang dianggarkan, supaya yang diadu sepadan), kalau tidak dengan pemasukan periode ini.
 */
function perkiraanAkhir(pilih) {
  const st = S.data.setara;
  if (!st || st.bulan !== pilih || st.hariKe < 5) return null;
  const rentang = SERVER.rentangPeriode(pilih, S.data.mulaiPeriode || 1);
  const totalHari = Math.round((keTanggal(rentang.akhir) - keTanggal(rentang.awal)) / 864e5) + 1;
  if (st.hariKe >= totalHari || !st.ini.keluar) return null;
  // Pengeluaran wajib (biasanya sekali sebulan) tidak ikut dilipatgandakan: laju harian hanya dari pengeluaran lain.
  const namaWajib = namaKategoriWajib(), wajib = jumlahWajib(st.ini, namaWajib);
  const perHari = (st.ini.keluar - wajib) / st.hariKe;
  const nilai = Math.round((perHari * totalHari + wajib) / 1000) * 1000;
  const kat = S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && k.anggaran > 0), anggaran = kat.reduce((a, k) => a + k.anggaran, 0);
  const terpakai = Math.round(kat.reduce((a, k) => a + (st.ini.kategori[k.nama] || 0) * (namaWajib.has(k.nama) ? 1 : totalHari / st.hariKe), 0) / 1000) * 1000;
  const masuk = ringkasBulan(pilih).masuk;
  const dasar = T('Kalau laju belanja tetap {jumlah}/hari', { jumlah: rp(Math.round(perHari)) });
  if (anggaran) {
    return { nilai, kelas: terpakai > anggaran ? 'buruk' : 'baik',
      ket: (terpakai > anggaran ? T('Anggaran bisa lewat {jumlah} kalau lajunya tetap', { jumlah: rp(terpakai - anggaran) }) : T('Anggaran terpakai sekitar {jumlah} dari {batas} kalau lajunya tetap', { jumlah: rpPendek(terpakai), batas: rpPendek(anggaran) })) };
  }
  if (masuk) return { nilai, kelas: nilai > masuk ? 'buruk' : '', ket: dasar + ' · ' + (nilai > masuk ? T('melebihi pemasukan periode ini') : T('pemasukan periode ini {jumlah}', { jumlah: rp(masuk) })) };
  return { nilai, kelas: '', ket: dasar };
}

function kotakRingkasAi(teks, pilih) {
  return `<div class="ringkas-ai"><p>${esc(teks)}</p>
    <small>${T('✨ Ditulis AI Gemini dari angka ringkasan, bisa keliru.')}
      <button type="button" class="tombol-teks" data-aksi="ai-laporan" data-bulan="${esc(pilih)}" data-ulang="1">${T('Tulis ulang')}</button></small></div>`;
}

/** Angka ringkasan satu periode untuk dijelaskan AI. Catatan transaksi hanya dari 5 pengeluaran terbesar. */
function faktaLaporan(pilih) {
  const r = ringkasBulan(pilih);
  const pb = bandingPeriode(pilih, 'lalu');
  const pt = bandingPeriode(pilih, 'tahun');
  const atas = (o, n) => Object.keys(o || {}).map(k => ({ kategori: k, jumlah: o[k] })).sort((a, b) => b.jumlah - a.jumlah).slice(0, n);
  const trx = trxLaporan(pilih);
  const fakta = {
    periode: namaBulan(pilih),
    masihBerjalan: !!(S.data.setara && S.data.setara.bulan === pilih),
    hariKe: S.data.setara && S.data.setara.bulan === pilih ? S.data.setara.hariKe : undefined,
    pemasukan: r.masuk, pengeluaran: r.keluar, masukTabungan: r.ditabung,
    pengeluaranPerKategori: atas(r.kategori, 8),
    pemasukanPerKategori: atas(r.kategoriMasuk, 4),
    periodeLalu: { periode: namaBulan(pb.bulanLalu), pengeluaran: pb.lalu.keluar, hariYangSama: pb.sebagian, perKategori: atas(pb.lalu.kategori, 8) },
    tahunLalu: pt.lalu.keluar ? { periode: namaBulan(pt.bulanLalu), pengeluaran: pt.lalu.keluar, perKategori: atas(pt.lalu.kategori, 5) } : undefined,
    anggaran: S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && k.anggaran > 0).map(k => ({ kategori: k.nama, anggaran: k.anggaran, terpakai: r.kategori[k.nama] || 0 })),
  };
  const wajib = [...namaKategoriWajib()];
  if (wajib.length) fakta.kategoriPengeluaranWajib = wajib;
  const ramal = perkiraanAkhir(pilih);
  if (ramal) fakta.perkiraanPengeluaranAkhirPeriode = ramal.nilai;
  if (trx) {
    const keluar = trx.filter(t => t.tipe === TIPE.KELUAR);
    fakta.pengeluaranTerbesar = keluar.slice().sort((a, b) => b.jumlah - a.jumlah).slice(0, 5)
      .map(t => ({ tanggal: t.tanggal, kategori: t.kategori, jumlah: t.jumlah, catatan: t.catatan.slice(0, 40) }));
    const perHari = [0, 0, 0, 0, 0, 0, 0];
    keluar.forEach(t => { perHari[(keTanggal(t.tanggal).getDay() + 6) % 7] += t.jumlah; });
    fakta.pengeluaranPerHariSeminggu = { Senin: perHari[0], Selasa: perHari[1], Rabu: perHari[2], Kamis: perHari[3], Jumat: perHari[4], Sabtu: perHari[5], Minggu: perHari[6] };
    fakta.jumlahTransaksiPengeluaran = keluar.length;
  }
  return fakta;
}

/**
 * Cincin komposisi per kategori dengan ikon di ruasnya, plus daftarnya. Satu kategori terpilih (S.lapKategoriPilih, awalnya yang terbesar) dan
 * angkanya tampil di tengah cincin. Ketuk ruas/baris = pilih; ketuk tengah cincin atau baris yang sudah terpilih = lembar tren & transaksinya.
 */
function cincinKategori(urut, total, tipe) {
  const pilih = urut.find(x => x.asli === S.lapKategoriPilih) || urut[0];
  const R = 108, titik = (a, r = R) => `${(131 + r * Math.sin(a)).toFixed(2)} ${(131 - r * Math.cos(a)).toFixed(2)}`;
  const persen = x => Math.round(x.nilai / total * 100) + '%';
  const atribut = x => `data-aksi="pilih-kategori" data-nama="${esc(x.asli)}" data-tipe="${esc(tipe)}"`;
  let jalan = 0;
  const ruas = [], ikon = [];
  urut.forEach((x, i) => {
    const lebar = x.nilai / total * 2 * Math.PI, celah = urut.length > 1 ? Math.min(.028, lebar / 3) : .0001;
    const a = jalan + celah / 2, b = jalan + lebar - celah / 2, tengah = jalan + lebar / 2;
    ruas.push(`<path class="ruas ${x === pilih ? 'pilih' : ''}" ${atribut(x)} pathLength="100" stroke="${x.warna}" d="M${titik(a)}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${titik(b)}" style="--i:${i}"/>`);
    if (lebar > .34) ikon.push(`<span style="--i:${i};left:${((131 + R * Math.sin(tengah)) / 2.62).toFixed(2)}%;top:${((131 - R * Math.cos(tengah)) / 2.62).toFixed(2)}%">${ilus(x.ikon)}</span>`);
    jalan += lebar;
  });
  return `<div class="cincin-kat"><svg viewBox="0 0 262 262" role="img" aria-label="${T('Komposisi pengeluaran per kategori')}">${ruas.join('')}</svg>${ikon.join('')}
      <button type="button" class="tengah-kat" data-aksi="tren-kategori" data-nama="${esc(pilih.asli)}" data-tipe="${esc(tipe)}"><span>${esc(pilih.nama)}</span><b class="hitung">${rp(pilih.nilai)}</b><small>${ketKategori(persen(pilih), pilih.rinci)}</small></button></div>
    <div class="lap-daftar daftar-kat">${urut.map(x => `
      <button type="button" class="baris-kat ${x === pilih ? 'pilih' : ''}" ${atribut(x)} data-tampil="${esc(x.nama)}" data-rp="${rp(x.nilai)}" data-ket="${esc(ketKategori(persen(x), x.rinci))}">
        <i style="background:${x.warna}"></i><span class="nama">${esc(x.nama)}</span><b class="nilai">${rp(x.nilai)}</b><span class="persen">${persen(x)}</span>${svg('maju')}</button>`).join('')}</div>`;
}
const ketKategori = (persen, rinci) => persen + (rinci ? ' · ' + rinci : '');
/** Ruas atau baris kategori diketuk. Diubah di tempat (tanpa render) supaya animasinya tidak mengulang. */
function pilihKategoriLaporan(el) {
  const { nama, tipe } = el.dataset, kartu = el.closest('.kartu');
  if (!kartu || !kartu.querySelector('.cincin-kat') || el.classList.contains('pilih')) return bukaTrenKategori(nama, tipe); // dari lembar "Lihat semua", atau ketukan kedua
  S.lapKategoriPilih = nama;
  kartu.querySelectorAll('.ruas, .baris-kat').forEach(x => x.classList.toggle('pilih', x.dataset.nama === nama));
  const d = [...kartu.querySelectorAll('.baris-kat')].find(x => x.dataset.nama === nama).dataset, tengah = kartu.querySelector('.tengah-kat'), angka = tengah.querySelector('b');
  tengah.dataset.nama = nama;
  tengah.querySelector('span').textContent = d.tampil;
  tengah.querySelector('small').textContent = d.ket;
  angka.dataset.giliran = ''; // hitungan naik yang masih jalan berhenti
  angka.textContent = angka.dataset.teks = d.rp;
}

/** Pengeluaran tiap hari di periode yang sedang dimuat. null = belum dimuat atau belum ada pengeluaran. */
function dataHarian(pilih) {
  const keluar = (trxLaporan(pilih) || []).filter(t => t.tipe === TIPE.KELUAR);
  if (!keluar.length) return null;
  const rentang = SERVER.rentangPeriode(pilih, S.data.mulaiPeriode || 1), batas = hariTerakhirLaporan(), per = {}, hari = [];
  keluar.forEach(t => { (per[t.tanggal] = per[t.tanggal] || { n: 0, trx: [] }).n += t.jumlah; per[t.tanggal].trx.push(t); });
  // Sengaja tidak memakai geserHari/isoDari: keduanya const di bagian bawah file, belum ada saat render awal.
  for (const d = keTanggal(rentang.awal); ; d.setDate(d.getDate() + 1)) {
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (iso > rentang.akhir) break;
    hari.push({ iso, tgl: d.getDate(), pekan: (d.getDay() + 6) % 7, n: per[iso] ? per[iso].n : 0, trx: per[iso] ? per[iso].trx.slice().sort((x, y) => y.jumlah - x.jumlah) : [], nanti: iso > batas });
  }
  const lewat = hari.filter(h => !h.nanti), maks = Math.max(1, ...hari.map(h => h.n));
  return { hari, maks, rata: lewat.reduce((x, h) => x + h.n, 0) / Math.max(1, lewat.length), pilih: hari.find(h => h.iso === S.lapHari) || hari.find(h => h.n === maks) };
}

/**
 * Kalender pengeluaran di kartu toska: makin terang tanggalnya, makin besar belanjanya. Satu hari terpilih (S.lapHari, awalnya yang terbesar):
 * angkanya di atas kalender, transaksinya di kartu bawah. Ketuk tanggal lain untuk pindah (pilihHariLaporan).
 */
function kartuPolaBelanja(pilih) {
  const d = dataHarian(pilih);
  if (!d) return '';
  const terang = n => { // di bawah .62 tulisannya putih, di atasnya gelap: latarnya sengaja melompat supaya dua-duanya terbaca
    const q = Math.sqrt(n / d.maks);
    return q > .62 ? { gelap: true, a: .5 + .5 * (q - .62) / .38 } : { gelap: false, a: .07 + .25 * q / .62 };
  };
  const geser = d.hari[0].pekan, baris = Math.ceil((geser + d.hari.length) / 7);
  return `<section class="kartu kartu-kal ${baris > 5 ? 'enam' : ''}">
    <h3 class="sr-only">${T('Pola belanja harian')}</h3>
    <div class="angka-hari" aria-live="polite">${angkaHari(d)}</div>
    <div class="kepala-hari" aria-hidden="true">${NAMA_HARI_SEMINGGU.map(h => `<span>${h}</span>`).join('')}</div>
    <div class="grid-hari">${'<span></span>'.repeat(geser)}${d.hari.map((h, i) => {
      const w = terang(h.n);
      return `<button type="button" class="${h === d.pilih ? 'pilih' : ''} ${w.gelap ? 'gelap' : ''} ${h.iso === hariIni() ? 'hari-ini' : ''} ${h.nanti && !h.n ? 'nanti' : ''}" data-aksi="hari-laporan" data-tgl="${h.iso}"
        aria-pressed="${h === d.pilih}" aria-label="${esc(labelHariPendek(h.iso))}: ${rp(h.n)}" style="--i:${Math.floor((i + geser) / 7) + h.pekan};--a:${w.a.toFixed(2)}">${h.tgl}</button>`;
    }).join('')}</div>
  </section>
  ${kartuIsiHari(d.pilih)}`;
}
function angkaHari(d) {
  const h = d.pilih, kali = d.rata ? h.n / d.rata : 0, jumlah = rpPendek(Math.round(d.rata));
  return `<p>${esc(labelHariPendek(h.iso))}${h.n === d.maks ? ' · ' + T('hari terbanyak') : ''}</p><b class="hitung">${rp(h.n)}</b>
      <p>${kali >= 1 ? T('{n}× rata-rata harian ({jumlah})', { n: kali.toLocaleString(LOKAL, { maximumFractionDigits: 1 }), jumlah }) : T('di bawah rata-rata harian ({jumlah})', { jumlah })}</p>`;
}
const kartuIsiHari = h => `<section class="kartu isi-hari"><h3>${T('Dibelanjakan untuk')}</h3>
    ${h.trx.length ? `<div class="lap-daftar">${h.trx.map(itemTrx).join('')}</div>${TOMBOL_SEMUA()}` : kosong('🌱', T('Tidak ada belanja di hari ini.'))}</section>`;
/** Tanggal diketuk: diubah di tempat (tanpa render) supaya animasinya tidak mengulang dan layarnya tidak bergeser. */
function pilihHariLaporan(el) {
  S.lapHari = el.dataset.tgl;
  const d = dataHarian(periodeLaporan()), kartu = el.closest('.kartu-kal');
  if (!d || !kartu) return;
  kartu.querySelectorAll('.grid-hari button').forEach(x => { x.classList.toggle('pilih', x === el); x.setAttribute('aria-pressed', x === el); });
  kartu.querySelector('.angka-hari').innerHTML = angkaHari(d);
  kartu.nextElementSibling.outerHTML = kartuIsiHari(d.pilih);
  const y = scrollY;
  muatkanLaporan(); // jumlah transaksinya lain: daftarnya dipotong ulang
  if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
}

function kartuTerbesar(pilih) {
  const trx = trxLaporan(pilih);
  if (!trx) return '';
  const atas = trx.filter(t => t.tipe === TIPE.KELUAR).sort((a, b) => b.jumlah - a.jumlah).slice(0, 10);
  if (!atas.length) return '';
  return `<section class="kartu" style="padding-bottom:6px">
    <h3>${T('Pengeluaran terbesar · {bulan}', { bulan: esc(namaBulan(pilih)) })}</h3>
    <div class="lap-daftar">${atas.map(itemTrx).join('')}</div>
    ${TOMBOL_SEMUA()}
  </section>`;
}

/** Pelengkap layar Pengeluaran terbesar kalau masih lega: jumlah & rata-rata transaksi, lalu pengeluaran per dompet. */
function kartuSelaTerbesar(pilih) {
  const keluar = (trxLaporan(pilih) || []).filter(t => t.tipe === TIPE.KELUAR);
  if (!keluar.length) return '';
  const total = keluar.reduce((a, t) => a + t.jumlah, 0), per = {};
  keluar.forEach(t => { per[t.dompet] = (per[t.dompet] || 0) + t.jumlah; });
  const urut = Object.keys(per).map(n => ({ ikon: ikonDompet(n), nama: namaT(n), nilai: per[n] })).sort((a, b) => b.nilai - a.nilai).slice(0, 5);
  return `<div class="kpi kpi-sela lap-tambahan">
      <div class="tile"><small>${T('Jumlah transaksi')}</small><b>${keluar.length}</b></div>
      <div class="tile"><small>${T('Rata-rata per transaksi')}</small><b>${rp(Math.round(total / keluar.length))}</b></div>
    </div>
    <section class="kartu lap-tambahan"><h3>${T('Pengeluaran per dompet')}</h3>
      <div class="lap-daftar">${barBerperingkat(urut, total)}</div></section>`;
}


function kartuBanding(pilih) {
  const mode = S.lapBanding === 'tahun' ? 'tahun' : 'lalu';
  const pb = bandingPeriode(pilih, mode);
  const lalu = pb.bulanLalu;
  const a = pb.kini.kategori;
  const b = pb.lalu.kategori;
  const pilihan = `<div class="chips">
      <button class="chip ${mode === 'lalu' ? 'aktif' : ''}" data-aksi="lap-banding" data-mode="lalu">${T('Periode lalu')}</button>
      <button class="chip ${mode === 'tahun' ? 'aktif' : ''}" data-aksi="lap-banding" data-mode="tahun">${T('Sama, tahun lalu')}</button>
    </div>`;
  if (!pb.lalu.keluar && !adaIsi(ringkasBulan(lalu))) {
    return `<section class="kartu"><h3>${T('Dibanding {bulan}', { bulan: esc(namaBulan(lalu)) })}</h3>${pilihan}
      ${kosong('🗓️', T('Belum ada catatan di {bulan}.', { bulan: esc(namaBulan(lalu)) }))}</section>`;
  }
  // Pengeluaran wajib tidak dibandingkan (naik/turunnya bukan soal boros/hemat).
  const wajib = namaKategoriWajib();
  const baris = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).filter(n => !wajib.has(n))
    .map(n => ({ nama: n, kini: a[n] || 0, lalu: b[n] || 0 }))
    .map(x => Object.assign(x, { selisih: x.kini - x.lalu }))
    .filter(x => x.selisih)
    .sort((p, q) => Math.abs(q.selisih) - Math.abs(p.selisih))
    .slice(0, 12);
  const maksBaris = Math.max(1, ...baris.map(x => Math.max(x.kini, x.lalu)));
  const delta = (s, dasar) => {
    if (!s) return T('sama');
    const persen = `<small>${dasar ? (s > 0 ? '+' : '−') + Math.abs(Math.round(s / dasar * 100)) + '%' : T('(baru)')}</small>`; // baris kedua: di HP sempit nominalnya tidak melipat
    return `<span class="${s > 0 ? 'naik' : 'turun'}">${s > 0 ? '▲' : '▼'} ${rp(Math.abs(s))}${persen}</span>`;
  };
  const totKini = pb.kini.keluar - jumlahWajib(pb.kini, wajib);
  const totLalu = pb.lalu.keluar - jumlahWajib(pb.lalu, wajib);
  const adaWajib = totKini !== pb.kini.keluar || totLalu !== pb.lalu.keluar;
  return `<section class="kartu">
    <h3>${T('Dibanding {bulan}', { bulan: esc(namaBulan(lalu)) })}</h3>
    ${pilihan}
    ${pb.sebagian ? `<p class="info-kecil" style="text-align:left;margin:-6px 0 4px">${T('Periode ini baru berjalan {n} hari, jadi keduanya dihitung sampai hari ke-{n} saja.', { n: pb.hariKe })}</p>` : ''}
    <div class="banding"><span class="isi"><b>${adaWajib ? T('Total di luar pengeluaran wajib') : T('Total pengeluaran')}</b><small>${rp(totLalu)} → ${rp(totKini)}</small></span>${delta(totKini - totLalu, totLalu)}</div>
    <div class="lap-daftar" data-rinci>${baris.map(x => `
      <div class="banding">
        <span class="ikon">${ilus(ikonKategori(x.nama, TIPE.KELUAR))}</span>
        <span class="isi"><b>${esc(namaT(x.nama))}</b><small>${rpPendek(x.lalu)} → ${rpPendek(x.kini)}</small>
          <i class="banding-batang" aria-hidden="true"><i style="width:${x.lalu / maksBaris * 100}%"></i><i class="${x.selisih > 0 ? 'naik' : 'turun'}" style="width:${x.kini / maksBaris * 100}%"></i></i></span>
        ${delta(x.selisih, x.lalu)}
      </div>`).join('') || `<p class="info-kecil">${T('Tidak ada perubahan per kategori.')}</p>`}</div>
    ${TOMBOL_SEMUA()}
    <p class="info-kecil" style="text-align:left">${baris.length ? T('▲ naik · ▼ turun · batang abu-abu = {bulan}', { bulan: esc(namaBulan(lalu)) }) : T('▲ pengeluaran naik · ▼ pengeluaran turun')}</p>
    ${grafikEnamPeriode(pilih)}
  </section>`;
}

/** Pelengkap Perbandingan kalau layarnya lega: pengeluaran 6 periode terakhir, tanpa pengeluaran wajib seperti angka di atasnya. */
function grafikEnamPeriode(pilih) {
  const wajib = namaKategoriWajib();
  const deret = [-5, -4, -3, -2, -1, 0].map(n => geserPeriode(pilih, n)).map(k => ({ k, x: ringkasBulan(k) })).map(o => ({ k: o.k, v: o.x.keluar - jumlahWajib(o.x, wajib), ada: adaIsi(o.x), w: jumlahWajib(o.x, wajib) }));
  while (deret.length && !deret[0].ada) deret.shift();
  if (deret.length < 2) return '';
  const maks = Math.max(1, ...deret.map(o => o.v));
  return `<div class="enam-periode lap-tambahan"><h4 class="sub-laporan">${T('{n} periode terakhir', { n: deret.length })}${deret.some(o => o.w) ? ` <small>${T('tanpa pengeluaran wajib')}</small>` : ''}</h4>
      <div class="pola-pekan" style="grid-template-columns:repeat(${deret.length},minmax(0,1fr))">${deret.map(o => `
        <button type="button" class="${o.k === pilih ? 'puncak' : ''}" data-aksi="lap-bulan" data-bulan="${o.k}" aria-label="${esc(namaBulan(o.k))}: ${rp(o.v)}"><span class="nilai-pekan">${o.v ? rpPendek(o.v) : '–'}</span>
          <span class="batang-pekan"><i style="height:${Math.max(o.v ? 4 : 0, o.v / maks * 100)}%"></i></span><small>${NAMA_BULAN_PENDEK[Number(o.k.slice(5)) - 1]}</small></button>`).join('')}</div></div>`;
}

// ---------- Halaman: Bandingkan (tabel 2–6 bulan / tahun berdampingan) ----------

const MAKS_KOLOM_KOMP = 6;
/** Pilihan terakhir selama aplikasi terbuka. bulan: kunci 'yyyy-mm', tahun: 'yyyy', urut kiri → kanan. asal: tab tujuan tombol kembali. */
const KOMP = { mode: 'bulan', bulan: [], tahun: [], asal: 'beranda' };

/** Dari Laporan: kolom terakhir = periode yang sedang dilihat di sana. Dari tempat lain: lanjut dengan pilihan terakhir. */
function bukaBandingkan() {
  if (S.tab !== 'bandingkan') KOMP.asal = S.tab === 'laporan' || S.tab === 'lainnya' ? S.tab : 'beranda';
  if (S.tab === 'laporan') {
    const pilih = periodeLaporan(), kini = periodeSekarang();
    aturBandingkan(pilih <= kini ? pilih : kini);
  }
  bukaHalaman('bandingkan');
}

/** Kolom awal: 4 bulan dan 3 tahun sampai periode `akhir`, tidak lebih lama dari catatan pertama (minimal 2 kolom). */
function aturBandingkan(akhir) {
  Object.assign(KOMP, kolomAwalKomp(akhir));
}
function kolomAwalKomp(akhir) {
  const pertama = Object.keys(S.data.bulanan || {}).sort()[0] || akhir;
  const ambil = (n, kunci, batas) => Array.from({ length: n }, (_, i) => kunci(i)).filter((k, i) => i < 2 || k >= batas).reverse();
  return { bulan: ambil(4, i => geserPeriode(akhir, -i), pertama), tahun: ambil(3, i => String(akhir.slice(0, 4) - i), pertama.slice(0, 4)) };
}

/** Periode yang bisa dipilih, terbaru dulu: dari tahun catatan pertama (minimal tahun lalu) sampai periode berjalan. */
function pilihanBandingkan() {
  const kini = periodeSekarang(), th = Number(kini.slice(0, 4));
  const awal = Math.min(th - 1, ...Object.keys(S.data.bulanan || {}).concat(KOMP.bulan, KOMP.tahun).map(k => Number(k.slice(0, 4))));
  const tahun = Array.from({ length: th - awal + 1 }, (_, i) => String(th - i));
  if (KOMP.mode === 'tahun') return tahun;
  return tahun.flatMap(t => Array.from({ length: 12 }, (_, i) => t + '-' + String(12 - i).padStart(2, '0'))).filter(k => k <= kini);
}
const namaKolomKomp = k => (k.length === 4 ? k : NAMA_BULAN_PENDEK[Number(k.slice(5)) - 1] + ' ' + k.slice(2, 4));

function viewBandingkan() {
  if (!KOMP.bulan.length) aturBandingkan(periodeSekarang());
  return `
    <div class="kepala kepala-kembali">
      <button class="tombol-ikon" data-aksi="tab" data-tab="${KOMP.asal}" aria-label="${T('Kembali')}">${svg('kembali')}</button>
      <h1>${T('Bandingkan')}</h1>
      <div class="segmen segmen-kecil komp-mode">${[['bulan', T('Bulan')], ['tahun', T('Tahun')]].map(([m, l]) =>
        `<button type="button" class="${KOMP.mode === m ? 'aktif' : ''}" data-aksi="komp-mode" data-mode="${m}" aria-pressed="${KOMP.mode === m}">${l}</button>`).join('')}</div>
    </div>
    <div id="komp-isi">${htmlBandingkan()}</div>`;
}

/** Kolom diganti/ditambah/dihapus: tabel digambar ulang tanpa menggeser posisi gulirnya. */
function gambarBandingkan() {
  const g = $('#komp-isi .komp-gulir');
  const x = g ? g.scrollLeft : 0, y = g ? g.scrollTop : 0;
  $('#komp-isi').innerHTML = htmlBandingkan();
  $('#komp-isi .komp-gulir').scrollTo(x, y);
}
/**
 * Lembar pemilih periode. i: kolom yang diganti, -1 = menambah kolom. Mode bulan: ‹ tahun › dan 12 kotak bulan;
 * mode tahun: kotak-kotak tahun. Periode yang sudah ada di tabel diberi titik.
 */
let pilihKomp = { i: -1, th: '' };
function bukaPilihKomp(i) {
  const kolom = KOMP[KOMP.mode];
  pilihKomp = { i, th: (i >= 0 ? kolom[i] : periodeSekarang()).slice(0, 4) };
  bukaSheet(i < 0 ? T('Tambah kolom') : T('Ganti {nama}', { nama: namaKolomKomp(kolom[i]) }), '<div id="komp-periode"></div>');
  $('.sheet-panel').scrollTop = 0;
  gambarPilihKomp();
}
function gambarPilihKomp() {
  const { i, th } = pilihKomp, kolom = KOMP[KOMP.mode], bisa = pilihanBandingkan(), setahun = KOMP.mode === 'tahun';
  const tahun = Array.from(new Set(bisa.map(k => k.slice(0, 4))));
  const kotak = (k, label) => {
    const ini = k === kolom[i], ada = kolom.includes(k);
    return `<button type="button" class="${ini ? 'aktif' : ''} ${ada ? 'ada' : ''}" data-aksi="komp-pakai" data-k="${k}" aria-pressed="${ini}"
      aria-label="${esc(namaKolomKomp(k))}${ada && !ini ? ', ' + T('sudah di tabel') : ''}" ${!bisa.includes(k) || (i < 0 && ada) ? 'disabled' : ''}>${label}</button>`;
  };
  $('#komp-periode').innerHTML = `
    ${setahun ? '' : `<div class="komp-tahun">
      <button type="button" class="tombol-ikon" data-aksi="komp-th" data-geser="-1" aria-label="${T('Tahun sebelumnya')}" ${tahun.includes(String(th - 1)) ? '' : 'disabled'}>${svg('kembali')}</button>
      <b aria-live="polite">${th}</b>
      <button type="button" class="tombol-ikon" data-aksi="komp-th" data-geser="1" aria-label="${T('Tahun berikutnya')}" ${tahun.includes(String(+th + 1)) ? '' : 'disabled'}>${svg('maju')}</button></div>`}
    <div class="komp-kotak">${setahun ? tahun.slice().reverse().map(k => kotak(k, k)).join('')
      : NAMA_BULAN_PENDEK.map((n, b) => kotak(th + '-' + String(b + 1).padStart(2, '0'), n)).join('')}</div>
    <p class="info-kecil komp-ket">${i < 0 ? T('● sudah ada di tabel.') : T('● sudah ada di tabel. Kalau dipilih, kedua kolom bertukar tempat.')}</p>
    ${i >= 0 && kolom.length > 2 ? `<div class="aksi-form"><button type="button" class="btn btn-hapus" data-aksi="komp-hapus">${T('Hapus kolom ini')}</button></div>` : ''}`;
}
/** Periode dipilih di lembar: mengganti kolom, atau menambah kolom di urutan waktunya. */
function pakaiPeriodeKomp(k) {
  const { i } = pilihKomp, kolom = KOMP[KOMP.mode], ada = kolom.indexOf(k);
  if (i >= 0) {
    if (ada >= 0) kolom[ada] = kolom[i]; // sudah ada di kolom lain: bertukar tempat
    kolom[i] = k;
  } else if (ada < 0 && kolom.length < MAKS_KOLOM_KOMP) {
    const sesudah = kolom.findIndex(x => x > k);
    kolom.splice(sesudah < 0 ? kolom.length : sesudah, 0, k);
  }
  tutupSheet();
  gambarBandingkan();
  // Kolom yang baru dipilih digulir sampai terlihat (tidak tertutup kolom kategori yang diam).
  const g = $('#komp-isi .komp-gulir'), th = g.querySelectorAll('thead th'), sel = th[kolom.indexOf(k) + 1];
  if (sel) {
    const kiri = sel.offsetLeft - th[0].offsetWidth, kanan = sel.offsetLeft + sel.offsetWidth - g.clientWidth;
    if (g.scrollLeft > kiri) g.scrollLeft = kiri; else if (g.scrollLeft < kanan) g.scrollLeft = kanan;
    sel.querySelector('button').focus({ preventScroll: true });
  }
}
function hapusKolomKomp() {
  const kolom = KOMP[KOMP.mode];
  if (pilihKomp.i >= 0 && kolom.length > 2) kolom.splice(pilihKomp.i, 1);
  tutupSheet();
  gambarBandingkan();
}

/** Ringkasan satu kolom: satu periode, atau jumlah 12 periode dalam setahun. */
function ringkasBandingkan(k) {
  if (k.length > 4) return ringkasBulan(k);
  const hasil = { masuk: 0, keluar: 0, ditabung: 0, kategori: {}, kategoriMasuk: {} };
  Array.from({ length: 12 }, (_, i) => ringkasBulan(k + '-' + String(i + 1).padStart(2, '0'))).forEach(x => {
    ['masuk', 'keluar', 'ditabung'].forEach(f => { hasil[f] += x[f]; });
    ['kategori', 'kategoriMasuk'].forEach(f => Object.keys(x[f] || {}).forEach(n => { hasil[f][n] = (hasil[f][n] || 0) + x[f][n]; }));
  });
  return hasil;
}

function htmlBandingkan() {
  const kolom = KOMP[KOMP.mode], data = kolom.map(ringkasBandingkan), pilihan = pilihanBandingkan();
  const lengkap = bacaHp('dk_komp_angka') === 'lengkap';
  const angkaKomp = v => {
    if (lengkap) return (v < 0 ? '−' : '') + new Intl.NumberFormat('id-ID').format(Math.abs(v));
    return rpPendek(Math.abs(v) >= 1000 && Math.abs(v) < 1e6 ? Math.round(v / 1000) * 1000 : v).replace('-', '−');
  };
  const wajib = namaKategoriWajib();
  const berisi = data.filter(adaIsi).length; const adaWajib = data.some(x => jumlahWajib(x, wajib));
  // Angka terbesar di baris ditandai warna netral: penanda saja, bukan penilaian boros.
  const baris = (judul, ambil, utama) => {
    const v = data.map(ambil), maks = Math.max(...v), beda = berisi > 1 && v.some(n => n !== maks);
    return `<tr class="${utama ? 'utama' : ''}"><th scope="row"><span>${judul}</span></th>${v.map(n =>
      `<td class="${beda && n === maks ? 'maks' : ''}">${angkaKomp(n)}</td>`).join('')}</tr>`;
  };
  const perKategori = (judul, tipe) => {
    const isi = data.map(x => kategoriRingkas(x, tipe));
    const besar = n => Math.max(...isi.map(x => x[n] || 0));
    const nama = Array.from(new Set(isi.flatMap(x => Object.keys(x)))).filter(besar).sort((p, q) => besar(q) - besar(p));
    if (!nama.length) return '';
    return `<tr class="bagian"><th scope="row"><span>${judul}</span></th><td colspan="${kolom.length}"></td></tr>` + nama.map(n =>
      baris(`${ilus(ikonKategori(n, tipe))} ${tipe === TIPE.KELUAR && wajib.has(n) ? '🔒 ' : ''}${esc(namaT(n))}`, x => kategoriRingkas(x, tipe)[n] || 0)).join('');
  };
  const awal = kolomAwalKomp(periodeSekarang())[KOMP.mode].join() === kolom.join();
  const kini = periodeSekarang(), berjalan = kolom.find(k => kini.startsWith(k));
  return `
    <div class="komp-alat">
      <div class="segmen segmen-kecil" role="group" aria-label="${T('Tulisan angka')}">${[['', T('Ringkas')], ['lengkap', T('Lengkap')]].map(([v, l]) =>
        `<button type="button" class="${lengkap === !!v ? 'aktif' : ''}" data-aksi="komp-angka" data-v="${v}" aria-pressed="${lengkap === !!v}">${l}</button>`).join('')}</div>
      <button type="button" class="chip" data-aksi="komp-reset" ${awal ? 'disabled' : ''}>↺ ${T('Reset')}</button>
      <button type="button" class="chip" data-aksi="komp-tambah" aria-label="${T('Tambah kolom')}" ${kolom.length >= MAKS_KOLOM_KOMP || kolom.length >= pilihan.length ? 'disabled' : ''}>＋ ${T('Kolom')}</button>
    </div>
    <div class="komp-gulir"><table class="komp-tabel">
      <thead><tr><th scope="col"><span>${T('Kategori')}</span></th>${kolom.map((k, i) =>
        `<th scope="col"><button type="button" class="komp-judul" data-aksi="komp-ganti" data-i="${i}" aria-label="${T('Ganti {nama}', { nama: namaKolomKomp(k) })}">${namaKolomKomp(k)}<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></th>`).join('')}</tr></thead>
      <tbody>
        ${baris(T('Pemasukan'), x => x.masuk, true)}
        ${baris(T('Pengeluaran'), x => x.keluar, true)}
        ${adaWajib ? baris(T('Di luar wajib'), x => x.keluar - jumlahWajib(x, wajib)) : ''}
        ${baris(T('Selisih'), x => x.masuk - x.keluar, true)}
        ${data.some(x => x.ditabung) ? baris(T('Masuk tabungan'), x => x.ditabung) : ''}
        ${perKategori(T('Pengeluaran'), TIPE.KELUAR)}
        ${perKategori(T('Pemasukan'), TIPE.MASUK)}
      </tbody></table></div>
    <p class="info-kecil komp-ket">${[T('Warna = angka terbesar di baris itu.'), adaWajib ? T('🔒 = pengeluaran wajib.') : '',
      berjalan ? T('{periode} masih berjalan, jadi angkanya belum penuh.', { periode: namaKolomKomp(berjalan) }) : ''].filter(Boolean).join(' ')}</p>`;
}

function kartuAnggota(pilih) {
  const oleh = ringkasBulan(pilih).oleh;
  const urut = Object.keys(oleh).map(e => ({ ikon: '👤', nama: e === '?' ? T('Tidak diketahui') : namaPendek(e), nilai: oleh[e] }))
    .sort((a, b) => b.nilai - a.nilai);
  if (urut.length < 2) return '';
  return `<section class="kartu">
    <h3>${T('Pengeluaran per anggota · {bulan}', { bulan: esc(namaBulan(pilih)) })}</h3>
    <div class="lap-daftar">${barBerperingkat(urut, urut.reduce((a, x) => a + x.nilai, 0))}</div>
  </section>`;
}

// ---------- Halaman: Setup pertama kali ----------

const semuaDompetSetup = () => DOMPET_UMUM.concat(S.setup.lain.map(n => [n, (typeof ILUSTRASI !== 'undefined' && ILUSTRASI.tebakMerek(n)) || '💳']));

/** Wizard satu layar: pilih dompet → isi saldo sekarang → (opsional) undang anggota keluarga. */
function viewSetup() {
  if (!S.setup.keluarga) return viewSetupJenis(); // pertanyaan pertama: Keuangan keluarga atau Catatan usaha
  const st = S.setup;
  const semua = semuaDompetSetup();
  const dipilih = semua.filter(([n]) => st.pilih.includes(n));
  return `
    <div class="kepala"><div><small>${T('Selamat datang,')}</small><h1>${esc(namaPendek(S.data.user))} 👋</h1></div></div>
    <button type="button" class="tombol-teks" style="padding-left:0" data-aksi="setup-ganti-jenis">‹ ${T('Kembali')}</button>
    <p class="setup-intro">${T('Keuangan keluarga: tiga langkah singkat, lalu langsung bisa mencatat.')}</p>

    <section class="kartu">
      <h3>${T('1. Dompet apa saja yang dipakai?')}</h3>
      <p class="info-kecil" style="text-align:left;margin:0 0 10px">${T('Ketuk semua yang dipakai keluarga. Bisa ditambah atau diubah nanti.')}</p>
      <div class="chips">${semua.map(([n, i]) =>
        `<button type="button" class="chip ${st.pilih.includes(n) ? 'aktif' : ''}" data-aksi="setup-dompet" data-nama="${esc(n)}" aria-pressed="${st.pilih.includes(n)}">${ilus(i)} ${esc(namaT(n))}</button>`).join('')}</div>
      <div class="salin" style="margin-top:10px">
        <input class="field" id="s-lain" maxlength="40" placeholder="${T('Lainnya, mis. Bank Jatim')}">
        <button type="button" class="btn btn-hapus" data-aksi="setup-lain">${T('Tambah')}</button>
      </div>
    </section>

    <section class="kartu">
      <h3>${T('2. Berapa saldonya sekarang?')}</h3>
      <p class="info-kecil" style="text-align:left;margin:0 0 4px">${T('Supaya saldo di aplikasi sama dengan aslinya. Boleh dikira-kira dulu, bisa disesuaikan kapan saja.')}</p>
      ${dipilih.map(([n, i]) => `
        <label class="baris baris-input">
          <span class="ikon-bulat">${ilus(i)}</span>
          <span class="isi"><b>${esc(namaT(n))}</b></span>
          <input class="field input-rp input-saldo-setup" data-nama="${esc(n)}" inputmode="numeric" placeholder="0" value="${formatAngka(st.saldo[n])}">
        </label>`).join('') || `<p class="info-kecil" style="text-align:left">${T('Pilih minimal satu dompet di langkah 1.')}</p>`}
    </section>

    <section class="kartu">
      <h3>${T('3. Catat bersama keluarga?')} <small style="font-weight:600;color:var(--muted)">${T('(opsional)')}</small></h3>
      <div class="grup-form">
        <label class="label" for="s-anggota">${T('Email Google anggota keluarga')}</label>
        <input class="field" id="s-anggota" type="email" inputmode="email" placeholder="${T('nama@gmail.com')}" value="${esc(st.email)}">
        <p class="info-kecil" style="text-align:left">${T('Bisa juga nanti dari ⚙️ → Anggota keluarga.')}</p>
      </div>
      <div class="aksi-form">
        <button type="button" class="btn btn-utama" data-aksi="buat-db">${T('Mulai pakai')}</button>
      </div>
      <p class="info-kecil">${T('Catatan disimpan di spreadsheet <b>Dompet Keluarga</b> yang dibuat di Google Drive {email}.', { email: esc(S.data.user) })}</p>
    </section>

    <p class="info-kecil">${T('Sudah punya spreadsheet Dompet Keluarga sendiri?')}</p>
    <div style="text-align:center"><button type="button" class="tombol-teks" data-aksi="pilih-db">${T('Pilih dari Google Drive')}</button></div>
    <button type="button" class="tombol-tambah" data-aksi="keluar">${DEMO.aktif() ? T('Akhiri mode coba') : T('Keluar dari {email}', { email: esc(S.data.user) })}</button>`;
}

/** Simpan isian layar setup ke S.setup sebelum dirender ulang. */
function bacaSetup() {
  document.querySelectorAll('.input-saldo-setup').forEach(i => { S.setup.saldo[i.dataset.nama] = angka(i.value); });
  if ($('#s-anggota')) S.setup.email = $('#s-anggota').value.trim();
}

function renderSetup() {
  bacaSetup();
  $('#view').innerHTML = viewSetup();
}

// ---------- Halaman: Lainnya ----------

function viewLainnya() {
  const d = S.data;
  const baris = (aksi, ikon, judul, sub, attr = '') => `
      <button class="baris" data-aksi="${aksi}" ${attr}>
        <span class="ikon-bulat">${ikon}</span>
        <span class="isi"><b>${judul}</b><small>${sub}</small></span>
        <span class="panah">${svg('maju')}</span>
      </button>`;
  const tautan = (href, ikon, judul, sub, baru) => `
      <a class="baris" href="${esc(href)}" ${baru ? 'target="_blank" rel="noopener"' : ''} style="color:inherit;text-decoration:none">
        <span class="ikon-bulat">${ikon}</span>
        <span class="isi"><b>${judul}</b><small>${sub}</small></span>
        <span class="panah">${svg('maju')}</span>
      </a>`;
  const rutin = daftarRutin(), usaha = bukuUsaha();
  return `
    <div class="kepala kepala-kembali">
      <button class="tombol-ikon" data-aksi="tab" data-tab="beranda" aria-label="${T('Kembali')}">${svg('kembali')}</button>
      <h1>${T('Pengaturan')}</h1>
    </div>

    <h2 class="judul-bagian">${T('Profil')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${baris('ganti-avatar', htmlAvatar(d.user), esc(namaPendek(d.user)), T('Ganti avatar · pilih gambar atau unggah foto sendiri'))}
      ${tampilVersiPenuh(d.lisensi) && !DEMO.aktif() ? baris('versi-penuh', d.lisensi.aktif ? '⭐' : '🔓', T('Versi penuh'), ketVersiPenuh(d.lisensi)) : ''}
    </section>

    ${usaha ? bagianPengaturanUsaha(baris) : `
    <h2 class="judul-bagian">${T('Keuangan')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${baris('atur-anggaran', '🎯', T('Anggaran bulanan'), T('Batas belanja per kategori'))}
      ${baris('kelola-rutin', '🔁', T('Tagihan & transaksi rutin'), rutin.length ? T('{n} rutin · berikutnya {nama}, {tanggal}', { n: rutin.length, nama: esc(rutin[0].nama), tanggal: esc(tanggalPendek(rutin[0].berikutnya)) }) : T('Listrik, internet, cicilan, SPP, gaji…'))}
      ${baris('bandingkan', '⚖️', T('Bandingkan periode'), T('Sampai 6 bulan atau tahun sekaligus'))}
      ${baris('kelola-kategori', '🏷️', T('Kelola kategori'), T('Tambah, ubah nama, atau hapus kategori'))}
      ${baris('atur-periode', '📅', T('Periode gajian'), (d.mulaiPeriode || 1) > 1 ? T('Mulai tanggal {tanggal} tiap bulan', { tanggal: d.mulaiPeriode }) : T('Bulan kalender (tanggal 1)'))}
      ${baris('buku', '📒', T('Buku keuangan'), esc(namaT(d.namaBuku || 'Keluarga')) + ((d.buku || []).length > 1 ? ' · ' + T('{n} buku', { n: d.buku.length }) : ' · ' + T('pisahkan pribadi, keluarga, usaha')))}
    </section>`}

    <h2 class="judul-bagian">${usaha ? T('Orang & berbagi') : T('Keluarga & berbagi')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${baris('undang', usaha ? '👥' : '👨‍👩‍👧', usaha ? T('Karyawan & rekan') : T('Anggota keluarga'), T('Undang atau keluarkan akun Google lain'))}
      ${baris('aktivitas', usaha ? '🕘' : '👥', usaha ? T('Aktivitas') : T('Aktivitas keluarga'), T('Siapa mencatat, mengubah, atau menghapus apa'))}
      ${d.telegram.bot || d.telegram.pengguna.length ? baris('telegram', '💬', T('Bot Telegram'), (d.telegram.bot ? '@' + esc(d.telegram.bot) + ' · ' : '') + T('{n} akun terhubung', { n: d.telegram.pengguna.length })) : ''}
    </section>

    <h2 class="judul-bagian">${T('Data & AI')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${baris('gemini', '🤖', T('Fitur AI (Gemini)'), d.kunciGemini.length ? T('Aktif · struk, suara, laporan & bot lebih pintar') : T('Mati · aktifkan gratis untuk 6 fitur pintar'))}
      ${DEMO.aktif() ? '' : tautan(d.urlSpreadsheet, '📊', T('Buka spreadsheet'), T('Lihat semua data di Google Sheets'), true)}
      ${baris('cadangan', '💾', T('Unduh & cadangan data'), T('Simpan semua transaksi sebagai file Excel/CSV'))}
    </section>

    <h2 class="judul-bagian">${T('Tampilan & keamanan')}</h2>
    <section class="kartu" style="padding:4px 16px">
      <label class="baris baris-pilih">
        <span class="ikon-bulat">🌐</span>
        <span class="isi"><b>${BAHASA === 'en' ? 'Language · Bahasa' : 'Bahasa · Language'}</b><small>${T('Bahasa tampilan aplikasi di HP ini')}</small></span>
        <span class="pilih-kecil">${pilihBahasa()}</span>
      </label>
      ${BAHASA === 'id' ? `<label class="baris baris-pilih">
        <span class="ikon-bulat">💬</span>
        <span class="isi"><b>${T('Gaya bahasa')}</b><small>${GAYA === 'santai' ? T('Santai · menyapa dengan "kamu"') : T('Formal · menyapa dengan "Anda"')}</small></span>
        <span class="pilih-kecil">
          <select id="pilih-gaya" aria-label="${T('Gaya bahasa')}">${[['', T('Formal')], ['santai', T('Santai')]].map(([g, l]) =>
            `<option value="${g}" ${(GAYA === 'santai' ? 'santai' : '') === g ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </span>
      </label>` : ''}
      <div class="baris">
        <span class="ikon-bulat">${temaAktif() === 'dark' ? '🌙' : '☀️'}</span>
        <span class="isi"><b>${T('Tema')}</b><small>${temaDipilih() ? (temaDipilih() === 'dark' ? T('Tetap gelap') : T('Tetap terang')) : T('Ikut pengaturan HP')}</small></span>
        <span class="segmen segmen-kecil" role="group" aria-label="${T('Tema')}">${[['light', T('Terang')], ['dark', T('Gelap')]].map(([t, l]) =>
          `<button type="button" class="${temaAktif() === t ? 'aktif' : ''}" data-aksi="tema" data-t="${t}" aria-pressed="${temaAktif() === t}">${l}</button>`).join('')}</span>
      </div>
      ${layarLebar() || tampilanDipilih() ? `<label class="baris baris-pilih">
        <span class="ikon-bulat">${tampilanDipilih() === 'hp' ? '📱' : '🖥️'}</span>
        <span class="isi"><b>${T('Tampilan')}</b><small>${tampilanDipilih() === 'hp' ? T('Seperti di HP, di tengah layar') : T('Layar lebar dengan menu di samping')}</small></span>
        <span class="pilih-kecil">
          <select id="pilih-tampilan" aria-label="${T('Tampilan')}">${[['', T('Web')], ['hp', T('HP')]].map(([t, l]) =>
            `<option value="${t}" ${tampilanDipilih() === t ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </span>
      </label>` : ''}
      <label class="baris baris-pilih">
        <span class="ikon-bulat">🔠</span>
        <span class="isi"><b>${T('Ukuran tampilan')}</b><small>${T('Perbesar teks & tombol supaya lebih mudah dibaca')}</small></span>
        <span class="pilih-kecil">
          <select id="pilih-ukuran" aria-label="${T('Ukuran tampilan')}">${[['', T('Normal')], ['besar', T('Besar')], ['sangat', T('Sangat besar')]].map(([u, l]) =>
            `<option value="${u}" ${ukuranDipilih() === u ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </span>
      </label>
      ${usaha ? '' : baris('atur-pintasan', '⚡', T('Pintasan di Beranda'), pintasanDipilih().map(k => PINTASAN[k][1]).join(' · ') || T('Belum ada pintasan'))}
      ${baris('atur-kunci', '🔒', T('Kunci aplikasi'), kunciTersimpan() ? (kunciTersimpan().bio ? T('Aktif · PIN + sidik jari/wajah') : T('Aktif · PIN')) : T('Minta PIN saat aplikasi dibuka'))}
    </section>

    ${window.SITUS_ADMIN ? `<section class="kartu" style="padding:4px 16px">${tautan('admin.html', '🛠️', T('Halaman admin'), T('Pengajuan, masukan, dan studio konten'))}</section>` : ''}
    <h2 class="judul-bagian">${T('Bantuan')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${usaha ? '' : baris('tips', '💡', T('Tips & trik'), T('Fitur tersembunyi: ketik cepat, geser, tekan lama, label, bot'))}
      ${usaha ? '' : baris('tur', '🧭', T('Tur singkat aplikasi'), T('Cara cepat mencatat, suara, foto struk, dan gestur'))}
      ${baris('log-update', '🆕', T('Apa yang baru'), labelVersi() ? T('Riwayat pembaruan aplikasi · sekarang {versi}', { versi: labelVersi() }) : T('Riwayat pembaruan aplikasi'))}
      ${tautan('privasi.html', '🔐', T('Kebijakan privasi'), T('Data apa yang dipakai aplikasi ini'))}
    </section>
    ${kartuPasang()}

    <h2 class="judul-bagian">${T('Akun')}</h2>
    <section class="kartu kartu-akun">
      <div class="baris">
        <span class="ikon-bulat">👤</span>
        <span class="isi"><b>${esc(namaPendek(d.user))}</b><small>${esc(d.user)}</small></span>
      </div>
      ${DEMO.aktif() ? '' : `<button type="button" class="btn btn-ganti-akun" data-aksi="ganti-akun">${T('Ganti / tambah akun')}</button>`}
      <button type="button" class="btn btn-keluar" data-aksi="keluar">${T('Keluar dari akun')}</button>
      <p class="info-kecil">${T('Data yang tersimpan di HP ini ikut dihapus saat keluar. Data di Google Drive tetap aman.')}</p>
    </section>
    ${!MODE_APLIKASI && labelVersi() ? `<p class="catatan-versi">Dompet Keluarga ${labelVersi()}</p>` : ''}`;
}

/** "v1.66" dari versi.txt (dibuat saat deploy: 1.<jumlah commit>); penanda lama berupa kode commit tidak ditampilkan. */
const labelVersi = () => (/^\d+\.\d+$/.test(versiAwal || '') ? 'v' + versiAwal : '');

function kartuPasang() {
  if (MODE_APLIKASI) {
    return `<p class="catatan-versi">${T('✅ Terpasang sebagai aplikasi · update otomatis')}${labelVersi() ? ' · ' + labelVersi() : ''}</p>`;
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return `
    <section class="kartu panduan">
      <h3>${T('📲 Pasang sebagai aplikasi')}</h3>
      <p>${T('Cukup sekali pasang. Setiap ada pembaruan, aplikasi ikut ter-update sendiri tanpa perlu pasang ulang.')}</p>
      ${ajakanPasang ? `<button type="button" class="btn btn-utama" data-aksi="pasang-aplikasi">${T('Pasang aplikasi')}</button>`
      : ios ? `
        <b>${T('iPhone / iPad (wajib pakai Safari):')}</b>
        <ol><li>${T('Ketuk tombol Bagikan (kotak dengan panah ke atas).')}</li><li>${T('Gulir lalu pilih <b>Tambah ke Layar Utama</b>.')}</li><li>${T('Ketuk <b>Tambah</b>.')}</li></ol>`
      : `
        <b>Android (Chrome):</b>
        <ol><li>${T('Ketuk menu ⋮ di kanan atas.')}</li><li>${T('Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.')}</li><li>${T('Ketuk <b>Instal</b>.')}</li></ol>`}
    </section>`;
}

// ---------- Anggota keluarga ----------

/** Daftar akun yang punya akses ke buku ini (dimuat setelah lembar terbuka) + form undangan. */
const linkUndanganBuku = id => location.origin + location.pathname + '#gabung=' + id;
const PERAN_ANGGOTA = { owner: T('Pemilik'), writer: T('Bisa mencatat'), reader: T('Hanya lihat'), commenter: T('Hanya lihat') };

/**
 * Anggota sebuah buku + form undangan. idBuku kosong = buku yang sedang dibuka; selain itu buku lain dari
 * daftar Buku Keuangan (tidak perlu pindah buku dulu untuk mengundang).
 */
async function bukaAnggota(idBuku) {
  const buku = idBuku ? (S.data.buku || []).find(b => b.id === idBuku) : null;
  if (!buku || buku.aktif) return bukaAnggotaAktif();
  bukaSheet(T('Anggota · {buku}', { buku: namaT(buku.nama) }), `
    <div id="daftar-anggota" data-buku="${esc(buku.id)}"><p class="info-kecil">${T('Memuat anggota…')}</p></div>
    ${formUndangan(buku.id, buku.linkUndangan || linkUndanganBuku(buku.id))}`);
  isiDaftarAnggota(buku.id);
}

/** Link undangan + nama pengundang (untuk sambutan "Sari mengajak Anda…" di layar masuk). */
const linkUndanganDari = link => link + (/[&#]dari=/.test(link) ? '' : '&dari=' + encodeURIComponent(namaPendek(S.data.user)));
/** Pesan WhatsApp siap kirim: ajakan + tagline + link undangan. */
const pesanUndangan = link => bukuUsaha() ? T('Yuk catat penjualan dan belanja {nama} bareng di Dompet Keluarga, supaya catatannya selalu sama. Buka link ini lalu masuk dengan akun Google yang aku undang: {link}', { nama: S.data.usaha.nama, link }) : T('Yuk catat keuangan keluarga bareng di Dompet Keluarga, biar angka kita selalu sama. Uang keluarga akur, sampai gajian berikutnya. Buka link ini lalu masuk dengan akun Google yang aku undang: {link}', { link });

function formUndangan(idBuku, link) {
  link = linkUndanganDari(link);
  return `
    <span class="label" style="margin-top:16px">${T('Undang anggota baru')}</span>
    <div class="grup-form">
      <label class="label" for="u-email">${T('Email Google')}</label>
      <input class="field" id="u-email" type="email" inputmode="email" autocomplete="email" placeholder="${T('nama@gmail.com')}">
      <p class="info-kecil" style="text-align:left">${T('Akun ini akan bisa ikut mencatat (Editor spreadsheet), dan Google mengirim email berisi link undangan.')}</p>
    </div>
    <div class="grup-form" style="margin-top:20px">
      <label class="label" for="u-link">${T('Atau kirim link undangan ini (mis. lewat WhatsApp)')}</label>
      <div class="salin">
        <input class="field" id="u-link" readonly value="${esc(link)}">
        <button type="button" class="btn btn-hapus" data-aksi="salin-link">${T('Salin')}</button>
      </div>
      <button type="button" class="btn btn-wa" data-aksi="bagikan-wa-undangan">${T('💬 Kirim lewat WhatsApp')}</button>
      <p class="info-kecil" style="text-align:left">${T('Link ini hanya bisa dipakai akun yang sudah diundang lewat email di atas.')}</p>
    </div>
    <div class="aksi-form"><button type="button" class="btn btn-utama" data-aksi="kirim-undangan" data-buku="${esc(idBuku || '')}">${T('Undang')}</button></div>`;
}

/** Mengisi #daftar-anggota (dimuat setelah lembar terbuka). */
async function isiDaftarAnggota(idBuku) {
  const kotak = () => $('#daftar-anggota'); // null kalau lembar sudah ditutup
  let anggota;
  try {
    anggota = await api('daftarAnggota', idBuku || '');
  } catch (e) {
    if (kotak()) kotak().innerHTML = `<p class="info-kecil">${T('Daftar anggota tidak bisa dimuat: {pesan}', { pesan: esc(pesanError(e)) })}</p>`;
    return;
  }
  if (!kotak()) return;
  const saya = String(GOOGLE.email() || '').toLowerCase();
  kotak().innerHTML = `<span class="label">${T('Yang bisa membuka buku ini ({n})', { n: anggota.length })}</span>` + anggota.map(a => {
    const sendiri = a.email.toLowerCase() === saya;
    return `
    <div class="baris">
      <span class="ikon-bulat">${a.peran === 'owner' ? '👑' : '👤'}</span>
      <span class="isi"><b>${esc(a.nama || a.email)}${sendiri ? ' ' + T('(Anda)') : ''}</b><small>${esc(a.email)} · ${esc(PERAN_ANGGOTA[a.peran] || a.peran)}</small></span>
      ${sendiri || a.peran === 'owner' ? '' : `<button type="button" class="tombol-ikon" data-aksi="keluarkan-anggota" data-id="${esc(a.id)}" data-email="${esc(a.email)}" data-buku="${esc(idBuku || '')}" aria-label="${T('Keluarkan {email}', { email: esc(a.email) })}">✕</button>`}
    </div>`;
  }).join('');
}

async function bukaAnggotaAktif() {
  bukaSheet(T('Anggota · {buku}', { buku: namaT(S.data.namaBuku || 'Keluarga') }), `
    <div id="daftar-anggota"><p class="info-kecil">${T('Memuat anggota…')}</p></div>
    ${formUndangan('', S.data.linkUndangan)}`);
  isiDaftarAnggota('');
}

// ---------- Unduh & cadangan ----------

function bukaCadangan() {
  bukaSheet(T('Unduh & cadangan data'), `
    <p style="margin-top:0">${S.data.namaBuku ? T('Semua transaksi buku <b>{buku}</b> diunduh sebagai file CSV, bisa dibuka di Excel atau Google Sheets.', { buku: esc(namaT(S.data.namaBuku)) }) : T('Semua transaksi buku <b>ini</b> diunduh sebagai file CSV, bisa dibuka di Excel atau Google Sheets.')}</p>
    <div class="aksi-form"><button type="button" class="btn btn-utama" style="flex:1" data-aksi="unduh-csv">${T('Unduh semua transaksi')}</button></div>
    ${DEMO.aktif() ? '' : `<span class="label" style="margin-top:16px">${T('Cadangan otomatis')}</span>
    <p class="info-kecil" style="text-align:left;margin-top:0">${T('Sebulan sekali, salinan lengkap spreadsheet dibuat otomatis di Google Drive (folder <b>Dompet Keluarga › Cadangan</b>). 3 salinan terakhir disimpan.')}<br>
      <span id="info-cadangan">${teksCadangan(S.data.cadangan)}</span></p>
    <div class="aksi-form"><button type="button" class="btn btn-hapus" style="flex:1" data-aksi="cadangkan-sekarang">${T('Cadangkan sekarang')}</button></div>`}
    <span class="label" style="margin-top:16px">${T('Salah hapus atau salah ubah?')}</span>
    <p class="info-kecil" style="text-align:left;margin-top:0">${T('Google Sheets menyimpan riwayat perubahan. Buka spreadsheet di komputer, lalu <b>File → Histori versi → Lihat histori versi</b> untuk melihat atau memulihkan versi sebelumnya.')}</p>
    ${DEMO.aktif() ? '' : `<a class="btn btn-hapus" style="display:block;text-decoration:none;text-align:center" href="${esc(S.data.urlSpreadsheet)}" target="_blank" rel="noopener">${T('Buka spreadsheet')}</a>`}`);
}

/** Keterangan cadangan otomatis terakhir (data CADANGAN di Pengaturan). */
function teksCadangan(c, folder) {
  if (!c || !c.tgl) return T('Belum ada cadangan otomatis.');
  const siapa = c.oleh === S.data.user ? T('Anda') : namaPendek(c.oleh);
  return T('Terakhir: {tgl} oleh {siapa}', { tgl: tanggalPendek(c.tgl), siapa: esc(siapa) })
    + (folder ? ` · <a href="https://drive.google.com/drive/folders/${esc(folder)}" target="_blank" rel="noopener">${T('Buka folder')}</a>` : '');
}

let cadanganDicek = false;
/** Sekali per sesi: kalau cadangan terakhir buku ini sudah ≥ 30 hari, buat salinan baru di latar (diam-diam). */
function cadangkanNanti() {
  if (cadanganDicek || DEMO.aktif() || S.offline || !S.data || S.data.perluSetup) return;
  cadanganDicek = true;
  const c = S.data.cadangan || {};
  const hari = c.tgl ? Math.round((Date.parse(hariIni()) - Date.parse(c.tgl)) / 864e5) : Infinity;
  if (hari < 30) return;
  setTimeout(() => {
    SERVER.cadangkan(false).then(h => { if (!h.dilewati && S.data) S.data.cadangan = { tgl: h.tgl, oleh: h.oleh }; })
      .catch(e => console.warn('Cadangan otomatis gagal:', e));
  }, 15000);
}

/** Teks yang diawali = + - @ tidak dibaca sebagai rumus oleh Excel (CSV injection). */
function selCsv(v) {
  let s = String(v == null ? '' : v);
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

async function unduhCsv() {
  const trx = await api('cariTransaksi', '', '');
  // Titik koma + BOM: langsung terbaca rapi di Excel berbahasa Indonesia, dan tetap bisa diimpor Google Sheets.
  const baris = [[T('Tanggal'), T('Tipe'), T('Jumlah'), T('Kategori'), T('Dompet'), T('Dompet Tujuan'), T('Catatan'), T('Dicatat oleh')]]
    .concat(trx.slice().reverse().map(t => [t.tanggal, t.tipe, t.jumlah, t.kategori, t.dompet, t.dompetTujuan, t.catatan, t.oleh]));
  const blob = new Blob(['﻿' + baris.map(r => r.map(selCsv).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Dompet Keluarga - ${S.data.namaBuku || T('Transaksi')} - ${hariIni()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast(T('{n} transaksi diunduh ✔', { n: trx.length }));
}
