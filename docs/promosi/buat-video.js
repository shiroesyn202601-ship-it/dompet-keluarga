// Membuat ulang video promosi ke web/video/<id>.mp4 (+ sampul .jpg) dari panggung docs/promosi/video.html.
// Butuh: ffmpeg, python + numpy, Google Chrome, dan playwright-core (npm i --no-save playwright-core).
// Pakai: node docs/promosi/buat-video.js [id ...]
// Video bercerita (cerita.js) juga butuh python + soundfile (SULIH_PYTHON), folder suara (SULIH_WAV), dan berkas kunci Gemini di luar repo (GEMINI_BERKAS_KUNCI).
// VIDEO_KELUAR: folder hasil lain, untuk contoh yang belum mau ditayangkan.
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), { pathToFileURL } = require('url');
const pw = require('playwright-core');
const WAV = process.env.SULIH_WAV || path.join(os.tmpdir(), 'sulih-dompet');
const KELUAR = process.env.VIDEO_KELUAR || path.join(__dirname, '..', '..', 'web', 'video');
(async () => {
  fs.mkdirSync(KELUAR, { recursive: true });
  const browser = await pw.chromium.launch({ channel: 'chrome' });
  const buka = async () => { const p = await browser.newPage(); await p.goto(pathToFileURL(path.join(__dirname, 'video.html')).href); await p.evaluate(() => siap); return p; };
  { // suara dulu: panjang adegan mengikuti panjang kalimatnya
    const p = await buka(), naskah = await p.evaluate(() => naskah()); await p.close();
    execFileSync(process.env.SULIH_PYTHON || 'python', [path.join(__dirname, 'sulih.py'), WAV, path.join(__dirname, 'sulih-data.js'), ...process.argv.slice(2)], { input: JSON.stringify(naskah), stdio: ['pipe', 'inherit', 'inherit'] });
  }
  const awal = await buka(), semua = await awal.evaluate(() => Object.keys(VIDEO).map(id => ({ id, dur: durasi(id), bunyi: bunyiVideo(id), gaya: window.CERITA_GAYA[id], vokal: vokalVideo(id).map(([t, k]) => [t, SULIH[k].b]) })));
  const pilih = process.argv.slice(2), sementara = fs.mkdtempSync(path.join(os.tmpdir(), 'promosi-'));
  await awal.close();
  const buat = async (v, i) => {
    const wav = path.join(sementara, v.id + '.wav'), mp4 = path.join(KELUAR, v.id + '.mp4'), n = Math.round(v.dur * 30);
    execFileSync('python', [path.join(__dirname, 'suara.py'), String(v.dur), v.gaya || String(i), wav], { input: JSON.stringify(v.vokal.length ? { bunyi: v.bunyi, vokal: v.vokal.map(([t, b]) => [t, path.join(WAV, b + '.wav')]) } : v.bunyi) });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', wav,
      '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '21', '-preset', 'medium', '-threads', '2', '-rc-lookahead', '20', '-filter_threads', '1',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const selesai = new Promise((ok, gagal) => ff.on('close', k => (k ? gagal(new Error(v.id + ': ffmpeg ' + k)) : ok())));
    const p = await buka();
    for (let k = 0; k < n; k++) { const b = Buffer.from(await p.evaluate(([id, x]) => bingkai(id, x), [v.id, k]), 'base64'); if (!ff.stdin.write(b)) await new Promise(o => ff.stdin.once('drain', o)); }
    ff.stdin.end(); await selesai;
    fs.writeFileSync(path.join(KELUAR, v.id + '.jpg'), Buffer.from(await p.evaluate(id => bingkai(id, 36, .8), v.id), 'base64'));
    console.log(v.id, v.dur.toFixed(1) + ' detik', (fs.statSync(mp4).size / 1e6).toFixed(1) + ' MB');
    await p.close();
  };
  // Dua sekaligus; SEKALIGUS=1 kalau memori komputer sedang sempit.
  const antre = semua.map((v, i) => [v, i]).filter(([v]) => !pilih.length || pilih.includes(v.id));
  await Promise.all(Array.from({ length: Number(process.env.SEKALIGUS) || 2 }).map(async () => { for (let x; (x = antre.shift());) await buat(...x); }));
  fs.rmSync(sementara, { recursive: true });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
