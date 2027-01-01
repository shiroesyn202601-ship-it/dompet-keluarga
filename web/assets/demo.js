/**
 * Mode coba: aplikasi bisa dipakai tanpa akun Google, berisi dua buku contoh: keuangan satu keluarga dan catatan
 * usaha kue mereka. Pindah bukunya lewat tombol di atas halaman (app.js → pindahDemo).
 *
 * Cara kerjanya: fungsi GOOGLE.api diganti "Google tiruan" yang menyimpan spreadsheet & file Drive di memori
 * (disalin ke localStorage supaya bertahan saat aplikasi dimuat ulang). db.js dan app.js tidak tahu bedanya,
 * jadi semua fitur (catat, ubah, hapus, anggaran, laporan, tabungan, buku baru, catatan…) berjalan seperti biasa.
 * Fitur yang benar-benar butuh Google (foto struk, undang anggota, bot Telegram, Google Picker, kunci aplikasi)
 * ditahan di app.js (lihat AKSI_BUTUH_AKUN).
 *
 * Masuk: ketuk "Coba dulu tanpa akun" di layar masuk, atau buka alamat aplikasi dengan ?coba atau ?coba=usaha (dipakai tentang.html).
 * Keluar: "Pakai sungguhan" di bilah atas, atau ⚙️ → Akhiri mode coba. Semua data contoh dihapus dari HP.
 */
const DEMO = (() => {
  const KUNCI = 'dk_demo';       // '1' = mode coba aktif di HP ini
  const KUNCI_DB = 'dk_demo_db'; // isi Google tiruan (spreadsheet, file, izin)
  const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
  const DRIVE = 'https://www.googleapis.com/drive/v3';
  const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
  const MIME_SHEET = 'application/vnd.google-apps.spreadsheet';
  // Gambar QRIS contoh bertuliskan CONTOH; isi QR-nya teks biasa (bukan data pembayaran), jadi tidak bisa dipakai membayar.
  const QRIS_CONTOH = 'data:image/png;base64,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';
  const EMAIL = 'sari@coba.invalid';      // .invalid: domain cadangan, tidak pernah ada pemiliknya
  const EMAIL_PASANGAN = 'andi@coba.invalid';

  let nyala = false;
  const VERSI_CONTOH = 8; // naikkan kalau data contoh ditambah fitur baru
  let st = null;          // { email, n, ss: { id: { sheets: [{ sheetId, title, rows, lindung }] } }, files: { id: {...} }, izin: { id: [...] } }
  const isiFoto = new Map(); // foto lampiran (Blob) hanya di memori; tidak muat di localStorage
  let asli = null;        // fungsi GOOGLE yang asli, dipasang lagi saat mode coba berakhir

  try { nyala = localStorage.getItem(KUNCI) === '1'; } catch (e) { /* mode privat */ }

  function simpan() {
    try { localStorage.setItem(KUNCI_DB, JSON.stringify(st)); } catch (e) { /* penuh / mode privat: tetap jalan di memori */ }
  }
  function bacaSimpanan() {
    try { return JSON.parse(localStorage.getItem(KUNCI_DB)); } catch (e) { return null; }
  }

  function acakId(n) {
    const huruf = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let s = '';
    for (let i = 0; i < n; i++) s += huruf[Math.floor(Math.random() * huruf.length)];
    return s;
  }

  function galat(status, pesan) {
    const e = new Error(pesan);
    e.status = status;
    return e;
  }
  const tidakAda = () => galat(404, T('File tidak ditemukan di Google Drive. Mungkin sudah dihapus atau dipindahkan.'));

  // ---------- Sheets tiruan ----------

  /** Huruf kolom → indeks 0. */
  const kolom = h => h.split('').reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;

  /** "'Transaksi'!A2:L" → { nama, r1, c1, r2, c2 } (indeks 0; Infinity = sampai ujung). */
  function urai(range) {
    const m = String(range).match(/^(?:'((?:[^']|'')+)'|([^!]+))(?:!(.*))?$/);
    if (!m) throw galat(400, T('Susunan spreadsheet berubah (mungkin nama sheet diganti). Kembalikan nama sheet aslinya, lalu coba lagi.'));
    const nama = m[1] ? m[1].replace(/''/g, "'") : m[2];
    const sel = m[3] || '';
    const p = sel.match(/^([A-Z]*)(\d*)(:([A-Z]*)(\d*))?$/) || [];
    const c1 = p[1] ? kolom(p[1]) : 0;
    const r1 = p[2] ? Number(p[2]) - 1 : 0;
    let c2 = Infinity;
    let r2 = Infinity;
    if (p[3]) {
      if (p[4]) c2 = kolom(p[4]);
      if (p[5]) r2 = Number(p[5]) - 1;
    } else if (sel) {
      if (p[1]) c2 = c1;
      if (p[2]) r2 = r1;
    }
    return { nama, r1, c1, r2, c2 };
  }

  function sheetDari(ss, nama) {
    const sh = ss.sheets.find(s => s.title === nama);
    if (!sh) throw galat(400, T('Susunan spreadsheet berubah (mungkin nama sheet diganti). Kembalikan nama sheet aslinya, lalu coba lagi.'));
    return sh;
  }

  const kosong = v => v === '' || v === null || v === undefined;

  /** Membaca seperti Sheets API: sel & baris kosong di ujung dibuang, hasil kosong = tanpa `values`. */
  function bacaRange(ss, range, perKolom) {
    const r = urai(range);
    const sh = sheetDari(ss, r.nama);
    const out = [];
    for (let i = r.r1; i <= Math.min(r.r2, sh.rows.length - 1); i++) {
      const isi = (sh.rows[i] || []).slice(r.c1, r.c2 === Infinity ? undefined : r.c2 + 1).map(v => (kosong(v) ? '' : v));
      while (isi.length && kosong(isi[isi.length - 1])) isi.pop();
      out.push(isi);
    }
    while (out.length && !out[out.length - 1].length) out.pop();
    let values = out;
    if (perKolom) {
      values = [];
      out.forEach((row, i) => row.forEach((v, j) => {
        values[j] = values[j] || [];
        values[j][i] = v;
      }));
      values = values.map(k => Array.from(k, v => (v === undefined ? '' : v)));
    }
    const hasil = { range, majorDimension: perKolom ? 'COLUMNS' : 'ROWS' };
    if (values.length) hasil.values = values;
    return hasil;
  }

  function tulisDi(sh, r1, c1, values) {
    values.forEach((row, i) => {
      while (sh.rows.length <= r1 + i) sh.rows.push([]);
      const t = sh.rows[r1 + i];
      row.forEach((v, j) => {
        if (v === null || v === undefined) return; // null = sel dilewati (seperti Sheets API)
        while (t.length < c1 + j) t.push('');
        t[c1 + j] = v;
      });
    });
  }

  function tulisRange(ss, range, values) {
    const r = urai(range);
    tulisDi(sheetDari(ss, r.nama), r.r1, r.c1, values || []);
  }

  function tambahDi(ss, range, values) {
    const r = urai(range);
    const sh = sheetDari(ss, r.nama);
    let akhir = sh.rows.length;
    while (akhir > 0 && !(sh.rows[akhir - 1] || []).some(v => !kosong(v))) akhir--;
    sh.rows.length = akhir;
    tulisDi(sh, akhir, r.c1, values || []);
    return { updates: { updatedRange: "'" + sh.title + "'!A" + (akhir + 1), updatedRows: (values || []).length } };
  }

  function metaSpreadsheet(id) {
    const ss = st.ss[id];
    return {
      spreadsheetId: id,
      properties: { title: (st.files[id] && st.files[id].name) || 'Dompet Keluarga' },
      sheets: ss.sheets.map(s => ({
        properties: { sheetId: s.sheetId, title: s.title },
        protectedRanges: s.lindung ? [{ description: s.lindung }] : [],
      })),
    };
  }

  function buatSpreadsheet(json) {
    const id = 'coba-' + acakId(28);
    st.ss[id] = {
      sheets: ((json && json.sheets) || [{ properties: { title: 'Sheet1' } }]).map((s, i) => ({
        sheetId: s.properties.sheetId !== undefined ? s.properties.sheetId : i, title: s.properties.title, rows: [], lindung: '',
      })),
    };
    st.files[id] = { name: (json && json.properties && json.properties.title) || 'Dompet Keluarga', mimeType: MIME_SHEET, parents: [] };
    st.izin[id] = [{ id: 'izin-' + acakId(8), type: 'user', role: 'owner', emailAddress: st.email, displayName: namaDari(st.email) }];
    return metaSpreadsheet(id);
  }

  function batchUpdate(ss, requests) {
    return {
      replies: (requests || []).map(q => {
        if (q.addSheet) {
          const p = q.addSheet.properties || {};
          const sheetId = p.sheetId !== undefined ? p.sheetId : Math.max(-1, ...ss.sheets.map(s => s.sheetId)) + 1;
          ss.sheets.push({ sheetId, title: p.title, rows: [], lindung: '' });
          return { addSheet: { properties: { sheetId, title: p.title } } };
        }
        if (q.deleteDimension) {
          const r = q.deleteDimension.range;
          const sh = ss.sheets.find(s => s.sheetId === r.sheetId);
          if (sh && r.dimension === 'ROWS') sh.rows.splice(r.startIndex, r.endIndex - r.startIndex);
          return {};
        }
        if (q.addProtectedRange) {
          const p = q.addProtectedRange.protectedRange;
          const sh = ss.sheets.find(s => s.sheetId === p.range.sheetId);
          if (sh) sh.lindung = p.description || 'ya';
          return { addProtectedRange: { protectedRange: p } };
        }
        return {}; // format sel dll.: tidak ada artinya di tiruan
      }),
    };
  }

  function sheets(u, metode, json) {
    const jalur = u.pathname.replace(/^\/v4\/spreadsheets\/?/, '');
    if (!jalur) {
      if (metode !== 'POST') throw galat(400, 'Metode tidak didukung');
      return buatSpreadsheet(json);
    }
    const m = jalur.match(/^([^/:]+)(.*)$/);
    const id = decodeURIComponent(m[1]);
    const sisa = m[2];
    const ss = st.ss[id];
    if (!ss || (st.files[id] && st.files[id].trashed)) throw tidakAda();
    if (!sisa && metode === 'GET') return metaSpreadsheet(id);
    if (sisa === ':batchUpdate') return batchUpdate(ss, json.requests);
    if (sisa === '/values:batchGet') {
      const perKolom = u.searchParams.get('majorDimension') === 'COLUMNS';
      return { spreadsheetId: id, valueRanges: u.searchParams.getAll('ranges').map(r => bacaRange(ss, r, perKolom)) };
    }
    if (sisa === '/values:batchUpdate') {
      (json.data || []).forEach(d => tulisRange(ss, d.range, d.values));
      return { spreadsheetId: id, totalUpdatedCells: 0 };
    }
    if (sisa.startsWith('/values/')) {
      let range = sisa.slice('/values/'.length);
      const tambah = range.endsWith(':append');
      if (tambah) range = range.slice(0, -':append'.length);
      range = decodeURIComponent(range);
      if (tambah) return tambahDi(ss, range, json.values);
      if (metode === 'PUT') {
        tulisRange(ss, range, json.values);
        return { spreadsheetId: id, updatedRange: range };
      }
      return bacaRange(ss, range, u.searchParams.get('majorDimension') === 'COLUMNS');
    }
    throw galat(400, 'Permintaan Sheets tidak dikenal: ' + sisa);
  }

  // ---------- Drive tiruan ----------

  function infoFile(id) {
    const f = st.files[id];
    return { id, name: f.name, mimeType: f.mimeType || '', parents: (f.parents || []).slice(), trashed: !!f.trashed, ownedByMe: true };
  }

  function drive(u, metode, json, opsi) {
    const jalur = u.pathname.replace(/^\/drive\/v3\/files\/?/, '').split('/').map(decodeURIComponent);
    const [id, bagian, idIzin] = jalur;
    if (!id) {
      if (metode === 'POST') { // folder baru
        const idBaru = 'coba-' + acakId(20);
        st.files[idBaru] = { name: json.name, mimeType: json.mimeType || '', parents: json.parents || [] };
        return { id: idBaru };
      }
      const nama = ((u.searchParams.get('q') || '').match(/name\s*=\s*'([^']*)'/) || [])[1];
      const appData = u.searchParams.get('spaces') === 'appDataFolder';
      const files = Object.keys(st.files)
        .filter(k => !st.files[k].trashed && !!st.files[k].appData === appData && (nama === undefined || st.files[k].name === nama))
        .map(k => ({ id: k, name: st.files[k].name }));
      return { files };
    }
    const f = st.files[id];
    if (!f) throw tidakAda();
    if (bagian === 'permissions') {
      const daftar = st.izin[id] || (st.izin[id] = []);
      if (metode === 'GET') return { permissions: daftar };
      if (metode === 'POST') {
        const ada = daftar.find(p => p.emailAddress && json.emailAddress && p.emailAddress.toLowerCase() === json.emailAddress.toLowerCase());
        if (ada) return ada;
        const p = Object.assign({ id: 'izin-' + acakId(8), displayName: namaDari(json.emailAddress || '') }, json);
        daftar.push(p);
        return p;
      }
      if (metode === 'DELETE') {
        st.izin[id] = daftar.filter(p => p.id !== idIzin);
        return null;
      }
    }
    if (bagian === 'export') throw galat(400, T('Baca foto struk butuh akun Google.'));
    if (metode === 'DELETE') {
      delete st.files[id];
      isiFoto.delete(id);
      return null;
    }
    if (metode === 'PATCH') {
      if (json && json.name !== undefined) f.name = json.name;
      if (json && json.trashed !== undefined) f.trashed = !!json.trashed;
      const tambah = u.searchParams.get('addParents');
      const buang = u.searchParams.get('removeParents');
      if (buang) f.parents = (f.parents || []).filter(p => !buang.split(',').includes(p));
      if (tambah) f.parents = (f.parents || []).concat(tambah.split(','));
      return infoFile(id);
    }
    if (u.searchParams.get('alt') === 'media') {
      if (opsi.blob) {
        const b = isiFoto.get(id);
        if (!b) throw tidakAda();
        return b;
      }
      return f.isi ? JSON.parse(f.isi) : null;
    }
    return infoFile(id);
  }

  async function unggah(u, metode, opsi, json) {
    const id = decodeURIComponent(u.pathname.replace(/^\/upload\/drive\/v3\/files\/?/, ''));
    if (id && metode === 'PATCH') { // isi config.json diganti
      if (!st.files[id]) throw tidakAda();
      st.files[id].isi = JSON.stringify(json);
      return infoFile(id);
    }
    const kiriman = opsi.body || {};
    const meta = kiriman.meta || {};
    if (meta.mimeType === 'application/vnd.google-apps.document') throw galat(400, T('Baca foto struk butuh akun Google.'));
    const idBaru = 'coba-' + acakId(20);
    const parents = meta.parents || [];
    st.files[idBaru] = { name: meta.name || 'file', mimeType: meta.mimeType || '', parents: parents.filter(p => p !== 'appDataFolder') };
    if (parents.includes('appDataFolder')) {
      st.files[idBaru].appData = true;
      st.files[idBaru].isi = kiriman.blob ? await kiriman.blob.text() : '{}';
    } else if (kiriman.blob) {
      isiFoto.set(idBaru, kiriman.blob);
    }
    return { id: idBaru };
  }

  /** Pengganti GOOGLE.api: perilaku & bentuk jawaban sama dengan REST API Google yang dipakai db.js. */
  async function api(url, opsi = {}) {
    await new Promise(ok => setTimeout(ok, 40)); // sedikit jeda supaya animasi memuat tetap wajar
    const u = new URL(url);
    const metode = (opsi.method || 'GET').toUpperCase();
    const json = opsi.json !== undefined ? JSON.parse(JSON.stringify(opsi.json)) : undefined;
    let hasil;
    if (url.startsWith(SHEETS)) hasil = sheets(u, metode, json);
    else if (url.startsWith(UPLOAD)) hasil = await unggah(u, metode, opsi, json);
    else if (url.startsWith(DRIVE)) hasil = drive(u, metode, json, opsi);
    else throw galat(400, 'Alamat tidak dikenal di mode coba: ' + url);
    if (metode !== 'GET') simpan();
    if (opsi.kemajuan) opsi.kemajuan(100);
    if (hasil instanceof Blob) return hasil;
    return hasil == null ? null : JSON.parse(JSON.stringify(hasil));
  }

  /** Body unggahan untuk tiruan: metadata & isi dibiarkan terpisah (tidak perlu dirakit jadi multipart). */
  function multipart(meta, blob) {
    return { headers: {}, body: { meta, blob } };
  }

  // ---------- Data contoh ----------

  function namaDari(email) {
    const n = String(email).split('@')[0];
    return n.charAt(0).toUpperCase() + n.slice(1);
  }

  /** Angka acak yang sama tiap kali dibuat (mulberry32), supaya data contoh selalu terlihat wajar. */
  function pembangkit(benih) {
    let a = benih >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const EPOCH = Date.UTC(1899, 11, 30);
  const serial = (d, jam = 0) => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 864e5 + jam / 24;
  const geser = (d, hari) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + hari);

  /** n hari lalu, tapi tidak sebelum awal tahun: semua data contoh ada di tahun berjalan. */
  const lampau = (awal, hariIni, n) => (geser(hariIni, -n) < awal ? new Date(awal) : geser(hariIni, -n));
  /** Tagihan yang jatuh tempo dalam 7 hari ke depan sengaja belum dicatat, supaya pengingat tagihan ada isinya. */
  const belumDibayar = (d, hariIni) => d >= hariIni && d <= geser(hariIni, 7);
  /** Jatuh tempo berikutnya (tanggal `hari` tiap bulan) yang belum dicatat; yang sudah dicatat bulan ini pindah ke bulan depan. */
  const jatuhTempo = (hari, hariIni, tunda = true) => {
    const d = new Date(hariIni.getFullYear(), hariIni.getMonth(), hari);
    if (d < hariIni) d.setMonth(d.getMonth() + 1);
    if (!tunda || !belumDibayar(d, hariIni)) { if (d.getMonth() === hariIni.getMonth()) d.setMonth(d.getMonth() + 1); }
    return d;
  };

  const KOLOM = {
    Transaksi: ['ID', 'Tanggal', 'Tipe', 'Jumlah', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Catatan', 'Dibuat Oleh', 'Dibuat Pada', 'Diubah Pada', 'Lampiran'],
    Kategori: ['Nama', 'Tipe', 'Ikon', 'Anggaran', 'Bawa Sisa', 'Wajib'],
    Dompet: ['Nama', 'Ikon', 'Saldo Awal', 'Jenis', 'Target', 'Tenggat'],
    Pengaturan: ['Kunci', 'Nilai'],
    Rutin: ['ID', 'Nama', 'Tipe', 'Jumlah', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Catatan', 'Ulang', 'Mulai', 'Berikutnya'],
    Catatan: ['ID', 'Tanggal', 'Judul', 'Isi', 'Pengingat', 'Ulang', 'Warna', 'Dibuat Oleh', 'Dibuat Pada', 'Sematkan', 'Arsip', 'Diubah Pada'],
    Log: ['Waktu', 'Oleh', 'Aksi', 'Ringkasan', 'ID Transaksi'],
    Pesanan: ['ID', 'Jenis', 'Pelanggan', 'Tanggal', 'Jam', 'Isian', 'Rincian', 'Total', 'Tahap', 'Dibuat Oleh', 'Dibuat Pada', 'Selesai Pada'],
    Pelanggan: ['Nama', 'WhatsApp', 'Dibuat Pada'],
    'Tutup Kas': ['ID', 'Tanggal', 'Seharusnya', 'Dihitung', 'Selisih', 'Alasan', 'Dibuat Oleh', 'Dibuat Pada'],
  };

  /**
   * Buku usaha contoh (toko kue milik keluarga yang sama), Januari s.d. Desember tahun ini. Susunannya sama dengan buku buatan
   * SERVER.buatBukuUsaha; nama bawaan ditulis di sini karena demo.js dimuat sebelum db.js & app-usaha.js.
   * diambil: [[tanggal, jumlah, jam]] = "Hasil jualan kue" di buku Keluarga, supaya angka kedua buku cocok.
   */
  function contohUsaha(L, awal, akhir, hariIni, jamSekarang, diambil) {
    const lalu = n => lampau(awal, hariIni, n);
    const acak = pembangkit(20261229);
    const antara = (a, b, bulat = 1000) => Math.round((a + acak() * (b - a)) / bulat) * bulat;
    const pilih = daftar => daftar[Math.floor(acak() * daftar.length)];
    const tglIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(acak() * 16).toString(16));
    const MASUK = 'Pemasukan', KELUAR = 'Pengeluaran', TRANSFER = 'Transfer';
    const LACI = 'Laci kas', BANK = 'Rekening usaha', QRIS = 'Saldo QRIS', DP = 'DP Pesanan', PRIBADI = 'Modal & Pribadi';
    const JUAL = 'Penjualan', SELISIH = 'Selisih kas', BAHAN = 'Bahan kue';
    const WARUNG = L('Warung Bu Tini', "Tini's Shop"), PEMASOK = L('Toko Bahan Makmur', 'Makmur Supplies');
    const nama = L('Dapur Kue Sari', "Sari's Kitchen");

    const trx = [], pesanan = [], tutupKas = [], saldo = { [LACI]: 300000 };
    const catat = (id, d, tipe, jumlah, kategori, dompet, tujuan, catatan, jam, oleh = EMAIL) => {
      const j = +d === +hariIni ? Math.max(0, Math.min(jam, jamSekarang - 0.1)) : jam;
      const dibuat = serial(d, j);
      trx.push([id || uuid(), serial(d), tipe, jumlah, kategori, dompet, tujuan || '', catatan, oleh, dibuat, dibuat, '']);
      if (tipe === TRANSFER) saldo[tujuan] = (saldo[tujuan] || 0) + jumlah;
      saldo[dompet] = (saldo[dompet] || 0) + (tipe === MASUK ? jumlah : -jumlah);
    };

    // Kejadian bertanggal tertentu, dijalankan saat harinya tiba supaya saldo laci untuk tutup kas selalu benar.
    const acara = {};
    const pada = (d, f) => { (acara[+d] = acara[+d] || []).push(f); };

    const KUE = [
      [L('Brownies panggang', 'Baked brownies'), 65000], [L('Bolu pandan', 'Pandan sponge cake'), 45000], [L('Roti sobek', 'Pull-apart bread'), 25000],
      [L('Donat isi 6', 'Box of 6 donuts'), 40000], [L('Cupcake isi 6', 'Box of 6 cupcakes'), 60000], [L('Kue kering 1 toples', 'Jar of cookies'), 85000],
    ];
    const ringkas = rincian => rincian[0].n + (rincian.length > 1 ? ' +' + (rincian.length - 1) : '');

    // Jenis pesanan & isiannya, bentuknya sama dengan USAHA.pesanan.jenis di db.js. isian pesanan: { j: id jenis, idIsian: teks }.
    const isi = (id, n, bentuk = 'teks', pil = [], wajib = false, nota = true) => ({ id, nama: n, bentuk, pil, wajib, nota });
    const rasa = ['Cokelat', 'Vanila', 'Keju', 'Red velvet'];
    const JENIS_KUE = [
      { id: 'j1', ikon: '🎂', nama: 'Kue ulang tahun', langsung: false, isian: [isi('i1', 'Rasa', 'pilihan', rasa), isi('i2', 'Ukuran', 'pilihan', ['16 cm', '20 cm', '22 cm']), isi('i3', 'Tulisan di kue')] },
      { id: 'j2', ikon: '💐', nama: 'Kue Hari Ibu', langsung: false, isian: [isi('i1', 'Nama ibu', 'teks', [], true), isi('i2', 'Kata mutiara', 'panjang'), isi('i3', 'Rasa', 'pilihan', rasa), isi('i4', 'Nama pengirim')] },
      { id: 'j3', ikon: '🎓', nama: 'Kue wisuda', langsung: false, isian: [isi('i1', 'Nama & gelar', 'teks', [], true), isi('i2', 'Tanggal wisuda', 'tanggal'), isi('i3', 'Ucapan', 'panjang')] },
      { id: 'j4', ikon: '🍱', nama: 'Pesanan acara', langsung: false, isian: [isi('i1', 'Nama acara'), isi('i2', 'Jumlah porsi', 'nomor'), isi('i3', 'Permintaan khusus', 'panjang')] },
      { id: 'j5', ikon: '🍪', nama: 'Kue kering', langsung: true, isian: [isi('i1', 'Jenis kue', 'pilihan', ['Nastar', 'Kastengel', 'Putri salju'], true), isi('i2', 'Isi toples', 'pilihan', ['250 g', '500 g'])] },
    ];
    const isiJenis = ({ j, ...isian }) => {
      const x = JENIS_KUE.find(y => y.id === j);
      return Object.assign(isian, { _: { j, n: x.nama, k: x.ikon, f: Object.fromEntries(x.isian.filter(y => isian[y.id]).map(y => [y.id, [y.nama, y.bentuk, 1]])) } });
    };

    // Pesanan kue: tahap 'selesai' kalau d1 sudah lewat. dp / sisa: tempat uangnya, dp 0 = belum bayar.
    const pesan = (siapa, d0, d1, jam, isian, rincian, dp, dompetDp, tahap, dompetSisa) => {
      const id = 'po-' + uuid(), total = rincian.reduce((a, x) => a + x.h, 0), ket = siapa + ' · ' + ringkas(rincian);
      const beres = tahap === 'selesai';
      pesanan.push([id, '', siapa, serial(d1), jam, JSON.stringify(isiJenis(isian)), JSON.stringify(rincian), total, tahap, EMAIL, serial(d0, 10), beres ? serial(d1) : '']);
      if (dp) pada(d0, () => catat(id + '-dp1', d0, TRANSFER, dp, '', DP, dompetDp, 'DP ' + ket, 10));
      if (!beres) return;
      pada(d1, () => {
        if (dp) catat(id + '-jual', d1, MASUK, dp, JUAL, DP, '', ket, 15);
        catat(id + '-sisa', d1, MASUK, total - dp, JUAL, dompetSisa, '', ket, 15);
      });
    };
    const barang = (n, h) => ({ n, h, j: 0 }), jasa = (n, h) => ({ n, h, j: 1 });
    const ORANG = ['Dewi', 'Budi', 'Maya', 'Hendra', 'Putri', 'Rina'];
    const KUE_PESANAN = [[L('Kue ulang tahun', 'Birthday cake'), 280000, 420000], [L('Kue tart mini', 'Mini tart cake'), 150000, 220000], [L('Snack box 20 kotak', '20 snack boxes'), 300000, 400000]];
    for (let i = 1; ; i += 4) {
      const d0 = geser(awal, i), d1 = geser(d0, 2 + Math.floor(acak() * 3));
      if (d1 > akhir) break;
      const [kue, a, b] = pilih(KUE_PESANAN), siapa = pilih(ORANG);
      const rincian = [barang(kue, antara(a, b, 5000))].concat(acak() < 0.4 ? [jasa(L('Ongkir', 'Delivery'), 20000)] : []);
      if (d1 >= hariIni) { // pesanannya belum ada; cukup uang masuknya, supaya laporan setahun terisi
        const masuk = rincian[0].h;
        pada(d1, () => catat('', d1, MASUK, masuk, JUAL, BANK, '', siapa + ' · ' + kue, 15));
        continue;
      }
      pesan(siapa, d0, d1, pilih(['10:00', '13:00', '16:00']), kue === KUE_PESANAN[2][0] ? { j: 'j4', i2: '20' } : { j: 'j1', i1: pilih(rasa), i2: pilih(['16 cm', '20 cm', '22 cm']) }, rincian, antara(80000, 140000, 10000), pilih([QRIS, BANK]), 'selesai', pilih([LACI, QRIS, BANK]));
    }
    pesan('Maya', lalu(4), hariIni, '16:00', { j: 'j1', i1: rasa[0], i2: '20 cm', i3: L('Selamat ulang tahun, Dinda', 'Happy birthday, Dinda') },
      [barang(KUE_PESANAN[0][0], 350000), barang(L('Lilin angka', 'Number candles'), 15000)], 150000, QRIS, 't2');
    pesan('Hendra', lalu(2), geser(hariIni, 1), '10:00', { j: 'j3', i1: 'Hendra, S.T.', i2: tglIso(geser(hariIni, 1)), i3: L('Selamat wisuda, semoga ilmunya berkah', 'Congratulations on your graduation') },
      [barang(L('Kue wisuda', 'Graduation cake'), 400000), jasa(L('Ongkir', 'Delivery'), 20000)], 200000, BANK, 't1');
    pesan('Putri', lalu(1), geser(hariIni, 3), '09:00', { j: 'j4', i1: L('Arisan RT', 'Neighborhood gathering'), i2: '20', i3: L('Tanpa kacang', 'No peanuts') }, [barang(KUE_PESANAN[2][0], 360000), barang(KUE[3][0], 40000)], 0, '', 't1');
    pesan('Budi', lalu(1), geser(hariIni, 6), '13:00', { j: 'j2', i1: L('Ibu Sri', 'Mrs. Sri'), i2: L('Terima kasih, Ibu, untuk kasih sayang yang tidak pernah habis.', 'Thank you, Mom, for love that never runs out.'), i3: rasa[3], i4: 'Budi' }, [barang(L('Kue Hari Ibu', "Mother's Day cake"), 185000)], 50000, QRIS, 't1');

    // Nota penjualan langsung: satu lunas, satu kasbon (titip jual di warung).
    const nota = (siapa, d, rincian, dompet, isian) => {
      const id = 'po-' + uuid(), total = rincian.reduce((a, x) => a + x.h, 0);
      pesanan.push([id, 'Nota', siapa, serial(d), '', isian ? JSON.stringify(isiJenis(isian)) : '{}', JSON.stringify(rincian), total, 'selesai', EMAIL, serial(d, 11), serial(d)]);
      pada(d, () => catat(id + '-sisa', d, MASUK, total, JUAL, dompet, '', [siapa, ringkas(rincian)].filter(Boolean).join(' · '), 11));
    };
    nota('Dewi', lalu(2), [barang(KUE[0][0], 65000), barang(KUE[5][0], 85000)], QRIS);
    nota(WARUNG, lalu(5), [barang(L('Roti sobek 8 pcs', '8 pull-apart breads'), 200000), barang(L('Donat isi 6, 3 kotak', '3 boxes of 6 donuts'), 120000)], WARUNG);

    nota('Maya', lalu(1), [barang(L('Kue kering', 'Cookies'), 85000)], QRIS, { j: 'j5', i1: 'Nastar', i2: '500 g' });
    nota('', lalu(3), [barang(L('Kue kering', 'Cookies'), 50000)], QRIS, { j: 'j5', i1: 'Kastengel', i2: '250 g' });

    // Kasbon pelanggan & belanja yang belum dibayar ke pemasok.
    const utang = (d, n, dompet, tujuan, tipe, kategori, ket) => pada(d, () => catat('', d, tipe, n, kategori, dompet, tujuan, ket, 12));
    utang(lalu(9), 250000, 'Rina', '', MASUK, JUAL, L('Kue arisan', 'Cakes for a gathering'));
    utang(lalu(3), 100000, 'Rina', LACI, TRANSFER, '', '');
    utang(lalu(40), 600000, PEMASOK, '', KELUAR, BAHAN, L('Tepung & mentega', 'Flour & butter'));
    utang(lalu(30), 600000, BANK, PEMASOK, TRANSFER, '', '');
    utang(lalu(6), 750000, PEMASOK, '', KELUAR, BAHAN, L('Cokelat, keju & mentega', 'Chocolate, cheese & butter'));

    utang(geser(awal, 36), 1500000, PRIBADI, BANK, TRANSFER, '', L('Beli mixer baru', 'For a new mixer'));
    diambil.forEach(([d, jumlah, jam]) => pada(d, () => catat('', d, TRANSFER, jumlah, '', BANK, PRIBADI, L('Untuk belanja rumah', 'For the household'), jam)));

    // Biaya tetap; catatannya = nama rutin (lihat RUTIN di buatContoh).
    const RUTIN = [
      { nama: L('Gaji Mbak Yuni', "Yuni's salary"), jumlah: 1200000, kategori: 'Gaji karyawan', hari: 28 },
      { nama: L('Sewa kios', 'Stall rent'), jumlah: 750000, kategori: 'Sewa tempat', hari: 25 },
      { nama: L('Listrik & air dapur', 'Kitchen electricity & water'), jumlah: 300000, kategori: 'Listrik & air', hari: 20 },
    ];
    const BEDA = { 8: [-5000, 'Salah kembalian'], 19: [10000, 'Tidak tahu'], 31: [-12000, 'Lupa dicatat'] }; // hari ke belakang → selisih kas

    for (let d = new Date(awal), sisaHari = Math.round((hariIni - awal) / 864e5); d <= akhir; d = geser(d, 1), sisaHari--) {
      // Hari yang belum tiba tidak menyentuh laci, supaya isi laci = uang hari ini dan cocok saat tutup kas.
      const hari = d.getDay(), akhirPekan = hari === 0 || hari === 6;
      const banyak = (akhirPekan ? 4 : 2) + Math.floor(acak() * 3);
      for (let i = 0; i < banyak; i++) {
        const [kue, harga] = pilih(KUE), n = acak() < 0.3 ? 2 : 1, r = acak();
        catat('', d, MASUK, harga * n, JUAL, r < 0.45 && sisaHari >= 0 ? LACI : r < 0.85 ? QRIS : BANK, '', kue + (n > 1 ? ' x' + n : ''), 8 + acak() * 10, acak() < 0.8 ? EMAIL : EMAIL_PASANGAN);
      }
      (acara[+d] || []).forEach(f => f());
      if (!sisaHari) continue; // hari ini belum selesai
      if (hari === 2 || hari === 5) catat('', d, KELUAR, antara(280000, 420000), BAHAN, BANK, '', pilih([L('Telur, tepung & gula', 'Eggs, flour & sugar'), L('Mentega & cokelat', 'Butter & chocolate'), L('Keju & susu', 'Cheese & milk')]), 7);
      if (d.getDate() === 10) catat('', d, KELUAR, antara(150000, 250000), 'Kemasan', BANK, '', L('Dus & plastik kue', 'Cake boxes & bags'), 9);
      if (acak() < 0.25) catat('', d, KELUAR, antara(15000, 25000), 'Ongkir & bensin', sisaHari > 0 ? LACI : BANK, '', L('Antar pesanan', 'Order delivery'), 17, EMAIL_PASANGAN);
      RUTIN.forEach(r => { if (r.hari === d.getDate() && !belumDibayar(d, hariIni)) catat('', d, KELUAR, r.jumlah, r.kategori, BANK, '', r.nama, 9); });
      if (hari === 0 || hari === 3) { // setor uang laci & cairkan QRIS ke rekening
        const setor = Math.floor((saldo[LACI] - 300000) / 50000) * 50000;
        if (setor > 0 && sisaHari > 0) catat('', d, TRANSFER, setor, '', LACI, BANK, L('Setor uang laci', 'Cash deposit'), 19);
        if (saldo[QRIS] > 0) catat('', d, TRANSFER, saldo[QRIS], '', QRIS, BANK, L('Pencairan QRIS', 'QRIS payout'), 19.2);
      }
      if (sisaHari > 0 && sisaHari <= 45) {
        const id = 'kas-' + uuid(), seharusnya = saldo[LACI], [selisih, alasan] = BEDA[sisaHari] || [0, ''];
        if (selisih) catat(id, d, selisih > 0 ? MASUK : KELUAR, Math.abs(selisih), SELISIH, LACI, '', alasan, 20.5);
        tutupKas.push([id, serial(d), seharusnya, seharusnya + selisih, selisih, alasan, EMAIL, serial(d, 20.5)]);
      }
    }
    trx.sort((a, b) => a[9] - b[9]);

    // Saldo awal rekening dibuat cukup supaya tidak pernah minus.
    let jalan = 0, terendah = 0;
    trx.forEach(r => {
      if (r[5] === BANK) jalan += r[2] === MASUK ? r[3] : -r[3];
      if (r[6] === BANK) jalan += r[3];
      terendah = Math.min(terendah, jalan);
    });
    const DOMPET = [
      [LACI, '💵', 300000, 'Dompet', '', ''],
      [BANK, '🏦', 1500000 + Math.ceil(-terendah / 100000) * 100000, 'Dompet', '', ''],
      [QRIS, '📱', 0, 'Dompet', '', ''],
      [DP, '📋', 0, 'Utang', '', ''],
      [PRIBADI, '👛', 0, 'Utang', '', ''],
      ['Rina', '🤝', 0, 'Utang', '', serial(geser(hariIni, 4))],
      [WARUNG, '🤝', 0, 'Utang', '', serial(geser(hariIni, 6))],
      [PEMASOK, '🚚', 0, 'Utang', '', serial(geser(hariIni, 5))],
    ];
    // Semua biaya usaha ditandai Wajib, sama seperti buku usaha sungguhan: tidak pernah dinilai boros.
    const KATEGORI = [[BAHAN, '🥚'], ['Kemasan', '🛍️'], ['Gaji karyawan', '👷'], ['Listrik & air', '💡'], ['Sewa tempat', '🏠'], ['Ongkir & bensin', '🛵'], ['Lainnya', '📦'], [SELISIH, '🧮']]
      .map(([n, ikon]) => [n, KELUAR, ikon, '', '', 'Ya']).concat([[JUAL, MASUK, '🛍️'], ['Lainnya', MASUK, '💰'], [SELISIH, MASUK, '🧮']]);
    const cfg = {
      nama, jenis: 'kue', stok: [BAHAN], cara: { tunai: LACI, qris: QRIS, transfer: BANK },
      pesanan: { nama: 'Pre-order', waktu: 'Diambil', isian: [], jenis: JENIS_KUE,
        tahap: [{ id: 't1', nama: 'Dibuat' }, { id: 't2', nama: 'Siap diambil' }, { id: 'selesai', nama: 'Selesai' }] },
    };
    const rutin = RUTIN.map(r => {
      const berikut = jatuhTempo(r.hari, hariIni);
      return [uuid(), r.nama, KELUAR, r.jumlah, r.kategori, BANK, '', r.nama, 'Bulanan', serial(new Date(awal.getFullYear(), awal.getMonth(), r.hari)), serial(berikut)];
    });
    return {
      nama,
      isi: {
        Transaksi: trx, Kategori: KATEGORI, Dompet: DOMPET,
        Pengaturan: [['JENIS_BUKU', 'Usaha'], ['USAHA', JSON.stringify(cfg)], ['QRIS_USAHA_1', QRIS_CONTOH], ['AVATAR:' + EMAIL_PASANGAN, JSON.stringify({ p: 'pria' })]],
        Pesanan: pesanan,
        // Nomor WhatsApp sengaja kosong: nomor karangan bisa saja milik orang sungguhan.
        Pelanggan: ORANG.concat([WARUNG]).map(n => [n, '', serial(awal, 9)]),
        'Tutup Kas': tutupKas, Rutin: rutin, Catatan: [], Log: [],
      },
    };
  }

  function buatContoh() {
    const en = typeof BAHASA !== 'undefined' && BAHASA === 'en';
    const L = (id, inggris) => (en ? inggris : id);
    const acak = pembangkit(20261109);
    const antara = (a, b, bulat = 1000) => Math.round((a + acak() * (b - a)) / bulat) * bulat;
    const pilih = daftar => daftar[Math.floor(acak() * daftar.length)];
    let n = 1;
    const idTrx = () => 'coba-' + (n++).toString(36).padStart(4, '0') + acakId(12);

    const MASUK = 'Pemasukan';
    const KELUAR = 'Pengeluaran';
    const TRANSFER = 'Transfer';
    const SAYA = EMAIL;
    const DIA = EMAIL_PASANGAN;
    const DARURAT = L('Dana Darurat', 'Emergency Fund');
    const LIBURAN = L('Liburan Bali', 'Bali Trip');
    const PEMINJAM = 'Joko';
    const EMAS = L('Emas Antam', 'Gold');

    const sekarang = new Date();
    const hariIni = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
    const jamSekarang = sekarang.getHours() + sekarang.getMinutes() / 60;
    // Selalu setahun penuh di tahun berjalan, termasuk bulan yang belum tiba. Tahunnya ikut berganti: lihat `tahun` di bawah.
    const awal = new Date(hariIni.getFullYear(), 0, 1), akhir = new Date(hariIni.getFullYear(), 11, 31);
    const lalu = n => lampau(awal, hariIni, n);

    const trx = [];
    const catat = (d, tipe, jumlah, kategori, dompet, tujuan, catatan, oleh, jam) => {
      let j = jam === undefined ? 7 + acak() * 14 : jam;
      if (+d === +hariIni) j = Math.max(0, Math.min(j, jamSekarang - 0.2));
      const dibuat = serial(d, j);
      const baris = [idTrx(), serial(d), tipe, jumlah, kategori, dompet, tujuan || '', catatan, oleh, dibuat, dibuat, ''];
      trx.push(baris);
      return baris;
    };
    const keluar = (d, jumlah, kategori, dompet, catatan, oleh, jam) => catat(d, KELUAR, jumlah, kategori, dompet, '', catatan, oleh, jam);
    const masuk = (d, jumlah, kategori, dompet, catatan, oleh, jam) => catat(d, MASUK, jumlah, kategori, dompet, '', catatan, oleh, jam);

    // Tagihan & transaksi rutin: dicatat tiap bulan, kecuali tagihan yang jatuh tempo dalam 7 hari ke depan.
    // Catatan transaksinya = nama rutin, supaya kartu "Sepertinya rutin" tidak menyarankannya lagi (db.js → saranRutin_).
    const hariBpjs = Math.min(geser(hariIni, 3).getDate(), 28);
    const RUTIN = [
      { nama: L('Gaji bulanan', 'Monthly salary'), tipe: MASUK, jumlah: 9500000, kategori: 'Gaji', dompet: 'BCA', hari: 1, oleh: SAYA },
      { nama: L('Setor dana darurat', 'Emergency fund deposit'), tipe: TRANSFER, jumlah: 1000000, dompet: 'BCA', tujuan: DARURAT, hari: 2, oleh: SAYA },
      { nama: L('Token listrik', 'Electricity'), tipe: KELUAR, jumlah: 480000, kategori: 'Tagihan & Utilitas', dompet: 'BCA', hari: 5, oleh: SAYA, naikTurun: true },
      { nama: L('Internet rumah', 'Home internet'), tipe: KELUAR, jumlah: 385000, kategori: 'Tagihan & Utilitas', dompet: 'BCA', hari: 8, oleh: SAYA },
      { nama: L('SPP sekolah Kakak', 'School fees'), tipe: KELUAR, jumlah: 750000, kategori: 'Pendidikan', dompet: 'BCA', hari: 10, oleh: DIA },
      { nama: L('Kiriman bulanan orang tua', 'Monthly allowance for parents'), tipe: KELUAR, jumlah: 1000000, kategori: 'Nafkah & Orang Tua', dompet: 'BCA', hari: 2, oleh: SAYA },
      { nama: L('Arisan RT', 'Savings club'), tipe: KELUAR, jumlah: 200000, kategori: 'Sosial & Donasi', dompet: 'Tunai', hari: 14, oleh: DIA },
      { nama: L('Iuran BPJS', 'Health insurance'), tipe: KELUAR, jumlah: 300000, kategori: 'Kesehatan', dompet: 'BCA', hari: hariBpjs, oleh: SAYA },
    ];

    const C = {
      sayur: [L('Sayur & lauk di pasar', 'Vegetables & groceries at the market'), L('Belanja di warung', 'Corner shop groceries'), L('Beras 5 kg', 'Rice 5 kg'), L('Buah-buahan', 'Fruit')],
      makan: [
        [L('Kopi susu', 'Iced coffee'), 18, 32, 'GoPay', SAYA],
        [L('Bakso', 'Meatball soup'), 25, 40, 'Tunai', SAYA],
        [L('Makan siang kantor', 'Office lunch'), 28, 50, 'GoPay', SAYA],
        [L('Martabak manis', 'Sweet martabak'), 45, 70, 'Tunai', DIA],
        [L('GoFood ayam geprek', 'Food delivery'), 45, 80, 'GoPay', DIA],
      ],
      anak: [[L('Popok', 'Diapers'), 130, 180], [L('Susu formula', 'Formula milk'), 150, 230], [L('Vitamin anak', 'Kids vitamins'), 60, 110]],
      hiburan: [[L('Nonton bioskop', 'Cinema'), 100, 160], [L('Main ke taman bermain', 'Playground outing'), 75, 150], [L('Kolam renang', 'Swimming pool'), 60, 100]],
      rumah: [[L('Gas LPG', 'Cooking gas'), 25, 25, 'Tunai'], [L('Sabun & deterjen', 'Soap & detergent'), 40, 90, 'BCA'], [L('Galon air minum', 'Drinking water'), 20, 22, 'Tunai']],
    };

    // Label acara (#label di catatan): dua acara tiap bulan, Januari s.d. Desember.
    // [bulan (0 = Januari), label, [[tanggal, jumlah, kategori, dompet, catatan, oleh, jam]]]
    const ACARA = [
      [0, L('kumpulkeluarga', 'familybbq'), [
        [1, 185000, 'Belanja Harian', 'Tunai', L('Ayam & bumbu bakaran', 'Chicken & BBQ seasoning'), DIA, 9],
        [1, 95000, 'Makan & Minum', 'GoPay', L('Minuman & camilan', 'Drinks & snacks'), SAYA, 10]]],
      [0, L('piknik', 'picnic'), [
        [16, 110000, 'Belanja Harian', 'Tunai', L('Bekal & camilan', 'Packed lunch & snacks'), DIA, 17],
        [17, 120000, 'Hiburan', 'BCA', L('Tiket masuk kebun raya', 'Botanical garden tickets'), SAYA, 9],
        [17, 75000, 'Transportasi', 'Tunai', L('Bensin & parkir', 'Fuel & parking'), SAYA, 15]]],
      [1, L('ultahibu', 'momsbirthday'), [
        [8, 250000, 'Pakaian', 'BCA', L('Kado kerudung', 'Scarf gift'), SAYA, 13],
        [9, 320000, 'Makan & Minum', 'BCA', L('Makan malam', 'Birthday dinner'), SAYA, 19]]],
      [1, L('arisankeluarga', 'familygathering'), [
        [20, 450000, 'Makan & Minum', 'BCA', L('Nasi kotak 15 porsi', '15 meal boxes'), DIA, 10],
        [20, 130000, 'Belanja Harian', 'Tunai', L('Kue & minuman', 'Cakes & drinks'), DIA, 9]]],
      [2, L('nikahansepupu', 'cousinswedding'), [
        [12, 260000, 'Pakaian', 'BCA', L('Baju batik', 'Batik outfit'), DIA, 14],
        [14, 300000, 'Sosial & Donasi', 'Tunai', L('Amplop', 'Cash gift'), SAYA, 10],
        [14, 150000, 'Transportasi', 'BCA', L('Bensin & tol', 'Fuel & tolls'), SAYA, 8]]],
      [2, L('wisudatante', 'graduation'), [
        [20, 175000, 'Sosial & Donasi', 'BCA', L('Buket bunga & kado', 'Bouquet & gift'), DIA, 9],
        [21, 280000, 'Makan & Minum', 'BCA', L('Makan siang bersama', 'Lunch together'), SAYA, 12]]],
      [3, L('reuni', 'reunion'), [
        [10, 200000, 'Makan & Minum', 'GoPay', L('Iuran makan', 'Shared meal'), SAYA, 12],
        [10, 85000, 'Transportasi', 'Tunai', L('Bensin & parkir', 'Fuel & parking'), SAYA, 9]]],
      [3, L('pentasseni', 'artshow'), [
        [18, 175000, 'Anak', 'BCA', L('Sewa kostum Kakak', 'Costume rental'), DIA, 15],
        [20, 60000, 'Anak', 'Tunai', L('Cetak foto', 'Photo prints'), SAYA, 13],
        [20, 145000, 'Makan & Minum', 'GoPay', L('Makan siang bersama', 'Lunch together'), SAYA, 12]]],
      [4, L('ulangtahun', 'birthday'), [
        [14, 350000, 'Makan & Minum', 'BCA', L('Kue & makanan', 'Cake & food'), DIA, 10],
        [14, 400000, 'Anak', 'BCA', L('Kado Adik', 'Present for the little one'), SAYA, 13],
        [14, 150000, 'Rumah Tangga', 'Tunai', L('Balon & dekorasi', 'Balloons & decorations'), DIA, 9]]],
      [4, L('aqiqah', 'babyshower'), [
        [22, 250000, 'Sosial & Donasi', 'BCA', L('Kado bayi', 'Baby gift'), DIA, 11],
        [23, 70000, 'Transportasi', 'Tunai', L('Bensin & parkir', 'Fuel & parking'), SAYA, 9]]],
      [5, L('kebunbinatang', 'zoo'), [
        [5, 180000, 'Hiburan', 'BCA', L('Tiket masuk', 'Entrance tickets'), SAYA, 9],
        [5, 140000, 'Makan & Minum', 'Tunai', L('Makan siang', 'Lunch'), DIA, 12]]],
      [5, L('liburan', 'holiday'), [
        [22, 850000, 'Transportasi', 'BCA', L('Tiket kereta', 'Train tickets'), SAYA, 8],
        [22, 1200000, 'Hiburan', 'BCA', L('Hotel', 'Hotel'), SAYA, 14],
        [24, 300000, 'Belanja Harian', 'Tunai', L('Oleh-oleh', 'Souvenirs'), DIA, 16]]],
      [6, L('sekolah', 'school'), [
        [11, 375000, 'Pakaian', 'BCA', L('Seragam & sepatu', 'Uniform & shoes'), DIA, 10],
        [12, 225000, 'Pendidikan', 'BCA', L('Buku & alat tulis', 'Books & stationery'), SAYA, 16]]],
      [6, L('kemah', 'camping'), [
        [24, 220000, 'Hiburan', 'BCA', L('Sewa tenda', 'Tent rental'), SAYA, 9],
        [24, 160000, 'Belanja Harian', 'Tunai', L('Bekal & arang', 'Food & charcoal'), DIA, 8]]],
      [7, L('tujuhbelasan', 'independenceday'), [
        [16, 120000, 'Sosial & Donasi', 'Tunai', L('Iuran lomba RT', 'Neighborhood games fund'), SAYA, 19],
        [17, 90000, 'Belanja Harian', 'Tunai', L('Kerupuk & hadiah lomba', 'Crackers & prizes'), DIA, 7]]],
      [7, L('syukuran', 'thanksgiving'), [
        [28, 420000, 'Makan & Minum', 'BCA', L('Tumpeng', 'Tumpeng rice platter'), DIA, 10],
        [28, 110000, 'Belanja Harian', 'Tunai', L('Buah & minuman', 'Fruit & drinks'), DIA, 9]]],
      [8, L('nikahanteman', 'friendswedding'), [
        [11, 250000, 'Sosial & Donasi', 'Tunai', L('Amplop', 'Cash gift'), SAYA, 10],
        [11, 130000, 'Transportasi', 'BCA', L('Bensin & tol', 'Fuel & tolls'), SAYA, 8]]],
      [8, L('museum', 'museumtrip'), [
        [19, 80000, 'Hiburan', 'Tunai', L('Tiket masuk', 'Entrance tickets'), DIA, 10],
        [19, 165000, 'Makan & Minum', 'GoPay', L('Makan siang', 'Lunch'), SAYA, 13]]],
      [9, L('renovasi', 'renovation'), [
        [3, 480000, 'Rumah Tangga', 'BCA', L('Cat tembok & kuas', 'Wall paint & brushes'), SAYA, 10],
        [5, 350000, 'Rumah Tangga', 'BCA', L('Ongkos tukang', 'Handyman'), SAYA, 16]]],
      [9, L('lombamewarnai', 'coloringcontest'), [
        [24, 50000, 'Anak', 'Tunai', L('Pendaftaran', 'Registration'), DIA, 9],
        [24, 85000, 'Anak', 'Tunai', L('Krayon baru', 'New crayons'), DIA, 8]]],
      [10, L('pantai', 'beach'), [
        [13, 220000, 'Transportasi', 'BCA', L('Bensin & tol', 'Fuel & tolls'), SAYA, 6],
        [13, 260000, 'Makan & Minum', 'BCA', L('Ikan bakar', 'Grilled fish'), SAYA, 13],
        [14, 90000, 'Belanja Harian', 'Tunai', L('Oleh-oleh', 'Souvenirs'), DIA, 10]]],
      [10, L('hariguru', 'teachersday'), [
        [24, 150000, 'Pendidikan', 'Tunai', L('Kado wali kelas', 'Gift for the teacher'), DIA, 15],
        [25, 60000, 'Pendidikan', 'Tunai', L('Bunga', 'Flowers'), DIA, 7]]],
      [11, L('hariibu', 'mothersday'), [
        [22, 185000, 'Makan & Minum', 'BCA', L('Kue Hari Ibu', "Mother's Day cake"), SAYA, 10],
        [22, 200000, 'Pakaian', 'BCA', L('Kado Ibu', 'Present for Mom'), SAYA, 14]]],
      [11, L('akhirtahun', 'yearend'), [
        [30, 260000, 'Belanja Harian', 'BCA', L('Jagung & ayam bakar', 'Corn & grilled chicken'), DIA, 16],
        [31, 140000, 'Hiburan', 'Tunai', L('Kembang api', 'Fireworks'), SAYA, 19]]],
    ];

    for (let d = new Date(awal); d <= akhir; d = geser(d, 1)) {
      const tgl = d.getDate();
      const akhirPekan = d.getDay() === 0 || d.getDay() === 6;

      RUTIN.forEach(r => {
        if (r.hari !== tgl || (r.tipe !== MASUK && belumDibayar(d, hariIni))) return;
        const jumlah = r.naikTurun ? antara(r.jumlah - 40000, r.jumlah + 40000) : r.jumlah;
        catat(d, r.tipe, jumlah, r.kategori || '', r.dompet, r.tujuan, r.nama, r.oleh, 8 + acak() * 3);
      });
      if (tgl === 3) catat(d, TRANSFER, 400000, '', 'BCA', 'GoPay', L('Isi saldo GoPay', 'GoPay top-up'), SAYA);
      if (tgl === 2 || tgl === 16) catat(d, TRANSFER, 1500000, '', 'BCA', 'Tunai', L('Tarik tunai', 'Cash withdrawal'), DIA);
      if (tgl === 4) keluar(d, antara(550000, 750000), 'Belanja Harian', 'BCA', L('Belanja bulanan di supermarket', 'Monthly supermarket run'), SAYA);
      if (tgl === 15) masuk(d, antara(2000000, 3000000, 50000), 'Usaha', 'Mandiri', L('Hasil jualan kue', 'Cake sales'), DIA);
      if (tgl === 20) catat(d, TRANSFER, 500000, '', 'Mandiri', LIBURAN, L('Nabung liburan', 'Holiday savings'), DIA);

      ACARA.forEach(([bulan, label, isi]) => isi.forEach(([hari, jumlah, kategori, dompet, ket, oleh, jam]) => {
        if (bulan === d.getMonth() && hari === tgl) keluar(d, jumlah, kategori, dompet, ket + ' #' + label, oleh, jam);
      }));

      // Pengeluaran harian
      const sebelum = trx.length;
      if (acak() < 0.65) {
        const ket = pilih(C.sayur);
        keluar(d, ket === C.sayur[2] ? antara(65000, 80000) : antara(45000, 160000), 'Belanja Harian', acak() < 0.7 ? 'Tunai' : 'BCA', ket, DIA);
      }
      if (acak() < 0.6) {
        const [ket, a, b, dompet, oleh] = pilih(C.makan);
        keluar(d, antara(a * 1000, b * 1000, 500), 'Makan & Minum', dompet, ket, oleh);
      }
      if (akhirPekan && acak() < 0.5) keluar(d, antara(150000, 300000), 'Makan & Minum', 'BCA', L('Makan keluarga di luar', 'Family dinner out'), SAYA, 19);
      if (acak() < 0.25) keluar(d, antara(30000, 45000), 'Transportasi', 'Tunai', L('Bensin motor', 'Motorbike fuel'), SAYA);
      if (acak() < 0.12) keluar(d, antara(15000, 35000, 500), 'Transportasi', 'GoPay', L('Ojek online', 'Ride-hailing'), DIA);
      if (acak() < 0.2) keluar(d, 5000, 'Transportasi', 'Tunai', L('Parkir', 'Parking'), SAYA);
      if (acak() < 0.14) {
        const [ket, a, b] = pilih(C.anak);
        keluar(d, antara(a * 1000, b * 1000), 'Anak', 'BCA', ket, DIA);
      }
      if (!akhirPekan && acak() < 0.3) keluar(d, antara(10000, 20000), 'Anak', 'Tunai', L('Jajan Kakak', 'Pocket money'), DIA, 7);
      if (akhirPekan && acak() < 0.35) {
        const [ket, a, b] = pilih(C.hiburan);
        keluar(d, antara(a * 1000, b * 1000), 'Hiburan', 'BCA', ket, SAYA);
      }
      if (acak() < 0.12) {
        const [ket, a, b, dompet] = pilih(C.rumah);
        keluar(d, antara(a * 1000, b * 1000), 'Rumah Tangga', dompet, ket, DIA);
      }
      if (acak() < 0.03) keluar(d, antara(35000, 250000), 'Kesehatan', 'Tunai', pilih([L('Obat flu', 'Cold medicine'), L('Periksa ke dokter', 'Doctor visit')]), DIA);
      if (acak() < 0.025) keluar(d, antara(120000, 300000), 'Pakaian', 'BCA', pilih([L('Baju anak', 'Kids clothes'), L('Sepatu sekolah', 'School shoes')]), DIA);
      if (acak() < 0.05) keluar(d, antara(20000, 50000), 'Sosial & Donasi', 'Tunai', L('Sumbangan masjid', 'Mosque donation'), SAYA);
      // Tiga minggu sebelum & sesudah hari ini selalu ada catatan, supaya streak 🔥 terlihat.
      if (trx.length === sebelum && d >= geser(hariIni, -21) && d <= geser(hariIni, 21)) {
        keluar(d, antara(18000, 30000, 500), 'Makan & Minum', 'GoPay', L('Kopi susu', 'Iced coffee'), SAYA);
      }
    }

    // Emas (dalam gram): beli 1 gram 40 hari lalu, dibayar dari BCA.
    const beliEmas = catat(lalu(40), TRANSFER, 2390000, '', 'BCA', EMAS, L('Beli emas 1 gram', 'Bought 1 gram of gold'), SAYA, 10);

    // Piutang: teman meminjam, jatuh tempo 10 hari lagi.
    catat(lalu(12), TRANSFER, 500000, '', 'BCA', PEMINJAM, L('Pinjam untuk servis motor', 'Loan for motorbike repair'), SAYA);

    trx.sort((a, b) => a[9] - b[9]);

    // Saldo awal dompet dibuat cukup supaya saldo tidak pernah minus.
    const DOMPET = [
      ['Tunai', '💵', 300000, 'Dompet', '', ''],
      ['BCA', '🏦', 3000000, 'Dompet', '', ''],
      ['Mandiri', '🏦', 1000000, 'Dompet', '', ''],
      ['GoPay', '📱', 50000, 'Dompet', '', ''],
      [DARURAT, '🛟', 6000000, 'Tabungan', 20000000, ''],
      [LIBURAN, '🏝️', 1500000, 'Tabungan', 8000000, serial(new Date(hariIni.getFullYear(), hariIni.getMonth() + 7, 1))],
      [PEMINJAM, '🤝', 0, 'Utang', '', serial(geser(hariIni, 10))],
      [EMAS, '🪙', 12500000, 'Aset', '', ''],
    ];
    const jalan = {};
    const terendah = {};
    trx.forEach(r => {
      const ubah = (nama, n) => {
        jalan[nama] = (jalan[nama] || 0) + n;
        terendah[nama] = Math.min(terendah[nama] || 0, jalan[nama]);
      };
      if (r[2] === MASUK) ubah(r[5], r[3]);
      else if (r[2] === KELUAR) ubah(r[5], -r[3]);
      else { ubah(r[5], -r[3]); ubah(r[6], r[3]); }
    });
    DOMPET.forEach(w => {
      if (w[3] === 'Dompet' && terendah[w[0]] < 0) w[2] += Math.ceil(-terendah[w[0]] / 100000) * 100000;
    });

    const KATEGORI = [
      ['Makan & Minum', KELUAR, '🍜', 1200000, ''],
      ['Belanja Harian', KELUAR, '🛒', 2500000, 'Ya'],
      ['Transportasi', KELUAR, '⛽', 500000, ''],
      ['Tagihan & Utilitas', KELUAR, '💡', 1400000, ''],
      ['Rumah Tangga', KELUAR, '🏠', 400000, ''],
      ['Kesehatan', KELUAR, '💊', 500000, ''],
      ['Pendidikan', KELUAR, '📚', 800000, ''],
      ['Anak', KELUAR, '👶', 900000, ''],
      ['Hiburan', KELUAR, '🎬', 500000, ''],
      ['Pakaian', KELUAR, '👕', '', ''],
      ['Sosial & Donasi', KELUAR, '🤲', 300000, ''],
      ['Nafkah & Orang Tua', KELUAR, '👪', '', '', 'Ya'],
      ['Lainnya', KELUAR, '📦', '', ''],
      ['Gaji', MASUK, '💼', '', ''],
      ['Bonus', MASUK, '🎁', '', ''],
      ['Usaha', MASUK, '🏪', '', ''],
      ['Investasi', MASUK, '📈', '', ''],
      ['Lainnya', MASUK, '💰', '', ''],
    ];

    const rutin = RUTIN.map(r => {
      const mulai = new Date(awal.getFullYear(), awal.getMonth(), r.hari);
      const berikut = jatuhTempo(r.hari, hariIni, r.tipe !== MASUK);
      return [idTrx(), r.nama, r.tipe, r.jumlah, r.kategori || '', r.dompet, r.tujuan || '', r.nama, 'Bulanan', serial(mulai), serial(berikut)];
    });

    const kini = serial(hariIni, jamSekarang);
    const catatan = [
      [idTrx(), serial(hariIni), L('Belanja mingguan', 'Weekly shopping'),
        L('[ ] Telur 1 kg\n[ ] Minyak goreng 2 L\n[x] Beras 5 kg\n[ ] Sabun cuci piring', '[ ] Eggs 1 kg\n[ ] Cooking oil 2 L\n[x] Rice 5 kg\n[ ] Dish soap'),
        '', '', 'hijau', DIA, kini],
      [idTrx(), serial(geser(hariIni, 5)), L('Bayar pajak motor', 'Pay motorbike tax'), L('Bawa STNK & KTP', 'Bring vehicle registration & ID'), 'Ya', '', 'merah', SAYA, kini],
      [idTrx(), serial(geser(hariIni, 12)), L('Ulang tahun Kakak', "Kakak's birthday"), L('Pesan kue di toko langganan', 'Order a cake'), 'Ya', 'Tahunan', 'ungu', DIA, kini],
      [idTrx(), '', L('Ide kado & rencana belanja', 'Gift ideas & shopping plans'),
        L('[ ] Sepatu sekolah Kakak\n[ ] Rak buku\n[x] Blender', '[ ] School shoes\n[ ] Bookshelf\n[x] Blender'), '', '', 'kuning', SAYA, kini, 'Ya', '', kini],
      // Papan catatan (tanpa tanggal): disematkan, biasa, dan satu yang diarsipkan.
      [idTrx(), '', L('Password Wi-Fi rumah', 'Home Wi-Fi password'), L('Nama: RumahKita_5G\nSandi: tanya Ibu 😄', 'Name: OurHome_5G\nPassword: ask Mom 😄'),
        '', '', 'biru', DIA, kini, 'Ya', '', kini],
      [idTrx(), '', L('Resep sambal Ibu', "Mom's chili sauce"), L('Cabai rawit 15, bawang merah 5, tomat 1, terasi bakar sedikit, garam & gula secukupnya. Ulek kasar, siram minyak panas.',
        'Bird’s eye chili 15, shallots 5, tomato 1, a little toasted shrimp paste, salt & sugar to taste. Grind coarsely, pour hot oil over it.'), '', '', 'merah', DIA, kini, '', '', kini],
      [idTrx(), '', L('Rencana liburan akhir tahun', 'Year-end holiday plan'),
        L('[x] Pilih tujuan: Yogyakarta\n[ ] Pesan tiket kereta\n[ ] Cari penginapan dekat Malioboro\n[ ] Sisihkan Rp500rb/bulan', '[x] Pick a destination: Yogyakarta\n[ ] Book train tickets\n[ ] Find a stay near Malioboro\n[ ] Set aside Rp500k/month'),
        '', '', 'hijau', SAYA, kini, '', '', kini],
      [idTrx(), '', L('Ukuran baju anak', "Kids' clothing sizes"), L('Kakak: M (atasan), 30 (celana)\nAdik: S, sepatu 28', 'Kakak: M (tops), 30 (pants)\nAdik: S, shoes 28'),
        '', '', 'ungu', SAYA, kini, '', '', kini],
      [idTrx(), '', L('Nomor penting', 'Important numbers'), L('Tukang listrik Pak Joko · 0812-xxxx-1234\nBengkel langganan · 0813-xxxx-5678', 'Electrician Mr. Joko · 0812-xxxx-1234\nGarage · 0813-xxxx-5678'),
        '', '', 'polos', DIA, kini, '', '', kini],
      [idTrx(), '', L('Daftar belanja bulan lalu', "Last month's shopping list"), L('[x] Gas elpiji\n[x] Galon\n[x] Popok', '[x] LPG gas\n[x] Water gallon\n[x] Diapers'),
        '', '', 'kuning', DIA, kini, '', 'Ya', kini],
    ];

    const diubah = trx.filter(r => r[2] === KELUAR && r[4] === 'Belanja Harian' && r[1] < serial(hariIni)).pop();
    const log = diubah ? [[serial(geser(hariIni, -1), 20.2), DIA, 'ubah',
      'Belanja Harian Rp' + new Intl.NumberFormat('id-ID').format(diubah[3]) + ': ' + L('catatan diubah', 'note changed'), diubah[0]]] : [];

    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const pengaturan = [
      ['EMAS', JSON.stringify({ [EMAS]: {
        gram: 6, platform: 'antam', modal: 13390000, hargaBeli: 2470000, hargaJual: 2430000,
        riwayat: [{ id: beliEmas[0], tgl: iso(lalu(40)), gram: 1, rp: 2390000, dompet: 'BCA' }],
      } })],
      ['TANTANGAN', JSON.stringify({
        aktif: [
          { id: 'coba-t1', jenis: '52', mulai: iso(lalu(20)), oleh: SAYA, unit: 50000, pola: 'tetap', tabungan: LIBURAN, sumber: 'BCA' },
          { id: 'coba-t2', jenis: 'batas', mulai: iso(lalu(9)), oleh: DIA, kategori: 'Makan & Minum', batas: 800000, minggu: 4 },
          { id: 'coba-t3', jenis: 'bebas', mulai: iso(lalu(10)), oleh: SAYA, nama: L('Olahraga', 'Exercise'), ikon: '🏃', per: 3, hari: 30,
            cek: [-10, -8, -5, -3].map(n => geser(hariIni, n)).filter(d => d >= awal).map(iso) },
        ],
        selesai: [
          { id: 'coba-t0', jenis: 'hemat', judul: L('5 hari tanpa belanja', '5 no-spend days'), mulai: iso(geser(hariIni, -75)), selesai: iso(geser(hariIni, -46)), hasil: 'berhasil', cfg: { target: 5, hari: 30 } },
        ],
        hariKosong: [],
      })],
      ['AVATAR:' + DIA, JSON.stringify({ p: 'pria' })],
    ];

    const hasilKue = trx.filter(r => r[2] === MASUK && r[4] === 'Usaha').map(r => [geser(new Date(1899, 11, 30), r[1]), r[3], (r[9] - r[1]) * 24]);
    const usaha = contohUsaha(L, awal, akhir, hariIni, jamSekarang, hasilKue);
    const idDb = 'coba-' + acakId(28);
    const idUsaha = 'coba-' + acakId(28);
    const lembar = (title, sheetId, rows) => ({ sheetId, title, rows: [KOLOM[title]].concat(rows), lindung: 'Dompet Keluarga: dikelola aplikasi' });
    const s = {
      versi: VERSI_CONTOH,
      tahun: hariIni.getFullYear(),
      email: SAYA,
      ss: {
        [idDb]: {
          sheets: [
            lembar('Transaksi', 0, trx),
            lembar('Kategori', 1, KATEGORI),
            lembar('Dompet', 2, DOMPET),
            lembar('Pengaturan', 3, pengaturan),
            lembar('Rutin', 4, rutin),
            lembar('Catatan', 5, catatan),
            lembar('Log', 6, log),
          ],
        },
        [idUsaha]: { sheets: Object.keys(usaha.isi).map((k, i) => lembar(k, i, usaha.isi[k])) },
      },
      files: {
        [idDb]: { name: 'Dompet Keluarga', mimeType: MIME_SHEET, parents: [] },
        [idUsaha]: { name: 'Dompet Keluarga - ' + usaha.nama, mimeType: MIME_SHEET, parents: [] },
        'coba-config': { name: 'config.json', appData: true, isi: JSON.stringify({ spreadsheetId: idDb, buku: [{ id: idDb, nama: 'Keluarga', jenis: 'Keluarga' }, { id: idUsaha, nama: usaha.nama, jenis: 'Usaha' }] }) },
      },
      izin: Object.fromEntries([idDb, idUsaha].map(id => [id, [
        { id: 'izin-saya', type: 'user', role: 'owner', emailAddress: SAYA, displayName: namaDari(SAYA) },
        { id: 'izin-pasangan', type: 'user', role: 'writer', emailAddress: DIA, displayName: namaDari(DIA) },
      ]])),
    };
    return s;
  }

  // ---------- Pasang / lepas ----------

  function pasang() {
    if (!asli) {
      asli = {};
      ['masuk', 'keluar', 'sudahMasuk', 'segarkanKalauPerlu', 'email', 'api', 'multipart', 'pilihSpreadsheet'].forEach(k => { asli[k] = GOOGLE[k]; });
    }
    Object.assign(GOOGLE, {
      sudahMasuk: () => true,
      email: () => st.email,
      api,
      multipart,
      segarkanKalauPerlu: () => undefined,
      masuk: async () => st.email,
      keluar: () => selesai(),
      pilihSpreadsheet: async () => { throw new Error(T('Fitur ini memakai akun Google Anda, jadi baru bisa dipakai setelah masuk. Data contoh di mode coba tidak ikut dipindahkan.')); },
    });
  }

  /** Mulai mode coba dengan data contoh yang baru. */
  function mulai() {
    try { hapusLokal(EMAIL); } catch (e) { /* mode privat */ } // sisa mode coba sebelumnya menunjuk ke buku yang sudah tidak ada
    st = buatContoh();
    nyala = true;
    try { localStorage.setItem(KUNCI, '1'); } catch (e) { /* mode privat: hanya selama halaman terbuka */ }
    simpan();
    pasang();
  }

  /** Buku contoh yang dibuka saat data dimuat berikutnya: 'Keluarga' | 'Usaha' (untuk ?coba=usaha). */
  function buka(jenis) {
    const f = st.files['coba-config'], c = JSON.parse(f.isi), b = c.buku.find(x => x.jenis === jenis);
    if (!b) return;
    f.isi = JSON.stringify(Object.assign(c, { spreadsheetId: b.id }));
    simpan();
    try { localStorage.removeItem('dk_db_' + st.email); } catch (e) { /* mode privat */ }
  }

  /** Yang disimpan aplikasi di HP untuk akun contoh (buku aktif, data terakhir, ...). */
  function hapusLokal(email) {
    Object.keys(localStorage).filter(k => k.includes(email)).forEach(k => localStorage.removeItem(k));
  }

  /** Akhiri mode coba: data contoh & salinannya di HP dihapus, login Google yang asli dipasang lagi. */
  function selesai() {
    const email = st && st.email;
    nyala = false;
    st = null;
    isiFoto.clear();
    try {
      localStorage.removeItem(KUNCI);
      localStorage.removeItem(KUNCI_DB);
      if (email) hapusLokal(email);
    } catch (e) { /* abaikan */ }
    if (asli) Object.assign(GOOGLE, asli);
  }

  if (nyala) {
    const lama = bacaSimpanan();
    // Ganti tahun = data contoh dibuat ulang di tahun yang baru.
    st = lama && lama.versi === VERSI_CONTOH && lama.tahun === new Date().getFullYear() ? lama : buatContoh();
    if (st !== lama) {
      try { hapusLokal(EMAIL); } catch (e) { /* mode privat */ } // buku aktif yang tercatat di HP menunjuk ke data contoh lama
      simpan();
    }
    pasang();
  }

  /**
   * Data contoh mode coba (buku Keluarga) sebagai baris per sheet ({ Transaksi: [[…], …], Kategori, Dompet, Pengaturan, Rutin, Catatan, Log },
   * tanpa baris judul). Dipakai untuk mengisi buku sungguhan dengan data demo (lihat docs/PEMILIK.md → Mengisi buku dengan data demo).
   */
  function contoh() {
    const ss = Object.values(buatContoh().ss)[0];
    return Object.fromEntries(ss.sheets.map(s => [s.title, s.rows.slice(1)]));
  }

  return { aktif: () => nyala, mulai, buka, selesai, contoh, EMAIL, EMAIL_PASANGAN };
})();
