// Memeriksa JSON cerita sebelum dijadikan video. Tidak memanggil Gemini dan tidak membaca berkas kunci. Gambarnya digambar kode (gratis); Gemini hanya untuk suara.
// Pakai: node periksa.js contoh/lengkap.json [--keluar folder]
// Hasil: rencana.json (semua kolom sudah terisi) dan generate.json (gambar & suara yang belum ada). Kode keluar 1 = ditolak.
// Pemeriksanya sendiri ada di web/studio/periksa.js, dipakai juga oleh halaman studio di admin.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const AKAR = path.join(__dirname, '..', '..', '..');
const { periksa, EMOSI, MUSIK, BUNYI, SUARA, MODEL_SUARA } = require(path.join(AKAR, 'web', 'studio', 'periksa.js')), KATALOG = path.join(AKAR, 'web', 'studio', 'katalog.json');

/** Nama berkas suara sama dengan tanda() di sulih.py, jadi kalimat lama dipakai lagi. */
const tandaSuara = (u, model = MODEL_SUARA) => { const s = JSON.stringify; return crypto.createHash('sha1').update(`[${s(model)}, ${s(u.ucap)}, [${s(u.suara[0])}, ${s(u.suara[1])}]]`).digest('hex').slice(0, 12); };
/** Suara pemeran dari video sebelumnya (pemeran.js). */
const suaraLama = () => { try { return new Function(fs.readFileSync(path.join(AKAR, 'web', 'studio', 'pemeran.js'), 'utf8') + '\nreturn SUARA;')(); } catch { return {}; } };

function cetak(h) {
  const tulis = (judul, q) => { if (q.length) console.log(`\n${judul} (${q.length})\n` + q.map(x => `  - ${x.di}: ${x.pesan}${x.saran ? `\n      ${x.saran}` : ''}`).join('\n')); };
  console.log({ ditolak: 'DITOLAK: ada data wajib yang harus diisi dulu.', 'perlu-generate': 'LOLOS, tetapi ada gambar atau suara yang harus dibuat dulu.', siap: 'SIAP dijadikan video.' }[h.status]);
  tulis('Wajib diperbaiki', h.tolak); tulis('Diisi otomatis', h.isi); tulis('Perlu diperhatikan', h.ingat); if (!h.generate) return; const r = h.generate.ringkas;
  console.log(`\nPerkiraan ${h.rencana.durasi_total} detik, ${h.rencana.adegan.length} adegan.`); const g = h.generate.gambar.filter(x => x.prioritas === 'dipakai');
  if (r.gambar_dipakai) console.log(`\nYang harus digambar dulu untuk video ini (${r.gambar_dipakai})\n` + [...g.map(x => `  - ${x.nama}, ${x.sudut}: ${x.emosi.join(', ')}${x.mirip_di_library ? `\n      Mirip yang sudah ada: ${x.mirip_di_library.join(', ')}` : ''}`), ...h.generate.latar.map(x => `  - Latar ${x.nama}, ${x.waktu}`)].join('\n'));
  console.log(`\nTambahan supaya library lengkap: ${r.gambar_melengkapi} sudut.\nSuara: ${r.kalimat_baru} kalimat baru dalam ${r.permintaan_suara} permintaan gratis, ${r.kalimat_sudah_ada} sudah ada.`);
}
module.exports = { periksa, tandaSuara, suaraLama, EMOSI, MUSIK, BUNYI, SUARA, AKAR, KATALOG };

if (require.main === module) {
  const arg = process.argv.slice(2), k = arg.indexOf('--keluar'), ke = k >= 0 ? arg.splice(k, 2)[1] : null, berkas = arg[0]; if (!berkas) { console.error('Pakai: node periksa.js <cerita.json> [--keluar folder]'); process.exit(2); }
  if (!fs.existsSync(berkas)) { console.error('Berkas tidak ditemukan: ' + berkas); process.exit(2); }
  const wav = process.env.SULIH_WAV || 'D:/alat-suara/wav', h = periksa(fs.readFileSync(berkas, 'utf8'), JSON.parse(fs.readFileSync(KATALOG, 'utf8')), { suara: suaraLama(), adaSuara: u => fs.existsSync(path.join(wav, tandaSuara(u) + '.wav')) }); cetak(h); if (h.status === 'ditolak') process.exit(1);
  const f = path.resolve(ke || path.join(__dirname, 'hasil', h.rencana.id)); fs.mkdirSync(f, { recursive: true }); fs.writeFileSync(path.join(f, 'rencana.json'), JSON.stringify(h.rencana, null, 2)); fs.writeFileSync(path.join(f, 'generate.json'), JSON.stringify(h.generate, null, 2)); console.log(`\nDisimpan di ${f}`);
}
