// Tangkapan layar aplikasi untuk Pustaka studio: aplikasi dibuka di mode coba (data contoh), tiap layar difoto, lalu disimpan ke
// web/studio/layar/<kode>.webp dan layar.json. Dijalankan setiap deploy, jadi gambarnya selalu mengikuti tampilan terbaru.
// Layar yang gagal difoto (mis. fiturnya diganti) memakai foto terakhir dan ditandai `lama`, tanpa menggagalkan deploy.
//
// Jalankan sendiri: UJI_CHANNEL=chrome node .github/tangkap-layar.js [kode ...]
// Menambah layar: satu baris di LAYAR. Isinya dijalankan di dalam halaman aplikasi.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }

const { IKON } = require('../web/studio/sisipan.js'), KARTU = require('../web/studio/kartu.js');
const AKAR = path.join(__dirname, '..', 'web'), KE = path.join(AKAR, 'studio', 'layar'), INDEKS = path.join(KE, 'layar.json');
const tab = t => `bukaHalaman('${t}')`, K = 'Keluarga', U = 'Usaha';
// kode: [nama, buku, yang dijalankan, gelap]
const LAYAR = {
  beranda: ['Beranda', K, tab('beranda')], 'beranda-gelap': ['Beranda mode gelap', K, tab('beranda'), true], riwayat: ['Riwayat', K, tab('riwayat')], dompet: ['Dompet', K, tab('dompet')],
  laporan: ['Laporan', K, tab('laporan')], 'laporan-tahun': ['Laporan setahun', K, `${tab('laporan')}; document.querySelector('[data-aksi="lap-ke"][data-i="3"]').click()`], 'laporan-gelap': ['Laporan mode gelap', K, tab('laporan'), true], bandingkan: ['Bandingkan bulan', K, tab('bandingkan')], catatan: ['Kalender catatan', K, 'bukaKalender(hariIni())'], kebiasaan: ['Kebiasaan', K, tab('kebiasaan')], lainnya: ['Menu lainnya', K, tab('lainnya')],
  'catat-transaksi': ['Catat transaksi', K, 'bukaFormTrx()'], anggaran: ['Rincian anggaran', K, 'bukaRincianAnggaran()'], 'atur-anggaran': ['Atur anggaran', K, 'bukaFormAnggaran()'], papan: ['Papan catatan', K, `bukaKalender('')`], ringkasan: ['Ringkasan periode', K, 'bukaRingkasPeriode()'], 'aman-belanja': ['Aman dibelanjakan', K, 'bukaRincianAman()'],
  rutin: ['Transaksi rutin', K, 'bukaDaftarRutin()'], zakat: ['Zakat', K, 'bukaZakat()'], emas: ['Tabungan emas', K, `bukaDetailEmas(S.data.dompet.find(w => infoEmas(w)))`], patungan: ['Patungan', K, 'bukaFormPatungan()'], cari: ['Pencarian', K, 'bukaCariGlobal()'], buku: ['Daftar buku', K, 'bukaDaftarBuku()'], aktivitas: ['Aktivitas keluarga', K, 'bukaAktivitas()'],
  'usaha-beranda': ['Beranda usaha', U, tab('beranda')], 'usaha-gelap': ['Beranda usaha mode gelap', U, tab('beranda'), true], 'usaha-riwayat': ['Riwayat usaha', U, tab('riwayat')], 'usaha-laporan': ['Laporan usaha', U, tab('laporan')], 'usaha-uang': ['Tempat uang usaha', U, tab('dompet')], 'usaha-pesanan': ['Pesanan', U, tab('pesanan')],
  'usaha-pesanan-rinci': ['Rincian pesanan', U, `S.pesananId = pesananTerbuka()[0].id; ${tab('pesanan-rinci')}`], 'usaha-pelanggan': ['Pelanggan', U, tab('pelanggan')], 'usaha-kasbon': ['Kasbon', U, tab('kasbon')], 'usaha-kas': ['Kas laci', U, tab('kas')],
  'usaha-jual': ['Catat penjualan', U, 'bukaJual()'], 'usaha-belanja': ['Catat belanja usaha', U, 'bukaBelanja()'], 'usaha-tutup-kas': ['Tutup kas', U, 'bukaTutupKas()'],
};
// Bagian layar yang bisa disorot (diperbesar) di konten promosi: kode layar → { kode bagian: [keterangan, pemilih, tulisan di dalamnya] }.
// Isi kartunya digambar web/studio/kartu.js; yang tidak ada di sana memakai potongan foto ini. Jadi kalau kartunya sudah ada, letak yang tidak ketemu tidak jadi masalah.
// Letaknya diukur saat difoto dan ikut disimpan di layar.json, jadi sorotannya tetap pas walaupun tampilannya berubah. Yang tidak ketemu dilewati.
const SOROT = {
  beranda: { saldo: ['total saldo semua dompet', '.baris-saldo'], 'masuk-keluar': ['pemasukan dan pengeluaran bulan ini', '.ringkas'], aman: ['uang yang aman dibelanjakan per hari', '.aman'], pintas: ['tombol foto struk, suara, dan transfer', '.aksi-cepat'], jadwal: ['gaji atau tagihan berikutnya beserta tanggalnya', '.judul-bagian ~ * .baris', 'Rp'] },
  riwayat: { transaksi: ['satu catatan jajan atau makan: nama belanja dan harganya', '#hasil-riwayat .trx', 'Makan & Minum'] }, dompet: { total: ['total saldo semua dompet', '.kartu-saldo'], rekening: ['saldo satu dompet atau rekening', '.kd-strip'] },
  laporan: { masuk: ['jumlah pemasukan', '.dua-ringkas p', 'Pemasukan'], keluar: ['pemasukan, pengeluaran, dan sisanya', '.angka-ringkas', 'Pengeluaran'], selisih: ['pemasukan dikurangi pengeluaran', '.dua-ringkas p', 'Selisih'] }, 'laporan-tahun': { grafik: ['pengeluaran tiap bulan dalam kotak, makin terang makin besar', ':has(> [data-aksi="lap-bulan"])'], bulan: ['pemasukan, pengeluaran, dan selisih satu bulan', '.rinci-bulan'] },
  bandingkan: { keluar: ['pengeluaran bulan ini dibanding bulan lalu', 'tr', 'Pengeluaran'], makan: ['belanja makan dan minum bulan ini dibanding bulan lalu', 'tr', 'Makan'], selisih: ['sisa uang bulan ini dibanding bulan lalu', 'tr', 'Selisih'] }, catatan: { belanja: ['daftar belanja yang bisa dicentang', '.kal-tugas'] }, kebiasaan: { beruntun: ['hitungan hari beruntun mencatat', '.streak-besar'], menabung: ['tantangan menabung mingguan', '.kartu-tantangan'] },
  'catat-transaksi': { cepat: ['mengetik singkat untuk mencatat, misalnya bakso 25rb', ':has(> input[placeholder*="etik cepat"])'], ulang: ['mencatat ulang yang sering dibeli dengan sekali ketuk', '.chips-geser'], struk: ['tombol foto struk', '.chips-struk'] },
  anggaran: { total: ['sisa anggaran seluruhnya', '.bar-item', 'Total'], makan: ['anggaran makan dan minum: terpakai berapa dari batasnya', '.bar-item', 'Makan'], belanja: ['anggaran belanja harian: terpakai berapa dari batasnya', '.bar-item', 'Belanja'] }, 'atur-anggaran': { otomatis: ['mengisi batas belanja otomatis dari kebiasaan', '.tombol-pecah'], batas: ['batas makan dan jajan sebulan', '.baris-input', 'Makan'], belanja: ['batas belanja harian sebulan', '.baris-input', 'Belanja'], transportasi: ['batas bensin dan transportasi sebulan', '.baris-input', 'Transportasi'], tagihan: ['batas tagihan sebulan', '.baris-input', 'Tagihan'] }, papan: { catatan: ['catatan bersama keluarga', '.kartu-papan'] },
  ringkasan: { selisih: ['sisa uang setelah pemasukan dikurangi pengeluaran', '.baris-rincian', 'Selisih'], banding: ['perbandingan pengeluaran dengan bulan lalu', '.baris-banding'] }, 'aman-belanja': { sisa: ['sisa anggaran setelah dikurangi yang terpakai', '.baris-rincian', 'Sisa'], harian: ['boleh belanja berapa per hari', '.baris-rincian', '/hari'], cek: ['tombol cek dulu sebelum membeli sesuatu', '.tombol-tambah'] },
  rutin: { listrik: ['tagihan listrik beserta tanggal berikutnya', '.baris', 'listrik'], sekolah: ['SPP sekolah beserta tanggal berikutnya', '.baris', 'SPP'], iuran: ['iuran kesehatan beserta tanggal berikutnya', '.baris', 'Iuran'] }, zakat: { harta: ['perkiraan zakat harta', '.kartu', 'harta'], penghasilan: ['perkiraan zakat penghasilan', '.kartu', 'penghasilan'] }, emas: { nilai: ['nilai jual emas sekarang', '.ringkas-tabungan'], modal: ['total modal yang dipakai membeli emas', '.baris-rincian', 'modal'] },
  patungan: { orang: ['memasukkan siapa saja yang ikut patungan', '.grup-form', 'Siapa'] }, buku: { keluarga: ['buku keuangan keluarga yang dipakai bersama', '.kartu-buku', 'Keluarga'], usaha: ['buku keuangan usaha yang terpisah', '.kartu-buku', 'Usaha'] }, aktivitas: { catatan: ['siapa yang mencatat dan untuk apa', '.baris-aktivitas'] },
  'usaha-beranda': { untung: ['untung bulan ini', '.baris-saldo'], jual: ['jumlah penjualan hari ini', '.kartu:not(.kartu-saldo)', 'Penjualan hari ini'], pintas: ['tombol jual, belanja stok, biaya, dan kasbon', '.aksi-cepat'] }, 'usaha-riwayat': { transaksi: ['satu catatan penjualan', '#hasil-riwayat .trx', 'Penjualan'] }, 'usaha-laporan': { jual: ['jumlah penjualan', 'tr', 'Penjualan'], stok: ['belanja stok sebulan', 'tr', 'Belanja stok'], untung: ['untung bersih usaha', 'tr', 'Untung bersih'] },
  'usaha-uang': { laci: ['uang di laci kas', '.baris', 'Laci'], rekening: ['uang di rekening usaha', '.baris', 'Rekening'] }, 'usaha-pesanan': { total: ['nilai pesanan yang belum selesai', '.kartu', 'belum selesai'], pesanan: ['satu pesanan, kapan diambil, dan sisa bayarnya', '.baris'] }, 'usaha-pesanan-rinci': { dibayar: ['yang sudah dibayar pemesan', 'tr', 'Sudah dibayar'], sisa: ['sisa yang harus dibayar pemesan', 'tr', 'Sisa bayar'] },
  'usaha-pelanggan': { kasbon: ['pelanggan yang masih punya kasbon', '.baris', 'kasbon'], pelanggan: ['satu pelanggan dan jumlah pesanannya', '.baris'] }, 'usaha-kasbon': { total: ['total kasbon yang belum dibayar', '.kartu', 'Belum dibayar'], orang: ['siapa yang berutang, berapa, dan kapan jatuh temponya', '.baris'] }, 'usaha-kas': { cocok: ['hasil tutup kas: uang laci cocok, kurang, atau lebih dari seharusnya', '.baris', 'Cocok'] },
  'usaha-jual': { bayar: ['cara bayar: tunai, QRIS, transfer, atau kasbon', '.chips-lipat'] }, 'usaha-belanja': { nota: ['tombol foto nota belanja', '.tombol-tambah'], bayar: ['dibayar dari uang yang mana', '.chips-lipat'] }, 'usaha-tutup-kas': { seharusnya: ['uang di laci dibanding yang seharusnya', 'tr', 'Seharusnya'], lembar: ['menghitung uang per lembar', '.lembaran'] },
};
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = () => new Promise(ok => { const s = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(AKAR, path.normalize(p)); if (!f.startsWith(AKAR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });

/** Di dalam halaman: letak tiap bagian yang terlihat utuh → { kode: [keterangan, x, y, lebar, tinggi, tulisan] } dalam piksel layar 390 × 844.
 * tulisan: yang terbaca di bagian itu, supaya AI menulis cerita yang sesuai dengan gambarnya. */
const ukurSorot = daftar => {
  const lembar = document.getElementById('sheet'), akar = lembar.hidden ? document.getElementById('view') : lembar, hasil = {};
  for (const [kode, [ket, pemilih, tulisan]] of Object.entries(daftar)) for (const e of akar.querySelectorAll(pemilih)) {
    if (tulisan && !(e.innerText || '').toLowerCase().includes(tulisan.toLowerCase())) continue; const r = e.getBoundingClientRect(), pad = getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(e).backgroundImage === 'none' ? 9 : 0 /* tanpa latar sendiri: diberi napas supaya tulisannya tidak menempel di bingkai */, x = Math.max(7, r.left - pad), w = Math.min(383, r.right + pad) - x, atas = document.elementFromPoint(x + w / 2, r.top + r.height / 2);
    if (w < 60 || r.height < 15 || r.height > 260 || r.top < 0 || r.bottom > 836 || !atas || !(e.contains(atas) || atas.contains(e))) continue; hasil[kode] = [ket, x, r.top, w, r.height].map(v => (typeof v === 'number' ? Math.round(v) : v)); hasil[kode].push([...e.querySelectorAll('input')].reduce((t, z) => (z.type === 'checkbox' ? t : t + ' ' + (z.value || z.placeholder)), e.innerText).replace(/\s+/g, ' ').trim().slice(0, 110)); break;
  } return hasil;
};
/** Di awal bulan data contohnya masih kosong (Rp0 di mana-mana), jadi jamnya dimundurkan ke tanggal 24 bulan lalu. */
const jamFoto = () => { const k = new Date(); return k.getDate() >= 20 ? null : new Date(k.getFullYear(), k.getMonth() - 1, 24, 10); };

/** Membuka satu buku contoh dengan satu tema, lalu memfoto semua layarnya berurutan. */
async function foto(browser, alamat, buku, gelap, daftar, simpan, gagal, simpanIkon) {
  const k = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block', locale: 'id-ID', timezoneId: 'Asia/Jakarta', reducedMotion: 'reduce' }), p = await k.newPage();
  const tunggu = async (f, a, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await p.evaluate(f, a)) return; await p.waitForTimeout(150); } throw Error('aplikasi tidak siap'); };
  try {
    if (jamFoto()) await p.clock.install({ time: jamFoto() });
    await p.addInitScript(t => { localStorage.setItem('dk_bahasa', 'id'); localStorage.setItem('dk_tema', t); }, gelap ? 'dark' : 'light');
    await p.goto(alamat + '?coba', { waitUntil: 'load' }); await tunggu(() => !!document.querySelector('.avatar-tombol')); await p.waitForTimeout(800);
    if (buku === U) { await p.evaluate(() => document.querySelector('[data-aksi="demo-pindah"]').click()); await tunggu(() => !!S.data && S.data.jenisBuku === 'Usaha' && document.getElementById('loading').hidden); }
    // Data contohnya setahun penuh, termasuk tanggal yang belum tiba. Di foto hanya sampai hari ini, supaya anggarannya tidak tampak sudah jebol.
    await p.evaluate(() => { const k = new Date().toLocaleDateString('sv'); const nanti = S.data.transaksi.filter(x => x.tanggal > k), kurang = (o, n, v) => { if (o && n in o) o[n] -= v; }, dompet = (n, v) => { const w = S.data.dompet.find(x => x.nama === n); if (w) w.saldo += v; return w && w.jenis === JENIS.TABUNGAN; };
      // Rekap dan saldonya sudah dijumlahkan bersama yang belum tiba, jadi ikut dikurangi. Kalau tidak, angka di Laporan berbeda dari Beranda.
      nanti.forEach(x => { const r = S.data.bulanan[x.tanggal.slice(0, 7)], v = x.jumlah; if (x.tipe === TIPE.MASUK) { kurang(r, 'masuk', v); kurang(r && r.kategoriMasuk, x.kategori, v); dompet(x.dompet, -v); } else if (x.tipe === TIPE.KELUAR) { kurang(r, 'keluar', v); kurang(r && r.kategori, x.kategori, v); kurang(r && r.oleh, x.oleh || '?', v); dompet(x.dompet, v); } else { if (dompet(x.dompet, v)) kurang(r, 'ditabung', -v); if (dompet(x.dompetTujuan, -v)) kurang(r, 'ditabung', v); } });
      S.data.transaksi = S.data.transaksi.filter(x => x.tanggal <= k); });
    await p.addStyleTag({ content: '.pindah-demo, .status-bar, .petunjuk, #tur, #kilas, #pengingat, #toast { display: none !important } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important }' }); await p.evaluate(() => document.fonts.ready);
    for (const [kode, [, , isi]] of daftar) try {
      await p.evaluate(() => { tutupSheet(); bukaHalaman('beranda'); }); await p.evaluate(`(async () => { ${isi}; })()`); await p.waitForTimeout(500);
      if (/^buka(?!Halaman|Kalender)/.test(isi) && !(await p.evaluate(() => !document.getElementById('sheet').hidden))) throw Error('lembarnya tidak terbuka'); if (await p.evaluate(() => (document.getElementById('sheet').hidden ? document.getElementById('view') : document.getElementById('sheet')).innerText.trim().length) < 20) throw Error('layarnya kosong');
      await p.evaluate(tetap => { if (document.activeElement) document.activeElement.blur(); if (!tetap && document.getElementById('sheet').hidden) scrollTo(0, 0); }, /lap-ke/.test(isi)); const bagian = SOROT[kode] || SOROT[{ 'usaha-gelap': 'usaha-beranda' }[kode] || kode.replace('-gelap', '')] || {}, letak = await p.evaluate(ukurSorot, bagian); Object.keys(bagian).filter(b => !letak[b]).forEach(b => (KARTU.contoh(kode)[b] ? (letak[b] = [bagian[b][0], 0, 0, 0, 0, '']) : console.log(`::warning file=.github/tangkap-layar.js::Bagian "${b}" di layar "${kode}" tidak ketemu`))); simpan(kode, await p.screenshot(), letak);
    } catch (e) { gagal.push([kode, e.message.split('\n')[0]]); }
    if (buku === K && simpanIkon) { // semua ikon kategori dalam satu gambar, 8 sebaris, untuk kartu yang isinya diganti
      await p.evaluate(q => { const d = document.createElement('div'); d.id = 'foto-ikon'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;display:grid;grid-template-columns:repeat(8,44px);background:var(--card)'; d.innerHTML = q.map(e => `<span class="ikon-bulat">${ilus(e)}</span>`).join(''); document.body.append(d); }, Object.values(IKON).map(x => x[0])); await p.waitForTimeout(200);
      simpanIkon(gelap, await p.screenshot({ clip: { x: 0, y: 0, width: 352, height: Math.ceil(Object.keys(IKON).length / 8) * 44 } }));
    }
  } catch (e) { daftar.forEach(([kode]) => gagal.push([kode, e.message.split('\n')[0]])); } finally { await k.close(); }
}

setTimeout(() => { console.error('::warning::Tangkapan layar macet lebih dari 4 menit.'); process.exit(1); }, 4 * 60000).unref();
(async () => {
  const pilih = process.argv.slice(2), lama = fs.existsSync(INDEKS) ? JSON.parse(fs.readFileSync(INDEKS, 'utf8')) : {}, dulu = lama.layar || {}, ikon = {}, jadiIkon = {}, s = await server(), browser = await pw.chromium.launch(process.env.UJI_CHANNEL ? { channel: process.env.UJI_CHANNEL } : {}), jadi = {}, letak = {}, gagal = [];
  fs.mkdirSync(KE, { recursive: true }); const alamat = `http://127.0.0.1:${s.address().port}/`, semua = Object.entries(LAYAR).filter(([k]) => !pilih.length || pilih.includes(k));
  await Promise.all([[K, false], [K, true], [U, false], [U, true]].map(([b, gl]) => { const d = semua.filter(([, x]) => x[1] === b && !!x[3] === gl); return d.length && foto(browser, alamat, b, gl, d, (k, png, sorot) => { jadi[k] = png; letak[k] = sorot; }, gagal, (g, png) => { jadiIkon[g ? 'ikon-gelap' : 'ikon'] = png; }); }));
  const q = await browser.newPage(), layar = {};
  const webp = async (png, mutu) => Buffer.from(await q.evaluate(async ([b, m]) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', m).split(',')[1]; }, [png.toString('base64'), mutu]), 'base64'), tanda = w => crypto.createHash('sha1').update(w).digest('hex').slice(0, 8);
  for (const k of ['ikon', 'ikon-gelap']) { if (jadiIkon[k]) { const w = await webp(jadiIkon[k], .92); fs.writeFileSync(path.join(KE, k + '.webp'), w); ikon[k] = { v: tanda(w), daftar: Object.keys(IKON) }; } else if (lama.ikon && lama.ikon[k]) ikon[k] = lama.ikon[k]; }
  for (const [kode, [nama, grup]] of Object.entries(LAYAR)) {
    const f = path.join(KE, kode + '.webp');
    if (jadi[kode]) { const w = await webp(jadi[kode], .84); fs.writeFileSync(f, w); layar[kode] = { nama, grup, v: tanda(w), ...(Object.keys(letak[kode]).length && { sorot: letak[kode] }) }; }
    else if (dulu[kode] && fs.existsSync(f)) layar[kode] = { ...dulu[kode], nama, grup, ...(gagal.some(([k]) => k === kode) && { lama: true }) };
  }
  fs.readdirSync(KE).filter(f => f.endsWith('.webp') && !layar[f.slice(0, -5)] && !ikon[f.slice(0, -5)]).forEach(f => fs.unlinkSync(path.join(KE, f))); // layar yang sudah tidak ada di daftar
  fs.writeFileSync(INDEKS, JSON.stringify({ dibuat: new Date().toISOString(), ikon, layar }, null, 1) + '\n'); await browser.close(); s.close();
  gagal.forEach(([k, e]) => console.log(`::warning file=.github/tangkap-layar.js::Tangkapan layar "${k}" tidak bisa diperbarui: ${e}`)); console.log(`${Object.keys(jadi).length} dari ${semua.length} layar difoto`); process.exit(gagal.length && process.argv.includes('--ketat') ? 1 : 0);
})().catch(e => { console.error('::warning::Tangkapan layar gagal: ' + e.message); process.exit(1); });
