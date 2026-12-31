// Memeriksa JSON cerita sebelum dijadikan video. Tidak memanggil Gemini dan tidak membaca berkas kunci.
// Pakai: node periksa.js contoh/lengkap.json [--keluar folder]
// Hasil: rencana.json (semua kolom sudah terisi) dan generate.json (gambar & suara yang belum ada). Kode keluar 1 = ditolak.
// Tiga tingkat: TOLAK (data wajib kosong), ISI (ditebak otomatis, dicatat), INGAT (dipakai pengganti atau diabaikan).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const AKAR = path.join(__dirname, '..', '..', '..');

// ---------- Pilihan yang boleh dipakai; perender videonya belum dibuat dan harus mendukung semua ini ----------
const SUDUT = ['depan', 'serong', 'samping', 'belakang', 'atas'], HIDUP = ['orang', 'hewan', 'benda_hidup'], JENIS = [...HIDUP, 'benda'];
const EMOSI = ['biasa', 'senang', 'sedih', 'marah', 'kaget', 'takut', 'malu', 'bingung', 'curiga', 'capek', 'ngakak', 'nangis', 'panik', 'bangga', 'tidur'];
const SAMA = { senang: 'hepi happy gembira ceria bahagia riang tersenyum', sedih: 'murung kecewa galau lesu', marah: 'kesal jengkel ngamuk galak geram', kaget: 'terkejut syok shock terperanjat', takut: 'cemas ngeri', malu: 'tersipu sungkan', bingung: 'heran ragu', curiga: 'sinis menyelidik', capek: 'lelah letih', ngakak: 'tertawa ketawa terbahak', nangis: 'menangis terisak', panik: 'gugup heboh', bangga: 'sombong', biasa: 'netral datar normal santai tenang', tidur: 'ngantuk mengantuk' };
const TRANSISI = ['potong', 'sapu-atas', 'sapu-kiri', 'pudar', 'zoom', 'lingkaran'], KAMERA = ['diam', 'dorong-masuk', 'tarik-keluar', 'geser-kiri', 'geser-kanan', 'guncang'], JARAK = ['dekat', 'sedang', 'jauh'];
const MASUK = ['diam', 'muncul', 'dari-kiri', 'dari-kanan', 'dari-bawah', 'jatuh'], GERAK = ['diam', 'napas', 'loncat', 'ayun', 'bergetar', 'jalan'], LETAK = ['atas', 'tengah', 'bawah'];
const MUSIK = ['berita', 'sidang', 'horor', 'kuis', 'alam', 'bola', 'pasangan', 'ibu', 'grup', 'rapor', 'putus', 'game', 'cuaca', 'mundur', 'laci', 'museum', 'tanpa'];
const BUNYI = ['pop', 'tik', 'ting', 'wus', 'cap', 'koin', 'menang', 'kaset', 'guntur', 'lonceng', 'ketuk', 'getar', 'jreng', 'sorak', 'peluit', 'jangkrik', 'benar', 'salah', 'detak', 'klik', 'tendang'];
const SUARA = ['Puck', 'Leda', 'Umbriel', 'Achird', 'Sulafat', 'Charon', 'Kore', 'Fenrir', 'Aoede', 'Orus', 'Zephyr', 'Gacrux', 'Algenib', 'Callirrhoe', 'Achernar', 'Schedar', 'Iapetus', 'Enceladus', 'Algieba', 'Autonoe', 'Despina', 'Laomedeia', 'Rasalgethi', 'Sadachbia', 'Sadaltager', 'Vindemiatrix', 'Alnilam', 'Erinome', 'Pulcherrima', 'Zubenelgenubi'];
/** Suara yang pantas kalau hanya namanya yang diketahui: [kata, suara, arahan]. */
const TEBAK_SUARA = [[/kakek|mbah|opa|eyang/, 'Algenib', 'an old man, slow and warm'], [/nenek|oma/, 'Gacrux', 'an old woman, gentle and slow'], [/\b(pak|bapak|ayah|papa|om|paman|mas|abang|bang|cowok|suami)\b/, 'Charon', 'an adult man, relaxed'], [/\b(bu|ibu|mama|tante|mbak|kak|cewek|istri)\b/, 'Sulafat', 'an adult woman, warm'], [/anak|bocah|adik|bayi/, 'Leda', 'a little kid, bright and playful']];
const LAKON = 'Indonesian voice actor in a funny animated ad, native Jakarta accent, ', MODEL_SUARA = 'gemini-3.8-flash-tts', NARATOR = ['narator', 'pembaca'];
const KOLOM = {
  '': 'versi id judul cerita pesan format gaya musik pemeran adegan unggahan', format: 'lebar tinggi fps durasi_maks', gaya: 'gambar sumber_gambar palet takarir', musik: 'tema volume', pemeran: 'objek jenis nama ciri suara', suara: 'nama gaya laju',
  adegan: 'id judul durasi latar kamera objek dialog teks_layar bunyi transisi_keluar', latar: 'id nama ciri waktu warna', kamera: 'jarak gerak', objek: 'pakai jenis nama ciri x y ukuran lapis sudut hadap emosi masuk gerak',
  dialog: 'siapa ucap intonasi emosi sudut jeda_sebelum di_luar_layar', teks_layar: 'teks letak mulai durasi', bunyi: 'nama detik dialog saat', transisi: 'jenis durasi', unggahan: 'teks tagar',
};
const EMOSI_GAMBAR = { biasa: 'neutral', senang: 'happy smiling', sedih: 'sad', marah: 'angry', kaget: 'shocked', takut: 'scared', malu: 'embarrassed, blushing', bingung: 'confused', curiga: 'suspicious, narrowed eyes', capek: 'exhausted', ngakak: 'laughing hard', nangis: 'crying', panik: 'panicking, sweating', bangga: 'proud, smug', tidur: 'asleep, eyes closed' };
/** Kolom yang isinya harus teks. */
const TEKS = { '': 'id judul cerita pesan', gaya: 'gambar sumber_gambar', musik: 'tema', pemeran: 'objek jenis nama ciri', suara: 'nama gaya', adegan: 'id judul', latar: 'id nama ciri waktu warna', kamera: 'jarak gerak', objek: 'pakai jenis nama ciri sudut hadap emosi masuk gerak', dialog: 'siapa ucap intonasi emosi sudut', teks_layar: 'teks letak', bunyi: 'nama saat', transisi: 'jenis', unggahan: 'teks' };
/** Isi lengkap satu objek di library, supaya konten berikutnya tinggal pakai. */
const SET_SUDUT = { hidup: ['depan', 'serong', 'samping', 'belakang'], benda: ['depan', 'serong', 'samping', 'belakang'] }, SET_EMOSI = ['biasa', 'senang', 'sedih', 'marah', 'kaget', 'malu'];
/** Harga satu gambar 1K, gemini-nano-banana-3, dilihat 31 Desember 2026 di aistudio.google.com/docs/pricing. Tidak ada jatah gratis untuk gambar. */
const HARGA = .0336;
const PANEL = 6; // gambar per lembar; lebih dari ini detail wajahnya cenderung rusak

// ---------- Pembantu ----------
const kosong = v => v === undefined || v === null || (typeof v === 'string' && !v.trim()), objekKah = v => v && typeof v === 'object' && !Array.isArray(v);
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
const jarak = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
/** Yang ejaannya nyaris sama; kata pendek harus lebih mirip supaya "ibu" tidak dianggap "abu". */
const dekat = (s, daftar) => { const n = String(s).toLowerCase(), batas = n.length < 4 ? 0 : n.length < 8 ? 1 : 2; return daftar.map(x => [jarak(n, x.toLowerCase()), x]).filter(([d]) => d > 0 && d <= batas).sort((a, b) => a[0] - b[0]).map(x => x[1])[0]; };
/** Baris dan kolom kesalahan JSON pertama, beserta sebabnya. Pesan bawaan Node tidak selalu menyebut letaknya. */
function letakGalat(s) {
  let i = 0; const salah = (m, p = i) => { throw { m, p }; }, spasi = () => { while (/\s/.test(s[i] || '')) i++; };
  const teks = () => { const a = i++; while (s[i] !== '"') { if (i >= s.length || s[i] === '\n') salah('tanda kutip penutup hilang', a); if (s[i] === '\\') i++; else if (s[i] < ' ') salah('ada tab atau karakter aneh di dalam teks'); i++; } i++; try { JSON.parse(s.slice(a, i)); } catch { salah('garis miring terbalik di teks ini tidak benar', a); } };
  const nilai = () => { spasi(); const c = s[i]; if (c === '"') return teks(); if (c === '{' || c === '[') { const tutup = c === '{' ? '}' : ']'; i++; spasi(); if (s[i] === tutup) { i++; return; } for (;;) { spasi(); if (s[i] === tutup) salah('koma berlebih sebelum ' + tutup); if (c === '{') { if (s[i] !== '"') salah('nama kolom harus diapit tanda kutip dua'); teks(); spasi(); if (s[i++] !== ':') salah('titik dua hilang setelah nama kolom', i - 1); } nilai(); spasi(); if (s[i] === ',') { i++; continue; } if (s[i] === tutup) { i++; return; } salah(i >= s.length ? `berkas berakhir sebelum ${tutup} ditutup` : `koma atau ${tutup} hilang`); } } const m = /^(true|false|null|-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?)(?![\w.])/.exec(s.slice(i, i + 40)); if (!m) salah(i >= s.length ? 'berkas berakhir terlalu cepat' : 'isian di sini tidak dikenal (teks harus diapit tanda kutip dua)'); i += m[0].length; };
  try { nilai(); spasi(); if (i < s.length) salah('ada tulisan lebih setelah JSON selesai'); return 'letaknya tidak diketahui'; } catch (e) { if (!e.m) throw e; const a = s.slice(0, e.p).split('\n'); return `baris ${a.length}, kolom ${a[a.length - 1].length + 1}: ${e.m}`; }
}

function periksa(teks, katalog, opsi = {}) {
  const adaBerkas = opsi.adaBerkas || (f => fs.existsSync(path.join(AKAR, f))), adaSuara = opsi.adaSuara || (() => false);
  const tolak = [], isi = [], ingat = [], catat = (ke, di, pesan, saran) => ke.push({ di: di || '(awal berkas)', pesan, ...(saran && { saran }) });
  const selesai = (rencana, generate) => ({ status: tolak.length ? 'ditolak' : generate && (generate.gambar.length || generate.latar.length || generate.suara.length) ? 'perlu-generate' : 'siap', tolak, isi, ingat, ...(tolak.length ? {} : { rencana, generate }) });
  let j; try { j = typeof teks === 'string' ? JSON.parse(teks.replace(/^\uFEFF/, '')) : structuredClone(teks); } catch { catat(tolak, '', 'JSON tidak bisa dibaca di ' + letakGalat(String(teks).replace(/^\uFEFF/, '')) + '.'); return selesai(); }
  if (!objekKah(j)) { catat(tolak, '', 'Isi berkas harus berupa satu objek { ... }.'); return selesai(); }
  if (/AIza[\w-]{20,}|"AQ\.[\w-]{20,}/.test(JSON.stringify(j))) { catat(tolak, '', 'Ada teks yang mirip kunci API di dalam JSON.', 'Hapus dari JSON. Kunci cukup di berkas kunci di luar proyek.'); return selesai(); }

  const kenal = (o, k, di) => Object.keys(o).forEach(x => { const boleh = KOLOM[k].split(' '); if (boleh.includes(x)) return; const m = dekat(x, boleh); if (m && kosong(o[m])) { o[m] = o[x]; catat(isi, `${di}${di && '.'}${x}`, `Dibaca sebagai "${m}".`); } else catat(ingat, `${di}${di && '.'}${x}`, 'Kolom ini belum dikenali, jadi diabaikan.'); delete o[x]; }) || (TEKS[k] || '').split(' ').forEach(x => { const v = o[x]; if (v === undefined || typeof v === 'string') return; if (typeof v === 'number') o[x] = String(v); else { if (v !== null) catat(ingat, `${di}${di && '.'}${x}`, 'Harus berupa teks, jadi dianggap kosong.'); delete o[x]; } });
  const pilih = (v, daftar, baku, di) => { if (kosong(v)) return baku; const s = slug(v), t = daftar.find(x => slug(x) === s); if (t) return t; const m = dekat(s, daftar); if (m) { catat(isi, di, `"${v}" dibaca sebagai "${m}".`); return m; } catat(ingat, di, `"${v}" belum ada penanganannya, dipakai "${baku}".`, 'Pilihan: ' + daftar.join(', ')); return baku; };
  const angka = (v, baku, min, maks, di) => { if (kosong(v)) return baku; const n = Number(typeof v === 'string' ? v.replace(',', '.') : v); if (!Number.isFinite(n)) { catat(ingat, di, `"${v}" bukan angka, dipakai ${baku}.`); return baku; } const b = Math.max(min, Math.min(maks, n)); if (b !== n) catat(ingat, di, `${n} di luar batas ${min} sampai ${maks}, dipakai ${b}.`); return b; };
  const bagian = (v, di) => { if (kosong(v)) return {}; if (objekKah(v)) return v; catat(ingat, di, 'Harus berupa { ... }, jadi dipakai isian baku.'); return {}; };
  const larik = (v, di) => { if (kosong(v)) return []; if (Array.isArray(v)) return v; catat(isi, di, 'Seharusnya daftar [ ... ]; dianggap daftar berisi satu.'); return [v]; };
  /** Emosi dari kata yang ditulis. Kata baru yang tidak mirip apa pun tetap dipakai dan digambar. */
  const emosi = (v, di) => { if (kosong(v)) return ''; const s = slug(v); if (EMOSI.includes(s)) return s; const m = EMOSI.find(e => (SAMA[e] || '').split(' ').includes(s)) || dekat(s, EMOSI); if (m) { catat(isi, di, `"${v}" dibaca sebagai "${m}".`); return m; } catat(ingat, di, `Emosi "${v}" belum ada, akan digambar sebagai emosi baru.`, 'Yang sudah dikenal: ' + EMOSI.join(', ')); return s || 'biasa'; };
  const tebakEmosi = (intonasi, ucap) => { const k = String(intonasi || '').toLowerCase().split(/[^a-z]+/), e = EMOSI.find(x => k.includes(x) || (SAMA[x] || '').split(' ').some(z => k.includes(z))); return e || (/\?!|!\?/.test(ucap) ? 'kaget' : 'biasa'); };

  kenal(j, '', '');
  if (!Array.isArray(j.adegan) || !j.adegan.length) { catat(tolak, 'adegan', kosong(j.adegan) || Array.isArray(j.adegan) ? 'Belum ada adegan.' : 'Adegan harus berupa daftar [ ... ].', 'Isi minimal satu adegan dengan dialog, objek, atau teks_layar.'); return selesai(); }
  const potongan = s => { const k = String(s).split(/[.!?\n]/)[0].trim().split(/\s+/); return k.slice(0, 7).join(' '); };
  if (kosong(j.judul)) { j.judul = kosong(j.cerita) ? 'Tanpa judul' : potongan(j.cerita); catat(isi, 'judul', `Diisi "${j.judul}"${kosong(j.cerita) ? '' : ' dari cerita'}.`); }
  if (kosong(j.id) || slug(j.id) !== j.id) { const lama = j.id; j.id = slug(kosong(j.id) ? j.judul : j.id) || 'cerita'; catat(isi, 'id', kosong(lama) ? `Diisi "${j.id}" dari judul.` : `Dirapikan menjadi "${j.id}" supaya aman untuk nama berkas.`); }
  if (kosong(j.cerita)) catat(ingat, 'cerita', 'Ringkasan cerita kosong. Video tetap bisa dibuat, tetapi maksudnya sulit dikoreksi.');
  const format = bagian(j.format, 'format'), gaya = bagian(j.gaya, 'gaya'), musik = typeof j.musik === 'string' ? { tema: j.musik } : bagian(j.musik, 'musik'), unggahan = bagian(j.unggahan, 'unggahan');
  kenal(format, 'format', 'format'); kenal(gaya, 'gaya', 'gaya'); kenal(musik, 'musik', 'musik'); kenal(unggahan, 'unggahan', 'unggahan');
  if (kosong(j.musik)) catat(isi, 'musik', 'Diisi tema "pasangan".'); if (kosong(j.format)) catat(isi, 'format', 'Diisi 1080 × 1920, 30 fps, paling lama 60 detik.');
  const hasil = { versi: 1, id: j.id, judul: String(j.judul), cerita: j.cerita || '', pesan: j.pesan || '', format: { lebar: angka(format.lebar, 1080, 360, 2160, 'format.lebar'), tinggi: angka(format.tinggi, 1920, 360, 3840, 'format.tinggi'), fps: angka(format.fps, 30, 12, 60, 'format.fps'), durasi_maks: angka(format.durasi_maks, 60, 5, 180, 'format.durasi_maks') },
    gaya: { gambar: gaya.gambar || 'kartun 2D', sumber_gambar: pilih(gaya.sumber_gambar, ['campur', 'gemini'], 'campur', 'gaya.sumber_gambar'), palet: larik(gaya.palet, 'gaya.palet').filter(x => /^#[\da-f]{6}$/i.test(x)), takarir: gaya.takarir !== false }, musik: { tema: pilih(musik.tema, MUSIK, 'pasangan', 'musik.tema'), volume: angka(musik.volume, .35, 0, 1, 'musik.volume') }, pemeran: {}, adegan: [], unggahan };
  if (!hasil.gaya.palet.length) hasil.gaya.palet = ['#0e7c86', '#062a2e', '#f5a524', '#cdebec'];

  // ---------- Mengenali objek ----------
  const cariStok = (daftar, nama) => { const s = slug(nama); return Object.keys(daftar).find(id => id === s || slug(daftar[id].nama) === s || (daftar[id].alias || []).some(a => slug(a) === s)); };
  const milik = {}; /* id → { id, nama, jenis, ciri, stok, baru } */ const pemeran = bagian(j.pemeran, 'pemeran'), kunciPemeran = Object.keys(pemeran), rusak = new Set();
  function daftarkan(nama, d, di, bicara) {
    const id = cariStok(katalog.objek, d.objek || nama) || slug(d.objek || nama); if (!id) { catat(tolak, di, 'Nama objek kosong atau tidak bisa dibaca.', 'Isi nama dengan huruf atau angka.'); return null; }
    if (milik[id]) { if (d.ciri && !milik[id].ciri) milik[id].ciri = d.ciri; if (bicara) hidupkan(milik[id], di); return milik[id]; }
    const stok = katalog.objek[id]; let jenis = stok ? stok.jenis : '';
    if (!stok) {
      const mirip = dekat(d.objek || nama, [...Object.keys(katalog.objek), ...kunciPemeran.filter(k => k !== nama)]), kenalkan = !kosong(d.jenis) || !kosong(d.ciri);
      if (mirip && !kenalkan) { if (!rusak.has(id)) catat(tolak, di, `"${nama}" tidak ada di library.`, `Maksudnya "${mirip}"? Kalau memang objek baru, beri "jenis" dan "ciri".`); rusak.add(id); return null; }
      jenis = kosong(d.jenis) ? '' : pilih(String(d.jenis).replace(/_/g, '-'), JENIS.map(x => x.replace('_', '-')), '', di + '.jenis').replace('-', '_');
      if (!jenis && bicara) { if (!rusak.has(id)) catat(tolak, di, `"${nama}" bicara, tetapi belum ada di library dan belum dijelaskan.`, `Tambahkan di pemeran: "${nama}": { "jenis": "orang | hewan | benda_hidup", "ciri": "seperti apa bentuknya" }.`); rusak.add(id); return null; }
      if (!jenis) { jenis = 'benda'; catat(isi, di, `"${nama}" dianggap benda biasa.`); }
      if (kosong(d.ciri)) { d.ciri = d.nama || nama; catat(ingat, di, `Ciri "${nama}" kosong, jadi bentuknya diserahkan ke Gemini.`, 'Isi "ciri" supaya hasilnya sesuai bayangan Anda.'); }
    }
    const o = milik[id] = { id, nama: d.nama || (stok ? stok.nama : nama), jenis, ciri: d.ciri || (stok && stok.ciri) || d.nama || (stok ? stok.nama : nama), stok, bicara: false }; if (bicara) hidupkan(o, di); return o;
  }
  function hidupkan(o, di) { o.bicara = true; if (o.jenis === 'benda') { o.jenis = 'benda_hidup'; o.dihidupkan = true; catat(isi, di, `"${o.nama}" bicara, jadi dibuatkan versi hidup yang punya wajah.`); } }
  kunciPemeran.forEach(k => { const d = pemeran[k] = typeof pemeran[k] === 'string' ? { objek: pemeran[k] } : bagian(pemeran[k], `pemeran.${k}`); kenal(d, 'pemeran', `pemeran.${k}`); if (!kosong(d.suara)) { d.suara = typeof d.suara === 'string' ? { nama: d.suara } : bagian(d.suara, `pemeran.${k}.suara`); kenal(d.suara, 'suara', `pemeran.${k}.suara`); } });
  const objekDari = (nama, d, di, bicara) => { const k = kunciPemeran.find(x => slug(x) === slug(nama)), p = k ? pemeran[k] : {}; return daftarkan(k || nama, { ...p, ...Object.fromEntries(['jenis', 'nama', 'ciri'].filter(x => !kosong(d[x])).map(x => [x, d[x]])) }, di, bicara); };

  // ---------- Suara ----------
  const terpakai = new Set(kunciPemeran.map(k => pemeran[k].suara && pemeran[k].suara.nama).filter(Boolean)), suaraMilik = {};
  function suara(nama, di) {
    const s = slug(nama); if (suaraMilik[s]) return suaraMilik[s]; const k = kunciPemeran.find(x => slug(x) === s), d = (k && pemeran[k].suara) || {}, id = cariStok(katalog.objek, (k && pemeran[k].objek) || nama), baku = opsi.suara && opsi.suara[NARATOR.includes(s) ? 'pembaca' : (katalog.objek[id] || {}).suara];
    let v = d.nama; if (!kosong(v) && !SUARA.includes(v)) { v = pilih(v, SUARA, '', `pemeran.${k}.suara.nama`); }
    const tb = !baku && TEBAK_SUARA.find(([r]) => r.test(String(nama).toLowerCase().replace(/[-_]/g, ' ')));
    if (kosong(v)) { v = (baku && baku[0]) || (tb && tb[1]) || SUARA.find(x => !terpakai.has(x)) || SUARA[0]; catat(isi, k ? `pemeran.${k}.suara` : di, `Suara "${nama}" diisi ${v}${baku ? ', sama seperti video sebelumnya' : tb ? ', ditebak dari namanya' : ', dipilih bebas. Dengarkan dulu hasilnya'}.`); }
    terpakai.add(v); return (suaraMilik[s] = { nama: v, gaya: d.gaya || (baku && baku[1]) || LAKON + (tb ? tb[2] : 'natural acting'), laju: angka(d.laju, (baku && baku[2]) || 1.12, .8, 1.4, 'suara.laju') });
  }

  // ---------- Adegan ----------
  const perlu = new Map(), butuh = (o, sudut, em, mulut, di) => { const k = [o.id, sudut, em, mulut].join('|'); if (!perlu.has(k)) perlu.set(k, { o, sudut, emosi: em, mulut, di: [] }); const x = perlu.get(k).di; if (!x.includes(di)) x.push(di); };
  const latarPerlu = new Map(), ucapan = [], idAdegan = new Set(); let latarLalu = null;
  const lamaUcap = s => Math.max(.7, String(s).replace(/<[^>]+>/g, '').length / 14.5); // detik, kira-kira
  j.adegan.forEach((a, n) => {
    const di = `adegan[${n}]`; if (!objekKah(a)) { catat(tolak, di, 'Adegan harus berupa { ... }.'); return; } kenal(a, 'adegan', di);
    const dialog = larik(a.dialog, di + '.dialog'), benda = larik(a.objek, di + '.objek'), tulisan = larik(a.teks_layar, di + '.teks_layar');
    if (!dialog.length && !benda.length && !tulisan.length) { catat(tolak, di, 'Adegan ini kosong.', 'Isi dialog, objek, atau teks_layar, atau hapus adegannya.'); return; }
    let id = slug(a.id || a.judul || `adegan-${n + 1}`) || `adegan-${n + 1}`; if (idAdegan.has(id)) { const b = id; for (let k = 2; idAdegan.has(id); k++) id = `${b}-${k}`; catat(isi, di + '.id', `"${b}" sudah dipakai, diganti "${id}".`); } idAdegan.add(id);

    // Latar: tulisan saja boleh, kosong berarti melanjutkan adegan sebelumnya
    let l = typeof a.latar === 'string' && a.latar.trim() ? { id: a.latar } : bagian(a.latar, di + '.latar'); kenal(l, 'latar', di + '.latar'); let lt;
    if (kosong(l.id) && kosong(l.nama)) { lt = latarLalu ? { ...latarLalu } : { id: 'polos', nama: 'Warna polos', waktu: 'siang', warna: hasil.gaya.palet[0] }; catat(isi, di + '.latar', latarLalu ? `Melanjutkan "${lt.nama}" dari adegan sebelumnya.` : 'Diisi warna polos.'); } else {
      const nama = l.id || l.nama, ada = cariStok(katalog.latar, nama), mirip = !ada && kosong(l.ciri) && dekat(nama, Object.keys(katalog.latar)), kode = ada || mirip; if (mirip) catat(isi, di + '.latar', `"${nama}" dibaca sebagai "${mirip}".`);
      const s = katalog.latar[kode]; lt = { id: kode || slug(nama), nama: l.nama || (s ? s.nama : nama), waktu: pilih(l.waktu, ['siang', 'malam', 'pagi', 'sore'], s ? s.waktu[0] : /malam/i.test(nama) ? 'malam' : 'siang', di + '.latar.waktu'), ...(l.warna && { warna: l.warna }), ...(l.ciri && { ciri: l.ciri }) };
      if (!s && kosong(l.ciri)) catat(ingat, di + '.latar', `Latar "${nama}" belum ada dan cirinya kosong, jadi suasananya diserahkan ke Gemini.`, 'Isi "ciri" supaya sesuai.');
    }
    { const s = katalog.latar[lt.id], punya = s && s.waktu.includes(lt.waktu) && (s.sumber === 'kode' ? hasil.gaya.sumber_gambar === 'campur' || lt.id === 'polos' : adaBerkas((s.gambar || {})[lt.waktu] || '')); if (!punya) { const k = lt.id + '|' + lt.waktu; if (!latarPerlu.has(k)) latarPerlu.set(k, { ...lt, stok: s, di: [] }); latarPerlu.get(k).di.push(id); } } latarLalu = lt;

    // Objek
    const susun = [], tempat = (nama, d, dd, bicara, tambahan) => { const o = objekDari(nama, d, dd, bicara); if (!o) return null; const x = { objek: o.id, pakai: slug(nama), ...(tambahan && { otomatis: true }), _d: d, _di: dd, _o: o }; susun.push(x); return x; };
    benda.forEach((b, k) => { const dd = `${di}.objek[${k}]`, d = typeof b === 'string' ? { pakai: b } : bagian(b, dd); kenal(d, 'objek', dd); if (kosong(d.pakai)) { catat(tolak, dd + '.pakai', 'Objek ini belum disebut namanya.', 'Contoh: "pakai": "dinda".'); return; } tempat(d.pakai, d, dd, dialog.some(q => objekKah(q) && slug(q.siapa || '') === slug(d.pakai))); });

    // Dialog
    const baris = []; let kini = .25;
    dialog.forEach((q, k) => {
      const dd = `${di}.dialog[${k}]`; if (!objekKah(q)) { catat(tolak, dd, 'Dialog harus berupa { "siapa": ..., "ucap": ... }.'); return; } kenal(q, 'dialog', dd); let ok = true;
      if (kosong(q.siapa)) { catat(tolak, dd + '.siapa', 'Belum disebut siapa yang bicara.', 'Isi nama pemeran, atau "narator".'); ok = false; } if (kosong(q.ucap)) { catat(tolak, dd + '.ucap', `Kalimat${kosong(q.siapa) ? '' : ` "${q.siapa}"`} kosong.`, 'Isi kalimatnya, atau hapus baris dialog ini.'); ok = false; } if (!ok) return;
      const nar = NARATOR.includes(slug(q.siapa)), luar = nar || q.di_luar_layar === true; let x = susun.find(z => z.pakai === slug(q.siapa));
      if (!x && !nar) { if (luar) { if (!objekDari(q.siapa, {}, dd + '.siapa', false)) return; } else { x = tempat(q.siapa, {}, dd + '.siapa', true, true); if (!x) return; catat(isi, dd, `"${q.siapa}" belum ditaruh di adegan, jadi ditambahkan otomatis.`); } }
      let em = emosi(q.emosi, dd + '.emosi'); if (!em) { em = tebakEmosi(q.intonasi, q.ucap); catat(isi, dd + '.emosi', `Diisi "${em}"${kosong(q.intonasi) ? '' : ' dari intonasi'}.`); }
      if (kosong(q.intonasi)) { q.intonasi = em === 'biasa' ? 'wajar, seperti ngobrol' : em; catat(isi, dd + '.intonasi', `Diisi "${q.intonasi}".`); }
      const v = suara(q.siapa, dd), jeda = angka(q.jeda_sebelum, k ? .16 : 0, 0, 5, dd + '.jeda_sebelum'), d = lamaUcap(q.ucap) / v.laju * 1.12; kini += jeda;
      const u = { siapa: slug(q.siapa), ucap: String(q.ucap).trim(), intonasi: q.intonasi, emosi: em, ...(luar && { di_luar_layar: true }), mulai: +kini.toFixed(2), kira_kira: +d.toFixed(2), suara: { ...v, gaya: `${v.gaya}, ${q.intonasi}` }, _sudut: q.sudut, _di: dd }; kini += d; baris.push(u); ucapan.push({ kunci: `${j.id}-${id}-${baris.length - 1}`, ucap: u.ucap, suara: [v.nama, u.suara.gaya, v.laju] });
    });
    // Letak, sudut, dan emosi yang kosong
    const tokoh = susun.filter(x => HIDUP.includes(x._o.jenis)), tanpaX = susun.filter(x => kosong(x._d.x));
    if (susun.length > 4) catat(ingat, di + '.objek', `${susun.length} objek dalam satu adegan bisa terasa sesak di layar HP.`);
    susun.forEach(x => {
      const d = x._d, dd = x._di, o = x._o, hidup = HIDUP.includes(o.jenis), urut = tanpaX.indexOf(x), ini = baris.filter(b => b.siapa === x.pakai && !b.di_luar_layar);
      x.x = angka(d.x, +((urut + 1) / (tanpaX.length + 1)).toFixed(2), -.2, 1.2, dd + '.x'); x.y = angka(d.y, hidup ? .82 : .78, -.2, 1.3, dd + '.y'); x.ukuran = angka(d.ukuran, 1, .1, 4, dd + '.ukuran'); x.lapis = angka(d.lapis, hidup ? 2 : 1, 0, 9, dd + '.lapis');
      x.sudut = pilih(d.sudut, SUDUT, 'depan', dd + '.sudut'); x.hadap = pilih(d.hadap, ['kiri', 'kanan'], tokoh.length > 1 && x.x > .5 ? 'kiri' : 'kanan', dd + '.hadap'); x.masuk = pilih(d.masuk, MASUK, 'diam', dd + '.masuk'); x.gerak = pilih(d.gerak, GERAK, hidup ? 'napas' : 'diam', dd + '.gerak');
      if (!x.otomatis && ['x', 'y'].some(k => kosong(d[k]))) catat(isi, dd, `Letak "${o.nama}" diisi x ${x.x}, y ${x.y}.`);
      if (hidup) { x.emosi = emosi(d.emosi, dd + '.emosi') || (ini[0] || {}).emosi || 'biasa'; const tampil = (s, e, m) => butuh(o, s, s === 'belakang' ? 'biasa' : e, s === 'belakang' ? 'tutup' : m, id); tampil(x.sudut, x.emosi, 'tutup'); ini.forEach(b => { b.sudut = pilih(b._sudut, SUDUT, x.sudut, b._di + '.sudut'); if (b.sudut === 'belakang') catat(ingat, b._di, `"${o.nama}" bicara membelakangi layar, jadi mulutnya tidak terlihat.`); tampil(b.sudut, b.emosi, 'tutup'); tampil(b.sudut, b.emosi, 'buka'); }); } else { if (!kosong(d.emosi)) catat(ingat, dd + '.emosi', `"${o.nama}" benda biasa, jadi emosinya diabaikan.`, 'Pakai "jenis": "benda_hidup" kalau benda ini punya wajah.'); butuh(o, x.sudut, 'biasa', 'tutup', id); }
      ['_d', '_di', '_o', 'pakai'].forEach(k => { if (k === 'pakai') x.siapa = x.pakai; delete x[k]; });
    });
    baris.forEach(b => { delete b._sudut; delete b._di; });

    // Teks, bunyi, transisi, dan durasi
    const auto = kosong(a.durasi) || a.durasi === 'auto', tdk = kini + .45, baca = tulisan.reduce((m, x) => Math.max(m, String((x && x.teks) || x || '').length / 14 + 1.2), 0), d0 = Math.max(baris.length ? tdk : 0, baca, baris.length ? 0 : 2); let durasi = auto ? +d0.toFixed(2) : angka(a.durasi, d0, .5, 60, di + '.durasi');
    if (auto && kosong(a.durasi)) catat(isi, di + '.durasi', `Diisi sekitar ${durasi.toFixed(1)} detik.`); if (!auto && baris.length && durasi < tdk) { catat(ingat, di + '.durasi', `${durasi} detik terlalu pendek untuk dialognya, dipanjangkan menjadi ${tdk.toFixed(1)} detik.`); durasi = +tdk.toFixed(2); }
    const tl = tulisan.flatMap((x, k) => { const dd = `${di}.teks_layar[${k}]`, d = typeof x === 'string' ? { teks: x } : bagian(x, dd); kenal(d, 'teks_layar', dd); if (kosong(d.teks)) { catat(tolak, dd + '.teks', 'Teks layar kosong.', 'Isi teksnya, atau hapus baris ini.'); return []; } const m = angka(d.mulai, .2, 0, durasi, dd + '.mulai'); return [{ teks: String(d.teks), letak: pilih(d.letak, LETAK, 'atas', dd + '.letak'), mulai: m, durasi: angka(d.durasi, +(durasi - m).toFixed(2), .3, 60, dd + '.durasi') }]; });
    const bn = larik(a.bunyi, di + '.bunyi').flatMap((x, k) => { const dd = `${di}.bunyi[${k}]`, d = typeof x === 'string' ? { nama: x } : bagian(x, dd); kenal(d, 'bunyi', dd); const nm = pilih(d.nama, BUNYI, '', dd + '.nama'); if (!nm) { if (kosong(d.nama)) catat(ingat, dd, 'Nama bunyi kosong, dilewati.'); return []; } const b = baris[d.dialog]; if (!kosong(d.dialog) && !b) catat(ingat, dd + '.dialog', `Tidak ada dialog nomor ${d.dialog}, bunyi dipasang di awal adegan.`); return [{ nama: nm, detik: b ? +(b.mulai + (d.saat === 'selesai' ? b.kira_kira : 0)).toFixed(2) : angka(d.detik, 0, 0, durasi, dd + '.detik') }]; });
    const akhir = n === j.adegan.length - 1, t = typeof a.transisi_keluar === 'string' ? { jenis: a.transisi_keluar } : bagian(a.transisi_keluar, di + '.transisi_keluar'); kenal(t, 'transisi', di + '.transisi_keluar'); const jt = akhir && kosong(t.jenis) ? 'potong' : pilih(t.jenis, TRANSISI, 'sapu-atas', di + '.transisi_keluar.jenis'); if (kosong(t.jenis) && !akhir) catat(isi, di + '.transisi_keluar', 'Diisi "sapu-atas".');
    const km = typeof a.kamera === 'string' ? { gerak: a.kamera } : bagian(a.kamera, di + '.kamera'); kenal(km, 'kamera', di + '.kamera');
    hasil.adegan.push({ id, judul: a.judul || id, durasi, durasi_ikut_suara: auto, latar: lt, kamera: { jarak: pilih(km.jarak, JARAK, 'sedang', di + '.kamera.jarak'), gerak: pilih(km.gerak, KAMERA, 'diam', di + '.kamera.gerak') }, objek: susun, dialog: baris, teks_layar: tl, bunyi: bn, transisi_keluar: { jenis: jt, durasi: jt === 'potong' ? 0 : angka(t.durasi, .24, .1, 2, di + '.transisi_keluar.durasi') } });
  });
  if (tolak.length) return selesai();
  hasil.durasi_total = +hasil.adegan.reduce((s, a) => s + a.durasi, 0).toFixed(1); if (hasil.durasi_total > hasil.format.durasi_maks) catat(ingat, 'format.durasi_maks', `Perkiraan ${hasil.durasi_total} detik, melewati batas ${hasil.format.durasi_maks} detik.`, 'Pendekkan dialog atau naikkan batasnya.');
  Object.values(milik).forEach(o => { hasil.pemeran[o.id] = { nama: o.nama, jenis: o.jenis, ciri: o.ciri, ...(o.bicara && { bicara: true }) }; });
  if (unggahan.tagar !== undefined) unggahan.tagar = larik(unggahan.tagar, 'unggahan.tagar').filter(x => typeof x === 'string' && x.trim()).map(x => '#' + x.trim().replace(/^#+/, '').replace(/\s+/g, ''));
  if (kosong(unggahan.teks)) catat(ingat, 'unggahan.teks', 'Teks postingan kosong. Suara AI wajib disebut buatan AI.'); else if (ucapan.length && !/\bAI\b/.test(unggahan.teks)) catat(ingat, 'unggahan.teks', 'Belum menyebut bahwa suaranya buatan AI.', 'Tambahkan, misalnya: (Suaranya dibuat dengan AI.)');

  // ---------- Daftar generate ----------
  const punya = (o, s, e, m) => { const st = o.stok; if (!st || o.dihidupkan) return false; const x = (st.sudut || {})[s]; if (!x) return false; if (Array.isArray(x)) return hasil.gaya.sumber_gambar === 'campur' && x.includes(e); const f = x[e] && (x[e][m] || (m === 'tutup' && typeof x[e] === 'string' && x[e])); if (f && !adaBerkas(f)) { catat(ingat, o.id, `Tercatat di katalog, tetapi berkas ${f} hilang. Akan dibuat ulang.`); return false; } return !!f; };
  const lembar = [], tambah = (o, sudut, panel, wajib, dipakai) => { for (let i = 0; i < panel.length; i += PANEL) { const q = panel.slice(i, i + PANEL), hidup = HIDUP.includes(o.jenis), no = lembar.filter(x => x.objek === o.id && x.sudut === sudut).length + 1, idL = `${o.id}-${sudut}${no > 1 ? '-' + no : ''}`, pertama = lembar.find(x => x.objek === o.id);
    const mirip = !o.stok && Object.keys(katalog.objek).find(k => (katalog.objek[k].ciri || '').split(/\W+/).filter(w => w.length > 5).some(w => o.ciri.includes(w) && !/living|sleeve|banknote|button/.test(w)) && katalog.objek[k].jenis === o.jenis);
    lembar.push({ id: idL, objek: o.id, nama: o.nama, jenis: o.jenis, sudut, prioritas: wajib ? 'dipakai' : 'melengkapi', panel: q.map(p => ({ ...p, simpan: `docs/promosi/studio/library/${o.id}/${sudut}-${p.emosi}${p.mulut === 'buka' ? '-buka' : ''}.png` })), acuan: o.stok && !o.dihidupkan ? { kode: o.stok.fungsi, berkas: o.stok.berkas } : pertama ? { lembar: pertama.id } : null, ...(mirip && !pertama && { mirip_di_library: mirip }), ...(dipakai && { dipakai_di: dipakai }),
      perintah: `Flat 2D cartoon, clean solid shapes, no outlines, no text. Character sheet of the same subject: ${o.ciri}. View: ${{ depan: 'front', serong: 'three-quarter, facing right', samping: 'side profile, facing right', belakang: 'back', atas: 'top-down' }[sudut]}. ${q.length} equal panels in ${q.length > 3 ? 2 : 1} row${q.length > 3 ? 's' : ''}, same size and position in each: ${q.map((p, k) => `${k + 1}) ${hidup && sudut !== 'belakang' ? `${EMOSI_GAMBAR[p.emosi] || p.emosi} expression, mouth ${p.mulut === 'buka' ? 'open as if talking' : 'closed'}` : 'neutral'}`).join('; ')}. Full subject visible, plain #ff00ff background.${o.stok || pertama ? ' Match the reference image exactly in shape, colours and proportions.' : ''}` }); } };
  const lengkap = (o, s) => { const muka = HIDUP.includes(o.jenis) && !['belakang', 'atas'].includes(s); return (muka ? SET_EMOSI : ['biasa']).flatMap(e => (muka && o.bicara ? ['tutup', 'buka'] : ['tutup']).map(m => ({ emosi: e, mulut: m }))); };
  const urutS = x => SUDUT.indexOf(x), tersimpan = new Set(), kurang = [...perlu.values()].filter(x => !punya(x.o, x.sudut, x.emosi, x.mulut));
  Object.values(milik).forEach(o => { [...new Set(kurang.filter(x => x.o === o).map(x => x.sudut))].sort((a, b) => urutS(a) - urutS(b)).forEach(s => { const q = kurang.filter(x => x.o === o && x.sudut === s), panel = q.map(x => ({ emosi: x.emosi, mulut: x.mulut })), ada = p => panel.some(z => z.emosi === p.emosi && z.mulut === p.mulut); /* harga per lembar sama, jadi panel sisa diisi emosi pelengkap */ lengkap(o, s).filter(p => !ada(p) && !punya(o, s, p.emosi, p.mulut)).slice(0, (PANEL - panel.length % PANEL) % PANEL).forEach(p => panel.push({ ...p, pelengkap: true })); panel.forEach(p => tersimpan.add([o.id, s, p.emosi, p.mulut].join('|'))); tambah(o, s, panel, true, [...new Set(q.flatMap(x => x.di))]); }); });
  Object.values(milik).forEach(o => { const hidup = HIDUP.includes(o.jenis); SET_SUDUT[hidup ? 'hidup' : 'benda'].forEach(s => { const q = lengkap(o, s).filter(p => !tersimpan.has([o.id, s, p.emosi, p.mulut].join('|')) && !punya(o, s, p.emosi, p.mulut)); if (q.length) tambah(o, s, q, false); }); });
  const latar = [...latarPerlu.values()].map(l => ({ id: `${l.id}-${l.waktu}`, latar: l.id, nama: l.nama, waktu: l.waktu, prioritas: 'dipakai', dipakai_di: [...new Set(l.di)], simpan: `docs/promosi/studio/library/latar/${l.id}-${l.waktu}.png`, acuan: l.stok && l.stok.sumber === 'kode' ? { kode: l.stok.fungsi, berkas: l.stok.berkas } : null, perintah: `Flat 2D cartoon background, vertical 9:16, no people, no text: ${l.ciri || l.nama}. Time of day: ${{ siang: 'daytime', malam: 'night', pagi: 'morning', sore: 'late afternoon' }[l.waktu]}. Keep the lower third simple so characters can stand there. Accent colours ${hasil.gaya.palet.join(', ')}.` }));
  const suaraBaru = ucapan.filter(u => !adaSuara(u)), paket = kemas(suaraBaru);
  const gambar = lembar, wajib = gambar.filter(x => x.prioritas === 'dipakai').length;
  return selesai(hasil, { id: hasil.id, ringkas: { gambar_dipakai: wajib + latar.length, gambar_melengkapi: gambar.length - wajib, perkiraan_dolar: +((wajib + latar.length) * HARGA).toFixed(2), perkiraan_dolar_semua: +((gambar.length + latar.length) * HARGA).toFixed(2), kalimat_baru: suaraBaru.length, kalimat_sudah_ada: ucapan.length - suaraBaru.length, permintaan_suara: paket }, gambar, latar, suara: suaraBaru });
}
/** Banyaknya permintaan suara, dikemas seperti sulih.py: paling banyak 12 kalimat dan dua suara sekali minta. */
function kemas(u) { const per = {}; u.forEach(x => (per[x.suara[0]] = (per[x.suara[0]] || 0) + 1)); const ikat = Object.entries(per).flatMap(([v, n]) => Array.from({ length: Math.ceil(n / 12) }, (_, i) => [v, Math.min(12, n - i * 12)])).sort((a, b) => b[1] - a[1]); let jml = 0; while (ikat.length) { const [v, n] = ikat.shift(), k = ikat.findIndex(z => n + z[1] <= 12 && z[0] !== v); if (k >= 0) ikat.splice(k, 1); jml++; } return jml; }
/** Nama berkas suara sama dengan tanda() di sulih.py, jadi kalimat lama dipakai lagi. */
const tandaSuara = (u, model = MODEL_SUARA) => { const s = JSON.stringify; return crypto.createHash('sha1').update(`[${s(model)}, ${s(u.ucap)}, [${s(u.suara[0])}, ${s(u.suara[1])}]]`).digest('hex').slice(0, 12); };
/** Suara pemeran dari video sebelumnya (pemeran.js). */
const suaraLama = () => { try { return new Function(fs.readFileSync(path.join(__dirname, '..', 'pemeran.js'), 'utf8') + '\nreturn SUARA;')(); } catch { return {}; } };

function cetak(h) {
  const tulis = (judul, q) => { if (q.length) console.log(`\n${judul} (${q.length})\n` + q.map(x => `  - ${x.di}: ${x.pesan}${x.saran ? `\n      ${x.saran}` : ''}`).join('\n')); };
  console.log({ ditolak: 'DITOLAK: ada data wajib yang harus diisi dulu.', 'perlu-generate': 'LOLOS, tetapi ada gambar atau suara yang harus dibuat dulu.', siap: 'SIAP dijadikan video.' }[h.status]);
  tulis('Wajib diperbaiki', h.tolak); tulis('Diisi otomatis', h.isi); tulis('Perlu diperhatikan', h.ingat); if (!h.generate) return; const r = h.generate.ringkas;
  console.log(`\nPerkiraan ${h.rencana.durasi_total} detik, ${h.rencana.adegan.length} adegan.`); const g = h.generate.gambar.filter(x => x.prioritas === 'dipakai');
  if (r.gambar_dipakai) console.log(`\nGambar yang harus dibuat untuk video ini (${r.gambar_dipakai} lembar)\n` + [...g.map(x => `  - ${x.nama}, ${x.sudut}: ${x.panel.filter(p => !p.pelengkap).map(p => p.emosi + (p.mulut === 'buka' ? ' (bicara)' : '')).join(', ')}${x.panel.some(p => p.pelengkap) ? `, plus ${x.panel.filter(p => p.pelengkap).length} pelengkap` : ''}${x.mirip_di_library ? `\n      Mirip yang sudah ada: ${x.mirip_di_library}` : ''}`), ...h.generate.latar.map(x => `  - Latar ${x.nama}, ${x.waktu}`)].join('\n'));
  console.log(`\nTambahan supaya library lengkap: ${r.gambar_melengkapi} lembar.\nPerkiraan biaya gambar: $${r.perkiraan_dolar} untuk video ini, $${r.perkiraan_dolar_semua} kalau sekalian dilengkapi (belum termasuk pengulangan).\nSuara: ${r.kalimat_baru} kalimat baru dalam ${r.permintaan_suara} permintaan, ${r.kalimat_sudah_ada} sudah ada.`);
}
module.exports = { periksa, tandaSuara, suaraLama, EMOSI, MUSIK, BUNYI, SUARA, AKAR };

if (require.main === module) {
  const arg = process.argv.slice(2), k = arg.indexOf('--keluar'), ke = k >= 0 ? arg.splice(k, 2)[1] : null, berkas = arg[0]; if (!berkas) { console.error('Pakai: node periksa.js <cerita.json> [--keluar folder]'); process.exit(2); }
  if (!fs.existsSync(berkas)) { console.error('Berkas tidak ditemukan: ' + berkas); process.exit(2); }
  const wav = process.env.SULIH_WAV || 'D:/alat-suara/wav', h = periksa(fs.readFileSync(berkas, 'utf8'), JSON.parse(fs.readFileSync(path.join(__dirname, 'katalog.json'), 'utf8')), { suara: suaraLama(), adaSuara: u => fs.existsSync(path.join(wav, tandaSuara(u) + '.wav')) }); cetak(h); if (h.status === 'ditolak') process.exit(1);
  const f = path.resolve(ke || path.join(__dirname, 'hasil', h.rencana.id)); fs.mkdirSync(f, { recursive: true }); fs.writeFileSync(path.join(f, 'rencana.json'), JSON.stringify(h.rencana, null, 2)); fs.writeFileSync(path.join(f, 'generate.json'), JSON.stringify(h.generate, null, 2)); console.log(`\nDisimpan di ${f}`);
}
