// Tangkapan layar aplikasi untuk Pustaka studio: aplikasi dibuka di mode coba (data contoh), tiap layar difoto, lalu disimpan ke
// web/studio/layar/<kode>.webp dan layar.json. Dijalankan setiap deploy, jadi gambarnya selalu mengikuti tampilan terbaru.
// Layar yang gagal difoto (mis. fiturnya diganti) memakai foto terakhir dan ditandai `lama`, tanpa menggagalkan deploy.
//
// Jalankan sendiri: UJI_CHANNEL=chrome node .github/tangkap-layar.js [kode ...]
// Menambah layar: satu baris di LAYAR. Isinya dijalankan di dalam halaman aplikasi.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }

const AKAR = path.join(__dirname, '..', 'web'), KE = path.join(AKAR, 'studio', 'layar'), INDEKS = path.join(KE, 'layar.json');
const tab = t => `bukaHalaman('${t}')`, K = 'Keluarga', U = 'Usaha';
// kode: [nama, buku, yang dijalankan, gelap]
const LAYAR = {
  beranda: ['Beranda', K, tab('beranda')], 'beranda-gelap': ['Beranda mode gelap', K, tab('beranda'), true], riwayat: ['Riwayat', K, tab('riwayat')], dompet: ['Dompet', K, tab('dompet')],
  laporan: ['Laporan', K, tab('laporan')], 'laporan-gelap': ['Laporan mode gelap', K, tab('laporan'), true], bandingkan: ['Bandingkan bulan', K, tab('bandingkan')], catatan: ['Kalender catatan', K, 'bukaKalender(hariIni())'], kebiasaan: ['Kebiasaan', K, tab('kebiasaan')], lainnya: ['Menu lainnya', K, tab('lainnya')],
  'catat-transaksi': ['Catat transaksi', K, 'bukaFormTrx()'], anggaran: ['Rincian anggaran', K, 'bukaRincianAnggaran()'], 'atur-anggaran': ['Atur anggaran', K, 'bukaFormAnggaran()'], papan: ['Papan catatan', K, `bukaKalender('')`], ringkasan: ['Ringkasan periode', K, 'bukaRingkasPeriode()'], 'aman-belanja': ['Aman dibelanjakan', K, 'bukaRincianAman()'],
  rutin: ['Transaksi rutin', K, 'bukaDaftarRutin()'], zakat: ['Zakat', K, 'bukaZakat()'], emas: ['Tabungan emas', K, `bukaDetailEmas(S.data.dompet.find(w => infoEmas(w)))`], patungan: ['Patungan', K, 'bukaFormPatungan()'], cari: ['Pencarian', K, 'bukaCariGlobal()'], buku: ['Daftar buku', K, 'bukaDaftarBuku()'], aktivitas: ['Aktivitas keluarga', K, 'bukaAktivitas()'],
  'usaha-beranda': ['Beranda usaha', U, tab('beranda')], 'usaha-gelap': ['Beranda usaha mode gelap', U, tab('beranda'), true], 'usaha-riwayat': ['Riwayat usaha', U, tab('riwayat')], 'usaha-laporan': ['Laporan usaha', U, tab('laporan')], 'usaha-uang': ['Tempat uang usaha', U, tab('dompet')], 'usaha-pesanan': ['Pesanan', U, tab('pesanan')],
  'usaha-pesanan-rinci': ['Rincian pesanan', U, `S.pesananId = pesananTerbuka()[0].id; ${tab('pesanan-rinci')}`], 'usaha-pelanggan': ['Pelanggan', U, tab('pelanggan')], 'usaha-kasbon': ['Kasbon', U, tab('kasbon')], 'usaha-kas': ['Kas laci', U, tab('kas')],
  'usaha-jual': ['Catat penjualan', U, 'bukaJual()'], 'usaha-belanja': ['Catat belanja usaha', U, 'bukaBelanja()'], 'usaha-tutup-kas': ['Tutup kas', U, 'bukaTutupKas()'],
};
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = () => new Promise(ok => { const s = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(AKAR, path.normalize(p)); if (!f.startsWith(AKAR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });

/** Membuka satu buku contoh dengan satu tema, lalu memfoto semua layarnya berurutan. */
async function foto(browser, alamat, buku, gelap, daftar, simpan, gagal) {
  const k = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block', locale: 'id-ID', timezoneId: 'Asia/Jakarta', reducedMotion: 'reduce' }), p = await k.newPage();
  const tunggu = async (f, a, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await p.evaluate(f, a)) return; await p.waitForTimeout(150); } throw Error('aplikasi tidak siap'); };
  try {
    await p.addInitScript(t => { localStorage.setItem('dk_bahasa', 'id'); localStorage.setItem('dk_tema', t); }, gelap ? 'dark' : 'light');
    await p.goto(alamat + '?coba', { waitUntil: 'load' }); await tunggu(() => !!document.querySelector('.avatar-tombol')); await p.waitForTimeout(800);
    if (buku === U) { await p.evaluate(() => document.querySelector('[data-aksi="demo-pindah"]').click()); await tunggu(() => !!S.data && S.data.jenisBuku === 'Usaha' && document.getElementById('loading').hidden); }
    await p.addStyleTag({ content: '.pindah-demo, .status-bar, .petunjuk, #tur, #kilas, #pengingat, #toast { display: none !important } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important }' }); await p.evaluate(() => document.fonts.ready);
    for (const [kode, [, , isi]] of daftar) try {
      await p.evaluate(() => { tutupSheet(); bukaHalaman('beranda'); }); await p.evaluate(`(async () => { ${isi}; })()`); await p.waitForTimeout(500);
      if (/^buka(?!Halaman|Kalender)/.test(isi) && !(await p.evaluate(() => !document.getElementById('sheet').hidden))) throw Error('lembarnya tidak terbuka'); if (await p.evaluate(() => (document.getElementById('sheet').hidden ? document.getElementById('view') : document.getElementById('sheet')).innerText.trim().length) < 20) throw Error('layarnya kosong');
      await p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); if (document.getElementById('sheet').hidden) scrollTo(0, 0); }); simpan(kode, await p.screenshot());
    } catch (e) { gagal.push([kode, e.message.split('\n')[0]]); }
  } catch (e) { daftar.forEach(([kode]) => gagal.push([kode, e.message.split('\n')[0]])); } finally { await k.close(); }
}

setTimeout(() => { console.error('::warning::Tangkapan layar macet lebih dari 4 menit.'); process.exit(1); }, 4 * 60000).unref();
(async () => {
  const pilih = process.argv.slice(2), dulu = fs.existsSync(INDEKS) ? JSON.parse(fs.readFileSync(INDEKS, 'utf8')).layar : {}, s = await server(), browser = await pw.chromium.launch(process.env.UJI_CHANNEL ? { channel: process.env.UJI_CHANNEL } : {}), jadi = {}, gagal = [];
  fs.mkdirSync(KE, { recursive: true }); const alamat = `http://127.0.0.1:${s.address().port}/`, semua = Object.entries(LAYAR).filter(([k]) => !pilih.length || pilih.includes(k));
  await Promise.all([[K, false], [K, true], [U, false], [U, true]].map(([b, gl]) => { const d = semua.filter(([, x]) => x[1] === b && !!x[3] === gl); return d.length && foto(browser, alamat, b, gl, d, (k, png) => { jadi[k] = png; }, gagal); }));
  const q = await browser.newPage(), layar = {};
  for (const [kode, [nama, grup]] of Object.entries(LAYAR)) {
    const f = path.join(KE, kode + '.webp');
    if (jadi[kode]) { const w = Buffer.from(await q.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .84).split(',')[1]; }, jadi[kode].toString('base64')), 'base64'); fs.writeFileSync(f, w); layar[kode] = { nama, grup, v: crypto.createHash('sha1').update(w).digest('hex').slice(0, 8) }; }
    else if (dulu[kode] && fs.existsSync(f)) layar[kode] = { ...dulu[kode], nama, grup, ...(gagal.some(([k]) => k === kode) && { lama: true }) };
  }
  fs.readdirSync(KE).filter(f => f.endsWith('.webp') && !layar[f.slice(0, -5)]).forEach(f => fs.unlinkSync(path.join(KE, f))); // layar yang sudah tidak ada di daftar
  fs.writeFileSync(INDEKS, JSON.stringify({ dibuat: new Date().toISOString(), layar }, null, 1) + '\n'); await browser.close(); s.close();
  gagal.forEach(([k, e]) => console.log(`::warning file=.github/tangkap-layar.js::Tangkapan layar "${k}" tidak bisa diperbarui: ${e}`)); console.log(`${Object.keys(jadi).length} dari ${semua.length} layar difoto`); process.exit(gagal.length && process.argv.includes('--ketat') ? 1 : 0);
})().catch(e => { console.error('::warning::Tangkapan layar gagal: ' + e.message); process.exit(1); });
