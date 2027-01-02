/**
 * Buat banyak (studio.html#banyak): satu topik → banyak ide → JSON tiap ide → masuk ke Buat konten.
 * Kumpulan ide tersimpan di spreadsheet admin, tab "Ide Konten" (bot: ideDaftar/ideAmbil/ideSimpan). Browser menyimpan salinannya (IndexedDB 'dk_studio_banyak') supaya menyunting tidak menunggu internet.
 * diubah !== awan berarti ada perubahan yang belum terkirim ke spreadsheet. hapus: dihapus di studio, menunggu ditandai di spreadsheet.
 * Sekali Buat ide = satu kumpulan bernama topiknya, berisi seluruh isi halaman. Membukanya lagi mengembalikan semuanya: isian, pengaturan, ide, JSON, centang, dan saringan.
 * Satu kumpulan: { id, topik, bentuk, jumlah, detik, n, resep, saring, pilih, promosi, dibuat, dibuka, diubah, awan, hapus, ide: [{ id, judul, isi, json, galat, karya }] }. JSON-nya sama dengan yang diterima "Konten baru → Dari JSON".
 * s: sambungan dari studio.js (lihat BORONGAN({...}) di sana).
 */
const BORONGAN = s => {
  const { $, $$, aman, I, opsi, kabar, dialog, yakin, unduh, slug, kapan } = s, BENTUK = { video: 'Video', gambar: 'Gambar' }, JUMLAH = [5, 10, 15, 20, 30], idBaru = () => crypto.randomUUID();
  let db = null, semua = null, kini = '', bentuk = 'video', topik = '', jumlah = 10, saring = '', mencari = false, pilih = new Set(), antre = [], tulis = null, total = 0, berhenti = null, stop = false; const promosi = s.promosi.baru();

  // ---------- Saran topik ----------
  const SARAN = `Pertengkaran kecil soal uang di rumah tangga muda
Gaji pertama dan godaan yang datang bersamanya
Belanja bulanan yang selalu lebih mahal dari rencana
Keranjang belanja online yang menunggu tengah malam
Anak kos bertahan sampai akhir bulan
Paylater dan cicilan kecil yang diam-diam menumpuk
Uang jajan anak dan pelajaran pertama soal uang
Kondangan beruntun di bulan yang sama
THR yang habis sebelum Lebaran selesai
Teman yang pinjam uang lalu pura-pura lupa
Pasangan yang baru mulai terbuka soal gaji
Dana darurat yang akhirnya benar-benar terpakai
Usaha kecil yang uangnya tercampur uang rumah
Langganan digital yang lupa dihentikan
Kopi, jajan, dan ongkir yang tidak pernah dihitung
Emak dan ilmu hematnya yang ternyata masuk akal
Menabung untuk nikah tanpa bikin stres
Patungan nongkrong yang selalu berantakan
Generasi sandwich: menanggung orang tua dan anak
Tanggal tua dari sudut pandang isi dompet
Biaya masuk sekolah yang datang tiap tahun
Diskon yang bikin belanja lebih banyak
Freelancer dengan penghasilan tidak tetap
Kebiasaan mencatat uang yang gagal di hari ketiga
Mudik dan pengeluaran yang tidak masuk rencana
Pedagang kaki lima menghitung untung yang sebenarnya
Barang di rumah yang protes karena jarang dipakai
Pasangan hemat menikah dengan pasangan royal
Kebutuhan bayi pertama yang bikin kaget
Arisan keluarga dan drama di baliknya
Renovasi rumah yang biayanya membengkak
Utang keluarga yang sulit dibicarakan
Tukang ojek online mengatur uang harian
Liburan keluarga dengan uang pas-pasan
Beli motor: tunai atau cicil
Mitos soal uang yang masih dipercaya
Bagi tugas mengurus uang antara suami dan istri
Belanja ke pasar dengan uang seratus ribu
Resolusi keuangan awal tahun yang realistis
Kiriman uang untuk orang tua di kampung
Kaget lihat mutasi rekening akhir bulan
Titip jual, reseller, dan untung yang tipis`.split('\n'), PER = 3;
  const SIMPAN_SARAN = 'dk_studio_saran', saranAI = { video: [], gambar: [] }; try { const x = JSON.parse(localStorage.getItem(SIMPAN_SARAN)) || {}; Object.keys(saranAI).forEach(b => { if (Array.isArray(x[b])) saranAI[b] = x[b].filter(z => typeof z === 'string'); }); } catch (e) { /* mode privat atau rusak */ }
  let halSaran = 0, mencariSaran = false;
  /** Saran dari AI lebih dulu; topik yang sudah pernah dibuat tidak disarankan lagi. */
  const daftarSaran = () => { const ada = new Set(hidup().map(k => k.topik.toLowerCase())); return [...new Set([...saranAI[bentuk], ...SARAN])].filter(x => !ada.has(x.toLowerCase())); };
  function isiSaran() {
    const q = daftarSaran(), n = Math.max(1, Math.ceil(q.length / PER)); halSaran = (halSaran + n) % n;
    return `<div class="bo-saran-atas"><b>Saran topik</b><button type="button" class="ikon" data-bo="saranLalu" title="Saran sebelumnya" aria-label="Saran sebelumnya" ${n < 2 ? 'disabled' : ''}>${I.kiri}</button><small class="muted" role="status">${halSaran + 1} dari ${n}</small><button type="button" class="ikon" data-bo="saranLanjut" title="Saran berikutnya" aria-label="Saran berikutnya" ${n < 2 ? 'disabled' : ''}>${I.kanan}</button><button type="button" class="btn kecil-btn" data-bo="saranAI" ${mencariSaran ? 'disabled' : ''}>${mencariSaran ? '<i class="pusar"></i>Mencari…' : I.bintang + 'Minta saran AI'}</button></div>
      <div class="bo-saran-isi">${q.slice(halSaran * PER, halSaran * PER + PER).map(x => `<button type="button" data-bo="pakaiSaran" data-k="${aman(x)}" aria-pressed="${x === topik.trim()}">${aman(x)}</button>`).join('')}</div>`;
  }
  /** aksi: tombol yang baru ditekan, supaya fokus papan ketik tidak hilang saat digambar ulang. */
  const segarSaran = aksi => { const a = $('#bo-saran'); if (!a) return; a.innerHTML = isiSaran(); const b = aksi && a.querySelector(`[data-bo=${aksi}]`); if (b) b.focus(); }, geserSaran = (n, aksi) => { halSaran += n; segarSaran(aksi); };
  async function mintaSaran() {
    if (mencariSaran) return; const b = bentuk; mencariSaran = true; segarSaran(); try { const lama = daftarSaran().concat(semua.map(k => k.topik)), kenal = new Set(lama.map(x => x.toLowerCase())), baru = (await s.cariTema(b, lama)).filter(x => !kenal.has(x.toLowerCase())); if (!baru.length) throw Error('AI belum punya saran baru. Coba lagi.'); saranAI[b] = [...baru, ...saranAI[b]].slice(0, 80); try { localStorage.setItem(SIMPAN_SARAN, JSON.stringify(saranAI)); } catch (e) { /* mode privat */ } halSaran = 0; } catch (e) { kabar(e.message); }
    mencariSaran = false; segarSaran();
  }

  // ---------- Simpanan ----------
  const toko = (cara, isi) => new Promise((ok, gagal) => { if (!db) return ok(cara === 'getAll' ? [] : undefined); const t = db.transaction('kumpulan', cara === 'getAll' ? 'readonly' : 'readwrite').objectStore('kumpulan'), r = isi === undefined ? t[cara]() : t[cara](isi); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
  async function muat() {
    if (semua) return; db = await new Promise(ok => { const r = indexedDB.open('dk_studio_banyak', 1); r.onupgradeneeded = () => r.result.createObjectStore('kumpulan', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
    semua = await toko('getAll'); semua.forEach(k => { k.diubah = k.diubah || k.dibuat; }); urutkan(); const k = hidup().sort((a, b) => (b.dibuka || b.dibuat) - (a.dibuka || a.dibuat))[0]; if (k) pulihkan(k);
  }
  const hidup = () => semua.filter(k => !k.hapus), urutkan = () => semua.sort((a, b) => b.dibuat - a.dibuat);
  const catat = k => { if (k.id === kini) { k.pilih = [...pilih]; k.saring = saring; } };
  /** Seluruh isi halaman kembali seperti saat kumpulan ini terakhir dibuka; tanpa k: halaman kosong untuk topik baru. */
  function pulihkan(k) { kini = k ? k.id : ''; topik = k ? k.topik : ''; if (k) { bentuk = k.bentuk; jumlah = k.jumlah || jumlah; } saring = (k && k.saring) || ''; pilih = new Set((k && k.pilih) || []); halSaran = 0; }
  const bukaKumpulan = async k => { pulihkan(k); if (k) { k.dibuka = Date.now(); await taruh(k); } await gambar(); };
  const taruh = k => toko('put', JSON.parse(JSON.stringify(k))).catch(() => kabar('Ide gagal disimpan di browser ini')), simpan = k => { catat(k); k.diubah = Math.max(Date.now(), (k.diubah || 0) + 1); samakanNanti(); return taruh(k); }, aktif = () => semua.find(k => k.id === kini), cari = id => { const k = aktif(); return k && k.ide.find(x => x.id === id); };

  // ---------- Spreadsheet ----------
  let keadaanSheet = ['', ''], sheet = '', terakhir = 0, antreSheet = Promise.resolve(), tundaSheet = 0;
  const isiSheet = () => `<button type="button" class="btn kecil-btn awan ${keadaanSheet[0]}" data-bo="samakan" title="${aman(keadaanSheet[1])}">${aman(keadaanSheet[1])}</button>${sheet ? `<a class="btn kecil-btn" href="${aman(sheet)}" target="_blank" rel="noopener">Buka spreadsheet</a>` : ''}`;
  const lapor = (jenis, pesan) => { keadaanSheet = [jenis, pesan]; if ($('#bo-sheet')) $('#bo-sheet').innerHTML = isiSheet(); };
  const buangLokal = async k => { semua = semua.filter(z => z !== k); await toko('delete', k.id); if (kini === k.id) pulihkan(); };
  /** Diubah juga di komputer lain: idenya digabung, tidak ada yang dibuang. */
  function gabung(k, j) { for (const x of j.ide) { const y = k.ide.find(z => z.id === x.id); if (!y) k.ide.push(x); else { if (!y.json && x.json) { y.json = x.json; y.galat = ''; } y.karya = y.karya || x.karya; } } }
  async function kirimIde(k, ulang) {
    const w = k.diubah, h = await s.api({ aksi: 'ideSimpan', kumpulan: JSON.parse(JSON.stringify(k)), diubah: w, dasar: k.awan || 0 });
    if (h.bentrok) { if (ulang) throw Error('Topik ini sedang diubah di komputer lain. Coba lagi sebentar.'); const [j] = (await s.api({ aksi: 'ideAmbil', ids: [k.id] })).kumpulan; if (j) gabung(k, j); k.awan = h.diubah; k.diubah = Math.max(Date.now(), h.diubah + 1); await taruh(k); return kirimIde(k, true); }
    k.awan = w; if (k.hapus && k.diubah === w) return buangLokal(k); await taruh(k); if (k.diubah !== w) samakanNanti();
  }
  async function samakan() {
    if (!s.token()) return lapor('putus', 'Belum tersimpan ke spreadsheet. Masuk lagi untuk melanjutkan.'); lapor('jalan', 'Menyimpan ke spreadsheet…'); await muat(); let berubah = false;
    const h = await s.api({ aksi: 'ideDaftar' }), jauh = new Map(h.ide.map(x => [x.id, x])), minta = [], bersih = k => k.diubah === k.awan && !k.ide.some(sibuk); sheet = h.sheet;
    for (const x of jauh.values()) { const k = semua.find(z => z.id === x.id); if (!k) { if (!x.hapus) minta.push(x.id); } else if (x.diubah !== k.awan && bersih(k)) { if (x.hapus) { await buangLokal(k); berubah = true; } else minta.push(x.id); } }
    while (minta.length) for (const j of (await s.api({ aksi: 'ideAmbil', ids: minta.splice(0, 5) })).kumpulan) { const k = semua.find(z => z.id === j.id); if (k && !bersih(k)) continue; j.awan = j.diubah; if (k) j.dibuka = k.dibuka; semua = semua.filter(z => z !== k).concat(j); urutkan(); await taruh(j); if (kini === j.id) pulihkan(j); berubah = true; }
    let galat; for (const k of [...semua]) if (!jauh.has(k.id) || k.diubah !== k.awan) try { const n = k.ide.length; await kirimIde(k); if (k.ide.length !== n) berubah = true; } catch (e) { galat = galat || e; }
    if (berubah) { const f = document.activeElement; if (s.layar() === 'banyak' && !$('#kotak').open && !(f && f.matches('#bo textarea, #bo input:not([type=checkbox])'))) await gambar(); } if (galat) throw galat;
    terakhir = Date.now(); lapor('oke', 'Tersimpan di spreadsheet');
  }
  /** Berurutan, satu per satu. Yang gagal tetap tersimpan di browser dan dicoba lagi berikutnya. */
  const mulaiSamakan = () => { clearTimeout(tundaSheet); return (antreSheet = antreSheet.then(samakan).catch(e => lapor('putus', 'Belum tersimpan ke spreadsheet. ' + e.message))); }, samakanNanti = () => { clearTimeout(tundaSheet); tundaSheet = setTimeout(mulaiSamakan, 3000); };
  addEventListener('online', () => { if (semua) mulaiSamakan(); });

  // ---------- Keadaan satu ide ----------
  const keadaan = x => (tulis === x.id ? 'tulis' : antre.some(z => z.x.id === x.id) ? 'antre' : x.galat ? 'gagal' : x.json ? (x.karya && s.ada(x.karya) ? 'masuk' : 'siap') : 'belum');
  const NAMA = { belum: 'Belum dibuat', antre: 'Menunggu', tulis: 'Sedang ditulis', gagal: 'Gagal', siap: 'JSON siap', masuk: 'Sudah di Buat konten' }, SARING = [['', 'Semua'], ['belum', 'Belum dibuat'], ['siap', 'JSON siap'], ['masuk', 'Sudah masuk']];
  const cocok = x => { const k = keadaan(x); return !saring || k === saring || (saring === 'belum' && ['gagal', 'antre', 'tulis'].includes(k)); }, sibuk = x => ['antre', 'tulis'].includes(keadaan(x)), dipilih = () => { const k = aktif(); return k ? k.ide.filter(x => pilih.has(x.id)) : []; };
  const adaPekerjaan = () => !!tulis || antre.length > 0, maju = () => `${Math.min(total, total - antre.length)} dari ${total}`;

  // ---------- Tampilan ----------
  const lamaJson = x => { const k = aktif(), d = k && k.bentuk === 'video' && x.json && ['siap', 'masuk'].includes(keadaan(x)) ? s.lama(x.json) : 0; return d ? `<small class="muted">sekitar ${Math.round(d)} detik</small>` : ''; };
  function isiBaris(x, no) {
    const k = keadaan(x), kunci = sibuk(x) ? 'disabled' : '';
    return `<td><input type="checkbox" data-bo-pilih="${x.id}" aria-label="Pilih ${aman(x.judul)}" ${pilih.has(x.id) ? 'checked' : ''}></td><td class="muted">${no}</td>
      <td class="bo-ide"><input class="isian" data-bo-ubah="judul" value="${aman(x.judul)}" aria-label="Judul ide ${no}" maxlength="160" ${kunci}><textarea class="isian" data-bo-ubah="isi" rows="1" aria-label="Isi ide ${no}" ${kunci}>${aman(x.isi)}</textarea></td>
      <td><span class="bo-status ${k}">${k === 'tulis' ? '<i class="pusar"></i>' : ''}${NAMA[k]}</span>${lamaJson(x)}${k === 'gagal' ? `<small class="galat">${aman(x.galat)}</small>` : ''}</td>
      <td><div class="bo-aksi">${k === 'belum' || k === 'gagal' ? `<button class="btn kecil-btn" data-bo="tulis">${I.bintang}${k === 'gagal' ? 'Coba lagi' : 'Buat JSON'}</button>` : k === 'siap' ? `<button class="btn kecil-btn utama" data-bo="masuk">Masukkan</button>` : k === 'masuk' ? `<button class="btn kecil-btn" data-bo="buka">Buka</button>` : ''}${x.json && !sibuk(x) ? '<button class="btn kecil-btn" data-bo="json">Lihat JSON</button>' : ''}${sibuk(x) ? '' : `<button class="btn kecil-btn" data-bo="prompt" title="Lihat dan ubah prompt, atau pakai AI lain">Prompt</button><button class="ikon" data-bo="buang" title="Hapus ide" aria-label="Hapus ide ${no}">${I.hapus}</button>`}</div></td>`;
  }
  function isiAlat() {
    const q = dipilih(), belum = q.filter(x => !x.json && !sibuk(x)).length, siap = q.filter(x => keadaan(x) === 'siap').length, json = q.filter(x => x.json).length;
    return adaPekerjaan() ? `<b role="status"><i class="pusar"></i>Menulis JSON ${maju()}</b><button class="btn kecil-btn" data-bo="berhenti">Berhenti</button>`
      : `<b>${q.length ? `${q.length} ide dipilih` : 'Pilih ide dulu'}</b><button class="btn kecil-btn ${belum ? 'utama' : ''}" data-bo="tulisBanyak" ${belum ? '' : 'disabled'}>${I.bintang}Buat JSON${belum ? ` (${belum})` : ''}</button><button class="btn kecil-btn ${!belum && siap ? 'utama' : ''}" data-bo="masukBanyak" ${siap ? '' : 'disabled'}>${I.tambah}Masukkan ke Buat konten${siap ? ` (${siap})` : ''}</button><button class="btn kecil-btn" data-bo="salin" ${json ? '' : 'disabled'}>${I.salin}Salin JSON</button><button class="btn kecil-btn" data-bo="unduh" ${json ? '' : 'disabled'}>${I.unduh}Unduh JSON</button><button class="ikon" data-bo="buangBanyak" title="Hapus ide yang dipilih" aria-label="Hapus yang dipilih" ${q.length ? '' : 'disabled'}>${I.hapus}</button>`;
  }
  const hitungSaring = () => SARING.map(([k, n]) => { const lama = saring; saring = k; const m = aktif().ide.filter(cocok).length; saring = lama; return `<button data-bo="saring" data-k="${k}" aria-pressed="${k === saring}">${n} ${m}</button>`; }).join('');
  function hasil() {
    const k = aktif(); if (!k && hidup().length) return `<h2 class="bo-sub">Topik tersimpan</h2><div class="bo-topik">${hidup().map(z => { const n = z.ide.filter(x => x.json).length; return `<div><button type="button" data-bo="bukaTopik" data-k="${z.id}"><b>${aman(z.topik)}</b><small>${BENTUK[z.bentuk]}, ${z.ide.length} ide, ${n ? n + ' sudah jadi JSON' : 'belum ada JSON'}</small><small>${kapan(z.dibuat)}</small></button><button type="button" class="ikon" data-bo="buangTopik" data-k="${z.id}" title="Hapus" aria-label="Hapus topik ${aman(z.topik)}">${I.hapus}</button></div>`; }).join('')}</div>`;
    if (!k) return `<div class="hampa"><h2>Belum ada ide</h2><p class="muted">Tulis topiknya di atas, lalu tekan Buat ide. Sudah punya daftar ide sendiri? Tekan Masukkan ide sendiri.</p></div>`;
    const video = k.bentuk === 'video', q = k.ide.map((x, i) => [x, i + 1]).filter(([x]) => cocok(x));
    return `<div class="bo-judul"><div><h2>${aman(k.topik)}</h2><p class="bo-info"><span class="bo-untuk">Prompt untuk ${BENTUK[k.bentuk].toLowerCase()}</span><small class="muted">${k.ide.length} ide, ${kapan(k.dibuat)}</small></p></div>
        ${video ? `<label>Panjang<select class="isian kecil-isi" data-bo-atur="detik">${opsi([['20', '20 detik'], ['30', '30 detik'], ['45', '45 detik']], String(k.detik))}</select></label>` : `<label>Jumlah slide<select class="isian kecil-isi" data-bo-atur="n">${opsi(s.JUMLAH_SLIDE, String(k.n))}</select></label>`}
        <label>Alur<select class="isian kecil-isi" data-bo-atur="resep">${opsi([['', 'Dipilih AI'], ...s.resep()], k.resep)}</select></label><button class="btn kecil-btn" data-bo="buangTopik">${I.hapus}Hapus topik</button></div>
      <div id="bo-promo"></div>
      <div class="bo-alat" id="bo-alat">${isiAlat()}</div><div data-proses="banyak"></div>${mencari ? '<div data-proses="ide"></div>' : ''}
      <div class="bo-saring"><div class="pilih" id="bo-saring">${hitungSaring()}</div><button class="btn kecil-btn" data-bo="tambah" ${mencari ? 'disabled' : ''}>${mencari ? '<i class="pusar"></i>Mencari ide…' : I.tambah + `Tambah ${jumlah} ide`}</button></div>
      ${q.length ? `<table class="bo-tabel"><thead><tr><th><input type="checkbox" id="bo-semua" aria-label="Pilih semua" ${q.every(([x]) => pilih.has(x.id)) ? 'checked' : ''}></th><th>No</th><th>Ide</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${q.map(([x, no]) => `<tr data-ide="${x.id}">${isiBaris(x, no)}</tr>`).join('')}</tbody></table>` : '<p class="muted">Tidak ada ide di sini.</p>'}`;
  }
  /** Isian topik hanya tampil saat memulai topik baru; topik tersimpan langsung menampilkan idenya. */
  const isiForm = () => `<form class="bo-form" id="bo-form"><div class="barisan"><div class="pilih">${Object.entries(BENTUK).map(([k, n]) => `<button type="button" data-bo="bentuk" data-k="${k}" aria-pressed="${k === bentuk}">${n}</button>`).join('')}</div></div>
        <label class="kolom">Topik<textarea class="isian" id="bo-topik" rows="2" maxlength="500" placeholder="Misalnya: pertengkaran kecil soal uang di rumah tangga muda">${aman(topik)}</textarea></label>
        <div class="bo-saran" id="bo-saran">${isiSaran()}</div>
        <div id="bo-promo"></div>
        <div class="barisan"><label class="bo-jumlah">Jumlah ide<select class="isian kecil-isi" id="bo-jumlah">${opsi(JUMLAH.map(n => [String(n), String(n)]), String(jumlah))}</select></label><button class="btn utama" ${mencari ? 'disabled' : ''}>${mencari ? '<i class="pusar"></i>Mencari ide…' : I.bintang + 'Buat ide'}</button><button type="button" class="btn" data-bo="sendiri">Masukkan ide sendiri</button></div>${mencari ? '<div data-proses="ide"></div>' : ''}<p class="galat" id="bo-pesan" role="alert"></p></form>`;
  async function gambar() {
    await muat(); if (s.layar() !== 'banyak') return; const y = $('#bo') ? $('.isi').scrollTop : 0;
    $('#layar').innerHTML = s.kerangka('daftar', `<div id="bo"><div class="kepala"><div class="bo-kepala"><button class="ikon" ${aktif() ? 'data-bo="daftarTopik" title="Kembali ke daftar topik" aria-label="Kembali ke daftar topik"' : 'data-ke="daftar" title="Kembali ke daftar konten" aria-label="Kembali ke daftar konten"'}>${I.kembali}</button><div><small>Satu topik jadi banyak ide, lalu tiap ide jadi JSON siap pakai</small><h1>Buat banyak</h1></div></div><div class="kepala-kanan"><span id="bo-sheet">${isiSheet()}</span><button class="btn" data-bo="panduan">Panduan AI</button><button class="btn" data-bo="baru" ${mencari ? 'disabled' : ''}>${I.tambah}Topik baru</button></div></div>
      ${aktif() ? '' : isiForm()}
      <div id="bo-hasil">${hasil()}</div></div>`); PROSES.gambar(); $('.isi').scrollTop = y; pasang(); if (Date.now() - terakhir > 30000) { terakhir = Date.now(); mulaiSamakan(); }
  }
  /** Hanya bagian yang berubah yang digambar ulang, supaya ketikan di ide lain tidak terputus saat antrean berjalan. */
  function segar(...ids) {
    const t = $('#tombol-banyak'); if (t) t.lastChild.textContent = labelTombol(); if (s.layar() !== 'banyak' || !$('#bo')) return; const k = aktif(); if (!k || !$('#bo-alat')) return;
    ids.forEach(id => { const b = $(`tr[data-ide="${id}"]`), i = k.ide.findIndex(x => x.id === id); if (b && i >= 0) b.innerHTML = isiBaris(k.ide[i], i + 1); }); $('#bo-alat').innerHTML = isiAlat(); $('#bo-saring').innerHTML = hitungSaring();
    const c = $('#bo-semua'), q = $$('[data-bo-pilih]'); if (c) c.checked = q.length > 0 && q.every(z => z.checked);
  }
  const segarHasil = () => { if (s.layar() === 'banyak' && $('#bo-hasil')) { $('#bo-hasil').innerHTML = hasil(); PROSES.gambar(); pasangPromosi(); } }, labelTombol = () => (adaPekerjaan() ? `Menulis JSON ${maju()}` : 'Buat banyak');

  // ---------- Ide ----------
  const tambahIde = (k, q) => { const ada = new Set(k.ide.map(x => x.judul.toLowerCase().trim())), baru = q.map(x => ({ id: idBaru(), judul: String(x.judul || '').trim(), isi: String(x.isi || '').trim(), json: null, galat: '', karya: '' })).filter(x => x.judul && !ada.has(x.judul.toLowerCase()) && ada.add(x.judul.toLowerCase())); k.ide.push(...baru); baru.forEach(x => pilih.add(x.id)); return baru.length; };
  const kumpulanBaru = t => { const k = { id: idBaru(), topik: t, bentuk, jumlah, detik: 30, n: 5, resep: '', promosi: { ...promosi }, dibuat: Date.now(), dibuka: Date.now(), ide: [] }; pilih.clear(); saring = ''; return k; }, pakai = k => { semua.unshift(k); kini = k.id; };
  /** k: kumpulan yang ditambah; kosong berarti topik baru. */
  async function cariIde(k) {
    const t = k ? k.topik : topik.trim(); if (!t) { $('#bo-pesan').textContent = 'Tulis topiknya dulu.'; return $('#bo-topik').focus(); } if (mencari) return;
    mencari = true; const nIde = jumlah; let galat = ''; await gambar(); try { const b = k ? k.bentuk : bentuk, h = await s.cariIde(b, t, nIde, k ? k.ide.map(x => x.judul) : [], k ? { detik: k.detik, resep: k.resep, promosi: k.promosi } : { promosi }); if (!h.length) throw Error('AI tidak memberi ide. Ubah topiknya, lalu coba lagi.'); const z = k || { ...kumpulanBaru(t), bentuk: b, jumlah: nIde }; if (k) pilih.clear(); const n = tambahIde(z, h.slice(0, nIde)); if (!k) pakai(z); await simpan(z); kabar(n ? `${n} ide ditambahkan` : 'Ide yang didapat sudah ada semua. Coba lagi.'); } catch (e) { galat = e.message; }
    mencari = false; await gambar(); if (galat) { if ($('#bo-pesan')) $('#bo-pesan').textContent = galat; else kabar(galat); }
  }
  /** Satu ide per baris "judul | isi", atau JSON [{ judul, isi }] (deskripsi juga dikenali). */
  function baca(teks) {
    const t = teks.trim(); if (!t) throw Error('Tempel idenya dulu.'); if (!/^[[{`]/.test(t)) return t.split('\n').map(b => b.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, '').split('|')).map(([a, ...b]) => ({ judul: a, isi: b.join('|') })).filter(x => x.judul.trim());
    const j = JSONSLIDE.urai(t), q = Array.isArray(j) ? j : j.topik || j.ide || [j]; return (Array.isArray(q) ? q : []).filter(x => x && typeof x === 'object' && x.judul).map(x => ({ judul: x.judul, isi: x.isi || x.deskripsi || '' }));
  }
  const dialogSendiri = () => dialog(`<h1 id="jb">Masukkan ide sendiri</h1><p class="muted">Satu ide per baris. Beri tanda | kalau ada penjelasannya.</p><label class="kolom">Judul simpanan<input class="isian" id="bo-nama" maxlength="200" placeholder="Ide sendiri" value="${aman(aktif() && aktif().topik === topik.trim() ? '' : topik.trim())}"></label><label class="kolom">Daftar ide untuk ${BENTUK[bentuk].toLowerCase()}<textarea class="isian" id="bo-tempel" rows="10" placeholder="Gaji habis di tanggal 10 | Raka kaget lihat saldo, padahal cuma jajan kopi"></textarea></label>`, 'Masukkan', async () => {
    const q = baca($('#bo-tempel').value); if (!q.length) throw Error('Tidak ada ide yang terbaca.'); const t = $('#bo-nama').value.trim() || 'Ide sendiri', k = kumpulanBaru(t), n = tambahIde(k, q); pakai(k); topik = t; await simpan(k); await gambar(); kabar(`${n} ide dimasukkan`);
  });

  // ---------- JSON ----------
  /** Cerita yang sudah ditulis di kumpulan yang sama ikut disebut, supaya leluconnya tidak berulang. */
  const promptUntuk = (k, x) => s.perintah(k, `${x.judul}\n${x.isi}`.trim(), k.ide.filter(z => z !== x && z.json).map(z => `${z.json.judul || z.judul}${z.json.cerita ? ': ' + z.json.cerita : ''}`.slice(0, 120)));
  const terima = (k, x, j) => { x.json = j; x.galat = ''; x.karya = ''; return simpan(k); };
  /** Menunggu yang bisa dihentikan. */
  const tunggu = ms => new Promise(ok => { const t = setTimeout(ok, ms); berhenti = () => { clearTimeout(t); ok(); }; });
  async function kerjakan(q) {
    const jalan = adaPekerjaan(); if (!jalan) { total = 0; stop = false; } q = q.filter(z => !sibuk(z.x)); if (!q.length) return; antre.push(...q); total += q.length; q.forEach(z => { z.x.galat = ''; }); segar(...q.map(z => z.x.id)); if (jalan) return;
    let jadi = 0, gagal = 0, henti = ''; while (antre.length && !henti) {
      const z = antre.shift(), { k, x } = z; tulis = x.id; segar(x.id); const log = PROSES.mulai({ judul: x.judul, rinci: total > 1 ? `Ide ${maju()}` : '', kelompok: 'banyak', gemini: true, kunci: `${k.bentuk}-${k.bentuk === 'video' ? k.detik : k.n}-${k.promosi && k.promosi.pakai ? 'promosi' : 'biasa'}` });
      try { for (let coba = 0; ; coba++) try { if (k.bentuk !== 'video') log.langkah('Gemini sedang menulis isinya…'); const j = await s.tulis(k.bentuk, promptUntuk(k, x), log.langkah, k.promosi); if (k.ide.includes(x)) { await terima(k, x, j); jadi++; } log.selesai('JSON siap'); break; } catch (e) { if (coba > 1 || !/sedang sibuk/i.test(e.message) || stop) throw e; log.langkah('Menunggu 30 detik, lalu dicoba lagi', e.message); await tunggu(30000); if (stop) throw e; } }
      catch (e) { log.gagal(e.message); gagal++; x.galat = e.message; await simpan(k); if (/jatah gratis|kunci AI|sesi login|terhubung ke bot|bukan admin/i.test(e.message)) henti = e.message; } // kendala ini akan mengenai ide berikutnya juga
      berhenti = null; tulis = null; if (henti) antre = []; segar(x.id);
    } segar(); segarHasilKalauDiam(); kabar(henti ? `Berhenti: ${henti}` : `${jadi} JSON selesai ditulis${gagal ? `, ${gagal} gagal` : ''}`);
  }
  const segarHasilKalauDiam = () => { const f = document.activeElement; if (!(f && f.closest && f.closest('#bo-hasil') && /INPUT|TEXTAREA/.test(f.tagName) && f.type !== 'checkbox')) segarHasil(); };
  function hentikan() { stop = true; const q = antre.map(z => z.x.id); antre = []; total -= q.length; if (berhenti) berhenti(); segar(...q); kabar('Berhenti setelah yang sedang ditulis selesai'); }
  const teksJson = q => { const j = q.filter(x => x.json).map(x => x.json); return JSON.stringify(j.length === 1 ? j[0] : j, null, 2); };
  function lihatJson(k, x) {
    dialog(`<h1 id="jb">JSON ${aman(x.judul)}</h1><textarea class="isian" id="bo-json" rows="18" spellcheck="false" aria-label="Isi JSON">${aman(teksJson([x]))}</textarea><div class="barisan"><button type="button" class="btn kecil-btn" id="bo-salin">${I.salin}Salin</button><button type="button" class="btn kecil-btn" id="bo-unduh">${I.unduh}Unduh</button></div>`, 'Simpan', async () => { const j = s.periksa(k.bentuk, $('#bo-json').value), karya = x.karya; if (JSON.stringify(j) === JSON.stringify(x.json)) return; await terima(k, x, j); segar(x.id); kabar(karya && s.ada(karya) ? 'JSON disimpan. Konten yang sudah masuk tidak ikut berubah.' : 'JSON disimpan'); },
      d => { const t = d.querySelector('#bo-json'); setTimeout(() => { t.setSelectionRange(0, 0); t.scrollTop = 0; }); d.querySelector('#bo-salin').onclick = async () => { await navigator.clipboard.writeText(t.value); $('#b-status').className = ''; $('#b-status').textContent = 'JSON disalin.'; }; d.querySelector('#bo-unduh').onclick = () => unduh(new Blob([t.value], { type: 'application/json' }), slug(x.judul) + '.json'); });
  }
  const lihatPrompt = (k, x) => s.dialogPrompt({ perintah: promptUntuk(k, x), tombol: 'Simpan JSON', kirim: p => s.denganProses({ judul: `Menulis JSON ${k.bentuk}`, rinci: x.judul }, async lapor => { if (k.bentuk !== 'video') lapor('Gemini sedang menulis isinya…'); await terima(k, x, await s.tulis(k.bentuk, p, lapor, k.promosi)); segar(x.id); }), tempel: async t => { const j = JSONSLIDE.urai(t); await terima(k, x, s.rapikan(k.bentuk, Array.isArray(j) ? j[0] : j, k.promosi)); segar(x.id); } });
  /** Memasukkan JSON ke Buat konten. Hasilnya konten baru, tanpa yang gagal. */
  async function masukkan(k, q) { const jadi = []; for (const x of q) try { const z = await s.masukkan(k.bentuk, x.json, k.detik, k.promosi); x.karya = z.id; jadi.push(z); } catch (e) { x.galat = e.message; } await simpan(k); return jadi; }

  // ---------- Klik dan ketikan ----------
  const ATURAN = {
    bentuk: (d) => { bentuk = d.k; $$('#bo-form [data-bo=bentuk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === bentuk)); halSaran = 0; segarSaran(); }, saranLalu: () => geserSaran(-1, 'saranLalu'), saranLanjut: () => geserSaran(1, 'saranLanjut'), saranAI: mintaSaran, pakaiSaran: d => { topik = d.k; $('#bo-topik').value = topik; $('#bo-pesan').textContent = ''; $$('.bo-saran-isi button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === topik)); }, panduan: () => s.panduan(), sendiri: dialogSendiri, tambah: () => cariIde(aktif()), berhenti: hentikan, saring: d => { saring = d.k; simpan(aktif()); segarHasil(); }, samakan: mulaiSamakan, daftarTopik: () => bukaKumpulan(), bukaTopik: d => bukaKumpulan(semua.find(k => k.id === d.k)), baru: async () => { const k = aktif(); await bukaKumpulan(); $('#bo-topik').focus(); if (k) kabar(`"${k.topik.slice(0, 50)}" tetap tersimpan`); },
    tulis: (d, x) => kerjakan([{ k: aktif(), x }]), tulisBanyak: () => { const k = aktif(); return kerjakan(dipilih().filter(x => !x.json).map(x => ({ k, x }))); }, json: (d, x) => lihatJson(aktif(), x), prompt: (d, x) => lihatPrompt(aktif(), x), buka: (d, x) => s.buka(x.karya),
    masuk: async (d, x) => { const [z] = await masukkan(aktif(), [x]); segar(x.id); kabar(z ? 'Masuk ke Buat konten' : 'JSON-nya belum bisa dipakai'); },
    masukBanyak: async () => { const q = dipilih().filter(x => keadaan(x) === 'siap'), jadi = await masukkan(aktif(), q); segar(...q.map(x => x.id)); if (jadi.length) s.selesai(jadi); if (jadi.length < q.length) kabar(`${jadi.length} masuk, ${q.length - jadi.length} belum bisa dipakai`); },
    salin: async () => { const q = dipilih(); await navigator.clipboard.writeText(teksJson(q)); kabar(`${q.filter(x => x.json).length} JSON disalin`); }, unduh: () => unduh(new Blob([teksJson(dipilih())], { type: 'application/json' }), slug(aktif().topik) + '.json'),
    buang: (d, x) => hapusIde([x]), buangBanyak: () => hapusIde(dipilih().filter(x => !sibuk(x))),
    buangTopik: d => { const k = semua.find(z => z.id === (d.k || kini)); if (k.ide.some(sibuk)) return kabar('Tunggu sampai JSON-nya selesai ditulis'); return yakin('Hapus topik ini?', `"${k.topik.slice(0, 80)}" beserta ${k.ide.length} ide dan JSON-nya dihapus dari studio. Di spreadsheet datanya tetap ada dengan status Dihapus.`, 'Hapus', async () => { k.hapus = true; if (kini === k.id) pulihkan(); await simpan(k); await gambar(); }); },
  };
  function hapusIde(q) { if (!q.length) return; const k = aktif(), kerja = async () => { k.ide = k.ide.filter(x => !q.includes(x)); q.forEach(x => pilih.delete(x.id)); await simpan(k); segarHasil(); }; return q.some(x => x.json) || q.length > 1 ? yakin(`Hapus ${q.length > 1 ? q.length + ' ide' : 'ide ini'}?`, 'Ide dan JSON-nya terhapus, juga dari spreadsheet. Konten yang sudah masuk ke Buat konten tetap ada.', 'Hapus', kerja) : kerja(); }
  /** Centang promosi: di topik baru berlaku untuk kumpulan yang akan dibuat, di topik tersimpan untuk kumpulan itu. */
  const pasangPromosi = () => { const k = aktif(); s.promosi.pasang($('#bo-promo'), k ? (k.promosi = k.promosi || { pakai: false, closing: '', layar: '' }) : promosi, () => { if (k) simpan(k); }, !k); };
  function pasang() {
    pasangPromosi(); const a = $('#bo'), f = $('#bo-form'); if (f) f.onsubmit = e => { e.preventDefault(); cariIde(); };
    a.addEventListener('click', e => { const b = e.target.closest('[data-bo]'); if (!b || b.disabled) return; const t = b.closest('tr'), x = t && cari(t.dataset.ide); Promise.resolve(ATURAN[b.dataset.bo](b.dataset, x)).catch(z => kabar(z.message)); });
    a.addEventListener('input', e => { const x = e.target; if (x.id === 'bo-topik') { topik = x.value; $('#bo-pesan').textContent = ''; } if (x.dataset.boUbah) { const k = aktif(), z = cari(x.closest('tr').dataset.ide); z[x.dataset.boUbah] = x.value; clearTimeout(pasang.t); pasang.t = setTimeout(() => simpan(k), 400); } });
    a.addEventListener('change', e => {
      const x = e.target, d = x.dataset; if (x.id === 'bo-jumlah') jumlah = +x.value; if (d.boAtur) { const k = aktif(); k[d.boAtur] = d.boAtur === 'resep' ? x.value : +x.value; return simpan(k); }
      if (d.boPilih) { if (x.checked) pilih.add(d.boPilih); else pilih.delete(d.boPilih); simpan(aktif()); return segar(); } if (x.id === 'bo-semua') { $$('[data-bo-pilih]').forEach(c => { c.checked = x.checked; if (x.checked) pilih.add(c.dataset.boPilih); else pilih.delete(c.dataset.boPilih); }); simpan(aktif()); return segar(); }
    });
  }
  addEventListener('beforeunload', e => { if (adaPekerjaan()) e.preventDefault(); });
  return { gambar, labelTombol, sibuk: adaPekerjaan };
};
