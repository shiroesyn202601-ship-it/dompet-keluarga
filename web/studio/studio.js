/**
 * Studio konten (web/studio.html), dibuka dari halaman admin dan khusus PC.
 *   - Video: JSON cerita → diperiksa (periksa.js) → digambar kode (stok.js, perender.js) → MP4 dibuat di browser ini. Tanpa biaya gambar.
 *   - Gambar: slide feed/story dari tokoh yang sama, diunduh sebagai JPG atau ZIP.
 *   - Suara tokoh: Gemini TTS gratis lewat bot (bot/Kode.gs → suaraAI_). Kunci API tersimpan di bot, tidak pernah sampai ke halaman ini.
 * Konten dan rekaman suara tersimpan di browser ini (IndexedDB 'dk_studio'), tidak dikirim ke mana pun.
 */
(async () => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { t, par, blok, BIASA } = HALUS.ALAT, { rata } = HALUS.CERITA, { JUDUL, kartu } = SIAP.ALAT, P = PERIKSA, A = SUARA_ALAT, salinan = x => JSON.parse(JSON.stringify(x));
  const ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { tumpuk: ik('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), konten: ik('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 5"/><circle cx="15.5" cy="8.5" r="1.3"/>'), kunci: ik('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>'), kembali: ik('<path d="M15 5l-7 7 7 7"/>'), urung: ik('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 016 6"/>'), ulang: ik('<path d="M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6"/>'), unduh: ik('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'), tambah: ik('<path d="M12 5v14M5 12h14"/>'), salin: ik('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), hapus: ik('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), main: ik('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'), jeda: ik('<path d="M8 5v14M16 5v14"/>'), geser: ik('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'), kiri: ik('<path d="M14 6l-6 6 6 6"/>'), kanan: ik('<path d="M10 6l6 6-6 6"/>'), mik: ik('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'), unggah: ik('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'), suara: ik('<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6"/>') };
  const kabar = s => { const k = $('#kabar'); k.textContent = s; k.hidden = false; clearTimeout(kabar.t); kabar.t = setTimeout(() => (k.hidden = true), 3200); };
  const unduh = (blob, nama) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  const slug = s => String(s || 'konten').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'konten', huruf1 = s => s[0].toUpperCase() + s.slice(1).replace(/[-_]/g, ' ');
  const opsi = (daftar, kini) => daftar.map(x => { const [v, n] = Array.isArray(x) ? x : [x, huruf1(x)]; return `<option value="${aman(v)}" ${v === kini ? 'selected' : ''}>${aman(n)}</option>`; }).join('');

  // ---------- Simpanan di browser ini ----------
  const db = await new Promise((ok, gagal) => { const r = indexedDB.open('dk_studio', 1); r.onupgradeneeded = () => { r.result.createObjectStore('karya', { keyPath: 'id' }); r.result.createObjectStore('suara', { keyPath: 'kunci' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); }).catch(() => null);
  const simpanan = (toko, cara, ...isi) => new Promise((ok, gagal) => { if (!db) return ok(cara === 'getAll' ? [] : undefined); const r = db.transaction(toko, cara.startsWith('get') ? 'readonly' : 'readwrite').objectStore(toko)[cara](...isi); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
  let karya = await simpanan('karya', 'getAll'), ini = null; // ini: konten yang sedang dibuka { id, jenis, nama, isi, diubah }
  const tulisStatus = s => { const x = $('#tersimpan'); if (x) x.textContent = s; };
  function simpan() { if (!ini) return; ini.diubah = Date.now(); tulisStatus('Menyimpan…'); clearTimeout(simpan.t); const x = ini; simpan.t = setTimeout(() => simpanSekarang(x), 500); }
  async function simpanSekarang(x) { clearTimeout(simpan.t); if (!x) return; try { await simpanan('karya', 'put', salinan(x)); tulisStatus(db ? 'Tersimpan di browser ini' : 'Browser ini tidak bisa menyimpan'); } catch (e) { tulisStatus('Gagal menyimpan'); } }
  addEventListener('pagehide', () => { if (ini) simpanSekarang(ini); });

  // ---------- Bot ----------
  let kunci = null, galatKunci = '';
  async function api(isi) {
    if (GOOGLE.segarkanKalauPerlu) await GOOGLE.segarkanKalauPerlu(); const token = GOOGLE.token(); if (!token) { mintaMasuk(); throw Object.assign(Error('Sesi login sudah habis. Masuk lagi, lalu ulangi.'), { sesi: true }); }
    let j; try { j = await (await fetch(KONFIG.bayar.urlBot + '?api=1', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, ...isi }) })).json(); } catch (e) { throw Error('Tidak bisa terhubung ke bot. Periksa koneksi internet, lalu coba lagi.'); }
    if (j.galat) { if (/sesi login/i.test(j.galat)) mintaMasuk(); throw Error(j.galat === 'Aksi tidak dikenal.' ? 'Bot belum diperbarui. Tunggu beberapa menit setelah pembaruan, lalu coba lagi.' : j.galat); } if (j.kunci) kunci = j.kunci; return j;
  }
  const muatKunci = async () => { try { await api({ aksi: 'kunciAI' }); galatKunci = ''; } catch (e) { galatKunci = e.message; } if (layar === 'kunci') gambarKunci(); };
  const mintaMasuk = () => dialog(`<h1 id="jb">Masuk lagi</h1><p class="muted">Sesi login admin sudah habis. Pekerjaan Anda di sini tidak hilang.</p>`, 'Masuk dengan Google', async () => { await GOOGLE.masuk(false); muatKunci(); });

  // ---------- Dialog ----------
  /** Kotak dialog dengan satu tombol utama. kerja boleh lama; kalau melempar galat, pesannya tampil di dalam kotak; kalau mengembalikan 'tetap', kotaknya tidak ditutup. */
  function dialog(isi, tombol, kerja, siap) {
    const d = $('#kotak'); d.innerHTML = `<form method="dialog">${isi}<div class="kaki"><span id="b-status" role="status"></span><button type="button" class="btn" data-tutup>${tombol ? 'Batal' : 'Tutup'}</button>${tombol ? `<button class="btn utama" id="b-kerja">${tombol}</button>` : ''}</div></form>`;
    d.firstChild.onsubmit = async e => { e.preventDefault(); const b = $('#b-kerja'), s = $('#b-status'); if (!b || b.disabled) return; b.disabled = true; s.className = ''; try { if (await kerja(x => { if (s.isConnected) s.textContent = x; }) !== 'tetap' && b.isConnected) d.close(); } catch (g0) { if (s.isConnected) { s.className = 'galat'; s.textContent = g0.message; b.disabled = false; } else kabar(g0.message); } };
    if (!d.open) d.showModal(); if (siap) siap(d); const f = d.querySelector('textarea, input:not([type=file])'); if (f) f.focus();
  }
  const yakin = (judul, teks, tombol, kerja) => dialog(`<h1 id="jb">${aman(judul)}</h1><p class="muted">${aman(teks)}</p>`, tombol, kerja);
  const berkasTeks = terima => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = terima; i.onchange = () => ok(i.files[0] || null); i.click(); });

  // ---------- Pustaka gambar ----------
  const KATALOG = await (await fetch('studio/katalog.json')).json(), HIDUP = P.HIDUP, objekKatalog = id => KATALOG.objek[id], namaObjek = id => (objekKatalog(id) || { nama: id }).nama;
  const denganPena = (c, w, h, f) => { const lama = g; c.width = w; c.height = h; g = c.getContext('2d'); g.save(); try { f(); } catch (e) { console.warn(e); } g.restore(); g = lama; };
  /** Letak dan ukuran asli tiap benda, supaya yang kecil pun tampil penuh di gambar kecilnya. */
  const ukuranBenda = new Map();
  function ukurBenda(id) {
    if (ukuranBenda.has(id)) return ukuranBenda.get(id); const c = document.createElement('canvas'), n = 200; let u = [-200, -400, 400, 400];
    denganPena(c, n, n, () => { g.translate(100, 150); g.scale(.12, .12); STOK.objek[id]('depan', { rasa: 'biasa', mulut: 0, t: 1 }); }); const d = c.getContext('2d').getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 60) { const x = k % n, y = (k / n) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 >= x0) u = [(x0 - 100) / .12, (y0 - 150) / .12, (x1 - x0 + 1) / .12, (y1 - y0 + 1) / .12]; ukuranBenda.set(id, u); return u;
  }
  /** Gambar kecil satu objek: orang tampil sebatas dada, benda tampil utuh. */
  const cuplikObjek = (c, id, sudut = 'depan', rasa = 'biasa') => { const orangKah = STOK.orang.includes(id), u = orangKah ? null : ukurBenda(id); denganPena(c, 160, 150, () => { if (orangKah) { g.translate(80, 224); g.scale(.4, .4); } else { const k = Math.min(116 / u[2], 112 / u[3], 1.4); g.translate(80 - (u[0] + u[2] / 2) * k, 77 - (u[1] + u[3] / 2) * k); g.scale(k, k); } STOK.objek[id](sudut, { rasa, mulut: 0, t: 1 }); }); };
  const cuplikLatar = (c, l) => denganPena(c, 135, 240, () => { g.scale(.125, .125); STOK.latar[l.id](1, l); });
  function pilihGambar(judul, butir, lukis, kini, ok) {
    dialog(`<h1 id="jb">${judul}</h1><div class="kisi besar">${butir.map(([k, n]) => `<button type="button" data-pilih="${aman(k)}" aria-pressed="${k === kini}"><canvas></canvas><span>${aman(n)}</span></button>`).join('')}</div>`, '', null, d => d.querySelectorAll('[data-pilih]').forEach(b => { lukis(b.firstChild, b.dataset.pilih); b.onclick = () => { d.close(); ok(b.dataset.pilih); }; }));
  }

  // ---------- Studio gambar: menggambar slide ----------
  const TOKOH = { dinda: 'Dinda', raka: 'Raka', ibu: 'Ibu', bapak: 'Bapak', nina: 'Nina', sri: 'Bu Sri', teman: 'Teman', penyiar: 'Penyiar', reporter: 'Reporter', host: 'Pembawa acara', pembela: 'Pengacara', dompet: 'Dompet', kopi: 'Kopi', paket: 'Paket', helm: 'Helm', uang: 'Uang' };
  const RASA_BENDA = ['biasa', 'senang', 'sedih', 'marah', 'kaget'], rasaUntuk = k => (SIAPA[k] ? P.EMOSI : RASA_BENDA);
  const TANGAN = { santai: ['Santai', null, null], lambai: ['Melambai', null, [90, -190]], tunjuk: ['Menunjuk', null, [170, -70]], angkat: ['Angkat tangan', [-80, -230], [80, -230]], pipi: ['Pegang pipi', [40, -110], [-40, -110]], dada: ['Di dada', [110, 90], [-110, 110]], pinggang: ['Tolak pinggang', [20, 170], [-20, 170]] };
  const TEMA = { toska: ['#0e7c86', '#ffffff', '#ffe0a0'], tua: ['#0b4f55', '#fff3dc', '#ffc65c'], emas: ['#f5a524', '#062a2e', '#0b4f55'], muda: ['#cdebec', '#062a2e', '#0b5f67'], hijau: ['#1f7a5c', '#ffffff', '#ffe0a0'] }, NAMATEMA = { toska: 'Toska', tua: 'Toska tua', emas: 'Kuning emas', muda: 'Toska muda', hijau: 'Hijau' };
  const JENIS = { sampul: 'Sampul', rumus: 'Rumus', tabel: 'Tabel', daftar: 'Daftar', obrolan: 'Obrolan', penutup: 'Penutup' };
  const lukisTokoh = s => { const [, ki, ka] = TANGAN[s.tangan || 'santai'], o = { t: .5, rasa: s.rasa, lirik: s.lirik || 0, ...(ki && { kiri: ki }), ...(ka && { kanan: ka }) }; if (SIAPA[s.tokoh]) orang(s.x, s.y, s.sk, s.tokoh, o); else if (s.tokoh === 'dompet') dompet(s.x, s.y - 230 * s.sk, s.sk * 1.15, o); else benda(s.tokoh, s.x, s.y - 230 * s.sk, s.sk * 1.35, { ...o, senang: s.rasa === 'senang', jahat: s.rasa === 'marah' }); };
  function isiSlide(s) {
    const [, teks, aksen] = TEMA[s.tema], baris = (s.baris || '').split('\n').filter(Boolean);
    if (s.tokoh) lukisTokoh(s); if (s.label) t(s.label, 80, 126, JUDUL(44, 600), aksen);
    const px = { sampul: 132, penutup: 116 }[s.jenis] || 92, y = par(s.judul || '', 76, 136 + px, 930, JUDUL(px), px * 1.02, teks) - 20; let dasar = 0;
    if (s.jenis === 'rumus') { dasar = y + 520; kartu(y, 520); const [a, b, c] = baris, m = z => { g.font = JUDUL(80); return Math.min(80, 80 * 860 / g.measureText(z).width); }; if (a) t(a, 540, y + 128, JUDUL(m(a)), '#062a2e', 'center'); g.fillStyle = '#0e7c86'; g.fillRect(150, y + 176, 780, 12); if (b) t(b, 540, y + 290, JUDUL(m(b)), '#062a2e', 'center'); if (c) t(c, 540, y + 450, JUDUL(m(c)), '#0e7c86', 'center'); }
    if ((s.jenis === 'tabel' || s.jenis === 'daftar') && baris.length) { const akhir = s.kecil ? 1130 : 1290, h = Math.min(s.jenis === 'tabel' ? 200 : 230, (akhir - y) / baris.length); kartu(y, h * baris.length); dasar = y + h * baris.length; baris.forEach((b, i) => { if (i) { g.fillStyle = '#dcebec'; g.fillRect(100, y + i * h, 880, 3); } const q = y + i * h + h / 2 + 17; if (s.jenis === 'tabel') { const [l, r] = b.split('|').map(z => z.trim()); t(l, 104, q, BIASA(48, 700), '#062a2e'); if (r) t(r, 976, q, JUDUL(54), '#0e7c86', 'right'); } else { t(String(i + 1), 104, q + 6, JUDUL(64), '#0e7c86'); g.font = BIASA(46, 600); const n = rata(b, 760); n.forEach((z, k) => t(z, 190, q - (n.length - 1) * 29 + k * 58, BIASA(46, 600), '#062a2e')); } }); }
    if (s.jenis === 'obrolan') { let q = y; baris.forEach(b => { const aku = b.startsWith('>'), isi = b.replace(/^>\s*/, ''); g.font = BIASA(52, 600); const n = rata(isi, 680), w = Math.max(...n.map(z => g.measureText(z).width)) + 76, h = n.length * 66 + 48; blok(aku ? 1010 - w : 70, q, w, h, 32, aku ? '#ffc65c' : '#fff'); n.forEach((z, k) => t(z, (aku ? 1010 - w : 70) + 38, q + 70 + k * 66, BIASA(52, 600), '#062a2e')); q += h + 24; }); }
    if (s.kecil) { const q = ['penutup', 'sampul'].includes(s.jenis) ? y + 24 : Math.min(1206, dasar + 92); par(s.kecil, 80, q, 900, BIASA(46, 600), 62, teks); }
  }
  const UK = { feed: 1350, story: 1920 };
  const kanvas = (c, s, lebar, uk = 'feed') => denganPena(c, lebar, Math.round(lebar * UK[uk] / 1080), () => { const k = lebar / 1080; g.scale(k, k); g.fillStyle = TEMA[s.tema][0]; g.fillRect(0, 0, 1080, UK[uk]); g.translate(0, (UK[uk] - 1350) / 2); isiSlide(s); });
  const cuplik = (c, s, badan) => denganPena(c, 160, badan ? 170 : 150, () => { const o = SIAPA[s.tokoh]; lukisTokoh({ lirik: 0, ...s, x: 80, y: o ? (badan ? 205 : 232) : 190, sk: o ? (badan ? .3 : .42) : badan ? .3 : .34 }); });
  const contohSlide = () => [
    { jenis: 'sampul', tema: 'emas', label: 'Hitung sebentar', judul: 'Paylater "cuma" 2,5%. Yakin?', kecil: '', tokoh: 'raka', rasa: 'kaget', tangan: 'pipi', lirik: 0, x: 540, y: 1290, sk: 1.35 },
    { jenis: 'rumus', tema: 'emas', label: '6 × Rp230.000 = Rp1.380.000', judul: 'Selisihnya berapa persen?', baris: 'Rp180.000 × 100\nRp1.200.000\n= 15% lebih mahal', kecil: 'Rp180.000 itu selisih dari harga kasir Rp1.200.000.' },
    { jenis: 'tabel', tema: 'emas', label: 'Selisihnya bisa jadi', judul: 'Rp180.000 itu banyak', baris: 'Beras 5 kg | 75.000\nBensin motor | 55.000\nToken listrik | 50.000', kecil: 'Harga contoh, ganti sesuai kotamu.' },
    { jenis: 'obrolan', tema: 'emas', label: 'Percakapan semalam', judul: 'Dompet mulai curiga', baris: 'Kok sisa segini?\n> Kan cuma nyicil\nCicilan keberapa?\n> ...yang ketujuh' },
    { jenis: 'daftar', tema: 'emas', label: 'Sebelum klik bayar', judul: 'Cek tiga hal ini', baris: 'Kali berapa cicilannya, lalu jumlahkan.\nBandingkan dengan harga tunai.\nMasih mau? Beli dengan tenang.' },
    { jenis: 'penutup', tema: 'emas', label: '', judul: 'Cicilan apa yang bikin kamu kaget?', kecil: 'Tulis barangnya saja.', tokoh: 'dinda', rasa: 'senang', tangan: 'lambai', lirik: 0, x: 540, y: 1340, sk: 1.15 }];

  // ---------- Keadaan bersama ----------
  let layar = 'daftar', ke = 0, tabSifat = 'isi', lalu = [], nanti = [];
  const foto = () => JSON.stringify([ini.isi, ke]), catat = () => { lalu.push(foto()); if (lalu.length > 80) lalu.shift(); nanti = []; tombolUrung(); };
  const tombolUrung = () => { if ($('#urung')) { $('#urung').disabled = !lalu.length; $('#ulang').disabled = !nanti.length; } };
  const mundur = (a, b) => { if (!a.length) return; b.push(foto()); [ini.isi, ke] = JSON.parse(a.pop()); simpan(); if (layar === 'gambar') gambarStudio(); else { hentikan(); hitung(); panelVideo(); } tombolUrung(); };
  let ketik = 0; const catatKetikan = () => { if (Date.now() - ketik > 900) catat(); ketik = Date.now(); };
  const atas = tengah => `<header class="atas"><button class="ikon" data-ke="daftar" aria-label="Kembali ke daftar" title="Kembali">${I.kembali}</button><input class="nama" id="nama" aria-label="Nama konten" maxlength="80" value="${aman(ini.nama)}"><small class="muted" id="tersimpan">Tersimpan di browser ini</small><div class="tengah"><button class="ikon" id="urung" title="Urungkan (Ctrl+Z)" aria-label="Urungkan">${I.urung}</button><button class="ikon" id="ulang" title="Ulangi (Ctrl+Y)" aria-label="Ulangi">${I.ulang}</button> ${tengah}</div><button class="btn utama" data-unduh aria-haspopup="true">${I.unduh}Unduh</button><div class="menu" id="menu" hidden></div></header>`;

  // ---------- Daftar konten ----------
  const admin = (aktif, isi) => KERANGKA(aktif === 'daftar' ? 'konten' : aktif, isi);
  let saring = 'Semua'; const kapan = w => new Date(w).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const coba = (f, lain) => { try { return f(); } catch (e) { console.warn(e); return lain; } };
  const menit = d => `${Math.floor(Math.round(d) / 60)}:${String(Math.round(d) % 60).padStart(2, '0')}`;
  /** Menggambar sampul video ke kanvas c; hasilnya perkiraan durasi (tanpa rekaman suara). */
  function sampulVideo(c, isi, lebar = 420) { const h = coba(() => P.periksa(JSON.stringify(isi), KATALOG, { suara: SUARA })); if (!h || !h.rencana || kurangGambar(h).length) return; const besar = document.createElement('canvas'); h.rencana.gaya.takarir = false; let d = 0; denganPena(besar, 1080, 1920, () => { d = PERENDER.siapkan(h.rencana); PERENDER.lukis(1.2); }); c.width = lebar; c.height = lebar * 1.25; c.getContext('2d').drawImage(besar, 0, 210, 1080, 1350, 0, 0, lebar, lebar * 1.25); return d; }
  function gambarDaftar() {
    ini = null; karya.sort((a, b) => b.diubah - a.diubah); const tampil = karya.filter(x => saring === 'Semua' || (saring === 'Video') === (x.jenis === 'video'));
    $('#layar').innerHTML = admin('daftar', `<div class="kepala"><div><small>Video dari JSON cerita dan gambar slide</small><h1>Buat konten</h1></div><button class="btn utama" data-baru>${I.tambah}Konten baru</button></div>
      ${karya.length ? `<div class="alat"><div class="pilih">${['Semua', 'Video', 'Gambar'].map(x => `<button data-saring="${x}" aria-pressed="${x === saring}">${x}</button>`).join('')}</div><input id="cari" class="isian" type="search" placeholder="Cari judul" aria-label="Cari judul"></div>
      <div class="galeri">${tampil.map(x => `<div class="karya" data-nama="${aman(x.nama.toLowerCase())}"><button data-karya="${aman(x.id)}"><span class="sampul ${x.jenis}"><canvas width="420" height="525"></canvas>${x.jenis === 'video' ? `<i class="putar-besar">${I.main}</i><em></em>` : `<em>${I.tumpuk}${x.isi.slide.length}</em>`}</span><b>${aman(x.nama)}</b><small>${x.jenis === 'video' ? 'Video' : `Gambar, ${x.isi.slide.length} slide`}<br>${kapan(x.diubah)}</small></button><div class="aksi"><button class="ikon" data-ganda="${aman(x.id)}" title="Gandakan" aria-label="Gandakan ${aman(x.nama)}">${I.salin}</button><button class="ikon" data-buang="${aman(x.id)}" title="Hapus" aria-label="Hapus ${aman(x.nama)}">${I.hapus}</button></div></div>`).join('') || '<p class="muted">Belum ada yang jenis ini.</p>'}</div>`
      : `<div class="hampa"><h2>Mulai dari JSON cerita</h2><p class="muted">Tempel JSON berisi cerita, dialog, dan adegannya. Video disusun otomatis, lalu Anda tinggal mengoreksi. Belum punya JSON? Buka contohnya dan ubah isinya.</p><div style="display:flex;gap:10px"><button class="btn utama" data-baru>Tempel JSON</button><button class="btn" data-contoh>Buka contoh video</button></div></div>`}`);
    tampil.forEach((x, i) => { const c = $$('.karya canvas')[i]; if (x.jenis === 'video') { const kira = sampulVideo(c, x.isi), d = x.durasi || kira; if (d) c.parentNode.querySelector('em').textContent = menit(d); } else kanvas(c, x.isi.slide[0], 420); });
  }
  async function buka(x) { hentikan(); ini = salinan(x); ke = 0; lalu = []; nanti = []; if (ini.jenis === 'video') { rapikan(ini.isi); await muatKlip(); } tabSifat = ini.jenis === 'video' ? 'adegan' : 'isi'; pilihan = 0; pindah(ini.jenis); }
  async function tambahKarya(jenis, nama, isi) { const x = { id: crypto.randomUUID(), jenis, nama, isi, diubah: Date.now() }; await simpanan('karya', 'put', x); karya.push(x); return x; }

  // ---------- Konten baru ----------
  let bentukBaru = 'video', caraBaru = 'json', teksBaru = '';
  const CARA = { video: [['json', 'Dari JSON', 'Tempel atau pilih berkas.'], ['contoh', 'Dari contoh', 'Cerita lengkap, tinggal diubah.'], ['kosong', 'Mulai kosong', 'Susun adegan sendiri.']], gambar: [['contoh', 'Dari contoh', 'Enam slide siap ubah.'], ['kosong', 'Mulai kosong', 'Satu slide kosong.']] };
  const ambilContoh = async () => (await fetch('studio/contoh.json')).json(), videoKosong = () => ({ judul: 'Video baru', cerita: '', musik: { tema: 'pasangan' }, pemeran: {}, adegan: [{ latar: { id: 'ruang-tamu' }, objek: [{ pakai: 'dinda' }], dialog: [{ siapa: 'dinda', ucap: 'Tulis kalimatnya di sini.', emosi: 'senang' }], teks_layar: [], bunyi: [] }], unggahan: { teks: '' } });
  function dialogBaru() {
    if (!CARA[bentukBaru].some(x => x[0] === caraBaru)) caraBaru = CARA[bentukBaru][0][0];
    dialog(`<h1 id="jb" style="font-size:22px">Konten baru</h1><div class="pilih" style="justify-self:start">${[['video', 'Video'], ['gambar', 'Gambar']].map(([k, n]) => `<button type="button" data-bentuk="${k}" aria-pressed="${k === bentukBaru}">${n}</button>`).join('')}</div>
      <div class="cara" style="grid-template-columns:repeat(${CARA[bentukBaru].length},1fr)">${CARA[bentukBaru].map(([k, n, p]) => `<button type="button" data-cara="${k}" aria-pressed="${k === caraBaru}">${n}<small>${p}</small></button>`).join('')}</div>
      ${caraBaru === 'json' ? `<label class="kolom">JSON cerita<textarea class="isian" id="b-json" rows="12" spellcheck="false" placeholder='{ "judul": "…", "adegan": [ { "dialog": [ { "siapa": "dinda", "ucap": "…" } ] } ] }'>${aman(teksBaru)}</textarea></label><div style="display:flex;gap:10px"><button type="button" class="btn kecil-btn" id="b-berkas">${I.unggah}Pilih berkas</button><button type="button" class="btn kecil-btn" id="b-contoh">Isi dengan contoh</button></div><div class="pesan" id="b-pesan"></div>` : ''}`,
    caraBaru === 'json' ? 'Susun video' : 'Buka studio', async () => {
      let x; if (bentukBaru === 'gambar') x = await tambahKarya('gambar', caraBaru === 'contoh' ? 'Harga asli paylater' : 'Gambar baru', { uk: 'feed', teks: '', slide: caraBaru === 'contoh' ? contohSlide() : [{ jenis: 'sampul', tema: 'toska', label: '', judul: 'Tulis judulmu', tokoh: '', kecil: '' }] });
      else if (caraBaru === 'json') { const h = P.periksa(teksBaru, KATALOG, { suara: SUARA }); if (h.status === 'ditolak') { $('#b-pesan').innerHTML = pesan(h.tolak.slice(0, 8), 'tolak'); throw Error(`${h.tolak.length} hal harus diperbaiki dulu.`); } x = await tambahKarya('video', h.rencana.judul, JSON.parse(teksBaru.replace(/^\uFEFF/, ''))); teksBaru = ''; }
      else { const j = caraBaru === 'contoh' ? await ambilContoh() : videoKosong(); x = await tambahKarya('video', j.judul, j); }
      await buka(x);
    }, d => { const f = d.querySelector('#b-json'); if (!f) return; f.oninput = () => { teksBaru = f.value; }; d.querySelector('#b-berkas').onclick = async () => { const b = await berkasTeks('.json,application/json,.txt'); if (b) f.value = teksBaru = await b.text(); }; d.querySelector('#b-contoh').onclick = async () => { f.value = teksBaru = JSON.stringify(await ambilContoh(), null, 2); }; });
  }
  const pesan = (q, jenis) => q.map(x => `<div class="${jenis}">${aman(x.pesan)}${x.saran ? ` ${aman(x.saran)}` : ''}<small>${aman(x.di)}</small></div>`).join('');

  // ---------- Studio gambar ----------
  const S = () => ini.isi.slide[ke];
  function studio() {
    $('#layar').innerHTML = `<div class="studio">${atas('<span class="pilih"><button data-uk="feed">Feed 4:5</button><button data-uk="story">Story 9:16</button></span>')}<div class="kerja"><div class="rel" id="rel" aria-label="Daftar slide"></div><div class="panggung" id="panggung"><div class="lembar" id="lembar"><canvas></canvas><div class="bingkai" id="bingkai" title="Geser tokoh"><i title="Ubah ukuran"></i></div></div><div class="bawah"><button class="ikon" data-slide="salin" title="Gandakan slide" aria-label="Gandakan slide">${I.salin}</button><button class="ikon" data-slide="hapus" title="Hapus slide" aria-label="Hapus slide">${I.hapus}</button></div></div><aside class="sifat" id="sifat"></aside></div></div>`; gambarStudio();
  }
  const gambarRel = () => { $('#rel').innerHTML = ini.isi.slide.map((s, i) => `<button class="kecil" draggable="true" data-i="${i}" aria-current="${i === ke}" aria-label="Slide ${i + 1}"><canvas></canvas><span>${i + 1}</span></button>`).join('') + `<button class="btn" data-slide="tambah">${I.tambah}Slide</button>`; $$('.kecil canvas').forEach((c, i) => kanvas(c, ini.isi.slide[i], 240, ini.isi.uk)); };
  function gambarLembar() {
    const p = $('#panggung'), l = $('#lembar'), s = S(), uk = ini.isi.uk, tg = p.clientHeight - 92, lb = Math.max(120, Math.min(p.clientWidth - 48, tg * 1080 / UK[uk])), k = lb / 1080, dy = (UK[uk] - 1350) / 2; l.style.width = lb + 'px'; l.style.height = lb * UK[uk] / 1080 + 'px'; kanvas(l.firstChild, s, Math.round(lb * Math.min(2, devicePixelRatio || 1)), uk);
    const b = $('#bingkai'); b.hidden = !s.tokoh; if (s.tokoh) { const a = Math.max(0, s.y + dy - 595 * s.sk), z = Math.min(UK[uk], SIAPA[s.tokoh] ? UK[uk] : s.y + dy + 60 * s.sk); Object.assign(b.style, { left: (s.x - 200 * s.sk) * k + 'px', width: 400 * s.sk * k + 'px', top: a * k + 'px', height: (z - a) * k + 'px' }); }
  }
  function gambarSifat() {
    const s = S(), bidang = (id, n, r = 1) => `<label class="kolom">${n}<textarea class="isian" data-f="${id}" rows="${r}">${aman(s[id] || '')}</textarea></label>`;
    const Tb = { isi: () => `<div class="grup"><h3>Jenis slide</h3><div class="kisi jenis">${Object.entries(JENIS).map(([k, n]) => `<button data-jenis="${k}" aria-pressed="${k === s.jenis}"><canvas></canvas>${n}</button>`).join('')}</div>${bidang('label', 'Tulisan kecil di atas')}${bidang('judul', 'Judul', 2)}${{ rumus: bidang('baris', 'Isi rumus: atas, bawah, hasil', 3), tabel: bidang('baris', 'Isi tabel, pisahkan kolom dengan |', 5), daftar: bidang('baris', 'Isi daftar, satu baris satu poin', 5), obrolan: bidang('baris', 'Isi obrolan, awali > untuk balasan', 5) }[s.jenis] || ''}${s.jenis === 'obrolan' ? '' : bidang('kecil', 'Keterangan', 2)}</div>`,
      tokoh: () => `<div class="grup"><h3>Tokoh</h3><div class="kisi">${Object.entries({ '': 'Tanpa', ...TOKOH }).map(([k, n]) => `<button data-tokoh="${k}" aria-pressed="${k === (s.tokoh || '')}"><canvas width="160" height="150"></canvas>${n}</button>`).join('')}</div></div>${s.tokoh ? `<div class="grup"><h3>Ekspresi</h3><div class="kisi">${rasaUntuk(s.tokoh).map(k => `<button data-rasa="${k}" aria-pressed="${k === s.rasa}"><canvas></canvas>${huruf1(k)}</button>`).join('')}</div></div>${SIAPA[s.tokoh] ? `<div class="grup"><h3>Gerakan tangan</h3><div class="kisi">${Object.entries(TANGAN).map(([k, [n]]) => `<button data-tangan="${k}" aria-pressed="${k === (s.tangan || 'santai')}"><canvas></canvas>${n}</button>`).join('')}</div></div>` : ''}<div class="grup"><h3>Atur</h3><label class="geser">Lirikan<input type="range" data-r="lirik" min="-1" max="1" step=".1" value="${s.lirik || 0}"></label><label class="geser">Ukuran<input type="range" data-r="sk" min=".5" max="2" step=".05" value="${s.sk}"></label></div>` : ''}`,
      warna: () => `<div class="grup"><h3>Warna dasar</h3><div class="warna">${Object.entries(TEMA).map(([k, [c]]) => `<button data-tema="${k}" style="background:${c}" aria-pressed="${k === s.tema}" aria-label="${NAMATEMA[k]}" title="${NAMATEMA[k]}"></button>`).join('')}</div><button class="btn" data-semua>Pakai di semua slide</button></div>`,
      post: () => `<div class="grup"><label class="kolom">Teks postingan<textarea class="isian" id="f-teks" rows="12">${aman(ini.isi.teks || '')}</textarea></label><button class="btn" data-salin-teks>${I.salin}Salin teks</button></div>` };
    if (!Tb[tabSifat]) tabSifat = 'isi'; const el = $('#sifat'), y = el.scrollTop; el.innerHTML = `<div class="tab" role="tablist">${[['isi', 'Isi'], ['tokoh', 'Tokoh'], ['warna', 'Warna'], ['post', 'Teks']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tabSifat}">${n}</button>`).join('')}</div>` + Tb[tabSifat](); el.scrollTop = y;
    $$('[data-tokoh] canvas').forEach(c => { const k = c.parentNode.dataset.tokoh; if (k) cuplik(c, { tokoh: k, rasa: 'biasa' }); }); $$('[data-rasa] canvas').forEach(c => cuplik(c, { tokoh: s.tokoh, rasa: c.parentNode.dataset.rasa })); $$('[data-tangan] canvas').forEach(c => cuplik(c, { tokoh: s.tokoh, rasa: s.rasa, tangan: c.parentNode.dataset.tangan }, 1)); const c0 = contohSlide(); $$('[data-jenis] canvas').forEach(c => kanvas(c, { ...c0.find(x => x.jenis === c.parentNode.dataset.jenis), tema: s.tema }, 220));
  }
  function gambarStudio() { gambarRel(); gambarLembar(); gambarSifat(); tombolUrung(); $$('[data-uk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.uk === ini.isi.uk)); }
  const ubah = f => { catat(); f(S()); simpan(); gambarStudio(); };
  const jadiJpg = (s, uk) => new Promise(ok => { const c = document.createElement('canvas'); kanvas(c, s, 1080, uk); c.toBlob(ok, 'image/jpeg', .93); });

  // ---------- Studio video: data ----------
  let H = null, R = null, waktu = [], durasi = 0, jam = 0, pilihan = 0, klip = new Map(), kurang = [];
  /** Bagian yang boleh ditulis pendek di JSON dijadikan bentuk lengkap, supaya isian di panel punya tempat menyimpan. */
  function rapikan(j) {
    const objek = v => v && typeof v === 'object' && !Array.isArray(v), larik = v => (Array.isArray(v) ? v : v === undefined || v === null || v === '' ? [] : [v]); if (!Array.isArray(j.adegan)) return;
    if (!objek(j.pemeran)) j.pemeran = {}; Object.keys(j.pemeran).forEach(k => { if (typeof j.pemeran[k] === 'string') j.pemeran[k] = { objek: j.pemeran[k] }; if (objek(j.pemeran[k]) && typeof j.pemeran[k].suara === 'string') j.pemeran[k].suara = { nama: j.pemeran[k].suara }; }); if (typeof j.musik === 'string') j.musik = { tema: j.musik }; if (!objek(j.musik)) j.musik = {}; if (!objek(j.gaya)) j.gaya = {}; if (!objek(j.unggahan)) j.unggahan = {};
    j.adegan = j.adegan.filter(objek); j.adegan.forEach(a => { a.latar = typeof a.latar === 'string' ? { id: a.latar } : objek(a.latar) ? a.latar : {}; a.kamera = typeof a.kamera === 'string' ? { gerak: a.kamera } : objek(a.kamera) ? a.kamera : {}; a.transisi_keluar = typeof a.transisi_keluar === 'string' ? { jenis: a.transisi_keluar } : objek(a.transisi_keluar) ? a.transisi_keluar : {}; a.objek = larik(a.objek).map(x => (typeof x === 'string' ? { pakai: x } : x)); a.dialog = larik(a.dialog); a.teks_layar = larik(a.teks_layar).map(x => (typeof x === 'string' ? { teks: x } : x)); a.bunyi = larik(a.bunyi).map(x => (typeof x === 'string' ? { nama: x } : x)); });
  }
  const J = () => ini.isi, AD = () => J().adegan[ke], RA = () => R && R.adegan[ke], kunciKlip = (ucap, s) => JSON.stringify([ucap, s.nama, s.gaya]);
  const kurangGambar = h => [...h.generate.gambar.filter(x => x.prioritas === 'dipakai').map(x => ({ di: x.dipakai_di.join(', '), pesan: `Belum ada gambarnya: ${x.nama}, ${x.sudut}, ${x.emosi.join(', ')}.`, saran: 'Pilih yang sudah ada di pustaka, atau minta digambarkan dulu.' })), ...h.generate.latar.map(x => ({ di: x.dipakai_di.join(', '), pesan: `Belum ada latarnya: ${x.nama}, ${x.waktu}.`, saran: 'Pilih latar yang sudah ada, atau minta digambarkan dulu.' }))];
  async function muatKlip() { if (membuat) return; klip = new Map((await simpanan('suara', 'getAll')).map(x => [x.kunci, x])); }
  const klipJadi = q => { const x = klip.get(kunciKlip(q.ucap, q.suara)); if (!x) return null; if (!x.jadi || x.laju !== q.suara.laju) { const o = A.rapi(x.asal, q.suara.laju); Object.defineProperty(x, 'jadi', { value: o, writable: true, enumerable: false, configurable: true }); Object.defineProperty(x, 'laju', { value: q.suara.laju, writable: true, enumerable: false, configurable: true }); } return x.jadi; };
  const kunciDialog = (s, k) => `${R.id}-${s.id}-${k}`;
  /** Memeriksa JSON lagi lalu menyusun waktunya. Kalau ada yang ditolak, video terakhir yang benar tetap tampil. */
  function hitung() {
    H = P.periksa(JSON.stringify(J()), KATALOG, { suara: SUARA, adaSuara: u => klip.has(JSON.stringify([u.ucap, u.suara[0], u.suara[1]])) }); kurang = H.rencana ? kurangGambar(H) : [];
    if (H.rencana && !kurang.length) { R = H.rencana; campuran = null; susunWaktu(); } halangan(); lukisVideo(); lintasan();
  }
  function susunWaktu() { const m = {}; R.adegan.forEach(s => s.dialog.forEach((q, k) => { const o = klipJadi(q); if (o) m[kunciDialog(s, k)] = o; })); durasi = PERENDER.siapkan(R, m); ini.durasi = durasi; waktu = PERENDER.waktu(); jam = Math.min(jam, Math.max(0, durasi - .01)); }
  const halangan = () => { const h = $('#halangan'); if (!h) return; const n = H.tolak.length + kurang.length; h.hidden = !n; h.innerHTML = `<span>${n === 1 ? aman((H.tolak[0] || kurang[0]).pesan) : n + ' hal harus diperbaiki dulu.'}</span><button class="btn kecil-btn" data-tab="json">Lihat</button>`; };
  const kalimat = () => (R ? R.adegan.flatMap((s, i) => s.dialog.map((q, k) => ({ q, i, k }))) : []), tanpaSuara = () => kalimat().filter(x => !klip.has(kunciKlip(x.q.ucap, x.q.suara)));

  // ---------- Studio video: putar ----------
  let ac = null, sumberMain = null, jalan = false, mulaiAc = 0, mulaiJam = 0, campuran = null, sibukRender = false; const rekaman = new Map();
  const audio = () => ac || (ac = new AudioContext({ sampleRate: 48000 }));
  async function ambilBunyi(nama) { if (!rekaman.has(nama)) rekaman.set(nama, (async () => { const r = await fetch(`studio/bunyi/${nama}.webm`); if (!r.ok) throw Error('Bunyi tidak bisa dimuat. Periksa koneksi internet.'); return (await audio().decodeAudioData(await r.arrayBuffer())).getChannelData(0); })().catch(e => { rekaman.delete(nama); throw e; })); return rekaman.get(nama); }
  /** Panjang satu putaran musik: [ketukan per menit, jumlah ketukan], sama dengan buat-bunyi.py. */
  const PUTARAN = { berita: [126, 16], sidang: [104, 16], horor: [60, 24], kuis: [132, 16], alam: [92, 48], bola: [136, 16], pasangan: [84, 16], ibu: [96, 16], grup: [112, 16], rapor: [118, 16], putus: [72, 16], game: [144, 16], cuaca: [108, 16], mundur: [106, 16], laci: [126, 24], museum: [76, 16] };
  async function buatCampuran() {
    if (campuran) return campuran; const r = R, tema = r.musik.tema, daftar = PERENDER.bunyi(), v = r.adegan.flatMap((s, i) => s.dialog.map((q, k) => [waktu[i].awal + waktu[i].dialog[k][0], klipJadi(q)])).filter(x => x[1]).map(([w, o]) => [w, o.x]);
    let musik = null; if (tema !== 'tanpa') { const x = await ambilBunyi('musik-' + tema), [b, n] = PUTARAN[tema]; musik = x.slice(4800, 4800 + Math.round(n * 60 / b * 48000)); } const efek = await Promise.all(daftar.map(async ([w, n]) => [w, (await ambilBunyi('efek-' + n)).map(z => z * 4)]));
    const o = A.campur({ durasi, vokal: v, efek, musik, kuat: r.musik.volume / .35 }); if (r === R) campuran = o; return o;
  }
  function hentikan() { jalan = false; if (sumberMain) { sumberMain.onended = null; try { sumberMain.stop(); } catch (e) { /* belum mulai */ } sumberMain = null; } tombolMain(); }
  async function mainkan() {
    if (jalan) return hentikan(); if (!R || sibukRender) return; if (jam > durasi - .1) jam = 0; jalan = true; tombolMain(); await audio().resume();
    let x; try { x = await buatCampuran(); } catch (e) { hentikan(); return kabar(e.message); } if (!jalan) return; const b = ac.createBuffer(1, x.length, 48000); b.copyToChannel(x, 0); sumberMain = ac.createBufferSource(); sumberMain.buffer = b; sumberMain.connect(ac.destination); mulaiJam = jam; mulaiAc = ac.currentTime + .03; sumberMain.start(mulaiAc, jam); sumberMain.onended = () => { if (jalan) { hentikan(); jam = 0; lukisVideo(); } }; requestAnimationFrame(putarTerus);
  }
  function putarTerus() { if (!jalan || layar !== 'video') return; jam = Math.min(durasi - .001, mulaiJam + Math.max(0, ac.currentTime - mulaiAc)); lukisVideo(); requestAnimationFrame(putarTerus); }
  function mainKlip(x) { hentikan(); audio().resume(); const b = ac.createBuffer(1, x.length, 48000); b.copyToChannel(Float32Array.from(x), 0); sumberMain = ac.createBufferSource(); sumberMain.buffer = b; sumberMain.connect(ac.destination); sumberMain.start(); }
  const tombolMain = () => { const b = $('#main'); if (b) { b.innerHTML = jalan ? I.jeda : I.main; b.setAttribute('aria-label', jalan ? 'Jeda' : 'Putar'); } };
  const adeganDi = j => Math.max(0, waktu.findIndex(s => j < s.awal + s.d)), detik = x => x.toFixed(1).replace('.', ',');
  function lukisVideo() {
    const c = $('#vid'); if (!c || sibukRender) return; if (c.width !== 1080) { c.width = 1080; c.height = 1920; } if (!R) return; const lama = g; g = c.getContext('2d'); try { PERENDER.lukis(jam); } catch (e) { console.warn(e); } g = lama;
    const j = $('#jarum'); if (j) j.style.left = `calc(84px + (100% - 84px) * ${jam / durasi})`; const z = $('#detik'); if (z) z.textContent = `${detik(jam)} / ${detik(durasi)} detik`;
  }

  // ---------- Studio video: tampilan ----------
  const ukurVideo = () => { const p = $('#pv'), h = Math.max(200, Math.min(p.clientHeight - 28, (p.clientWidth - 28) * 16 / 9)); $('#vid').style.height = h + 'px'; $('#vid').style.width = h * 9 / 16 + 'px'; };
  function video() {
    R = null; H = null; campuran = null; jam = 0;
    $('#layar').innerHTML = `<div class="studio">${atas('<span class="muted">Video 9:16</span>')}<div class="kerja v"><div class="panggung" id="pv"><canvas id="vid" title="Geser tokoh untuk memindahkannya"></canvas><div class="halangan" id="halangan" hidden></div></div><aside class="sifat" id="sifat"></aside><div class="waktu"><div class="putar"><button class="ikon" id="main"></button><span id="detik"></span><button class="btn" id="semua-suara"></button><button class="ikon" data-adegan="kiri" title="Geser adegan ke kiri" aria-label="Geser adegan ke kiri">${I.kiri}</button><button class="ikon" data-adegan="kanan" title="Geser adegan ke kanan" aria-label="Geser adegan ke kanan">${I.kanan}</button><button class="ikon" data-adegan="salin" title="Gandakan adegan" aria-label="Gandakan adegan">${I.salin}</button><button class="ikon" data-adegan="hapus" title="Hapus adegan" aria-label="Hapus adegan">${I.hapus}</button><button class="btn" data-adegan="tambah" style="margin-left:0">${I.tambah}Adegan</button></div><div class="trek" id="trek"></div></div></div></div>`;
    hitung(); ukurVideo(); panelVideo(); tombolMain(); tombolUrung();
  }
  function lintasan() {
    const el = $('#trek'); if (!el || !R) return; const lebar = i => `style="flex:${(waktu[i].d).toFixed(2)} 1 0"`;
    el.innerHTML = `<span>Adegan</span><div>${R.adegan.map((s, i) => `<button class="klip" ${lebar(i)} data-klip="${i}" aria-pressed="${i === ke}">${aman(s.judul)}</button>`).join('')}</div><span>Suara</span><div>${R.adegan.map((s, i) => { const ada = s.dialog.length && s.dialog.every(q => klip.has(kunciKlip(q.ucap, q.suara))); return `<button class="klip ${ada ? 'n' : 'kurang'}" ${lebar(i)} data-klip="${i}">${s.dialog.length ? aman(s.dialog.map(q => q.ucap).join(' ')) : 'Tanpa dialog'}</button>`; }).join('')}</div><span>Musik</span><div><button class="klip m" data-tab="suara">${R.musik.tema === 'tanpa' ? 'Tanpa musik' : huruf1(R.musik.tema)}</button></div><div id="jarum" style="display:block;height:auto"></div>`;
    bilahSuara(); lukisVideo();
  }
  const pemeranAda = () => { const s = new Set([...Object.keys(J().pemeran || {}), ...J().adegan.flatMap(a => [...a.objek.map(x => x && x.pakai), ...a.dialog.map(q => q && q.siapa)])].filter(x => typeof x === 'string' && x.trim())); s.delete('narator'); return [...s]; };
  const idObjek = nama => { const p = J().pemeran[Object.keys(J().pemeran).find(k => slug(k) === slug(nama))], s = slug((p && p.objek) || nama); return Object.keys(KATALOG.objek).find(id => id === s || slug(KATALOG.objek[id].nama) === s || (KATALOG.objek[id].alias || []).some(a => slug(a) === s)); };
  const namaPemeran = k => { const p = J().pemeran[k], id = idObjek(k); return (p && p.nama) || (id ? namaObjek(id) : huruf1(k)); };
  const sudutUntuk = id => (id && objekKatalog(id) ? Object.keys(objekKatalog(id).sudut) : ['depan']), emosiUntuk = (id, sd = 'depan') => (id && objekKatalog(id) && objekKatalog(id).sudut[sd]) || P.EMOSI;
  /** Pilihan dengan data-p = letaknya di JSON. */
  const pil_ = (p, daftar, kini, label, kelas = '') => `<select class="isian ${kelas}" data-p="${p}" aria-label="${label}">${opsi(daftar, kini)}</select>`, kolom = (n, isi) => `<label class="kolom">${n}${isi}</label>`;
  function panelVideo() {
    const el = $('#sifat'), y = el.scrollTop, a = AD(), s = RA(), pr = 'adegan.' + ke; if (!a) { ke = 0; return J().adegan.length ? panelVideo() : 0; }
    const Tb = {
      adegan: () => `<div class="grup">${kolom('Nama adegan', `<input class="isian" data-p="${pr}.judul" value="${aman(a.judul || (s && s.judul) || '')}">`)}<h3>Latar</h3><button class="latar-kini" data-latar><canvas width="135" height="240"></canvas><span>${aman(s ? s.latar.nama : 'Pilih latar')}<small>Ganti latar</small></span></button>
        ${s && KATALOG.latar[s.latar.id] && KATALOG.latar[s.latar.id].waktu.length > 1 && s.latar.id !== 'polos' ? `<div class="pilih" style="justify-self:start">${KATALOG.latar[s.latar.id].waktu.map(w => `<button data-waktu="${w}" aria-pressed="${w === s.latar.waktu}">${huruf1(w)}</button>`).join('')}</div>` : ''}
        ${s && s.latar.id === 'polos' ? `<div class="warna">${[['#0e7c86', 'Toska'], ['#062a2e', 'Toska gelap'], ['#0b4f55', 'Toska tua'], ['#f5a524', 'Kuning emas'], ['#cdebec', 'Toska muda']].map(([w, n]) => `<button data-polos="${w}" style="background:${w}" aria-pressed="${w === s.latar.warna}" title="${n}" aria-label="${n}"></button>`).join('')}</div>` : ''}
        <div class="dua-kolom">${kolom('Jarak kamera', pil_(pr + '.kamera.jarak', P.JARAK, s && s.kamera.jarak, 'Jarak kamera'))}${kolom('Gerak kamera', pil_(pr + '.kamera.gerak', P.KAMERA, s && s.kamera.gerak, 'Gerak kamera'))}</div>${ke < J().adegan.length - 1 ? kolom('Perpindahan ke adegan berikutnya', pil_(pr + '.transisi_keluar.jenis', P.TRANSISI, s && s.transisi_keluar.jenis, 'Perpindahan')) : ''}</div>
        <div class="grup"><h3>Tulisan di layar</h3>${a.teks_layar.map((x, k) => `<div class="baris-isi"><input class="isian kecil-isi" data-p="${pr}.teks_layar.${k}.teks" value="${aman(x.teks)}" aria-label="Tulisan">${pil_(`${pr}.teks_layar.${k}.letak`, P.LETAK, x.letak || 'atas', 'Letak', 'kecil-isi')}<button class="ikon" data-hapus-p="${pr}.teks_layar.${k}" aria-label="Hapus tulisan">${I.hapus}</button></div>`).join('')}<button class="btn kecil-btn" data-isi="teks_layar">${I.tambah}Tulisan</button></div>
        <div class="grup"><h3>Efek suara</h3>${a.bunyi.map((x, k) => `<div class="baris-isi">${pil_(`${pr}.bunyi.${k}.nama`, P.BUNYI, x.nama, 'Efek suara', 'kecil-isi')}${x.dialog === undefined ? `<input class="isian kecil-isi" type="number" step=".1" min="0" data-p="${pr}.bunyi.${k}.detik" data-angka value="${x.detik || 0}" aria-label="Mulai di detik" title="Mulai di detik">` : `<small class="muted">kalimat ${x.dialog + 1}</small>`}<button class="ikon" data-hapus-p="${pr}.bunyi.${k}" aria-label="Hapus efek">${I.hapus}</button></div>`).join('')}<button class="btn kecil-btn" data-isi="bunyi">${I.tambah}Efek suara</button></div>`,
      dialog: () => `<div class="grup">${a.dialog.map((q, k) => { const r = s && s.dialog[k], id = idObjek(q.siapa), ada = r && klip.get(kunciKlip(r.ucap, r.suara)); return `<div class="kalimat"><div class="barisan"><select class="isian kecil-isi" data-p="${pr}.dialog.${k}.siapa" aria-label="Siapa yang bicara">${opsi([...new Set([...pemeranAda().filter(z => !idObjek(z) || HIDUP.includes(objekKatalog(idObjek(z)).jenis)), q.siapa || 'narator', 'narator'])].map(z => [z, z === 'narator' ? 'Narator' : namaPemeran(z)]), q.siapa)}</select><select class="isian kecil-isi" data-p="${pr}.dialog.${k}.emosi" aria-label="Ekspresi">${opsi(emosiUntuk(id), r ? r.emosi : q.emosi)}</select><button class="ikon" data-hapus-p="${pr}.dialog.${k}" title="Hapus kalimat" aria-label="Hapus kalimat">${I.hapus}</button></div>
        <textarea class="isian kecil-isi" rows="2" data-p="${pr}.dialog.${k}.ucap" aria-label="Yang diucapkan">${aman(q.ucap)}</textarea><input class="isian kecil-isi" data-p="${pr}.dialog.${k}.intonasi" value="${aman(q.intonasi || '')}" placeholder="Intonasi, misalnya: berbisik, gemas" aria-label="Intonasi">
        <div class="barisan"><span class="suara-status ${ada ? 'ada' : ''}">${ada ? { ringan: 'Suara cadangan', sendiri: 'Suara sendiri' }[ada.sumber] || 'Suara siap' : 'Belum ada suara'}</span>${ada && ada.lama ? `<button class="ikon" data-tukar="${k}" title="Pakai versi ${ada.dibuat < ada.lama.dibuat ? 'baru' : 'lama'}" aria-label="Pakai versi ${ada.dibuat < ada.lama.dibuat ? 'baru' : 'lama'}">${I.urung}</button>` : ''}${ada ? `<button class="ikon" data-dengar="${k}" title="Dengarkan" aria-label="Dengarkan">${I.main}</button>` : ''}<button class="ikon" data-rekam="${k}" title="Rekam sendiri" aria-label="Rekam sendiri">${I.mik}</button><button class="ikon" data-unggah="${k}" title="Pakai berkas suara" aria-label="Pakai berkas suara">${I.unggah}</button><button class="btn kecil-btn" style="background:var(--card)" data-buat="${k}" ${membuat ? 'disabled' : ''}>${ada ? 'Buat ulang' : 'Buat suara'}</button></div></div>`; }).join('')}<button class="btn" data-isi="dialog">${I.tambah}Kalimat</button></div>`,
      tokoh: () => { const daftar = s ? s.objek : [], x = daftar[pilihan], id = x && x.objek, sd = x && x.sudut, d = a.objek[pilihan] || {}, q = `${pr}.objek.${pilihan}`, hidup = x && HIDUP.includes((objekKatalog(id) || {}).jenis), pemegang = daftar.filter(z => z !== x && STOK.orang.includes(z.objek));
        return `<div class="grup"><h3>Di adegan ini</h3><div class="kisi">${daftar.map((z, k) => `<button data-objek="${k}" aria-pressed="${k === pilihan}"><canvas></canvas><span>${aman(namaPemeran(z.siapa))}</span></button>`).join('')}<button data-tambah-objek title="Tambah tokoh atau benda"><canvas width="160" height="150"></canvas><span>Tambah</span></button></div></div>${x ? `<div class="grup"><h3>${aman(namaPemeran(x.siapa))}</h3>${d.dipegang ? '' : `<div class="dua-kolom">${kolom('Sudut', pil_(q + '.sudut', sudutUntuk(id), sd, 'Sudut'))}${kolom('Menghadap', pil_(q + '.hadap', ['kiri', 'kanan'], x.hadap, 'Menghadap'))}</div>`}${hidup ? `<h3>Ekspresi awal</h3><div class="kisi">${emosiUntuk(id, sd).map(k => `<button data-emosi="${k}" aria-pressed="${k === x.emosi}"><canvas></canvas><span>${huruf1(k)}</span></button>`).join('')}</div>` : ''}
          <div class="dua-kolom">${d.dipegang ? '' : kolom('Cara masuk', pil_(q + '.masuk', P.MASUK, x.masuk, 'Cara masuk'))}${kolom('Gerak', pil_(q + '.gerak', P.GERAK, x.gerak, 'Gerak'))}</div>${!hidup && pemegang.length ? kolom('Dipegang', pil_(q + '.dipegang', [['', 'Tidak dipegang'], ...pemegang.map(z => [z.siapa, namaPemeran(z.siapa)])], x.dipegang || '', 'Dipegang')) : ''}<label class="geser">Ukuran<input type="range" data-p="${q}.ukuran" data-angka min=".3" max="2.5" step=".05" value="${x.ukuran}"></label><label class="geser">Lapisan<input type="range" data-p="${q}.lapis" data-angka min="0" max="6" step="1" value="${x.lapis}" title="Makin besar, makin di depan"></label><button class="btn" data-hapus-objek>${I.hapus}Keluarkan dari adegan</button></div>` : '<div class="grup"><p class="muted">Belum ada tokoh atau benda di adegan ini.</p></div>'}`; },
      suara: () => { const siapa = [...new Set(kalimat().map(x => x.q.siapa))]; return `<div class="grup"><h3>Suara tokoh</h3>${siapa.map(k => { const q = kalimat().find(x => x.q.siapa === k).q; return `<label class="geser" style="grid-template-columns:1fr 150px">${k === 'narator' ? 'Narator' : aman(namaPemeran(k))}<select class="isian kecil-isi" data-suara="${aman(k)}">${opsi(P.SUARA.map(v => [v, v]), q.suara.nama)}</select></label>`; }).join('') || '<p class="muted">Belum ada dialog.</p>'}<p class="muted">Suara Gemini gratis lewat Kunci AI. Mengganti suara berarti kalimatnya dibuat ulang.</p></div>
        <div class="grup"><h3>Musik</h3><select class="isian" data-p="musik.tema" aria-label="Musik">${opsi(P.MUSIK.map(m => [m, m === 'tanpa' ? 'Tanpa musik' : huruf1(m)]), R ? R.musik.tema : 'pasangan')}</select><label class="geser">Volume<input type="range" data-p="musik.volume" data-angka min="0" max="1" step=".05" value="${R ? R.musik.volume : .35}"></label><label class="saklar">Teks dialog di layar<input type="checkbox" data-p="gaya.takarir" ${J().gaya.takarir === false ? '' : 'checked'}></label></div>
        <div class="grup">${kolom('Teks postingan', `<textarea class="isian" rows="7" data-p="unggahan.teks">${aman(J().unggahan.teks || '')}</textarea>`)}<p class="muted">Sebutkan bahwa suaranya dibuat dengan AI.</p></div>`; },
      json: () => `<div class="grup"><label class="kolom">JSON cerita<textarea class="isian" id="f-json" spellcheck="false">${aman(JSON.stringify(J(), null, 2))}</textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn utama kecil-btn" data-terapkan>Terapkan</button><button class="btn kecil-btn" data-muat-json>${I.unggah}Pilih berkas</button><button class="btn kecil-btn" data-salin-json>${I.salin}Salin</button></div><div class="pesan" id="p-json">${pesanJson(H)}</div></div>`,
    };
    if (!Tb[tabSifat]) tabSifat = 'adegan'; el.innerHTML = `<div class="tab" role="tablist">${[['adegan', 'Adegan'], ['dialog', 'Dialog'], ['tokoh', 'Tokoh'], ['suara', 'Suara'], ['json', 'JSON']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tabSifat}">${n}</button>`).join('')}</div>` + Tb[tabSifat](); el.scrollTop = y;
    if (tabSifat === 'adegan' && s && STOK.latar[s.latar.id]) cuplikLatar($('.latar-kini canvas'), s.latar);
    if (tabSifat === 'tokoh' && s) { $$('[data-objek] canvas').forEach((c, k) => cuplikObjek(c, s.objek[k].objek)); $$('[data-emosi] canvas').forEach(c => cuplikObjek(c, s.objek[pilihan].objek, s.objek[pilihan].sudut, c.parentNode.dataset.emosi)); const c = $('[data-tambah-objek] canvas'), x = c.getContext('2d'); x.strokeStyle = '#98a2b3'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(80, 50); x.lineTo(80, 106); x.moveTo(52, 78); x.lineTo(108, 78); x.stroke(); }
  }
  const pesanJson = h => (h.tolak.length + kurang.length + h.ingat.length + h.isi.length ? `${pesan([...h.tolak, ...kurang], 'tolak')}${pesan(h.ingat, 'ingat')}${h.isi.length ? `<details><summary>${h.isi.length} isian diisi otomatis</summary><div class="pesan" style="background:none;padding:10px 0 0">${pesan(h.isi, '')}</div></details>` : ''}` : '<p class="muted">Tidak ada masalah.</p>');
  const jalurP = p => { const k = p.split('.'); let o = J(); k.slice(0, -1).forEach(z => { if (o[z] === undefined || o[z] === null) o[z] = {}; o = o[z]; }); return [o, k[k.length - 1]]; };
  /** Tokoh yang ditambahkan otomatis (bicara tanpa ditaruh di adegan) dicatat dulu ke JSON sebelum bisa diatur. */
  const pastikanObjek = k => { const a = AD(), s = RA(); while (s && a.objek.length <= k) { const z = s.objek[a.objek.length]; a.objek.push({ pakai: z.siapa, x: z.x, y: z.y }); } };
  const ubahV = (f, panel = true) => { catat(); f(AD()); hentikan(); simpan(); hitung(); if (panel) panelVideo(); };
  const keAdegan = (i, geser = true) => { ke = i; pilihan = 0; if (geser && waktu[i]) { hentikan(); jam = Math.min(waktu[i].awal + Math.min(1, waktu[i].d * .6), durasi - .01); } lintasan(); panelVideo(); };

  // ---------- Suara tokoh ----------
  const simpanKlip = async x => { klip.set(x.kunci, x); await simpanan('suara', 'put', { ...x }).catch(() => kabar('Suara belum tersimpan di browser ini. Kosongkan ruang penyimpanan.')); };
  /** Rekaman baru dipakai, rekaman sebelumnya disimpan sebagai lama supaya bisa dipakai lagi. */
  const taruhKlip = (k, asal, sumber) => { const z = klip.get(k); return simpanKlip({ kunci: k, asal: Float32Array.from(asal), sumber, dibuat: Date.now(), ...(z && { lama: { asal: z.asal, sumber: z.sumber, dibuat: z.dibuat } }) }); };
  const bacaSuara = async b => (await audio().decodeAudioData(b)).getChannelData(0), dariB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  /** Beberapa kalimat digabung dalam satu permintaan supaya jatah gratis awet. Kalau rekamannya tidak yakin bisa dibelah, kalimatnya diminta satu per satu. */
  async function buatSuara(daftar, lapor) {
    const unik = [...new Map(daftar.map(q => [kunciKlip(q.ucap, q.suara), { ucap: q.ucap, gaya: q.suara.gaya, suara: q.suara.nama }])).entries()].map(([k, x]) => ({ ...x, k })); let jadi = 0, ringan = 0; const antre = A.kemas(unik);
    while (antre.length) {
      const q = antre.shift(); lapor(jadi); let h; try { h = await api({ aksi: 'suaraAI', baris: q.map(({ ucap, gaya, suara }) => ({ ucap, gaya, suara })) }); } catch (e) { if (jadi) e.message += ` ${jadi} suara yang sudah jadi tersimpan.`; throw e; }
      let potongan = A.potong(await bacaSuara(dariB64(h.audio)), q.map(x => x.ucap)); if (!potongan) { if (q.length > 1) { antre.unshift(...q.map(x => [x])); continue; } potongan = [await bacaSuara(dariB64(h.audio))]; }
      for (let i = 0; i < q.length; i++) { await taruhKlip(q[i].k, A.ratakan(potongan[i]), h.ringan ? 'ringan' : 'utama'); tanda.delete(q[i].k); } jadi += q.length; if (h.ringan) ringan += q.length;
    } return { jadi, ringan };
  }
  const setelahSuara = () => { if (layar !== 'video' || !ini) return; hitung(); panelVideo(); };
  /**
   * Kotak "Suara video": semua kalimat dibuat sekaligus, didengarkan, lalu yang tidak cocok ditandai dan dibuat ulang bersamaan.
   * Versi sebelumnya tetap disimpan (klip.lama) dan bisa dipakai lagi.
   */
  let membuat = null, hasilSuara = null, kini = -1; const tanda = new Set();
  const barisSuara = () => [...new Map(kalimat().map(x => [kunciKlip(x.q.ucap, x.q.suara), x.q])).entries()].map(([k, q]) => ({ k, q, x: klip.get(k) }));
  const perluSuara = () => barisSuara().filter(z => !z.x || tanda.has(z.k));
  function segarkanSuara() {
    const el = $('#daftar-suara'); if (!el) return; const d = barisSuara(), perlu = perluSuara(), baru = perlu.filter(z => !z.x).length, b = $('#b-kerja'), y = el.scrollTop, siap = d.filter(z => z.x).length;
    el.innerHTML = d.map(({ k, q, x }, i) => { const ulang = x && tanda.has(k); return `<div class="baris-suara" data-kini="${i === kini ? 1 : 0}"><button type="button" class="ikon" data-s-dengar="${i}" ${x ? '' : 'disabled'} title="${i === kini ? 'Berhenti' : 'Dengarkan'}" aria-label="${i === kini ? 'Berhenti' : 'Dengarkan'}">${i === kini ? I.jeda : I.main}</button><div><small>${q.siapa === 'narator' ? 'Narator' : aman(namaPemeran(q.siapa))} · ${aman(q.suara.nama)}${x ? { ringan: ' · suara cadangan', sendiri: ' · suara sendiri' }[x.sumber] || '' : ' · belum ada suara'}</small><p>${aman(q.ucap)}</p></div>${x && x.lama ? `<button type="button" class="btn kecil-btn" data-s-tukar="${i}" ${membuat ? 'disabled' : ''}>${x.dibuat < x.lama.dibuat ? 'Pakai yang baru' : 'Pakai yang lama'}</button>` : '<span></span>'}${x ? `<button type="button" class="btn kecil-btn tanda" data-s-ulang="${i}" aria-pressed="${ulang}" ${membuat ? 'disabled' : ''}>${I.ulang}Ulang</button>` : '<span></span>'}</div>`; }).join(''); el.scrollTop = y;
    b.textContent = membuat ? 'Membuat…' : !perlu.length ? 'Buat ulang' : baru === perlu.length ? `Buat ${baru} suara` : baru ? `Buat ${perlu.length} suara` : `Buat ulang ${perlu.length} suara`; b.disabled = !!membuat || !perlu.length;
    const s = $('#b-status'); if (membuat) { s.className = ''; s.textContent = `${membuat.jadi} dari ${membuat.n} suara selesai…`; } else if (hasilSuara && hasilSuara.galat) { s.className = 'galat'; s.textContent = hasilSuara.teks; } else s.textContent = perlu.length ? `Memakai sekitar ${A.kemas(perlu.map(z => ({ suara: z.q.suara.nama }))).length} permintaan dari jatah gratis` : 'Ada yang tidak cocok? Tekan Ulang.';
    $('#b-maju').parentNode.hidden = !membuat; if (membuat) $('#b-maju').style.width = 100 * membuat.jadi / membuat.n + '%'; const semua = $('[data-s-semua]'), tandai = $('[data-s-tandai]'); { semua.disabled = !siap; semua.innerHTML = kini >= 0 ? I.jeda + 'Berhenti' : I.main + 'Dengarkan semua'; tandai.disabled = !siap || !!membuat; tandai.textContent = siap && d.every(z => !z.x || tanda.has(z.k)) ? 'Batal tandai' : 'Tandai semua'; }
  }
  /** Bilah bawah: di layar video selalu ada, di layar lain hanya selama suara dibuat atau hasilnya belum dilihat. */
  function bilahSuara() {
    const el = $('#bilah'), diVideo = layar === 'video' && !!ini, h = membuat || hasilSuara, lain = h && (!diVideo || ini.id !== h.id) ? ' · ' + h.nama : ''; el.hidden = !diVideo && !h; if (el.hidden) return; const n = kalimat().length, belum = tanpaSuara().length;
    const [jenis, ikon, teks] = membuat ? ['kerja', '<i class="pusar"></i>', `Membuat suara, ${membuat.jadi} dari ${membuat.n} selesai${lain}`] : hasilSuara ? [hasilSuara.galat ? 'galat' : 'selesai', I.suara, hasilSuara.teks + lain] : ['', I.suara, !n ? 'Belum ada dialog' : belum ? `${belum} dari ${n} kalimat belum ada suaranya` : `${n} suara siap`];
    el.dataset.jenis = jenis; el.innerHTML = `<button type="button" data-bilah title="Lihat rincian suara">${ikon}<span role="status">${aman(teks)}</span></button>`;
    const b = $('#semua-suara'); if (b) { b.innerHTML = membuat ? `${I.suara}Membuat…` : belum ? `${I.suara}Buat ${belum} suara` : `${I.suara}Cek suara`; b.classList.toggle('utama', !membuat && !!belum); b.disabled = !!membuat || !n; }
    document.querySelectorAll('[data-buat]').forEach(z => (z.disabled = !!membuat));
  }
  /** Membuat suara di belakang layar tanpa membuka kotak. Pengguna tetap bisa menyunting; kemajuannya ada di bilah bawah. */
  async function mulaiSuara(daftar) {
    if (membuat || !daftar.length) return; hentikan(); kini = -1; hasilSuara = null; clearTimeout(mulaiSuara.t); tanda.clear(); daftar.map(q => kunciKlip(q.ucap, q.suara)).forEach(k => klip.has(k) && tanda.add(k)); const asal = { id: ini.id, nama: ini.nama }; membuat = { ...asal, jadi: 0, n: new Set(daftar.map(q => kunciKlip(q.ucap, q.suara))).size }; const segar = () => { segarkanSuara(); bilahSuara(); }; segar();
    try { const h = await buatSuara(daftar, n => { membuat.jadi = n; segar(); }); hasilSuara = { ...asal, teks: `${h.jadi} suara selesai${h.ringan ? `, ${h.ringan} memakai model cadangan` : ''}. Klik untuk mendengarkan` }; } catch (e) { hasilSuara = { ...asal, galat: true, teks: e.message }; }
    membuat = null; setelahSuara(); segar(); if (!hasilSuara.galat) mulaiSuara.t = setTimeout(() => { hasilSuara = null; bilahSuara(); }, 12000);
  }
  async function bukaRincian() {
    const h = membuat || hasilSuara; if (h && (layar !== 'video' || ini.id !== h.id)) { await pindah('daftar'); const x = karya.find(z => z.id === h.id); if (!x) { hasilSuara = null; return bilahSuara(); } await buka(x); }
    if (layar === 'video' && R) dialogSuara();
  }
  addEventListener('beforeunload', e => { if (membuat) e.preventDefault(); });
  /** Memutar kalimat ke-i; kalau terus, lanjut ke kalimat berikutnya yang sudah ada suaranya. */
  function putarSuara(i, terus) {
    const d = barisSuara(); while (terus && d[i] && !d[i].x) i++; if (!d[i] || !d[i].x) { hentikan(); kini = -1; return segarkanSuara(); }
    mainKlip(klipJadi(d[i].q).x); kini = i; sumberMain.onended = () => { if (terus) putarSuara(i + 1, true); else { hentikan(); kini = -1; segarkanSuara(); } }; segarkanSuara(); const el = $('#daftar-suara'); if (el && el.children[i]) el.children[i].scrollIntoView({ block: 'nearest' });
  }
  function dialogSuara() {
    hentikan(); kini = -1; if (!membuat && !hasilSuara) tanda.clear();
    dialog(`<div class="kepala-suara"><h1 id="jb">Suara video</h1><button type="button" class="btn kecil-btn" data-s-semua></button><button type="button" class="btn kecil-btn" data-s-tandai></button></div><div id="daftar-suara"></div><div class="maju" hidden><i id="b-maju"></i></div>`, 'Buat suara', async () => {
      await mulaiSuara(perluSuara().map(z => z.q)); return 'tetap';
    });
    $('#kotak [data-tutup]').textContent = 'Tutup'; segarkanSuara(); if (!membuat && hasilSuara && !hasilSuara.galat) { hasilSuara = null; bilahSuara(); }
  }
  async function tukarKlip(k) { const x = klip.get(k); await simpanKlip({ ...x.lama, kunci: k, lama: { asal: x.asal, sumber: x.sumber, dibuat: x.dibuat } }); tanda.delete(k); setelahSuara(); }
  async function klikSuara(d) {
    if ('sSemua' in d || 'sDengar' in d) { const i = 'sSemua' in d ? 0 : +d.sDengar; if (kini >= 0 && ('sSemua' in d || kini === i)) { hentikan(); kini = -1; return segarkanSuara(); } return putarSuara(i, 'sSemua' in d); }
    if (hasilSuara) { hasilSuara = null; bilahSuara(); } $('#b-status').className = ''; const semua = barisSuara(); if ('sTandai' in d) { const ada = semua.filter(z => z.x), penuh = ada.every(z => tanda.has(z.k)); ada.forEach(z => (penuh ? tanda.delete(z.k) : tanda.add(z.k))); return segarkanSuara(); }
    if ('sUlang' in d) { const k = semua[+d.sUlang].k; if (!tanda.delete(k)) tanda.add(k); return segarkanSuara(); }
await tukarKlip(semua[+d.sTukar].k); putarSuara(+d.sTukar, false);
  }
  function dialogRekam(q) {
    hentikan(); let rekam = null, potongan = [], aliran = null; const tutup = () => { if (rekam && rekam.state !== 'inactive') rekam.stop(); if (aliran) aliran.getTracks().forEach(z => z.stop()); };
    dialog(`<h1 id="jb">Rekam sendiri</h1><p style="font-size:20px;font-weight:700">${aman(q.ucap)}</p><p class="muted">Tekan Rekam, bacakan kalimatnya, lalu tekan Selesai.</p>`, 'Rekam', async lapor => {
      try { aliran = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { throw Error('Mikrofon tidak bisa dipakai. Izinkan mikrofon di browser, lalu coba lagi.'); }
      rekam = new MediaRecorder(aliran); rekam.ondataavailable = e => potongan.push(e.data); const usai = new Promise(ok => (rekam.onstop = ok)); rekam.start(); const b = $('#b-kerja'); b.type = 'button'; b.disabled = false; b.textContent = 'Selesai'; b.onclick = () => rekam.stop(); lapor('Sedang merekam…'); $('#kotak').addEventListener('close', tutup, { once: true });
      await usai; aliran.getTracks().forEach(z => z.stop()); if (!$('#kotak').open) return; const x = await bacaSuara(await new Blob(potongan).arrayBuffer()); await taruhKlip(kunciKlip(q.ucap, q.suara), A.ratakan(x), 'sendiri'); setelahSuara();
    });
  }

  // ---------- Membuat MP4 ----------
  async function buatMp4(lapor, batal) {
    if (!window.VideoEncoder || !window.AudioEncoder) throw Error('Browser ini belum bisa membuat MP4. Pakai Chrome atau Edge terbaru.');
    const dasar = { width: 1080, height: 1920, bitrate: 6e6, framerate: 30 }; let setelan; for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hardwareAcceleration of ['no-preference', 'prefer-software']) { const s = { ...dasar, codec, hardwareAcceleration }; if (!setelan && (await VideoEncoder.isConfigSupported(s).catch(() => ({}))).supported) setelan = s; }
    if (!setelan) throw Error('Browser ini tidak punya pembuat video H.264. Pakai Chrome atau Edge terbaru.'); const sa = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 }; if (!(await AudioEncoder.isConfigSupported(sa).catch(() => ({}))).supported) throw Error('Browser ini tidak punya pembuat suara AAC. Pakai Chrome atau Edge terbaru.');
    lapor(0, 'Mencampur suara…'); const suara = await buatCampuran(), n = Math.round(durasi * 30), tujuan = new Mp4Muxer.ArrayBufferTarget(), m = new Mp4Muxer.Muxer({ target: tujuan, fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: 'avc', width: 1080, height: 1920, frameRate: 30 }, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } }); let galat = null; const salah = e => { galat = e; };
    const ve = new VideoEncoder({ output: (c, i) => m.addVideoChunk(c, i), error: salah }), ae = new AudioEncoder({ output: (c, i) => m.addAudioChunk(c, i), error: salah }); ve.configure(setelan); ae.configure(sa); const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d'); sibukRender = true;
    try {
      for (let k = 0; k < n; k++) {
        if (batal()) return null; if (galat) throw Error('Video gagal dibuat: ' + galat.message); const lama = g; g = x; try { PERENDER.lukis(k / 30); } finally { g = lama; } const f = new VideoFrame(c, { timestamp: Math.round(k * 1e6 / 30), duration: 33333 }); ve.encode(f, { keyFrame: k % 60 === 0 }); f.close();
        while (ve.encodeQueueSize > 6) await new Promise(o => setTimeout(o, 4)); if (k % 6 === 0) { lapor(k / n, `Menggambar ${Math.round(100 * k / n)}%`); await new Promise(o => setTimeout(o)); }
      }
      for (let i = 0; i < suara.length; i += 48000) { const b = suara.subarray(i, i + 48000), d = new Float32Array(b.length * 2); d.set(b); d.set(b, b.length); const f = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: b.length, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / 48000), data: d }); ae.encode(f); f.close(); }
      lapor(1, 'Menyelesaikan…'); await Promise.all([ve.flush(), ae.flush()]); if (galat) throw Error('Video gagal dibuat: ' + galat.message); m.finalize(); return new Blob([tujuan.buffer], { type: 'video/mp4' });
    } finally { sibukRender = false; [ve, ae].forEach(z => { if (z.state !== 'closed') z.close(); }); lukisVideo(); }
  }
  function dialogUnduhVideo() {
    hentikan(); if (H.tolak.length || kurang.length) { tabSifat = 'json'; panelVideo(); return kabar('Perbaiki dulu yang ditandai merah.'); } const belum = tanpaSuara().length; let batal = false;
    dialog(`<h1 id="jb">Unduh video</h1><p class="muted">${belum ? `${belum} kalimat belum ada suaranya, jadi hanya tampil sebagai teks. Tutup kotak ini lalu tekan "Buat ${belum} suara" kalau mau dilengkapi.` : `${detik(durasi)} detik, 1080 × 1920. Biarkan tab ini tetap terbuka sampai selesai.`}</p><div class="maju"><i id="b-maju"></i></div>`, belum ? 'Unduh tanpa suara itu' : 'Buat MP4', async lapor => { $('#kotak').addEventListener('close', () => { batal = true; }, { once: true }); const b = await buatMp4((p, s) => { lapor(s); const m = $('#b-maju'); if (m) m.style.width = 100 * p + '%'; }, () => batal); if (b) { unduh(b, slug(ini.nama) + '.mp4'); kabar(`Video selesai, ${(b.size / 1e6).toFixed(1).replace('.', ',')} MB`); } });
  }

  // ---------- Kunci AI ----------
  const keadaanKunci = (k, i) => (k.tolak ? ['tolak', 'Ditolak Google, hapus lalu ganti'] : !k.sisa ? ['limit', 'Habis, terbuka lagi sekitar 15.00 WIB'] : i === kunci.findIndex(z => !z.tolak && z.sisa) ? ['pakai', k.sisa < k.model ? 'Dipakai, model cadangan' : 'Dipakai sekarang'] : ['', k.sisa < k.model ? 'Siap, model cadangan' : 'Siap']);
  function gambarKunci() {
    ini = null; const nama = ($('#k-nama') || {}).value || '', isi = ($('#k-isi') || {}).value || '';
    $('#layar').innerHTML = admin('kunci', `<div class="kepala"><div><small>Kunci Gemini untuk suara tokoh di video</small><h1>Kunci AI</h1></div></div><div class="dua"><div>
      <div class="kunci">${kunci === null ? `<p class="${galatKunci ? 'galat' : 'muted'}" style="padding:26px;text-align:center">${galatKunci ? aman(galatKunci) + ' <button class="btn kecil-btn" data-muat-kunci>Coba lagi</button>' : 'Memuat…'}</p>` : kunci.map((k, i) => { const [s, n] = keadaanKunci(k, i); return `<div class="baris" draggable="true" data-k="${i}"><span class="muted" title="Geser untuk mengubah urutan">${I.geser}</span><b>${aman(k.nama)}</b><span>•••• ${aman(k.akhir)}</span><span class="status ${s}">${n}</span><button class="ikon" data-hapus-kunci="${i}" aria-label="Hapus ${aman(k.nama)}" title="Hapus">${I.hapus}</button></div>`; }).join('') || '<p class="muted" style="padding:26px;text-align:center">Belum ada kunci. Tanpa kunci, gambar dan video tetap bisa dibuat, dan suaranya bisa Anda rekam sendiri.</p>'}</div>
      <form class="tambah" id="fkunci"><label class="kolom">Nama<input class="isian" id="k-nama" placeholder="Cadangan 1" maxlength="30" value="${aman(nama)}"></label><label class="kolom">Kunci API<input class="isian" id="k-isi" type="password" autocomplete="off" data-lpignore="true" data-1p-ignore placeholder="Tempel dari Google AI Studio" required minlength="20" value="${aman(isi)}"></label><button class="btn utama">Cek & simpan</button></form><p id="k-pesan" class="galat" role="alert" style="margin-top:12px"></p></div>
      <aside><div><h2>Pindah sendiri kalau habis</h2><p>Dimulai dari yang paling atas. Kalau jatahnya habis, pekerjaan yang sama dilanjutkan kunci di bawahnya.</p></div><div><h2>Pakai akun Google yang berbeda</h2><p>Jatah gratis dihitung per proyek Google. Dua kunci dari proyek yang sama akan habis bersamaan.</p></div><div><h2>Supaya tetap gratis</h2><p>Buat kuncinya di proyek yang tidak memasang tagihan (billing).</p></div><div><h2>Tempat menyimpan</h2><p>Kunci disimpan di bot, tidak di halaman ini. Yang terlihat hanya 4 huruf terakhir.</p></div></aside></div>`);
  }
  async function aturKunci(isi, tombol) { if (tombol) tombol.disabled = true; try { await api({ aksi: 'aturKunciAI', ...isi }); return true; } catch (e) { const p = $('#k-pesan'); if (p) p.textContent = e.message; else kabar(e.message); return false; } finally { if (tombol && tombol.isConnected) tombol.disabled = false; } }

  // ---------- Perpindahan ----------
  const LAYAR = { daftar: gambarDaftar, gambar: studio, video, kunci: gambarKunci };
  async function pindah(k) { hentikan(); if (ini && k !== layar && ['daftar', 'kunci'].includes(k)) { const x = ini; await simpanSekarang(x); const i = karya.findIndex(z => z.id === x.id); if (i >= 0) karya[i] = salinan(x); } layar = k; LAYAR[k](); bilahSuara(); history.replaceState(null, '', k === 'kunci' ? '#kunci' : location.pathname); if (k === 'kunci' && !kunci) muatKunci(); }

  // ---------- Klik ----------
  $('#kotak').addEventListener('close', () => { if ($('#daftar-suara')) { hentikan(); kini = -1; $('#kotak').innerHTML = ''; } });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'), m = $('#menu'); if (m && !m.hidden && !e.target.closest('[data-unduh]')) m.hidden = true; if (!b) return; const d = b.dataset;
    if ('tutup' in d) return $('#kotak').close(); if (d.masuk !== undefined) { b.disabled = true; try { await GOOGLE.masuk(true); mulai(); } catch (x) { layarMasuk(x.message); } return; }
    if (d.aksi === 'tema') { const baru = b.title.includes('gelap') ? 'dark' : 'light'; document.documentElement.dataset.theme = baru; try { localStorage.setItem('dk_admin_tema', baru); } catch (x) { /* mode privat */ } return layar === 'kunci' ? gambarKunci() : gambarDaftar(); }
    if (d.aksi === 'mode') { if (d.mode === 'mobile') { try { localStorage.setItem('dk_admin_tampilan', 'mobile'); } catch (x) { /* mode privat */ } location.href = 'admin.html'; } return; } if (d.aksi === 'akun') { location.href = 'admin.html#akun'; return; }
    if (d.ke) return pindah(d.ke); if ('baru' in d) return dialogBaru(); if (d.bentuk) { bentukBaru = d.bentuk; return dialogBaru(); } if (d.cara) { caraBaru = d.cara; return dialogBaru(); } if (d.saring) { saring = d.saring; return gambarDaftar(); }
    if ('contoh' in d) { const j = await ambilContoh(); return buka(await tambahKarya('video', j.judul, j)); } if (d.karya) return buka(karya.find(x => x.id === d.karya));
    if (d.ganda) { const x = karya.find(z => z.id === d.ganda); await tambahKarya(x.jenis, x.nama + ' (salinan)', salinan(x.isi)); return gambarDaftar(); }
    if (d.buang) { const x = karya.find(z => z.id === d.buang); return yakin(`Hapus "${x.nama}"?`, 'Konten ini dihapus dari browser ini dan tidak bisa dikembalikan. Berkas yang sudah diunduh tetap ada.', 'Hapus', async () => { await simpanan('karya', 'delete', x.id); karya = karya.filter(z => z !== x); gambarDaftar(); }); }
    if (d.tab) { tabSifat = d.tab; (layar === 'video' ? panelVideo : gambarSifat)(); $('#sifat').scrollTop = 0; return; }
    if (b.id === 'urung') return mundur(lalu, nanti); if (b.id === 'ulang') return mundur(nanti, lalu); if (b.id === 'main') return mainkan(); if (b.id === 'semua-suara') return tanpaSuara().length ? mulaiSuara(tanpaSuara().map(x => x.q)) : dialogSuara(); if ('bilah' in d) return bukaRincian(); if (Object.keys(d).some(k => /^s[A-Z]/.test(k)) && $('#daftar-suara')) return klikSuara(d);
    if ('unduh' in d) { m.hidden = !m.hidden; m.innerHTML = (layar === 'video' ? [['mp4', 'Video MP4', '1080 × 1920'], ['sampul', 'Sampul', 'JPG dari bingkai yang sedang tampil'], ['teks', 'Teks postingan', 'Salin'], ['json', 'JSON cerita', 'Untuk cadangan']] : [['jpg', 'Slide ini', 'JPG'], ['zip', 'Semua slide', 'ZIP, ukuran yang sedang dipilih'], ['dua', 'Feed dan story', 'ZIP, dua folder'], ['teks', 'Teks postingan', 'Salin']]).map(([k, a, c]) => `<button data-ambil="${k}">${a}<small>${c}</small></button>`).join(''); return; }
    if (d.ambil || 'salinTeks' in d) { const k = d.ambil || 'teks', n = slug(ini.nama);
      if (k === 'mp4') return dialogUnduhVideo(); if (k === 'sampul') { lukisVideo(); return $('#vid').toBlob(z => unduh(z, n + '-sampul.jpg'), 'image/jpeg', .93); } if (k === 'json') return unduh(new Blob([JSON.stringify(J(), null, 2)], { type: 'application/json' }), n + '.json'); if (k === 'jpg') return unduh(await jadiJpg(S(), ini.isi.uk), `${n}-${ke + 1}.jpg`);
      if (k === 'teks') { const s = layar === 'video' ? [J().unggahan.teks, (R && R.unggahan.tagar || []).join(' ')].filter(Boolean).join('\n\n') : ini.isi.teks; if (!s) return kabar('Teks postingan masih kosong'); await navigator.clipboard.writeText(s); return kabar('Teks postingan disalin'); }
      const q = [], x = ini.isi; for (const u of k === 'dua' ? ['feed', 'story'] : [x.uk]) for (let i = 0; i < x.slide.length; i++) q.push([`${n}/${k === 'dua' ? u + '/' : ''}${String(i + 1).padStart(2, '0')}.jpg`, await jadiJpg(x.slide[i], u)]); if (x.teks) q.push([`${n}/teks.txt`, new Blob([x.teks])]); unduh(await zip(q), n + '.zip'); return kabar(`${x.slide.length} slide diunduh`); }
    if (layar === 'kunci') { if ('muatKunci' in d) { galatKunci = ''; gambarKunci(); return muatKunci(); } if (d.hapusKunci) { const k = kunci[d.hapusKunci]; return yakin(`Hapus kunci "${k.nama}"?`, 'Kunci dihapus dari bot. Untuk memakainya lagi, tempel ulang dari Google AI Studio.', 'Hapus', async () => { await api({ aksi: 'aturKunciAI', cara: 'hapus', i: +d.hapusKunci, akhir: k.akhir }); gambarKunci(); }); } return; }
    if (layar === 'gambar') {
      const q = ini.isi.slide; if (d.uk) { ini.isi.uk = d.uk; simpan(); gambarStudio(); } else if (d.i) { ke = +d.i; gambarStudio(); }
      else if (d.slide === 'tambah') { catat(); q.push({ jenis: 'daftar', tema: S().tema, label: '', judul: 'Judul baru', baris: 'Poin pertama\nPoin kedua', kecil: '' }); ke = q.length - 1; tabSifat = 'isi'; simpan(); gambarStudio(); } else if (d.slide === 'salin') { catat(); q.splice(ke + 1, 0, { ...S() }); ke++; simpan(); gambarStudio(); } else if (d.slide === 'hapus') { if (q.length < 2) return kabar('Sisakan minimal satu slide'); catat(); q.splice(ke, 1); ke = Math.min(ke, q.length - 1); simpan(); gambarStudio(); }
      else if (d.jenis) ubah(s => { s.jenis = d.jenis; if (!s.baris) s.baris = (contohSlide().find(x => x.jenis === d.jenis) || {}).baris || ''; }); else if ('tokoh' in d) ubah(s => { s.tokoh = d.tokoh; if (d.tokoh && !s.sk) Object.assign(s, { x: 540, y: 1330, sk: 1, rasa: 'biasa', tangan: 'santai', lirik: 0 }); if (d.tokoh && !rasaUntuk(d.tokoh).includes(s.rasa)) s.rasa = 'biasa'; }); else if (d.rasa) ubah(s => { s.rasa = d.rasa; }); else if (d.tangan) ubah(s => { s.tangan = d.tangan; }); else if (d.tema) ubah(s => { s.tema = d.tema; }); else if ('semua' in d) { catat(); q.forEach(s => (s.tema = S().tema)); simpan(); gambarStudio(); } return;
    }
    if (layar !== 'video') return;
    if (d.klip) return keAdegan(+d.klip);
    if (d.adegan) { const q = J().adegan; if (d.adegan === 'hapus' && q.length < 2) return kabar('Sisakan minimal satu adegan'); if (d.adegan === 'kiri' && !ke || d.adegan === 'kanan' && ke === q.length - 1) return;
      ubahV(a => { const baruId = z => { delete z.id; return z; }; if (d.adegan === 'hapus') { q.splice(ke, 1); ke = Math.min(ke, q.length - 1); } else if (d.adegan === 'salin') { q.splice(ke + 1, 0, baruId(salinan(a))); ke++; } else if (d.adegan === 'tambah') { q.splice(ke + 1, 0, { judul: 'Adegan baru', latar: salinan(a.latar), kamera: {}, transisi_keluar: {}, objek: a.objek.length ? [{ pakai: a.objek[0].pakai }] : [], dialog: [], teks_layar: a.objek.length ? [] : [{ teks: 'Tulis di sini' }], bunyi: [] }); ke++; } else { const [z] = q.splice(ke, 1); ke += d.adegan === 'kiri' ? -1 : 1; q.splice(ke, 0, z); } }, false); return keAdegan(ke); }
    if (d.isi) return ubahV(a => { if (d.isi === 'dialog') { const s = [...a.dialog].reverse().map(z => z.siapa), siapa = s[1] || s[0] || (RA() && RA().objek.find(z => z.emosi) || {}).siapa || 'narator'; a.dialog.push({ siapa, ucap: 'Kalimat baru.', emosi: 'biasa' }); } else a[d.isi].push(d.isi === 'bunyi' ? { nama: 'pop', detik: 0 } : { teks: 'Tulisan baru', letak: 'atas' }); });
    if (d.hapusP) { const [o, k] = jalurP(d.hapusP), a = AD(); if (a.dialog.length + a.objek.length + a.teks_layar.length === 1 && !d.hapusP.includes('.bunyi.')) return kabar('Adegan tidak boleh kosong'); return ubahV(() => { if (d.hapusP.includes('.dialog.')) { AD().bunyi = AD().bunyi.filter(z => z.dialog !== +k); AD().bunyi.forEach(z => { if (z.dialog > +k) z.dialog--; }); } o.splice(+k, 1); }); }
    if ('latar' in d) return pilihGambar('Pilih latar', Object.entries(KATALOG.latar).map(([k, l]) => [k, l.nama]), (c, k) => cuplikLatar(c, { id: k, waktu: KATALOG.latar[k].waktu[0], warna: '#0e7c86' }), RA() && RA().latar.id, k => ubahV(a => { const w = RA() && RA().latar.waktu; a.latar = { id: k, waktu: KATALOG.latar[k].waktu.includes(w) ? w : KATALOG.latar[k].waktu[0], ...(k === 'polos' && { warna: '#0e7c86' }) }; }));
    if (d.waktu) return ubahV(a => { a.latar = { ...RA().latar, waktu: d.waktu }; }); if (d.polos) return ubahV(a => { a.latar = { id: 'polos', warna: d.polos }; });
    if (d.objek) { pilihan = +d.objek; return panelVideo(); } if (d.emosi) return ubahV(a => { pastikanObjek(pilihan); a.objek[pilihan].emosi = d.emosi; const q = RA().dialog[0]; if (q && jam >= waktu[ke].awal && a.dialog.length) jam = waktu[ke].awal + (ke ? R.adegan[ke - 1].transisi_keluar.durasi : 0) + .02; });
    if ('tambahObjek' in d) return pilihGambar('Tambah tokoh atau benda', Object.entries(KATALOG.objek).map(([k, o]) => [k, o.nama]), (c, k) => cuplikObjek(c, k), '', k => { if (AD().objek.some(z => idObjek(z.pakai) === k)) return kabar(namaObjek(k) + ' sudah ada di adegan ini'); ubahV(a => { if (RA()) pastikanObjek(RA().objek.length - 1); a.objek.push({ pakai: Object.keys(J().pemeran).find(z => idObjek(z) === k) || k }); pilihan = a.objek.length - 1; }); });
    if ('hapusObjek' in d) { const s = RA(), x = s.objek[pilihan]; if (AD().dialog.some(q => slug(q.siapa) === x.siapa && !q.di_luar_layar)) return kabar('Tokoh ini masih bicara. Hapus dulu dialognya.'); if (AD().objek.length === 1 && !AD().dialog.length && !AD().teks_layar.length) return kabar('Adegan tidak boleh kosong'); return ubahV(a => { a.objek.splice(pilihan, 1); a.objek.forEach(z => { if (z.dipegang && slug(z.dipegang) === x.siapa) delete z.dipegang; }); pilihan = 0; }); }
    const kal = d.buat ?? d.tukar ?? d.dengar ?? d.rekam ?? d.unggah; if (kal !== undefined) { const q = RA() && RA().dialog[kal]; if (!q || H.tolak.length) return kabar('Perbaiki dulu yang ditandai merah.'); if (d.tukar) { if (membuat) return kabar('Tunggu sampai suaranya selesai dibuat'); await tukarKlip(kunciKlip(q.ucap, q.suara)); return mainKlip(klipJadi(q).x); } if (d.dengar) return mainKlip(klipJadi(q).x); if (d.rekam) return dialogRekam(q); if (d.buat) return mulaiSuara([q]); const f = await berkasTeks('audio/*'); if (!f) return; try { const x = await bacaSuara(await f.arrayBuffer()); if (x.length > 48000 * 60) return kabar('Berkasnya lebih dari 1 menit'); await taruhKlip(kunciKlip(q.ucap, q.suara), A.ratakan(x), 'sendiri'); setelahSuara(); } catch (x) { kabar('Berkas suara tidak bisa dibaca. Pakai MP3, WAV, atau M4A.'); } return; }
    if ('salinJson' in d) { await navigator.clipboard.writeText($('#f-json').value); return kabar('JSON disalin'); } if ('muatJson' in d) { const f = await berkasTeks('.json,application/json,.txt'); if (f) $('#f-json').value = await f.text(); return; }
    if ('terapkan' in d) { const s = $('#f-json').value, h = P.periksa(s, KATALOG, { suara: SUARA }); if (h.status === 'ditolak') { $('#p-json').innerHTML = pesan(h.tolak, 'tolak'); return kabar('Belum diterapkan. Lihat yang ditandai merah.'); } catat(); ini.isi = JSON.parse(s.replace(/^\uFEFF/, '')); rapikan(ini.isi); ke = Math.min(ke, J().adegan.length - 1); hentikan(); simpan(); hitung(); panelVideo(); kabar('JSON diterapkan'); }
  });

  // ---------- Ketikan ----------
  let tundaHitung = 0;
  function isiP(x, lepas) {
    const p = x.dataset.p; if (!lepas) catatKetikan(); else catat(); const o3 = /^adegan\.\d+\.objek\.(\d+)\./.exec(p); if (o3) pastikanObjek(+o3[1]); const [o, k] = jalurP(p), v = x.type === 'checkbox' ? x.checked : 'angka' in x.dataset ? +x.value : x.value; if (v === '' && !/\.(ucap|teks)$/.test(p)) delete o[k]; else o[k] = v;
    if (/\.objek\.\d+\.sudut$/.test(p)) { const id = RA() && RA().objek[pilihan].objek; if (o.emosi && !emosiUntuk(id, v).includes(o.emosi) && v !== 'belakang') delete o.emosi; } if (/\.dialog\.\d+\.siapa$/.test(p)) { delete o.sudut; delete o.di_luar_layar; delete o.dari; } simpan();
  }
  document.addEventListener('input', e => {
    const x = e.target, d = x.dataset; if (x.id === 'nama' && ini) { ini.nama = x.value || 'Tanpa nama'; return simpan(); } if (x.id === 'cari') return $$('.karya').forEach(k => (k.hidden = !k.dataset.nama.includes(x.value.toLowerCase())));
    if (layar === 'gambar') { if (x.id === 'f-teks') { ini.isi.teks = x.value; return simpan(); } if (!d.f && !d.r) return; catatKetikan(); S()[d.f || d.r] = d.r ? +x.value : x.value; simpan(); gambarLembar(); return kanvas($$('.kecil canvas')[ke], S(), 240, ini.isi.uk); }
    if (layar === 'video' && d.p && x.tagName !== 'SELECT' && x.type !== 'checkbox') { hentikan(); isiP(x); clearTimeout(tundaHitung); tundaHitung = setTimeout(() => { if (layar === 'video') hitung(); }, x.type === 'range' ? 30 : 350); }
  });
  document.addEventListener('change', e => {
    const x = e.target; if (layar !== 'video') return; if (x.dataset.suara) return ubahV(() => { const k = Object.keys(J().pemeran).find(z => slug(z) === x.dataset.suara) || x.dataset.suara, p = J().pemeran[k] = J().pemeran[k] || {}, q = kalimat().find(z => z.q.siapa === x.dataset.suara).q; if (!p.suara) p.suara = { laju: q.suara.laju }; p.suara.nama = x.value; });
    if (x.dataset.p && (x.tagName === 'SELECT' || x.type === 'checkbox')) { hentikan(); isiP(x, true); hitung(); panelVideo(); } else if (x.dataset.p && /\.dialog\.|\.judul$/.test(x.dataset.p)) { clearTimeout(tundaHitung); hitung(); const f = e.relatedTarget; setTimeout(() => { const k = document.activeElement; if (layar === 'video' && !(k && k.matches('#sifat input, #sifat textarea, #sifat select')) && !f) panelVideo(); }, 150); }
  });
  document.addEventListener('submit', async e => { if (e.target.id !== 'fkunci') return; e.preventDefault(); const p = $('#k-pesan'); p.textContent = ''; if (await aturKunci({ cara: 'tambah', nama: $('#k-nama').value, kunci: $('#k-isi').value.trim() }, e.target.querySelector('button'))) { $('#k-nama').value = ''; $('#k-isi').value = ''; gambarKunci(); kabar('Kunci dicek dan disimpan'); } });
  document.addEventListener('keydown', e => { if (!['gambar', 'video'].includes(layar) || $('#kotak').open || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey) { if (k === 'z' && !e.shiftKey) { e.preventDefault(); mundur(lalu, nanti); } else if (k === 'y' || k === 'z') { e.preventDefault(); mundur(nanti, lalu); } } else if (k === ' ' && layar === 'video' && e.target.tagName !== 'BUTTON') { e.preventDefault(); mainkan(); } });

  // ---------- Geser dengan tetikus ----------
  const geserTerus = (e, gerak, usai) => { const lepas = () => { removeEventListener('pointermove', gerak); removeEventListener('pointerup', lepas); usai(); }; addEventListener('pointermove', gerak); addEventListener('pointerup', lepas); };
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('#bingkai')) { e.preventDefault(); catat(); const s = S(), besar = e.target.tagName === 'I', a = { x: e.clientX, y: e.clientY, sx: s.x, sy: s.y, sk: s.sk }, k = $('#lembar').clientWidth / 1080; return geserTerus(e, v => { const dx = (v.clientX - a.x) / k, dy = (v.clientY - a.y) / k; if (besar) s.sk = Math.max(.5, Math.min(2, a.sk + (dx - dy) / 700)); else { s.x = a.sx + dx; s.y = a.sy + dy; } gambarLembar(); }, () => { simpan(); gambarStudio(); }); }
    if (e.target.id === 'vid' && R && !H.tolak.length) {
      hentikan(); const c = e.target.getBoundingClientRect(), px = (e.clientX - c.left) / c.width, py = (e.clientY - c.top) / c.height, i = adeganDi(jam); if (i !== ke) keAdegan(i, false); const calon = RA().objek.map((x, k) => ({ x, k, jauh: Math.hypot((px - x.x) * 1.1, (py - (x.y - (x.dipegang ? 9 : .13 * x.ukuran))) * 1.2) })).filter(z => !z.x.dipegang).sort((a, b) => a.jauh - b.jauh)[0]; if (!calon || calon.jauh > .32) return;
      e.preventDefault(); const sebelum = foto(); let geser = false; pilihan = calon.k; const ax = calon.x.x, ay = calon.x.y;
      return geserTerus(e, v => { const dx = (v.clientX - e.clientX) / c.width, dy = (v.clientY - e.clientY) / c.height; if (!geser && Math.hypot(dx, dy) < .008) return; if (!geser) { geser = true; pastikanObjek(calon.k); lalu.push(sebelum); nanti = []; } const o = AD().objek[calon.k]; o.x = +Math.max(-.2, Math.min(1.2, ax + dx)).toFixed(3); o.y = +Math.max(-.2, Math.min(1.3, ay + dy)).toFixed(3); const z = R.adegan[ke].objek[calon.k]; z.x = o.x; z.y = o.y; susunWaktu(); lukisVideo(); }, () => { tabSifat = 'tokoh'; if (geser) { simpan(); hitung(); tombolUrung(); } panelVideo(); });
    }
    const w = e.target.closest('#trek'); if (w && R && !e.target.closest('.klip')) { const c = w.getBoundingClientRect(); hentikan(); jam = Math.max(0, Math.min(durasi - .01, (e.clientX - c.left - 84) / (c.width - 84) * durasi)); lukisVideo(); }
  });
  let bawa = null; document.addEventListener('dragstart', e => { const k = e.target.closest && e.target.closest('.kecil, .baris'); bawa = k ? { slide: k.classList.contains('kecil'), i: +(k.dataset.i ?? k.dataset.k) } : null; });
  const tujuan = e => bawa && e.target.closest(bawa.slide ? '.kecil' : '.baris'); document.addEventListener('dragover', e => { const k = tujuan(e); if (k) { e.preventDefault(); $$('.tuju').forEach(x => x.classList.remove('tuju')); k.classList.add('tuju'); } });
  document.addEventListener('drop', async e => { const k = tujuan(e); if (!k) return; e.preventDefault(); const { slide, i } = bawa; bawa = null; if (slide) { catat(); const [s] = ini.isi.slide.splice(i, 1); ke = +k.dataset.i; ini.isi.slide.splice(ke, 0, s); simpan(); gambarStudio(); } else if (i !== +k.dataset.k) { await aturKunci({ cara: 'pindah', i, akhir: kunci[i].akhir, ke: +k.dataset.k }); gambarKunci(); } });
  addEventListener('resize', () => { if (innerWidth < 1100) return; if (layar === 'gambar') gambarLembar(); if (layar === 'video') ukurVideo(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && jalan) hentikan(); });

  // ---------- Mulai ----------
  const layarMasuk = p => { $('#layar').innerHTML = `<div class="masuk"><img src="ikon/logo.svg" alt=""><h1>Buat konten</h1><p class="muted">Masuk dengan akun admin yang sama seperti di halaman admin.</p>${p ? `<p class="galat">${aman(p)}</p>` : ''}<button class="btn utama" data-masuk>Masuk dengan Google</button><a href="admin.html" class="muted">Kembali ke admin</a></div>`; };
  async function mulai() {
    if (!GOOGLE.token()) return layarMasuk(''); pindah(location.hash === '#kunci' ? 'kunci' : 'daftar'); if (layar !== 'kunci') await muatKunci(); if (/bukan admin/i.test(galatKunci)) return layarMasuk(galatKunci);
  }
  await Promise.race([Promise.all([...HALUS.FONT, '800 40px "Baloo 2"', '600 40px "Baloo 2"', '40px "Patrick Hand"', ...[500, 600, 700, 800].map(x => `${x} 40px "Plus Jakarta Sans"`)].map(f => document.fonts.load(f, 'Aa'))).catch(() => {}), new Promise(o => setTimeout(o, 4000))]);
  mulai();
})();
