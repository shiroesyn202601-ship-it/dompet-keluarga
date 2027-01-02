// Uji asap (smoke test) sebelum deploy: aplikasi dibuka di mode coba lewat browser tanpa layar, lalu semua tab
// dan dialog utama dibuka satu per satu, dalam bahasa Indonesia dan Inggris. Gagal (kode keluar 1) kalau ada
// error JavaScript di halaman, halaman kosong, atau dialog tidak terbuka.
//
// Jalankan: npm i --no-save playwright@1.47.2 && npx playwright install chromium && node .github/uji-asap.js
// Di komputer yang sudah punya Edge/Chrome cukup playwright-core: UJI_CHANNEL=msedge node .github/uji-asap.js
const http = require('http');
const fs = require('fs');
const path = require('path');

let pw;
try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }

const AKAR = path.join(__dirname, '..', 'web');
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.ico': 'image/x-icon' };

function server() {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(AKAR, path.normalize(p));
    if (!f.startsWith(AKAR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

// Dialog yang dibuka langsung (tanpa argumen). Yang butuh izin perangkat (PIN, lokasi) tidak ikut.
const DIALOG = ['bukaFormTrx', 'bukaRincianAnggaran', 'bukaRingkasPeriode', 'bukaAturPintasan', 'bukaFilter', 'bukaZakat', 'bukaDaftarBuku',
  'bukaCadangan', 'bukaRincianAman', 'bukaFormPeriode', 'bukaAktivitas', 'bukaTips', 'bukaCariGlobal', 'bukaDaftarRutin', 'bukaFormGemini',
  'bukaFormAnggaran', 'bukaGantiAvatar', 'bukaKebiasaan', 'bukaKalender'];
const TAB = ['beranda', 'riwayat', 'dompet', 'laporan', 'catatan', 'kebiasaan', 'bandingkan', 'lainnya', 'beranda'];

async function uji(browser, alamat, bahasa) {
  const p = await browser.newPage({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  const galat = [];
  p.on('pageerror', e => galat.push(e.message.split('\n')[0]));
  const tunggu = async (fn, arg, ms = 20000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(200); }
    return false;
  };
  const gagal = [];
  await p.goto(alamat, { waitUntil: 'load' });
  await p.evaluate(b => { localStorage.clear(); localStorage.setItem('dk_bahasa', b); }, bahasa);
  await p.goto(alamat + '?coba', { waitUntil: 'load' });
  if (!(await tunggu(() => !!document.querySelector('.avatar-tombol')))) gagal.push('mode coba tidak terbuka');
  await p.waitForTimeout(800);
  await p.evaluate(() => ['tur', 'kilas', 'pengingat'].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; }));

  for (const tab of TAB) {
    await p.evaluate(t => { S.tab = t; tutupSheet(); render(); }, tab);
    await p.waitForTimeout(250);
    const isi = await p.evaluate(() => document.getElementById('view').innerText.trim().length);
    if (isi < 20) gagal.push('tab ' + tab + ' kosong');
  }
  for (const fn of DIALOG) {
    const ada = await p.evaluate(f => typeof window[f] === 'function', fn);
    if (!ada) { gagal.push('fungsi ' + fn + ' tidak ada'); continue; }
    await p.evaluate(f => { tutupSheet(); try { window[f](); } catch (e) { setTimeout(() => { throw e; }); } }, fn);
    await p.waitForTimeout(300);
    const terbuka = await p.evaluate(() => !document.getElementById('sheet').hidden || ['catatan', 'kebiasaan'].includes(document.body.dataset.tab));
    if (!terbuka) gagal.push('dialog ' + fn + ' tidak terbuka');
  }
  // Ketik cepat: tab Pemasukan yang dipilih sendiri tidak balik ke Pengeluaran; tab yang pindah otomatis tidak mengunci.
  const salahKetik = await p.evaluate(() => {
    const ket = [];
    const ketik = (teks, harap) => {
      const i = document.querySelector('#f-cepat');
      i.value = teks;
      i.dispatchEvent(new Event('change', { bubbles: true }));
      const tab = document.querySelector('#form-trx [data-aksi="f-tipe"].aktif');
      if (F.tipe !== harap || !tab || tab.dataset.tipe !== harap) ket.push('"' + teks + '" → ' + F.tipe);
    };
    const pilih = t => document.querySelector('#form-trx [data-aksi="f-tipe"][data-tipe="' + t + '"]').click();
    tutupSheet(); F = null; bukaFormTrx();
    ketik('bakso 25rb', TIPE.KELUAR); ketik('bonus 5jt', TIPE.MASUK); ketik('bakso 25rb', TIPE.KELUAR);
    pilih(TIPE.MASUK);
    ketik('uang kontrakan 2jt', TIPE.MASUK); ketik('pelanggan bayar 50rb', TIPE.MASUK);
    if (F.jumlah !== 50000) ket.push('jumlah ' + F.jumlah);
    ketik('pengeluaran parkir 5rb', TIPE.KELUAR);
    pilih(TIPE.KELUAR);
    ketik('bonus 5jt', TIPE.MASUK);
    const tipe = (teks, t) => pecahKalimat(teks, t).map(x => x.tipe).join();
    if (tipe('uang kontrakan 2jt, titipan 50rb', TIPE.MASUK) !== [TIPE.MASUK, TIPE.MASUK].join()) ket.push('suara beberapa pemasukan');
    if (tipe('bonus 5jt, bensin 30rb', TIPE.MASUK) !== [TIPE.MASUK, TIPE.KELUAR].join()) ket.push('suara campuran');
    F = null; tutupSheet();
    return ket.join('; ');
  });
  if (salahKetik) gagal.push('ketik cepat: ' + salahKetik);

  // Detail emas & form tambah gram.
  await p.evaluate(() => { tutupSheet(); S.tab = 'dompet'; render(); });
  if (await tunggu(() => !!document.querySelector('[data-aksi="lihat-emas"]'), null, 5000)) {
    await p.evaluate(() => document.querySelector('[data-aksi="lihat-emas"]').click());
    await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-aksi="mutasi-emas"]'); if (b) b.click(); });
    await p.waitForTimeout(300);
    if (!(await p.evaluate(() => !!document.querySelector('#me-gram')))) gagal.push('form tambah gram tidak terbuka');
  } else gagal.push('emas contoh tidak tampil');

  // Buku usaha contoh: pindah lewat tombol di atas halaman, semua halamannya terisi & angkanya wajar, lalu kembali lagi.
  const pindah = async (jenis) => {
    await p.evaluate(() => { tutupSheet(); const b = document.querySelector('[data-aksi="demo-pindah"]'); if (b) b.click(); });
    return tunggu(j => !!S.data && S.data.jenisBuku === j && document.getElementById('loading').hidden && !!document.querySelector('.pindah-demo'), jenis);
  };
  if (await pindah('Usaha')) {
    const salah = await p.evaluate(() => {
      const d = S.data, laci = laciKas(), kas = U().tutupKas[0], ket = [];  // kas kosong pada 1 Januari: data contoh mulai awal tahun
      if (dompetBiasa().some(w => w.saldo < 0)) ket.push('saldo minus');
      if (pesananTerbuka().length !== 4) ket.push('pesanan terbuka ' + pesananTerbuka().length);
      if (U().pesananDaftar.some(x => x.tahap === TAHAP_AKHIR && sisaPesanan(x) !== 0)) ket.push('pesanan selesai belum lunas');
      const buka = pesananTerbuka().reduce((a, x) => a + x.masuk, 0), dp = -d.dompet.find(w => w.nama === DOMPET_USAHA.DP).saldo;
      if (buka !== dp) ket.push('DP ' + dp + ' ≠ ' + buka);
      const sejak = d.transaksi.filter(t => t.tanggal === hariIni()).reduce((a, t) => a + (t.dompet === laci.nama ? (t.tipe === TIPE.MASUK ? t.jumlah : -t.jumlah) : 0) + (t.dompetTujuan === laci.nama ? t.jumlah : 0), 0);
      if (kas && kas.hitung + sejak !== laci.saldo) ket.push('laci ' + laci.saldo + ' ≠ tutup kas ' + kas.hitung + ' + ' + sejak);
      if (daftarUtang().filter(w => w.saldo && w.tenggat).length !== 3) ket.push('kasbon contoh');
      if (!Object.keys(d.bulanan).every(b => b === d.bulan || d.bulanan[b].masuk > d.bulanan[b].keluar)) ket.push('ada bulan rugi');
      return ket.join(', ');
    });
    if (salah) gagal.push('usaha contoh: ' + salah);
    if (!(await p.evaluate(() => muatGambar(U().qris).then(g => g.naturalWidth > 0, () => false)))) gagal.push('usaha contoh: gambar QRIS tidak terbaca');
    for (const tab of await p.evaluate(() => Object.keys(VIEW_USAHA))) {
      const isi = await p.evaluate(t => { S.pelangganNama = 'Rina'; S.pesananId = pesananTerbuka()[0].id; S.jenisId = daftarJenis()[1].id; bukaHalaman(t); return S.tab === t ? document.getElementById('view').innerText.trim().length : 0; }, tab);
      if (isi < 20) gagal.push('usaha contoh: halaman ' + tab + ' kosong');
    }
    if (!(await pindah('Keluarga'))) gagal.push('tidak bisa kembali ke buku keluarga contoh');
  } else gagal.push('buku usaha contoh tidak terbuka');

  // Buku Usaha: dibuat untuk tiap jenis usaha (bahasa kedua cukup satu), lalu semua halaman & formnya dibuka.
  for (const jenis of bahasa === 'id' ? ['kue', 'bengkel', 'warung', 'pulsa', 'online', 'jasa', 'lain'] : ['bengkel']) {
    await p.evaluate(j => { tutupSheet(); BB = Object.assign(bbAwal(false), { jenis: 'Usaha', usaha: j, nama: 'Uji ' + j }); buatUsahaBaru(); }, jenis);
    if (!(await tunggu(j => bukuUsaha() && U().jenis === j && document.getElementById('loading').hidden, jenis))) { gagal.push('buku usaha ' + jenis + ' tidak terbuat'); continue; }
    const hitung = await p.evaluate(async () => {
      const id = await SERVER.simpanPesanan({ idBaru: 'po-' + crypto.randomUUID(), pelanggan: 'Budi', wa: '', tanggal: hariIni(), jam: '', isian: {}, rincian: [{ n: 'Uji', h: 50000, j: 0 }], dp: 20000, dompet: U().cara.tunai });
      await muat();
      const dp = [uangUsaha(), total(S.data.transaksi, TIPE.MASUK)];
      await SERVER.tahapPesanan(id, TAHAP_AKHIR, { dompet: U().cara.tunai });
      await muat();
      S.pesananId = id;
      return dp.concat(uangUsaha(), total(S.data.transaksi, TIPE.MASUK)).join();
    });
    if (hitung !== '20000,0,50000,50000') gagal.push('usaha ' + jenis + ': hitungan DP & pelunasan salah (' + hitung + ')');
    for (const tab of await p.evaluate(() => Object.keys(VIEW_USAHA))) {
      const isi = await p.evaluate(t => { S.pelangganNama = 'Budi'; S.jenisId = daftarJenis()[0].id; bukaHalaman(t); return S.tab === t ? document.getElementById('view').innerText.trim().length : 0; }, tab);
      if (isi < 20) gagal.push('usaha ' + jenis + ': halaman ' + tab + ' kosong');
    }
    // Tiap jenis pesanan: isian wajib ditolak kalau kosong, lalu tersimpan & terbaca lagi sesuai jenisnya.
    const salahJenis = await p.evaluate(async () => {
      const ket = [], ada = daftarJenis().concat((JENIS_USAHA[U().jenis].siap || []).map((x, i) => jenisDariContoh(x, 'uji' + i)));
      for (const j of ada) {
        F = { jenis: j, isian: {} };
        if (isianLengkap() !== !j.isian.some(x => x.wajib)) ket.push(j.nama + ': isian wajib');
        j.isian.forEach(x => { F.isian[x.id] = x.bentuk === 'tanggal' ? hariIni() : x.pil[0] || 'Uji ' + x.id; });
        const p = { catat: catatJenis(j), jenis: j.langsung ? 'Nota' : '', isian: isianDari(j) };
        if (isianPesanan(p).length !== j.isian.length) ket.push(j.nama + ': isian hilang');
      }
      const j = daftarJenis()[0];
      if (j.isian.length) {
        F = { jenis: j, isian: { [j.isian[0].id]: 'Uji satu\nbaris dua' } };
        const id = await SERVER.simpanPesanan({ jenis: 'Nota', idBaru: 'po-' + crypto.randomUUID(), pelanggan: '', tanggal: hariIni(), isian: isianDari(j), catat: catatJenis(j), rincian: [{ n: 'Uji', h: 5000, j: 0 }], dompet: U().cara.tunai });
        await muat();
        const p = cariPesanan(id);
        if (!p || jenisPesanan(p).id !== j.id || p.isian[j.isian[0].id] !== 'Uji satu\nbaris dua') ket.push(j.nama + ': tidak terbaca lagi');
      }
      return ket.join(', ');
    });
    if (salahJenis) gagal.push('usaha ' + jenis + ': ' + salahJenis);
    for (const fn of ['bukaCatatUsaha', 'bukaJual', 'bukaBelanja', 'bukaBiaya', 'bukaAmbil', 'bukaFormPesanan', 'bukaTutupKas', 'bukaDaftarBuku', 'bukaBukuBaru']) {
      const buka = await p.evaluate(f => { tutupSheet(); window[f](); return !document.getElementById('sheet').hidden; }, fn);
      if (!buka) gagal.push('usaha ' + jenis + ': ' + fn + ' tidak terbuka');
    }
  }

  await p.close();
  return gagal.concat(galat.map(g => 'error JS: ' + g));
}

/**
 * Dua akun di satu HP (aplikasi dikloning): semua jendela berbagi localStorage, tapi masing-masing harus tetap di akunnya.
 * Login Google diganti tiruan dan API-nya diputus, jadi yang tampil adalah data terakhir tiap akun di HP.
 */
async function ujiDuaAkun(browser, alamat) {
  const gagal = [], ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  const A = 'ani@uji.com', B = 'budi@uji.com';
  await ctx.route(u => !u.href.startsWith(alamat), r => r.abort());
  const cek = (ya, ket) => { if (!ya) gagal.push('dua akun: ' + ket); };
  // Menunggu sampai isinya sesuai (maks 10 detik), bukan jeda tetap, supaya tidak gagal hanya karena komputer sedang sibuk.
  const sampai = async (fn, p, harap) => { let v; for (let i = 0; i < 66; i++) { v = await fn(p).catch(() => null); if (v === harap) return true; await p.waitForTimeout(150); } return false; };
  const buka = async () => {
    const p = await ctx.newPage();
    p.on('pageerror', e => gagal.push('dua akun, error JS: ' + e.message.split('\n')[0]));
    await p.goto(alamat, { waitUntil: 'load' });
    await p.waitForTimeout(400);
    return p;
  };
  const pilihan = p => p.evaluate(() => [...document.querySelectorAll('[data-aksi="pilih-akun"]')].map(b => b.dataset.email).join());
  const akun = p => p.evaluate(() => [GOOGLE.email(), S.data && S.data.user].join());
  const pilih = async (p, email) => { await sampai(() => p.evaluate(e => !!document.querySelector('[data-aksi="pilih-akun"][data-email="' + e + '"]'), email), p, true); await p.evaluate(e => document.querySelector('[data-aksi="pilih-akun"][data-email="' + e + '"]').click(), email); await p.waitForTimeout(400); };

  let p = await ctx.newPage();
  await p.goto(alamat + '?coba', { waitUntil: 'load' });
  // Bukan waitForFunction: CSP aplikasi melarang eval yang dipakainya.
  for (let i = 0; i < 50 && !(await p.evaluate(() => !!S.data && !S.menyegarkan)); i++) await p.waitForTimeout(200);
  await p.evaluate(([a, b]) => {
    const d = S.data;
    DEMO.selesai();
    localStorage.clear();
    [a, b].forEach(e => localStorage.setItem('dk_data_' + e, JSON.stringify(Object.assign({}, d, { user: e }))));
    // Sesi dari versi lama: hanya satu akun yang dikenal.
    localStorage.setItem('dk_sesi', JSON.stringify({ token: 'a', kadaluarsa: Date.now() + 36e5, email: a }));
  }, [A, B]);
  await p.close();

  const p1 = await buka();
  cek(await sampai(akun, p1, A + ',' + A), 'sesi versi lama tidak terbuka langsung');
  const p2 = await buka();
  // Login akun kedua di jendela kedua, lewat login Google tiruan.
  await p2.evaluate(async b => {
    window.google = { accounts: { oauth2: { hasGrantedAllScopes: () => true,
      initTokenClient: o => ({ requestAccessToken: () => o.callback({ access_token: 'b', expires_in: 3600 }) }) } } };
    const asli = window.fetch;
    window.fetch = (u, o) => (/userinfo/.test(u) ? Promise.resolve(new Response(JSON.stringify({ email: b }))) : asli(u, o));
    await GOOGLE.masuk(true);
    await muatDariAwal();
  }, B);
  cek(await sampai(akun, p2, B + ',' + B), 'login akun kedua gagal');
  await p1.reload(); await p1.waitForTimeout(400);
  cek(await sampai(akun, p1, A + ',' + A), 'jendela pertama ikut berpindah akun saat dimuat ulang');
  await p1.close(); await p2.close();

  // Semua ditutup, lalu dibuka lagi.
  const q1 = await buka(), q2 = await buka();
  cek(await sampai(pilihan, q1, A + ',' + B), 'pilihan akun tidak muncul');
  if (process.env.UJI_FOTO) await q1.screenshot({ path: process.env.UJI_FOTO });
  await pilih(q1, A); await pilih(q2, B);
  cek(await sampai(akun, q1, A + ',' + A) && await sampai(akun, q2, B + ',' + B), 'akun yang dipilih tidak terbuka');

  // Ganti akun tidak mengeluarkan siapa pun; keluar hanya mengeluarkan akun jendela itu.
  await q1.evaluate(() => AKSI['ganti-akun']()); await q1.waitForTimeout(1000);
  cek(await sampai(pilihan, q1, A + ',' + B), 'ganti akun tidak menampilkan pilihan');
  await pilih(q1, A);
  await q1.evaluate(() => { AKSI.keluar(); document.querySelector('#tanya [data-jawab="1"]').click(); }); await q1.waitForTimeout(400);
  cek(await sampai(pilihan, q1, B), 'keluar tidak menyisakan akun lain');
  cek(await q1.evaluate(([a, b]) => !localStorage.getItem('dk_data_' + a) && !!localStorage.getItem('dk_data_' + b), [A, B]), 'keluar menghapus data yang salah');
  await q2.reload(); await q2.waitForTimeout(400);
  cek(await sampai(akun, q2, B + ',' + B), 'akun lain ikut keluar');
  // Lupa PIN: semua akun harus masuk ulang.
  await q2.evaluate(() => resetKunci());
  cek(await q2.evaluate(() => !GOOGLE.daftarAkun().length && !localStorage.getItem('dk_sesi') && !Object.keys(localStorage).some(k => /^dk_data_/.test(k))), 'lupa PIN menyisakan akun');
  await ctx.close();
  return gagal;
}

// Halaman yang beku (mis. loop tak berujung) membuat page.evaluate menunggu selamanya: hentikan setelah 5 menit.
setTimeout(() => { console.error('❌ Uji asap macet lebih dari 5 menit (kemungkinan ada loop tak berujung di halaman).'); process.exit(1); }, 5 * 60000).unref();

(async () => {
  const s = await server();
  const alamat = 'http://127.0.0.1:' + s.address().port + '/';
  const browser = await pw.chromium.launch(process.env.UJI_CHANNEL ? { channel: process.env.UJI_CHANNEL } : {});
  let semua = [];
  try {
    // Tiap bahasa punya konteks browser sendiri (localStorage terpisah), jadi aman dijalankan bersamaan.
    // UJI_HANYA=id | en | akun: jalankan satu bagian saja (saat mengembangkan).
    const hanya = process.env.UJI_HANYA;
    const bagian = ['id', 'en'].map(b => [b, async () => (await uji(browser, alamat, b)).map(x => '[' + b + '] ' + x)])
      .concat([['akun', () => ujiDuaAkun(browser, alamat)]]);
    semua = (await Promise.all(bagian.filter(([n]) => !hanya || n === hanya).map(([, jalan]) => jalan()))).flat();
  } finally {
    await browser.close();
    s.close();
  }
  if (semua.length) {
    console.log('❌ Uji asap gagal:\n' + Array.from(new Set(semua)).map(x => '  - ' + x).join('\n'));
    process.exit(1);
  }
  console.log('✅ Uji asap lolos (' + TAB.length + ' tab, ' + (DIALOG.length + 1) + ' dialog, buku usaha 7 jenis, 2 bahasa, dua akun)');
})().catch(e => { console.error('❌ Uji asap tidak bisa dijalankan:', e.message); process.exit(1); });
