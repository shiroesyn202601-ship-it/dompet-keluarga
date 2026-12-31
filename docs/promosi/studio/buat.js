// JSON cerita → video. Gambar digambar kode, suara dari Gemini TTS dengan kunci gratis (dibaca sulih.py, tidak pernah dicetak).
// Pakai: node buat.js ../../../web/studio/contoh.json [--bisu] [--lembar]
//   --bisu   tanpa memanggil Gemini: panjang dialog dikira-kira, untuk mengoreksi gambar dulu
//   --lembar hanya membuat lembar contoh bingkai (lembar.jpg), tanpa video
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync, execFileSync } = require('child_process');
const { periksa, tandaSuara, suaraLama, KATALOG } = require('./periksa.js'), { buka: bukaPanggung } = require('./panggung.js'), pw = require('playwright-core');
const WAV = process.env.SULIH_WAV || 'D:/alat-suara/wav', PY = process.env.SULIH_PYTHON || 'D:/alat-suara/venv/Scripts/python.exe', KUNCI = process.env.GEMINI_BERKAS_KUNCI || 'D:/alat-suara/kunci-gemini.txt';
const arg = process.argv.slice(2), bisu = arg.includes('--bisu'), lembar = arg.includes('--lembar'), berkas = arg.find(x => !x.startsWith('--')), henti = s => { console.error(s); process.exit(1); };
(async () => {
  if (!berkas || !fs.existsSync(berkas)) henti('Pakai: node buat.js <cerita.json> [--bisu] [--lembar]');
  const h = periksa(fs.readFileSync(berkas, 'utf8'), JSON.parse(fs.readFileSync(KATALOG, 'utf8')), { suara: suaraLama(), adaSuara: u => fs.existsSync(path.join(WAV, tandaSuara(u) + '.wav')) });
  if (h.status === 'ditolak') henti('Ditolak. Jalankan node periksa.js untuk melihat yang harus diperbaiki.');
  const r = h.rencana, kurang = [...h.generate.gambar.filter(x => x.prioritas === 'dipakai').map(x => `${x.nama}, ${x.sudut}: ${x.emosi.join(', ')}`), ...h.generate.latar.map(x => `Latar ${x.nama}, ${x.waktu}`)]; if (kurang.length) henti('Masih ada yang harus digambar dulu:\n  - ' + kurang.join('\n  - '));
  if (!bisu && !lembar && r.adegan.some(s => s.kecepatan !== 1)) henti('Cerita ini memakai "kecepatan". Suaranya hanya bisa dipercepat di studio, jadi unduh videonya dari sana.');
  const keluar = path.join(__dirname, 'hasil', r.id); fs.mkdirSync(keluar, { recursive: true });
  let suara = {}; if (!bisu) {
    const naskah = r.adegan.flatMap(s => s.dialog.map((q, j) => ({ kunci: `${r.id}-${s.id}-${j}`, ucap: q.ucap, suara: [q.suara.nama, q.suara.gaya, q.suara.laju] }))), data = path.join(keluar, 'suara.js');
    if (naskah.length) { const x = spawnSync(PY, [path.join(__dirname, '..', 'sulih.py'), WAV, data], { input: JSON.stringify(naskah), stdio: ['pipe', 'inherit', 'inherit'], env: { ...process.env, GEMINI_BERKAS_KUNCI: KUNCI, SULIH_CADANGAN: process.env.SULIH_CADANGAN || 'gemini-3.8-flash-lite-tts', HF_HUB_DISABLE_SYMLINKS_WARNING: '1', PYTHONIOENCODING: 'utf-8' } }); if (x.status) henti('Pembuatan suara gagal.');
      suara = new Function('window', fs.readFileSync(data, 'utf8') + '\nreturn window.SULIH;')({}); const belum = naskah.filter(n => !suara[n.kunci]); if (belum.length) henti(`Suara belum lengkap (${belum.length} kalimat). Jatah gratis Gemini terbatas per hari; jalankan lagi besok.`); }
  }
  const browser = await pw.chromium.launch({ channel: 'chrome' }), buka = async () => { const p = await bukaPanggung(browser, e => henti('Galat gambar: ' + e)); await p.evaluate(([a, b]) => { PERENDER.siapkan(a, b); }, [r, suara]); return p; };
  const p = await buka(), waktu = await p.evaluate(() => PERENDER.waktu()), dur = waktu.reduce((a, s) => a + s.d, 0), n = Math.round(dur * 30);
  { // lembar koreksi: awal, tengah tiap dialog, dan akhir tiap adegan
    const saat = waktu.flatMap(s => [s.awal + .25, ...s.dialog.map(([t, d]) => s.awal + t + d * .55), s.awal + s.d - .1]);
    const b = await p.evaluate(async saat => { const c = document.createElement('canvas'), kol = 6; c.width = kol * 270; c.height = Math.ceil(saat.length / kol) * 480; const x = c.getContext('2d'); saat.forEach((t, i) => { PERENDER.lukis(t); x.drawImage(g.canvas, (i % kol) * 270, Math.floor(i / kol) * 480, 266, 473); x.fillStyle = '#000'; x.fillRect((i % kol) * 270, Math.floor(i / kol) * 480, 70, 26); x.fillStyle = '#fff'; x.font = '18px sans-serif'; x.fillText(t.toFixed(1), (i % kol) * 270 + 8, Math.floor(i / kol) * 480 + 19); }); return c.toDataURL('image/jpeg', .88).split(',')[1]; }, saat); fs.writeFileSync(path.join(keluar, 'lembar.jpg'), Buffer.from(b, 'base64'));
  }
  if (lembar) { console.log(`Lembar contoh: ${path.join(keluar, 'lembar.jpg')} (${dur.toFixed(1)} detik)`); return browser.close(); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cerita-')), mp4 = path.join(keluar, r.id + (bisu ? '-bisu' : '') + '.mp4');
  const wav = path.join(tmp, 'suara.wav'), bunyi = await p.evaluate(() => PERENDER.bunyi()), vokal = bisu ? [] : (await p.evaluate(() => PERENDER.vokal())).map(([t, k]) => [t, path.join(WAV, suara[k].b + '.wav')]); const tema = r.musik.tema === 'museum' ? 'alam' : r.musik.tema;
  execFileSync(PY, [path.join(__dirname, '..', 'suara.py'), String(dur), tema === 'tanpa' ? 'pasangan' : tema, wav], { input: JSON.stringify(vokal.length ? { bunyi, vokal } : bunyi), env: { ...process.env, MUSIK_KUAT: String(tema === 'tanpa' ? 0 : r.musik.volume / .35) } });
  // Dua halaman menggambar separuh-separuh, lalu disambung
  const V = ['-c:v', 'libx264', '-profile:v', 'high', '-crf', '20', '-preset', 'medium', '-threads', '2'], WARNA = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'], tengah = Math.ceil(n / 2), bagian = [[p, 0, tengah], [await buka(), tengah, n]];
  await Promise.all(bagian.map(async ([q, a, b], i) => { const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', ...V, ...WARNA, path.join(tmp, i + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), usai = new Promise((ok, gagal) => ff.on('close', k => (k ? gagal(Error('ffmpeg ' + k)) : ok()))); for (let k = a; k < b; k++) if (!ff.stdin.write(Buffer.from(await q.evaluate(k => PERENDER.bingkai(k), k), 'base64'))) await new Promise(o => ff.stdin.once('drain', o)); ff.stdin.end(); await usai; }));
  fs.writeFileSync(path.join(tmp, 'd.txt'), "file '0.mp4'\nfile '1.mp4'\n"); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', path.join(tmp, 'd.txt'), '-i', wav, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4]);
  fs.writeFileSync(path.join(keluar, 'sampul.jpg'), Buffer.from(await p.evaluate(() => PERENDER.bingkai(45, .9)), 'base64')); if (r.unggahan.teks) fs.writeFileSync(path.join(keluar, 'teks.txt'), r.unggahan.teks + (r.unggahan.tagar && r.unggahan.tagar.length ? '\n\n' + r.unggahan.tagar.join(' ') : '') + '\n');
  await browser.close(); fs.rmSync(tmp, { recursive: true }); console.log(`${mp4}\n${dur.toFixed(1)} detik, ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB`);
})().catch(e => henti(String(e.stack || e).slice(0, 900)));
