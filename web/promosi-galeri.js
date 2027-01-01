/**
 * Galeri konten untuk umum (promosi-3.html), tanpa login dan hanya membaca.
 * Daftar, gambar kecil, dan isi berkasnya diambil dari bot (bot/Kode.gs → galeriUmum_). Konten yang dimatikan di menu Galeri konten tidak ikut dikirim.
 * Suka dan Simpan hanya dicatat di browser ini, jadi tidak ada angka yang dikarang.
 */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BOT = KONFIG.bayar.urlBot, POTONG = 24 * 262144, CACHE = 'dk_galeri_umum', AKUN = 'dompetkeluarga'; // POTONG sama dengan POTONG_GALERI di bot
  const ik = (d, lain = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${lain}>${d}</svg>`;
  const HATI = '<path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0112 6.6a4.8 4.8 0 019 2.2c0 6.2-9 11.7-9 11.7z"/>', I = {
    tutup: ik('<path d="M5 5l14 14M19 5L5 19"/>'), kiri: ik('<path d="M15 5l-7 7 7 7"/>'), kanan: ik('<path d="M9 5l7 7-7 7"/>'), lain: ik('<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.4"/>'), hati: ik(HATI), komentar: ik('<path d="M20.7 16.8A9.5 9.5 0 1017 20.5l4 .9z"/>'), kirim: ik('<path d="M22 3L9.2 10.1M22 3l-7.6 18.5-5.2-11.4L2 3.9z"/>'), simpan: ik('<path d="M5 3h14v18l-7-6.5L5 21z"/>'),
    tumpuk: ik('<rect x="3" y="7" width="14" height="14" rx="3" fill="currentColor" stroke="none"/><path d="M8 3.5h9.5a3 3 0 013 3V16"/>'), reels: ik('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8h18M8.5 3l3 5M14 3l3 5M10 11.5v6l5-3z"/>'), putar: ik('<path d="M7 4l13 8-13 8z"/>', ' class="putar"'), bisu: ik('<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>'), bunyi: ik('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11"/>'), kamera: ik('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>') };
  const baca = (k, awal) => { try { return JSON.parse(localStorage.getItem(k)) ?? awal; } catch (e) { return awal; } }, catat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat */ } };
  const tanda = { suka: new Set(baca('dk_galeri_suka', [])), simpan: new Set(baca('dk_galeri_simpan', [])) };
  const hp = matchMedia('(max-width: 735px)'), d = $('#buka'), menu = $('#menu');
  let isi = baca('dk_galeri_daftar', null), galat = '', tab = 'semua', tagar = '', bisu = true, dari = false; // dari: postingan dibuka dari halaman ini, jadi tombol kembali menutupnya
  const cari = id => (isi || []).find(x => x.id === id), kini = () => (/^#p=([\w-]+)$/.exec(location.hash) || [])[1] || '';
  const TAB = { semua: () => true, reels: x => x.jenis === 'video', simpan: x => tanda.simpan.has(x.id) };
  const tagDari = s => (String(s).match(/#[\p{L}\p{N}_]+/gu) || []).map(x => x.toLowerCase()), tampil = () => (isi || []).filter(x => (tagar ? tagDari(x.teks).includes(tagar) : TAB[tab](x)));
  const rasio = x => (x.jenis === 'video' || x.uk === 'story' ? 9 / 16 : 4 / 5);
  const sejak = t => { const m = (Date.now() - t) / 6e4, q = [[1, 60, 'menit'], [60, 24, 'jam'], [1440, 7, 'hari'], [10080, 5, 'minggu']]; if (m < 1) return 'Baru saja'; for (const [n, maks, kata] of q) if (m / n < maks) return `${Math.floor(m / n)} ${kata}`; return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
  function kabar(s) { const t = $('#toast'); t.textContent = s; if (t.hidePopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); } clearTimeout(kabar.t); kabar.t = setTimeout(() => t.hidePopover && t.hidePopover(), 3000); }

  // ---------- Mengambil dari bot ----------
  async function bot(q) {
    let h; try { h = await (await fetch(BOT + '?' + new URLSearchParams(q))).json(); } catch (e) { throw Error(navigator.onLine === false ? 'Anda sedang offline.' : 'Galeri belum bisa dibuka. Coba lagi sebentar.'); }
    if (h.galat) throw Error(h.galat); return h;
  }
  const simpanan = async () => { try { return await caches.open(CACHE); } catch (e) { return null; } }, alamat = n => 'galeri-umum/' + n;
  /** Yang disimpan di browser dibatasi, supaya tidak memenuhi HP pengunjung. Yang paling lama dibuang dulu. */
  async function ingat(n, b) { const c = await simpanan(); if (!c) return; try { await c.put(alamat(n), new Response(b, { headers: { 'Content-Type': b.type } })); const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - 150))) await c.delete(x); } catch (e) { /* penyimpanan penuh */ } }
  async function dariCache(n) { const c = await simpanan(), r = c && await c.match(alamat(n)); return r ? r.blob() : null; }
  const keBlob = (q, type) => new Blob(q.map(s => Uint8Array.from(atob(s), z => z.charCodeAt(0))), { type });
  const berkas = new Map(); // 'id/ke' → janji blob
  function ambil(x, ke, lapor = () => {}) {
    const n = `${x.id}/${ke}`; if (!berkas.has(n)) berkas.set(n, (async () => {
      const ada = await dariCache(n); if (ada) return ada; const q = [], total = x.ukuran[ke];
      for (let p = 0; p < total; p += POTONG) { lapor(Math.max(8, 100 * p / total)); q.push((await bot({ galeri: 'isi', id: x.id, ke, dari: p })).isi); }
      const b = keBlob(q, x.jenis === 'video' ? 'video/mp4' : 'image/jpeg'); await ingat(n, b); return b;
    })().catch(e => { berkas.delete(n); throw e; })); return berkas.get(n);
  }
  /** Gambar kecil dikumpulkan sebentar lalu diminta sekaligus, paling banyak 12 per permintaan. */
  const sampul = new Map(), antre = new Set(); let tundaSampul = 0;
  const pasangSampul = id => document.querySelectorAll(`img[data-sampul="${id}"]:not([src])`).forEach(g => { g.src = sampul.get(id); });
  async function mintaSampul(id) {
    if (sampul.get(id)) return pasangSampul(id); if (sampul.has(id)) return; sampul.set(id, ''); const b = await dariCache(id + '/kecil'); if (b) { sampul.set(id, URL.createObjectURL(b)); return pasangSampul(id); }
    antre.add(id); clearTimeout(tundaSampul); tundaSampul = setTimeout(async () => { const q = [...antre]; antre.clear(); for (let i = 0; i < q.length; i += 12) { const k = q.slice(i, i + 12); try { const h = (await bot({ galeri: 'sampul', id: k.join(',') })).sampul; for (const [n, s] of Object.entries(h)) { const z = keBlob([s.split(',')[1]], 'image/jpeg'); sampul.set(n, URL.createObjectURL(z)); pasangSampul(n); ingat(n + '/kecil', z); } } catch (e) { k.forEach(n => sampul.delete(n)); } } }, 60);
  }
  const lihatSampul = new IntersectionObserver(q => q.forEach(e => { if (e.isIntersecting) { lihatSampul.unobserve(e.target); mintaSampul(e.target.dataset.sampul); } }), { rootMargin: '400px' });
  const pantauSampul = el => el.querySelectorAll('img[data-sampul]:not([src])').forEach(g => (sampul.get(g.dataset.sampul) ? pasangSampul(g.dataset.sampul) : lihatSampul.observe(g)));

  // ---------- Halaman profil ----------
  const hampa = (ikon, judul, teks, tombol = '') => `<div class="hampa"><span>${ikon}</span><h2>${judul}</h2><p>${teks}</p>${tombol}</div>`;
  function gambar() {
    const q = tampil(), semua = isi || [], video = semua.filter(TAB.reels).length, el = $('#isi');
    $('#angka').innerHTML = isi ? [[semua.length, 'postingan'], [video, 'video'], [semua.length - video, 'gambar']].map(([n, s]) => `<li><b>${n}</b> ${s}</li>`).join('') : '';
    document.querySelectorAll('.tab [data-nilai]').forEach(b => b.setAttribute('aria-selected', !tagar && b.dataset.nilai === tab)); document.querySelectorAll('.samping [data-nilai]').forEach(b => (b.dataset.nilai === (tab === 'reels' ? 'reels' : 'semua') ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    const kepala = tagar ? `<div class="saring"><h2>${aman(tagar)}</h2><button type="button" class="tombol" style="flex:none" data-aksi="tab" data-nilai="semua">Lihat semua</button></div>` : '';
    if (!isi) el.innerHTML = galat ? hampa(I.kamera, 'Belum bisa dibuka', aman(galat), '<button type="button" class="tombol biru" data-aksi="muat">Coba lagi</button>') : `<div class="grid" aria-busy="true" aria-label="Memuat">${'<div class="petak rangka"></div>'.repeat(9)}</div>`;
    else el.innerHTML = kepala + (q.length ? `<div class="grid ${tab === 'reels' && !tagar ? 'reels' : ''}">${q.map(x => `<button type="button" class="petak" data-aksi="buka" data-id="${aman(x.id)}" aria-label="${x.jenis === 'video' ? 'Video' : 'Gambar'}: ${aman(x.nama)}"><img data-sampul="${aman(x.id)}" alt="">${x.jenis === 'video' ? I.reels : x.ukuran.length > 1 ? I.tumpuk : ''}<span>${aman(x.nama)}</span></button>`).join('')}</div>` : tab === 'simpan' ? hampa(I.simpan, 'Simpan', 'Postingan yang Anda simpan muncul di sini, hanya di perangkat ini.') : hampa(I.kamera, 'Belum ada postingan', 'Kontennya akan tampil di sini begitu diterbitkan.'));
    pantauSampul(el);
  }
  async function muat() {
    galat = ''; if (!isi) gambar(); const lama = JSON.stringify(isi);
    try { const q = (await bot({ galeri: 'daftar' })).konten; if (!Array.isArray(q)) throw Error('Galeri belum bisa dibuka. Coba lagi sebentar.'); isi = q; catat('dk_galeri_daftar', isi); } catch (e) { galat = e.message; if (isi) kabar(galat); }
    if (JSON.stringify(isi) !== lama || !isi) gambar(); if (isi && kini() && !cari(kini())) { kabar('Postingan ini sudah tidak ada.'); history.replaceState(null, '', location.pathname); } sinkron();
  }

  // ---------- Postingan ----------
  const caption = s => aman(s).replace(/#[\p{L}\p{N}_]+/gu, t => `<button type="button" class="tag" data-aksi="tagar" data-nilai="${t.toLowerCase()}">${t}</button>`);
  const foto = '<img class="foto" src="ikon/ikon-192.png" alt="" width="32" height="32">';
  function kartu(x) {
    const n = x.ukuran.length, url = (x.tautan || {}).instagram, t = (k, nama, ikon) => `<button type="button" class="ikon ${k}" data-aksi="${k}" aria-pressed="${tanda[k].has(x.id)}" aria-label="${nama}">${ikon}</button>`, waktu = `<time datetime="${new Date(x.dibuat).toISOString()}">${sejak(x.dibuat)}</time>`;
    return `<article class="pos" data-id="${aman(x.id)}" data-ke="0" style="--r:${rasio(x)}"><header>${foto}<b>${AKUN}</b><button type="button" class="ikon" data-aksi="menu" aria-label="Pilihan lain">${I.lain}</button></header>
      <div class="media"><div class="rel">${x.ukuran.map((_, i) => `<figure data-ke="${i}">${i ? '' : `<img class="buram" data-sampul="${aman(x.id)}" alt="">`}</figure>`).join('')}</div>${n > 1 ? `<button type="button" class="panah kiri" data-aksi="geser" data-nilai="-1" aria-label="Slide sebelumnya" hidden>${I.kiri}</button><button type="button" class="panah kanan" data-aksi="geser" data-nilai="1" aria-label="Slide berikutnya">${I.kanan}</button><div class="titik">${x.ukuran.map((_, i) => `<i class="${i ? '' : 'kini'}"></i>`).join('')}</div><span class="ke">1/${n}</span>` : ''}${x.jenis === 'video' ? `<button type="button" class="bisu" data-aksi="bisu" aria-label="${bisu ? 'Nyalakan suara' : 'Matikan suara'}">${bisu ? I.bisu : I.bunyi}</button>` : ''}</div>
      <div class="aksi">${t('suka', 'Suka', I.hati)}${url ? `<a class="ikon" href="${aman(url)}" target="_blank" rel="noopener" aria-label="Komentar di Instagram">${I.komentar}</a>` : ''}<button type="button" class="ikon" data-aksi="bagikan" aria-label="Bagikan">${I.kirim}</button>${t('simpan', 'Simpan', I.simpan)}${waktu}</div>
      <div class="cap ${hp.matches && x.teks.length > 90 ? 'ringkas' : ''}">${foto}<div><p><b>${AKUN}</b> ${caption(x.teks || x.nama)}</p><button type="button" class="lagi" data-aksi="lagi">selengkapnya</button>${waktu}</div></div></article>`;
  }
  async function isiMedia(pos, ke) {
    const x = cari(pos.dataset.id), f = pos.querySelector(`figure[data-ke="${ke}"]`); if (!x || !f || f.dataset.st) return; f.dataset.st = 'muat'; f.querySelector('.ulang')?.remove();
    try {
      const b = await ambil(x, ke, p => f.style.setProperty('--p', p)); if (!f.isConnected) return; const el = document.createElement(x.jenis === 'video' ? 'video' : 'img'); el.src = URL.createObjectURL(b); alamatNyala.push(el.src);
      if (x.jenis === 'video') { Object.assign(el, { loop: true, playsInline: true, muted: bisu, tabIndex: 0 }); el.setAttribute('aria-label', x.nama); el.onplay = () => f.querySelector('.putar')?.remove(); el.onpause = () => { if (!f.querySelector('.putar')) f.insertAdjacentHTML('beforeend', I.putar); }; el.onloadeddata = () => f.querySelector('.buram')?.remove(); } else { el.alt = `${x.nama}, slide ${ke + 1}`; el.onload = () => f.querySelector('.buram')?.remove(); }
      f.append(el); f.dataset.st = 'siap'; if (pos.dataset.nyala) putar(pos);
    } catch (e) { delete f.dataset.st; if (f.isConnected) f.insertAdjacentHTML('beforeend', `<button type="button" class="ulang" data-aksi="ulang" data-nilai="${ke}">${aman(e.message)}<br>Coba lagi</button>`); }
  }
  /** Browser boleh menolak video bersuara yang mulai sendiri. Kalau ditolak, diputar tanpa suara. */
  function putar(pos) { const v = pos.querySelector('video'); if (v) v.play().catch(e => { if (e.name !== 'NotAllowedError') return; if (!v.muted) { setelBisu(true); v.play().catch(() => v.onpause()); } else v.onpause(); }); }
  function setelBisu(v) { bisu = v; d.querySelectorAll('video').forEach(z => { z.muted = v; }); d.querySelectorAll('.bisu').forEach(b => { b.innerHTML = v ? I.bisu : I.bunyi; b.setAttribute('aria-label', v ? 'Nyalakan suara' : 'Matikan suara'); }); }
  const nyala = pos => { pos.dataset.nyala = '1'; const ke = +pos.dataset.ke; isiMedia(pos, ke).then(() => isiMedia(pos, ke + 1)); putar(pos); }, mati = pos => { delete pos.dataset.nyala; clearTimeout(pos.tunda); pos.querySelectorAll('video').forEach(v => v.pause()); };
  let alamatNyala = [], pantau = null, dibuka = '';
  function sinkron() {
    const id = kini(), x = cari(id); if (!x) { if (d.open) d.close(); return; } const q = tampil(), feed = hp.matches;
    if (d.open && dibuka === id) return; if (!d.open) bisu = feed; bersih(); dibuka = id; d.className = feed && tab === 'reels' && !tagar ? 'reels' : '';
    const i = q.findIndex(z => z.id === id);
    if (feed) {
      d.innerHTML = `<div class="bar"><button type="button" class="ikon" data-aksi="tutup" aria-label="Kembali">${I.kiri}</button><b>${d.className ? 'Reels' : 'Postingan'}</b></div><div class="daftar">${(i < 0 ? [x] : q).map(kartu).join('')}</div>`;
      pantau = new IntersectionObserver(r => r.forEach(e => { const p = e.target; if (e.intersectionRatio >= .5) { clearTimeout(p.tunda); p.tunda = setTimeout(() => nyala(p), 200); } else mati(p); }), { root: d.querySelector('.daftar'), threshold: [0, .5] });
    } else d.innerHTML = `<button type="button" class="luar tutup" data-aksi="tutup" aria-label="Tutup">${I.tutup}</button>${i > 0 ? `<button type="button" class="luar lalu" data-aksi="pindah" data-nilai="${q[i - 1].id}" aria-label="Postingan sebelumnya">${I.kiri}</button>` : ''}${i >= 0 && i < q.length - 1 ? `<button type="button" class="luar lanjut" data-aksi="pindah" data-nilai="${q[i + 1].id}" aria-label="Postingan berikutnya">${I.kanan}</button>` : ''}<div class="daftar">${kartu(x)}</div>`;
    if (!d.open) d.showModal(); document.documentElement.style.overflow = 'hidden'; pantauSampul(d); d.querySelectorAll('.rel').forEach(r => r.addEventListener('scroll', () => geserKe(r), { passive: true }));
    const p = d.querySelector(`.pos[data-id="${id}"]`); if (feed) { d.querySelector('.daftar').scrollTop = p.offsetTop - d.querySelector('.daftar').offsetTop; d.querySelectorAll('.pos').forEach(z => pantau.observe(z)); } else nyala(p);
  }
  function geserKe(r) { const pos = r.closest('.pos'), ke = Math.round(r.scrollLeft / r.clientWidth), n = r.children.length; if (ke === +pos.dataset.ke) return; pos.dataset.ke = ke; pos.querySelectorAll('.titik i').forEach((t, i) => t.classList.toggle('kini', i === ke)); pos.querySelector('.ke').textContent = `${ke + 1}/${n}`; pos.querySelector('.panah.kiri').hidden = !ke; pos.querySelector('.panah.kanan').hidden = ke === n - 1; isiMedia(pos, ke).then(() => isiMedia(pos, ke + 1)); }
  function bersih() { if (pantau) pantau.disconnect(); pantau = null; d.querySelectorAll('.pos').forEach(mati); d.innerHTML = ''; alamatNyala.forEach(u => URL.revokeObjectURL(u)); alamatNyala = []; berkas.clear(); dibuka = ''; }
  const buka = id => { history.pushState(null, '', '#p=' + id); dari = true; sinkron(); }, tutup = () => { if (dari) { dari = false; history.back(); } else { history.replaceState(null, '', location.pathname); sinkron(); } };
  const pindah = id => { history.replaceState(null, '', '#p=' + id); sinkron(); };
  d.addEventListener('close', () => { bersih(); document.documentElement.style.overflow = ''; }); d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  addEventListener('popstate', () => { if (!kini()) dari = false; if (menu.open) menu.close(); sinkron(); }); hp.addEventListener('change', () => { if (d.open) { dibuka = ''; sinkron(); } });

  // ---------- Tombol ----------
  const tautan = id => location.origin + location.pathname + (id ? '#p=' + id : '');
  async function bagikan(judul, url) { if (navigator.share && matchMedia('(hover: none)').matches) { try { await navigator.share({ title: judul, url }); } catch (e) { /* dibatalkan */ } return; } await salin(url, 'Tautan disalin'); }
  async function salin(s, pesan) { try { await navigator.clipboard.writeText(s); kabar(pesan); } catch (e) { kabar('Browser ini tidak mengizinkan menyalin.'); } }
  function tandai(k, x, paksa) { const s = tanda[k]; if (s.has(x.id) && !paksa) s.delete(x.id); else s.add(x.id); catat('dk_galeri_' + k, [...s]); d.querySelectorAll(`.pos[data-id="${x.id}"] .${k}`).forEach(b => b.setAttribute('aria-pressed', s.has(x.id))); if (k === 'simpan' && tab === 'simpan') gambar(); }
  function sukai(pos, x) { tandai('suka', x, true); const m = pos.querySelector('.media'); m.querySelector('.hati')?.remove(); m.insertAdjacentHTML('beforeend', ik(HATI, ' class="hati"')); const h = m.querySelector('.hati'); h.onanimationend = () => h.remove(); }
  async function unduh(x, ke) { kabar('Menyiapkan unduhan…'); try { const b = await ambil(x, ke), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${x.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'konten'}${x.ukuran.length > 1 ? '-' + (ke + 1) : ''}.${x.jenis === 'video' ? 'mp4' : 'jpg'}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } catch (e) { kabar(e.message); } }
  const AKSI = {
    tab: v => { if (tab === v && !tagar && v !== 'semua') return; tab = v; tagar = ''; gambar(); }, tagar: v => { tagar = v; gambar(); tutup(); scrollTo(0, $('#isi').offsetTop - 60); }, muat, buka: (v, b) => buka(b.dataset.id), tutup, pindah,
    tema: () => { const g = document.documentElement.dataset.tema === 'gelap' ? 'terang' : 'gelap'; document.documentElement.dataset.tema = g; catat('dk_galeri_tema', g); }, 'bagikan-profil': () => bagikan('Dompet Keluarga', tautan()),
    suka: (v, b, x) => tandai('suka', x), simpan: (v, b, x) => tandai('simpan', x), bagikan: (v, b, x) => bagikan(x.nama, tautan(x.id)), bisu: () => setelBisu(!bisu), lagi: (v, b) => b.closest('.cap').classList.remove('ringkas'), ulang: (v, b) => isiMedia(b.closest('.pos'), +v),
    geser: (v, b) => { const r = b.closest('.media').querySelector('.rel'); r.scrollTo({ left: (+b.closest('.pos').dataset.ke + +v) * r.clientWidth, behavior: 'smooth' }); },
    menu: (v, b, x) => { const ke = b.closest('.pos').dataset.ke; menu.innerHTML = `<button type="button" data-aksi="m-caption">Salin caption dan hashtag</button><button type="button" data-aksi="m-tautan">Salin tautan</button><button type="button" data-aksi="m-unduh">Unduh ${x.jenis === 'video' ? 'video' : 'gambar ini'}</button>${Object.entries(x.tautan || {}).map(([k, u]) => `<a href="${aman(u)}" target="_blank" rel="noopener">Buka di ${aman({ youtube: 'YouTube', instagram: 'Instagram', threads: 'Threads', tiktok: 'TikTok' }[k] || k)}</a>`).join('')}<button type="button" data-aksi="m-batal">Batal</button>`; menu.dataset.id = x.id; menu.dataset.ke = ke; menu.showModal(); },
    'm-batal': () => menu.close(), 'm-caption': () => { const x = cari(menu.dataset.id); menu.close(); salin(x.teks, 'Caption dan hashtag disalin'); }, 'm-tautan': () => { menu.close(); salin(tautan(menu.dataset.id), 'Tautan disalin'); }, 'm-unduh': () => { menu.close(); unduh(cari(menu.dataset.id), +menu.dataset.ke); },
  };
  let ketuk = 0, tundaKetuk = 0;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-aksi]'), pos = e.target.closest('.pos'), x = pos && cari(pos.dataset.id); if (b) return AKSI[b.dataset.aksi](b.dataset.nilai, b, x); if (e.target === menu) return menu.close(); if (e.target.matches('#buka .daftar') && !hp.matches) return tutup();
    if (!x || !e.target.closest('.rel')) return; const v = pos.querySelector('video'); clearTimeout(tundaKetuk); if (e.timeStamp - ketuk < 300) { ketuk = 0; return sukai(pos, x); } ketuk = e.timeStamp; if (v) tundaKetuk = setTimeout(() => (v.paused ? putar(pos) : v.pause()), 300);
  });
  document.addEventListener('keydown', e => {
    if (!d.open || menu.open) return; if (e.key === ' ' && e.target.tagName === 'VIDEO') { e.preventDefault(); return e.target.paused ? e.target.play() : e.target.pause(); } const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!n || hp.matches) return;
    const g = d.querySelector(`.panah.${n < 0 ? 'kiri' : 'kanan'}:not([hidden])`), l = d.querySelector(n < 0 ? '.luar.lalu' : '.luar.lanjut'); if (g || l) { e.preventDefault(); (g || l).click(); }
  });
  document.documentElement.dataset.tema = baca('dk_galeri_tema', '') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang');
  gambar(); sinkron(); muat();
})();
