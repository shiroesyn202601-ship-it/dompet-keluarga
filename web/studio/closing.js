/**
 * Closing: satu slide promosi yang dipasang di akhir konten. Sumbernya satu, hasilnya dua:
 *   - konten gambar: jadi slide terakhir (JPG), ukurannya mengikuti kontennya;
 *   - konten video: jadi bagian akhir video, isinya masuk satu per satu.
 * Desainnya disimpan seperti konten lain dengan jenis 'closing': { uk, tema, slide: [satu], gerak, durasi, bunyi, suara }.
 * bunyi: [{ nama, di }] = efek suara dari pustaka beserta detiknya. Closing lama menyimpan satu nama saja, dan detiknya di bunyiDi; dibaca lewat efek().
 * suara: { ucap, pakai, gaya } = tagline yang diucapkan Gemini di video. Rekamannya disimpan seperti suara tokoh, dengan kunci closing-nya sendiri.
 * Tiap unsur bisa punya geraknya sendiri (unsur.anim, lihat efek.js); tanpa itu, cara masuknya ikut `gerak` closing.
 * untuk: 'rapor' = khusus ditampilkan di akhir video rapor bulanan yang dibuat pengguna di aplikasi (tayang.js); tanpa isian = untuk konten.
 * khusus: kunci konten yang closing-nya ditulis AI dari ceritanya; tanpa isian = closing umum.
 * Konten hanya mencatat kuncinya (x.closing), jadi mengubah desain langsung mengubah semua konten yang memakainya.
 */
const CLOSING = (() => {
  const LOGO = '_logo', GERAK = { naik: 'Naik', muncul: 'Membesar', geser: 'Dari kiri', pudar: 'Pudar', diam: 'Diam' }, LAMA = [2, 2.5, 3, 3.5, 4, 5, 6], salin = x => JSON.parse(JSON.stringify(x));
  /** Logo didaftarkan seperti foto unggahan. Kodenya diawali garis bawah, jadi tidak mungkin sama dengan kode foto pengguna. */
  const muat = (sisa = 3) => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 828; c.getContext('2d').drawImage(i, 0, 0, 828, 828); SUSUN.foto.set(LOGO, c); ok(); }; i.onerror = () => (sisa ? setTimeout(() => muat(sisa - 1).then(ok), 1000) : ok()); i.src = 'ikon/logo.svg'; });
  const logo = (x, y, s) => ({ id: SUSUN.no(), jenis: 'gambar', gambar: LOGO, x, y, w: s, h: s, sudut: 0 });

  // ---------- Templat (1080 × 1920; yang penting berada di antara y 285 dan 1635 supaya utuh di feed 4:5) ----------
  const ALAMAT = 'bit.ly/dompet-keluarga', MEREK = 'Dompet Keluarga', T = (...a) => SUSUN.teks(...a), B = { huruf: 'biasa', jarak: 1.15 };
  function pil(x, y, w, latar, warna) { const grup = SUSUN.no(); return [{ ...SUSUN.kotak(x, y, w, 128, latar, { sudut: 64 }), grup }, { ...T(ALAMAT, x + 20, y + 30, w - 40, 56, { ...B, warna, rata: 'center' }), grup }]; }
  const bawah = u => u.y + u.h;
  /** Semua di kiri: logo, kalimat besar, slogan, lalu alamat. */
  function kiri(latar, warna, kalimat, slogan) { const a = T(kalimat, 80, 660, 920, 134, { ...B, warna, jarak: 1.08 }), b = T(slogan, 80, bawah(a) + 34, 920, 70, { ...B, warna }); return { latar: { warna: latar }, unsur: [logo(80, 410, 190), T(MEREK, 300, 466, 720, 62, { ...B, warna }), a, b, ...pil(80, bawah(b) + 56, 770, warna, latar)] }; }
  const TEMPLAT = {
    ...CLOSING_TAGLINE.daftar({ T, logo, pil, MEREK }),
    level: ['Naik level', () => kiri('#1a1040', '#c9f24b', 'Naik level, bukan naik utang', 'Biar gaji nggak cuma numpang lewat.')],
    rapor: ['Rapor bulanan', () => kiri('#111412', '#c9f24b', 'Rapor uangmu dapat nilai apa?', 'Catat belanja, rapornya jadi sendiri.')],
    usaha: ['Untuk usaha', () => kiri('#062a2e', '#ffc65c', 'Warung ramai, catatan rapi', 'Biar untung nggak cuma numpang lewat.')],
    tengah: ['Logo di tengah', () => { const o = { ...B, rata: 'center' }, a = T('Uang keluarga akur, sampai gajian berikutnya', 80, 820, 920, 100, { ...o, warna: '#062a2e', jarak: 1.1 }); return { latar: { warna: '#fff3dc' }, unsur: [logo(390, 380, 300), T(MEREK, 80, 700, 920, 66, { ...o, warna: '#0e7c86' }), a, ...pil(155, bawah(a) + 70, 770, '#0e7c86', '#ffffff')] }; }],
    tokoh: ['Dengan tokoh', () => { const o = { ...B, rata: 'center' }, a = T('Yuk, mulai catat malam ini', 80, 480, 920, 112, { ...o, warna: '#ffffff', jarak: 1.08 }); return { latar: { warna: '#0b4f55' }, unsur: [SUSUN.objek('dinda', { x: 280, y: 980, w: 520, h: 1050, rasa: 'senang', tangan: 'lambai' }), logo(190, 330, 110), T(MEREK, 320, 352, 620, 58, { ...B, warna: '#ffe0a0' }), a, ...pil(155, bawah(a) + 44, 770, '#ffc65c', '#062a2e')] }; }],
    kosong: ['Kosong', () => SUSUN.kosong('toska')],
  };
  const baru = k => ({ uk: 'story', tema: 'toska', teks: '', slide: [TEMPLAT[k][1]()], gerak: 'naik', durasi: 3.5, bunyi: [{ nama: 'ting', di: .5 }], suara: { ucap: '', pakai: SUARA_AWAL, gaya: '' } });

  // ---------- Closing dari cerita ----------
  const RONA = [['#0b4f55', '#ffffff', '#ffe0a0', '#ffc65c', '#062a2e'], ['#1a1040', '#c9f24b', '#ffffff', '#c9f24b', '#1a1040'], ['#fff3dc', '#062a2e', '#0e7c86', '#0e7c86', '#ffffff'], ['#062a2e', '#ffc65c', '#ffffff', '#ffc65c', '#062a2e']];
  /** b: { kalimat, slogan, ucap, tokoh, rasa } dari SISIPAN.rapikanClosing. suara: suara tagline yang biasa dipakai. Warnanya mengikuti kalimatnya, jadi tidak selalu sama. */
  function dariCerita(b, suara = {}) {
    const [latar, warna, merek, pilih, tinta] = RONA[[...b.kalimat].reduce((n, c) => n + c.charCodeAt(0), 0) % RONA.length], o = { ...B, rata: 'center', warna };
    const pas = (isi, y, px, min, baris) => { for (;; px -= 4) { const u = T(isi, 80, y, 920, px, { ...o, jarak: 1.1 }); if (px <= min || (SUSUN.barisTeks(u).length <= baris && isi.split(' ').every(k => SUSUN.lebarTeks({ ...u, teks: k }) <= 920))) return seimbang(u); } };
    /* lebarnya disempitkan selama jumlah barisnya sama, supaya tidak ada satu kata yang tersisa di baris terakhir */ const seimbang = u => { const n = SUSUN.barisTeks(u).length; let w = u.w; while (n > 1 && w > 520 && SUSUN.barisTeks({ ...u, w: w - 20 }).length === n && u.teks.split(' ').every(k => SUSUN.lebarTeks({ ...u, teks: k }) <= w - 20)) w -= 20; return { ...u, x: u.x + (u.w - w) / 2, w }; };
    let a, s, ajak, p; for (const px of [120, 108, 96, 84, 72]) { /* jaraknya tetap lega; kalimatnya yang mengecil kalau tombolnya keluar dari area aman */ a = pas(b.kalimat, 460, px, 64, 3); s = b.slogan ? pas(b.slogan, bawah(a) + 40, 54, 38, 2) : null; ajak = T('Coba gratis di', 80, bawah(s || a) + 64, 920, 44, { ...o, warna: merek }); p = pil(155, bawah(ajak) + 30, 770, pilih, tinta); if (bawah(p[0]) <= 1248) break; }
    const y0 = p[0].y + p[0].h + 44, unsur = [logo(190, 318, 110), T(MEREK, 320, 340, 620, 58, { ...B, warna: merek }), a, ...(s ? [{ ...s, warna: merek }] : []), ajak, ...p];
    if (b.tokoh) { const lain = { rasa: b.rasa }; if (STOK.orang.includes(b.tokoh)) { const k = Math.max(.85, Math.min(1.15, (1920 - y0) / 850)); unsur.unshift(SUSUN.objek(b.tokoh, { ...lain, tangan: 'lambai', x: 540 - 260 * k, y: y0, w: 520 * k, h: 1050 * k })); } else { const z = SUSUN.bingkai(b.tokoh), k = Math.min((1620 - y0) / z[3], 640 / z[2]); unsur.unshift(SUSUN.objek(b.tokoh, { ...lain, x: 540 - z[2] * k / 2, y: y0, w: z[2] * k, h: z[3] * k })); } }
    return { uk: 'story', tema: 'toska', teks: '', slide: [{ latar: { warna: latar }, unsur }], gerak: 'naik', durasi: 3.5, bunyi: [{ nama: 'ting', di: .5 }], suara: { pakai: SUARA_AWAL, gaya: '', ...suara, ucap: typeof LISAN === 'undefined' ? b.ucap : LISAN.otomatis(b.ucap) } };
  }

  // ---------- Suara tagline ----------
  const SUARA_AWAL = 'iklan-hangat', MULAI = .6;
  /** Pilihan kecepatan; 1 = kecepatan asli suaranya. Diatur setelah rekaman jadi, jadi tidak perlu membuat suara lagi. */
  const CEPAT = [.7, .8, .9, 1, 1.1, 1.2, 1.3, 1.5], BAWAAN = 'natural and friendly';
  /** Tagline yang diucapkan, bentuknya sama dengan satu dialog video, atau null kalau kosong. pakai: nama suara Gemini atau gaya siap pakai; gaya yang ditulis sendiri didahulukan. berkas: { id, nama } kalau suaranya diunggah sendiri; suara itu tidak bergantung pada tulisan taglinenya. */
  function ucapan(isi) {
    const s = isi.suara || {}, ucap = String(s.ucap || '').trim(), pakai = s.pakai || SUARA_AWAL, siap = GAYA_SUARA[pakai], gaya = String(s.gaya || '').trim(), cepat = Math.min(1.5, Math.max(.7, +s.cepat || 1));
    const potong = s.potong && typeof s.potong === 'object' ? { potong: s.potong } : {};
    if (s.berkas && s.berkas.id) return { ...potong, siapa: 'closing', ucap: String(s.berkas.nama || 'Suara'), berkas: true, suara: { nama: 'berkas', gaya: String(s.berkas.id), laju: cepat } }; if (!ucap) return null;
    return { ...potong, siapa: 'closing', ucap, suara: { nama: siap ? siap[1] : pakai, gaya: gaya ? IKLAN + gaya : siap ? siap[2] : IKLAN + BAWAAN, laju: (siap ? siap[3] : 1) * cepat } };
  }
  /** Kebalikan ucapan: dari nama suara dan arahan gaya ke isian panel, atau null kalau itu bukan suara closing (suara tokoh dan narator selalu diakhiri intonasi). */
  function dariSuara(nama, gaya) {
    const siap = Object.entries(GAYA_SUARA).find(([, x]) => x[1] === nama && x[2] === gaya); if (siap) return { pakai: siap[0], gaya: '' };
    if (!gaya.startsWith(IKLAN) || Object.values(SUARA).some(x => gaya.startsWith(x[1] + ', '))) return null; const g = gaya.slice(IKLAN.length); return { pakai: nama, gaya: g === BAWAAN ? '' : g };
  }

  // ---------- Efek suara ----------
  const EFEK_MAKS = 20, detikAman = (v, baku) => (Number.isFinite(v) ? Math.min(14.8, Math.max(0, v)) : baku);
  /** Semua efek suara closing: [{ nama, di (detik) }], urutannya tetap seperti saat ditambahkan. */
  const efek = isi => (Array.isArray(isi.bunyi) ? isi.bunyi : isi.bunyi ? [{ nama: isi.bunyi, di: isi.bunyiDi }] : []).filter(b => b && PERIKSA.BUNYI.includes(b.nama)).slice(0, EFEK_MAKS).map(b => ({ nama: b.nama, di: detikAman(b.di, .5) }));
  const aturEfek = (isi, daftar) => { isi.bunyi = daftar; delete isi.bunyiDi; };

  // ---------- Jadi gambar ----------
  const slideUntuk = (isi, uk) => SUSUN.ubahUkuran(salin(isi.slide[0]), isi.uk || 'feed', uk), penuh = (u, H) => u.w >= 1000 && u.h >= H * .8;
  /** Tulisan, bentuk, atau foto yang terpotong kalau closing ini dipakai di feed 4:5. Tokoh dan hiasan satu halaman boleh terpotong. */
  const terpotong = isi => { const a = SUSUN.UK.feed; return slideUntuk(isi, 'feed').unsur.filter(u => u.jenis !== 'objek' && !penuh(u, a) && (u.y < 0 || u.y + u.h > a)).length; };

  // ---------- Jadi video ----------
  /** Yang masuk bersamaan: satu grup, atau tulisan beserta bentuk yang membungkusnya. Yang gerakannya berbeda dipisah. Urutan masuknya dari atas ke bawah, urutan lapisannya tetap. */
  function langkah(s, H) {
    const q = [], kunci = u => JSON.stringify(EFEK.rapikan(u.anim)); s.unsur.forEach(u => {
      if (penuh(u, H)) return q.push({ u: [u], tetap: !(u.anim && (u.anim.masuk || u.anim.mulai !== undefined)) }); const sama = b => kunci(b.u[0]) === kunci(u), dalam = b => !b.tetap && b.u.some(z => z.jenis === 'bentuk' && u.x >= z.x - 4 && u.y >= z.y - 4 && u.x + u.w <= z.x + z.w + 4 && u.y + u.h <= z.y + z.h + 4), a = q.find(b => !b.tetap && u.grup && b.u[0].grup === u.grup && sama(b)) || (q.length && sama(q[q.length - 1]) && dalam(q[q.length - 1]) ? q[q.length - 1] : null);
      if (a) a.u.push(u); else q.push({ u: [u] });
    });
    q.forEach(b => { b.anim = EFEK.rapikan(b.u[0].anim); b.kiri = Math.min(...b.u.map(u => u.x)); b.atas = Math.min(...b.u.map(u => u.y)); b.cx = (b.kiri + Math.max(...b.u.map(u => u.x + u.w))) / 2; b.cy = (b.atas + Math.max(...b.u.map(u => u.y + u.h))) / 2; b.kotak = { x: b.kiri, y: b.atas, w: (b.cx - b.kiri) * 2, h: (b.cy - b.atas) * 2, L: 1080, H }; });
    const urut = q.filter(b => !b.tetap).sort((a, b) => (Math.abs(a.atas - b.atas) < 90 ? a.kiri - b.kiri : a.atas - b.atas)), sela = Math.min(.08, .5 / Math.max(1, urut.length)); urut.forEach((b, i) => { b.mulai = i * sela - .2; /* masuk bersama sapuan layarnya: logo dan kalimat utama sudah terbaca begitu sapuannya selesai */ if (b.anim && b.anim.mulai !== undefined) { b.mulai = b.anim.mulai; b.ditunda = true; } }); return q;
  }
  /** Dari isi closing ke bahan perender: { d, lama (yang dipilih; d bisa lebih panjang supaya suaranya selesai), ekor (sisa waktu setelah suara; pendek kalau lamanya ditarik sendiri di garis waktu), ucapan, mulai, gerak, bunyi: [[detik, nama]], latar, langkah }. */
  function siapkan(isi) {
    const H = SUSUN.UK.story, s = slideUntuk(isi, 'story'), lama = Math.min(15, Math.max(1, +isi.durasi || 3.5)), angka = (v, baku) => (Number.isFinite(v) ? Math.min(14, Math.max(0, v)) : baku);
    return { d: lama, lama, ucapan: ucapan(isi), ekor: isi.pas ? .1 : .8, mulai: angka((isi.suara || {}).mulai, MULAI), gerak: GERAK[isi.gerak] ? isi.gerak : 'naik', bunyi: efek(isi).map(b => [b.di, b.nama]), latar: s.latar, langkah: langkah(s, H) };
  }
  const lembar = [0, 1].map(() => document.createElement('canvas'));
  /** Menggambar lewat kanvas sementara supaya yang setengah terlihat tidak memperlihatkan bagian yang bertumpuk. */
  function tembus(i, a, f) { if (a <= 0) return; const p = g, m = g.getTransform(); SUSUN.denganPena(lembar[i], L, TG, () => { g.setTransform(m); f(); }); p.save(); p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = a; p.drawImage(lembar[i], 0, 0); p.restore(); }
  /** Satu saat closing di kanvas 1080 × 1920 yang sedang dipegang g. t: detik sejak closing mulai. */
  function lukis(c, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); SUSUN.lukisLatar(c.latar || {}, TG);
    c.langkah.forEach(b => {
      const isi = () => b.u.forEach(u => { const a = u.pudar ?? 1; if (a < 1 && u.jenis === 'objek') tembus(1, a, () => SUSUN.lukisUnsur({ ...u, pudar: 1 }, t)); else SUSUN.lukisUnsur(u, t); });
      if (!b.anim) return masuk(c, b, t, isi); EFEK.pakai(EFEK.hitung(b.anim, t, b.kotak, b.mulai || 0, c.d), b.kotak, b.anim.masuk ? isi : () => masuk(c, b, t, isi));
    });
  }
  /** Cara masuk bawaan closing, untuk yang tidak punya cara masuk sendiri. */
  function masuk(c, b, t, isi) {
    const n = b.tetap ? 1 : c.gerak === 'diam' ? +(!b.ditunda || t >= b.mulai) : halus((t - b.mulai) / .45); if (n >= 1) return isi(); if (n <= 0) return;
    g.save(); if (c.gerak === 'naik') g.translate(0, (1 - n) * 130); else if (c.gerak === 'geser') g.translate((n - 1) * 260, 0); else if (c.gerak === 'muncul') { const k = Math.max(.02, pegas(t - b.mulai, .5)); g.translate(b.cx, b.cy); g.scale(k, k); g.translate(-b.cx, -b.cy); } tembus(0, c.gerak === 'muncul' ? Math.min(1, n * 2) : n, isi); g.restore();
  }
  return { LOGO, GERAK, LAMA, TEMPLAT, SUARA_AWAL, CEPAT, EFEK_MAKS, efek, aturEfek, ucapan, dariSuara, muat, baru, dariCerita, slideUntuk, terpotong, siapkan, lukis };
})();
