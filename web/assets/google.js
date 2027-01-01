/**
 * Login Google (Google Identity Services) dan pemanggil REST API Google langsung dari browser.
 * Token akses berlaku ±1 jam dan disimpan di localStorage supaya tidak perlu login ulang setiap buka.
 *
 * Beberapa akun di satu HP: aplikasi yang dikloning / dipasang dua kali tetap memakai penyimpanan browser yang SAMA,
 * dan halaman web tidak bisa tahu ikon mana yang diketuk. Jadi semua akun yang pernah masuk diingat (dk_akun), tiap
 * jendela memegang akunnya sendiri (sessionStorage), dan kalau akunnya lebih dari satu, pengguna memilih saat membuka.
 *
 * Hanya memakai scope non-sensitif, supaya aplikasi bisa dipakai siapa saja tanpa layar
 * "Google hasn't verified this app". Akibatnya aplikasi hanya bisa membuka spreadsheet yang
 * dibuatnya sendiri, atau yang dipilih pengguna lewat Google Picker (pilihSpreadsheet).
 */
const GOOGLE = (() => {
  const IZIN = [
    'https://www.googleapis.com/auth/drive.file',   // spreadsheet keluarga, berbagi & OCR (hanya file buatan/pilihan aplikasi ini)
    'https://www.googleapis.com/auth/drive.appdata', // menyimpan alamat spreadsheet milik akun ini
  ];
  const SCOPE = ['openid', 'email'].concat(IZIN).join(' ');
  const SIMPAN = window.KUNCI_SESI || 'dk_sesi'; // admin.html memakai kunci sendiri (lihat admin-awal.js)

  const BANYAK_AKUN = SIMPAN === 'dk_sesi'; // halaman admin cukup satu akun
  const DAFTAR = 'dk_akun';          // localStorage: [{ token, kadaluarsa, email }] semua akun di HP ini
  const JENDELA = 'dk_akun_jendela'; // sessionStorage: email yang dipakai jendela ini (bertahan saat dimuat ulang)
  const PILIH = '-';                 // isi JENDELA: pengguna sedang memilih akun

  class PerluMasuk extends Error {}

  let sesi = bacaSesi(); // { token, kadaluarsa, email }

  function bacaJson(k) {
    try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; }
  }
  function tulisJson(k, v) {
    try {
      if (v) localStorage.setItem(k, JSON.stringify(v));
      else localStorage.removeItem(k);
    } catch (e) { /* mode privat: sesi hanya di memori */ }
  }
  function tulisJendela(v) {
    if (!BANYAK_AKUN) return;
    try { sessionStorage.setItem(JENDELA, v); } catch (e) { /* mode privat */ }
  }

  /** Semua akun yang diingat di HP ini, termasuk sesi dari versi lama yang hanya mengenal satu akun. */
  function daftarSesi() {
    if (!BANYAK_AKUN) return [];
    const isi = bacaJson(DAFTAR), akhir = bacaJson(SIMPAN);
    const daftar = (Array.isArray(isi) ? isi : []).filter(x => x && x.email);
    return akhir && akhir.email && !daftar.some(x => x.email === akhir.email) ? daftar.concat([akhir]) : daftar;
  }

  /** Sesi untuk jendela ini; null kalau belum masuk atau akunnya harus dipilih dulu. */
  function bacaSesi() {
    const akhir = bacaJson(SIMPAN);
    if (!BANYAK_AKUN) return akhir;
    let jendela = null;
    try { jendela = sessionStorage.getItem(JENDELA); } catch (e) { /* mode privat */ }
    const daftar = daftarSesi();
    const milik = daftar.find(x => x.email === jendela);
    if (milik) return milik;
    if (jendela === PILIH || daftar.length > 1) return null;
    if (akhir && akhir.email) tulisJendela(akhir.email);
    return akhir;
  }
  function tulisSesi(s) {
    if (BANYAK_AKUN && s.email) {
      const daftar = daftarSesi(); // dibaca ulang: jendela lain mungkin baru menambah akun
      const i = daftar.findIndex(x => x.email === s.email);
      if (i >= 0) daftar[i] = s; else daftar.push(s);
      tulisJson(DAFTAR, daftar);
      tulisJendela(s.email);
    }
    tulisJson(SIMPAN, s);
  }

  /** Jendela ini memakai akun yang sudah diingat. false kalau akunnya sudah tidak ada (dihapus di jendela lain). */
  function pakaiAkun(email) {
    const s = daftarSesi().find(x => x.email === email);
    if (!s) return false;
    sesi = s;
    tulisSesi(s);
    return true;
  }

  /** Setelah dimuat ulang, jendela ini menampilkan pilihan akun. Tidak ada akun yang dikeluarkan. */
  const pilihUlang = () => tulisJendela(PILIH);

  /** Menghapus satu akun dari HP ini; akun lain tidak tersentuh. */
  function lupakanAkun(email) {
    const daftar = daftarSesi().filter(x => x.email !== email), akhir = bacaJson(SIMPAN);
    if (BANYAK_AKUN) tulisJson(DAFTAR, daftar.length ? daftar : null);
    if (!akhir || !BANYAK_AKUN || akhir.email === email) tulisJson(SIMPAN, null);
    if (!sesi || sesi.email === email) {
      sesi = null;
      tulisJendela(PILIH);
    }
  }

  function tungguGis() {
    // Kalau aplikasi dibuka saat offline, script login di index.html gagal dimuat; muat ulang sekarang.
    // (readyState 'complete' = script asli sudah selesai dicoba, jadi tidak dimuat dobel.)
    if (document.readyState === 'complete' && !(window.google && google.accounts) && !document.querySelector('script[data-gis-ulang]')) {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.dataset.gisUlang = '1';
      s.onerror = () => s.remove();
      document.head.appendChild(s);
    }
    return new Promise((ok, gagal) => {
      const mulai = Date.now();
      (function cek() {
        if (window.google && google.accounts && google.accounts.oauth2) ok();
        else if (Date.now() - mulai > 15000) gagal(new Error(T('Layanan login Google tidak bisa dimuat. Periksa koneksi internet.')));
        else setTimeout(cek, 100);
      })();
    });
  }

  /**
   * Harus dipanggil dari ketukan tombol, karena membuka jendela login Google.
   * Akun yang pernah masuk langsung dipakai lagi (jendela hanya berkedip); pilihAkun: true untuk ganti akun.
   */
  async function masuk(pilihAkun) {
    if (!KONFIG.clientId || /^ISI_/.test(KONFIG.clientId)) throw new Error(T('Client ID Google belum diisi di web/assets/config.js.'));
    await tungguGis();
    const resp = await new Promise((ok, gagal) => {
      google.accounts.oauth2.initTokenClient({
        client_id: KONFIG.clientId,
        scope: SCOPE,
        // Hanya izin di atas; izin lama (mis. scope spreadsheets versi sebelumnya) tidak ikut terbawa.
        include_granted_scopes: false,
        callback: r => (r.error ? gagal(new Error(r.error_description || r.error)) : ok(r)),
        error_callback: e => gagal(new Error(e.type === 'popup_closed' ? T('Login dibatalkan.') : T('Login gagal: {pesan}', { pesan: e.message || e.type }))),
      }).requestAccessToken(pilihAkun ? { prompt: 'select_account' } : { prompt: '', hint: sesi && sesi.email });
    });
    if (!google.accounts.oauth2.hasGrantedAllScopes(resp, ...IZIN)) {
      throw new Error(T('Izin belum lengkap. Masuk lagi dan centang semua akses yang diminta.'));
    }
    const info = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: 'Bearer ' + resp.access_token },
    }).then(r => r.json());
    sesi = { token: resp.access_token, kadaluarsa: Date.now() + (Number(resp.expires_in) - 60) * 1000, email: info.email };
    tulisSesi(sesi);
    return sesi.email;
  }

  /**
   * Hanya menghapus sesi di perangkat ini. Sengaja TIDAK memanggil oauth2.revoke: revoke menghapus
   * seluruh persetujuan akun ke aplikasi, sehingga layar persetujuan Google muncul lagi setiap masuk.
   * Token yang tertinggal habis sendiri dalam ±1 jam; mencabut akses penuh lewat Akun Google.
   */
  function keluar() {
    lupakanAkun(sesi ? sesi.email : undefined);
    sesi = null;
  }

  function sudahMasuk() {
    return !!(sesi && sesi.token && Date.now() < sesi.kadaluarsa);
  }

  /**
   * Token tinggal < 20 menit, atau sudah habis tapi akunnya masih diingat → minta token baru diam-diam
   * (jendela Google hanya berkedip), supaya pengguna tidak perlu menekan "Lanjutkan sebagai …".
   * Harus dipanggil dari ketukan pengguna (syarat popup browser).
   * Hasil: Promise berisi email kalau berhasil (null kalau gagal), atau undefined kalau tidak perlu.
   */
  const SEGARKAN_MS = 20 * 60 * 1000;
  let sedangSegarkan = false;
  function segarkanKalauPerlu() {
    if (sedangSegarkan || !navigator.onLine || !(sesi && sesi.email)) return;
    if (sudahMasuk() && sesi.kadaluarsa - Date.now() > SEGARKAN_MS) return;
    sedangSegarkan = true;
    return masuk()
      .catch(() => null) // gagal: nanti tetap muncul kartu "Sesi login berakhir" seperti biasa
      .finally(() => { sedangSegarkan = false; });
  }

  /**
   * fetch ke API Google dengan token. Opsi tambahan:
   *   json: objek yang dikirim sebagai body JSON
   *   teks: true untuk mengembalikan teks, bukan JSON
   *   blob: true untuk mengembalikan isi file (Blob), mis. foto lampiran
   *   kemajuan: fungsi(persen 0–100) selama body diunggah (dipakai untuk foto lampiran)
   */
  async function api(url, opsi = {}) {
    if (!sudahMasuk()) throw new PerluMasuk(T('Sesi login sudah habis. Silakan masuk lagi.'));
    const headers = Object.assign({ Authorization: 'Bearer ' + sesi.token }, opsi.headers);
    let body = opsi.body;
    if (opsi.json !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opsi.json);
    }
    let res;
    try {
      res = opsi.kemajuan ? await kirimDenganKemajuan_(url, opsi.method || 'GET', headers, body, opsi.kemajuan)
        : await fetch(url, { method: opsi.method || 'GET', headers, body });
    } catch (e) {
      const err = new Error(T('Tidak bisa terhubung ke Google. Periksa koneksi internet.'));
      err.jaringan = true; // dipakai app.js untuk mode offline & antrean transaksi
      throw err;
    }
    if (res.status === 401) {
      sesi.kadaluarsa = 0;
      tulisSesi(sesi);
      throw new PerluMasuk(T('Sesi login sudah habis. Silakan masuk lagi.'));
    }
    if (!res.ok) {
      let pesan = '';
      try { pesan = (await res.json()).error.message; } catch (e) { /* bukan JSON */ }
      const err = new Error(terjemahkan(res.status, pesan));
      err.status = res.status;
      err.asli = pesan; // pesan asli Google (Inggris), untuk console
      if (pesan) console.warn('Google API ' + res.status + ': ' + pesan);
      throw err;
    }
    if (opsi.teks) return res.text();
    if (opsi.blob) return res.blob();
    return res.status === 204 ? null : res.json();
  }

  /** Pesan kesalahan Google yang umum → bahasa Indonesia; selain itu pesan aslinya dipakai. */
  const TERJEMAHAN = [
    [/storage quota|storageQuotaExceeded/i, T('Penyimpanan Google Drive Anda penuh. Kosongkan sebagian di drive.google.com lalu coba lagi.')],
    [/above the limit|cells in the workbook/i, T('Spreadsheet sudah mencapai batas ukuran Google. Buat buku baru di ⚙️ → Buku keuangan.')],
    [/insufficient (permission|authentication)/i, T('Izin Google belum lengkap. Keluar, lalu masuk lagi dan centang semua akses yang diminta.')],
    [/unable to parse range/i, T('Susunan spreadsheet berubah (mungkin nama sheet diganti). Kembalikan nama sheet aslinya, lalu coba lagi.')],
  ];
  function terjemahkan(status, pesan) {
    const cocok = TERJEMAHAN.find(([pola]) => pola.test(pesan));
    if (cocok) return cocok[1];
    if (status === 429 || /rate ?limit|quota/i.test(pesan)) return T('Terlalu banyak permintaan ke Google dalam waktu singkat. Tunggu sebentar, lalu coba lagi.');
    if (status >= 500) return T('Layanan Google sedang gangguan. Coba lagi beberapa saat lagi.');
    if (status === 403) return T('Anda tidak punya akses untuk tindakan ini. Minta pemilik spreadsheet memberi akses Editor.');
    if (status === 404) return T('File tidak ditemukan di Google Drive. Mungkin sudah dihapus atau dipindahkan.');
    return pesan || T('Terjadi kesalahan di Google (kode {kode}). Coba lagi.', { kode: status });
  }

  /** fetch tidak bisa melaporkan progres unggah; XHR bisa. Hasilnya dibungkus Response supaya penanganan sama. */
  function kirimDenganKemajuan_(url, method, headers, body, kemajuan) {
    return new Promise((ok, gagal) => {
      const x = new XMLHttpRequest();
      x.open(method, url);
      Object.keys(headers).forEach(k => x.setRequestHeader(k, headers[k]));
      x.responseType = 'blob';
      x.upload.onprogress = e => { if (e.lengthComputable) kemajuan(Math.round(e.loaded / e.total * 100)); };
      x.onload = () => ok(new Response(x.status === 204 ? null : x.response, { status: x.status }));
      x.onerror = () => gagal(new Error('jaringan'));
      x.send(body);
    });
  }

  /** Body multipart/related untuk upload Drive: metadata JSON + isi file. */
  function multipart(metadata, blob) {
    const batas = 'dk' + Math.random().toString(36).slice(2);
    return {
      headers: { 'Content-Type': 'multipart/related; boundary=' + batas },
      body: new Blob([
        '--' + batas + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
        JSON.stringify(metadata),
        '\r\n--' + batas + '\r\nContent-Type: ' + (blob.type || 'application/octet-stream') + '\r\n\r\n',
        blob,
        '\r\n--' + batas + '--',
      ]),
    };
  }

  // ---------- Google Picker ----------

  let pickerSiap = null;
  function muatPicker() {
    if (!pickerSiap) {
      pickerSiap = new Promise((ok, gagal) => {
        const s = document.createElement('script');
        s.src = 'https://apis.google.com/js/api.js';
        s.onload = () => gapi.load('picker', { callback: ok, onerror: gagal });
        s.onerror = gagal;
        document.head.appendChild(s);
      }).catch(() => {
        pickerSiap = null;
        throw new Error(T('Pemilih file Google tidak bisa dimuat. Periksa koneksi internet.'));
      });
    }
    return pickerSiap;
  }

  /**
   * Pengguna memilih spreadsheet lewat Google Picker; sejak itu aplikasi boleh membukanya (scope drive.file).
   * idFile: tampilkan hanya file itu (link undangan / izin ulang).
   * opsi.undangan: hanya spreadsheet yang dibagikan orang lain ke akun ini ("Cek undangan").
   * opsi.banyak: boleh memilih beberapa sekaligus → hasilnya array ID (kosong kalau dibatalkan).
   * Tanpa opsi.banyak: ID file, atau null kalau dibatalkan.
   */
  async function pilihSpreadsheet(idFile, opsi = {}) {
    if (!sudahMasuk()) throw new PerluMasuk(T('Sesi login sudah habis. Silakan masuk lagi.'));
    await muatPicker();
    const P = google.picker;
    const view = new P.DocsView(P.ViewId.SPREADSHEETS).setMode(P.DocsViewMode.LIST);
    if (idFile) view.setFileIds(idFile);
    else if (opsi.undangan) view.setOwnedByMe(false);
    const judul = idFile ? T('Ketuk spreadsheet Dompet Keluarga, lalu Pilih')
      : opsi.undangan ? (opsi.banyak ? T('Buku yang dibagikan ke Anda · pilih satu atau beberapa') : T('Buku yang dibagikan ke Anda'))
      : T('Pilih spreadsheet Dompet Keluarga');
    return new Promise(ok => {
      const b = new P.PickerBuilder()
        .setOAuthToken(sesi.token)
        .setAppId(KONFIG.clientId.split('-')[0]) // nomor project Google Cloud
        .setLocale(BAHASA)
        .setTitle(judul)
        .addView(view)
        .setCallback(d => {
          const aksi = d[P.Response.ACTION];
          if (aksi === P.Action.PICKED) {
            const id = d[P.Response.DOCUMENTS].map(x => x[P.Document.ID]);
            ok(opsi.banyak ? id : id[0]);
          } else if (aksi === P.Action.CANCEL) ok(opsi.banyak ? [] : null);
        });
      if (opsi.banyak) b.enableFeature(P.Feature.MULTISELECT_ENABLED);
      if (KONFIG.pickerApiKey) b.setDeveloperKey(KONFIG.pickerApiKey);
      b.build().setVisible(true);
    });
  }

  // token(): dikirim ke bot (permintaan aktivasi & halaman admin) supaya bot bisa memastikan akun pengirimnya.
  return { masuk, keluar, sudahMasuk, segarkanKalauPerlu, email: () => sesi && sesi.email, token: () => (sudahMasuk() ? sesi.token : null),
    daftarAkun: () => daftarSesi().map(x => x.email), pakaiAkun, pilihUlang, lupakanAkun,
    api, multipart, pilihSpreadsheet, PerluMasuk };
})();
