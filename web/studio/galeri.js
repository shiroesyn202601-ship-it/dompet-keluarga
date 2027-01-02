/**
 * Galeri konten dan Akun sosmed di studio.
 *   - Render: konten dibuat jadi MP4 atau JPG di belakang layar (al.render), lalu dikirim sepotong-sepotong ke Drive lewat bot.
 *   - Galeri: semua hasil render, dilihat, diunduh, atau diposting ke YouTube, Instagram, Threads, dan TikTok.
 *   - Akun sosmed: ID aplikasi dan izin tiap media sosial. Rahasia dan token hanya ada di bot, tidak pernah sampai ke halaman ini.
 * Berkas yang pernah dibuka disimpan di cache browser 'dk_galeri' supaya tidak diambil ulang dari Drive.
 */
const GALERI = al => {
  const { $, aman, ik, I, kabar, dialog, yakin, unduh, slug, menit, kapan } = al, POTONG = 24 * 262144;
  const M = {
    youtube: ['YouTube', ik('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>'), 'https://www.youtube.com/upload'],
    instagram: ['Instagram', ik('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01" stroke-width="2.6"/>'), 'https://www.instagram.com/'],
    threads: ['Threads', ik('<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4V13a2.6 2.6 0 005.2 0v-1a8.8 8.8 0 10-3.4 7"/>'), 'https://www.threads.com/'],
    tiktok: ['TikTok', ik('<path d="M13 4v11a4 4 0 11-4-4M13 4c.4 3 2.4 5 5.5 5.2"/>'), 'https://www.tiktok.com/upload'],
  }, KE = Object.keys(M);
  let isi = null, galat = '', sosmed = null, folder = '', saring = 'Semua', pilih = new Set(), bukaId = '', ke = 0;
  const sampul = new Map(), nyala = new Map(); // nyala: berkas yang sudah jadi alamat blob
  const cari = id => (isi || []).find(x => x.id === id), taruh = x => { if (isi) isi = isi.map(z => (z.id === x.id ? x : z)); };
  const media = x => x.berkas.filter(f => (x.jenis === 'video' ? f.mime === 'video/mp4' : f.mime === 'image/jpeg'));
  const bisa = (x, k) => x.jenis === 'video' || k === 'instagram' || k === 'threads', sudah = p => p && ['terbit', 'draf', 'sendiri'].includes(p.status);

  // ---------- Berkas di Drive ----------
  const keB64 = b => new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => gagal(r.error); r.readAsDataURL(b); });
  const simpananBerkas = async () => { try { return await caches.open('dk_galeri'); } catch (e) { return null; } }, alamat = id => 'galeri-berkas/' + id;
  const ingat = async (id, b) => { const c = await simpananBerkas(); if (c) await c.put(alamat(id), new Response(b, { headers: { 'Content-Type': b.type } })).catch(() => {}); };
  const lupakan = async x => { const c = await simpananBerkas(); if (c) for (const f of x.berkas) await c.delete(alamat(f.id)); };
  const tidur = n => new Promise(o => setTimeout(o, n));
  /** Mengirim satu berkas. Sambungan yang putus dilanjutkan dari potongan terakhir yang diterima Drive. */
  async function kirim(tujuan, nama, blob, lapor, batal) {
    let uri = '', dari = 0, gagal = 0, tanya = false;
    for (;;) {
      if (batal()) return null; lapor(dari / blob.size);
      try {
        const h = await al.api({ aksi: 'galeriKirim', folder: tujuan, nama, mime: blob.type, total: blob.size, dari, uri, isi: tanya ? '' : await keB64(blob.slice(dari, dari + POTONG)) }, true);
        if (h.id) return h.id; uri = h.uri; dari = h.lanjut; tanya = false; gagal = 0;
      } catch (e) { if (e.sesi || ++gagal > 3) throw e; tanya = !!uri; await tidur(1500 * gagal); }
    }
  }
  async function ambil(f, lapor = () => {}) {
    const c = await simpananBerkas(), ada = c && await c.match(alamat(f.id)); if (ada) return ada.blob(); const q = [];
    for (let n = 0; n < f.ukuran; n += POTONG) { lapor(n / f.ukuran); const h = await al.api({ aksi: 'galeriAmbil', berkas: f.id, dari: n, total: f.ukuran }, true); q.push(Uint8Array.from(atob(h.isi), z => z.charCodeAt(0))); }
    const b = new Blob(q, { type: f.mime }); await ingat(f.id, b); return b;
  }
  async function alamatBlob(f, lapor) { if (!nyala.has(f.id)) nyala.set(f.id, URL.createObjectURL(await ambil(f, lapor))); return nyala.get(f.id); }

  // ---------- Antrean di belakang layar: render dan posting ----------
  let antre = [], jalan = false, nomor = 0;
  const sibuk = () => antre.some(z => ['tunggu', 'jalan'].includes(z.st)), segar = () => { al.bilah(); segarAntrean(); };
  /** Kemajuan hanya mengganti tulisan, bukan tombolnya. Kalau tombolnya diganti tiap persen, klik yang sedang ditekan hilang. */
  function maju(z) { const b = document.querySelector('#bilah .antrean[data-jenis=kerja] span'), l = document.querySelector(`#antrean [data-no="${z.no}"][data-st=jalan]`); if (!b || ($('#antrean') && !l)) return segar(); b.textContent = tulisan(z); if (l) { l.querySelector('small').textContent = proses(z); const m = l.querySelector('.maju i'); if (m) m.style.width = Math.floor(z.p * 100) + '%'; } }
  const proses = z => z.tahap + (z.jenis === 'render' ? ` ${Math.floor(z.p * 100)}%` : ''), tulisan = z => { const n = antre.filter(x => ['selesai', 'gagal'].includes(x.st)).length; return `${antre.length > 1 ? `${Math.min(n + 1, antre.length)} dari ${antre.length} · ` : ''}${proses(z)} · ${z.nama}`; };
  function tambah(q) { antre = antre.filter(z => z.st !== 'selesai').concat(q.map(z => ({ no: ++nomor, st: 'tunggu', p: 0, tahap: 'Menunggu', ...z }))); segar(); kerjakan(); }
  async function kerjakan() {
    if (jalan) return; jalan = true; let z;
    while ((z = antre.find(x => x.st === 'tunggu'))) {
      z.st = 'jalan'; z.galat = ''; segar(); z.log = z.jenis === 'render' ? PROSES.mulai({ judul: 'Merender konten', rinci: z.nama, kelompok: 'render' }) : null;
      try { await (z.jenis === 'render' ? render(z) : posting(z)); if (z.batal) { antre = antre.filter(x => x !== z); if (z.log) z.log.batal(); } else { z.st = 'selesai'; z.p = 1; if (z.log) z.log.selesai('Masuk galeri'); } } catch (e) { if (z.log) z.log[z.batal ? 'batal' : 'gagal'](e.message); if (z.batal) antre = antre.filter(x => x !== z); else { z.st = 'gagal'; z.galat = e.message; z.tanpaSuara = !!e.suara; } } segar();
    } jalan = false; const g = antre.filter(x => x.st === 'gagal').length; if (!g && antre.length) kabar(antre.every(x => x.jenis === 'render') ? `${antre.length} konten masuk galeri` : 'Semua selesai diproses'); clearTimeout(kerjakan.t); kerjakan.t = setTimeout(() => { if (!sibuk()) { antre = antre.filter(x => x.st === 'gagal'); segar(); } }, 12000);
  }
  async function render(z) {
    const lapor = (p, tahap, langkah) => { const l = Math.floor(z.p * 100), t = z.tahap; z.p = p; if (tahap) z.tahap = tahap; z.log.maju(p); if (langkah || t !== z.tahap) z.log.langkah(langkah || z.tahap); if (Math.floor(p * 100) !== l || t !== z.tahap) maju(z); }, batal = () => !!z.batal;
    // Hasil render disimpan di pekerjaan ini, jadi kalau pengirimannya gagal cukup dikirim ulang
    if (!z.hasil) {
      // Suara untuk semua video yang antre diminta sekalian, supaya jatah gratis Gemini lebih hemat
      if (!z.bisu) await al.lengkapiSuara([z, ...antre.filter(x => x !== z && x.jenis === 'render' && x.st === 'tunggu' && !x.bisu)].map(x => x.karya), (n, dari) => lapor(0, `Membuat suara ${n} dari ${dari}`)); if (z.batal) return;
      lapor(0, 'Merender', 'Memeriksa isi dan menyiapkan gambarnya'); z.hasil = await al.render(z.karya, (p, langkah) => lapor(p * .7, 'Merender', langkah), batal); if (!z.hasil || z.batal) return; }
    const h = z.hasil, semua = [...h.berkas, ['kecil.jpg', h.kecil]], total = semua.reduce((n, [, b]) => n + b.size, 0); let kirimSudah = 0; const jadi = []; lapor(.7, 'Menyimpan ke Drive');
    const { folder: tujuan } = await al.api({ aksi: 'galeriMulai', nama: `${new Date().toLocaleDateString('sv')} ${z.nama}` }, true);
    try {
      for (const [nama, b] of semua) { const id = await kirim(tujuan, nama, b, p => lapor(.7 + .3 * (kirimSudah + p * b.size) / total, 'Menyimpan ke Drive'), batal); if (!id) break; kirimSudah += b.size; jadi.push({ id, nama, mime: b.type, ukuran: b.size }); }
      if (z.batal) { al.api({ aksi: 'galeriHapus', folder: tujuan }, true).catch(() => {}); return; }
      const kecil = jadi.pop(), r = await al.api({ aksi: 'galeriSelesai', item: { karya: z.karya.id, nama: z.nama, jenis: h.jenis, uk: h.uk, durasi: h.durasi, ai: h.ai, teks: h.teks, folder: tujuan, kecil: kecil.id, berkas: jadi } }, true);
      for (let i = 0; i < jadi.length; i++) await ingat(jadi[i].id, h.berkas[i][1]); sampul.set(kecil.id, 'data:image/jpeg;base64,' + await keB64(h.kecil)); z.hasil = null; z.item = r.item.id;
      if (isi) { isi.filter(x => r.diganti.includes(x.id)).forEach(lupakan); isi = [r.item, ...isi.filter(x => !r.diganti.includes(x.id))]; gambarKalauPerlu(); }
    } catch (e) { al.api({ aksi: 'galeriHapus', folder: tujuan }, true).catch(() => {}); throw e; }
  }
  async function posting(z) {
    z.tahap = 'Mengirim ke ' + M[z.ke][0]; segar(); let h;
    const pakai = x => { taruh(x); gambarKalauPerlu(); if (bukaId === x.id) segarRinci(); return (x.posting || {})[z.ke] || {}; };
    try { h = await al.api(z.lanjut ? { aksi: 'galeriLanjut', id: z.id, ke: z.ke } : { aksi: 'galeriPosting', id: z.id, ke: z.ke, opsi: z.opsi }, true); } catch (e) {
      // Jawabannya hilang di jalan, tapi postingnya bisa saja sudah jalan. Tanya dulu keadaannya, jangan dikirim ulang.
      if (e.sesi) throw e; await tidur(4000); h = await al.api({ aksi: 'galeriLanjut', id: z.id, ke: z.ke }, true); if (!(h.item.posting || {})[z.ke]) throw e;
    }
    let p = pakai(h.item); const mulai = Date.now();
    while (p.status === 'proses') {
      if (Date.now() - mulai > 12 * 6e4) throw Error(`${M[z.ke][0]} masih memprosesnya. Buka lagi galeri beberapa menit lagi.`); z.tahap = `Diproses ${M[z.ke][0]}`; segar(); await tidur(al.jeda || 6000); if (z.batal) return; p = pakai((await al.api({ aksi: 'galeriLanjut', id: z.id, ke: z.ke }, true)).item);
    } if (p.status === 'gagal') throw Error(p.galat);
  }
  /** Bagian kanan bilah bawah. Klik untuk melihat semua antreannya. */
  function bilah() {
    if (!antre.length) return ''; const kini = antre.find(z => z.st === 'jalan'), gagal = antre.filter(z => z.st === 'gagal').length, beres = antre.filter(z => z.st === 'selesai').length;
    const [jenis, ikon, teks] = kini ? ['kerja', '<i class="pusar"></i>', tulisan(kini)] : gagal ? ['galat', I.ingat, `${gagal} gagal. Klik untuk melihat`] : ['selesai', I.cek, `${beres} selesai`];
    return `<button type="button" class="antrean" data-gal="antrean" data-jenis="${jenis}" title="Lihat antrean">${ikon}<span role="status">${aman(teks)}</span></button>`;
  }
  function segarAntrean() {
    const el = $('#antrean'); if (!el) return; el.innerHTML = antre.map(z => `<div class="baris-antre" data-no="${z.no}" data-st="${z.st}"><span>${z.jenis === 'render' ? I.konten : M[z.ke][1]}</span><div><b>${aman(z.nama)}</b><small>${aman({ tunggu: 'Menunggu', jalan: proses(z), selesai: z.jenis === 'render' ? 'Ada di galeri' : 'Terkirim ke ' + M[z.ke][0], gagal: z.galat }[z.st])}</small>${z.st === 'jalan' && z.jenis === 'render' ? `<i class="maju"><i style="width:${Math.floor(z.p * 100)}%"></i></i>` : ''}</div>${z.st === 'gagal' ? `<button type="button" class="btn kecil-btn" data-gal="ulang" data-no="${z.no}">Ulangi</button>${z.tanpaSuara ? `<button type="button" class="btn kecil-btn" data-gal="bisu" data-no="${z.no}" title="Kalimat yang belum ada suaranya akan sunyi">Render tanpa suara</button>` : ''}` : ''}${z.st === 'tunggu' || z.st === 'gagal' || (z.st === 'jalan' && z.jenis === 'render') ? `<button type="button" class="ikon" data-gal="batal" data-no="${z.no}" title="${z.st === 'gagal' ? 'Buang dari daftar' : 'Batalkan'}" aria-label="${z.st === 'gagal' ? 'Buang dari daftar' : 'Batalkan'} ${aman(z.nama)}">${I.tutup}</button>` : ''}</div>`).join('') || '<p class="muted">Tidak ada yang sedang berjalan.</p>';
  }
  /** Memasukkan konten ke antrean render. Suara yang belum ada dibuat dulu dengan Gemini. */
  function mintaRender(q) {
    if (HP.aktif() && q.some(x => x.jenis === 'video')) return kabar('Render videonya dari laptop atau PC. Kontennya ikut tersimpan di Drive.'); // terlalu berat untuk HP (lihat hp.css)
    const siap = q.filter(x => !antre.some(z => z.jenis === 'render' && z.karya.id === x.id && ['tunggu', 'jalan'].includes(z.st))), bisu = siap.some(x => al.belumBersuara(x)); if (!siap.length) return kabar('Sudah ada di antrean');
    tambah(siap.map(x => ({ jenis: 'render', nama: x.nama, karya: al.salinan(x) }))); kabar((siap.length > 1 ? `${siap.length} konten dirender di belakang layar` : 'Dirender di belakang layar') + (bisu ? '. Suara yang belum ada dibuat dulu.' : ''));
  }

  // ---------- Halaman Galeri ----------
  const gambarKalauPerlu = () => { if (al.layar() === 'galeri') { const y = $('.isi').scrollTop; gambar(); $('.isi').scrollTop = y; } };
  async function muat() {
    galat = ''; try { const h = await al.api({ aksi: 'galeriDaftar' }, true); isi = h.galeri; sosmed = h.sosmed; folder = h.folder; pilih = new Set([...pilih].filter(cari)); } catch (e) { galat = e.message; } if (al.layar() === 'galeri') gambar(); if (al.layar() === 'sosmed') gambarSosmed();
    // Yang masih diproses media sosialnya saat halaman ditutup, diteruskan
    const sisa = (isi || []).flatMap(x => KE.filter(k => ((x.posting || {})[k] || {}).status === 'proses' && !antre.some(z => z.id === x.id && z.ke === k && ['tunggu', 'jalan'].includes(z.st))).map(k => ({ jenis: 'posting', lanjut: true, id: x.id, ke: k, nama: x.nama }))); if (sisa.length) tambah(sisa);
  }
  async function muatSampul() {
    const q = (isi || []).map(x => x.kecil).filter(id => !sampul.has(id)), pasang = () => document.querySelectorAll('img[data-kecil]:not([src])').forEach(g => { const s = sampul.get(g.dataset.kecil); if (s) g.src = s; });
    for (let i = 0; i < q.length; i += 24) { q.slice(i, i + 24).forEach(id => sampul.set(id, '')); try { const h = await al.api({ aksi: 'galeriSampul', ids: q.slice(i, i + 24) }, true); for (const [id, s] of Object.entries(h.sampul)) sampul.set(id, s); } catch (e) { q.slice(i, i + 24).forEach(id => sampul.delete(id)); break; } pasang(); } pasang();
  }
  const SARING = { Semua: () => true, Video: x => x.jenis === 'video', Gambar: x => x.jenis === 'gambar', 'Belum diposting': x => !KE.some(k => sudah((x.posting || {})[k])) }, tampil = () => (isi || []).filter(SARING[saring]);
  function gambar() {
    const q = tampil(), posting1 = x => KE.filter(k => (x.posting || {})[k]).map(k => { const p = x.posting[k]; return `<i data-st="${p.status}" title="${M[k][0]}: ${ket(p)}">${M[k][1]}</i>`; }).join('');
    $('#layar').innerHTML = al.kerangka('galeri', `<div class="kepala"><div><small>Video dan gambar yang sudah dirender, tersimpan di Google Drive</small><h1>Galeri konten</h1></div><div class="kepala-kanan"><button class="ikon" data-gal="segarkan" title="Muat ulang" aria-label="Muat ulang">${ik('<path d="M20 11a8 8 0 10-2.3 6M20 5v6h-6"/>')}</button><a class="btn kecil-btn" href="promosi-3.html" target="_blank" rel="noopener" title="Yang dilihat pengunjung tanpa login">Galeri publik</a>${folder ? `<a class="btn kecil-btn" href="${aman(folder)}" target="_blank" rel="noopener">Buka di Drive</a>` : ''}<button class="btn utama" data-ke="daftar">${I.tambah}Render konten</button></div></div>
      ${isi === null ? `<p class="${galat ? 'galat' : 'muted'}">${galat ? aman(galat) + ' <button class="btn kecil-btn" data-gal="segarkan">Coba lagi</button>' : 'Memuat dari Drive…'}</p>` : isi.length ? `<div class="alat"><div class="pilih">${Object.keys(SARING).map(k => `<button data-gal="saring" data-nilai="${k}" aria-pressed="${k === saring}">${k}</button>`).join('')}</div><span class="muted">${q.length} konten</span></div>
      <div class="petak-galeri ${pilih.size ? 'memilih' : ''}">${q.map(x => `<div class="petak ${pilih.has(x.id) ? 'dipilih' : ''}"><button data-gal="buka" data-id="${x.id}" aria-label="Buka ${aman(x.nama)}"><img data-kecil="${x.kecil}" alt=""><span class="jenis-petak">${x.jenis === 'video' ? I.main + menit(x.durasi) : I.tumpuk + media(x).length}</span><span class="nama-petak">${aman(x.nama)}${x.sembunyi ? '<small> · tidak publik</small>' : ''}</span><span class="tayang-petak">${posting1(x)}</span></button><button class="tanda-pilih" data-gal="pilih" data-id="${x.id}" role="checkbox" aria-checked="${pilih.has(x.id)}" aria-label="Pilih ${aman(x.nama)}">${I.cek}</button></div>`).join('') || '<p class="muted">Tidak ada yang cocok.</p>'}</div>`
      : `<div class="hampa"><h2>Belum ada hasil render</h2><p class="muted">Pilih satu atau beberapa konten di Buat konten, lalu tekan Render. Hasilnya masuk ke sini dan ke Google Drive.</p><button class="btn utama" data-ke="daftar">Pilih konten</button></div>`}
      ${pilih.size ? `<div class="bar-pilih"><b>${pilih.size} dipilih</b><button class="btn utama" data-gal="posting-banyak">${I.unggah}Posting</button><button class="btn" data-gal="unduh-banyak">${I.unduh}Unduh ZIP</button><button class="ikon" data-gal="hapus-banyak" title="Hapus" aria-label="Hapus yang dipilih">${I.hapus}</button><button class="ikon" data-gal="batal-pilih" title="Batal pilih" aria-label="Batal pilih">${I.tutup}</button></div>` : ''}`); muatSampul();
  }
  const ket = p => ({ proses: 'sedang diproses', terbit: 'tayang ' + kapan(p.waktu) + ({ private: ', hanya Anda', unlisted: ', tidak tercantum' }[p.siapa] || ''), draf: 'di kotak masuk TikTok, selesaikan dari HP', sendiri: 'diunggah sendiri ' + kapan(p.waktu), gagal: 'gagal' }[p.status] || '');

  // ---------- Rincian satu konten ----------
  const kotak = () => $('#rinci');
  function buka(id) {
    const x = cari(id); if (!x) return; tuliskan(); const baru = bukaId !== id; bukaId = id; if (baru) ke = 0; const d = kotak(), q = tampil(), i = q.findIndex(z => z.id === id), m = media(x);
    d.innerHTML = `<div class="r-panggung" style="--rasio:${x.jenis === 'video' || x.uk === 'story' ? 9 / 16 : 4 / 5}"><div class="r-isi"><p class="muted">Mengambil dari Drive…</p></div>${m.length > 1 ? `<button class="ikon kiri" data-gal="geser" data-arah="-1" aria-label="Slide sebelumnya">${I.kiri}</button><button class="ikon kanan" data-gal="geser" data-arah="1" aria-label="Slide berikutnya">${I.kanan}</button><p class="r-nomor"></p>` : ''}</div>
      <div class="r-rinci"><header><div><h1 id="r-nama">${aman(x.nama)}</h1><small class="muted">${x.jenis === 'video' ? 'Video ' + menit(x.durasi) : `${m.length} gambar`} · dirender ${kapan(x.dibuat)}</small></div><button class="ikon" data-gal="lain" data-arah="-1" ${i > 0 ? '' : 'disabled'} title="Konten sebelumnya" aria-label="Konten sebelumnya">${I.kiri}</button><button class="ikon" data-gal="lain" data-arah="1" ${i >= 0 && i < q.length - 1 ? '' : 'disabled'} title="Konten berikutnya" aria-label="Konten berikutnya">${I.kanan}</button><button class="ikon" data-gal="tutup" title="Tutup" aria-label="Tutup">${I.tutup}</button></header>
      <div class="r-gulung"><label class="kolom">Caption dan hashtag<textarea class="isian" id="r-teks" rows="8" maxlength="5000">${aman(x.teks)}</textarea></label><div class="barisan"><button class="btn kecil-btn" data-gal="salin">${I.salin}Salin</button>${al.adaKarya(x.karya) ? `<button class="btn kecil-btn" data-gal="caption">${I.bintang}Tulis dengan AI</button>` : ''}<small class="muted" id="r-hitung"></small></div><label class="lama">Tampil di galeri publik<input type="checkbox" id="r-publik" ${x.sembunyi ? '' : 'checked'}></label><div id="r-media"></div></div>
      <footer><button class="ikon" data-gal="hapus" title="Hapus" aria-label="Hapus">${I.hapus}</button>${al.adaKarya(x.karya) ? `<button class="btn" data-gal="sunting">Sunting</button>` : ''}<button class="btn" data-gal="unduh">${I.unduh}Unduh</button><button class="btn utama" data-gal="posting">${I.unggah}Posting</button></footer></div>`;
    if (!d.open) d.showModal(); hitungTeks(); segarRinci(); isiPanggung(x);
  }
  async function isiPanggung(x) {
    const m = media(x), f = m[ke], el = kotak().querySelector('.r-isi'), n = kotak().querySelector('.r-nomor'), masih = () => bukaId === x.id && kotak().open && media(x)[ke] === f && el.isConnected; if (n) n.textContent = `${ke + 1} dari ${m.length}`; kotak().querySelectorAll('[data-gal=geser]').forEach(b => { b.disabled = b.dataset.arah < 0 ? !ke : ke === m.length - 1; });
    if (!nyala.has(f.id)) el.innerHTML = '<p class="muted">Mengambil dari Drive…</p>';
    try { const u = await alamatBlob(f, p => { if (masih()) el.innerHTML = `<p class="muted">Mengambil dari Drive… ${Math.floor(p * 100)}%</p>`; }); if (!masih()) return; el.innerHTML = x.jenis === 'video' ? `<video src="${u}" controls playsinline></video>` : `<img src="${u}" alt="Slide ${ke + 1}">`;
      // Langsung diputar. Kalau browser menolak yang bersuara, diputar tanpa suara.
      const v = el.querySelector('video'); if (v) v.play().catch(g => { if (g.name === 'NotAllowedError') { v.muted = true; v.play().catch(() => {}); } }); } catch (e) { if (masih()) el.innerHTML = `<p class="galat">${aman(e.message)}</p>`; }
  }
  function segarRinci() {
    const x = cari(bukaId), el = $('#r-media'); if (!x || !el || !kotak().open) return;
    el.innerHTML = `<h2>Media sosial</h2>` + KE.map(k => { const p = (x.posting || {})[k], s = (sosmed || {})[k] || {}, tanya = p ? ket(p).replace(/^./, z => z.toUpperCase()) : !bisa(x, k) ? (k === 'youtube' ? 'Hanya untuk video' : 'Gambar untuk TikTok perlu diunggah sendiri') : s.tersambung ? 'Belum diposting' : 'Akun belum disambungkan';
      return `<div class="r-baris" data-st="${p ? p.status : ''}"><span class="logo-m">${M[k][1]}</span><div><b>${M[k][0]}</b><small>${tanya}${p && p.status === 'gagal' ? ': ' + aman(p.galat) : ''}</small></div>${p && p.url ? `<a class="btn kecil-btn" href="${aman(p.url)}" target="_blank" rel="noopener">Lihat</a>` : ''}${p && p.status === 'sendiri' ? `<button class="ikon" data-gal="lupakan" data-m="${k}" title="Hapus tanda ini" aria-label="Hapus tanda ${M[k][0]}">${I.tutup}</button>` : !p || p.status === 'gagal' ? (k === 'youtube' && x.jenis !== 'video' ? '' : `<button class="btn kecil-btn" data-gal="sendiri" data-m="${k}" title="Berkasnya diunduh, teksnya disalin, dan halaman ${M[k][0]} dibuka">Unggah sendiri</button>`) : ''}</div>`; }).join('');
  }
  const hitungTeks = () => { const t = $('#r-teks'), h = $('#r-hitung'); if (t && h) h.textContent = `${t.value.length} huruf${t.value.length > 500 ? '. Threads hanya memakai 500 huruf pertama.' : ''}`; };
  /** Teks yang diubah disimpan ke galeri, tidak ke konten asalnya. */
  let tundaTeks = 0;
  async function tuliskan() { clearTimeout(tundaTeks); const t = $('#r-teks'), x = cari(bukaId); if (!t || !x || t.value === x.teks) return; x.teks = t.value; try { await al.api({ aksi: 'galeriUbah', id: x.id, teks: x.teks }, true); } catch (e) { kabar('Teks belum tersimpan. ' + e.message); } }

  // ---------- Posting ----------
  function dialogPosting(q) {
    const s = sosmed || {}, sambung = KE.filter(k => (s[k] || {}).tersambung), cocok = k => q.filter(x => bisa(x, k)), sebut = k => { const n = cocok(k).length; return !sambung.includes(k) ? 'Belum disambungkan' : !n ? 'Tidak bisa untuk konten ini' : (k === 'tiktok' ? 'Masuk ke kotak masuk TikTok, Anda selesaikan dari HP' : (s[k].akun || '')) + (n < q.length ? ` · ${n} dari ${q.length} konten` : ''); };
    if (!sambung.length) return dialog(`<h1 id="jb">Belum ada akun yang tersambung</h1><p class="muted">Sambungkan akunnya sekali saja. Sesudah itu semua konten bisa diposting dari sini.</p>`, 'Sambungkan akun', async () => { kotak().close(); al.pindah('sosmed'); });
    const ai = q.some(x => x.ai), panjang = q.filter(x => x.teks.length > 500).length;
    dialog(`<h1 id="jb">Posting ${q.length > 1 ? `${q.length} konten` : `"${aman(q[0].nama)}"`}</h1><div class="p-media">${KE.map(k => { const boleh = sambung.includes(k) && cocok(k).length; return `<label class="p-pilih"><input type="checkbox" name="m" value="${k}" ${boleh ? '' : 'disabled'}><span class="logo-m">${M[k][1]}</span><span><b>${M[k][0]}</b><small>${aman(sebut(k))}</small></span></label>`; }).join('')}</div>
      <label class="kolom" id="p-siapa" hidden>Siapa yang bisa melihat di YouTube<select class="isian"><option value="public">Semua orang</option><option value="unlisted">Yang punya tautannya</option><option value="private">Hanya saya</option></select></label>
      <label class="p-ai"><input type="checkbox" id="p-ai" ${ai ? 'checked' : ''}>Beri label "dibuat dengan AI"</label><p class="muted" id="p-ket"></p>`, 'Posting sekarang', async () => {
      const pilihan = [...document.querySelectorAll('#kotak [name=m]:checked')].map(b => b.value); if (!pilihan.length) throw Error('Pilih dulu media sosialnya.'); await tuliskan(); const opsi = { siapa: $('#p-siapa select').value, ai: $('#p-ai').checked };
      const baru = q.flatMap(x => pilihan.filter(k => bisa(x, k)).map(k => ({ jenis: 'posting', id: x.id, ke: k, nama: x.nama, opsi }))).filter(z => !antre.some(a => a.id === z.id && a.ke === z.ke && ['tunggu', 'jalan'].includes(a.st))); antre = antre.filter(a => !(a.st === 'gagal' && baru.some(z => z.id === a.id && z.ke === a.ke))); tambah(baru); pilih.clear(); gambarKalauPerlu();
    }, d => { const segarP = () => { const m = [...d.querySelectorAll('[name=m]:checked')].map(b => b.value), lagi = m.filter(k => q.some(x => sudah((x.posting || {})[k]))); d.querySelector('#p-siapa').hidden = !m.includes('youtube'); d.querySelector('#p-ket').textContent = [lagi.length ? `Sudah pernah masuk ${lagi.map(k => M[k][0]).join(' dan ')}, jadi akan diposting lagi.` : '', m.includes('threads') && panjang ? 'Teks untuk Threads dipotong di 500 huruf.' : ''].filter(Boolean).join(' '); }; d.querySelectorAll('[name=m]').forEach(b => { b.onchange = segarP; }); segarP(); });
  }
  const berkasUnduh = async (x, awal = '') => { const q = []; for (const f of x.berkas) q.push([awal + f.nama, await ambil(f)]); return q; };
  async function unduhSatu(x) { kabar('Menyiapkan unduhan…'); const n = slug(x.nama), f = media(x); if (f.length === 1) unduh(await ambil(f[0]), n + (x.jenis === 'video' ? '.mp4' : '.jpg')); else unduh(await al.zip(await berkasUnduh(x, n + '/')), n + '.zip'); }

  // ---------- Halaman Akun sosmed ----------
  const KEMBALI = () => location.origin + location.pathname;
  const CARA = {
    youtube: { situs: ['Google Cloud', 'https://console.cloud.google.com/apis/credentials'], id: 'Client ID', rahasia: 'Client secret', langkah: ['Buka Google Cloud, pilih proyek yang dipakai aplikasi ini.', 'Di Library, aktifkan <b>YouTube Data API v3</b>.', 'Di Credentials, buat <b>OAuth client ID</b> jenis Web application.', 'Tempel alamat balik di atas ke <b>Authorized redirect URIs</b>.', 'Di Audience, pastikan statusnya <b>In production</b>. Kalau masih Testing, sambungannya putus tiap 7 hari.', 'Salin Client ID dan Client secret ke sini. Saat menyambungkan, layar "belum diverifikasi" bisa dilewati lewat Advanced.'] },
    instagram: { situs: ['Meta for Developers', 'https://developers.facebook.com/apps/'], id: 'Instagram app ID', rahasia: 'Instagram app secret', langkah: ['Ubah akun Instagram ke akun <b>profesional</b> (Bisnis atau Kreator). Gratis, dari Pengaturan di aplikasi Instagram.', 'Di Meta for Developers, buat aplikasi dan pilih kebutuhan <b>Instagram</b>.', 'Buka <b>API setup with Instagram login</b>, lalu tambahkan akun Instagram Anda.', 'Di Business login settings, tempel alamat balik di atas.', 'Salin Instagram app ID dan secret ke sini. Bukan App ID di halaman depan.'] },
    threads: { situs: ['Meta for Developers', 'https://developers.facebook.com/apps/'], id: 'Threads app ID', rahasia: 'Threads app secret', langkah: ['Di Meta for Developers, buat aplikasi dan pilih kebutuhan <b>Threads API</b>.', 'Centang izin <b>threads_content_publish</b>.', 'Di pengaturan Threads API, tempel alamat balik di atas ke semua kolom callback.', 'Di Roles, tambahkan akun Anda sebagai <b>Threads Tester</b>, lalu terima undangannya di Threads: Pengaturan, Akun, Izin situs web.', 'Salin Threads app ID dan secret ke sini.'] },
    tiktok: { situs: ['TikTok for Developers', 'https://developers.tiktok.com/apps/'], id: 'Client key', rahasia: 'Client secret', langkah: ['Di TikTok for Developers, buat aplikasi lalu buat <b>Sandbox</b>.', 'Tambahkan produk <b>Login Kit</b> dan <b>Content Posting API</b>.', 'Di Login Kit, tempel alamat balik di atas.', 'Tambahkan akun TikTok Anda di <b>Target users</b>.', 'Salin Client key dan Client secret ke sini.'] },
  };
  let terbuka = '';
  function gambarSosmed() {
    const s = sosmed, ketik = Object.fromEntries([...document.querySelectorAll('.s-form .isian')].map(x => [x.id, x.value]));
    $('#layar').innerHTML = al.kerangka('sosmed', `<div class="kepala"><div><small>Supaya konten di galeri bisa langsung diposting</small><h1>Akun sosmed</h1></div></div>${!s ? `<p class="${galat ? 'galat' : 'muted'}">${galat ? aman(galat) + ' <button class="btn kecil-btn" data-gal="segarkan">Coba lagi</button>' : 'Memuat…'}</p>` : `<div class="dua"><div class="s-daftar">${KE.map(k => { const x = s[k], c = CARA[k], buka1 = terbuka === k; return `<section class="s-akun"><div class="s-atas"><span class="logo-m">${M[k][1]}</span><div><b>${M[k][0]}</b><small class="${x.tersambung ? 'ok' : x.ulang ? 'galat' : 'muted'}">${x.tersambung ? 'Tersambung sebagai ' + aman(x.akun) : x.ulang ? 'Sambungannya berakhir, sambungkan lagi' : x.siap ? 'Siap disambungkan' : 'Belum disiapkan'}</small></div><button class="btn kecil-btn" data-gal="siapkan" data-m="${k}" aria-expanded="${buka1}">${x.siap ? 'Pengaturan' : 'Siapkan'}</button>${x.siap ? (x.tersambung ? `<button class="btn kecil-btn" data-gal="putus" data-m="${k}">Putuskan</button>` : `<button class="btn kecil-btn utama" data-gal="sambung" data-m="${k}">Sambungkan</button>`) : ''}</div>
      ${buka1 ? `<form class="s-form" data-m="${k}"><div class="kolom">Alamat balik<span class="s-alamat"><code>${aman(KEMBALI())}</code><button type="button" class="ikon" data-gal="salin-alamat" title="Salin" aria-label="Salin alamat balik">${I.salin}</button></span></div><ol>${c.langkah.map(z => `<li>${z}</li>`).join('')}</ol><p><a href="${c.situs[1]}" target="_blank" rel="noopener">Buka ${c.situs[0]}</a></p><div class="dua-kolom"><label class="kolom">${c.id}<input class="isian" id="s-id" autocomplete="off" required value="${aman(x.id)}"></label><label class="kolom">${c.rahasia}<input class="isian" id="s-rahasia" type="password" autocomplete="off" data-lpignore="true" data-1p-ignore ${x.siap ? 'placeholder="Sudah tersimpan. Isi untuk mengganti"' : 'required'}></label></div><div class="barisan"><button class="btn utama">Simpan</button><span class="galat" role="alert"></span></div></form>` : ''}</section>`; }).join('')}
      <section class="s-akun"><div class="s-atas"><span class="logo-m">${I.kunci}</span><div><b>Kunci Google Drive</b><small class="muted">${s.kunciDrive ? 'Tersimpan, •••• ' + aman(s.kunciDrive) : 'Dibutuhkan untuk video di Instagram dan Threads'}</small></div><button class="btn kecil-btn" data-gal="siapkan" data-m="drive" aria-expanded="${terbuka === 'drive'}">${s.kunciDrive ? 'Ganti' : 'Siapkan'}</button></div>${terbuka === 'drive' ? `<form class="s-form" data-m="drive"><p class="muted">Instagram dan Threads mengambil sendiri videonya dari Drive. Tautan Drive biasa menolak robot, jadi dibutuhkan kunci ini.</p><ol><li>Di Google Cloud, aktifkan <b>Google Drive API</b>.</li><li>Di Credentials, buat <b>API key</b>.</li><li>Batasi kuncinya hanya untuk Google Drive API.</li></ol><p><a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Buka Google Cloud</a></p><label class="kolom">API key<input class="isian" id="s-kunci" type="password" autocomplete="off" data-lpignore="true" data-1p-ignore></label><div class="barisan"><button class="btn utama">Simpan</button><span class="galat" role="alert"></span></div></form>` : ''}</section></div>
      <aside><div><h2>Sekali saja</h2><p>Tiap media sosial minta aplikasi atas nama Anda sendiri. Setelah disambungkan, tinggal pilih konten dan tekan Posting.</p></div><div><h2>TikTok berbeda</h2><p>Videonya masuk ke kotak masuk TikTok. Anda membukanya di HP, menempel teks, lalu menayangkannya. TikTok baru mengizinkan tayang langsung ke publik setelah aplikasinya lolos audit.</p></div><div><h2>Berkas di Drive</h2><p>Untuk Instagram dan Threads, berkasnya dibuka untuk siapa saja yang punya tautan selama diposting, lalu ditutup lagi.</p></div><div><h2>Tempat menyimpan</h2><p>Rahasia dan izin akun disimpan di bot, tidak di halaman ini.</p></div></aside></div>`}`);
    for (const [k, v] of Object.entries(ketik)) { const e = document.getElementById(k); if (e && v && !e.value) e.value = v; }
  }
  const pakaiSosmed = h => { sosmed = h.sosmed; if (al.layar() === 'sosmed') gambarSosmed(); };
  async function simpanSosmed(f) { const m = f.dataset.m, b = f.querySelector('.btn.utama'), p = f.querySelector('.galat'); b.disabled = true; p.textContent = ''; try { const h = await al.api(m === 'drive' ? { aksi: 'sosmedAtur', cara: 'kunciDrive', kunci: $('#s-kunci').value } : { aksi: 'sosmedAtur', ke: m, id: $('#s-id').value, rahasia: $('#s-rahasia').value }); f.querySelectorAll('.isian').forEach(x => { x.value = ''; }); terbuka = ''; pakaiSosmed(h); kabar(m === 'drive' ? 'Kunci disimpan' : 'Tersimpan. Sekarang tekan Sambungkan.'); } catch (e) { p.textContent = e.message; b.disabled = false; } }
  async function sambung(k) { const tanda = k + '-' + crypto.randomUUID(), h = await al.api({ aksi: 'sosmedMulai', ke: k, tanda, kembali: KEMBALI() }); sessionStorage.setItem('dk_sosmed', tanda); location.href = h.alamat; }
  /** Kembali dari halaman izin (?code=…&state=…). Alamatnya sudah dibersihkan sejak awal supaya kodenya tidak tertinggal di riwayat. */
  const balik = (() => { const q = new URLSearchParams(location.search); if (!q.get('state') || !(q.get('code') || q.get('error'))) return null; history.replaceState(null, '', location.pathname + '#sosmed'); return { kode: q.get('code'), tanda: q.get('state'), galat: q.get('error_description') || q.get('error') }; })();
  let sudahBalik = false;
  async function selesaikan() {
    if (!balik || sudahBalik) return; sudahBalik = true; const tanda = sessionStorage.getItem('dk_sosmed'); sessionStorage.removeItem('dk_sosmed'); const k = String(tanda).split('-')[0]; if (!tanda || tanda !== balik.tanda || !M[k]) return kabar('Permintaan sambungannya tidak dikenal. Tekan Sambungkan lagi.');
    if (!balik.kode) return kabar(`${M[k][0]} tidak jadi disambungkan. ${balik.galat}`); kabar(`Menyambungkan ${M[k][0]}…`); try { pakaiSosmed(await al.api({ aksi: 'sosmedTukar', ke: k, kode: balik.kode, kembali: KEMBALI() })); kabar(`${M[k][0]} tersambung sebagai ${sosmed[k].akun}`); } catch (e) { dialog(`<h1 id="jb">${M[k][0]} belum tersambung</h1><p class="galat">${aman(e.message)}</p>`, ''); }
  }

  // ---------- Klik ----------
  async function klik(b) {
    const d = b.dataset, a = d.gal, x = cari(bukaId), m = d.m;
    if (a === 'antrean') { dialog(`<h1 id="jb">Antrean</h1><div id="antrean"></div>`, ''); return segarAntrean(); }
    if (a === 'batal' || a === 'ulang' || a === 'bisu') { const z = antre.find(q => q.no === +d.no); if (!z) return; if (a !== 'batal') { z.bisu = a === 'bisu'; z.st = 'tunggu'; z.tahap = 'Menunggu'; if (z.jenis === 'posting') z.lanjut = (((cari(z.id) || {}).posting || {})[z.ke] || {}).status === 'proses'; segar(); return kerjakan(); } if (z.st === 'jalan') z.batal = true; else antre = antre.filter(q => q !== z); return segar(); }
    if (a === 'segarkan') { kabar('Memuat…'); return muat(); } if (a === 'saring') { saring = d.nilai; return gambar(); } if (a === 'buka') return buka(d.id);
    if (a === 'pilih') { if (!pilih.delete(d.id)) pilih.add(d.id); return gambarKalauPerlu(); } if (a === 'batal-pilih') { pilih.clear(); return gambarKalauPerlu(); }
    const banyak = [...pilih].map(cari).filter(Boolean); if (a === 'posting-banyak') return dialogPosting(banyak);
    if (a === 'unduh-banyak') { kabar('Menyiapkan ZIP…'); const q = [], nama = new Set(); try { for (const z of banyak) { let n = slug(z.nama); for (let i = 2; nama.has(n); i++) n = `${slug(z.nama)}-${i}`; nama.add(n); q.push(...await berkasUnduh(z, n + '/')); } unduh(await al.zip(q), `galeri-${new Date().toLocaleDateString('sv')}.zip`); } catch (e) { kabar(e.message); } return; }
    const hapus = q => yakin(q.length > 1 ? `Hapus ${q.length} konten dari galeri?` : `Hapus "${q[0].nama}" dari galeri?`, 'Berkasnya dipindahkan ke Sampah Google Drive dan masih bisa dipulihkan selama 30 hari. Yang sudah tayang di media sosial tidak ikut terhapus.', 'Hapus', async () => { await al.api({ aksi: 'galeriHapus', ids: q.map(z => z.id) }); q.forEach(lupakan); isi = isi.filter(z => !q.includes(z)); pilih.clear(); if (kotak().open) kotak().close(); gambarKalauPerlu(); });
    if (a === 'hapus-banyak') return hapus(banyak);
    // Akun sosmed
    if (a === 'siapkan') { terbuka = terbuka === m ? '' : m; return gambarSosmed(); } if (a === 'salin-alamat') { await navigator.clipboard.writeText(KEMBALI()); return kabar('Alamat disalin'); } if (a === 'sambung') { b.disabled = true; try { return await sambung(m); } catch (e) { b.disabled = false; return kabar(e.message); } }
    if (a === 'putus') return yakin(`Putuskan ${M[m][0]}?`, 'Konten yang sudah tayang tetap ada. Untuk memposting lagi, sambungkan ulang.', 'Putuskan', async () => pakaiSosmed(await al.api({ aksi: 'sosmedAtur', ke: m, cara: 'putus' })));
    // Rincian
    if (a === 'tutup') return kotak().close(); if (!x) return; if (a === 'geser') { ke = Math.max(0, Math.min(media(x).length - 1, ke + +d.arah)); return isiPanggung(x); } if (a === 'lain') { const q = tampil(), z = q[q.findIndex(y => y.id === x.id) + +d.arah]; return z && buka(z.id); }
    if (a === 'salin') { await navigator.clipboard.writeText($('#r-teks').value); return kabar('Teks disalin'); } if (a === 'hapus') return hapus([x]); if (a === 'posting') { await tuliskan(); return dialogPosting([x]); } if (a === 'sunting') { kotak().close(); return al.buka(x.karya); } if (a === 'unduh') { try { await unduhSatu(x); } catch (e) { kabar(e.message); } return; }
    if (a === 'caption') { b.disabled = true; kabar('Gemini sedang menulis caption…'); try { const s = await al.tulisCaption(x.karya); if (bukaId === x.id) { $('#r-teks').value = s; hitungTeks(); await tuliskan(); } kabar('Caption dan hashtag ditulis'); } catch (e) { kabar(e.message); } b.disabled = false; return; }
    if (a === 'sendiri') { const salin = navigator.clipboard.writeText($('#r-teks').value).catch(() => {}); window.open(M[m][2], '_blank', 'noopener'); try { await salin; await unduhSatu(x); taruh((await al.api({ aksi: 'galeriUbah', id: x.id, sendiri: m }, true)).item); segarRinci(); gambarKalauPerlu(); kabar('Berkas diunduh dan teks disalin'); } catch (e) { kabar(e.message); } return; }
    if (a === 'lupakan') { try { taruh((await al.api({ aksi: 'galeriUbah', id: x.id, lupakan: m }, true)).item); segarRinci(); gambarKalauPerlu(); } catch (e) { kabar(e.message); } }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-gal]'); if (b) klik(b); else if (e.target === kotak()) kotak().close(); });
  document.addEventListener('input', e => { if (e.target.id !== 'r-teks') return; hitungTeks(); clearTimeout(tundaTeks); tundaTeks = setTimeout(tuliskan, 1200); });
  document.addEventListener('change', async e => { const c = e.target, x = cari(bukaId); if (c.id !== 'r-publik' || !x) return; c.disabled = true; try { taruh((await al.api({ aksi: 'galeriUbah', id: x.id, sembunyi: !c.checked }, true)).item); gambarKalauPerlu(); kabar(c.checked ? 'Tampil di galeri publik' : 'Disembunyikan dari galeri publik'); } catch (g) { c.checked = !c.checked; kabar(g.message); } c.disabled = false; });
  document.addEventListener('submit', e => { if (e.target.matches('.s-form')) { e.preventDefault(); simpanSosmed(e.target); } });
  document.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!n || !kotak().open || $('#kotak').open || /TEXTAREA|INPUT|VIDEO/.test(e.target.tagName)) return; const b = kotak().querySelector(`[data-gal=geser][data-arah="${n}"]:not(:disabled)`) || kotak().querySelector(`[data-gal=lain][data-arah="${n}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } });
  kotak().addEventListener('close', () => { tuliskan(); bukaId = ''; kotak().innerHTML = ''; nyala.forEach(u => URL.revokeObjectURL(u)); nyala.clear(); });
  return { render: mintaRender, bilah, ada: () => antre.length > 0, sibuk, gambar: () => { gambar(); muat(); }, gambarSosmed: () => { gambarSosmed(); muat().then(selesaikan); }, balik: () => !!balik && !sudahBalik };
};
