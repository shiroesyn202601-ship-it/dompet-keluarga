/**
 * Garis waktu closing, di bawah lembar desain seperti di Canva: lama tampil, suara tagline, lalu efek suara dari pustaka.
 *   - Efek suara boleh banyak dan ditaruh di detik mana saja. Yang bertumpuk turun ke jalur berikutnya sendiri.
 *   - Suara bisa digeser mulainya dan dipotong dari kedua ujungnya. Rekamannya tetap utuh; yang disimpan hanya batasnya (isi.suara.potong), jadi bisa dikembalikan.
 *   - Memutar dan menggeser jarum memperlihatkan closing persis seperti di akhir video, di atas lembar desain.
 * al.suara(): { utuh: { x, d }, a, b (batas potongan, detik di dalam utuh), mulai } atau null. al.ubah(f): satu langkah urung, f mengubah isi closing.
 */
const GARIS_CLOSING = al => {
  const { $, I, detik } = al, KIRI = 30, jepit = (v, a, b) => Math.min(b, Math.max(a, v)), bulat = v => Math.round(v * 100) / 100, IKON = { video: I.konten, suara: I.suara, efek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>' }, JALUR_MAKS = 4;
  let jam = 0, jalan = 0, tahan = 0, campur = null, sr = null, kini = -1, lajurTahan = null, bawa = '', efekTerukur = '', dipegang = false, tertunda = false;
  const ada = () => !!$('.gc'), lebar = () => Math.max(120, $('.gc-lajur').clientWidth - KIRI - 14);
  const skala = d => tahan || lebar() / Math.max(3, d * 1.1);
  function gambar(el = $('#e-strip')) {
    if (!el) return; if (!el.querySelector('.gc')) { el.innerHTML = `<div class="gc"><div class="gc-alat"><button class="btn utama kecil-btn" data-cl-putar></button><span class="gc-jam"></span><span class="gc-sela"></span><button class="btn kecil-btn" data-gc="ganda" hidden>${I.salin}Gandakan</button><button class="btn kecil-btn" data-gc="hapus" hidden>${I.hapus}Hapus</button><button class="btn kecil-btn" data-gc="jeda" hidden></button><button class="btn kecil-btn" data-gc="utuh" hidden>${I.urung}Kembalikan potongan</button></div><div class="gc-lajur"></div></div>`; lebarLalu = lebar(); amati.disconnect(); amati.observe(el.querySelector('.gc-lajur')); }
    sr = al.susun(); campur = null; const c = sr.r.closing, s = al.suara(), k = skala(c.d), x = t => KIRI + t * k, jeda = s ? al.jeda(s) : 0, tb = el.querySelector('[data-gc=jeda]'), efek = c.bunyi.map(([di, nama]) => { const r = al.rekamanEfek(nama); return { di, nama, d: Math.min(r ? r.length / 48000 : .6, Math.max(.05, c.d - di)) }; }), lj = jalur(efek, k); if (kini >= efek.length) kini = -1; ukurEfek(efek);
    el.querySelectorAll('[data-gc=ganda], [data-gc=hapus]').forEach(b => { b.hidden = kini < 0; b.setAttribute('aria-label', `${b.dataset.gc === 'hapus' ? 'Hapus' : 'Gandakan'} suara ${kini < 0 ? '' : al.namaEfek(efek[kini].nama)}`); }); tb.hidden = jeda < .15 || kini >= 0; tb.textContent = `Buang jeda awal ${detik(jeda)} detik`; el.querySelector('[data-gc=utuh]').hidden = !s || kini >= 0 || (s.a < .01 && s.b > s.utuh.d - .01);
    const klip = (j, a, d, isi, nama, tepi = '') => `<div class="gc-klip ${j}" data-gc-klip="${j}" tabindex="0" role="group" aria-label="${nama}" style="left:${x(a)}px;width:${Math.max(10, d * k)}px">${isi}${tepi}</div>`, pegang = (s, n) => `<b data-gc-tepi="${s}" title="${n}"></b>`, langkah = k > 46 ? 1 : 2;
    el.querySelector('.gc-lajur').innerHTML = `<div class="gc-skala">${Array.from({ length: Math.floor(lebar() / k / langkah) + 1 }, (_, i) => `<span style="left:${x(i * langkah)}px">${i * langkah}</span>`).join('')}</div>
      <div class="gc-baris"><i>${IKON.video}</i>${klip('video', 0, c.d, `<span>Closing ${detik(c.d)} dtk</span>`, 'Lama tampil', pegang('kanan', 'Tarik untuk mengatur lama tampil'))}</div>
      <div class="gc-baris"><i>${IKON.suara}</i>${s ? `<canvas class="gc-hantu" style="left:${x(s.mulai - s.a)}px;width:${s.utuh.d * k}px"></canvas>${klip('suara', s.mulai, s.b - s.a, '', 'Suara tagline', pegang('kiri', 'Tarik untuk memotong awal') + pegang('kanan', 'Tarik untuk memotong akhir'))}` : '<small>Belum ada suara. Buat atau unggah di menu Closing.</small>'}</div>
      ${efek.length ? Array.from({ length: Math.max(...lj) + 1 }, (_, n) => `<div class="gc-baris efek"><i>${n ? '' : IKON.efek}</i>${efek.map((b, i) => (lj[i] !== n ? '' : `<div class="gc-klip efek" data-gc-klip="efek" data-i="${i}" tabindex="0" role="group" aria-label="Efek ${al.namaEfek(b.nama)}, detik ${detik(b.di)}" aria-current="${i === kini}" title="${al.namaEfek(b.nama)}" style="left:${x(b.di)}px;width:${lebarEfek(b, k)}px"><u style="width:${b.d * k}px"></u><span>${al.namaEfek(b.nama)}</span></div>`)).join('')}</div>`).join('') : `<div class="gc-baris efek"><i>${IKON.efek}</i><button type="button" class="gc-kosong" data-e="panel:suara">${I.tambah}Tambah efek suara dari pustaka</button></div>`}<div class="gc-jarum"></div>`;
    if (s) gelombang(el.querySelector('.gc-hantu'), s); jarum();
  }
  /** Klip yang sangat pendek tetap dibuat cukup lebar untuk dibaca dan dipegang; u = lama bunyinya yang sebenarnya. */
  const lebarEfek = (b, k) => Math.max(b.d * k, 24 + al.namaEfek(b.nama).length * 7.6);
  /** Jalur tiap efek: yang pertama masih kosong di detik itu. Selama digeser jalurnya ditahan, supaya klip lain tidak melompat. */
  function jalur(efek, k) { if (lajurTahan && lajurTahan.length === efek.length) return lajurTahan; const isi = []; return efek.map(b => { const a = b.di * k, z = a + lebarEfek(b, k); let n = isi.findIndex(q => q.every(([c, d]) => z + 2 <= c || a >= d + 2)); if (n < 0) n = isi.length < JALUR_MAKS ? isi.length : JALUR_MAKS - 1; (isi[n] = isi[n] || []).push([a, z]); return n; }); }
  /** Lama efek baru diketahui setelah rekamannya dimuat; garis waktunya digambar ulang sekali sesudahnya. */
  async function ukurEfek(efek) { const q = [...new Set(efek.map(b => b.nama))].filter(n => !al.rekamanEfek(n)), s = q.join(); if (!q.length || efekTerukur === s) return; efekTerukur = s; await al.muatEfek(q); efekTerukur = ''; if (dipegang) { tertunda = true; return; } if (ada() && q.some(n => al.rekamanEfek(n))) { const f = document.activeElement, di = f && f.matches('[data-gc-klip]'); gambar(); if (di) pilih(f.dataset.gcKlip); } }
  // Di HP jalurnya disembunyikan selama panel terbuka, jadi digambar ulang begitu lebarnya berubah
  let lebarLalu = 0, tinggiLalu = 0; const amati = new ResizeObserver(() => { const t = ada() ? $('.gc').offsetHeight : 0; if (t && t !== tinggiLalu) { tinggiLalu = t; al.ukur(); const l = $('.gc-layar'); if (l) lihat(); } if (ada() && !tahan && lebar() !== lebarLalu) { lebarLalu = lebar(); gambar(); } });
  function gelombang(c, { utuh, a, b }) {
    const w = Math.round(c.clientWidth), h = c.clientHeight || 30, r = Math.min(2, devicePixelRatio || 1); if (!w) return; c.width = w * r; c.height = h * r; const p = c.getContext('2d'), n = Math.floor(w / 3), m = Math.max(1, Math.floor(utuh.x.length / n)); p.scale(r, r); p.fillStyle = '#fff';
    let puncak = .01; const q = Array.from({ length: n }, (_, i) => { let v = 0; for (let j = i * m; j < (i + 1) * m; j += 8) v = Math.max(v, Math.abs(utuh.x[j] || 0)); puncak = Math.max(puncak, v); return v; });
    q.forEach((v, i) => { const t = i / n * utuh.d; p.globalAlpha = t >= a && t <= b ? .95 : .28; const y = Math.max(2, v / puncak * (h - 8)); p.fillRect(i * 3, (h - y) / 2, 2, y); });
  }
  function jarum() { const j = $('.gc-jarum'), d = sr.r.closing.d; if (!j) return; j.style.left = KIRI + jam * skala(d) + 'px'; $('.gc-jam').textContent = `${detik(jam)} / ${detik(d)} detik`; const b = $('.gc [data-cl-putar]'), isi = (jalan ? I.jeda : I.main) + (jalan ? 'Jeda' : 'Putar video'); if (b.dataset.isi !== String(!!jalan)) { b.dataset.isi = String(!!jalan); b.innerHTML = isi; } }

  // ---------- Pratinjau di atas lembar ----------
  function lihat() {
    let l = $('.gc-layar'); if (!l) { l = document.createElement('div'); l.className = 'gc-layar'; l.title = 'Ketuk untuk kembali menyunting'; l.innerHTML = '<canvas class="cl-video" width="1080" height="1920"></canvas>'; $('.e-meja').append(l); } const g = $('#e-gulung'); l.style.top = '0px'; l.style.height = g.offsetTop + g.offsetHeight + 'px'; al.lukis(l.firstChild, sr.r.closing, Math.min(jam, sr.r.closing.d - .001));
  }
  function berhenti() { if (!jalan) return; jalan = 0; al.hentikan(); if (ada()) jarum(); }
  function tutup() { berhenti(); const l = $('.gc-layar'); if (l) l.remove(); }
  async function putar() {
    if (jalan) return berhenti(); al.hentikan(); gambar(); const n = jalan = performance.now() + Math.random(), d = sr.r.closing.d, kini = sr; if (jam > d - .05) jam = 0; const dari = jam; lihat(); jarum();
    try { campur = campur || await al.campurkan(kini); } catch (e) { al.kabar(e.message); } if (jalan !== n || !ada()) return; const x = campur && campur.subarray(Math.round(dari * 48000)); if (x && x.length) al.mainKlip(x); const awal = performance.now();
    requestAnimationFrame(function maju(w) { if (jalan !== n) return; if (!ada()) { jalan = 0; return al.hentikan(); } jam = dari + Math.max(0, w - awal) / 1000; if (jam >= d) { jam = 0; return tutup(), jarum(); } lihat(); jarum(); requestAnimationFrame(maju); });
  }

  // ---------- Menggeser dan memotong ----------
  /** Satu perubahan pada klip j. tepi: 'kiri', 'kanan', atau '' (geser semuanya). dt: detik sejak mulai ditarik. */
  function ubahKlip(isi, j, tepi, dt, awal) {
    if (j === 'video') { isi.durasi = bulat(jepit(awal.d + dt, Math.max(1, awal.s ? awal.s.mulai + awal.s.b - awal.s.a + .1 : 0), 15)); isi.pas = true; return; }
    if (j === 'efek') { const q = al.efek(isi); if (q[kini]) { q[kini].di = bulat(jepit(awal.efek + dt, 0, Math.max(0, awal.d - .1))); al.aturEfek(isi, q); } return; }
    const { a, b, mulai, utuh } = awal.s; if (!tepi) return al.aturSuara(isi, { mulai: jepit(mulai + dt, 0, 10) });
    if (tepi === 'kiri') { const z = jepit(a + dt, Math.max(0, a - mulai), b - .2); al.aturSuara(isi, { a: z, b, mulai: mulai + z - a }); } else al.aturSuara(isi, { a, b: jepit(b + dt, a + .2, utuh.d) });
  }
  const saat = () => ({ d: sr.r.closing.d, efek: (sr.r.closing.bunyi[kini] || [0])[0], s: al.suara() });
  function tekan(e) {
    if (e.target.closest('.gc-layar')) return tutup(); if (!e.target.closest('.gc')) { if (kini >= 0) pilihEfek(-1); if ($('.gc-layar') && !e.target.closest('.e-panel, .e-rel')) tutup(); } const l = e.target.closest('.gc-lajur'); if (!l || e.button) return; e.preventDefault(); const k = skala(sr.r.closing.d), z = e.target.closest('[data-gc-klip]'); if (e.target.closest('[data-e]')) return; berhenti(); pilihEfek(z && z.dataset.i !== undefined ? +z.dataset.i : -1);
    if (!z) { sr = al.susun(); const ke = v => { jam = jepit((v.clientX - l.getBoundingClientRect().left - KIRI) / k, 0, sr.r.closing.d); lihat(); jarum(); }; ke(e); return al.geserTerus(e, ke, () => {}); }
    const j = z.dataset.gcKlip, t = e.target.closest('[data-gc-tepi]'), tepi = t ? t.dataset.gcTepi : '', awal = saat(); z.focus({ preventScroll: true }); if (j === 'video' && !tepi) return; let mulai = false; dipegang = true; // klip yang sedang dipegang tidak boleh diganti, nanti seretannya terputus
    al.geserTerus(e, v => { const dx = v.clientX - e.clientX; if (!mulai) { if (Math.abs(dx) < 3) return; mulai = true; tahan = k; if (j === 'efek') lajurTahan = [...document.querySelectorAll('.gc-klip.efek')].sort((a, b) => a.dataset.i - b.dataset.i).map(b => [...document.querySelectorAll('.gc-baris.efek')].indexOf(b.parentNode)); tutup(); al.catat(); } ubahKlip(al.isi(), j, tepi, dx / k, awal); gambar(); pilih(j); }, () => { tahan = 0; lajurTahan = null; dipegang = false; const lagi = tertunda; tertunda = false; if (mulai) { al.simpan(); al.segar(); pilih(j); } else if (lagi) { gambar(); pilih(j); } });
  }
  const pilih = j => { const z = $(j === 'efek' ? `.gc-klip.efek[data-i="${kini}"]` : `[data-gc-klip=${j}]`); if (z) z.focus({ preventScroll: true }); };
  /** Memilih satu efek (-1 = tidak ada) tanpa menggambar ulang klipnya, supaya seretan yang baru dimulai tidak terputus. */
  function pilihEfek(i) { if (i === kini || !ada()) return; kini = i; const s = al.suara(); document.querySelectorAll('.gc-klip.efek').forEach(b => b.setAttribute('aria-current', +b.dataset.i === i)); document.querySelectorAll('[data-gc=ganda], [data-gc=hapus]').forEach(b => { b.hidden = i < 0; }); $('[data-gc=jeda]').hidden = i >= 0 || !s || al.jeda(s) < .15; $('[data-gc=utuh]').hidden = i >= 0 || !s || (s.a < .01 && s.b > s.utuh.d - .01); }
  const usai = () => { al.simpan(); al.segar(); if (kini >= 0) pilih('efek'); };
  /** Menaruh efek dari pustaka di detik t; tanpa t, di garis putih. */
  function tambah(nama, t) {
    const q = al.efek(al.isi()); if (q.length >= al.EFEK_MAKS) return al.kabar(`Paling banyak ${al.EFEK_MAKS} efek suara`); if (!ada()) return; berhenti(); al.catat(); const di = bulat(jepit(t ?? jam, 0, Math.max(0, sr.r.closing.d - .1))); al.aturEfek(al.isi(), [...q, { nama, di }]); kini = q.length; al.simpan(); al.segar(); al.kabar(`${al.namaEfek(nama)} masuk di detik ${detik(di)}`);
  }
  function hapus() { const q = al.efek(al.isi()); if (!q[kini]) return; tutup(); al.catat(); q.splice(kini, 1); kini = -1; al.aturEfek(al.isi(), q); usai(); }
  function ganda() { const q = al.efek(al.isi()), b = q[kini]; if (!b) return; if (q.length >= al.EFEK_MAKS) return al.kabar(`Paling banyak ${al.EFEK_MAKS} efek suara`); const r = al.rekamanEfek(b.nama); tutup(); al.catat(); al.aturEfek(al.isi(), [...q, { ...b, di: bulat(jepit(b.di + (r ? r.length / 48000 : .5), 0, Math.max(0, sr.r.closing.d - .1))) }]); kini = q.length; usai(); }
  // Menarik efek dari panel langsung ke garis waktu
  const lajurDi = e => bawa && e.target.closest && e.target.closest('.gc-lajur'), jamDi = (e, l) => jepit((e.clientX - l.getBoundingClientRect().left - KIRI) / skala(sr.r.closing.d), 0, sr.r.closing.d);
  document.addEventListener('dragstart', e => { const b = e.target.closest && e.target.closest('[data-gc-efek]'); bawa = b ? b.dataset.gcEfek : ''; if (b) { e.dataTransfer.setData('text/plain', bawa); e.dataTransfer.effectAllowed = 'copy'; berhenti(); } });
  document.addEventListener('dragend', () => { bawa = ''; const l = $('.gc-lajur'); if (l) l.classList.remove('tuju'); });
  document.addEventListener('dragover', e => { const l = lajurDi(e), a = $('.gc-lajur'); if (a) a.classList.toggle('tuju', !!l); if (l) { e.preventDefault(); jam = jamDi(e, l); jarum(); } });
  document.addEventListener('drop', e => { const l = lajurDi(e); if (!l) return; e.preventDefault(); const n = bawa; bawa = ''; l.classList.remove('tuju'); tambah(n, jamDi(e, l)); });
  document.addEventListener('focusin', e => { const z = e.target.closest && e.target.closest('.gc-klip'); if (z) pilihEfek(z.dataset.i === undefined ? -1 : +z.dataset.i); });
  /** Papan ketik: panah menggeser klip, Alt + panah memotong ujung kanannya, Shift + panah ujung kirinya. */
  function tombol(e) { const z = e.target.closest && e.target.closest('[data-gc-klip]'), n = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (z && z.dataset.i !== undefined && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); e.stopPropagation(); return hapus(); } if (!z || !n) return; e.preventDefault(); e.stopPropagation(); const j = z.dataset.gcKlip; al.catat(); ubahKlip(al.isi(), j, j === 'video' || e.altKey ? 'kanan' : e.shiftKey && j === 'suara' ? 'kiri' : '', n, saat()); al.simpan(); al.segar(); pilih(j); }
  function klik(e) { const b = e.target.closest('[data-gc]'); if (!b) return; if (b.dataset.gc === 'hapus') return hapus(); if (b.dataset.gc === 'ganda') return ganda(); const s = al.suara(); if (!s) return; tutup(); al.catat(); al.aturSuara(al.isi(), b.dataset.gc === 'jeda' ? { a: s.a + al.jeda(s), b: s.b, mulai: Math.max(0, s.mulai - s.a) } : { a: 0, b: s.utuh.d }); al.simpan(); al.segar(); }
  document.addEventListener('pointerdown', tekan); document.addEventListener('keydown', tombol, true); document.addEventListener('click', klik);
  return { gambar, putar, tutup, tambah, mulai: () => { jam = 0; kini = -1; }, ada };
};
