/**
 * Garis waktu closing, di bawah lembar desain seperti di Canva: lama tampil, suara tagline, dan efek suara masing-masing satu jalur.
 *   - Suara bisa digeser mulainya dan dipotong dari kedua ujungnya. Rekamannya tetap utuh; yang disimpan hanya batasnya (isi.suara.potong), jadi bisa dikembalikan.
 *   - Memutar dan menggeser jarum memperlihatkan closing persis seperti di akhir video, di atas lembar desain.
 * al.suara(): { utuh: { x, d }, a, b (batas potongan, detik di dalam utuh), mulai } atau null. al.ubah(f): satu langkah urung, f mengubah isi closing.
 */
const GARIS_CLOSING = al => {
  const { $, I, detik } = al, KIRI = 30, jepit = (v, a, b) => Math.min(b, Math.max(a, v)), bulat = v => Math.round(v * 100) / 100, IKON = { video: I.konten, suara: I.suara, efek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>' };
  let jam = 0, jalan = 0, tahan = 0, campur = null, sr = null;
  const ada = () => !!$('.gc'), lebar = () => Math.max(120, $('.gc-lajur').clientWidth - KIRI - 14);
  const skala = d => tahan || lebar() / Math.max(3, d * 1.1);
  function gambar(el = $('#e-strip')) {
    if (!el) return; if (!el.querySelector('.gc')) { el.innerHTML = `<div class="gc"><div class="gc-alat"><button class="btn utama kecil-btn" data-cl-putar></button><span class="gc-jam"></span><span class="gc-sela"></span><button class="btn kecil-btn" data-gc="jeda" hidden></button><button class="btn kecil-btn" data-gc="utuh" hidden>${I.urung}Kembalikan potongan</button></div><div class="gc-lajur"></div></div>`; lebarLalu = lebar(); amati.disconnect(); amati.observe(el.querySelector('.gc-lajur')); }
    sr = al.susun(); campur = null; const c = sr.r.closing, s = al.suara(), k = skala(c.d), x = t => KIRI + t * k, jeda = s ? al.jeda(s) : 0, tb = el.querySelector('[data-gc=jeda]');
    tb.hidden = jeda < .15; tb.textContent = `Buang jeda awal ${detik(jeda)} detik`; el.querySelector('[data-gc=utuh]').hidden = !s || (s.a < .01 && s.b > s.utuh.d - .01);
    const klip = (j, a, d, isi, nama, tepi = '') => `<div class="gc-klip ${j}" data-gc-klip="${j}" tabindex="0" role="group" aria-label="${nama}" style="left:${x(a)}px;width:${Math.max(10, d * k)}px">${isi}${tepi}</div>`, pegang = (s, n) => `<b data-gc-tepi="${s}" title="${n}"></b>`, langkah = k > 46 ? 1 : 2;
    el.querySelector('.gc-lajur').innerHTML = `<div class="gc-skala">${Array.from({ length: Math.floor(lebar() / k / langkah) + 1 }, (_, i) => `<span style="left:${x(i * langkah)}px">${i * langkah}</span>`).join('')}</div>
      <div class="gc-baris"><i>${IKON.video}</i>${klip('video', 0, c.d, `<span>Closing ${detik(c.d)} dtk</span>`, 'Lama tampil', pegang('kanan', 'Tarik untuk mengatur lama tampil'))}</div>
      <div class="gc-baris"><i>${IKON.suara}</i>${s ? `<canvas class="gc-hantu" style="left:${x(s.mulai - s.a)}px;width:${s.utuh.d * k}px"></canvas>${klip('suara', s.mulai, s.b - s.a, '', 'Suara tagline', pegang('kiri', 'Tarik untuk memotong awal') + pegang('kanan', 'Tarik untuk memotong akhir'))}` : '<small>Belum ada suara. Buat atau unggah di menu Closing.</small>'}</div>
      ${c.bunyi.length ? `<div class="gc-baris"><i>${IKON.efek}</i>${klip('efek', c.bunyi[0][0], Math.max(.5, 62 / k), `<span>${al.namaEfek(c.bunyi[0][1])}</span>`, 'Efek suara')}</div>` : ''}<div class="gc-jarum"></div>`;
    if (s) gelombang(el.querySelector('.gc-hantu'), s); jarum();
  }
  // Di HP jalurnya disembunyikan selama panel terbuka, jadi digambar ulang begitu lebarnya berubah
  let lebarLalu = 0; const amati = new ResizeObserver(() => { if (ada() && !tahan && lebar() !== lebarLalu) { lebarLalu = lebar(); gambar(); } });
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
    if (j === 'efek') { isi.bunyiDi = bulat(jepit(awal.efek + dt, 0, awal.d - .2)); return; }
    const { a, b, mulai, utuh } = awal.s; if (!tepi) return al.aturSuara(isi, { mulai: jepit(mulai + dt, 0, 10) });
    if (tepi === 'kiri') { const z = jepit(a + dt, Math.max(0, a - mulai), b - .2); al.aturSuara(isi, { a: z, b, mulai: mulai + z - a }); } else al.aturSuara(isi, { a, b: jepit(b + dt, a + .2, utuh.d) });
  }
  const saat = () => ({ d: sr.r.closing.d, efek: (sr.r.closing.bunyi[0] || [0])[0], s: al.suara() });
  function tekan(e) {
    if (e.target.closest('.gc-layar')) return tutup(); const l = e.target.closest('.gc-lajur'); if (!l || e.button) return; e.preventDefault(); const k = skala(sr.r.closing.d), z = e.target.closest('[data-gc-klip]'); berhenti();
    if (!z) { const ke = v => { jam = jepit((v.clientX - l.getBoundingClientRect().left - KIRI) / k, 0, sr.r.closing.d); lihat(); jarum(); }; ke(e); return al.geserTerus(e, ke, () => {}); }
    const j = z.dataset.gcKlip, t = e.target.closest('[data-gc-tepi]'), tepi = t ? t.dataset.gcTepi : '', awal = saat(); z.focus({ preventScroll: true }); if (j === 'video' && !tepi) return; let mulai = false;
    al.geserTerus(e, v => { const dx = v.clientX - e.clientX; if (!mulai) { if (Math.abs(dx) < 3) return; mulai = true; tahan = k; tutup(); al.catat(); } ubahKlip(al.isi(), j, tepi, dx / k, awal); gambar(); pilih(j); }, () => { tahan = 0; if (mulai) { al.simpan(); al.segar(); pilih(j); } });
  }
  const pilih = j => { const z = $(`[data-gc-klip=${j}]`); if (z) z.focus({ preventScroll: true }); };
  /** Papan ketik: panah menggeser klip, Alt + panah memotong ujung kanannya, Shift + panah ujung kirinya. */
  function tombol(e) { const z = e.target.closest && e.target.closest('[data-gc-klip]'), n = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (!z || !n) return; e.preventDefault(); e.stopPropagation(); const j = z.dataset.gcKlip; al.catat(); ubahKlip(al.isi(), j, j === 'video' || e.altKey ? 'kanan' : e.shiftKey && j === 'suara' ? 'kiri' : '', n, saat()); al.simpan(); al.segar(); pilih(j); }
  function klik(e) { const b = e.target.closest('[data-gc]'); if (!b) return; const s = al.suara(); if (!s) return; tutup(); al.catat(); al.aturSuara(al.isi(), b.dataset.gc === 'jeda' ? { a: s.a + al.jeda(s), b: s.b, mulai: Math.max(0, s.mulai - s.a) } : { a: 0, b: s.utuh.d }); al.simpan(); al.segar(); }
  document.addEventListener('pointerdown', tekan); document.addEventListener('keydown', tombol, true); document.addEventListener('click', klik);
  return { gambar, putar, tutup, mulai: () => { jam = 0; }, ada };
};
