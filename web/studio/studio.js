/**
 * Studio konten (web/studio.html), dibuka dari halaman admin. Tata letak dan gerakan jari untuk HP ada di hp.css dan hp.js.
 *   - Video: JSON cerita → diperiksa (periksa.js) → digambar kode (stok.js, perender.js) → MP4 dibuat di browser ini. Tanpa biaya gambar.
 *   - Gambar: slide feed/story yang disusun di editor.js dari bahan yang sama (data dan templatnya di susun.js), diunduh sebagai JPG atau ZIP.
 *   - Galeri konten dan Akun sosmed: hasil render di Drive dan postingnya, ada di galeri.js.
 *   - Closing: satu slide promosi untuk akhir konten, gambar maupun video (closing.js). Disunting di editor gambar yang sama.
 *   - Pustaka: daftar semua bahan yang tersedia (tokoh, benda, latar, slide, suara, musik, efek).
 *   - Buat banyak: satu topik jadi banyak ide lalu JSON-nya, ada di borongan.js.
 *   - Suara tokoh: Gemini TTS gratis lewat bot (bot/Kode.gs → suaraAI_). Kunci API tersimpan di bot, tidak pernah sampai ke halaman ini.
 * Konten dan foto unggahan tersimpan di browser ini (IndexedDB 'dk_studio') dan di Drive pemilik bot (awan.js). Suara video ikut ke Drive sebagai satu berkas per video (suara-awan.js). Cadangan semuanya satu berkas .dkstudio.
 */
(async () => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { t } = HALUS.ALAT, { rata } = HALUS.CERITA, { JUDUL } = SIAP.ALAT, P = PERIKSA, A = SUARA_ALAT, salinan = x => JSON.parse(JSON.stringify(x));
  const ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { tutup: ik('<path d="M6 6l12 12M18 6L6 18"/>'), atas: ik('<path d="M12 19V6M6 12l6-6 6 6"/>'), pindahKiri: ik('<path d="M19 12H6M11 6l-6 6 6 6"/>'), pindahKanan: ik('<path d="M5 12h13M13 6l6 6-6 6"/>'), penuh: ik('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), lain: ik('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'), cek: ik('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), bintang: ik('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'), ingat: ik('<path d="M12 8v5M12 16.5h.01M12 3l9.5 17h-19z"/>'), tumpuk: ik('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), konten: ik('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 5"/><circle cx="15.5" cy="8.5" r="1.3"/>'), kunci: ik('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>'), kembali: ik('<path d="M15 5l-7 7 7 7"/>'), urung: ik('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 016 6"/>'), ulang: ik('<path d="M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6"/>'), unduh: ik('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'), tambah: ik('<path d="M12 5v14M5 12h14"/>'), salin: ik('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), hapus: ik('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), main: ik('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'), jeda: ik('<path d="M8 5v14M16 5v14"/>'), geser: ik('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'), kiri: ik('<path d="M14 6l-6 6 6 6"/>'), kanan: ik('<path d="M10 6l6 6-6 6"/>'), mik: ik('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'), unggah: ik('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'), suara: ik('<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6"/>') };
  // Popover supaya tetap terlihat di atas kotak dialog
  const kabar = s => { const k = $('#kabar'); k.textContent = s; k.hidden = false; if (k.showPopover) { if (k.matches(':popover-open')) k.hidePopover(); k.showPopover(); } clearTimeout(kabar.t); kabar.t = setTimeout(() => { k.hidden = true; if (k.hidePopover) k.hidePopover(); }, 3200); };
  const unduh = (blob, nama) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  const slug = s => String(s || 'konten').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'konten', huruf1 = s => s[0].toUpperCase() + s.slice(1).replace(/[-_]/g, ' ');
  const opsi = (daftar, kini) => daftar.map(x => { const [v, n] = Array.isArray(x) ? x : [x, huruf1(x)]; return `<option value="${aman(v)}" ${v === kini ? 'selected' : ''}>${aman(n)}</option>`; }).join('');

  // ---------- Simpanan di browser ini ----------
  const db = await new Promise((ok, gagal) => { const r = indexedDB.open('dk_studio', 2); r.onupgradeneeded = () => { for (const [n, k] of [['karya', 'id'], ['suara', 'kunci'], ['gambar', 'id']]) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: k }); }; r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); }).catch(() => null);
  const simpanan = (toko, cara, ...isi) => new Promise((ok, gagal) => { if (!db) return ok(cara === 'getAll' ? [] : undefined); const r = db.transaction(toko, cara.startsWith('get') ? 'readonly' : 'readwrite').objectStore(toko)[cara](...isi); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
  if (db && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // supaya browser tidak menghapusnya saat penyimpanan penuh
  let karya = await simpanan('karya', 'getAll'), ini = null; // ini: konten yang sedang dibuka { id, jenis, nama, isi, diubah }
  const tulisStatus = s => { const x = $('#tersimpan'); if (x) x.textContent = s; };
  function simpan() { if (!ini) return; ini.diubah = Date.now(); tulisStatus('Menyimpan…'); clearTimeout(simpan.t); const x = ini; simpan.t = setTimeout(() => simpanSekarang(x), 500); }
  async function simpanSekarang(x) { clearTimeout(simpan.t); if (!x) return; try { await simpanan('karya', 'put', salinan(x)); tulisStatus(db ? 'Tersimpan di browser ini' : 'Browser ini tidak bisa menyimpan'); if (x.diubah !== x.awan) awan.kirimNanti(); } catch (e) { tulisStatus('Gagal menyimpan'); } }
  addEventListener('pagehide', () => { if (ini) simpanSekarang(ini); });

  // ---------- Bot ----------
  let kunci = null, galatKunci = '';
  /** diam: pekerjaan di belakang layar, tidak boleh memunculkan kotak masuk. */
  async function api(isi, diam) {
    if (!diam && GOOGLE.segarkanKalauPerlu) await GOOGLE.segarkanKalauPerlu(); const token = GOOGLE.token(); if (!token) { if (!diam) mintaMasuk(); throw Object.assign(Error('Sesi login sudah habis. Masuk lagi, lalu ulangi.'), { sesi: true }); }
    let j; try { j = await (await fetch(KONFIG.bayar.urlBot + '?api=1', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, ...isi }) })).json(); } catch (e) { throw Error('Tidak bisa terhubung ke bot. Periksa koneksi internet, lalu coba lagi.'); }
    if (j.galat) { if (!diam && /sesi login/i.test(j.galat)) mintaMasuk(); throw Error(j.galat === 'Aksi tidak dikenal.' ? 'Bot belum diperbarui. Tunggu beberapa menit setelah pembaruan, lalu coba lagi.' : j.galat); } if (j.kunci) kunci = j.kunci; return j;
  }
  const muatKunci = async () => { try { await api({ aksi: 'kunciAI' }); galatKunci = ''; } catch (e) { galatKunci = e.message; } if (layar === 'kunci') gambarKunci(); };
  const mintaMasuk = () => dialog(`<h1 id="jb">Masuk lagi</h1><p class="muted">Sesi login admin sudah habis. Pekerjaan Anda di sini tidak hilang.</p>`, 'Masuk dengan Google', async () => { await GOOGLE.masuk(false); muatKunci(); awan.sinkron(); });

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
  const KATALOG = await (await fetch('studio/katalog.json', { cache: 'no-cache' })).json(), HIDUP = P.HIDUP, objekKatalog = id => KATALOG.objek[id], namaObjek = id => (objekKatalog(id) || { nama: id }).nama;
  const { denganPena, bingkai: ukurBenda } = SUSUN; SUSUN.aturKatalog(KATALOG);
  /** Gambar kecil satu objek: orang tampil sebatas dada, benda tampil utuh. */
  const cuplikObjek = (c, id, sudut = 'depan', rasa = 'biasa', besar = 1) => { const orangKah = STOK.orang.includes(id), u = orangKah ? null : ukurBenda(id); denganPena(c, 160 * besar, 150 * besar, () => { g.scale(besar, besar); if (orangKah) { g.translate(80, 224); g.scale(.4, .4); } else { const k = Math.min(116 / u[2], 112 / u[3], 1.4); g.translate(80 - (u[0] + u[2] / 2) * k, 77 - (u[1] + u[3] / 2) * k); g.scale(k, k); } STOK.objek[id](sudut, { rasa, mulut: 0, t: 1 }); }); };
  /** Tokoh utuh dari kepala sampai sepatu; hewan dan benda hidup berdiri di lantai yang sama. */
  const cuplikUtuh = (c, id, sudut = 'depan', rasa = 'biasa', besar = 1, lain = {}) => denganPena(c, 160 * besar, 260 * besar, () => { g.scale(besar, besar); if (STOK.orang.includes(id)) { g.translate(80, 146); g.scale(.235, .235); } else { const u = ukurBenda(id), k = Math.min(136 / u[2], 220 / u[3], .5); g.translate(80 - (u[0] + u[2] / 2) * k, 249 - (u[1] + u[3]) * k); g.scale(k, k); } STOK.objek[id](sudut, { rasa, mulut: 0, t: 1, lantai: 1, ...lain }); });
  /** Satu gerakan badan pada detik t; tanpa t, gambar diam di saat yang paling jelas. */
  const cuplikGerak = (c, id, aksi, t, besar = 2) => denganPena(c, 160 * besar, 190 * besar, () => {
    const orangKah = STOK.orang.includes(id), u = orangKah ? GERAKAN.bidang(aksi) : ukurBenda(id), k = orangKah ? Math.min(156 / u[2], 184 / u[3]) : Math.min(104 / u[2], 132 / u[3], .5), ta = t === undefined ? GERAKAN.saat(aksi) : t % (GERAKAN.lama(aksi) * 20); g.scale(besar, besar); g.translate(80 - (u[0] + u[2] / 2) * k, 186 - (u[1] + u[3]) * k); g.scale(k, k);
    if (aksi === 'loncat') g.translate(0, -Math.abs(Math.sin(ta * 6.5)) * 60); if (aksi === 'ayun') g.rotate(Math.sin(ta * 2.4) * .035); if (aksi === 'bergetar' && ta % 1.3 < .4) g.rotate(Math.sin(ta * 70) * .05);
    STOK.objek[id]('depan', { rasa: 'biasa', mulut: 0, t: ta, ta: aksi === 'pingsan' ? ta % 3.6 : ta, lantai: 1, aksi });
  });
  /** Memutar gambar selama terlihat. daftar: [kanvas, lukis(detik)]. Berhenti sendiri saat kanvasnya hilang; diam kalau perangkat meminta gerakan dikurangi. */
  function hidupkan(daftar) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return daftar.forEach(([c, f]) => f()); const tampak = new Set(), lukis = new Map(daftar), mata = new IntersectionObserver(q => q.forEach(z => (z.isIntersecting ? tampak.add(z.target) : tampak.delete(z.target)))); daftar.forEach(([c, f]) => { f(0); mata.observe(c); }); let lalu = 0; const awal = performance.now();
    requestAnimationFrame(function maju(n) { if (!daftar.some(([c]) => c.isConnected && c.closest('dialog, #layar'))) return mata.disconnect(); const d = daftar[0][0].closest('dialog'); if (d && !d.open) return mata.disconnect(); if (n - lalu > 38) { lalu = n; tampak.forEach(c => lukis.get(c)((n - awal) / 1000)); } requestAnimationFrame(maju); });
  }
  const cuplikLatar = (c, l) => denganPena(c, 135, 240, () => { g.scale(.125, .125); STOK.latar[l.id](1, l); });
  /** Pemilih bergambar. butir: [kode, nama, kata pencarian]. Gambarnya dibuat saat hampir terlihat, dan daftar panjang bisa dicari. */
  function pilihGambar(judul, butir, lukis, kini, ok) {
    dialog(`<h1 id="jb">${judul}</h1>${butir.length > 30 ? '<input class="isian" data-cari-pilih type="search" placeholder="Cari" aria-label="Cari">' : ''}<div class="kisi besar">${butir.map(([k, n, z = '']) => `<button type="button" data-pilih="${aman(k)}" data-kata="${aman(`${n} ${k} ${z}`.toLowerCase())}" aria-pressed="${k === kini}"><canvas></canvas><span>${aman(n)}</span></button>`).join('')}</div>`, '', null, d => {
      const intip = new IntersectionObserver(q => q.forEach(z => { if (z.isIntersecting) { intip.unobserve(z.target); lukis(z.target, z.target.parentNode.dataset.pilih); } }), { rootMargin: '300px' }), semua = [...d.querySelectorAll('[data-pilih]')];
      semua.forEach(b => { intip.observe(b.firstChild); b.onclick = () => { d.close(); ok(b.dataset.pilih); }; }); const c = d.querySelector('[data-cari-pilih]'); if (c) c.oninput = () => semua.forEach(b => (b.hidden = !b.dataset.kata.includes(c.value.trim().toLowerCase())));
    });
  }

  // ---------- Keadaan bersama ----------
  let layar = 'daftar', ke = 0, tabSifat = 'isi', lalu = [], nanti = [];
  const foto = () => JSON.stringify([ini.isi, ke]), catat = () => { lalu.push(foto()); if (lalu.length > 80) lalu.shift(); nanti = []; tombolUrung(); };
  const tombolUrung = () => { if ($('#urung')) { $('#urung').disabled = !lalu.length; $('#ulang').disabled = !nanti.length; } };
  const mundur = (a, b) => { if (!a.length) return; b.push(foto()); [ini.isi, ke] = JSON.parse(a.pop()); simpan(); if (layar === 'gambar') editor.gambar(); else { hentikan(); GW.lepas(); hitung(); ke = Math.min(ke, waktu.length - 1); if (waktu[ke] && adeganDi(jam) !== ke) jam = Math.min(waktu[ke].awal + Math.min(1, waktu[ke].d * .6), durasi - .01); lintasan(); panelVideo(); } tombolUrung(); };
  let ketik = 0; const catatKetikan = () => { if (Date.now() - ketik > 900) catat(); ketik = Date.now(); };
  const atas = tengah => `<header class="atas"><button class="ikon" data-ke="${ini.jenis === 'closing' ? 'closing' : 'daftar'}" aria-label="Kembali ke daftar" title="Kembali">${I.kembali}</button><input class="nama" id="nama" aria-label="Nama konten" maxlength="80" value="${aman(ini.nama)}"><small class="muted" id="tersimpan">${ini.diubah === ini.awan ? 'Tersimpan di Drive' : 'Tersimpan di browser ini'}</small><div class="tengah"><button class="ikon" id="urung" title="Urungkan (Ctrl+Z)" aria-label="Urungkan">${I.urung}</button><button class="ikon" id="ulang" title="Ulangi (Ctrl+Y)" aria-label="Ulangi">${I.ulang}</button> ${tengah}</div><button class="btn utama" data-unduh aria-haspopup="true">${I.unduh}Unduh</button><div class="menu" id="menu" hidden></div></header>`;

  // ---------- Daftar konten ----------
  const admin = (aktif, isi) => KERANGKA(aktif === 'daftar' ? 'konten' : aktif, isi);
  let saring = 'Semua', saringStatus = '', urutan = 'baru', dipilih = new Set(); const kapan = w => new Date(w).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), tanggal = s => new Date(s + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  const STATUS = { draf: 'Draf', siap: 'Siap tayang', tayang: 'Sudah tayang' };
  /** Yang tampil di Buat konten. Closing punya halamannya sendiri. */
  const konten = () => karya.filter(x => x.jenis !== 'closing'), segarDaftar = () => (layar === 'closing' ? gambarClosing() : gambarDaftar());
  const coba = (f, lain) => { try { return f(); } catch (e) { console.warn(e); return lain; } };
  const menit = d => `${Math.floor(Math.round(d) / 60)}:${String(Math.round(d) % 60).padStart(2, '0')}`;
  /** Menggambar sampul video ke kanvas c; hasilnya perkiraan durasi (tanpa rekaman suara). */
  function sampulVideo(c, isi, sampul, lebar = 420) { const h = coba(() => periksaIsi(isi)); return h && h.rencana && !kurangGambar(h).length ? coba(() => gambarSampul(c, lebar, h.rencana, {}, sampul, 1350, sampul && sampul.judul ? 240 : 210)) : 0; }
  function gambarDaftar() {
    ini = null; karya.sort(urutan === 'jadwal' ? (a, b) => (a.tayang || '9').localeCompare(b.tayang || '9') || b.diubah - a.diubah : (a, b) => b.diubah - a.diubah); dipilih = new Set([...dipilih].filter(id => karya.some(x => x.id === id))); const tampil = konten().filter(x => (saring === 'Semua' || (saring === 'Video') === (x.jenis === 'video')) && (!saringStatus || (x.status || 'draf') === saringStatus));
    $('#layar').innerHTML = admin('daftar', `<div class="kepala"><div><small>Video cerita dan gambar slide untuk sosial media</small><h1>Buat konten</h1></div><div class="kepala-kanan"><button class="btn kecil-btn awan ${awan.keadaan()[0]}" id="awan" data-awan title="${aman(awan.keadaan()[1])}">${aman(awan.keadaan()[1])}</button><button class="ikon" data-menu-daftar aria-haspopup="true" title="Menu lain" aria-label="Menu lain">${I.lain}</button><button class="btn" data-ke="banyak" id="tombol-banyak">${I.tumpuk}<span>${banyak.labelTombol()}</span></button><button class="btn utama" data-baru>${I.tambah}Konten baru</button><div class="menu" id="menu" hidden></div></div></div>
      ${konten().length ? `<div class="alat"><div class="pilih">${['Semua', 'Video', 'Gambar'].map(x => `<button data-saring="${x}" aria-pressed="${x === saring}">${x}</button>`).join('')}</div><select class="isian kecil-isi" id="f-status" aria-label="Status">${opsi([['', 'Semua status'], ...Object.entries(STATUS)], saringStatus)}</select><select class="isian kecil-isi" id="f-urut" aria-label="Urutan">${opsi([['baru', 'Terakhir diubah'], ['jadwal', 'Jadwal tayang']], urutan)}</select><input id="cari" class="isian" type="search" placeholder="Cari judul" aria-label="Cari judul"></div>
      <div class="galeri">${tampil.map(x => { const st = x.status || 'draf'; return `<div class="karya ${dipilih.has(x.id) ? 'dipilih' : ''}" data-nama="${aman(x.nama.toLowerCase())}"><button data-karya="${aman(x.id)}"><span class="sampul ${x.jenis}"><canvas width="420" height="525"></canvas>${x.jenis === 'video' ? `<i class="putar-besar">${I.main}</i><em></em>` : `<em>${I.tumpuk}${x.isi.slide.length + (closingDari(x) ? 1 : 0)}</em>`}</span><b>${aman(x.nama)}</b></button><button class="tanda-pilih" data-pilih-karya="${aman(x.id)}" role="checkbox" aria-checked="${dipilih.has(x.id)}" aria-label="Pilih ${aman(x.nama)}">${I.cek}</button><div class="aksi"><button class="ikon" data-render="${aman(x.id)}" title="Render ke galeri" aria-label="Render ${aman(x.nama)} ke galeri">${I.konten}</button><button class="ikon" data-ganda="${aman(x.id)}" title="Gandakan" aria-label="Gandakan ${aman(x.nama)}">${I.salin}</button><button class="ikon" data-buang="${aman(x.id)}" title="Hapus" aria-label="Hapus ${aman(x.nama)}">${I.hapus}</button></div><button class="keadaan ${st}" data-status="${aman(x.id)}" title="Ubah status dan jadwal">${STATUS[st]}${x.tayang ? ' · ' + tanggal(x.tayang) : ''}</button><small>${x.jenis === 'video' ? 'Video' : 'Gambar'}, ${kapan(x.diubah)}</small></div>`; }).join('') || '<p class="muted">Tidak ada yang cocok.</p>'}</div>${dipilih.size ? `<div class="bar-pilih"><b>${dipilih.size} dipilih</b><button class="btn utama" data-banyak="render" title="Dibuat jadi MP4 atau JPG, lalu disimpan ke Galeri konten">${I.konten}Render</button>${karya.some(x => dipilih.has(x.id) && x.jenis === 'video') ? `<button class="btn" data-banyak="suara">${I.suara}Buat suara</button>` : ''}<button class="btn" data-banyak="unduh">${I.unduh}Unduh ZIP</button><button class="btn" data-banyak="closing">Closing</button><button class="btn" data-banyak="status">Status</button><button class="ikon" data-banyak="hapus" title="Hapus" aria-label="Hapus yang dipilih">${I.hapus}</button><button class="ikon" data-banyak="batal" title="Batal pilih" aria-label="Batal pilih">${I.tutup}</button></div>` : ''}`
      : `<div class="hampa"><h2>Mulai dari cerita atau topik</h2><p class="muted">Tempel JSON cerita untuk membuat video, atau tulis idenya saja dan biarkan AI yang menyusun. Anda tinggal mengoreksi.</p><div style="display:flex;gap:10px"><button class="btn utama" data-baru>Buat konten</button><button class="btn" data-ke="banyak">Buat banyak dari satu topik</button><button class="btn" data-contoh>Buka contoh video</button></div></div>`}`);
    tampil.forEach((x, i) => { const c = $$('.karya canvas')[i]; if (x.jenis === 'video') { const kira = sampulVideo(c, x.isi, x.sampul), d = x.durasi || kira; if (d) c.parentNode.querySelector('em').textContent = menit(d); } else siapkanSlide(x.isi).then(() => c.isConnected && sampulGambar(c, x.isi)); });
  }
  const terpilih = () => karya.filter(x => dipilih.has(x.id));
  function dialogStatus(ids) {
    const x = karya.find(z => z.id === ids[0]); let st = x.status || 'draf';
    dialog(`<h1 id="jb">${ids.length > 1 ? `Status ${ids.length} konten` : 'Status dan jadwal'}</h1><div class="pilih" style="justify-self:start">${Object.entries(STATUS).map(([k, n]) => `<button type="button" data-st="${k}" aria-pressed="${k === st}">${n}</button>`).join('')}</div><label class="kolom">Tanggal tayang<input class="isian" type="date" id="b-tayang" value="${ids.length === 1 ? x.tayang || '' : ''}"></label>`, 'Simpan', async () => {
      const tg = $('#b-tayang').value; for (const z of karya.filter(k => ids.includes(k.id))) { z.status = st; if (tg || ids.length === 1) z.tayang = tg; z.diubah = Date.now(); await simpanan('karya', 'put', salinan(z)); } gambarDaftar(); awan.sinkron(); }, d => d.querySelectorAll('[data-st]').forEach(b => { b.onclick = () => { st = b.dataset.st; d.querySelectorAll('[data-st]').forEach(q => q.setAttribute('aria-pressed', q === b)); }; }));
  }
  /** Rekaman yang hanya dipakai konten yang dihapus ikut dihapus, supaya penyimpanan browser tidak penuh. */
  async function buang(ids) { await buangLokal(ids); awan.hapus('karya', ids); }
  async function buangLokal(ids) {
    await muatKlip(); const pakai = q => new Set(q.filter(x => x.jenis === 'video').flatMap(x => { const h = coba(() => periksaIsi(x.isi)); return h && h.rencana ? kalimatDari(h.rencana).map(z => kunciKlip(z.q.ucap, z.q.suara)) : []; })), habis = pakai(karya.filter(x => ids.includes(x.id))); karya = karya.filter(x => !ids.includes(x.id)); const sisa = pakai(karya);
    for (const id of ids) await simpanan('karya', 'delete', id); for (const k of habis) if (!sisa.has(k)) { klip.delete(k); await simpanan('suara', 'delete', k); } if (['daftar', 'closing'].includes(layar)) segarDaftar();
  }
  async function suaraBanyak() {
    if (membuat) return kabar('Tunggu sampai suara sebelumnya selesai'); await muatKlip(); const q = [], v = terpilih().filter(x => x.jenis === 'video'); v.forEach(x => { const h = coba(() => periksaIsi(x.isi)); if (h && h.rencana) q.push(...belumBersuara(h.rencana).map(z => z.q)); }); if (!q.length) return kabar('Semua suaranya sudah ada');
    mulaiSuara(q, { id: v[0].id, nama: `${v.length} video`, banyak: true });
  }
  async function cadangkan() { const [k, s, b] = await Promise.all(['karya', 'suara', 'gambar'].map(t => simpanan(t, 'getAll'))); unduh(BANTU.bungkus({ karya: k, suara: s, gambar: b }), `cadangan-studio-${new Date().toLocaleDateString('sv')}.dkstudio`); try { localStorage.setItem('dk_studio_cadangan', Date.now()); } catch (e) { /* mode privat */ } kabar(`${k.length} konten dicadangkan`); }
  async function pulihkan() {
    const f = await berkasTeks('.dkstudio'); if (!f) return; try { const h = await BANTU.buka(f); let n = 0; for (const { awan: a, ...x } of h.gambar) if (!aset.ambil(x.id)) await simpanan('gambar', 'put', x); await aset.muat(); const ada = new Set((await simpanan('suara', 'getAll')).map(x => x.kunci)); for (const x of h.suara) if (!ada.has(x.kunci)) await simpanan('suara', 'put', x);
      for (const { awan: a, ...x } of h.karya) { const lama = karya.find(z => z.id === x.id); if (lama && lama.diubah >= x.diubah) continue; await simpanan('karya', 'put', x); karya = karya.filter(z => z.id !== x.id).concat(x); n++; } klip = new Map(); awan.batalHapus([...h.karya, ...h.gambar].map(x => x.id)); gambarDaftar(); awan.sinkron(); kabar(n ? `${n} konten dipulihkan` : 'Semua isi cadangan sudah ada di sini'); } catch (e) { kabar(e.message); }
  }
  async function buka(x) { hentikan(); ini = salinan(x); ke = 0; lalu = []; nanti = []; if (ini.jenis === 'video') { rapikan(ini.isi); await muatKlip(); } tabSifat = 'adegan'; pilihan = 0; pindah(ini.jenis === 'video' ? 'video' : 'gambar'); }
  async function tambahKarya(jenis, nama, isi) { const x = { id: crypto.randomUUID(), jenis, nama, isi, diubah: Date.now() }; await simpanan('karya', 'put', x); karya.push(x); awan.kirimNanti(); return x; }

  // ---------- Konten baru ----------
  let bentukBaru = 'video', caraBaru = 'json', teksBaru = '', detikBaru = 30, nSlide = 5, resepBaru = '';
  const ideBaru = { video: '', gambar: '' }; // video dan gambar punya isian sendiri
  /** Saran topik dari AI, terpisah untuk video dan gambar. Tersimpan di browser ini supaya tidak perlu dicari ulang. */
  const SIMPAN_SARAN = 'dk_studio_topik'; let saranCadang = {};
  const semuaSaran = () => { try { const x = JSON.parse(localStorage.getItem(SIMPAN_SARAN)); if (x && typeof x === 'object') return x; } catch (e) { /* mode privat atau rusak */ } return saranCadang; }, saranTopik = bentuk => { const q = semuaSaran()[bentuk]; return Array.isArray(q) ? q.filter(x => x && x.judul) : []; };
  const simpanSaran = (bentuk, q) => { saranCadang = { ...semuaSaran(), [bentuk]: q }; try { localStorage.setItem(SIMPAN_SARAN, JSON.stringify(saranCadang)); } catch (e) { /* mode privat: cukup sampai halaman ditutup */ } };
  const tandaiTopik = (bentuk, ide) => simpanSaran(bentuk, BANTU.tandaiSaran(saranTopik(bentuk), ide));
  /** Tombol-tombol saran, dipakai dialog Konten baru dan editor gambar. data(i): atribut tombol ke-i. */
  const daftarTopik = (q, ide, data, kelas = '') => { if (!q.length) return ''; const pakai = BANTU.saranDari(q, ide), n = q.filter(x => x.dibuat).length; return `<small class="muted topik-ket">${q.length} saran tersimpan${n ? `, ${n} sudah dibuat` : ''}</small><div class="topik ${kelas}">${q.map((x, i) => `<button type="button" ${data(i)} class="${x.dibuat ? 'sudah' : ''}" aria-pressed="${x === pakai}">${x.dibuat ? `<span class="t-sudah" title="Dibuat ${aman(kapan(x.dibuat))}">Sudah dibuat</span>` : ''}${aman(x.judul)}<small>${aman(x.isi)}</small></button>`).join('')}</div>`; };
  /** Konten yang sudah ada, supaya AI tidak mengulang idenya. */
  const sudahAda = jenis => karya.filter(x => x.jenis === jenis && x !== ini && !(ini && x.id === ini.id)).sort((a, b) => (b.dibuat || 0) - (a.dibuat || 0)).slice(0, 30).map(x => (x.nama + (x.isi.cerita ? ': ' + x.isi.cerita : '')).replace(/\s+/g, ' ').slice(0, 120));
  const CARA = { video: [['json', 'Dari JSON', 'Tempel atau pilih berkas.'], ['ide', 'Dari ide', 'AI menulis JSON-nya.'], ['contoh', 'Dari contoh', 'Cerita lengkap, tinggal diubah.'], ['kosong', 'Mulai kosong', 'Susun adegan sendiri.']], gambar: [['ide', 'Dari topik', 'AI menulis isinya, langsung tertata.'], ['json', 'Dari JSON', 'Tempel atau pilih berkas.'], ['contoh', 'Dari contoh', 'Enam slide siap ubah.'], ['kosong', 'Mulai kosong', 'Susun sendiri dari templat dan bahan.']] };
  /** Satu cerita, atau beberapa sekaligus dalam bentuk [ {...}, {...} ]. Yang tunggal tetap berupa teks supaya letak salah ketiknya bisa disebut. */
  const bacaCerita = s => { const bersih = s.replace(/^\uFEFF/, '').replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, ''); try { const j = JSON.parse(bersih), q = Array.isArray(j) ? j : Array.isArray(j.video) ? j.video : null; if (q && q.length) return q.map(x => JSON.stringify(BANTU.pasangSuara(x))); if (j && Array.isArray(j.suara)) return [JSON.stringify(BANTU.pasangSuara(j))]; } catch (e) { /* dijelaskan pemeriksa */ } return [bersih]; };
  async function tambahCerita(teks) {
    const q = bacaCerita(teks).map(x => ({ x, h: P.periksa(x, KATALOG, { suara: SUARA }) })), tolak = q.flatMap(({ h }, i) => h.tolak.map(z => (q.length > 1 ? { ...z, di: `cerita ${i + 1}, ${z.di}` } : z))); if (tolak.length) throw Object.assign(Error(`${tolak.length} hal harus diperbaiki dulu.`), { tolak });
    const jadi = []; for (const { x, h } of q) { const isi = JSON.parse(x); rapikan(isi); jadi.push(await tambahKarya('video', h.rencana.judul, isi)); } return jadi;
  }
  async function cariTopik(bentuk, bidang) { const lama = saranTopik(bentuk), h = await api({ aksi: 'tulisAI', perintah: BANTU.perintahTopik(bidang, bentuk, [...lama.map(x => x.judul).slice(0, 60), ...konten().map(x => x.nama)].slice(0, 120), 8, { detik: detikBaru, resep: resepBaru }), skema: BANTU.SKEMA_TOPIK }); const q = (h.hasil.topik || []).filter(x => x.judul); simpanSaran(bentuk, BANTU.tambahSaran(saranTopik(bentuk), q)); return q; }
  /** Isi konten gambar dari JSON singkat (tulisan AI atau tempelan) → slide yang tertata. */
  const susunGambar = j => { const h = BANTU.rapikanGambar(j, KATALOG, SUSUN); return { judul: h.judul, isi: { uk: 'feed', tema: h.tema, teks: h.teks, tagar: h.tagar, slide: h.slide.map(x => SUSUN.susun(x, h.tema)) } }; };
  const tulisGambar = async perintah => susunGambar((await api({ aksi: 'tulisAI', perintah, skema: BANTU.skemaGambar(KATALOG, P, SUSUN) })).hasil);
  /**
   * Prompt lengkap ditampilkan sebelum dikirim, boleh diubah. Bisa juga disalin ke AI lain, lalu jawabannya ditempel di kotak bawah.
   * kirim(prompt, lapor): lewat Gemini. tempel(teks): memakai jawaban AI lain.
   */
  let pisahAI = false; try { pisahAI = localStorage.getItem('dk_studio_pisah') === '1'; } catch (e) { /* mode privat */ }
  const MAKS_PROMPT = 90000, angka = n => n.toLocaleString('id-ID');
  function dialogPrompt({ perintah, tombol, kirim, tempel, kembali }) {
    let pisahan = []; const utuh = () => BANTU.gabungPustaka($('#b-prompt').value, pisahan);
    dialog(`<h1 id="jb">Prompt untuk AI</h1><div class="kolom"><div class="p-kepala"><label for="b-prompt">Yang akan dikirim</label><small id="b-jumlah" aria-live="polite"></small></div><textarea class="isian" id="b-prompt" rows="11" spellcheck="false">${aman(perintah)}</textarea></div>
      <label class="saklar" id="b-pisah-baris"><span>Pisahkan Pustaka dari prompt<small class="muted">Prompt jadi pendek. Daftar tokoh, benda, dan latar pindah ke berkas pustaka.json.</small></span><input type="checkbox" id="b-pisah"></label>
      <div class="p-pustaka" id="b-pustaka" hidden><div class="barisan"><span><b>pustaka.json</b><small class="muted" id="b-pustaka-ket"></small></span><button type="button" class="btn kecil-btn" id="b-pustaka-lihat" aria-expanded="false">Lihat isi</button><button type="button" class="btn kecil-btn" id="b-pustaka-unduh">${I.unduh}Unduh</button></div><textarea class="isian" id="b-pustaka-isi" rows="9" readonly spellcheck="false" aria-label="Isi pustaka.json" hidden></textarea><small class="muted">Untuk AI lain: salin prompt-nya, lalu lampirkan berkas ini. Tulis dengan Gemini tidak perlu berkas, Pustaka-nya disertakan otomatis.</small></div><div class="barisan"><button type="button" class="btn kecil-btn" id="b-salin">${I.salin}Salin prompt</button>${kembali ? `<button type="button" class="btn kecil-btn" id="b-kembali">${I.kembali}Kembali</button>` : ''}</div>
      <label class="kolom">Pakai AI lain? Salin prompt di atas, lalu tempel jawabannya di sini<textarea class="isian" id="b-jawab" rows="4" spellcheck="false" placeholder="{ &quot;judul&quot;: &quot;…&quot; }"></textarea></label><div class="pesan" id="b-pesan"></div>`, 'Tulis dengan Gemini', async lapor => {
      const s = $('#b-jawab').value; $('#b-pesan').innerHTML = ''; try { if (s.trim()) return await tempel(s, lapor); const p = utuh().trim(); if (!p) throw Error('Prompt-nya masih kosong.'); return await kirim(p, lapor); } catch (e) { if (e.tolak && $('#b-pesan')) $('#b-pesan').innerHTML = pesan(e.tolak.slice(0, 8), 'tolak'); throw e; }
    }, d => {
      const t = d.querySelector('#b-prompt'), c = d.querySelector('#b-pisah'), kotak = d.querySelector('#b-pustaka'), isi = d.querySelector('#b-pustaka-isi'), lihat = d.querySelector('#b-pustaka-lihat'); let berkas = '';
      const hitungHuruf = () => { const n = t.value.length, u = utuh().length, lebih = u > MAKS_PROMPT, x = d.querySelector('#b-jumlah'); x.textContent = `${angka(n)} karakter${u !== n ? ` (${angka(u)} dengan Pustaka)` : ''}${lebih ? `. Gemini di sini paling banyak ${angka(MAKS_PROMPT)}` : ''}`; x.className = lebih ? 'galat' : 'muted'; };
      const atur = () => {
        if (c.checked && !pisahan.length) { const h = BANTU.pisahPustaka(t.value, KATALOG, P); t.value = h.teks; pisahan = h.isi; if (!h.isi.length) { c.checked = false; kabar('Daftar Pustaka di prompt ini sudah diubah, jadi tidak bisa dipisah'); } } else if (!c.checked) { t.value = utuh(); pisahan = []; }
        if (c.checked && !berkas) { berkas = JSON.stringify(BANTU.berkasPustaka(KATALOG, P), null, 2); isi.value = berkas; const b = JSON.parse(berkas); d.querySelector('#b-pustaka-ket').textContent = `${b.tokoh.length} tokoh, ${b.benda.length} benda, ${b.latar.length} latar. ${angka(berkas.length)} karakter`; }
        kotak.hidden = !c.checked; t.setSelectionRange(0, 0); t.scrollTop = 0; hitungHuruf();
      };
      t.oninput = hitungHuruf; c.onchange = () => { pisahAI = c.checked; try { localStorage.setItem('dk_studio_pisah', pisahAI ? '1' : ''); } catch (e) { /* mode privat */ } atur(); };
      lihat.onclick = () => { isi.hidden = !isi.hidden; lihat.textContent = isi.hidden ? 'Lihat isi' : 'Tutup isi'; lihat.setAttribute('aria-expanded', !isi.hidden); }; d.querySelector('#b-pustaka-unduh').onclick = () => unduh(new Blob([berkas], { type: 'application/json' }), 'pustaka.json');
      if (!BANTU.pisahPustaka(perintah, KATALOG, P).isi.length) d.querySelector('#b-pisah-baris').hidden = true; else c.checked = pisahAI; atur();
      const j = d.querySelector('#b-jawab'); j.oninput = () => { $('#b-kerja').textContent = j.value.trim() ? tombol : 'Tulis dengan Gemini'; }; d.querySelector('#b-salin').onclick = async () => { await navigator.clipboard.writeText($('#b-prompt').value); $('#b-status').className = ''; $('#b-status').textContent = pisahan.length ? 'Prompt disalin. Lampirkan juga pustaka.json.' : 'Prompt disalin.'; }; const k = d.querySelector('#b-kembali'); if (k) k.onclick = kembali; setTimeout(() => { const t = d.querySelector('#b-prompt'); if (t) { t.setSelectionRange(0, 0); t.scrollTop = 0; } }); });
  }
  /** Membetulkan letak tokoh dan benda di semua adegan supaya tidak saling menutupi. n: jumlah adegan yang berubah. */
  function rapikanLetak(isi, hitungan = {}) {
    const h = coba(() => periksaIsi(isi)); hitungan.n = 0; if (!h || !h.rencana) return isi; h.rencana.adegan.forEach((s, i) => { const a = isi.adegan[i], q = coba(() => BANTU.tataLetak(s, ukurBenda, id => STOK.orang.includes(id), PERENDER.NAIK)); if (!a || !q || !q.some(Boolean) || s.objek.some(x => !STOK.objek[x.objek])) return; hitungan.n++; a.objek = (Array.isArray(a.objek) ? a.objek : []).map(x => (typeof x === 'string' ? { pakai: x } : x)); while (a.objek.length < s.objek.length) a.objek.push({ pakai: s.objek[a.objek.length].siapa }); q.forEach((o, k) => o && Object.assign(a.objek[k], o)); }); return isi;
  }
  /** Beberapa konten sekaligus ditampilkan di daftar dalam keadaan terpilih; satu konten langsung dibuka. */
  async function bukaHasil(q, sebutan, ide) { tandaiTopik(bentukBaru, ide); ideBaru[bentukBaru] = ''; if (q.length > 1) { dipilih = new Set(q.map(z => z.id)); saring = 'Semua'; saringStatus = ''; gambarDaftar(); return kabar(`${q.length} ${sebutan} disusun`); } await buka(q[0]); }
  const rapikanAI = x => rapikanLetak(BANTU.rapikanCerita(x, KATALOG, P));
  /** JSON satu konten untuk Buat banyak: dirapikan kalau dari AI, lalu dipastikan bisa disusun. */
  const cekVideo = j => { const h = P.periksa(JSON.stringify(j), KATALOG, { suara: SUARA }); if (h.tolak.length) throw Error(`JSON-nya belum bisa dipakai. ${h.tolak.slice(0, 2).map(z => `${z.di}: ${z.pesan}`).join(' ')}`); return j; };
  const lamaCerita = j => P.periksa(JSON.stringify(j), KATALOG, { suara: SUARA }).rencana.durasi_total;
  /** Menulis cerita dengan Gemini, diulang otomatis kalau durasinya meleset dari yang dipilih. */
  const tulisCerita = (perintah, lapor) => BANTU.tulisPas({ perintah, lapor, minta: async p => (await api({ aksi: 'tulisAI', perintah: p, skema: BANTU.skemaCerita(KATALOG, P) })).hasil, ukur: j => { const hasil = cekVideo(rapikanAI(j)); return { hasil, kira: lamaCerita(hasil) }; } });
  /** Mencatat panjang yang diminta di konten, supaya editor bisa menawarkan pemendekan kalau ternyata kepanjangan. */
  const catatMinta = async (q, detik) => { for (const x of q) { x.minta = detik; await simpanan('karya', 'put', x); } return q; };
  const kabarMeleset = (kira, detik) => { if (detik && !BANTU.panjangPas(kira, detik)) kabar(kira < detik ? `Videonya sekitar ${Math.round(kira)} detik, lebih pendek dari ${detik} detik yang diminta` : `Videonya sekitar ${Math.round(kira)} detik. Lihat dulu, lalu tekan Pendekkan kalau perlu.`); };
  const rapikanJson = (bentuk, j) => { if (bentuk === 'video') return cekVideo(rapikanAI(j)); if (JSONSLIDE.lengkap(j)) { JSONSLIDE.baca(j, KATALOG); return j; } return BANTU.rapikanGambar(j, KATALOG, SUSUN); };
  const banyak = BORONGAN({ $, $$, aman, I, opsi, kabar, dialog, yakin, unduh, slug, kapan, dialogPrompt, get JUMLAH_SLIDE() { return editor.JUMLAH; }, resep: () => PANDUAN.resep().map(x => [x[0], x[0]]), panduan: () => dialogPanduan(), kerangka: (k, isi) => admin(k, isi), layar: () => layar, rapikan: rapikanJson,
    cariIde: async (bentuk, ide, n, lama, atur) => ((await api({ aksi: 'tulisAI', perintah: BANTU.perintahTopik(ide, bentuk, [...lama, ...konten().map(x => x.nama)].slice(0, 120), n, atur), skema: BANTU.SKEMA_TOPIK })).hasil.topik || []).filter(x => x.judul),
    api: isi => api(isi, true), token: () => GOOGLE.token(),
    cariTema: async (bentuk, lama) => ((await api({ aksi: 'tulisAI', perintah: BANTU.perintahTema(bentuk, lama.slice(-100)), skema: BANTU.SKEMA_TOPIK })).hasil.topik || []).map(x => String(x.judul || '').trim()).filter(Boolean),
    perintah: (k, ide, lama) => { const o = { ide, detik: k.detik, n: k.n, resep: k.resep, topik: k.topik === 'Ide sendiri' ? '' : k.topik, lama: [...lama, ...sudahAda(k.bentuk)].slice(0, 30) }; return k.bentuk === 'video' ? BANTU.panduanCerita(KATALOG, P, o) : BANTU.perintahGambar(KATALOG, P, o); },
    tulis: async (bentuk, perintah, lapor) => (bentuk === 'video' ? (await tulisCerita(perintah, lapor)).hasil : rapikanJson(bentuk, (await api({ aksi: 'tulisAI', perintah, skema: BANTU.skemaGambar(KATALOG, P, SUSUN) })).hasil)), lama: j => coba(() => lamaCerita(j)) || 0,
    periksa: (bentuk, teks) => { const j = JSONSLIDE.urai(teks); if (bentuk === 'video') return cekVideo(BANTU.pasangSuara(j)); bacaGambar(teks); return j; }, ada: id => karya.some(x => x.id === id), buka: id => buka(karya.find(x => x.id === id)), selesai: q => { dipilih = new Set(q.map(x => x.id)); saring = 'Semua'; saringStatus = ''; pindah('daftar'); kabar(`${q.length} konten masuk`); },
    masukkan: async (bentuk, j, detik) => { if (bentuk === 'video') return (await catatMinta(await tambahCerita(JSON.stringify(j)), +detik))[0]; const [h] = bacaGambar(JSON.stringify(j)); return tambahKarya('gambar', h.judul, h.isi); } });
  function promptBaru() {
    const video = bentukBaru === 'video', o = { ide: ideBaru[bentukBaru].trim(), detik: detikBaru, n: nSlide, resep: resepBaru, lama: sudahAda(bentukBaru) }, ceritaAI = j => tambahCerita(JSON.stringify((Array.isArray(j) ? j : [j]).map(rapikanAI)));
    dialogPrompt(video ? { perintah: BANTU.panduanCerita(KATALOG, P, o), tombol: 'Susun video', kembali: dialogBaru, tempel: async s => { const j = JSONSLIDE.urai(s), q = await catatMinta(await ceritaAI(j), o.detik); await bukaHasil(q, 'video', o.ide); if (q.length === 1) kabarMeleset(lamaCerita(q[0].isi), o.detik); },
      kirim: async (perintah, lapor) => { lapor('Gemini sedang menulis ceritanya…'); const h = await tulisCerita(perintah, lapor); await bukaHasil(await catatMinta(await tambahCerita(JSON.stringify(h.hasil)), h.detik), 'video', o.ide); kabarMeleset(h.kira, h.detik); } }
      : { perintah: BANTU.perintahGambar(KATALOG, P, o), tombol: 'Susun slide', kembali: dialogBaru, tempel: async s => { const q = []; for (const h of bacaGambar(s)) q.push(await tambahKarya('gambar', h.judul, h.isi)); await bukaHasil(q, 'konten gambar', o.ide); },
        kirim: async (perintah, lapor) => { lapor('Gemini sedang menulis isinya…'); const h = await tulisGambar(perintah); await bukaHasil([await tambahKarya('gambar', h.judul, h.isi)], '', o.ide); } });
  }
  /** Bentuk singkat (isi saja) ditata templat; bentuk lengkap (ada "unsur") dipasang persis seperti tertulis. */
  const bacaGambar = s => { const j = JSONSLIDE.urai(s); return (Array.isArray(j) ? j : [j]).map(x => (JSONSLIDE.lengkap(x) ? JSONSLIDE.baca(x, KATALOG) : susunGambar(x))); };
  let topikTampil = [];
  const panelIde = (label, contoh) => `<label class="kolom">${label}<textarea class="isian" id="b-ide" rows="3" placeholder="${contoh}">${aman(ideBaru[bentukBaru])}</textarea></label>${daftarTopik(topikTampil = BANTU.urutSaran(saranTopik(bentukBaru)), ideBaru[bentukBaru], i => `data-topik="${i}"`)}`;
  /** Isian ide, tombol cari topik, dan pilihannya. Dipakai video dan gambar. */
  function pasangIde(d) {
    const f = d.querySelector('#b-ide'); if (!f) return; f.oninput = () => { ideBaru[bentukBaru] = f.value; }; const c = d.querySelector('#b-topik'); c.onclick = async () => { const s = $('#b-status'); c.disabled = true; s.className = ''; s.textContent = 'Mencari topik…'; try { await cariTopik(bentukBaru, ideBaru[bentukBaru]); if ($('#b-ide')) dialogBaru(); } catch (e) { if (s.isConnected) { s.className = 'galat'; s.textContent = e.message; } } c.disabled = false; };
    d.querySelectorAll('[data-topik]').forEach(b => { b.onclick = () => { const x = topikTampil[b.dataset.topik]; f.value = ideBaru[bentukBaru] = `${x.judul}\n${x.isi}`; d.querySelectorAll('[data-topik]').forEach(z => z.setAttribute('aria-pressed', z === b)); }; });
  }
  const ambilContoh = async () => (await fetch('studio/contoh.json')).json(), videoKosong = () => ({ judul: 'Video baru', cerita: '', musik: { tema: 'pasangan' }, pemeran: {}, adegan: [{ latar: { id: 'ruang-tamu' }, objek: [{ pakai: 'dinda' }], dialog: [{ siapa: 'dinda', ucap: 'Tulis kalimatnya di sini.', emosi: 'senang' }], teks_layar: [], bunyi: [] }], unggahan: { teks: '' } });
  function dialogBaru() {
    const video = bentukBaru === 'video', pilihJumlah = `<label class="lama">Jumlah slide<select class="isian kecil-isi" id="b-n">${opsi(editor.JUMLAH, String(nSlide))}</select></label>`;
    if (!CARA[bentukBaru].some(x => x[0] === caraBaru)) caraBaru = CARA[bentukBaru][0][0];
    dialog(`<h1 id="jb" style="font-size:22px">Konten baru</h1><div class="pilih" style="justify-self:start">${[['video', 'Video'], ['gambar', 'Gambar']].map(([k, n]) => `<button type="button" data-bentuk="${k}" aria-pressed="${k === bentukBaru}">${n}</button>`).join('')}</div>
      <div class="cara" style="grid-template-columns:repeat(${CARA[bentukBaru].length},1fr)">${CARA[bentukBaru].map(([k, n, p]) => `<button type="button" data-cara="${k}" aria-pressed="${k === caraBaru}">${n}<small>${p}</small></button>`).join('')}</div>
      ${caraBaru === 'json' ? `<label class="kolom">${video ? 'JSON cerita' : 'JSON slide'}<textarea class="isian" id="b-json" rows="12" spellcheck="false" placeholder='${video ? `{ "judul": "…", "adegan": [ { "dialog": [ { "siapa": "dinda", "ucap": "…" } ] } ] }

Beberapa cerita sekaligus: [ { … }, { … } ]` : `{ "judul": "…", "tema": "toska", "slide": [ { "jenis": "sampul", "judul": "…", "tokoh": "dinda" } ] }

Beberapa konten sekaligus: [ { … }, { … } ]`}'>${aman(teksBaru)}</textarea></label><div style="display:flex;gap:10px"><button type="button" class="btn kecil-btn" id="b-berkas">${I.unggah}Pilih berkas</button><button type="button" class="btn kecil-btn" id="b-contoh">Isi dengan contoh</button><button type="button" class="btn kecil-btn" id="b-panduan" title="Tempel ke ChatGPT atau Gemini bersama ide Anda, lalu tempel hasilnya ke sini">${I.salin}Salin panduan untuk AI</button></div><div class="pesan" id="b-pesan"></div>` : ''}
      ${caraBaru === 'ide' ? `${video ? panelIde('Ide cerita', 'Misalnya: dompet yang ngambek karena tiap malam diajak lihat keranjang belanja') : panelIde('Topik', 'Misalnya: cara bagi gaji pertama supaya tidak habis di minggu kedua')}<div class="barisan"><button type="button" class="btn kecil-btn" id="b-topik">${I.bintang}${video ? 'Carikan ide' : 'Carikan topik'}</button>${video ? `<label class="lama">Panjang video<select class="isian kecil-isi" id="b-detik">${opsi([['20', '20 detik'], ['30', '30 detik'], ['45', '45 detik']], String(detikBaru))}</select></label>` : pilihJumlah}</div><div class="barisan"><label class="lama">Alur cerita<select class="isian kecil-isi lebar" id="b-resep">${opsi([['', 'Dipilih AI'], ...PANDUAN.resep().map(x => [x[0], x[0]])], resepBaru)}</select></label><button type="button" class="btn kecil-btn" id="b-buku">Panduan AI</button></div>` : ''}${!video && caraBaru === 'kosong' ? `<div class="barisan">${pilihJumlah}</div>` : ''}`,
    caraBaru === 'json' ? (video ? 'Susun video' : 'Susun slide') : caraBaru === 'ide' ? 'Lihat prompt' : 'Buka studio', async lapor => {
      let x; if (!video) {
        if (caraBaru === 'ide') { if (!ideBaru.gambar.trim()) throw Error('Isi topiknya dulu, atau tekan Carikan topik.'); promptBaru(); return 'tetap'; }
        else if (caraBaru === 'json') { const q = []; for (const h of bacaGambar(teksBaru)) q.push(await tambahKarya('gambar', h.judul, h.isi)); teksBaru = ''; if (q.length > 1) { dipilih = new Set(q.map(z => z.id)); saring = 'Semua'; saringStatus = ''; gambarDaftar(); return kabar(`${q.length} konten gambar disusun`); } x = q[0]; }
        else x = await tambahKarya('gambar', caraBaru === 'contoh' ? 'Harga asli paylater' : 'Gambar baru', caraBaru === 'contoh' ? SUSUN.contohKonten() : { uk: 'feed', tema: 'toska', teks: '', slide: Array.from({ length: nSlide }, () => SUSUN.kosong('toska')) });
      }
      else if (caraBaru === 'json') { let q; try { q = await tambahCerita(teksBaru); } catch (e) { if (e.tolak) $('#b-pesan').innerHTML = pesan(e.tolak.slice(0, 8), 'tolak'); throw e; } teksBaru = ''; if (q.length > 1) { dipilih = new Set(q.map(z => z.id)); saring = 'Semua'; saringStatus = ''; gambarDaftar(); return kabar(`${q.length} video disusun`); } x = q[0]; }
      else if (caraBaru === 'ide') { if (!ideBaru.video.trim()) throw Error('Tulis idenya dulu, atau tekan Carikan ide.'); promptBaru(); return 'tetap'; }
      else { const j = caraBaru === 'contoh' ? await ambilContoh() : videoKosong(); x = await tambahKarya('video', j.judul, j); }
      await buka(x);
    }, d => { pasangIde(d); const rs = d.querySelector('#b-resep'); if (rs) { rs.onchange = () => { resepBaru = rs.value; }; d.querySelector('#b-buku').onclick = () => dialogPanduan(dialogBaru); } const dt = d.querySelector('#b-detik'); if (dt) dt.onchange = () => { detikBaru = +dt.value; }; const jn = d.querySelector('#b-n'); if (jn) jn.onchange = () => { nSlide = +jn.value; }; const f = d.querySelector('#b-json'); if (!f) return; d.querySelector('#b-panduan').onclick = async () => { await navigator.clipboard.writeText(video ? BANTU.panduanCerita(KATALOG, P) : BANTU.perintahGambar(KATALOG, P, { n: nSlide })); $('#b-status').textContent = 'Panduan disalin. Tempel ke AI, lalu isi idenya.'; }; f.oninput = () => { teksBaru = f.value; }; d.querySelector('#b-berkas').onclick = async () => { const b = await berkasTeks('.json,application/json,.txt'); if (b) f.value = teksBaru = await b.text(); }; d.querySelector('#b-contoh').onclick = async () => { f.value = teksBaru = JSON.stringify(video ? await ambilContoh() : { judul: 'Harga asli paylater', tema: 'emas', teks: 'Pernah hitung total cicilanmu?', slide: ['sampul', 'rumus', 'tabel', 'penutup'].map(SUSUN.contoh) }, null, 2); }; });
  }
  const pesan = (q, jenis) => q.map(x => `<div class="${jenis}">${aman(x.pesan)}${x.saran ? ` ${aman(x.saran)}` : ''}<small>${aman(x.di)}</small></div>`).join('');

  // ---------- Studio gambar ----------
  // Editornya di editor.js; yang di sini hanya sambungannya ke simpanan, urungkan, bot, dan dialog.
  const aset = ASET({ simpanan, KATALOG });
  function pasangCerita(isi) { catat(); ini.isi = isi; rapikan(ini.isi); ke = Math.min(ke, J().adegan.length - 1); hentikan(); simpan(); hitung(); panelVideo(); kabar('JSON diterapkan'); }
  /** JSON konten yang sedang dibuka: dilihat strukturnya, boleh diubah, lalu diunduh atau dipasang kembali ke konten. */
  function dialogJson() {
    const x = ini, gambar = x.jenis !== 'video', awal = gambar ? JSON.parse(JSONSLIDE.tulis(x.nama, x.isi)) : salinan(x.isi); let pohon, tunda = 0, ingat = false;
    const salah = j => { if (gambar) { try { if (!JSONSLIDE.lengkap(j)) return 'Bagian "slide" dan "unsur" harus ada.'; if (x.jenis === 'closing' && j.slide.length > 1) return 'Closing hanya boleh satu slide.'; JSONSLIDE.baca(j, KATALOG); return ''; } catch (e) { return e.message; } } const h = P.periksa(JSON.stringify(j), KATALOG, { suara: SUARA }); return h.status === 'ditolak' ? h.tolak.slice(0, 3).map(z => (z.jalur ? z.jalur + ': ' : '') + z.pesan).join(' ') : ''; };
    const tulis = j => { if (gambar) try { return JSONSLIDE.tulis(j.judul, j); } catch (e) { /* bentuknya sudah lain, ditulis apa adanya */ } return JSON.stringify(j, null, 2); }, pesanJ = s => { const p = $('#b-json-pesan'); p.textContent = s; p.hidden = !s; }, status = s => { const p = $('#b-status'); p.className = ''; p.textContent = s; };
    dialog(`<h1 id="jb">${gambar ? 'JSON lengkap' : 'JSON cerita'}</h1><div id="pohon"></div><p class="galat" id="b-json-pesan" role="alert" hidden></p>`, I.unduh + 'Unduh JSON', () => {
      const g = pohon.galat(); if (g) throw Error(g); const j = pohon.data(), s = salah(j); unduh(new Blob([tulis(j)], { type: 'application/json' }), slug(j.judul || x.nama) + '.json');
      if (!s && !pohon.diubah()) return kabar('JSON diunduh'); status(s ? 'Terunduh, tapi masih ada yang perlu diperbaiki.' : 'Terunduh. Perubahannya belum dipasang ke konten.'); $('#b-kerja').disabled = false; return 'tetap';
    }, d => {
      const aktif = gambar ? ['slide', ke] : ['adegan', ke], b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'b-pasang'; b.textContent = 'Terapkan ke konten'; $('#b-kerja').before(b);
      pohon = POHON($('#pohon'), awal, { I, aman, terbuka: [[aktif[0]], aktif, [...aktif, gambar ? 'unsur' : 'dialog']], berubah: j => { ingat = false; status(''); clearTimeout(tunda); tunda = setTimeout(() => { if (d.contains(b)) pesanJ(salah(j)); }, 300); } });
      b.onclick = async e => {
        e.stopPropagation(); const g = pohon.galat(), j = pohon.data(), s = g || salah(j); if (s) return pesanJ(s); if (ini !== x || !pohon.diubah()) { d.close(); return ini === x && kabar('Tidak ada yang berubah'); }
        if (gambar) { const h = JSONSLIDE.baca(j, KATALOG), lama = x.isi.slide.map(z => JSONSLIDE.tulisSatu(z)); h.isi.slide = h.isi.slide.map((z, i) => { const n = lama.indexOf(JSONSLIDE.tulisSatu(z)); if (n >= 0) return salinan(x.isi.slide[n]); const a = h.isi.slide.length === lama.length && x.isi.slide[i].asal; return a ? { ...z, asal: a } : z; }); catat(); x.isi = { ...x.isi, ...h.isi }; x.nama = h.judul; ke = Math.min(ke, x.isi.slide.length - 1); simpan(); d.close(); await editor.siapkan(x.isi); editor.gambar(); kabar('JSON diterapkan'); }
        else { d.close(); if (j.judul) x.nama = String(j.judul); pasangCerita(salinan(j)); } const n = $('#nama'); if (n) n.value = x.nama;
      };
      // Menutup dengan perubahan yang belum dipasang butuh dua kali tekan
      const jaga = e => { if (!d.contains(b)) return; if (pohon.diubah() && !ingat) { e.preventDefault(); e.stopPropagation(); ingat = true; status('Perubahan belum dipasang. Tekan Batal sekali lagi untuk membuangnya.'); } }; d.querySelector('[data-tutup]').addEventListener('click', jaga); d.addEventListener('cancel', jaga); d.addEventListener('close', () => d.removeEventListener('cancel', jaga), { once: true });
    });
  }
  const editor = EDITOR({ tombolClosing: () => tombolClosing(), lukisClosing: (c, uk) => lukisClosing(c, ini, uk), panelClosing: () => panelClosing(), lukisPanelClosing: () => lukisPanelClosing(), $, $$, aman, ik, I, opsi, huruf1, kabar, KATALOG, HIDUP, salinan, simpanan, simpan, foto, catat, catatKetikan, tombolUrung, atas, cuplikObjek, cuplikUtuh, cuplikGerak, cuplikLatar, pilihGambar, tulisGambar: async p => (await tulisGambar(p)).isi, isiTempelan: s => { const h = bacaGambar(s)[0]; return h.isi; }, dialogPrompt, promptGambar: x => BANTU.perintahGambar(KATALOG, P, { ...x, lama: sudahAda('gambar') }), promptSlide: (asal, teks, arahan) => BANTU.perintahSlide(KATALOG, P, { asal, teks, arahan }),
    catatDari: s => { lalu.push(s); if (lalu.length > 80) lalu.shift(); nanti = []; tombolUrung(); }, ini: () => ini, get ke() { return ke; }, set ke(v) { ke = v; }, get ide() { return ideBaru.gambar; }, set ide(v) { ideBaru.gambar = v; }, saranTopik: () => BANTU.urutSaran(saranTopik('gambar')), daftarTopik, tandaiTopik: ide => tandaiTopik('gambar', ide), get nSlide() { return nSlide; }, set nSlide(v) { nSlide = v; },
    aktif: () => layar === 'gambar' && !!ini && !$('#kotak').open, cariTopik: ide => cariTopik('gambar', ide), tulisSlide: async perintah => BANTU.rapikanGambar({ slide: [(await api({ aksi: 'tulisAI', perintah, skema: BANTU.skemaSlide(KATALOG, P, SUSUN) })).hasil] }, KATALOG, SUSUN).slide[0], slideTempelan: s => { const j = JSONSLIDE.urai(s); return BANTU.rapikanGambar(j && j.slide ? j : { slide: [Array.isArray(j) ? j[0] : j] }, KATALOG, SUSUN).slide[0]; },
    dipakai: id => [...karya.filter(x => x.id !== ini.id), ini].some(x => aset.dipakaiDi(x.isi, id)), aset, hapusAset: async id => { await aset.hapus(id); awan.hapus('gambar', [id]); }, asetBaru: () => awan.sinkron(), tanyaKode: id => tanyaKode(id), slideDariJson: s => JSONSLIDE.bacaSatu(JSONSLIDE.urai(s), KATALOG), salinPost: async () => { const s = teksUnggahan(ini); if (!s) return kabar('Caption masih kosong'); await navigator.clipboard.writeText(s); kabar('Caption disalin'); }, tulisCaption: () => tulisCaption(ini) });
  /** Mengganti kode satu foto; konten yang memakainya ikut disesuaikan. */
  const tanyaKode = id => dialog(`<h1 id="jb">Kode foto</h1><p class="muted">Kode ini yang ditulis di JSON. Konten yang sudah memakai foto ini ikut disesuaikan.</p><label class="kolom">Kode<input class="isian" id="b-kode" maxlength="40" spellcheck="false" value="${aman(id)}"></label>`, 'Simpan', async () => { const k = $('#b-kode').value.trim().toLowerCase(); if (k === id) return; const p = aset.periksaKode(k); if (p) throw Error(p); const terkirim = !!aset.ambil(id).awan; await awan.gantiKode(id, k); if (terkirim) awan.hapus('gambar', [id]); else awan.sinkron(); setTimeout(() => editor.gambar()); });
  // Panduan AI: yang disimpan hanya bagian yang diubah dari bawaan
  const simpananPandu = { ambil: () => { try { const x = JSON.parse(localStorage.getItem('dk_studio_panduan')); if (x && x.isi) return x; } catch (e) { /* mode privat atau rusak */ } return { isi: {}, diubah: 0, awan: 0 }; }, pasang: x => { x.isi = PANDUAN.setel(x.isi); try { localStorage.setItem('dk_studio_panduan', JSON.stringify(x)); } catch (e) { /* mode privat */ } } };
  PANDUAN.setel(simpananPandu.ambil().isi);
  let bagianPandu = 'tokoh';
  /** kembali: yang dibuka lagi setelah dialog ini ditutup (mis. Konten baru). */
  function dialogPanduan(kembali) {
    const isi = Object.fromEntries(PANDUAN.BAGIAN.map(([k]) => [k, PANDUAN.isi(k)])), kini = PANDUAN.urai('benda'), foto = Object.keys(KATALOG.objek).filter(k => KATALOG.objek[k].sumber === 'unggahan' && !kini[k]); if (foto.length) isi.benda += '\n' + foto.map(k => `${k}: `).join('\n');
    const cadang = PANDUAN.ubahan();
    dialog(`<h1 id="jb">Panduan AI</h1><p class="muted">Ikut dikirim setiap kali AI menulis. Makin jelas isinya, makin cocok hasilnya.</p><div class="pilih pandu-tab" role="tablist">${PANDUAN.BAGIAN.map(([k, n]) => `<button type="button" role="tab" data-pandu="${k}">${n}</button>`).join('')}</div><p class="muted" id="b-ket"></p><textarea class="isian" id="b-pandu" rows="16" spellcheck="false" aria-label="Isi panduan"></textarea><div class="barisan"><button type="button" class="btn kecil-btn" id="b-bawaan">${I.urung}Kembalikan bawaan</button></div>`, 'Simpan', () => {
      const p = PANDUAN.setel(isi), panjang = BANTU.panduanCerita(KATALOG, P, { ide: 'x'.repeat(500), lama: Array(30).fill('x'.repeat(120)) }).length; if (panjang > 80000) { PANDUAN.setel(cadang); throw Error('Panduannya terlalu panjang untuk dikirim. Pendekkan sedikit.'); } const salah = PANDUAN.hubunganSalah(k => !!KATALOG.objek[k]); if (salah) { PANDUAN.setel(cadang); throw Error(`Baris hubungan ini belum benar: "${salah.trim().slice(0, 80)}". Contohnya: ibu > bimo: ibu kandung | anak bungsu`); } if (!PANDUAN.resep().length) { PANDUAN.setel(cadang); throw Error('Bagian Resep perlu minimal satu "## Nama" beserta alurnya.'); }
      const x = simpananPandu.ambil(); simpananPandu.pasang({ isi: p, diubah: Date.now(), awan: x.awan }); awan.sinkron(); kabar('Panduan disimpan'); if (kembali) { kembali(); return 'tetap'; }
    }, d => {
      const t = d.querySelector('#b-pandu'), b = d.querySelector('#b-bawaan'), segar = () => { b.disabled = isi[bagianPandu].trim() === PANDUAN.BAWAAN[bagianPandu]; }, buka = k => { bagianPandu = k; d.querySelectorAll('[data-pandu]').forEach(z => z.setAttribute('aria-pressed', z.dataset.pandu === k)); d.querySelector('#b-ket').textContent = PANDUAN.BAGIAN.find(z => z[0] === k)[2]; t.value = isi[k]; t.scrollTop = 0; segar(); };
      d.querySelectorAll('[data-pandu]').forEach(z => { z.onclick = () => buka(z.dataset.pandu); }); t.oninput = () => { isi[bagianPandu] = t.value; segar(); }; b.onclick = () => { isi[bagianPandu] = PANDUAN.BAWAAN[bagianPandu]; buka(bagianPandu); }; buka(bagianPandu); if (kembali) d.querySelector('[data-tutup]').onclick = e => { e.stopPropagation(); kembali(); };
    });
  }
  const awan = AWAN({ panduan: simpananPandu, simpanan, salinan, aset, api, kabar, token: () => GOOGLE.token(), karya: () => karya, setKarya: q => { karya = q; }, ini: () => ini, buangLokal: id => buangLokal([id]),
    sibuk: () => !!membuat, kunciSuara: x => { const h = coba(() => { const isi = salinan(x.isi); rapikan(isi); return periksaIsi(isi); }); return h && h.rencana ? [...new Set(kalimatDari(h.rencana).map(z => kunciKlip(z.q.ucap, z.q.suara)))] : null; }, buangKlip: k => klip.delete(k),
    terimaSuara: (id, x) => { if (ini && ini.id === id) klip.set(x.kunci, x); }, suaraTerambil: id => { if (!ini || ini.id !== id || layar !== 'video') return; hitung(); if (!$('#sifat').contains(document.activeElement)) panelVideo(); segarkanSuara(); },
    status: (jenis, p) => { if (ini) tulisStatus(p); const b = $('#awan'); if (b) { b.className = 'btn kecil-btn awan ' + jenis; b.textContent = p; b.title = p; } }, namaBaru: () => { const n = $('#nama'); if (n) n.value = ini.nama; }, kodeBerubah: () => { lalu = []; nanti = []; simpan(); tombolUrung(); },
    segarkan: () => { if (layar === 'daftar' && !$('#kotak').open) { const y = $('.isi').scrollTop; gambarDaftar(); $('.isi').scrollTop = y; } else if (layar === 'closing' && !$('#kotak').open) gambarClosing(); else if (layar === 'gambar') editor.gambar(); } });
  const studio = () => editor.buka(), siapkanSlide = async isi => { SUSUN.dariLama(isi); await editor.siapkan(isi); };
  /** Sampul di daftar: slide pertama, dipotong 4:5 dari tengah. */
  const sampulGambar = (c, isi) => { const z = document.createElement('canvas'); SUSUN.lukis(z, isi.slide[0], isi.uk, 420); c.width = 420; c.height = 525; c.getContext('2d').drawImage(z, 0, (525 - z.height) / 2); };
  const jadiJpg = (s, uk, dari = uk) => new Promise(ok => { const c = document.createElement('canvas'); SUSUN.lukis(c, SUSUN.ubahUkuran(salinan(s), dari, uk), uk, 1080); c.toBlob(ok, 'image/jpeg', .93); });

  // ---------- Closing ----------
  const daftarClosing = () => karya.filter(x => x.jenis === 'closing').sort((a, b) => b.diubah - a.diubah), closingDari = x => (x.closing && karya.find(z => z.id === x.closing && z.jenis === 'closing')) || null;
  const pemakai = id => konten().filter(x => x.closing === id);
  /** Closing yang wajib ikut saat konten dijadikan berkas. Kalau belum terambil dari Drive, lebih baik berhenti daripada hilang diam-diam. */
  const closingWajib = x => { const c = closingDari(x); if (x.closing && !c) throw Error('Closing-nya belum ada di browser ini. Tunggu sampai tersimpan di Drive, atau pilih closing lain.'); return c; };
  /** Memasang closing ke rencana video. */
  const denganClosing = (r, c) => { if (c) r.closing = CLOSING.siapkan(c.isi); return r; };
  const videoClosing = c => denganClosing({ id: 'closing', adegan: [], musik: { tema: 'tanpa', volume: .35 }, gaya: {} }, c);
  /** Semua slide satu konten gambar beserta ukuran asalnya, closing di paling akhir. */
  const slideLengkap = x => { const c = closingWajib(x); return [...x.isi.slide.map(s => [s, x.isi.uk]), ...(c ? [[c.isi.slide[0], c.isi.uk]] : [])]; };
  const lukisSlideClosing = (c, isi, uk, lebar) => SUSUN.lukis(c, CLOSING.slideUntuk(isi, uk), uk, lebar);
  function gambarClosing() {
    ini = null; const q = daftarClosing(); $('#layar').innerHTML = admin('closing', `<div class="kepala"><div><small>Slide promosi untuk akhir konten, bisa jadi gambar maupun video</small><h1>Closing</h1></div><div class="kepala-kanan"><button class="btn kecil-btn awan ${awan.keadaan()[0]}" id="awan" data-awan title="${aman(awan.keadaan()[1])}">${aman(awan.keadaan()[1])}</button><button class="btn utama" data-closing-baru>${I.tambah}Closing baru</button></div></div>
      ${q.length ? `<p class="muted">Cukup didesain sekali. Kalau desainnya diubah, semua konten yang memakainya ikut berubah saat dirender atau diunduh lagi.</p><div class="galeri closing">${q.map(x => { const n = pemakai(x.id).length; return `<div class="karya"><button data-karya="${aman(x.id)}"><span class="sampul"><canvas></canvas></span><b>${aman(x.nama)}</b></button><div class="aksi"><button class="ikon" data-ganda="${aman(x.id)}" title="Gandakan" aria-label="Gandakan ${aman(x.nama)}">${I.salin}</button><button class="ikon" data-buang="${aman(x.id)}" title="Hapus" aria-label="Hapus ${aman(x.nama)}">${I.hapus}</button></div><small>${n ? `Dipakai ${n} konten` : 'Belum dipakai'}</small></div>`; }).join('')}</div>`
      : `<div class="hampa"><h2>Belum ada closing</h2><p class="muted">Pilih templat, sesuaikan tulisan dan gambarnya, lalu pasang di konten lewat tombol Closing di editor. Di konten gambar jadi slide terakhir, di video jadi penutup yang bergerak.</p><button class="btn utama" data-closing-baru>${I.tambah}Closing baru</button></div>`}`);
    $$('.galeri.closing canvas').forEach((c, i) => lukisSlideClosing(c, q[i].isi, 'story', 360));
  }
  const closingBaru = () => pilihGambar('Pilih templat closing', Object.entries(CLOSING.TEMPLAT).map(([k, [n]]) => [k, n]), (c, k) => lukisSlideClosing(c, CLOSING.baru(k), 'story', 240), '', async k => buka(await tambahKarya('closing', k === 'kosong' ? 'Closing baru' : CLOSING.TEMPLAT[k][0], CLOSING.baru(k))));
  /** Memilih closing untuk satu konten atau beberapa sekaligus. kini: yang sedang dipakai; pasang(id) dipanggil dengan '' kalau dilepas. */
  function dialogClosing(kini, pasang) {
    const q = daftarClosing(); dialog(`<h1 id="jb">Closing</h1>${q.length ? `<p class="muted">Dipasang di akhir konten, setelah slide atau adegan terakhir.</p><div class="kisi besar p-closing"><button type="button" data-pakai-closing="" aria-pressed="${kini === ''}"><i>${I.tutup}</i><span>Tanpa closing</span></button>${q.map(x => `<button type="button" data-pakai-closing="${aman(x.id)}" aria-pressed="${x.id === kini}"><canvas></canvas><span>${aman(x.nama)}</span></button>`).join('')}</div>` : '<p class="muted">Belum ada closing. Desain dulu satu, lalu kembali ke konten ini untuk memasangnya.</p>'}<div class="barisan"><button type="button" class="btn kecil-btn" data-atur-closing>${q.length ? 'Atur desain closing' : 'Buat closing'}</button></div>`, '', null, d => {
      d.querySelectorAll('.p-closing canvas').forEach((c, i) => lukisSlideClosing(c, q[i].isi, 'story', 240)); d.querySelectorAll('[data-pakai-closing]').forEach(b => { b.onclick = () => { d.close(); pasang(b.dataset.pakaiClosing); }; }); d.querySelector('[data-atur-closing]').onclick = () => { d.close(); pindah('closing'); };
    });
  }
  const aturClosing = (x, id) => { if (id) x.closing = id; else delete x.closing; };
  const pilihClosing = () => { const x = ini; hentikan(); dialogClosing(x.closing || '', id => { if (ini !== x) return; aturClosing(x, id); simpan(); if (layar === 'video') { hitung(); if (id) loncat(akhirAdegan() + Math.min(1.5, R.closing.d * .8)); } else editor.gambar(); kabar(id ? 'Closing dipasang di akhir' : 'Closing dilepas'); }); };
  const closingBanyak = q => dialogClosing(q.every(x => (x.closing || '') === (q[0].closing || '')) ? q[0].closing || '' : null, async id => { for (const x of karya.filter(z => q.some(y => y.id === z.id))) { aturClosing(x, id); delete x.durasi; x.diubah = Date.now(); await simpanan('karya', 'put', salinan(x)); } gambarDaftar(); awan.sinkron(); kabar(id ? `Closing dipasang di ${q.length} konten` : `Closing dilepas dari ${q.length} konten`); });
  /** Kotak closing di ujung deretan slide editor gambar. */
  const tombolClosing = () => { const c = closingDari(ini); return `<button class="e-closing" data-pilih-closing title="Slide promosi di akhir konten">${c ? '<canvas></canvas><span>Closing</span>' : `${I.tambah}<b>${ini.closing ? 'Belum terambil' : 'Closing'}</b>`}</button>`; };
  const lukisClosing = (k, x, uk) => { const c = k && closingDari(x); if (c) lukisSlideClosing(k, c.isi, uk, 160); };
  const saklarClosing = (k, n, ket, nyala) => `<label class="saklar"><span>${n}<small class="muted">${ket}</small></span><input type="checkbox" data-cl="${k}" ${nyala ? 'checked' : ''}></label>`;
  const panelClosing = () => { const x = ini.isi; return `<h2>Closing</h2><button class="btn" data-e="logo">${I.tambah}Logo Dompet Keluarga</button><h3>Di konten video</h3><div class="pilih">${Object.entries(CLOSING.GERAK).map(([k, n]) => `<button data-cl-gerak="${k}" aria-pressed="${k === (x.gerak || 'naik')}">${n}</button>`).join('')}</div>
    <label class="kolom">Lama tampil<select class="isian kecil-isi" data-cl="durasi">${opsi(CLOSING.LAMA.map(d => [String(d), `${String(d).replace('.', ',')} detik`]), String(x.durasi || 3.5))}</select></label><label class="kolom">Efek suara<select class="isian kecil-isi" data-cl="bunyi">${opsi([['', 'Tanpa efek'], ...P.BUNYI], x.bunyi || '')}</select></label>${saklarClosing('ai', 'Catatan suara AI', CLOSING.CATATAN, x.ai !== false)}<button class="btn utama" data-cl-putar>${I.main}Putar</button>
    <h3>Di konten gambar 4:5</h3><canvas class="cl-feed"></canvas><p class="galat" id="cl-potong" hidden>Ada yang terpotong di ukuran 4:5. Geser lebih ke tengah.</p>`; };
  const lukisPanelClosing = () => { const c = $('.cl-feed'); if (!c) return; lukisSlideClosing(c, ini.isi, 'feed', 480); $('#cl-potong').hidden = !CLOSING.terpotong(ini.isi); };
  function putarClosing() {
    const x = CLOSING.siapkan(ini.isi), bunyi = ini.isi.bunyi; hentikan(); dialog('<h1 id="jb">Di akhir video</h1><canvas class="cl-video" width="1080" height="1920"></canvas>', '', null, d => { const c = d.querySelector('canvas'), pena = c.getContext('2d'); let mulai = performance.now();
      const gambar = t => { const lama = g; g = pena; try { CLOSING.lukis(x, t); } finally { g = lama; } }; gambar(0); if (bunyi) { const m = mulai; ambilBunyi('efek-' + bunyi).then(y => { const sisa = Math.max(0, 500 - (performance.now() - m)); setTimeout(() => { if (c.isConnected && d.open) mainKlip(y.map(v => v * 3)); }, sisa); }).catch(e => kabar(e.message)); }
      requestAnimationFrame(function maju(n) { if (!c.isConnected || !d.open) return; const t = Math.max(0, n - mulai) / 1000; gambar(Math.min(t, x.d)); if (t > x.d + 1) mulai = n; requestAnimationFrame(maju); }); });
  }
  const ubahClosing = (k, v) => { catat(); ini.isi[k] = v; simpan(); editor.gambar(); };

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
  const suaraPemeran = siapa => J().pemeran[Object.keys(J().pemeran).find(z => slug(z) === siapa)];
  /** Gaya siap pakai yang sedang dipasang pada { nama, gaya }, atau kosong. */
  const gayaPakai = s => (s && s.gaya && (Object.entries(GAYA_SUARA).find(([, [, v, gy]]) => v === s.nama && gy === s.gaya) || [])[0]) || '';
  const klipJadi = q => { const x = klip.get(kunciKlip(q.ucap, q.suara)); if (!x) return null; if (!x.jadi || x.laju !== q.suara.laju) { const o = A.rapi(x.asal, q.suara.laju); Object.defineProperty(x, 'jadi', { value: o, writable: true, enumerable: false, configurable: true }); Object.defineProperty(x, 'laju', { value: q.suara.laju, writable: true, enumerable: false, configurable: true }); } return x.jadi; };
  /** Suara untuk adegan yang dipercepat: langsung dari rekaman asalnya, jadi mutunya tidak turun dua kali dan nadanya tetap. */
  const klipCepat = (q, k) => { const x = klip.get(kunciKlip(q.ucap, q.suara)), laju = q.suara.laju * k; if (!x.cepat || x.cepat.laju !== laju) Object.defineProperty(x, 'cepat', { value: { laju, x: A.rapi(x.asal, laju).x }, writable: true, enumerable: false, configurable: true }); return x.cepat.x; };
  /** Rekaman yang sudah ada untuk satu rencana: { kunci dialog: { d, a, x } }. d dan a sebelum dipercepat, x sesudahnya (baru dihitung saat dicampur). */
  const rekamanUntuk = r => { const m = {}; r.adegan.forEach(s => s.dialog.forEach((q, k) => { const o = klipJadi(q); if (o) m[`${r.id}-${s.id}-${k}`] = s.kecepatan === 1 ? o : { d: o.d, a: o.a, get x() { return klipCepat(q, s.kecepatan); } }; })); return m; };
  /** Memakai perender untuk rencana lain tanpa mengganggu yang sedang dibuka. */
  const pinjam = (r, f) => { const lama = PERENDER.pegang(); PERENDER.pasang(r); try { return f(); } finally { PERENDER.pasang(lama); } };
  const susunRencana = (r, m) => { const lama = PERENDER.pegang(), d = PERENDER.siapkan(r, m), x = { r: PERENDER.pegang(), waktu: PERENDER.waktu(), durasi: d, m }; PERENDER.pasang(lama); return x; };
  const periksaIsi = isi => P.periksa(JSON.stringify(isi), KATALOG, { suara: SUARA, adaSuara: u => klip.has(JSON.stringify([u.ucap, u.suara[0], u.suara[1]])) });
  /** Memeriksa JSON lagi lalu menyusun waktunya. Kalau ada yang ditolak, video terakhir yang benar tetap tampil. */
  function hitung() {
    H = periksaIsi(J()); kurang = H.rencana ? kurangGambar(H) : [];
    if (H.rencana && !kurang.length) { R = denganClosing(H.rencana, closingDari(ini)); campuran = null; susunWaktu(); } halangan(); lukisVideo(); lintasan();
  }
  function susunWaktu() { durasi = PERENDER.siapkan(R, rekamanUntuk(R)); ini.durasi = durasi; waktu = PERENDER.waktu(); jam = Math.min(jam, Math.max(0, durasi - .01)); }
  /** Detik saat adegan terakhir selesai; sesudahnya closing. lamaCerita: panjang tanpa closing. */
  const akhirAdegan = () => durasi - (R && R.closing ? R.closing.d : 0);
  const halangan = () => { const h = $('#halangan'); if (!h) return; const n = H.tolak.length + kurang.length; h.hidden = !n; h.innerHTML = `<span>${n === 1 ? aman((H.tolak[0] || kurang[0]).pesan) : n + ' hal harus diperbaiki dulu.'}</span><button class="btn kecil-btn" data-tab="json">Lihat</button>`; };
  const kalimatDari = r => (r ? r.adegan.flatMap((s, i) => s.dialog.map((q, k) => ({ q, i, k }))) : []), belumBersuara = r => kalimatDari(r).filter(x => !klip.has(kunciKlip(x.q.ucap, x.q.suara))), kalimat = () => kalimatDari(R), tanpaSuara = () => belumBersuara(R);

  /** Editor ala aplikasi edit video: panel bahan, garis waktu, dan bingkai pilihan (garis-waktu.js). */
  const cuplikTransisi = (c, jenis) => { const r = PERENDER.pegang(), a = r && r.adegan[ke], z = r && r.adegan[ke + 1]; if (!z) { const x = c.getContext('2d'); c.width = 135; c.height = 240; x.fillStyle = '#0b4f55'; x.fillRect(0, 0, 135, 240); return; } const lama = a.transisi_keluar; a.transisi_keluar = { jenis, durasi: jenis === 'potong' ? 0 : .24 }; const b = document.createElement('canvas'); b.width = 1080; b.height = 1920; try { lukisDi(b, z.awal + .05); } finally { a.transisi_keluar = lama; } c.width = 135; c.height = 240; c.getContext('2d').drawImage(b, 0, 0, 135, 240); };
  const lukisDi = (c, j) => { const lama = g; g = c.getContext('2d'); try { PERENDER.lukis(j); } catch (e) { console.warn(e); } g = lama; };
  const pasangLatar = k => ubahV(a => { const w = RA() && RA().latar.waktu; a.latar = { id: k, waktu: KATALOG.latar[k].waktu.includes(w) ? w : KATALOG.latar[k].waktu[0], ...(k === 'polos' && { warna: '#0e7c86' }) }; });
  function tambahObjek(k, { x, y } = {}) { if (AD().objek.some(z => idObjek(z.pakai) === k)) return kabar(namaObjek(k) + ' sudah ada di adegan ini'); tabSifat = 'tokoh'; ubahV(a => { if (RA()) pastikanObjek(RA().objek.length - 1); const u = ukurBenda(k); a.objek.push({ pakai: Object.keys(J().pemeran).find(z => idObjek(z) === k) || k, ...(x !== undefined && { x: +x.toFixed(3), y: +(y + (PERENDER.NAIK - (u[1] + (STOK.orang.includes(k) ? 460 : u[3] / 2))) / 1920).toFixed(3) }) }); pilihan = a.objek.length - 1; }); }
  function hapusP(p) { const [o, k] = jalurP(p), a = AD(); if (a.dialog.length + a.objek.length + a.teks_layar.length === 1 && !p.includes('.bunyi.')) return kabar('Adegan tidak boleh kosong'); return ubahV(() => { if (p.includes('.dialog.')) { AD().bunyi = AD().bunyi.filter(z => z.dialog !== +k); AD().bunyi.forEach(z => { if (z.dialog > +k) z.dialog--; }); } o.splice(+k, 1); }); }
  const GW = GARIS_WAKTU({ $, $$, aman, I, P, KATALOG, huruf1, kabar, menit, cuplikObjek, cuplikUtuh, cuplikLatar, cuplikTransisi, ukurBenda, pasangLatar, tambahObjek, hapusP, lukisDi,
    get R() { return R; }, get waktu() { return waktu; }, get durasi() { return durasi; }, get jam() { return jam; }, get akhir() { return akhirAdegan(); }, get ke() { return ke; }, get jalan() { return jalan; }, get tab() { return tabSifat; }, get pilihan() { return pilihan; }, J: () => J(), tolak: () => !!(H && (H.tolak.length || kurang.length)), jejak: (a, b) => PERENDER.jejak(a, b),
    detik: x => detik(x), kali: v => kali(v), adeganDi: j => adeganDi(j), klipJadi, namaPemeran: k => (k === 'narator' ? 'Narator' : namaPemeran(k)), loncat: (j, p) => loncat(j, p), keAdegan: i => keAdegan(i), ubahV: (f, p) => ubahV(f, p), pastikanObjek: k => pastikanObjek(k), panelVideo: () => panelVideo(), hitung: () => hitung(), hentikan: () => hentikan(), catat, simpan, ukurVideo: () => ukurVideo(), geserTerus: (e, a, b) => geserTerus(e, a, b),
    bukaTab: (i, t) => { if (i !== ke) { ke = i; pilihan = 0; $$('#jalur-adegan .klip').forEach((k, n) => k.setAttribute('aria-pressed', n === ke)); GW.tandai(); } tabSifat = t; panelVideo(); } });

  // ---------- Studio video: putar ----------
  let ac = null, sumberMain = null, jalan = false, mulaiAc = 0, mulaiJam = 0, campuran = null; const rekaman = new Map();
  const audio = () => ac || (ac = new AudioContext({ sampleRate: 48000 }));
  async function ambilBunyi(nama) { if (!rekaman.has(nama)) rekaman.set(nama, (async () => { const r = await fetch(`studio/bunyi/${nama}.webm`); if (!r.ok) throw Error('Bunyi tidak bisa dimuat. Periksa koneksi internet.'); return (await audio().decodeAudioData(await r.arrayBuffer())).getChannelData(0); })().catch(e => { rekaman.delete(nama); throw e; })); return rekaman.get(nama); }
  async function campurkan({ r, waktu: w, durasi: d, m }) {
    const tema = r.musik.tema, daftar = pinjam(r, () => PERENDER.bunyi()), v = r.adegan.flatMap((s, i) => s.dialog.map((q, k) => [w[i].awal + w[i].dialog[k][0], m[`${r.id}-${s.id}-${k}`]])).filter(x => x[1]).map(([z, o]) => [z, o.x]);
    let musik = null; if (tema !== 'tanpa') { const x = await ambilBunyi('musik-' + tema), [b, n] = P.PUTARAN[tema]; musik = x.slice(4800, 4800 + Math.round(n * 60 / b * 48000)); } const efek = await Promise.all(daftar.map(async ([z, n]) => [z, (await ambilBunyi('efek-' + n)).map(y => y * 4)]));
    return A.campur({ durasi: d, vokal: v, efek, musik, kuat: r.musik.volume / .35 });
  }
  async function buatCampuran() { if (campuran) return campuran; const r = R, o = await campurkan({ r: PERENDER.pegang(), waktu, durasi, m: rekamanUntuk(R) }); if (r === R) campuran = o; return o; }
  function hentikan() { jalan = false; if (sumberMain) { sumberMain.onended = null; try { sumberMain.stop(); } catch (e) { /* belum mulai */ } sumberMain = null; } tombolMain(); }
  async function mainkan() {
    if (jalan) return hentikan(); if (!R) return; if (jam > durasi - .1) jam = 0; jalan = true; tombolMain(); await audio().resume();
    let x; try { x = await buatCampuran(); } catch (e) { hentikan(); return kabar(e.message); } if (!jalan) return; const b = ac.createBuffer(1, x.length, 48000); b.copyToChannel(x, 0); sumberMain = ac.createBufferSource(); sumberMain.buffer = b; sumberMain.connect(ac.destination); mulaiJam = jam; mulaiAc = ac.currentTime + .03; sumberMain.start(mulaiAc, jam); sumberMain.onended = () => { if (jalan) { hentikan(); jam = 0; lukisVideo(); } }; requestAnimationFrame(putarTerus);
  }
  function putarTerus() { if (!jalan || layar !== 'video') return; jam = Math.min(durasi - .001, mulaiJam + Math.max(0, ac.currentTime - mulaiAc)); lukisVideo(); requestAnimationFrame(putarTerus); }
  function mainKlip(x) { hentikan(); audio().resume(); const b = ac.createBuffer(1, x.length, 48000); b.copyToChannel(Float32Array.from(x), 0); sumberMain = ac.createBufferSource(); sumberMain.buffer = b; sumberMain.connect(ac.destination); sumberMain.start(); }
  /** Contoh suara atau musik: sekali tekan diputar, sekali lagi berhenti. */
  let contohKini = ''; async function putarContoh(nama, kuat = 1) { if (contohKini === nama && sumberMain) { hentikan(); return tandaContoh(); } try { const x = await ambilBunyi(nama); mainKlip(kuat === 1 ? x.slice(0, 48000 * 12) : x.slice(0, 48000 * 12).map(v => v * kuat)); contohKini = nama; sumberMain.onended = () => { hentikan(); tandaContoh(); }; tandaContoh(); } catch (e) { kabar(e.message); } }
  const tandaContoh = () => $$('[data-contoh-suara], [data-contoh-musik], [data-contoh-efek]').forEach(b => { const d = b.dataset, n = d.contohSuara ? 'suara-' + d.contohSuara : d.contohMusik ? 'musik-' + d.contohMusik : 'efek-' + d.contohEfek; b.innerHTML = sumberMain && contohKini === n ? I.jeda : I.main; });
  const tombolMain = () => { const b = $('#main'); if (b) { b.innerHTML = jalan ? I.jeda : I.main; b.setAttribute('aria-label', jalan ? 'Jeda' : 'Putar'); } };
  const adeganDi = j => { const i = waktu.findIndex(s => j < s.awal + s.d); return i < 0 ? Math.max(0, waktu.length - 1) : i; }, detik = x => x.toFixed(1).replace('.', ',');
  /** Memindah posisi putar; adegan yang dipilih ikut berganti. */
  function loncat(j, panel = true) { hentikan(); jam = Math.max(0, Math.min(durasi - .01, j)); const i = adeganDi(jam); if (i !== ke) { ke = i; pilihan = 0; GW.lepas(); $$('#jalur-adegan .klip').forEach((k, n) => k.setAttribute('aria-pressed', n === ke)); GW.tandai(); if (panel) panelVideo(); } lukisVideo(); }
  function lukisVideo() {
    const c = $('#vid'); if (!c) return; if (c.width !== 1080) { c.width = 1080; c.height = 1920; } if (!R) return; const lama = g; g = c.getContext('2d'); try { PERENDER.lukis(jam); } catch (e) { console.warn(e); } g = lama;
    GW.jarum(); GW.bingkai(); const ru = $('#ruas'); if (ru) ru.setAttribute('aria-valuenow', jam.toFixed(1)); const z = $('#detik'); if (z) z.textContent = `${detik(jam)} / ${detik(durasi)} detik`;
  }

  // ---------- Studio video: tampilan ----------
  let zona = ''; try { zona = localStorage.getItem('dk_studio_zona') || ''; } catch (e) { /* mode privat */ }
  const ukurVideo = () => { const p = $('#pv'), sisi = document.fullscreenElement === p ? 0 : 14, h = Math.max(innerWidth < 1100 ? 90 : 200, Math.min(p.clientHeight - sisi, (p.clientWidth - sisi) * 16 / 9)), b = $('#bv'); b.style.height = h + 'px'; b.style.width = h * 9 / 16 + 'px'; b.style.setProperty('--k', h / 1920); lukisZona(); };
  /** Bayangan bagian yang tertutup tombol dan tulisan aplikasi. Hanya pratinjau, tidak ikut ke video. */
  function lukisZona() {
    const el = $('#zona-gambar'); if (!el) return; const z = BANTU.ZONA[zona]; el.hidden = !z; if (!z) return; const [nama, a, b, l, r] = z, px = v => `calc(${v}px * var(--k))`;
    el.innerHTML = `<i style="left:0;right:0;top:0;height:${px(a)}"></i><i style="left:0;right:0;bottom:0;height:${px(b)}"></i><i style="left:0;top:${px(a)};bottom:${px(b)};width:${px(l)}"></i><i style="right:0;top:${px(a)};bottom:${px(b)};width:${px(r)}"></i><u style="right:${px(28)};bottom:${px(420)}">${['&#9829;', '&#9679;', '&#10148;'].map(x => `<s>${x}</s>`).join('')}</u><p style="left:${px(48)};bottom:${px(250)}"><b>@dompetkeluarga</b><br>${aman((J().unggahan.teks || 'Teks postingan').slice(0, 60))}…</p>`; el.setAttribute('aria-label', 'Area tertutup ' + nama);
  }
  /** Lebar panel kanan: ditarik dari tepi kirinya, dan diingat di browser ini. */
  function aturLebar(v) { const s = $('.cc'); if (!s) return; let w = v; try { if (v === undefined) w = +localStorage.getItem('dk_studio_lebar'); else localStorage.setItem('dk_studio_lebar', w = Math.round(Math.max(330, Math.min(innerWidth * .4, v)))); } catch (e) { /* mode privat */ } if (w) s.style.setProperty('--sifat', Math.max(330, Math.min(innerWidth * .4, w)) + 'px'); ukurVideo(); GW.bingkai(); }
  function gagangLebar() {
    const b = document.createElement('div'); b.id = 's-bagi'; b.tabIndex = 0; b.title = 'Tarik untuk mengubah lebar'; b.setAttribute('role', 'separator'); b.setAttribute('aria-orientation', 'vertical'); b.setAttribute('aria-label', 'Lebar panel'); $('.cc').append(b);
    b.onpointerdown = e => { e.preventDefault(); const x = e.clientX, w = $('#sifat').offsetWidth; geserTerus(e, z => aturLebar(w + x - z.clientX), () => {}); }; b.onkeydown = e => { const n = { ArrowLeft: 20, ArrowRight: -20 }[e.key]; if (n) { e.preventDefault(); aturLebar($('#sifat').offsetWidth + n); } };
  }
  function video() {
    R = null; H = null; campuran = null; jam = 0;
    $('#layar').innerHTML = `<div class="studio video">${atas('')}${GW.kerangka(`<select class="isian kecil-isi" id="zona" aria-label="Pratinjau di aplikasi" title="Lihat bagian yang tertutup tombol aplikasi">${opsi([['', 'Tanpa pratinjau'], ...Object.entries(BANTU.ZONA).map(([k, z]) => [k, 'Pratinjau ' + z[0]])], zona)}</select>`)}</div>`;
    GW.awal(); gagangLebar(); aturLebar(); GW.aturTinggi(); hitung(); panelVideo(); GW.gambarPanel(); tombolMain(); tombolUrung();
  }
  const lintasan = () => { if (layar !== 'video' || !R) return; GW.lintasan(); const tc = $('.g-alat [data-pilih-closing]'); tc.innerHTML = I.konten + (R.closing ? 'Closing terpasang' : ini.closing ? 'Closing belum terambil' : 'Closing'); tc.setAttribute('aria-pressed', !!R.closing); bilahSuara(); tawarPendek(); lukisVideo(); };
  const pemeranAda = () => { const s = new Set([...Object.keys(J().pemeran || {}), ...J().adegan.flatMap(a => [...a.objek.map(x => x && x.pakai), ...a.dialog.map(q => q && q.siapa)])].filter(x => typeof x === 'string' && x.trim())); s.delete('narator'); return [...s]; };
  const idObjek = nama => { const p = J().pemeran[Object.keys(J().pemeran).find(k => slug(k) === slug(nama))], s = slug((p && p.objek) || nama); return Object.keys(KATALOG.objek).find(id => id === s || slug(KATALOG.objek[id].nama) === s || (KATALOG.objek[id].alias || []).some(a => slug(a) === s)); };
  const namaPemeran = k => { const p = J().pemeran[k], id = idObjek(k); return (p && p.nama) || (id ? namaObjek(id) : huruf1(k)); };
  const sudutUntuk = id => (id && objekKatalog(id) ? Object.keys(objekKatalog(id).sudut) : ['depan']), emosiUntuk = (id, sd = 'depan') => (id && objekKatalog(id) && objekKatalog(id).sudut[sd]) || P.EMOSI;
  /** Pilihan dengan data-p = letaknya di JSON. */
  const pil_ = (p, daftar, kini, label, kelas = '') => `<select class="isian ${kelas}" data-p="${p}" aria-label="${label}">${opsi(daftar, kini)}</select>`, kolom = (n, isi) => `<label class="kolom">${n}${isi}</label>`;
  function panelVideo() {
    const el = $('#sifat'), y = el.scrollTop, a = AD(), s = RA(), pr = 'adegan.' + ke; if (!a) { ke = 0; return J().adegan.length ? panelVideo() : 0; }
    const Tb = {
      adegan: () => `<div class="grup">${kolom('Nama adegan', `<input class="isian" data-p="${pr}.judul" value="${aman(a.judul || (s && s.judul) || '')}">`)}<div class="barisan"><label class="lama">${s && s.kecepatan !== 1 ? 'Durasi asli' : 'Durasi'}<input class="isian kecil-isi" type="number" step=".5" min=".5" max="60" ${s && s.kecepatan !== 1 ? 'title="Sebelum kecepatannya diubah"' : ''} data-p="${pr}.durasi" data-angka placeholder="Otomatis" value="${+a.durasi || ''}"></label><button class="ikon" data-adegan="kiri" ${ke ? '' : 'disabled'} title="Pindahkan adegan lebih awal" aria-label="Pindahkan adegan lebih awal">${I.pindahKiri}</button><button class="ikon" data-adegan="kanan" ${ke < J().adegan.length - 1 ? '' : 'disabled'} title="Pindahkan adegan lebih akhir" aria-label="Pindahkan adegan lebih akhir">${I.pindahKanan}</button></div><button class="btn kecil-btn" data-kecepatan="satu">Kecepatan ${kali(s ? s.kecepatan : 1)}</button><h3>Latar</h3><button class="latar-kini" data-latar><canvas width="135" height="240"></canvas><span>${aman(s ? s.latar.nama : 'Pilih latar')}<small>Ganti latar</small></span></button>
        ${s && KATALOG.latar[s.latar.id] && KATALOG.latar[s.latar.id].waktu.length > 1 && s.latar.id !== 'polos' ? `<div class="pilih" style="justify-self:start">${KATALOG.latar[s.latar.id].waktu.map(w => `<button data-waktu="${w}" aria-pressed="${w === s.latar.waktu}">${huruf1(w)}</button>`).join('')}</div>` : ''}
        ${s && s.latar.id === 'polos' ? `<div class="warna">${[['#0e7c86', 'Toska'], ['#062a2e', 'Toska gelap'], ['#0b4f55', 'Toska tua'], ['#f5a524', 'Kuning emas'], ['#cdebec', 'Toska muda']].map(([w, n]) => `<button data-polos="${w}" style="background:${w}" aria-pressed="${w === s.latar.warna}" title="${n}" aria-label="${n}"></button>`).join('')}</div>` : ''}
        <div class="dua-kolom">${kolom('Jarak kamera', pil_(pr + '.kamera.jarak', P.JARAK, s && s.kamera.jarak, 'Jarak kamera'))}${kolom('Gerak kamera', pil_(pr + '.kamera.gerak', P.KAMERA, s && s.kamera.gerak, 'Gerak kamera'))}</div>${ke < J().adegan.length - 1 ? kolom('Transisi', pil_(pr + '.transisi_keluar.jenis', P.TRANSISI, s && s.transisi_keluar.jenis, 'Perpindahan')) : ''}</div>
        <div class="grup"><h3>Tulisan di layar</h3>${a.teks_layar.map((x, k) => `<div class="baris-isi"><input class="isian kecil-isi" data-p="${pr}.teks_layar.${k}.teks" value="${aman(x.teks)}" aria-label="Tulisan">${pil_(`${pr}.teks_layar.${k}.letak`, P.LETAK, x.letak || 'atas', 'Letak', 'kecil-isi')}<button class="ikon" data-hapus-p="${pr}.teks_layar.${k}" aria-label="Hapus tulisan">${I.hapus}</button></div>`).join('')}<button class="btn kecil-btn" data-isi="teks_layar">${I.tambah}Tulisan</button></div>
        <div class="grup"><h3>Efek suara</h3>${a.bunyi.map((x, k) => `<div class="baris-isi">${pil_(`${pr}.bunyi.${k}.nama`, P.BUNYI, x.nama, 'Efek suara', 'kecil-isi')}${x.dialog === undefined ? `<input class="isian kecil-isi" type="number" step=".1" min="0" data-p="${pr}.bunyi.${k}.detik" data-angka value="${x.detik || 0}" aria-label="Mulai di detik" title="Mulai di detik">` : `<small class="muted">kalimat ${x.dialog + 1}</small>`}<button class="ikon" data-hapus-p="${pr}.bunyi.${k}" aria-label="Hapus efek">${I.hapus}</button></div>`).join('')}<button class="btn kecil-btn" data-isi="bunyi">${I.tambah}Efek suara</button></div>`,
      dialog: () => `<div class="grup">${a.dialog.map((q, k) => { const r = s && s.dialog[k], id = idObjek(q.siapa), ada = r && klip.get(kunciKlip(r.ucap, r.suara)); return `<div class="kalimat"><div class="barisan"><select class="isian kecil-isi" data-p="${pr}.dialog.${k}.siapa" aria-label="Siapa yang bicara">${opsi([...new Set([...pemeranAda().filter(z => !idObjek(z) || HIDUP.includes(objekKatalog(idObjek(z)).jenis)), q.siapa || 'narator', 'narator'])].map(z => [z, z === 'narator' ? 'Narator' : namaPemeran(z)]), q.siapa)}</select><select class="isian kecil-isi" data-p="${pr}.dialog.${k}.emosi" aria-label="Ekspresi">${opsi(emosiUntuk(id), r ? r.emosi : q.emosi)}</select>${k ? `<button class="ikon" data-naik="${k}" title="Naikkan kalimat" aria-label="Naikkan kalimat">${I.atas}</button>` : ''}<button class="ikon" data-hapus-p="${pr}.dialog.${k}" title="Hapus kalimat" aria-label="Hapus kalimat">${I.hapus}</button></div>
        <textarea class="isian kecil-isi" rows="2" data-p="${pr}.dialog.${k}.ucap" aria-label="Yang diucapkan">${aman(q.ucap)}</textarea><input class="isian kecil-isi" data-p="${pr}.dialog.${k}.intonasi" value="${aman(q.intonasi || '')}" placeholder="Intonasi, misalnya: berbisik, gemas" aria-label="Intonasi"><label class="lama" title="Jeda sebelum kalimat ini, dalam detik">Jeda<input class="isian kecil-isi" type="number" step=".1" min="0" max="5" data-p="${pr}.dialog.${k}.jeda_sebelum" data-angka placeholder="${k ? '0.16' : '0'}" value="${q.jeda_sebelum ?? ''}"></label>
        <div class="barisan"><span class="suara-status ${ada ? 'ada' : ''}">${ada ? { ringan: 'Suara cadangan', sendiri: 'Suara sendiri' }[ada.sumber] || 'Suara siap' : 'Belum ada suara'}</span>${ada && ada.lama ? `<button class="ikon" data-tukar="${k}" title="Pakai versi ${ada.dibuat < ada.lama.dibuat ? 'baru' : 'lama'}" aria-label="Pakai versi ${ada.dibuat < ada.lama.dibuat ? 'baru' : 'lama'}">${I.urung}</button>` : ''}${ada ? `<button class="ikon" data-dengar="${k}" title="Dengarkan" aria-label="Dengarkan">${I.main}</button>` : ''}<button class="ikon" data-rekam="${k}" title="Rekam sendiri" aria-label="Rekam sendiri">${I.mik}</button><button class="ikon" data-unggah="${k}" title="Pakai berkas suara" aria-label="Pakai berkas suara">${I.unggah}</button><button class="btn kecil-btn" style="background:var(--card)" data-buat="${k}" ${membuat ? 'disabled' : ''}>${ada ? 'Buat ulang' : 'Buat suara'}</button></div></div>`; }).join('')}<button class="btn" data-isi="dialog">${I.tambah}Kalimat</button></div>`,
      tokoh: () => { const daftar = s ? s.objek : [], x = daftar[pilihan], id = x && x.objek, sd = x && x.sudut, d = a.objek[pilihan] || {}, q = `${pr}.objek.${pilihan}`, hidup = x && HIDUP.includes((objekKatalog(id) || {}).jenis), pemegang = daftar.filter(z => z !== x && STOK.orang.includes(z.objek));
        return `<div class="grup"><h3>Di adegan ini</h3><div class="kisi">${daftar.map((z, k) => `<button data-objek="${k}" aria-pressed="${k === pilihan}"><canvas></canvas><span>${aman(namaPemeran(z.siapa))}</span></button>`).join('')}<button data-tambah-objek title="Tambah tokoh atau benda"><canvas width="160" height="150"></canvas><span>Tambah</span></button></div></div>${x ? `<div class="grup"><h3>${aman(namaPemeran(x.siapa))}</h3>${d.dipegang ? '' : `<div class="dua-kolom">${kolom('Sudut', pil_(q + '.sudut', sudutUntuk(id), sd, 'Sudut'))}${kolom('Menghadap', pil_(q + '.hadap', ['kiri', 'kanan'], x.hadap, 'Menghadap'))}</div>`}${hidup ? `<h3>Ekspresi awal</h3><div class="kisi">${emosiUntuk(id, sd).map(k => `<button data-emosi="${k}" aria-pressed="${k === x.emosi}"><canvas></canvas><span>${huruf1(k)}</span></button>`).join('')}</div>` : ''}
          <div class="dua-kolom">${d.dipegang ? '' : kolom('Cara masuk', pil_(q + '.masuk', P.MASUK, x.masuk, 'Cara masuk'))}${kolom('Gerak', pil_(q + '.gerak', (STOK.orang.includes(id) ? P.GERAK : P.GERAK_SEMUA).map(k => [k, GERAKAN.nama(k)]), x.gerak, 'Gerak'))}</div>${hidup && !d.dipegang ? `<button class="btn" data-lihat-gerak>Pilih gerakan dari gambar</button>` : ''}${!hidup && pemegang.length ? kolom('Dipegang', pil_(q + '.dipegang', [['', 'Tidak dipegang'], ...pemegang.map(z => [z.siapa, namaPemeran(z.siapa)])], x.dipegang || '', 'Dipegang')) : ''}<div class="dua-kolom"><label class="geser">Ukuran<input type="range" data-p="${q}.ukuran" data-angka min=".3" max="2.5" step=".05" value="${x.ukuran}"></label><label class="geser">Lapisan<input type="range" data-p="${q}.lapis" data-angka min="0" max="6" step="1" value="${x.lapis}" title="Makin besar, makin di depan"></label></div><button class="btn" data-hapus-objek>${I.hapus}Keluarkan dari adegan</button></div>` : '<div class="grup"><p class="muted">Belum ada tokoh atau benda di adegan ini.</p></div>'}`; },
      suara: () => { const siapa = [...new Set(kalimat().map(x => x.q.siapa))]; return `<div class="grup"><h3>Suara tokoh</h3>${siapa.map(k => { const q = kalimat().find(x => x.q.siapa === k).q, pakai = gayaPakai((suaraPemeran(k) || {}).suara) || q.suara.nama; return `<label class="kolom">${k === 'narator' ? 'Narator' : aman(namaPemeran(k))}<span class="barisan"><select class="isian kecil-isi" data-suara="${aman(k)}"><optgroup label="Suara biasa">${opsi([...P.SUARA].sort().map(v => [v, BANTU.suara(v)]), pakai)}</optgroup><optgroup label="Gaya siap pakai">${opsi(Object.entries(GAYA_SUARA).map(([v, [n, s]]) => [v, `${n} (${s})`]), pakai)}</optgroup></select><button class="ikon" data-contoh-suara="${pakai}" title="Dengarkan contoh suara" aria-label="Dengarkan contoh suara ${pakai}">${I.main}</button></span></label>`; }).join('') || '<p class="muted">Belum ada dialog.</p>'}<p class="muted">Suara Gemini gratis lewat Kunci AI. Mengganti suara berarti kalimatnya dibuat ulang.</p></div>
        <div class="grup"><h3>Musik</h3><span class="barisan"><select class="isian" data-p="musik.tema" aria-label="Musik">${opsi(P.MUSIK.map(m => [m, m === 'tanpa' ? 'Tanpa musik' : huruf1(m)]), R ? R.musik.tema : 'pasangan')}</select>${R && R.musik.tema !== 'tanpa' ? `<button class="ikon" data-contoh-musik="${R.musik.tema}" title="Dengarkan musik" aria-label="Dengarkan musik">${I.main}</button>` : ''}</span><label class="geser">Volume<input type="range" data-p="musik.volume" data-angka min="0" max="1" step=".05" value="${R ? R.musik.volume : .35}"></label><label class="saklar">Teks dialog di layar<input type="checkbox" data-p="gaya.takarir" ${J().gaya.takarir === false ? '' : 'checked'}></label></div>`; },
      posting: () => { const p = ini.sampul || {}; return `<div class="grup">${kolom('Caption', `<textarea class="isian" rows="7" data-p="unggahan.teks" placeholder="Tulisan yang ikut diposting bersama videonya">${aman(J().unggahan.teks || '')}</textarea>`)}${kolom('Hashtag', `<textarea class="isian" rows="2" data-p="unggahan.tagar" placeholder="#gajian #nabung #anakkos">${aman(BANTU.tagar(J().unggahan.tagar).join(' '))}</textarea>`)}<button class="btn kecil-btn" data-caption>${I.bintang}Tulis dengan AI</button></div>
        <div class="grup"><h3>Sampul</h3><canvas id="sampul-kini" width="270" height="480"></canvas>${kolom('Judul di sampul', `<textarea class="isian" rows="2" data-sampul="judul" placeholder="Kosongkan kalau tanpa judul">${aman(p.judul || '')}</textarea>`)}<button class="btn kecil-btn" data-bingkai-ini>Pakai gambar yang sedang tampil</button></div>
        <div class="grup"><h3>Sebelum diunduh</h3><div class="ceklis">${ceklis()}</div></div>`; },
      json: () => `<div class="grup"><label class="kolom">JSON cerita<textarea class="isian" id="f-json" spellcheck="false">${aman(JSON.stringify(J(), null, 2))}</textarea></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn utama kecil-btn" data-terapkan>Terapkan</button><button class="btn kecil-btn" data-muat-json>${I.unggah}Pilih berkas</button><button class="btn kecil-btn" data-salin-json>${I.salin}Salin</button></div><div class="pesan" id="p-json">${pesanJson(H)}</div></div>`,
    };
    if (!Tb[tabSifat]) tabSifat = 'adegan'; setTimeout(GW.bingkai); el.innerHTML = `<div class="tab" role="tablist">${[['adegan', 'Adegan'], ['dialog', 'Dialog'], ['tokoh', 'Tokoh'], ['suara', 'Suara'], ['posting', 'Posting'], ['json', 'JSON']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tabSifat}">${n}</button>`).join('')}</div>` + Tb[tabSifat](); el.scrollTop = y;
    if (tabSifat === 'posting') lukisSampul(); if (tabSifat === 'adegan' && s && STOK.latar[s.latar.id]) cuplikLatar($('.latar-kini canvas'), s.latar);
    if (tabSifat === 'tokoh' && s) { $$('[data-objek] canvas').forEach((c, k) => cuplikObjek(c, s.objek[k].objek)); $$('[data-emosi] canvas').forEach(c => cuplikObjek(c, s.objek[pilihan].objek, s.objek[pilihan].sudut, c.parentNode.dataset.emosi)); const c = $('[data-tambah-objek] canvas'), x = c.getContext('2d'); x.strokeStyle = '#98a2b3'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(80, 50); x.lineTo(80, 106); x.moveTo(52, 78); x.lineTo(108, 78); x.stroke(); }
  }
  const daftarCek = () => (H && H.rencana && R ? BANTU.cek({ rencana: R, waktu, durasi, belum: tanpaSuara().length, teks: J().unggahan.teks, tagar: J().unggahan.tagar }) : []);
  const ceklis = (q = daftarCek()) => q.map(([ok, pesan, saran]) => `<p class="${ok ? 'lolos' : 'kurang'}">${ok ? I.cek : I.ingat}<span>${aman(pesan)}${ok ? '' : `<small>${aman(saran)}</small>`}</span></p>`).join('') || '<p class="muted">Perbaiki dulu yang ditandai merah.</p>';
  /** Sampul: satu bingkai tanpa tulisan, lalu judul besar di area yang tetap terlihat di profil. */
  function gambarSampul(c, lebar, r, m, sampul = {}, tinggi = 1920, geser = 0) {
    const polos = { ...r, gaya: { ...r.gaya, takarir: false }, adegan: sampul.judul ? r.adegan.map(s => ({ ...s, teks_layar: [] })) : r.adegan }, x = susunRencana(polos, m), besar = document.createElement('canvas');
    denganPena(besar, 1080, 1920, () => { pinjam(x.r, () => PERENDER.lukis(Math.min(sampul.detik ?? 1.2, x.durasi - .05))); g.setTransform(1, 0, 0, 1, 0, 0); if (sampul.judul) { const a = g.createLinearGradient(0, 0, 0, 1000); a.addColorStop(0, 'rgba(4,26,29,.92)'); a.addColorStop(.62, 'rgba(4,26,29,.72)'); a.addColorStop(1, 'rgba(4,26,29,0)'); g.fillStyle = a; g.fillRect(0, 0, 1080, 1000); let px = 196, q; do { px -= 6; g.font = JUDUL(px); q = rata(sampul.judul, 900); } while ((q.length > 4 || q.some(z => g.measureText(z).width > 920)) && px > 60); q.forEach((z, i) => t(z, 540, 700 - (q.length - 1 - i) * px * 1.04, JUDUL(px), '#fff', 'center')); } });
    c.width = lebar; c.height = Math.round(lebar * tinggi / 1080); c.getContext('2d').drawImage(besar, 0, geser, 1080, tinggi, 0, 0, c.width, c.height); return x.durasi;
  }
  const lukisSampul = () => { const c = $('#sampul-kini'); if (c && R) gambarSampul(c, 270, R, rekamanUntuk(R), ini.sampul); };
  const pesanJson = h => (h.tolak.length + kurang.length + h.ingat.length + h.isi.length ? `${pesan([...h.tolak, ...kurang], 'tolak')}${pesan(h.ingat, 'ingat')}${h.isi.length ? `<details><summary>${h.isi.length} isian diisi otomatis</summary><div class="pesan" style="background:none;padding:10px 0 0">${pesan(h.isi, '')}</div></details>` : ''}` : '<p class="muted">Tidak ada masalah.</p>');
  const jalurP = p => { const k = p.split('.'); let o = J(); k.slice(0, -1).forEach(z => { if (o[z] === undefined || o[z] === null) o[z] = {}; o = o[z]; }); return [o, k[k.length - 1]]; };
  /** Tokoh yang ditambahkan otomatis (bicara tanpa ditaruh di adegan) dicatat dulu ke JSON sebelum bisa diatur. */
  const pastikanObjek = k => { const a = AD(), s = RA(); while (s && a.objek.length <= k) { const z = s.objek[a.objek.length]; a.objek.push({ pakai: z.siapa, x: z.x, y: z.y }); } };
  const ubahV = (f, panel = true) => { catat(); f(AD()); hentikan(); simpan(); hitung(); if (panel) panelVideo(); GW.tandai(); };
  const keAdegan = (i, geser = true) => { ke = i; pilihan = 0; GW.lepas(); if (geser && waktu[i]) { hentikan(); jam = Math.min(waktu[i].awal + Math.min(1, waktu[i].d * .6), durasi - .01); } lintasan(); panelVideo(); };

  // ---------- Kecepatan ----------
  const kali = v => String(+v.toFixed(2)).replace('.', ',') + '×';
  /** Mempercepat atau memperlambat satu adegan atau seluruh video. Tidak ada yang dipotong: gambar, ucapan, tulisan, dan letak efek ikut memadat. */
  function dialogKecepatan(lingkup, tuju) {
    if (!R || H.tolak.length || kurang.length) return kabar('Perbaiki dulu yang ditandai merah.'); hentikan(); const lama = waktu, [PELAN, CEPAT] = BANTU.CEPAT, i0 = ke; let baru = lama.map(w => w.k), salah = '';
    const ikut = () => lama.map((_, i) => i).filter(i => lingkup === 'semua' || i === i0), asli = i => lama[i].d * lama[i].k, jumlah = f => ikut().reduce((a, i) => a + f(i), 0), kini = () => jumlah(i => lama[i].d), jadi = () => jumlah(i => asli(i) / baru[i]), angka2 = v => +v.toFixed(2);
    dialog(`<h1 id="jb">Kecepatan</h1><div class="pilih" style="justify-self:start">${[['semua', 'Seluruh video'], ['satu', 'Adegan ini saja']].map(([k, n]) => `<button type="button" data-lingkup="${k}">${n}</button>`).join('')}</div>
      <div class="dua-kolom"><label class="kolom">Jadikan berapa detik<input class="isian" id="b-target" type="number" step="any" inputmode="decimal"></label><label class="kolom">Kecepatan (1 = biasa)<input class="isian" id="b-cepat" type="number" step="any" inputmode="decimal"></label></div>
      <div class="pilih" style="justify-self:start">${[.5, 1, 1.25, 1.5, 1.75, 2].map(v => `<button type="button" data-kali="${v}">${kali(v)}</button>`).join('')}</div><p id="b-hasil" aria-live="polite"></p><p class="muted" id="b-catatan"></p>`, 'Terapkan', () => {
      const d = $('#kotak'), t = d.querySelector('#b-target'), v = d.querySelector('#b-cepat'); if (!(+t.value > 0) || !(+v.value > 0)) throw Error('Isi durasi atau kecepatannya dulu.'); if (salah) throw Error(salah);
      const pindah = j => { const i = Math.max(0, lama.findIndex(w => j < w.awal + w.d)); return () => waktu[i].awal + (j - lama[i].awal) / lama[i].d * waktu[i].d; }, jarum = pindah(jam), sampul = ini.sampul && ini.sampul.detik !== undefined && pindah(ini.sampul.detik);
      ubahV(() => J().adegan.forEach((a, i) => { if (Math.abs(baru[i] - 1) < .002) delete a.kecepatan; else a.kecepatan = baru[i]; })); jam = Math.max(0, Math.min(durasi - .01, jarum())); if (sampul) { ini.sampul.detik = +sampul().toFixed(2); simpan(); } lukisVideo(); kabar(`Video sekarang ${detik(durasi)} detik`);
    }, d => {
      const t = d.querySelector('#b-target'), v = d.querySelector('#b-cepat'), rata = () => jumlah(asli) / jadi();
      const segar = dari => {
        if (dari !== t) t.value = angka2(jadi()); if (dari !== v) v.value = angka2(rata()); d.querySelectorAll('[data-lingkup]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lingkup === lingkup)); d.querySelectorAll('[data-kali]').forEach(b => b.setAttribute('aria-pressed', ikut().every(i => Math.abs(baru[i] - b.dataset.kali) < .005)));
        const luar = lingkup === 'satu' ? `. Seluruh video jadi ${detik(lama.reduce((a, w, i) => a + asli(i) / baru[i], 0))} detik` : ''; d.querySelector('#b-hasil').textContent = salah || `${detik(kini())} detik menjadi ${detik(jadi())} detik${luar}`; d.querySelector('#b-hasil').className = salah ? 'galat' : '';
        const cepat = ikut().some(i => baru[i] > 1.5 && R.adegan[i].dialog.length); d.querySelector('#b-catatan').textContent = [cepat ? 'Di atas 1,5× ucapan mulai sulit diikuti.' : 'Tidak ada yang dipotong. Nada suara tokoh tetap sama.', R.closing ? `Belum termasuk closing ${detik(R.closing.d)} detik.` : '', ikut().some(i => R.adegan[i].dialog.some(q => !klipJadi(q))) ? 'Sebagian suara belum dibuat, jadi durasinya masih perkiraan.' : ''].filter(Boolean).join(' ');
      };
      const pasang = (f, dari) => { salah = ''; const q = ikut(), a = f(q); q.forEach((i, n) => { baru[i] = a[n]; }); segar(dari); };
      const kelajuan = (x, dari) => { if (!(x > 0)) return; pasang(q => q.map(() => Math.max(PELAN, Math.min(CEPAT, x))), dari); if (x < PELAN || x > CEPAT) { salah = `Kecepatannya antara ${kali(PELAN)} dan ${kali(CEPAT)}.`; segar(dari); } };
      v.oninput = () => kelajuan(+v.value, v); d.querySelectorAll('[data-kali]').forEach(b => { b.onclick = () => kelajuan(+b.dataset.kali); });
      t.oninput = () => { const x = +t.value; if (!(x > 0)) return; pasang(q => BANTU.kecepatanUntuk(q.map(asli), q.map(i => lama[i].k), x), t); const a = jumlah(asli) / CEPAT, b = jumlah(asli) / PELAN; if (x < a - .05 || x > b + .05) { salah = `Bisa dijadikan ${detik(a)} sampai ${detik(b)} detik.`; segar(t); } };
      d.querySelectorAll('[data-lingkup]').forEach(b => { b.onclick = () => { lingkup = b.dataset.lingkup; baru = lama.map(w => w.k); salah = ''; segar(); }; }); segar(); if (tuju) { t.value = tuju; t.oninput(); } t.select();
    });
  }

  // ---------- Kepanjangan: hanya ditawarkan, tidak pernah dipendekkan sendiri ----------
  /** Sebelum semua suara jadi, durasinya masih perkiraan yang cenderung lebih, jadi batasnya lebih longgar. */
  const kepanjangan = () => !!(ini.minta && R && !H.tolak.length && !kurang.length && akhirAdegan() > ini.minta * (tanpaSuara().length ? 1.25 : 1.1));
  function tawarPendek() { const el = $('#g-panjang'); if (!el) return; const t = kepanjangan() ? `${Math.round(akhirAdegan())} detik, Anda minta ${ini.minta} detik` : ''; if ((el.dataset.isi || '') === t) return; el.dataset.isi = t; el.innerHTML = t && `<span>${t}</span><button class="btn kecil-btn" data-pendek="tanya">Pendekkan</button><button class="ikon" data-pendek="biarkan" title="Biarkan panjangnya" aria-label="Biarkan panjangnya">${I.tutup}</button>`; }
  const biarkanPanjang = () => { delete ini.minta; simpan(); tawarPendek(); };
  function dialogPendek() {
    const mau = ini.minta, durasi = akhirAdegan(), x = durasi / mau; hentikan();
    dialog(`<h1 id="jb">Pendekkan video</h1><p class="muted">Videonya sekitar ${Math.round(durasi)} detik, Anda meminta ${mau} detik. Tidak ada yang berubah sebelum Anda menyetujuinya.</p>
      <div class="p-pendek"><button type="button" data-cara-pendek="ringkas"><b>Ringkas ceritanya</b><small>Gemini membuang atau memendekkan dialog yang kurang penting. Anda melihat perubahannya dulu.</small></button><button type="button" data-cara-pendek="cepat"><b>Percepat ${kali(x)}</b><small>Semua dialog tetap ada, hanya lebih cepat.${x > 1.5 ? ' Di atas 1,5× ucapan mulai sulit diikuti.' : ''}</small></button><button type="button" data-cara-pendek="biarkan"><b>Biarkan ${Math.round(durasi)} detik</b><small>Tawaran ini tidak muncul lagi untuk video ini.</small></button></div>`, '', null, d => {
      d.querySelectorAll('[data-cara-pendek]').forEach(b => { b.onclick = async () => {
        const c = b.dataset.caraPendek; if (c === 'biarkan') { d.close(); return biarkanPanjang(); } if (c === 'cepat') return dialogKecepatan('semua', mau);
        const s = d.querySelector('#b-status'), semua = d.querySelectorAll('[data-cara-pendek]'); semua.forEach(z => { z.disabled = true; }); s.className = ''; s.textContent = 'Gemini sedang meringkas…';
        try { const h = await ringkas(mau); if (s.isConnected && d.open) dialogRingkas(h, mau); } catch (e) { if (s.isConnected) { s.className = 'galat'; s.textContent = e.message; semua.forEach(z => { z.disabled = false; }); } }
      }; });
    });
  }
  /** Meminta versi ringkas tanpa mengubah apa pun. Kalau masih kepanjangan, diminta sekali lagi dari hasil pertama. */
  async function ringkas(mau) {
    const asal = salinan(J()), lama = akhirAdegan(), id = ini.id, ukur = isi => { const h = periksaIsi(isi); if (h.tolak.length) throw Error('Hasil ringkasnya belum bisa dipakai. Coba lagi.'); return susunRencana(h.rencana, rekamanUntuk(h.rencana)).durasi; };
    const minta = async (isi, d) => BANTU.pasangRingkas(isi, (await api({ aksi: 'tulisAI', perintah: BANTU.perintahRingkas(isi, d, mau), skema: BANTU.SKEMA_RINGKAS })).hasil); let h = await minta(asal, lama), d = ukur(h.isi);
    if (d > mau * 1.15 && d < lama) try { const z = await minta(h.isi, d), e = ukur(z.isi); if (e < d && e > mau * .8) { h = { isi: z.isi, peta: h.peta.map((q, i) => q.map(n => (n < 0 ? -1 : z.peta[i][n]))) }; d = e; } } catch { /* hasil pertama tetap dipakai */ }
    if (!(d < lama - .5)) throw Error('Gemini belum berhasil memendekkannya. Coba lagi, atau pilih Percepat.'); return { ...h, asal, lama, id, ukur };
  }
  /** Semua dialog lama dan nasibnya. Pengguna bisa mencentang sendiri mana yang dipertahankan sebelum menyetujui. */
  function dialogRingkas(h, mau) {
    const q = h.asal.adegan.flatMap((a, i) => (a.dialog || []).map((x, k) => { const n = h.peta[i][k]; return { i, k, x, pakai: n >= 0, ucap: n < 0 ? x.ucap : h.isi.adegan[i].dialog[n].ucap }; })); let isi = h.isi;
    dialog(`<h1 id="jb">Setuju dengan versi ringkas ini?</h1><p id="b-jadi" aria-live="polite"></p><div class="p-ringkas">${q.map((z, n) => `${z.k ? '' : `<h3>${aman(h.asal.adegan[z.i].judul || 'Adegan ' + (z.i + 1))}</h3>`}<label><input type="checkbox" data-sisa="${n}" ${z.pakai ? 'checked' : ''}><span><b>${aman(z.x.siapa === 'narator' ? 'Narator' : namaPemeran(z.x.siapa))}:</b> ${z.ucap === z.x.ucap ? `<span>${aman(z.ucap)}</span>` : `<del>${aman(z.x.ucap)}</del> <ins>${aman(z.ucap)}</ins>`}</span></label>`).join('')}</div><p class="muted">Yang tidak dicentang dihapus. Centang lagi kalau mau dipertahankan. Bisa dibatalkan dengan tombol urungkan.</p>`, 'Pakai versi ini', () => {
      if (!ini || ini.id !== h.id || JSON.stringify(J()) !== JSON.stringify(h.asal)) throw Error('Videonya sudah berubah. Ringkas ulang.'); ubahV(() => { ini.isi = isi; }); kabar(`Video sekarang ${detik(durasi)} detik`);
    }, d => {
      const segar = () => { isi = BANTU.pasangRingkas(h.asal, { dialog: q.filter(z => z.pakai).map(z => ({ adegan: z.i + 1, nomor: z.k + 1, ucap: z.ucap })) }).isi; const t = h.ukur(isi); d.querySelector('#b-jadi').textContent = `${detik(h.lama)} detik menjadi sekitar ${detik(t)} detik${Math.abs(t - mau) > mau * .15 ? `, belum pas ${mau} detik` : ''}.`; };
      d.querySelectorAll('[data-sisa]').forEach(c => { c.onchange = () => { const z = q[+c.dataset.sisa]; if (!c.checked && !q.some(y => y !== z && y.i === z.i && y.pakai)) { c.checked = true; return kabar('Sisakan minimal satu dialog di adegan ini'); } z.pakai = c.checked; segar(); }; }); segar();
    });
  }

  // ---------- Suara tokoh ----------
  const simpanKlip = async x => { x.sejak = Date.now(); klip.set(x.kunci, x); await simpanan('suara', 'put', { ...x }).then(() => awan.suaraBerubah(x)).catch(() => kabar('Suara belum tersimpan di browser ini. Kosongkan ruang penyimpanan.')); };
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
    const el = $('#bilah'), diVideo = layar === 'video' && !!ini, h = membuat || hasilSuara, lain = h && (h.banyak || !diVideo || ini.id !== h.id) ? ' · ' + h.nama : ''; el.hidden = !diVideo && !h && !ekspor && !galeri.ada(); if (el.hidden) return; const n = kalimat().length, belum = tanpaSuara().length;
    const [jenis, ikon, teks] = membuat ? ['kerja', '<i class="pusar"></i>', `Membuat suara, ${membuat.jadi} dari ${membuat.n} selesai${lain}`] : hasilSuara ? [hasilSuara.galat ? 'galat' : 'selesai', I.suara, hasilSuara.teks + lain] : ['', I.suara, !n ? 'Belum ada dialog' : belum ? `${belum} dari ${n} kalimat belum ada suaranya` : `${n} suara siap`];
    el.innerHTML = (diVideo || h ? `<button type="button" data-bilah data-jenis="${jenis}" title="Lihat rincian suara">${ikon}<span role="status">${aman(teks)}</span></button>` : '') + (ekspor ? `<span class="unduhan"><i class="pusar"></i>Membuat ${ekspor.n > 1 ? `${Math.min(ekspor.i + 1, ekspor.n)} dari ${ekspor.n} konten` : 'unduhan'}, ${Math.floor(ekspor.p * 100)}% · ${aman(ekspor.nama)}<button type="button" data-batal-unduh>Batalkan</button></span>` : '') + galeri.bilah();
    const b = $('#semua-suara'); if (b) { b.innerHTML = membuat ? `${I.suara}Membuat…` : belum ? `${I.suara}Buat ${belum} suara` : `${I.suara}Cek suara`; b.classList.toggle('utama', !membuat && !!belum); b.disabled = !!membuat || !n; }
    document.querySelectorAll('[data-buat]').forEach(z => (z.disabled = !!membuat));
  }
  /** Membuat suara di belakang layar tanpa membuka kotak. Pengguna tetap bisa menyunting; kemajuannya ada di bilah bawah. */
  async function mulaiSuara(daftar, asal = { id: ini.id, nama: ini.nama }) {
    if (membuat || !daftar.length) return;
    if (awan.menungguSuara(asal.banyak ? '' : asal.id)) { // jangan membuat ulang suara yang sebenarnya sudah ada di Drive
      const punya = new Set(klip.keys()); kabar('Mengambil suara dari Drive dulu…'); await awan.tungguSuara(asal.banyak ? '' : asal.id); if (membuat) return; if (asal.banyak) await muatKlip(); daftar = daftar.filter(q => { const k = kunciKlip(q.ucap, q.suara); return punya.has(k) || !klip.has(k); }); if (!daftar.length) return kabar('Semua suaranya sudah ada di Drive');
    }
    hentikan(); kini = -1; hasilSuara = null; clearTimeout(mulaiSuara.t); tanda.clear(); daftar.map(q => kunciKlip(q.ucap, q.suara)).forEach(k => klip.has(k) && tanda.add(k)); membuat = { ...asal, jadi: 0, n: new Set(daftar.map(q => kunciKlip(q.ucap, q.suara))).size }; const segar = () => { segarkanSuara(); bilahSuara(); }; segar();
    try { const h = await buatSuara(daftar, n => { membuat.jadi = n; segar(); }); hasilSuara = { ...asal, teks: `${h.jadi} suara selesai${h.ringan ? `, ${h.ringan} memakai model cadangan` : ''}${asal.banyak ? '' : '. Klik untuk mendengarkan'}` }; } catch (e) { hasilSuara = { ...asal, galat: true, teks: e.message }; }
    membuat = null; setelahSuara(); segar(); if (!hasilSuara.galat) mulaiSuara.t = setTimeout(() => { hasilSuara = null; bilahSuara(); }, 12000);
  }
  async function bukaRincian() {
    const h = membuat || hasilSuara; if (h && h.banyak) { if (!membuat) hasilSuara = null; bilahSuara(); return layar === 'daftar' ? 0 : pindah('daftar'); } if (h && (layar !== 'video' || ini.id !== h.id)) { await pindah('daftar'); const x = karya.find(z => z.id === h.id); if (!x) { hasilSuara = null; return bilahSuara(); } await buka(x); }
    if (layar === 'video' && R) dialogSuara();
  }
  addEventListener('beforeunload', e => { if (membuat || ekspor || galeri.sibuk()) e.preventDefault(); });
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
  /** Memberi kesempatan layar bernapas. Tab yang tidak terlihat memperlambat setTimeout, jadi di sana dipakai jalan lain. */
  const napas = () => new Promise(o => { if (!document.hidden) return setTimeout(o); const m = new MessageChannel(); m.port1.onmessage = o; m.port2.postMessage(0); });
  /** x dari susunRencana. Berjalan di belakang layar; konten yang sedang disunting tidak terganggu. */
  async function buatMp4(x, lapor, batal) {
    if (!window.VideoEncoder || !window.AudioEncoder) throw Error('Browser ini belum bisa membuat MP4. Pakai Chrome atau Edge terbaru.');
    const dasar = { width: 1080, height: 1920, bitrate: 6e6, framerate: 30 }; let setelan; for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hardwareAcceleration of ['no-preference', 'prefer-software']) { const s = { ...dasar, codec, hardwareAcceleration }; if (!setelan && (await VideoEncoder.isConfigSupported(s).catch(() => ({}))).supported) setelan = s; }
    if (!setelan) throw Error('Browser ini tidak punya pembuat video H.264. Pakai Chrome atau Edge terbaru.'); const sa = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 }; if (!(await AudioEncoder.isConfigSupported(sa).catch(() => ({}))).supported) throw Error('Browser ini tidak punya pembuat suara AAC. Pakai Chrome atau Edge terbaru.');
    lapor(0, 'Mencampur suara…'); const suara = await campurkan(x), n = Math.round(x.durasi * 30), tujuan = new Mp4Muxer.ArrayBufferTarget(), m = new Mp4Muxer.Muxer({ target: tujuan, fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: 'avc', width: 1080, height: 1920, frameRate: 30 }, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } }); let galat = null; const salah = e => { galat = e; };
    const ve = new VideoEncoder({ output: (c, i) => m.addVideoChunk(c, i), error: salah }), ae = new AudioEncoder({ output: (c, i) => m.addAudioChunk(c, i), error: salah }); ve.configure(setelan); ae.configure(sa); const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const pena = c.getContext('2d');
    try {
      for (let k = 0; k < n; k++) {
        if (batal()) return null; if (galat) throw Error('Video gagal dibuat: ' + galat.message); const lama = g; g = pena; try { pinjam(x.r, () => PERENDER.lukis(k / 30)); } finally { g = lama; } const f = new VideoFrame(c, { timestamp: Math.round(k * 1e6 / 30), duration: 33333 }); ve.encode(f, { keyFrame: k % 60 === 0 }); f.close();
        while (ve.encodeQueueSize > 6 && ve.state === 'configured') await new Promise(o => { ve.addEventListener('dequeue', o, { once: true }); if (ve.encodeQueueSize <= 6) o(); }); if (k % 3 === 0) { lapor(k / n); await napas(); }
      }
      for (let i = 0; i < suara.length; i += 48000) { const b = suara.subarray(i, i + 48000), d = new Float32Array(b.length * 2); d.set(b); d.set(b, b.length); const f = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: b.length, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / 48000), data: d }); ae.encode(f); f.close(); }
      lapor(1, 'Menyelesaikan…'); await Promise.all([ve.flush(), ae.flush()]); if (galat) throw Error('Video gagal dibuat: ' + galat.message); m.finalize(); return new Blob([tujuan.buffer], { type: 'video/mp4' });
    } finally { [ve, ae].forEach(z => { if (z.state !== 'closed') z.close(); }); }
  }
  const jadiBlob = (c, mutu = .93) => new Promise(o => c.toBlob(o, 'image/jpeg', mutu));
  /** Tempat caption dan hashtag satu konten: { teks, tagar }. */
  const tempatCaption = x => (x.jenis === 'video' ? (x.isi.unggahan = x.isi.unggahan || {}) : x.isi), teksUnggahan = x => { const c = tempatCaption(x); return BANTU.gabungCaption(c.teks, c.tagar); };
  /** Caption dan hashtag dari AI berdasarkan isi kontennya. Hasil: { teks, tagar }. */
  async function tulisCaption(x) {
    const video = x.jenis === 'video', isi = video ? (x.isi.adegan || []).flatMap(a => (a.dialog || []).map(d => `${d.siapa}: ${d.ucap}`)) : x.isi.slide.map((s, i) => `Slide ${i + 1}: ${s.unsur.filter(u => u.jenis === 'teks').map(u => u.teks.replace(/\s+/g, ' ')).join(' | ')}`);
    if (!isi.length) throw Error('Kontennya masih kosong. Isi dulu, baru captionnya ditulis.');
    const h = (await api({ aksi: 'tulisAI', perintah: BANTU.perintahCaption({ nama: x.nama, video, isi: isi.join('\n').slice(0, 6000) }), skema: BANTU.SKEMA_CAPTION })).hasil, teks = String(h.teks || '').trim(); if (!teks) throw Error('Jawaban AI kosong. Coba sekali lagi.');
    return { teks, tagar: BANTU.tagar(h.tagar) };
  }
  /** Satu konten jadi berkas siap unggah, untuk galeri. Hasil: { jenis, uk, durasi, ai, teks, berkas: [[nama, blob]], kecil }, atau null kalau dibatalkan. */
  async function renderKonten(asli, lapor, batal) {
    const x = salinan(asli), berkas = [], c = document.createElement('canvas'), kecil = document.createElement('canvas'), teks = teksUnggahan(x), kecilkan = z => { kecil.width = 360; kecil.height = Math.round(360 * z.height / z.width); kecil.getContext('2d').drawImage(z, 0, 0, kecil.width, kecil.height); return jadiBlob(kecil, .8); }; let sampul, durasi = 0, ai = false;
    if (x.jenis === 'video') {
      if (!membuat) await muatKlip(); rapikan(x.isi); const h = periksaIsi(x.isi); if (!h.rencana || kurangGambar(h).length) throw Error('Isinya masih perlu diperbaiki. Buka kontennya, lalu lihat yang ditandai merah.'); denganClosing(h.rencana, closingWajib(x)); const m = rekamanUntuk(h.rencana), sr = susunRencana(h.rencana, m); durasi = sr.durasi;
      ai = kalimatDari(h.rencana).some(z => { const k = klip.get(kunciKlip(z.q.ucap, z.q.suara)); return k && k.sumber !== 'sendiri'; }); const b = await buatMp4(sr, lapor, batal); if (!b) return null; gambarSampul(c, 1080, h.rencana, m, x.sampul); sampul = await kecilkan(c); berkas.push(['video.mp4', b], ['sampul.jpg', await jadiBlob(c)]);
    } else {
      await siapkanSlide(x.isi); const q = slideLengkap(x); for (let i = 0; i < q.length; i++) { if (batal()) return null; berkas.push([`${String(i + 1).padStart(2, '0')}.jpg`, await jadiJpg(q[i][0], x.isi.uk, q[i][1])]); lapor((i + 1) / q.length); await napas(); } SUSUN.lukis(c, x.isi.slide[0], x.isi.uk, 720); sampul = await kecilkan(c);
    }
    if (teks) berkas.push(['teks.txt', new Blob([teks], { type: 'text/plain' })]); return { jenis: x.jenis, uk: x.jenis === 'video' ? 'story' : x.isi.uk, durasi, ai, teks, berkas, kecil: sampul };
  }
  /** Membuat suara yang belum ada untuk beberapa video sekaligus, sebelum dirender. Galat hanya dilempar kalau video pertama masih kurang suaranya. */
  async function lengkapiSuara(daftar, lapor) {
    while (membuat) await new Promise(o => setTimeout(o, 500)); await awan.tungguSuara(); await muatKlip(); const kurangnya = x => { if (x.jenis !== 'video') return []; const isi = salinan(x.isi), h = coba(() => { rapikan(isi); return periksaIsi(isi); }); return h && h.rencana ? belumBersuara(h.rencana).map(z => z.q) : []; }, q = daftar.flatMap(kurangnya); if (!kurangnya(daftar[0]).length) return;
    const n = new Set(q.map(z => kunciKlip(z.ucap, z.suara))).size; membuat = { id: daftar[0].id, nama: daftar[0].nama, banyak: true, jadi: 0, n }; let galat = null; bilahSuara(); lapor(0, n);
    try { await buatSuara(q, j => { membuat.jadi = j; lapor(j, n); bilahSuara(); }); } catch (e) { galat = e; } membuat = null; setelahSuara(); segarkanSuara(); bilahSuara(); if (galat && kurangnya(daftar[0]).length) throw Object.assign(Error('Suaranya belum jadi. ' + galat.message), { suara: true });
  }
  const galeri = GALERI({ $, aman, ik, I, kabar, dialog, yakin, unduh, slug, menit, kapan, salinan, zip, api, render: renderKonten, lengkapiSuara, bilah: () => bilahSuara(), kerangka: admin, layar: () => layar, pindah: k => pindah(k), adaKarya: id => karya.some(x => x.id === id), tulisCaption: async id => { const h = await tulisCaption(karya.find(x => x.id === id)); return BANTU.gabungCaption(h.teks, h.tagar); }, buka: id => buka(karya.find(x => x.id === id)),
    belumBersuara: x => { if (x.jenis !== 'video') return false; const h = coba(() => periksaIsi(x.isi)); return !!(h && h.rencana && belumBersuara(h.rencana).length); } });
  /** Mengunduh satu video (MP4) atau beberapa konten (ZIP, satu folder per konten) di belakang layar. */
  let ekspor = null;
  async function eksporKonten(daftar, paket) {
    if (ekspor) return kabar('Tunggu sampai unduhan sebelumnya selesai'); const kerja = ekspor = { n: daftar.length, i: 0, p: 0, nama: daftar[0].nama, batal: false }, berkas = [], gagal = [], nama = new Set(), lapor = p => { const lama = Math.floor(kerja.p * 100); kerja.p = p; if (Math.floor(p * 100) !== lama) bilahSuara(); }; bilahSuara();
    try {
      for (const asli of daftar) {
        const x = salinan(asli); let f = slug(x.nama); for (let k = 2; nama.has(f); k++) f = `${slug(x.nama)}-${k}`; nama.add(f); kerja.nama = x.nama; lapor(0);
        try {
          if (x.jenis === 'video') {
            rapikan(x.isi); const h = periksaIsi(x.isi); if (!h.rencana || kurangGambar(h).length) throw Error('isinya masih perlu diperbaiki'); denganClosing(h.rencana, closingWajib(x)); const m = rekamanUntuk(h.rencana), b = await buatMp4(susunRencana(h.rencana, m), lapor, () => kerja.batal); if (kerja.batal) break;
            if (!paket) { unduh(b, f + '.mp4'); break; } berkas.push([`${f}/${f}.mp4`, b]); const c = document.createElement('canvas'); gambarSampul(c, 1080, h.rencana, m, x.sampul); berkas.push([`${f}/sampul.jpg`, await jadiBlob(c)]);
          } else if (x.jenis === 'closing') { const b = await buatMp4(susunRencana(videoClosing(x), {}), lapor, () => kerja.batal); if (b) unduh(b, f + '.mp4'); break; } else { await siapkanSlide(x.isi); const q = slideLengkap(x); for (let i = 0; i < q.length; i++) { berkas.push([`${f}/${String(i + 1).padStart(2, '0')}.jpg`, await jadiJpg(q[i][0], x.isi.uk, q[i][1])]); lapor((i + 1) / q.length); } }
          if (teksUnggahan(x)) berkas.push([`${f}/teks.txt`, new Blob([teksUnggahan(x)])]);
        } catch (e) { if (!paket) throw e; gagal.push(`${x.nama}: ${e.message}`); } kerja.i++;
      }
      if (!kerja.batal && paket && berkas.length) unduh(await zip(berkas), `konten-${new Date().toLocaleDateString('sv')}.zip`);
      kabar(kerja.batal ? 'Unduhan dibatalkan' : gagal.length ? `${gagal.length} konten dilewati. ${gagal[0]}` : paket ? `${kerja.n} konten diunduh` : 'Video selesai diunduh');
    } catch (e) { kabar(e.message); } ekspor = null; bilahSuara();
  }
  function unduhVideo() {
    hentikan(); if (H.tolak.length || kurang.length) { tabSifat = 'json'; panelVideo(); return kabar('Perbaiki dulu yang ditandai merah.'); } const q = daftarCek(); if (q.every(x => x[0])) return eksporKonten([ini]);
    dialog(`<h1 id="jb">Cek dulu sebelum diunduh</h1><div class="ceklis">${ceklis(q)}</div>`, 'Tetap unduh', async () => { eksporKonten([ini]); });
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

  // ---------- Pustaka: semua bahan yang tersedia untuk gambar dan suara ----------
  // Isinya dibaca dari katalog.json, pemeriksa, dan pemeran, jadi bahan baru otomatis ikut tampil.
  let rak = 'tokoh', cariBahan = '', latarMalam = {}, sudutBahan = 'depan';
  const hidupKah = id => HIDUP.includes(objekKatalog(id).jenis);
  const pemeranSuara = v => Object.entries(KATALOG.objek).filter(([, o]) => o.suara && SUARA[o.suara] && SUARA[o.suara][0] === v).map(([, o]) => o.nama);
  const grupObjek = o => ({ orang: 'Orang', hewan: 'Hewan yang bisa bicara', benda_hidup: 'Benda yang bisa bicara' }[o.jenis] || o.grup || (o.sumber === 'unggahan' ? 'Foto unggahan Anda' : ''));
  const butirObjek = saring => Object.entries(KATALOG.objek).filter(([id]) => saring(id)).map(([id, o]) => ({ id, nama: o.nama, ket: (o.profil || {}).umur || '', kata: [id, grupObjek(o), ...(o.alias || []), ...Object.values(o.profil || {}), ...(hidupKah(id) ? PANDUAN.data(id, o.jenis === 'orang').map(x => x[1]) : [])], grup: grupObjek(o) }));
  const URUTGRUP = [...new Set(Object.values(SUSUN.GRUP))];
  const RAK = {
    tokoh: ['Tokoh', 'Klik tokoh untuk melihat gerakan, sudut, dan ekspresinya. Arahkan kursor ke tokoh untuk melihatnya bergerak.', () => butirObjek(hidupKah)],
    benda: ['Benda', 'Pelengkap video dan gambar. Bisa ditaruh di latar atau dipegang tokoh.', () => butirObjek(id => !hidupKah(id) && objekKatalog(id).sumber !== 'layar')],
    layar: ['Tangkapan layar', 'Layar aplikasi berisi data contoh, siap dipakai di gambar dan video. Difoto ulang sendiri setiap aplikasi diperbarui.', () => Object.entries(KATALOG.objek).filter(([, o]) => o.sumber === 'layar').map(([id, o]) => ({ id, nama: o.judul, ket: o.lama ? 'Foto lama, belum bisa diperbarui' : '', kata: [id, 'layar'], grup: 'Buku ' + o.buku.toLowerCase() }))],
    latar: ['Latar', 'Tempat kejadian di video, atau latar slide. Yang punya dua waktu bisa diganti siang atau malam.', () => Object.entries(KATALOG.latar).map(([id, l]) => ({ id, nama: l.nama, ket: huruf1(l.waktu.join(' dan ')), kata: [id, l.grup, ...(l.alias || [])], grup: l.grup || '' }))],
    slide: ['Slide', 'Susunan dan warna dasar untuk konten gambar.', () => [...Object.entries(SUSUN.TEMPLAT).map(([id, nama]) => ({ id, nama, ket: '', kata: ['susunan', id, SUSUN.GRUP[id]], grup: SUSUN.GRUP[id] })).sort((a, b) => URUTGRUP.indexOf(a.grup) - URUTGRUP.indexOf(b.grup)), ...Object.keys(SUSUN.TEMA).map(id => ({ id: 'warna-' + id, nama: SUSUN.NAMATEMA[id], ket: '', kata: ['warna'], grup: 'Warna dasar' }))]],
    suara: ['Suara', 'Suara Gemini untuk tokoh dan narator. Tekan putar untuk mendengar contohnya. Gaya siap pakai bisa dipilih di tab Suara saat menyunting video.', () => [...P.SUARA.map(v => { const [, jenis = '', sifat = ''] = BANTU.suara(v).split(', '), q = pemeranSuara(v); return { id: v, nama: v, ket: huruf1(sifat || 'suara') + (q.length ? ' · ' + q.join(', ') : ''), kata: [jenis], grup: jenis === 'pria' ? 'Pria' : 'Wanita' }; }).sort((a, b) => b.grup.localeCompare(a.grup)), ...Object.entries(GAYA_SUARA).map(([id, [nama, v]]) => ({ id, nama, ket: 'Suara ' + v, kata: [BANTU.suara(v)], grup: 'Gaya siap pakai' }))]],
    musik: ['Musik', 'Musik latar video. Diputar berulang dan mengecil sendiri saat tokoh bicara.', () => P.MUSIK.filter(m => m !== 'tanpa').map(m => { const [b, n] = P.PUTARAN[m]; return { id: m, nama: huruf1(m), ket: (b < 90 ? 'Pelan' : b < 115 ? 'Sedang' : 'Cepat') + ', ' + Math.round(n * 60 / b) + ' detik', kata: [], grup: '' }; })],
    efek: ['Efek suara', 'Bunyi pendek yang ditaruh di detik tertentu dalam adegan video.', () => P.BUNYI.map(m => ({ id: m, nama: huruf1(m.replace(/-/g, ' ')), ket: '', kata: [], grup: '' }))],
  };
  const BERSUARA = { suara: 'suara', musik: 'musik', efek: 'efek' };
  function kartuBahan(x) {
    const cari = aman([x.nama, x.ket, ...x.kata].join(' ').toLowerCase());
    if (BERSUARA[rak]) return `<div class="bahan bunyi" data-cari="${cari}"><button class="ikon" data-contoh-${BERSUARA[rak]}="${aman(x.id)}" aria-label="Putar contoh ${aman(x.nama)}" title="Putar contoh">${I.main}</button><span><b>${aman(x.nama)}</b><small>${aman(x.ket)}</small></span></div>`;
    const isi = `<canvas data-lukis="${aman(x.id)}"></canvas><b>${aman(x.nama)}</b><small>${aman(x.ket)}</small>`, dua = rak === 'latar' && KATALOG.latar[x.id].waktu.length > 1;
    if (rak === 'tokoh') return `<button class="bahan" data-bahan="${aman(x.id)}" data-cari="${cari}">${isi}</button>`; const id = aman(x.id);
    return `<div class="bahan" data-cari="${cari}"><button class="perbesar" data-lihat="${id}" aria-label="Perbesar ${aman(x.nama)}" title="Perbesar">${isi}</button>${dua ? `<button class="btn kecil-btn" data-waktu-latar="${aman(x.id)}">${latarMalam[x.id] ? 'Lihat siang' : 'Lihat malam'}</button>` : ''}${rak === 'layar' ? `<a class="btn kecil-btn" href="${aman(objekKatalog(x.id).berkas)}" download="${aman(x.id)}.webp">Unduh</a>` : ''}</div>`;
  }
  const lukisLatar = (c, id) => { const w = KATALOG.latar[id].waktu; denganPena(c, 270, 480, () => { g.scale(.25, .25); STOK.latar[id](1, { id, waktu: w.length > 1 ? (latarMalam[id] ? 'malam' : 'siang') : w[0] }); }); };
  function lukisBahan(c) {
    const id = c.dataset.lukis; if (rak === 'latar') return lukisLatar(c, id); if (rak === 'layar') return denganPena(c, 300, 600, () => { g.translate(150, 590); g.scale(.725, .725); STOK.objek[id](); }); if (rak !== 'slide') return (rak === 'tokoh' ? cuplikUtuh : cuplikObjek)(c, id, 'depan', 'biasa', 2);
    const w = id.startsWith('warna-'); SUSUN.lukis(c, SUSUN.susun(SUSUN.contoh(w ? 'sampul' : id), w ? id.slice(6) : 'toska'), 'feed', 300);
  }
  /** Gambar digambar saat hampir terlihat, supaya pustaka tetap ringan walau bahannya ratusan. */
  let pengintip = null;
  function gambarPustaka() {
    ini = null; const [, ket, daftar] = RAK[rak], q = daftar(), grup = [...new Set(q.map(x => x.grup))];
    $('#layar').innerHTML = admin('pustaka', `<div class="kepala"><div><small>Semua bahan untuk membuat gambar, video, dan suara</small><h1>Pustaka</h1></div></div>
      <div class="alat"><div class="pilih">${Object.entries(RAK).map(([k, [n, , f]]) => `<button data-rak="${k}" aria-pressed="${k === rak}">${n} <small>${f().length}</small></button>`).join('')}</div><input id="cari-bahan" class="isian" type="search" placeholder="Cari bahan" aria-label="Cari bahan" value="${aman(cariBahan)}"></div>
      <p class="muted">${ket}${rak === 'layar' && TANGKAPAN.tanggal() ? ` Terakhir difoto ${TANGKAPAN.tanggal()}.` : ''}</p>${grup.map(n => `<section class="rak">${n ? `<h2>${n}</h2>` : ''}<div class="bahan-kisi ${BERSUARA[rak] ? 'bunyi' : rak}">${q.filter(x => x.grup === n).map(kartuBahan).join('')}</div></section>`).join('')}<p class="muted" id="bahan-hampa" hidden></p>`);
    if (pengintip) pengintip.disconnect(); pengintip = new IntersectionObserver(q => q.forEach(z => { if (z.isIntersecting) { pengintip.unobserve(z.target); lukisBahan(z.target); } }), { rootMargin: '700px' }); $$('[data-lukis]').forEach(c => pengintip.observe(c)); saringBahan();
  }
  function saringBahan() {
    const s = cariBahan.trim().toLowerCase(); $$('.rak .bahan').forEach(k => (k.hidden = !k.dataset.cari.includes(s))); $$('.rak').forEach(r => (r.hidden = !r.querySelector('.bahan:not([hidden])')));
    const h = $('#bahan-hampa'); h.hidden = !!$('.rak:not([hidden])'); if (h.hidden) return; const lain = Object.entries(RAK).filter(([k, [, , f]]) => k !== rak && f().some(x => [x.nama, x.ket, ...x.kata].join(' ').toLowerCase().includes(s))).map(([, [n]]) => n);
    h.textContent = `Tidak ada "${cariBahan.trim()}" di ${RAK[rak][0]}.${lain.length ? ` Ada di ${lain.join(', ')}.` : ''}`;
  }
  /** Suara yang dipakai tokoh ini di cerita baru: [nama suara, keterangan]. Tanpa suara tetap atau tebakan yang pasti, namanya kosong. */
  function suaraTokoh(id) {
    const o = objekKatalog(id); if (o.suara && SUARA[o.suara]) return [SUARA[o.suara][0], 'Suara bawaan, bisa diganti saat menyunting video'];
    const h = coba(() => P.periksa(JSON.stringify({ judul: 'x', adegan: [{ objek: [id], dialog: [{ siapa: id, ucap: 'Halo.' }] }] }), KATALOG, { suara: SUARA })); return h && h.rencana && h.isi.some(x => /ditebak dari namanya/.test(x.pesan)) ? [h.rencana.adegan[0].dialog[0].suara.nama, 'Dipilih otomatis dari namanya, bisa diganti saat menyunting video'] : ['', ''];
  }
  // ---------- Lihat besar: gambar Pustaka satu per satu ----------
  /** Id semua gambar yang sedang tampil di rak ini, sesuai pencarian. */
  const urutanBahan = () => $$('.rak .bahan:not([hidden])').map(k => k.dataset.bahan || (k.querySelector('[data-lihat]') || k).dataset.lihat).filter(Boolean);
  const tetangga = (id, arah) => { const q = urutanBahan(), i = q.indexOf(id); return q[(i + arah + q.length) % q.length]; };
  let lihatKini = '';
  function lukisBesar(c, id) {
    if (rak === 'latar') { const w = KATALOG.latar[id].waktu; return denganPena(c, 1080, 1920, () => STOK.latar[id](1, { id, waktu: w.length > 1 ? (latarMalam[id] ? 'malam' : 'siang') : w[0] })); }
    if (rak === 'layar') return denganPena(c, 870, 1720, () => { g.translate(435, 1700); g.scale(2.1, 2.1); STOK.objek[id](); }); if (rak !== 'slide') return cuplikObjek(c, id, 'depan', 'biasa', 7);
    const w = id.startsWith('warna-'); SUSUN.lukis(c, SUSUN.susun(SUSUN.contoh(w ? 'sampul' : id), w ? id.slice(6) : 'toska'), 'feed', 1080);
  }
  function bukaLihat(id) {
    const d = $('#lihat'), x = RAK[rak][2]().find(z => z.id === id), q = urutanBahan(); if (!x) return; lihatKini = id; const dua = rak === 'latar' && KATALOG.latar[id].waktu.length > 1, fokus = d.contains(document.activeElement) && document.activeElement.dataset.l;
    d.innerHTML = `<div class="l-atas"><div><h1 id="l-nama">${aman(x.nama)}</h1><small aria-live="polite">${q.indexOf(id) + 1} dari ${q.length}${x.ket ? ' · ' + aman(x.ket) : ''}</small></div>
      ${dua ? `<button type="button" class="btn" data-l="waktu">${latarMalam[id] ? 'Lihat siang' : 'Lihat malam'}</button>` : ''}<button type="button" class="btn" data-l="unduh">${I.unduh}Unduh</button><button type="button" class="ikon" data-l="tutup" aria-label="Tutup" title="Tutup (Esc)">${I.tutup}</button></div>
      <button type="button" class="ikon" data-l="lalu" aria-label="Sebelumnya" title="Sebelumnya (panah kiri)" ${q.length < 2 ? 'disabled' : ''}>${I.pindahKiri}</button><div class="l-gambar ${rak}"><canvas role="img" aria-label="${aman(x.nama)}"></canvas></div><button type="button" class="ikon" data-l="lanjut" aria-label="Berikutnya" title="Berikutnya (panah kanan)" ${q.length < 2 ? 'disabled' : ''}>${I.pindahKanan}</button>`;
    lukisBesar(d.querySelector('canvas'), id); if (!d.open) d.showModal(); (d.querySelector(`[data-l="${fokus || 'lanjut'}"]:not(:disabled)`) || d.querySelector('[data-l=tutup]')).focus();
  }
  $('#lihat').addEventListener('click', e => {
    const d = e.currentTarget, b = e.target.closest('[data-l]'), id = lihatKini; e.stopPropagation(); if (!b) { if (e.target.tagName !== 'CANVAS' && !e.target.closest('.l-atas')) d.close(); return; }
    ({ tutup: () => d.close(), lalu: () => bukaLihat(tetangga(id, -1)), lanjut: () => bukaLihat(tetangga(id, 1)), waktu: () => { $(`[data-waktu-latar="${CSS.escape(id)}"]`).click(); bukaLihat(id); },
      unduh: () => { if (rak !== 'layar') return d.querySelector('canvas').toBlob(z => unduh(z, id + '.png')); const a = document.createElement('a'); a.href = objekKatalog(id).berkas; a.download = id + '.webp'; a.click(); } })[b.dataset.l]();
  });
  /** Panah kiri dan kanan: pindah gambar di lihat besar, atau pindah tokoh di rinciannya. */
  document.addEventListener('keydown', e => {
    const arah = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (layar !== 'pustaka' || !arah || e.ctrlKey || e.metaKey || e.altKey) return; if ($('#lihat').open) { e.preventDefault(); return bukaLihat(tetangga(lihatKini, arah)); }
    const t = $('#kotak[open] [data-tokoh]'); if (t) { e.preventDefault(); hentikan(); rincianBahan(tetangga(t.dataset.tokoh, arah)); }
  });
  /** Rincian satu tokoh: profil, suara bawaan, gerakan badan yang diputar, ekspresi per sudut, dan gerakan tangan. */
  let bagianTokoh = 'gerakan';
  function rincianBahan(id, gulir = 0) {
    const gerakan = GERAKAN.daftar(id), kenal = PANDUAN.hubungan(id).filter(x => objekKatalog(x[0])), bagian = (bagianTokoh === 'tangan' && !SIAPA[id]) || (bagianTokoh === 'hubungan' && !kenal.length) ? 'gerakan' : bagianTokoh, o = objekKatalog(id), sudut = Object.keys(o.sudut); if (!sudut.includes(sudutBahan)) sudutBahan = 'depan'; const [v, ketSuara] = suaraTokoh(id), p = o.profil || {}, belum = '<span class="muted">Belum ditentukan</span>';
    dialog(`<div class="kepala-suara" data-tokoh="${aman(id)}"><h1 id="jb">${aman(o.nama)}</h1><button type="button" class="ikon" data-bahan="${aman(tetangga(id, -1))}" aria-label="Tokoh sebelumnya" title="Tokoh sebelumnya (panah kiri)">${I.pindahKiri}</button><button type="button" class="ikon" data-bahan="${aman(tetangga(id, 1))}" aria-label="Tokoh berikutnya" title="Tokoh berikutnya (panah kanan)">${I.pindahKanan}</button></div><div class="rinci"><dl class="profil">${o.jenis === 'orang' ? `<dt>Umur</dt><dd>${p.umur ? aman(p.umur) : belum}</dd>` : ''}${PANDUAN.data(id, o.jenis === 'orang').map(([n, s]) => `<dt>${n}</dt><dd>${s ? aman(huruf1(s)) : belum}</dd>`).join('')}<dt>Penampilan</dt><dd>${p.rupa ? aman(p.rupa) : belum}</dd><dt>Cara bicara</dt><dd>${p.bicara ? aman(p.bicara) : belum}</dd></dl><div class="barisan"><span class="muted">Nama di JSON: <code>${aman(id)}</code></span><button type="button" class="btn kecil-btn" data-salin-id="${aman(id)}">${I.salin}Salin nama</button><button type="button" class="btn kecil-btn" data-ubah-data="${aman(id)}">Ubah data</button></div>
      ${v ? `<div class="bahan bunyi"><button type="button" class="ikon" data-contoh-suara="${v}" aria-label="Putar contoh ${v}" title="Putar contoh">${I.main}</button><span><b>${BANTU.suara(v)}</b><small>${ketSuara}</small></span></div>` : '<p class="muted">Belum punya suara tetap. Saat dipakai di video, suaranya dipilih otomatis dan bisa berbeda di tiap cerita.</p>'}
      <div class="pilih" role="tablist">${[['gerakan', 'Gerakan'], ['ekspresi', 'Ekspresi'], ...(SIAPA[id] ? [['tangan', 'Tangan untuk slide']] : []), ...(kenal.length ? [['hubungan', `Hubungan <small>${kenal.length}</small>`]] : [])].map(([k, n]) => `<button type="button" role="tab" data-bagian-tokoh="${k}" data-id="${aman(id)}" aria-selected="${k === bagian}" aria-pressed="${k === bagian}">${n}</button>`).join('')}</div>
      ${bagian === 'gerakan' ? [...new Set(gerakan.map(z => z[2]))].map(n => `<h3>${n}</h3><div class="kisi">${gerakan.filter(z => z[2] === n).map(([k, nama]) => `<button type="button" class="contoh-raut" data-salin-gerak="${k}" title="Salin nama gerakan untuk JSON: ${k}"><canvas data-aksi="${k}"></canvas><span>${nama}</span></button>`).join('')}</div>`).join('') : ''}
      ${bagian === 'ekspresi' ? `<div class="barisan"><h3>Dilihat dari</h3>${sudut.length > 1 ? `<div class="pilih">${sudut.map(k => `<button type="button" data-sudut-bahan="${k}" data-id="${aman(id)}" aria-pressed="${k === sudutBahan}">${huruf1(k)}</button>`).join('')}</div>` : 'depan'}</div>
      <div class="kisi">${o.sudut[sudutBahan].map(r => `<div class="contoh-raut"><canvas data-raut="${r}"></canvas><span>${huruf1(r)}</span></div>`).join('')}</div>` : ''}
      ${bagian === 'hubungan' ? `<div class="kenalan">${kenal.map(([k, s]) => `<button type="button" data-bahan="${aman(k)}" title="Buka ${aman(namaObjek(k))}"><b>${aman(namaObjek(k))}</b><small>${aman(huruf1(s))}</small></button>`).join('')}</div>` : ''}
      ${bagian === 'tangan' ? `<div class="kisi">${Object.entries(SUSUN.TANGAN).map(([k, [n]]) => `<div class="contoh-raut"><canvas data-gerak="${k}"></canvas><span>${n}</span></div>`).join('')}</div>` : ''}</div>`, '', null, d => {
      const r = d.querySelector('.rinci'); r.scrollTop = gulir; hidupkan([...d.querySelectorAll('[data-raut]')].map(c => [c, (t = 1) => cuplikUtuh(c, id, sudutBahan, c.dataset.raut, 2, { t: t + 1 })])); hidupkan([...d.querySelectorAll('[data-aksi]')].map(c => [c, t => cuplikGerak(c, id, c.dataset.aksi, t)])); d.querySelectorAll('[data-gerak]').forEach(c => cuplikUtuh(c, id, 'depan', 'senang', 2, SUSUN.TANGAN[c.dataset.gerak][1] ? { tangan: SUSUN.TANGAN[c.dataset.gerak][1] } : {})); });
  }

  // ---------- Perpindahan ----------
  const LAYAR = { daftar: gambarDaftar, gambar: studio, video, kunci: gambarKunci, pustaka: gambarPustaka, galeri: galeri.gambar, sosmed: galeri.gambarSosmed, banyak: banyak.gambar, closing: gambarClosing };
  async function pindah(k) { hentikan(); if (ini && k !== layar && ['daftar', ...HALAMAN].includes(k)) { const x = ini; await simpanSekarang(x); const i = karya.findIndex(z => z.id === x.id); if (i >= 0) karya[i] = salinan(x); } layar = k; LAYAR[k](); bilahSuara(); history.replaceState(null, '', HALAMAN.includes(k) ? '#' + k : location.pathname); if (k === 'kunci' && !kunci) muatKunci(); if (['daftar', 'closing'].includes(k) && awan.keadaan()[0] && (awan.basi() || karya.some(x => x.diubah !== x.awan))) awan.sinkron(); }

  // ---------- Klik ----------
  /** Kartu tokoh di Pustaka bergerak selama disorot: berjalan, menyapa, lalu berjoget. */
  document.addEventListener('pointerover', e => {
    const k = layar === 'pustaka' && rak === 'tokoh' && e.target.closest && e.target.closest('.bahan[data-bahan]'); if (!k || k.dataset.main || matchMedia('(prefers-reduced-motion: reduce)').matches) return; k.dataset.main = 1; const c = k.querySelector('canvas'), id = k.dataset.bahan, q = STOK.orang.includes(id) ? ['lambai', 'jalan', 'joget'] : ['joget', 'jalan', 'sorak'], awal = performance.now(); let lalu = 0;
    requestAnimationFrame(function maju(n) { if (!k.isConnected) return; if (!k.matches(':hover') || $('#kotak').open) { delete k.dataset.main; return cuplikUtuh(c, id, 'depan', 'biasa', 2); } if (n - lalu > 38) { lalu = n; const t = Math.max(0, n - awal) / 1000; cuplikUtuh(c, id, 'depan', 'senang', 2, { t: t + 1, ta: t, aksi: q[Math.floor(t / 1.8) % 3] }); } requestAnimationFrame(maju); });
  });
  $('#kotak').addEventListener('close', () => { if ($('#daftar-suara')) { hentikan(); kini = -1; $('#kotak').innerHTML = ''; } else if (layar === 'pustaka') { hentikan(); tandaContoh(); } });
  { // Rincian tokoh ditutup dengan klik di luar kotaknya. Tekanannya juga harus mulai di luar, supaya menyorot teks sampai keluar kotak tidak menutupnya.
    const d = $('#kotak'), luar = e => { const k = d.getBoundingClientRect(); return e.target === d && (e.clientX < k.left || e.clientX > k.right || e.clientY < k.top || e.clientY > k.bottom); }; let mulaiLuar = false;
    d.addEventListener('pointerdown', e => { mulaiLuar = luar(e); }); d.addEventListener('click', e => { if (mulaiLuar && luar(e) && d.querySelector('[data-tokoh]')) d.close(); });
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'), m = $('#menu'); if (m && !m.hidden && !e.target.closest('[data-unduh]')) m.hidden = true; if (!b) return; const d = b.dataset;
    if ('tutup' in d) return $('#kotak').close(); if (d.masuk !== undefined) { b.disabled = true; try { await GOOGLE.masuk(true); mulai(); } catch (x) { layarMasuk(x.message); } return; }
    if (d.aksi === 'tema') { const baru = b.title.includes('gelap') ? 'dark' : 'light'; document.documentElement.dataset.theme = baru; try { localStorage.setItem('dk_admin_tema', baru); } catch (x) { /* mode privat */ } if (layar === 'pustaka') hentikan(); return LAYAR[layar](); }
    if (d.aksi === 'mode') { if (d.mode === 'mobile') { try { localStorage.setItem('dk_admin_tampilan', 'mobile'); } catch (x) { /* mode privat */ } location.href = 'admin.html'; } return; } if (d.aksi === 'akun') { location.href = 'admin.html#akun'; return; }
    if (d.ke) return pindah(d.ke); if ('baru' in d) return dialogBaru(); if (d.bentuk) { bentukBaru = d.bentuk; caraBaru = CARA[bentukBaru][0][0]; return dialogBaru(); } if (d.cara) { caraBaru = d.cara; return dialogBaru(); } if (d.saring) { saring = d.saring; return gambarDaftar(); }
    if ('contoh' in d) { const j = await ambilContoh(); return buka(await tambahKarya('video', j.judul, j)); } if (d.karya) return buka(karya.find(x => x.id === d.karya));
    if ('menuDaftar' in d) { let w = 0; try { w = +localStorage.getItem('dk_studio_cadangan'); } catch (x) { /* mode privat */ } m.hidden = !m.hidden; m.innerHTML = `<button data-cadangkan>Cadangkan semua<small>${w ? 'Terakhir ' + kapan(w) : 'Konten dan suara, dalam satu berkas'}</small></button><button data-panduan>Panduan AI<small>Sifat tokoh, resep cerita, dan aturan untuk AI</small></button><button data-pulihkan>Pulihkan cadangan<small>Yang sudah ada di sini tidak ditimpa versi lama</small></button>`; return; }
    if ('awan' in d) { if (!GOOGLE.token()) return mintaMasuk(); return awan.sinkron(); } if (d.ubahData) { hentikan(); bagianPandu = 'data'; dialogPanduan(() => rincianBahan(d.ubahData)); const t = $('#b-pandu'), baris = t.value.split('\n'), i = baris.findIndex(x => x.startsWith(d.ubahData + ':')); if (i >= 0) { const awal = baris.slice(0, i).join('\n').length + (i ? 1 : 0); t.setSelectionRange(awal, awal + baris[i].length); t.scrollTop = Math.max(0, t.scrollHeight * i / baris.length - 60); } return; } if ('panduan' in d) { m.hidden = true; return dialogPanduan(); } if ('cadangkan' in d) return cadangkan(); if ('pulihkan' in d) return pulihkan(); if ('batalUnduh' in d) { if (ekspor) ekspor.batal = true; return; } if (d.status) return dialogStatus([d.status]);
    if ('closingBaru' in d) return closingBaru(); if ('pilihClosing' in d) return pilihClosing(); if (d.clGerak) return ubahClosing('gerak', d.clGerak); if ('clPutar' in d) return putarClosing();
    if (d.pilihKarya) { if (!dipilih.delete(d.pilihKarya)) dipilih.add(d.pilihKarya); const y = $('.isi').scrollTop; gambarDaftar(); $('.isi').scrollTop = y; return; }
    if (d.banyak) { const q = terpilih(); if (d.banyak === 'batal') { dipilih.clear(); return gambarDaftar(); } if (d.banyak === 'suara') return suaraBanyak(); if (d.banyak === 'render') { if (!membuat) await muatKlip(); return galeri.render(q); } if (d.banyak === 'unduh') { await muatKlip(); return eksporKonten(q, true); } if (d.banyak === 'status') return dialogStatus(q.map(x => x.id)); if (d.banyak === 'closing') return closingBanyak(q); return yakin(`Hapus ${q.length} konten?`, 'Konten beserta suaranya dihapus dari sini dan dari Google Drive, dan tidak bisa dikembalikan.', 'Hapus', () => buang(q.map(x => x.id))); }
    if (d.render) { if (!membuat) await muatKlip(); return galeri.render([karya.find(z => z.id === d.render)]); }
    if (d.ganda) { const x = karya.find(z => z.id === d.ganda); const y = await tambahKarya(x.jenis, x.nama + ' (salinan)', salinan(x.isi)); if (x.closing) { y.closing = x.closing; await simpanan('karya', 'put', y); } return segarDaftar(); }
    if (d.buang) { const x = karya.find(z => z.id === d.buang), dipakaiOleh = x.jenis === 'closing' ? pemakai(x.id) : []; if (x.jenis === 'closing') return yakin(`Hapus "${x.nama}"?`, `${dipakaiOleh.length ? `${dipakaiOleh.length} konten yang memakainya jadi tanpa closing. ` : ''}Desain ini dihapus dari sini dan dari Google Drive. Berkas yang sudah diunduh atau dirender tetap ada.`, 'Hapus', async () => { for (const z of dipakaiOleh) { delete z.closing; delete z.durasi; z.diubah = Date.now(); await simpanan('karya', 'put', salinan(z)); } await buang([x.id]); }); return yakin(`Hapus "${x.nama}"?`, 'Konten ini beserta suaranya dihapus dari sini dan dari Google Drive, dan tidak bisa dikembalikan. Berkas yang sudah diunduh tetap ada.', 'Hapus', () => buang([x.id])); }
    if (d.tab) { tabSifat = d.tab; panelVideo(); $('#sifat').scrollTop = 0; return; }
    if (b.id === 'urung') return mundur(lalu, nanti); if (b.id === 'ulang') return mundur(nanti, lalu); if (b.id === 'main') return mainkan(); if (b.id === 'semua-suara') return tanpaSuara().length ? mulaiSuara(tanpaSuara().map(x => x.q)) : dialogSuara(); if ('bilah' in d) return bukaRincian(); if (Object.keys(d).some(k => /^s[A-Z]/.test(k)) && $('#daftar-suara')) return klikSuara(d);
    if (d.contohSuara) return putarContoh('suara-' + d.contohSuara); if (d.contohMusik) return putarContoh('musik-' + d.contohMusik, 3); if (d.contohEfek) return putarContoh('efek-' + d.contohEfek, 3);
    if (d.rak) { hentikan(); rak = d.rak; gambarPustaka(); $('.isi').scrollTop = 0; return; } if (d.bahan) { hentikan(); sudutBahan = 'depan'; return rincianBahan(d.bahan); } if (d.bagianTokoh) { bagianTokoh = d.bagianTokoh; return rincianBahan(d.id); } if (d.salinGerak) { await navigator.clipboard.writeText(d.salinGerak); return kabar(`"${d.salinGerak}" tersalin. Tulis di JSON: "gerak": "${d.salinGerak}"`); } if (d.sudutBahan) { hentikan(); sudutBahan = d.sudutBahan; return rincianBahan(d.id); }
    if (d.waktuLatar) { const id = d.waktuLatar; latarMalam[id] = !latarMalam[id]; b.textContent = latarMalam[id] ? 'Lihat siang' : 'Lihat malam'; return lukisLatar(b.parentNode.querySelector('canvas'), id); } if (d.lihat) return bukaLihat(d.lihat); if (d.salinId) { await navigator.clipboard.writeText(d.salinId); b.lastChild.textContent = 'Tersalin'; return; }
    if ('penuh' in d) return layarPenuh(); if ('bingkaiIni' in d) { ini.sampul = { ...ini.sampul, detik: +jam.toFixed(2) }; simpan(); return lukisSampul(); }
    if ('unduh' in d) { m.hidden = !m.hidden; m.innerHTML = (ini.jenis === 'closing' ? [['mp4', 'Video MP4', '1080 × 1920'], ['jpg', 'Gambar', 'JPG, ukuran yang sedang dipilih'], ['json', 'JSON lengkap', 'Lihat, ubah, lalu unduh']] : [['galeri', 'Render ke galeri', 'Tersimpan di Google Drive, siap diposting'], ...(layar === 'video' ? [['mp4', 'Video MP4', '1080 × 1920'], ['paket', 'Satu paket', 'ZIP: video, sampul, dan teks'], ['sampul', 'Sampul', 'JPG, diatur di tab Posting'], ['teks', 'Caption dan hashtag', 'Salin'], ['json', 'JSON cerita', 'Lihat, ubah, lalu unduh']] : [['jpg', 'Slide ini', 'JPG'], ['zip', 'Semua slide', 'ZIP, ukuran yang sedang dipilih'], ['dua', 'Feed dan story', 'ZIP, dua folder'], ['json', 'JSON lengkap', 'Lihat, ubah, lalu unduh'], ['teks', 'Caption dan hashtag', 'Salin']])]).map(([k, a, c]) => `<button data-ambil="${k}">${a}<small>${c}</small></button>`).join(''); return; }
    if (d.ambil || 'salinTeks' in d) { const k = d.ambil || 'teks', n = slug(ini.nama);
      if (k === 'galeri') { m.hidden = true; if (layar === 'video' && (H.tolak.length || kurang.length)) { tabSifat = 'json'; panelVideo(); return kabar('Perbaiki dulu yang ditandai merah.'); } return galeri.render([ini]); } if (k === 'mp4') return ini.jenis === 'closing' ? eksporKonten([ini]) : unduhVideo(); if (k === 'paket') return eksporKonten([ini], true); if (k === 'sampul') { if (!R) return; const c = document.createElement('canvas'); gambarSampul(c, 1080, R, rekamanUntuk(R), ini.sampul); return unduh(await jadiBlob(c), n + '-sampul.jpg'); } if (k === 'json') { m.hidden = true; return dialogJson(); } if (k === 'jpg') return unduh(await jadiJpg(ini.isi.slide[ke], ini.isi.uk), `${n}-${ke + 1}.jpg`);
      if (k === 'teks') { const s = teksUnggahan(ini); if (!s) return kabar('Caption masih kosong'); await navigator.clipboard.writeText(s); return kabar('Caption disalin'); }
      const q = [], x = ini.isi; let semua; try { semua = slideLengkap(ini); } catch (z) { return kabar(z.message); } for (const u of k === 'dua' ? ['feed', 'story'] : [x.uk]) for (let i = 0; i < semua.length; i++) q.push([`${n}/${k === 'dua' ? u + '/' : ''}${String(i + 1).padStart(2, '0')}.jpg`, await jadiJpg(semua[i][0], u, semua[i][1])]); if (x.teks) q.push([`${n}/teks.txt`, new Blob([x.teks])]); unduh(await zip(q), n + '.zip'); return kabar(`${semua.length} slide diunduh`); }
    if (layar === 'kunci') { if ('muatKunci' in d) { galatKunci = ''; gambarKunci(); return muatKunci(); } if (d.hapusKunci) { const k = kunci[d.hapusKunci]; return yakin(`Hapus kunci "${k.nama}"?`, 'Kunci dihapus dari bot. Untuk memakainya lagi, tempel ulang dari Google AI Studio.', 'Hapus', async () => { await api({ aksi: 'aturKunciAI', cara: 'hapus', i: +d.hapusKunci, akhir: k.akhir }); gambarKunci(); }); } return; }
    if (layar !== 'video') return;
    if (d.klip) { GW.lepas(); $$('#trek [data-bagian][aria-pressed=true]').forEach(z => z.setAttribute('aria-pressed', false)); return e.target.classList.contains('tarik') ? 0 : e.detail ? loncat(GW.keJam(e.clientX - $('#jalur-adegan').getBoundingClientRect().left)) : keAdegan(+d.klip); }
    if (GW.klik(d, e)) return; if ('rapikan' in d) { if (!R || H.tolak.length) return kabar('Perbaiki dulu yang ditandai merah.'); const c = {}, baru = rapikanLetak(salinan(J()), c); if (!c.n) return kabar('Letaknya sudah rapi'); ubahV(() => { ini.isi = baru; }); return kabar(`Letak di ${c.n} adegan dirapikan`); }
    if (d.naik) return ubahV(a => { const k = +d.naik; [a.dialog[k - 1], a.dialog[k]] = [a.dialog[k], a.dialog[k - 1]]; a.bunyi.forEach(z => { if (z.dialog === k) z.dialog = k - 1; else if (z.dialog === k - 1) z.dialog = k; }); });
    if (d.kecepatan) return dialogKecepatan(d.kecepatan); if (d.pendek) return d.pendek === 'biarkan' ? biarkanPanjang() : dialogPendek();
    if (d.adegan) { const q = J().adegan; if (d.adegan === 'hapus' && GW.hapus()) return; if (d.adegan === 'hapus' && q.length < 2) return kabar('Sisakan minimal satu adegan'); if (d.adegan === 'kiri' && !ke || d.adegan === 'kanan' && ke === q.length - 1) return;
      ubahV(a => { const baruId = z => { delete z.id; return z; }; if (d.adegan === 'hapus') { q.splice(ke, 1); ke = Math.min(ke, q.length - 1); } else if (d.adegan === 'salin') { q.splice(ke + 1, 0, baruId(salinan(a))); ke++; } else if (d.adegan === 'tambah') { q.splice(ke + 1, 0, { judul: 'Adegan baru', latar: salinan(a.latar), kamera: {}, transisi_keluar: {}, objek: a.objek.length ? [{ pakai: a.objek[0].pakai }] : [], dialog: [], teks_layar: a.objek.length ? [] : [{ teks: 'Tulis di sini' }], bunyi: [] }); ke++; } else { const [z] = q.splice(ke, 1); ke += d.adegan === 'kiri' ? -1 : 1; q.splice(ke, 0, z); } }, false); return keAdegan(ke); }
    if ('caption' in d) {
      const x = ini; b.disabled = true; kabar('Gemini sedang menulis caption…');
      try { const h = await tulisCaption(x); if (ini !== x) return; catat(); Object.assign(tempatCaption(x), h); simpan(); hitung(); panelVideo(); kabar('Caption dan hashtag ditulis'); } catch (e) { b.disabled = false; kabar(e.message); } return;
    }
    if (d.isi) return ubahV(a => { if (d.isi === 'dialog') { const s = [...a.dialog].reverse().map(z => z.siapa), siapa = s[1] || s[0] || (RA() && RA().objek.find(z => z.emosi) || {}).siapa || 'narator'; a.dialog.push({ siapa, ucap: 'Kalimat baru.', emosi: 'biasa' }); } else a[d.isi].push(d.isi === 'bunyi' ? { nama: 'pop', detik: 0 } : { teks: 'Tulisan baru', letak: 'atas' }); });
    if (d.hapusP) return hapusP(d.hapusP);
    if ('latar' in d) return pilihGambar('Pilih latar', Object.entries(KATALOG.latar).map(([k, l]) => [k, l.nama]), (c, k) => cuplikLatar(c, { id: k, waktu: KATALOG.latar[k].waktu[0], warna: '#0e7c86' }), RA() && RA().latar.id, pasangLatar);
    if (d.waktu) return ubahV(a => { a.latar = { ...RA().latar, waktu: d.waktu }; }); if (d.polos) return ubahV(a => { a.latar = { id: 'polos', warna: d.polos }; });
    if (d.objek) { pilihan = +d.objek; return panelVideo(); } if (d.emosi) return ubahV(a => { pastikanObjek(pilihan); a.objek[pilihan].emosi = d.emosi; const q = RA().dialog[0]; if (q && jam >= waktu[ke].awal && a.dialog.length) jam = waktu[ke].awal + (ke ? R.adegan[ke - 1].transisi_keluar.durasi : 0) + .02; });
    if ('lihatGerak' in d) { const x = RA().objek[pilihan], ke1 = pilihan; return pilihGambar('Pilih gerakan', (STOK.orang.includes(x.objek) ? P.GERAK : P.GERAK_SEMUA).map(k => [k, GERAKAN.nama(k)]), (c, k) => hidupkan([[c, t => cuplikGerak(c, x.objek, k, t)]]), x.gerak, k => { hentikan(); catat(); pastikanObjek(ke1); AD().objek[ke1].gerak = k; simpan(); hitung(); panelVideo(); }); }
    if ('tambahObjek' in d) return pilihGambar('Tambah tokoh atau benda', Object.entries(KATALOG.objek).map(([k, o]) => [k, o.nama, [grupObjek(o), ...(o.alias || [])].join(' ')]), (c, k) => cuplikObjek(c, k), '', k => tambahObjek(k));
    if ('hapusObjek' in d) { const s = RA(), x = s.objek[pilihan]; if (AD().dialog.some(q => slug(q.siapa) === x.siapa && !q.di_luar_layar)) return kabar('Tokoh ini masih bicara. Hapus dulu dialognya.'); if (AD().objek.length === 1 && !AD().dialog.length && !AD().teks_layar.length) return kabar('Adegan tidak boleh kosong'); return ubahV(a => { a.objek.splice(pilihan, 1); a.objek.forEach(z => { if (z.dipegang && slug(z.dipegang) === x.siapa) delete z.dipegang; }); pilihan = 0; }); }
    const kal = d.buat ?? d.tukar ?? d.dengar ?? d.rekam ?? d.unggah; if (kal !== undefined) { const q = RA() && RA().dialog[kal]; if (!q || H.tolak.length) return kabar('Perbaiki dulu yang ditandai merah.'); if (d.tukar) { if (membuat) return kabar('Tunggu sampai suaranya selesai dibuat'); await tukarKlip(kunciKlip(q.ucap, q.suara)); return mainKlip(klipJadi(q).x); } if (d.dengar) return mainKlip(klipJadi(q).x); if (d.rekam) return dialogRekam(q); if (d.buat) return mulaiSuara([q]); const f = await berkasTeks('audio/*'); if (!f) return; try { const x = await bacaSuara(await f.arrayBuffer()); if (x.length > 48000 * 60) return kabar('Berkasnya lebih dari 1 menit'); await taruhKlip(kunciKlip(q.ucap, q.suara), A.ratakan(x), 'sendiri'); setelahSuara(); } catch (x) { kabar('Berkas suara tidak bisa dibaca. Pakai MP3, WAV, atau M4A.'); } return; }
    if ('salinJson' in d) { await navigator.clipboard.writeText($('#f-json').value); return kabar('JSON disalin'); } if ('muatJson' in d) { const f = await berkasTeks('.json,application/json,.txt'); if (f) $('#f-json').value = await f.text(); return; }
    if ('terapkan' in d) { const s = bacaCerita($('#f-json').value)[0], h = P.periksa(s, KATALOG, { suara: SUARA }); if (h.status === 'ditolak') { $('#p-json').innerHTML = pesan(h.tolak, 'tolak'); return kabar('Belum diterapkan. Lihat yang ditandai merah.'); } pasangCerita(JSON.parse(s.replace(/^\uFEFF/, ''))); }
  });

  // ---------- Ketikan ----------
  let tundaHitung = 0;
  function isiP(x, lepas) {
    const p = x.dataset.p; if (!lepas) catatKetikan(); else catat(); const o3 = /^adegan\.\d+\.objek\.(\d+)\./.exec(p); if (o3) pastikanObjek(+o3[1]); const [o, k] = jalurP(p), v = x.type === 'checkbox' ? x.checked : 'angka' in x.dataset ? (x.value === '' ? '' : +x.value) : x.value; if (p === 'unggahan.tagar') o[k] = BANTU.tagar(v); else if (v === '' && !/\.(ucap|teks)$/.test(p)) delete o[k]; else o[k] = v;
    if (/\.objek\.\d+\.sudut$/.test(p)) { const id = RA() && RA().objek[pilihan].objek; if (o.emosi && !emosiUntuk(id, v).includes(o.emosi) && v !== 'belakang') delete o.emosi; } if (/\.dialog\.\d+\.siapa$/.test(p)) { delete o.sudut; delete o.di_luar_layar; delete o.dari; } simpan();
  }
  document.addEventListener('input', e => {
    const x = e.target, d = x.dataset; if (x.id === 'nama' && ini) { ini.nama = x.value || 'Tanpa nama'; if (ini.jenis === 'video') J().judul = ini.nama; return simpan(); } if (d.sampul) { ini.sampul = { ...ini.sampul, [d.sampul]: x.value }; simpan(); clearTimeout(tundaHitung); tundaHitung = setTimeout(lukisSampul, 250); return; } if (x.id === 'cari-bahan') { cariBahan = x.value; return saringBahan(); } if (x.id === 'cari') return $$('.karya').forEach(k => (k.hidden = !k.dataset.nama.includes(x.value.toLowerCase())));
    if (layar === 'video' && d.p && x.tagName !== 'SELECT' && x.type !== 'checkbox') { hentikan(); isiP(x); clearTimeout(tundaHitung); tundaHitung = setTimeout(() => { if (layar === 'video') hitung(); }, x.type === 'range' ? 30 : 350); }
  });
  document.addEventListener('change', e => {
    const x = e.target; if (x.id === 'f-status') { saringStatus = x.value; return gambarDaftar(); } if (x.id === 'f-urut') { urutan = x.value; return gambarDaftar(); } if (x.dataset.cl && layar === 'gambar' && ini.jenis === 'closing') return ubahClosing(x.dataset.cl, x.type === 'checkbox' ? x.checked : x.dataset.cl === 'durasi' ? +x.value : x.value); if (layar !== 'video') return; if (x.id === 'zona') { zona = x.value; try { localStorage.setItem('dk_studio_zona', zona); } catch (z) { /* mode privat */ } return lukisZona(); } if (x.dataset.suara) return ubahV(() => { const k = Object.keys(J().pemeran).find(z => slug(z) === x.dataset.suara) || x.dataset.suara, p = J().pemeran[k] = J().pemeran[k] || {}, q = kalimat().find(z => z.q.siapa === x.dataset.suara).q; const siap = GAYA_SUARA[x.value]; if (siap) p.suara = { nama: siap[1], gaya: siap[2], laju: siap[3] }; else { if (gayaPakai(p.suara)) p.suara = {}; else if (!p.suara) p.suara = { laju: q.suara.laju }; p.suara.nama = x.value; } });
    if (x.dataset.p && (x.tagName === 'SELECT' || x.type === 'checkbox')) { hentikan(); isiP(x, true); hitung(); panelVideo(); } else if (x.dataset.p && /\.dialog\.|\.judul$/.test(x.dataset.p)) { clearTimeout(tundaHitung); hitung(); const f = e.relatedTarget; setTimeout(() => { const k = document.activeElement; if (layar === 'video' && !(k && k.matches('#sifat input, #sifat textarea, #sifat select')) && !f) panelVideo(); }, 150); }
  });
  document.addEventListener('submit', async e => { if (e.target.id !== 'fkunci') return; e.preventDefault(); const p = $('#k-pesan'); p.textContent = ''; if (await aturKunci({ cara: 'tambah', nama: $('#k-nama').value, kunci: $('#k-isi').value.trim() }, e.target.querySelector('button'))) { $('#k-nama').value = ''; $('#k-isi').value = ''; gambarKunci(); kabar('Kunci dicek dan disimpan'); } });
  document.addEventListener('keydown', e => { if (!['gambar', 'video'].includes(layar) || $('#kotak').open || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey) { if (k === 'z' && !e.shiftKey) { e.preventDefault(); mundur(lalu, nanti); } else if (k === 'y' || k === 'z') { e.preventDefault(); mundur(nanti, lalu); } else if (k === 'b' && layar === 'video') { e.preventDefault(); GW.belah(); } } else if (layar === 'video' && R) { if (k === 'delete' || k === 'backspace') { e.preventDefault(); $('.g-alat [data-adegan=hapus]').click(); return; } if (k === 'b') return GW.belah(); if (k === ' ' && (e.target.tagName !== 'BUTTON' || e.target.classList.contains('klip'))) { e.preventDefault(); mainkan(); } else if (k === 'f') layarPenuh(); else if (/^arrow/.test(k) && !$('#g-bingkai').hidden && !H.tolak.length && !e.target.closest('#trek, .g-kendali, [role=separator]')) { e.preventDefault(); geserPanah((k === 'arrowright') - (k === 'arrowleft'), (k === 'arrowdown') - (k === 'arrowup'), e.shiftKey); } else if (k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); loncat(jam + (k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 1 / 30 : .5)); } } });
  const layarPenuh = () => (document.fullscreenElement ? document.exitFullscreen() : $('#pv').requestFullscreen()).catch(() => kabar('Layar penuh tidak didukung browser ini'));
  document.addEventListener('fullscreenchange', () => { if (layar === 'video') setTimeout(ukurVideo, 60); });

  // ---------- Geser dengan tetikus ----------
  const geserTerus = (e, gerak, usai) => { const lepas = () => { removeEventListener('pointermove', gerak); removeEventListener('pointerup', lepas); removeEventListener('pointercancel', lepas); usai(); }; addEventListener('pointermove', gerak); addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas); };
  /** Memindahkan objek ke-k di adegan ini dan langsung menggambarnya. Belum disimpan. */
  const letakkan = (k, x, y) => { const o = AD().objek[k], z = RA().objek[k]; z.x = o.x = +Math.max(-.2, Math.min(1.2, x)).toFixed(3); z.y = o.y = +Math.max(-.2, Math.min(1.3, y)).toFixed(3); susunWaktu(); lukisVideo(); };
  /** Benda yang digeser sendiri tidak lagi menempel di tangan. Tempat dan urutannya di gambar tidak berubah. */
  function lepasPegang(k) {
    const s = RA(), o = AD().objek[k], z = s.objek[k], p = z.dipegang; if (!p) return; lukisVideo(); const t = PERENDER.titik(s.id + '/' + z.siapa); // digambar dulu: cuplikan garis waktu memakai catatan letak yang sama
    z.lapis = o.lapis = PERENDER.lapis(s, z); o.hadap = z.hadap; if (t) { z.x = o.x = +t[0].toFixed(3); z.y = o.y = +t[1].toFixed(3); } delete o.dipegang; delete z.dipegang; kabar(`${namaPemeran(z.siapa)} dilepas dari tangan ${namaPemeran(p)}`);
  }
  let tundaPanah = 0;
  /** Tombol panah menggeser yang sedang dipilih. Shift: lima kali lebih jauh. */
  function geserPanah(dx, dy, jauh) {
    hentikan(); catatKetikan(); pastikanObjek(pilihan); const lepas = !!RA().objek[pilihan].dipegang; lepasPegang(pilihan); const z = RA().objek[pilihan], n = jauh ? 27 : 5.4; letakkan(pilihan, z.x + dx * n / 1080, z.y + dy * n / 1920); simpan(); if (lepas) panelVideo(); clearTimeout(tundaPanah); tundaPanah = setTimeout(() => { if (layar === 'video') hitung(); }, 400);
  }
  document.addEventListener('pointerdown', e => {
    if (e.target.id === 'vid' && R && jam >= akhirAdegan()) { hentikan(); return kabar('Ini closing. Desainnya diubah di menu Closing.'); }
    if (e.target.id === 'vid' && R && !H.tolak.length) {
      hentikan(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); const c = e.target.getBoundingClientRect(), px = (e.clientX - c.left) / c.width, py = (e.clientY - c.top) / c.height, i = adeganDi(jam); if (i !== ke) keAdegan(i, false); const semua = RA().objek, dulu = pilihan; lukisVideo(); let kena = GW.diTitik(px * 1080, py * 1920);
      if (kena < 0) { const calon = semua.map((x, k) => ({ x, k, jauh: Math.hypot((px - x.x) * 1.1, (py + PERENDER.NAIK / 1920 - (x.y - .13 * x.ukuran)) * 1.2) })).filter(z => !z.x.dipegang).sort((a, b) => a.jauh - b.jauh)[0]; if (!calon || calon.jauh > .32) return; kena = calon.k; }
      // Benda di tangan baru bisa digeser setelah dipilih; kalau belum, yang bergeser tokohnya. Kliknya tetap memilih bendanya.
      e.preventDefault(); const sebelum = foto(), pegang = semua[kena].dipegang, bawa = pegang && !(kena === dulu && tabSifat === 'tokoh') ? semua.findIndex(z => z.siapa === pegang) : kena; let geser = false, ax, ay; pilihan = kena;
      return geserTerus(e, v => { const dx = (v.clientX - e.clientX) / c.width, dy = (v.clientY - e.clientY) / c.height; if (!geser && Math.hypot(dx, dy) < .008) return; if (!geser) { geser = true; pilihan = bawa; tabSifat = 'tokoh'; pastikanObjek(bawa); lalu.push(sebelum); nanti = []; lepasPegang(bawa); ax = RA().objek[bawa].x; ay = RA().objek[bawa].y; } letakkan(bawa, ax + dx, ay + dy); }, () => { tabSifat = 'tokoh'; if (geser) { simpan(); hitung(); tombolUrung(); } panelVideo(); });
    }
    GW.tekan(e);
  });
  let bawa = null; document.addEventListener('dragstart', e => { const k = e.target.closest && e.target.closest('.baris, #jalur-adegan .klip'); bawa = k ? { adegan: k.classList.contains('klip'), i: +(k.dataset.k ?? k.dataset.klip) } : null; });
  const tujuan = e => bawa && e.target.closest(bawa.adegan ? '#jalur-adegan .klip' : '.baris'); document.addEventListener('dragover', e => { const k = tujuan(e); if (k) { e.preventDefault(); $$('.tuju').forEach(x => x.classList.remove('tuju')); k.classList.add('tuju'); } });
  document.addEventListener('drop', async e => { const k = tujuan(e); if (!k) return; e.preventDefault(); const { adegan, i } = bawa; bawa = null; $$('.tuju').forEach(x => x.classList.remove('tuju')); if (adegan) { const j = +k.dataset.klip; if (j === i) return; ubahV(() => { const q = J().adegan, [z] = q.splice(i, 1); q.splice(j, 0, z); ke = j; }, false); return keAdegan(j); } if (i !== +k.dataset.k) { await aturKunci({ cara: 'pindah', i, akhir: kunci[i].akhir, ke: +k.dataset.k }); gambarKunci(); } });
  addEventListener('resize', () => { if (layar === 'gambar') editor.ukur(); if (layar === 'video') { aturLebar(); GW.aturTinggi(); lintasan(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && jalan) hentikan(); });

  // ---------- Mulai ----------
  const layarMasuk = p => { $('#layar').innerHTML = `<div class="masuk"><img src="ikon/logo.svg" alt=""><h1>Buat konten</h1><p class="muted">Masuk dengan akun admin yang sama seperti di halaman admin.</p>${p ? `<p class="galat">${aman(p)}</p>` : ''}<button class="btn utama" data-masuk>Masuk dengan Google</button><a href="admin.html" class="muted">Kembali ke admin</a></div>`; };
  async function mulai() {
    if (!GOOGLE.token()) return layarMasuk(''); if (!ini) pindah(HALAMAN.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'daftar'); /* konten bisa sudah dibuka sebelum semua huruf termuat */ if (layar !== 'kunci') await muatKunci(); if (/bukan admin/i.test(galatKunci)) return layarMasuk(galatKunci); awan.sinkron();
  }
  await Promise.race([Promise.all([...HALUS.FONT, '800 40px "Baloo 2"', '600 40px "Baloo 2"', '40px "Patrick Hand"', ...['400', '700', 'italic 400'].map(x => `${x} 40px "Newsreader"`), ...[400, 700].map(x => `${x} 40px "Courier Prime"`), ...[500, 600, 700, 800].map(x => `${x} 40px "Plus Jakarta Sans"`)].map(f => document.fonts.load(f, 'Aa'))).catch(() => {}), new Promise(o => setTimeout(o, 4000))]);
  await Promise.all([aset.muat(), TANGKAPAN.muat(KATALOG), CLOSING.muat()]); mulai();
})();
