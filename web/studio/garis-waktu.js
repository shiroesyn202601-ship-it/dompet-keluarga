/**
 * Editor video: panel bahan di kiri dan garis waktu di bawah, ditata seperti aplikasi edit video pada umumnya.
 *   - Garis waktu memakai skala tetap (piksel per detik), jadi panjang klip = lamanya. Jalurnya: tulisan, adegan, suara, efek, musik.
 *   - Klip bisa digeser, ujungnya ditarik, dibelah di garis putih, dan dihapus. Semuanya hanya mengubah JSON cerita; waktunya dihitung ulang oleh perender.
 *   - al: alat dari studio.js. Yang bisa berganti (R, waktu, jam, ke) dibaca lewat al setiap kali dipakai.
 */
const GARIS_WAKTU = al => {
  const { $, $$, aman, I, P, KATALOG, huruf1, kabar } = al, ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), KEPALA = 44, bulat2 = v => +v.toFixed(2);
  const N = { latar: ik('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 5"/><circle cx="15.5" cy="8.5" r="1.3"/>'), tokoh: ik('<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>'), benda: ik('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'), layar: ik('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), teks: ik('<path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6"/>'), audio: ik('<path d="M9 18V6l11-2.5v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>'), transisi: ik('<path d="M4 5l8 7-8 7zM20 5l-8 7 8 7z"/>'), rapikan: ik('<path d="M4 20L15 9M13 5l1-2 1 2 2 1-2 1-1 2-1-2-2-1zM19 11l.7-1.6.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7z"/>'), belah: ik('<path d="M12 3v18M8 7H4v10h4M16 7h4v10h-4"/>'), efek: ik('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'), kecil: ik('<circle cx="11" cy="11" r="7"/><path d="M8 11h6M16 16l5 5"/>'), besar: ik('<circle cx="11" cy="11" r="7"/><path d="M8 11h6M11 8v6M16 16l5 5"/>'), cepat: ik('<path d="M4 17a8.5 8.5 0 1116 0M12 15l4-5"/><circle cx="12" cy="15.5" r="1.4"/>'), pas: ik('<path d="M3 5v14M21 5v14M7 12h10M9.5 9L6.5 12l3 3M14.5 9l3 3-3 3"/>') };

  // ---------- Panel bahan ----------
  const RAK = [['latar', 'Latar'], ['tokoh', 'Tokoh'], ['benda', 'Benda'], ['layar', 'Layar'], ['teks', 'Teks'], ['audio', 'Audio'], ['transisi', 'Transisi']]; let rak = 'latar', cari = '', bawaan = null, intip = null;
  const hidup = o => P.HIDUP.includes(o.jenis), objek = f => Object.entries(KATALOG.objek).filter(([, o]) => f(o)).map(([k, o]) => [k, o.judul || o.nama, [k, o.grup || '', ...(o.alias || [])]]);
  const ISI = { latar: () => Object.entries(KATALOG.latar).map(([k, l]) => [k, l.nama, [k, l.grup || '', ...(l.alias || [])]]), tokoh: () => objek(hidup), benda: () => objek(o => !hidup(o) && o.sumber !== 'layar'), layar: () => objek(o => o.sumber === 'layar') };
  const NAMATRANSISI = { potong: 'Langsung ganti', 'sapu-atas': 'Sapu ke atas', 'sapu-kiri': 'Sapu ke kiri', pudar: 'Pudar', zoom: 'Zoom', lingkaran: 'Lingkaran' };
  const kartu = (jenis, id, nama, kata = []) => `<button class="g-kartu" draggable="true" data-g-pakai="${jenis}:${aman(id)}" data-cari="${aman([nama, ...kata].join(' ').toLowerCase())}" title="${aman(nama)}"><canvas></canvas><span>${aman(nama)}</span></button>`;
  const bunyi = (jenis, id, ket) => `<div class="g-bunyi" data-cari="${aman((id + ' ' + jenis).replace(/-/g, ' '))}"><button class="ikon" data-contoh-${jenis}="${id}" title="Dengarkan" aria-label="Dengarkan ${huruf1(id)}">${I.main}</button><span>${huruf1(id)}<small>${ket}</small></span><button class="ikon" draggable="true" data-g-pakai="${jenis}:${id}" title="${jenis === 'musik' ? 'Pakai musik ini' : 'Tambah di garis putih'}" aria-label="${jenis === 'musik' ? 'Pakai musik' : 'Tambah efek'} ${huruf1(id)}">${I.tambah}</button></div>`;
  function gambarPanel() {
    const el = $('#bahan'); if (!el) return; if (intip) intip.disconnect(); const adaCari = !['teks', 'transisi'].includes(rak);
    el.innerHTML = `<nav class="g-rel" aria-label="Bahan">${RAK.map(([k, n]) => `<button data-g-rak="${k}" aria-pressed="${k === rak}">${N[k]}<span>${n}</span></button>`).join('')}</nav>${adaCari ? `<input class="isian kecil-isi" id="g-cari" type="search" placeholder="Cari ${rak}" aria-label="Cari ${rak}" value="${aman(cari)}">` : ''}<div class="g-isi">${
      ISI[rak] ? `<div class="g-kisi ${rak}">${ISI[rak]().map(x => kartu(rak === 'latar' ? 'latar' : 'objek', ...x)).join('')}</div>`
      : rak === 'teks' ? `<div class="g-teks">${[['atas', 'Judul di atas'], ['tengah', 'Tulisan besar'], ['bawah', 'Catatan di bawah']].map(([k, n]) => `<button draggable="true" class="l-${k}" data-g-pakai="teks:${k}"><b>${n}</b></button>`).join('')}</div><p class="muted">Tulisan muncul mulai dari garis putih. Isinya diubah di panel kanan.</p>`
      : rak === 'transisi' ? `<p class="muted">Perpindahan dari adegan yang dipilih ke adegan berikutnya.</p><div class="g-kisi transisi">${P.TRANSISI.map(k => kartu('transisi', k, NAMATRANSISI[k] || huruf1(k))).join('')}</div>`
      : `<h3>Musik</h3><div class="g-daftar">${P.MUSIK.filter(m => m !== 'tanpa').map(m => { const b = P.PUTARAN[m][0]; return bunyi('musik', m, b < 90 ? 'Pelan' : b < 115 ? 'Sedang' : 'Cepat'); }).join('')}</div><h3>Efek suara</h3><div class="g-daftar">${P.BUNYI.map(m => bunyi('efek', m, '')).join('')}</div>`}<p class="muted" id="g-hampa" hidden>Tidak ada yang cocok.</p></div>`;
    intip = new IntersectionObserver(q => q.forEach(x => { if (!x.isIntersecting) return; intip.unobserve(x.target); lukisKartu(x.target); }), { root: el.querySelector('.g-isi'), rootMargin: '200px' }); el.querySelectorAll('.g-kartu').forEach(k => intip.observe(k)); saring(); tandai();
  }
  function lukisKartu(k) { const [jenis, id] = k.dataset.gPakai.split(':'), c = k.firstChild; if (jenis === 'latar') al.cuplikLatar(c, { id, waktu: KATALOG.latar[id].waktu[0], warna: '#0e7c86' }); else if (jenis === 'objek') (rak === 'tokoh' ? al.cuplikUtuh : al.cuplikObjek)(c, id); else al.cuplikTransisi(c, id); }
  function saring() { const s = cari.trim().toLowerCase(), q = $$('#bahan [data-cari]'); q.forEach(k => (k.hidden = !k.dataset.cari.includes(s))); const h = $('#g-hampa'); if (h) h.hidden = !q.length || q.some(k => !k.hidden); }
  /** Menandai bahan yang sedang dipakai adegan ini. */
  let transisiKe = -1; function tandai() { const s = al.R && al.R.adegan[al.ke]; if (!s) return; if (rak === 'transisi' && transisiKe !== al.ke) { transisiKe = al.ke; $$('#bahan .g-kartu').forEach(lukisKartu); } const pakai = new Set(['latar:' + s.latar.id, ...s.objek.map(x => 'objek:' + x.objek), 'transisi:' + s.transisi_keluar.jenis, 'musik:' + al.R.musik.tema]); $$('#bahan [data-g-pakai]').forEach(b => b.setAttribute('aria-pressed', pakai.has(b.dataset.gPakai))); }
  /** Memasang bahan dari panel; di: { jam } atau { x, y } kalau ditarik ke garis waktu atau ke gambar. */
  function pakai(kode, di = {}) {
    const [jenis, id] = kode.split(':'); if (!al.R || al.tolak()) return kabar('Perbaiki dulu yang ditandai merah.'); if (di.jam !== undefined) al.loncat(di.jam); const i = al.ke, s = asli(i), u = jepit((al.jam - s.awal) * s.k, 0, s.d);
    if (jenis === 'latar') al.pasangLatar(id); else if (jenis === 'objek') al.tambahObjek(id, di);
    else if (jenis === 'transisi') { if (i === al.R.adegan.length - 1) return kabar('Ini adegan terakhir. Pilih adegan sebelumnya.'); al.ubahV(a => { a.transisi_keluar = { ...a.transisi_keluar, jenis: id }; }); }
    else if (jenis === 'musik') al.ubahV(() => { const m = al.J().musik = al.J().musik || {}; m.tema = id; });
    else if (jenis === 'teks') { al.ubahV(a => a.teks_layar.push({ teks: 'Tulisan baru', letak: di.y === undefined ? id : di.y < .38 ? 'atas' : di.y < .62 ? 'tengah' : 'bawah', mulai: bulat2(Math.min(u, Math.max(0, s.d - .8))) })); pilih('teks_layar', i, al.J().adegan[i].teks_layar.length - 1, true); }
    else if (jenis === 'efek') { al.ubahV(a => a.bunyi.push({ nama: id, detik: bulat2(u) })); pilih('bunyi', i, al.J().adegan[i].bunyi.length - 1); }
    tandai();
  }

  // ---------- Garis waktu ----------
  let zum = 0, tahan = 0, skala = 40, terpilih = null, menarik = false; // zum 0 = seluruh video terlihat
  const RAKLEBAR = () => Math.max(200, $('#trek').clientWidth - KEPALA - 22), hitungSkala = () => { const pas = RAKLEBAR() / Math.max(1, al.durasi); return tahan || pas * (Math.max(1, 260 / pas) ** zum); };
  const keX = j => j * skala, keJam = x => jepit(x / skala, 0, al.durasi - .01);
  const sama = (jenis, i, k) => !!terpilih && terpilih.jenis === jenis && terpilih.i === i && terpilih.k === k;
  const klip = (jenis, kelas, i, k, mulai, lama, isi, judul, tarik) => `<button class="klip ${kelas}" data-bagian="${jenis}" data-i="${i}" data-k="${k}" aria-pressed="${sama(jenis, i, k)}" style="left:${keX(mulai).toFixed(1)}px;width:${Math.max(6, keX(lama) - 2).toFixed(1)}px" title="${aman(judul)}">${isi}${tarik ? '<i class="tarik"></i>' : ''}</button>`;
  /** Waktu satu adegan sebelum dipercepat, seperti yang tertulis di JSON. Detik di garis waktu = detik ini dibagi k. */
  const asli = i => { const w = al.waktu[i]; return { awal: w.awal, k: w.k, d: w.d * w.k, dialog: w.dialog.map(q => q.map(v => v * w.k)) }; };
  const mulaiBunyi = (s, b) => { const q = s.dialog[b.dialog]; return q ? q[0] + (b.saat === 'selesai' ? q[1] : 0) : b.detik; };
  function lintasan() {
    const el = $('#trek'); if (!el || !al.R || !al.waktu.length) return; const R = al.R, W = al.waktu, ke = al.ke, geser = el.scrollLeft, turun = el.scrollTop; skala = hitungSkala(); if (terpilih && !((R.adegan[terpilih.i] || {})[terpilih.jenis] || [])[terpilih.k]) terpilih = null;
    const lebar = keX(al.durasi), jarak = [.5, 1, 2, 5, 10, 15, 30, 60].find(n => n * skala >= 52) || 60, baris = (kelas, ikon, nama, isi) => `<div class="g-baris ${kelas}"><span class="g-kepala" title="${nama}">${ikon}</span><div class="g-jalur" ${kelas === 'adegan' ? 'id="jalur-adegan"' : ''} style="width:${lebar}px" aria-label="${nama}">${isi}</div></div>`;
    const saatBunyi = (i, b) => W[i].awal + mulaiBunyi(asli(i), b) / W[i].k, semuaBunyi = R.adegan.flatMap((s, i) => s.bunyi.map(b => saatBunyi(i, b))), lebarBunyi = t => Math.max(26, Math.min(74, (Math.min(al.durasi, ...semuaBunyi.filter(x => x > t + .01)) - t) * skala)) / skala; // sampai efek berikutnya, supaya namanya terbaca
    el.innerHTML = `<div class="g-dalam" style="width:${lebar + KEPALA + 20}px"><div class="g-baris ruas"><span class="g-kepala"></span><div id="ruas" style="width:${lebar}px" role="slider" tabindex="0" aria-label="Posisi putar" aria-valuemin="0" aria-valuemax="${al.durasi.toFixed(1)}">${Array.from({ length: Math.floor(al.durasi / jarak) + 1 }, (_, n) => `<b style="left:${keX(n * jarak)}px">${jarak < 1 ? (n * jarak).toFixed(1).replace('.', ',') : al.menit(n * jarak)}</b>`).join('')}</div></div>
      ${baris('teks', N.teks, 'Tulisan', R.adegan.map((s, i) => s.teks_layar.map((x, k) => klip('teks_layar', 't', i, k, W[i].awal + x.mulai / W[i].k, Math.min(W[i].d - x.mulai / W[i].k, x.sampai_akhir ? 1e3 : x.durasi / W[i].k), `<span>${aman(x.teks)}</span>`, x.teks + '. Geser untuk memindahkan, tarik ujungnya untuk lamanya.', true)).join('')).join(''))}
      ${baris('adegan', N.latar, 'Adegan', R.adegan.map((s, i) => `<button class="klip v" draggable="true" data-klip="${i}" aria-pressed="${i === ke}" style="left:${keX(W[i].awal).toFixed(1)}px;width:${Math.max(8, keX(W[i].d) - 2).toFixed(1)}px" title="${aman(s.judul)}. Seret untuk mengubah urutan, tarik ujungnya untuk lamanya."><canvas></canvas><span>${aman(s.judul)}<small>${al.detik(W[i].d)} dtk${W[i].k === 1 ? '' : ` · ${al.kali(W[i].k)}`}</small></span><i class="tarik"></i></button>`).join('') + R.adegan.slice(0, -1).map((s, i) => `<button class="g-pindah" data-g-transisi="${i}" style="left:${keX(W[i + 1].awal).toFixed(1)}px" title="Perpindahan: ${NAMATRANSISI[s.transisi_keluar.jenis]}" aria-label="Perpindahan setelah ${aman(s.judul)}">${s.transisi_keluar.jenis === 'potong' ? I.tambah : N.transisi}</button>`).join('') + (R.closing ? `<button class="g-closing" data-g-closing style="left:${keX(al.akhir).toFixed(1)}px;width:${Math.max(8, keX(R.closing.d) - 2).toFixed(1)}px" title="Closing. Ganti atau lepas lewat tombol Closing.">Closing<small>${al.detik(R.closing.d)} dtk</small></button>` : ''))}
      ${baris('suara', I.suara, 'Suara', R.adegan.map((s, i) => s.dialog.map((q, k) => klip('dialog', al.klipJadi(q) ? 'n' : 'kurang', i, k, W[i].awal + W[i].dialog[k][0], W[i].dialog[k][1], `<canvas></canvas><span>${aman(q.ucap)}</span>`, `${al.namaPemeran(q.siapa)}: ${q.ucap}${al.klipJadi(q) ? '' : ' (belum ada suara)'}`)).join('')).join(''))}
      ${baris('efek', N.efek, 'Efek suara', R.adegan.map((s, i) => s.bunyi.map((b, k) => klip('bunyi', 'e', i, k, saatBunyi(i, b), lebarBunyi(saatBunyi(i, b)), `<span>${huruf1(b.nama)}</span>`, huruf1(b.nama) + '. Geser untuk memindahkan.')).join('')).join(''))}
      ${baris('musik', N.audio, 'Musik', `<button class="klip m" data-g-musik style="left:0;width:${lebar - 2}px"><span>${R.musik.tema === 'tanpa' ? 'Tanpa musik. Klik untuk memilih' : huruf1(R.musik.tema)}</span></button>`)}<div id="jarum"></div></div>`;
    el.scrollLeft = geser; el.scrollTop = turun; lukisGelombang(); lukisFilm(); const z = $('#g-zum'); if (z) z.value = zum;
  }
  function lukisGelombang() {
    $$('#trek [data-bagian=dialog]').forEach(b => { const q = al.R.adegan[b.dataset.i].dialog[b.dataset.k], o = al.klipJadi(q), c = b.firstChild; if (!o) return; const w = c.width = Math.max(4, Math.min(3000, b.offsetWidth)), h = c.height = 22, x = c.getContext('2d'), n = o.x.length, langkah = 3; x.fillStyle = 'rgba(255,211,128,.75)';
      for (let i = 0; i < w; i += langkah) { let m = 0; const a = Math.floor(i / w * n), z = Math.floor((i + langkah) / w * n), s = Math.max(1, Math.floor((z - a) / 40)); for (let j = a; j < z; j += s) m = Math.max(m, Math.abs(o.x[j])); const t = Math.max(1, Math.min(1, m * 1.5) * h); x.fillRect(i, (h - t) / 2, 2, t); } });
  }
  // Potongan gambar di klip adegan: digambar sedikit demi sedikit saat tidak sibuk, lalu diingat selama adegannya tidak berubah.
  const film = new Map(), filmLama = new Map(), besar = document.createElement('canvas'); let tundaFilm = 0; besar.width = 1080; besar.height = 1920;
  const kunciFilm = (s, d) => JSON.stringify([s.latar, s.kamera, s.objek, s.dialog.map(q => [q.siapa, q.ucap, q.emosi]), s.teks_layar, d.toFixed(1), al.R.gaya.takarir, al.R.gaya.huruf]);
  function lukisFilm() { pasangFilm(); clearTimeout(tundaFilm); tundaFilm = setTimeout(kerjaFilm, 90); }
  function pasangFilm() {
    $$('#jalur-adegan .klip').forEach((b, i) => { const s = al.R.adegan[i], baru = film.get(kunciFilm(s, al.waktu[i].d)), q = baru || filmLama.get(s.id), c = b.firstChild; if (baru) filmLama.set(s.id, baru); if (!q || !b.offsetWidth) return; const h = 56, l = h * 9 / 16, w = Math.min(4000, b.offsetWidth); c.width = w; c.height = h; const x = c.getContext('2d'); for (let a = 0; a < w; a += l) x.drawImage(q[Math.min(q.length - 1, Math.floor((a + l / 2) / w * q.length))], a, 0, l, h); });
  }
  function kerjaFilm() {
    if (!$('#trek') || !al.R) return; if (al.jalan || menarik) { tundaFilm = setTimeout(kerjaFilm, 300); return; } const i = al.R.adegan.findIndex((s, n) => al.waktu[n] && !film.has(kunciFilm(s, al.waktu[n].d))); if (i < 0) return pasangFilm();
    if (film.size > 150) film.clear(); const s = al.R.adegan[i], w = al.waktu[i], n = jepit(Math.ceil(w.d / 1.6), 1, 5), q = []; for (let k = 0; k < n; k++) { al.lukisDi(besar, w.awal + Math.max(w.d * (k + .5) / n, Math.min(.6, w.d * .9))); const c = document.createElement('canvas'); c.width = 64; c.height = 114; c.getContext('2d').drawImage(besar, 0, 0, 64, 114); q.push(c); }
    film.set(kunciFilm(s, w.d), q); pasangFilm(); tundaFilm = setTimeout(kerjaFilm, 15);
  }
  function jarum() { const j = $('#jarum'), el = $('#trek'); if (!j) return; const x = KEPALA + keX(al.jam); j.style.left = x + 'px'; if (al.jalan && (x > el.scrollLeft + el.clientWidth - 24 || x < el.scrollLeft + KEPALA)) el.scrollLeft = x - KEPALA - 60; }
  function aturZum(z, pusat) { const el = $('#trek'), j = pusat === undefined ? al.jam : pusat, lama = KEPALA + keX(j) - el.scrollLeft; zum = jepit(z, 0, 1); lintasan(); jarum(); el.scrollLeft = KEPALA + keX(j) - lama; }

  // ---------- Memilih, menggeser, membelah ----------
  const TAB = { dialog: 'dialog', teks_layar: 'adegan', bunyi: 'adegan' }, isian = { dialog: 'ucap', teks_layar: 'teks', bunyi: 'nama' };
  function pilih(jenis, i, k, tulis) { terpilih = { jenis, i, k }; al.bukaTab(i, TAB[jenis]); $$('#trek [data-bagian]').forEach(b => b.setAttribute('aria-pressed', sama(b.dataset.bagian, +b.dataset.i, +b.dataset.k))); const x = $(`#sifat [data-p="adegan.${i}.${jenis}.${k}.${isian[jenis]}"]`), kotak = x && x.closest('.kalimat, .baris-isi'); if (!kotak) return; kotak.dataset.kini = 1; kotak.scrollIntoView({ block: 'center' }); if (tulis) x.select(); }
  /** Menarik klip: JSON diubah sambil jalan, satu urungan untuk satu tarikan. Kalau tidak bergerak, dianggap klik. */
  function tarik(e, ubah, klik) {
    let mulai = false, dx = 0, bingkai = 0; const terap = () => { bingkai = 0; ubah(dx / skala); al.hitung(); };
    al.geserTerus(e, v => { dx = v.clientX - e.clientX; if (!mulai) { if (Math.abs(dx) < 4) return; mulai = menarik = true; tahan = skala; al.hentikan(); al.catat(); } if (!bingkai) bingkai = requestAnimationFrame(terap); }, () => { cancelAnimationFrame(bingkai); tahan = 0; menarik = false; if (!mulai) return klik(); ubah(dx / skala); al.simpan(); al.hitung(); al.panelVideo(); });
  }
  const lekat = (j, s) => (Math.abs(j / s.k + s.awal - al.jam) * skala < 7 ? (al.jam - s.awal) * s.k : j);
  /** Tekan tetikus di garis waktu. Mengembalikan true kalau sudah ditangani. */
  function tekan(e) {
    const w = e.target.closest('#trek'); if (!w || !al.R || e.button) return false; const b = e.target.closest('.klip'), ujung = e.target.classList.contains('tarik'); if (e.target.closest('.g-pindah, .g-kepala, [data-g-musik], [data-g-closing]')) return true;
    if (b && b.dataset.klip) { if (!ujung) return true; const i = +b.dataset.klip, { d: d0, k } = asli(i); e.preventDefault(); menarik = true; tarik(e, dt => { al.J().adegan[i].durasi = +Math.max(.5, Math.min(60, d0 + dt * k)).toFixed(1); }, () => {}); return true; }
    const kiri = $('#ruas').getBoundingClientRect().left; if (b) {
      const { bagian, i, k } = { bagian: b.dataset.bagian, i: +b.dataset.i, k: +b.dataset.k }, s = asli(i), seret = (ubah, klik) => tarik(e, dt => ubah(dt * s.k), klik), x = al.R.adegan[i][bagian][k], a = () => al.J().adegan[i][bagian][k], klik = () => { al.loncat(keJam(e.clientX - kiri)); pilih(bagian, i, k); };
      if (al.tolak()) return true; terpilih = { jenis: bagian, i, k };
      if (bagian === 'dialog') { const lalu = s.dialog[k - 1], jeda = s.dialog[k][0] - (lalu ? lalu[0] + lalu[1] : 0); seret(dt => { a().jeda_sebelum = bulat2(jepit(jeda + dt, 0, 5)); }, klik); }
      else if (bagian === 'bunyi') { const m = mulaiBunyi(s, x); seret(dt => { const o = a(); delete o.dialog; delete o.saat; o.detik = bulat2(jepit(lekat(m + dt, s), 0, s.d - .05)); }, klik); }
      else { const lama = x.sampai_akhir ? s.d - x.mulai : Math.min(x.durasi, s.d - x.mulai); seret(dt => { const o = a(); if (ujung) { const d = jepit(lama + dt, .3, s.d - x.mulai); if (d > s.d - x.mulai - .05) delete o.durasi; else o.durasi = bulat2(d); o.mulai = x.mulai; } else { o.mulai = bulat2(jepit(lekat(x.mulai + dt, s), 0, Math.max(0, s.d - (x.sampai_akhir ? .4 : lama)))); } }, klik); }
      return true;
    }
    const q = w.getBoundingClientRect(); if (e.clientX - q.left > w.clientWidth || e.clientY - q.top > w.clientHeight) return true; // batang gulir
    e.preventDefault(); const ke_ = v => al.loncat(keJam(v.clientX - $('#ruas').getBoundingClientRect().left), false); ke_(e); $('#ruas').focus({ preventScroll: true }); al.geserTerus(e, ke_, () => al.panelVideo()); return true;
  }
  /** Membelah adegan di garis putih: kalimat, tulisan, dan efek ikut ke bagiannya masing-masing. */
  function belah() {
    if (!al.R || al.tolak()) return kabar('Perbaiki dulu yang ditandai merah.'); const i = al.ke, s = al.R.adegan[i], w = asli(i), u = (al.jam - w.awal) * w.k; if (al.jam >= al.akhir) return kabar('Closing tidak bisa dibelah'); if (u < .3 || w.d - u < .3) return kabar('Letakkan garis putih di tengah adegan, lalu belah');
    let n = w.dialog.findIndex(([t0, d]) => t0 + d / 2 >= u); if (n < 0) n = s.dialog.length; if (!s.objek.length && !s.teks_layar.some(x => x.mulai < u) && !n || !s.objek.length && n === s.dialog.length && !s.teks_layar.some(x => x.sampai_akhir || x.mulai + x.durasi > u)) return kabar('Salah satu bagiannya akan kosong. Pindahkan garis putihnya.');
    al.ubahV(a => {
      al.pastikanObjek(s.objek.length - 1); const b = JSON.parse(JSON.stringify(a)), q = al.J().adegan; delete b.id; a.dialog.splice(n); b.dialog.splice(0, n); if (b.dialog.length) b.dialog[0].jeda_sebelum = bulat2(jepit(w.dialog[n][0] - u, 0, 5)); a.durasi = bulat2(u); b.durasi = bulat2(w.d - u); a.transisi_keluar = { jenis: 'potong' }; if (b.judul) b.judul += ' 2';
      a.objek.forEach(o => { delete o.keluar; }); b.objek.forEach((o, k) => { const sisa = (o.efek_mulai || 0) - u; if (sisa > 0) o.efek_mulai = bulat2(sisa); else { delete o.masuk; delete o.efek_mulai; } const x = s.objek[k], kata = x && s.dialog.slice(0, n).filter(z => z.siapa === x.siapa && !z.di_luar_layar).pop(); if (kata) o.emosi = kata.emosi; });
      a.teks_layar = a.teks_layar.filter((x, k) => { const t = s.teks_layar[k]; if (t.sampai_akhir || t.mulai + t.durasi > u) delete x.keluar; return t.mulai < u; }); b.teks_layar = b.teks_layar.flatMap((x, k) => { const t = s.teks_layar[k], habis = t.sampai_akhir ? 1e3 : t.mulai + t.durasi; if (habis <= u + .1) return []; const o = { ...x, mulai: bulat2(Math.max(0, t.mulai - u)) }; if (t.mulai < u && o.masuk) o.masuk = 'diam'; if (!t.sampai_akhir) o.durasi = bulat2(Math.max(.3, habis - Math.max(u, t.mulai))); return [o]; });
      const kiri = z => (al.R.adegan[i].dialog[z.dialog] ? z.dialog < n : (z.detik || 0) < u); a.bunyi = a.bunyi.filter(kiri); b.bunyi = b.bunyi.filter(z => !kiri(z)).map(z => (z.dialog === undefined ? { ...z, detik: bulat2(z.detik - u) } : { ...z, dialog: z.dialog - n })); q.splice(i + 1, 0, b);
    }, false); al.loncat(al.waktu[i + 1].awal + .02); al.panelVideo();
  }
  /** Menghapus klip yang dipilih; mengembalikan false kalau tidak ada klip terpilih (berarti adegannya). */
  function hapus() { if (!terpilih) return false; const { jenis, i, k } = terpilih; terpilih = null; if (i !== al.ke) al.keAdegan(i); al.hapusP(`adegan.${i}.${jenis}.${k}`); return true; }

  // ---------- Tinggi garis waktu ----------
  const TINGGI = 'dk_studio_garis'; let tinggi = 0; try { tinggi = +localStorage.getItem(TINGGI) || 0; } catch (e) { /* mode privat */ }
  function aturTinggi(v) { const s = $('.cc'); if (!s) return; if (v !== undefined) { tinggi = Math.round(jepit(v, 130, innerHeight * .6)); try { localStorage.setItem(TINGGI, tinggi); } catch (e) { /* mode privat */ } } s.style.setProperty('--garis', (tinggi ? Math.min(tinggi, innerHeight * .6) : jepit(innerHeight * .32 - (innerHeight < 760 ? 40 : 0), 165, 300)) + 'px'); al.ukurVideo(); }

  // ---------- Kerangka ----------
  const kerangka = pilihZona => `<div class="kerja cc"><section class="g-bahan" id="bahan" aria-label="Bahan"></section><section class="g-putar"><div class="panggung" id="pv"><div id="bv"><canvas id="vid" title="Geser tokoh atau benda untuk memindahkannya. Bisa juga dengan tombol panah."></canvas><div id="g-bingkai" hidden></div><div id="zona-gambar" hidden></div></div><div class="halangan" id="halangan" hidden></div><button class="ikon tombol-penuh" data-penuh title="Keluar dari layar penuh" aria-label="Keluar dari layar penuh">${I.penuh}</button></div>
    <div class="g-kendali"><span id="detik"></span><button class="ikon" id="main" title="Putar atau jeda (Spasi)"></button><div>${pilihZona}<button class="ikon" data-penuh title="Layar penuh (F)" aria-label="Layar penuh">${I.penuh}</button></div></div></section><aside class="sifat" id="sifat"></aside>
    <section class="g-bawah"><div id="g-bagi" role="separator" aria-orientation="horizontal" aria-label="Tinggi garis waktu" title="Tarik untuk mengubah tinggi" tabindex="0"></div><div class="g-alat"><button class="ikon" data-g="belah" title="Belah di garis putih (Ctrl+B)" aria-label="Belah di garis putih">${N.belah}</button><button class="ikon" data-adegan="hapus" title="Hapus yang dipilih (Delete)" aria-label="Hapus yang dipilih">${I.hapus}</button><button class="ikon" data-adegan="salin" title="Gandakan adegan" aria-label="Gandakan adegan">${I.salin}</button><button class="ikon" data-rapikan title="Rapikan letak tokoh dan benda di semua adegan" aria-label="Rapikan letak tokoh dan benda">${N.rapikan}</button><button class="btn kecil-btn" data-adegan="tambah">${I.tambah}Adegan</button><button class="btn kecil-btn" data-kecepatan="semua" title="Percepat atau perlambat seluruh video atau satu adegan">${N.cepat}Kecepatan</button><button class="btn kecil-btn" data-pilih-closing title="Slide promosi di akhir video"></button><button class="btn kecil-btn" id="semua-suara"></button><span id="g-panjang"></span><button class="ikon" data-g="pas" title="Tampilkan seluruh video" aria-label="Tampilkan seluruh video">${N.pas}</button><button class="ikon" data-g="kecil" title="Perkecil" aria-label="Perkecil garis waktu">${N.kecil}</button><input type="range" id="g-zum" min="0" max="1" step=".01" value="0" aria-label="Besar garis waktu"><button class="ikon" data-g="besar" title="Perbesar" aria-label="Perbesar garis waktu">${N.besar}</button></div><div class="trek" id="trek"></div></section></div>`;
  /** Bidang objek ke-k di layar (1080 x 1920), menurut gambar terakhir: [kiri, atas, kanan, bawah]. */
  function kotak(k) {
    const s = al.R.adegan[al.ke], x = s.objek[k], m = al.jejak(s.id, x.siapa); if (!m) return null; const [bx, by, bw, bh] = GERAKAN.bidangVideo(x.objek, x.gerak, x.sudut) || al.ukurBenda(x.objek), q = [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
    return [Math.min(...q.map(z => z[0])), Math.min(...q.map(z => z[1])), Math.max(...q.map(z => z[0])), Math.max(...q.map(z => z[1]))];
  }
  /** Objek di titik (x, y): yang sedang dipilih didahulukan, lalu yang paling depan. Benda kecil di depan tokoh besar tetap bisa diambil. -1 kalau tidak ada. */
  function diTitik(x, y) {
    const s = al.R.adegan[al.ke], ada = PERENDER.urut(s).map(z => s.objek.indexOf(z)).reverse().map(k => { const q = kotak(k), r = k === al.pilihan ? 24 : 0; return { k, luas: q && (q[2] - q[0]) * (q[3] - q[1]), kena: q && x >= q[0] - r && x <= q[2] + r && y >= q[1] - r && y <= q[3] + r }; }).filter(z => z.kena); if (!ada.length) return -1;
    const utama = (al.tab === 'tokoh' && ada.find(z => z.k === al.pilihan)) || ada[0], kecil = ada.reduce((a, b) => (b.luas < a.luas ? b : a)); return (kecil.luas < utama.luas / 2 ? kecil : utama).k;
  }
  /** Bingkai di sekeliling tokoh atau benda yang dipilih; titik sudutnya untuk mengubah ukuran. */
  function bingkai() {
    const el = $('#g-bingkai'); if (!el) return; const s = al.R && al.R.adegan[al.ke], x = s && s.objek[al.pilihan], q = x && kotak(al.pilihan); el.hidden = al.jalan || al.tab !== 'tokoh' || !q || al.adeganDi(al.jam) !== al.ke || al.jam >= al.akhir; if (el.hidden) return; const [kiri, atas, kanan, bawah] = q, m = al.jejak(s.id, x.siapa);
    el.style.cssText = `left:${kiri / 10.8}%;top:${atas / 19.2}%;width:${(kanan - kiri) / 10.8}%;height:${(bawah - atas) / 19.2}%`; if (!el.firstChild) el.innerHTML = '<i class="nw"></i><i class="ne"></i><i class="sw"></i><i class="se"></i>'; el.dataset.x = m.e; el.dataset.y = m.f; el.classList.toggle('terkunci', !!x.dipegang);
  }
  function ubahUkuran(e) {
    const el = $('#g-bingkai'), c = $('#vid').getBoundingClientRect(), px = c.left + el.dataset.x / 1080 * c.width, py = c.top + el.dataset.y / 1920 * c.height, r0 = Math.max(12, Math.hypot(e.clientX - px, e.clientY - py)), k = al.pilihan, u0 = al.R.adegan[al.ke].objek[k].ukuran; let mulai = false; e.preventDefault();
    al.geserTerus(e, v => { if (!mulai) { mulai = true; al.catat(); al.pastikanObjek(k); } al.J().adegan[al.ke].objek[k].ukuran = bulat2(jepit(u0 * Math.hypot(v.clientX - px, v.clientY - py) / r0, .3, 2.5)); menarik = true; al.hitung(); }, () => { menarik = false; if (mulai) { al.simpan(); al.panelVideo(); } });
  }

  // ---------- Kejadian ----------
  function klik(d, e) {
    if (d.gRak) { rak = d.gRak; cari = ''; gambarPanel(); return true; } if (d.gPakai) { pakai(d.gPakai); return true; } if (d.gTransisi !== undefined) { rak = 'transisi'; al.keAdegan(+d.gTransisi); gambarPanel(); return true; } if ('gClosing' in d) { al.loncat(al.akhir + Math.min(1.5, al.R.closing.d * .8)); return true; } if ('gMusik' in d) { rak = 'audio'; gambarPanel(); al.bukaTab(al.ke, 'suara'); return true; }
    if (d.g) { if (d.g === 'belah') belah(); else aturZum(d.g === 'pas' ? 0 : zum + (d.g === 'besar' ? .12 : -.12)); return true; } if (d.bagian) { if (!e.detail) pilih(d.bagian, +d.i, +d.k); return true; } return false;
  }
  document.addEventListener('input', e => { if (e.target.id === 'g-cari') { cari = e.target.value; saring(); } if (e.target.id === 'g-zum') aturZum(+e.target.value); });
  // Dua jari di garis waktu memperbesar, seperti di aplikasi edit video di HP
  let cubit = null; const jarak = e => Math.max(20, Math.abs(e.touches[0].clientX - e.touches[1].clientX)), cubitan = e => { if (e.touches.length !== 2 || !e.target.closest('#trek') || !al.R) { cubit = null; return; } if (e.cancelable) e.preventDefault(); const d = jarak(e); if (!cubit) { dispatchEvent(new PointerEvent('pointercancel')); cubit = { d, zum }; return; } aturZum(cubit.zum + Math.log(d / cubit.d) * .45, keJam((e.touches[0].clientX + e.touches[1].clientX) / 2 - $('#ruas').getBoundingClientRect().left)); };
  document.addEventListener('touchstart', cubitan, { passive: false }); document.addEventListener('touchmove', e => { if (e.touches.length === 2) cubitan(e); }, { passive: false }); document.addEventListener('touchend', () => { cubit = null; });
  document.addEventListener('wheel', e => { if (!e.ctrlKey || !e.target.closest || !e.target.closest('#trek') || !al.R) return; e.preventDefault(); aturZum(zum - Math.sign(e.deltaY) * .06, keJam(e.clientX - $('#ruas').getBoundingClientRect().left)); }, { passive: false });
  document.addEventListener('pointerdown', e => { if (e.target.id === 'g-bagi') { e.preventDefault(); const y = e.clientY, h = $('.g-bawah').offsetHeight; al.geserTerus(e, v => aturTinggi(h + y - v.clientY), () => {}); } else if (e.target.closest('#g-bingkai i') && !al.tolak()) ubahUkuran(e); });
  document.addEventListener('keydown', e => { if (e.target.id !== 'g-bagi' || !['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault(); aturTinggi($('.g-bawah').offsetHeight + (e.key === 'ArrowUp' ? 20 : -20)); });
  document.addEventListener('dragstart', e => { const b = e.target.closest && e.target.closest('[data-g-pakai]'); if (menarik) return e.preventDefault(); bawaan = b ? b.dataset.gPakai : null; if (b) { e.dataTransfer.setData('text/plain', bawaan); e.dataTransfer.effectAllowed = 'copy'; } });
  const sasaran = e => bawaan && e.target.closest && e.target.closest('#trek, #bv'); document.addEventListener('dragend', () => { bawaan = null; $$('.g-tuju').forEach(x => x.classList.remove('g-tuju')); });
  document.addEventListener('dragover', e => { const k = sasaran(e); $$('.g-tuju').forEach(x => x !== k && x.classList.remove('g-tuju')); if (k) { e.preventDefault(); k.classList.add('g-tuju'); if (k.id === 'trek' && al.R) $('#jarum').style.left = KEPALA + keX(keJam(e.clientX - $('#ruas').getBoundingClientRect().left)) + 'px'; } });
  document.addEventListener('drop', e => { const k = sasaran(e); if (!k) return; e.preventDefault(); const b = bawaan, c = k.getBoundingClientRect(); bawaan = null; k.classList.remove('g-tuju'); pakai(b, k.id === 'trek' ? { jam: keJam(e.clientX - $('#ruas').getBoundingClientRect().left) } : { x: (e.clientX - c.left) / c.width, y: (e.clientY - c.top) / c.height }); });
  return { kerangka, gambarPanel, lintasan, jarum, bingkai, diTitik, tandai, tekan, klik, belah, hapus, keJam, aturTinggi, lepas: () => { terpilih = null; }, awal: () => { filmLama.clear(); terpilih = null; zum = 0; cari = ''; }, menarik: () => menarik };
};
