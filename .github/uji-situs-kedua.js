// Uji aplikasi kedua (Dompet Admin): dibuat dari web/, lalu dibuka berdampingan dengan situs utama di satu domain.
// Gagal kalau penyimpanannya bercampur atau halamannya error. Jalankan seperti uji-asap.js.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('playwright-core'); }

const AKAR = fs.mkdtempSync(path.join(os.tmpdir(), 'dk2-'));
execFileSync(process.execPath, [path.join(__dirname, 'situs-kedua.js'), path.join(AKAR, 'hasil')], { stdio: 'inherit' });
const SITUS = { 'dompet-keluarga': path.join(__dirname, '..', 'web'), 'dompet-keluarga-2': path.join(AKAR, 'hasil') };
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const s = http.createServer((req, res) => {
  const [, situs, ...sisa] = decodeURIComponent(new URL(req.url, 'http://x').pathname).split('/');
  const f = path.join(SITUS[situs] || AKAR, sisa.join('/') || 'index.html');
  if (!SITUS[situs] || !f.startsWith(SITUS[situs]) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const batas = setTimeout(() => { console.error('❌ Uji aplikasi kedua macet.'); process.exit(1); }, 90000);

s.listen(0, '127.0.0.1', async () => {
  const asal = 'http://127.0.0.1:' + s.address().port, SATU = asal + '/dompet-keluarga/', DUA = asal + '/dompet-keluarga-2/', gagal = [];
  const cek = (ya, ket) => { if (!ya) gagal.push(ket); };
  const browser = await pw.chromium.launch(process.env.UJI_CHANNEL ? { channel: process.env.UJI_CHANNEL } : {});
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await ctx.route(u => !u.href.startsWith(asal), r => r.abort());
    const buka = async url => {
      const p = await ctx.newPage();
      p.on('pageerror', e => gagal.push(url.replace(asal, '') + ': ' + e.message.split('\n')[0]));
      p.on('console', m => { if (/Content Security Policy/.test(m.text()) && /inline/.test(m.text())) gagal.push(url.replace(asal, '') + ': skrip inline diblokir CSP'); });
      await p.goto(url, { waitUntil: 'load' });
      await p.waitForTimeout(500);
      return p;
    };
    const masuk = (p, email) => p.evaluate(e => {
      localStorage.setItem('dk_sesi', JSON.stringify({ token: 't', kadaluarsa: Date.now() + 36e5, email: e }));
      localStorage.setItem('dk_tema', e[0] === 'a' ? 'light' : 'dark');
    }, email);
    const satu = await buka(SATU), dua = await buka(DUA + 'index.html');
    await masuk(satu, 'ani@uji.com'); await masuk(dua, 'budi@uji.com');
    await satu.close(); await dua.close();

    // Semua ditutup lalu dibuka lagi: tiap aplikasi langsung di akunnya, tanpa pilihan akun.
    const a = await buka(SATU), b = await buka(DUA + 'index.html');
    const akun = p => p.evaluate(() => [GOOGLE.email(), document.documentElement.dataset.theme, document.querySelectorAll('[data-aksi="pilih-akun"]').length].join());
    cek(await akun(a) === 'ani@uji.com,light,0', 'akun aplikasi 1: ' + await akun(a));
    cek(await akun(b) === 'budi@uji.com,dark,0', 'akun aplikasi 2: ' + await akun(b));
    const campur = p => p.evaluate(async () => {
      await new Promise(ok => { const r = indexedDB.open('uji'); r.onsuccess = () => { r.result.close(); ok(); }; });
      await caches.open('uji');
      localStorage.setItem('x', '1'); localStorage.removeItem('x');
      return { kunci: Object.keys(localStorage), n: localStorage.length, db: (await indexedDB.databases()).map(d => d.name), laci: await caches.keys() };
    });
    const kb = await campur(b), ka = await campur(a);
    cek(kb.kunci.includes('dk_sesi') && kb.n === kb.kunci.length && !kb.kunci.some(k => k.startsWith('dk2')), 'daftar kunci aplikasi 2: ' + kb.kunci);
    cek(ka.db.includes('uji') && ka.db.includes('dk2-uji') && ka.laci.includes('uji') && ka.laci.includes('dk2-uji'), 'IndexedDB / cache bercampur');
    await b.evaluate(() => localStorage.clear());
    cek(await a.evaluate(() => !!localStorage.getItem('dk_sesi')), 'mengosongkan aplikasi 2 ikut menghapus aplikasi 1');
    cek(await b.evaluate(() => linkUndanganBuku('x')) === 'https://shiroesyn202601-ship-it.github.io/dompet-keluarga/#gabung=x', 'link undangan tidak ke situs utama');

    // Alamat polos membuka admin, dan dari admin bisa ke aplikasi keuangan lalu kembali.
    const c = await buka(DUA);
    cek(c.url() === DUA + 'admin.html', 'alamat polos tidak ke admin: ' + c.url());
    if (process.env.UJI_FOTO) await c.screenshot({ path: process.env.UJI_FOTO });
    await c.evaluate(() => document.querySelector('a[href="index.html"]').click());
    for (let i = 0; i < 40 && !(await c.evaluate(() => !!document.querySelector('#view .sambut')).catch(() => false)); i++) await c.waitForTimeout(150);
    cek(c.url() === DUA + 'index.html', 'dari admin tidak bisa ke aplikasi');
    cek(await c.evaluate(() => !!document.querySelector('#view a[href="admin.html"]')), 'tidak ada jalan kembali ke admin');
    const d = await buka(SATU + 'admin.html');
    cek(d.url() === SATU + 'admin.html' && await d.evaluate(() => !document.querySelector('a[href="index.html"]')), 'halaman admin situs utama berubah');
    await buka(DUA + 'studio.html');
    const m = JSON.parse(fs.readFileSync(path.join(AKAR, 'hasil', 'manifest.webmanifest'), 'utf8'));
    for (const i of m.icons) cek(fs.existsSync(path.join(AKAR, 'hasil', i.src)), 'ikon ' + i.src + ' tidak ada');
  } catch (e) { gagal.push(e.message); } finally { await browser.close(); s.close(); fs.rmSync(AKAR, { recursive: true, force: true }); clearTimeout(batas); }
  if (gagal.length) { console.log('❌ Uji aplikasi kedua gagal:\n' + [...new Set(gagal)].map(x => '  - ' + x).join('\n')); process.exit(1); }
  console.log('✅ Aplikasi kedua lolos: data terpisah, terbuka di admin, dan bisa ke aplikasi keuangan');
});
