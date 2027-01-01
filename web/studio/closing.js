/**
 * Closing: satu slide promosi yang dipasang di akhir konten. Sumbernya satu, hasilnya dua:
 *   - konten gambar: jadi slide terakhir (JPG), ukurannya mengikuti kontennya;
 *   - konten video: jadi bagian akhir video, isinya masuk satu per satu.
 * Desainnya disimpan seperti konten lain dengan jenis 'closing': { uk, tema, slide: [satu], gerak, durasi, bunyi, ai }.
 * Konten hanya mencatat kuncinya (x.closing), jadi mengubah desain langsung mengubah semua konten yang memakainya.
 */
const CLOSING = (() => {
  const LOGO = '_logo', GERAK = { naik: 'Naik', muncul: 'Membesar', geser: 'Dari kiri', pudar: 'Pudar', diam: 'Diam' }, LAMA = [2, 2.5, 3, 3.5, 4, 5, 6], CATATAN = 'Suara dan tokoh dibuat dengan komputer (AI)', salin = x => JSON.parse(JSON.stringify(x));
  /** Logo didaftarkan seperti foto unggahan. Kodenya diawali garis bawah, jadi tidak mungkin sama dengan kode foto pengguna. */
  const muat = () => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 828; c.getContext('2d').drawImage(i, 0, 0, 828, 828); SUSUN.foto.set(LOGO, c); ok(); }; i.onerror = () => ok(); i.src = 'ikon/logo.svg'; });
  const logo = (x, y, s) => ({ id: SUSUN.no(), jenis: 'gambar', gambar: LOGO, x, y, w: s, h: s, sudut: 0 });

  // ---------- Templat (1080 × 1920; yang penting berada di antara y 285 dan 1635 supaya utuh di feed 4:5) ----------
  const ALAMAT = 'bit.ly/dompet-keluarga', MEREK = 'Dompet Keluarga', T = (...a) => SUSUN.teks(...a), B = { huruf: 'biasa', jarak: 1.15 };
  function pil(x, y, w, latar, warna) { const grup = SUSUN.no(); return [{ ...SUSUN.kotak(x, y, w, 128, latar, { sudut: 64 }), grup }, { ...T(ALAMAT, x + 20, y + 30, w - 40, 56, { ...B, warna, rata: 'center' }), grup }]; }
  const bawah = u => u.y + u.h;
  /** Semua di kiri: logo, kalimat besar, slogan, lalu alamat. */
  function kiri(latar, warna, kalimat, slogan) { const a = T(kalimat, 80, 660, 920, 134, { ...B, warna, jarak: 1.08 }), b = T(slogan, 80, bawah(a) + 34, 920, 70, { ...B, warna }); return { latar: { warna: latar }, unsur: [logo(80, 410, 190), T(MEREK, 300, 466, 720, 62, { ...B, warna }), a, b, ...pil(80, bawah(b) + 56, 770, warna, latar)] }; }
  const TEMPLAT = {
    level: ['Naik level', () => kiri('#1a1040', '#c9f24b', 'Naik level, bukan naik utang', 'Biar gaji nggak cuma numpang lewat.')],
    usaha: ['Untuk usaha', () => kiri('#062a2e', '#ffc65c', 'Warung ramai, catatan rapi', 'Biar untung nggak cuma numpang lewat.')],
    tengah: ['Logo di tengah', () => { const o = { ...B, rata: 'center' }, a = T('Uang keluarga akur, sampai gajian berikutnya', 80, 820, 920, 100, { ...o, warna: '#062a2e', jarak: 1.1 }); return { latar: { warna: '#fff3dc' }, unsur: [logo(390, 380, 300), T(MEREK, 80, 700, 920, 66, { ...o, warna: '#0e7c86' }), a, ...pil(155, bawah(a) + 70, 770, '#0e7c86', '#ffffff')] }; }],
    tokoh: ['Dengan tokoh', () => { const o = { ...B, rata: 'center' }, a = T('Yuk, mulai catat malam ini', 80, 480, 920, 112, { ...o, warna: '#ffffff', jarak: 1.08 }); return { latar: { warna: '#0b4f55' }, unsur: [SUSUN.objek('dinda', { x: 280, y: 980, w: 520, h: 1050, rasa: 'senang', tangan: 'lambai' }), logo(190, 330, 110), T(MEREK, 320, 352, 620, 58, { ...B, warna: '#ffe0a0' }), a, ...pil(155, bawah(a) + 44, 770, '#ffc65c', '#062a2e')] }; }],
    kosong: ['Kosong', () => SUSUN.kosong('toska')],
  };
  const baru = k => ({ uk: 'story', tema: 'toska', teks: '', slide: [TEMPLAT[k][1]()], gerak: 'naik', durasi: 3.5, bunyi: 'ting', ai: true });

  // ---------- Jadi gambar ----------
  const slideUntuk = (isi, uk) => SUSUN.ubahUkuran(salin(isi.slide[0]), isi.uk || 'feed', uk), penuh = (u, H) => u.w >= 1000 && u.h >= H * .8;
  /** Tulisan, bentuk, atau foto yang terpotong kalau closing ini dipakai di feed 4:5. Tokoh dan hiasan satu halaman boleh terpotong. */
  const terpotong = isi => { const a = SUSUN.UK.feed; return slideUntuk(isi, 'feed').unsur.filter(u => u.jenis !== 'objek' && !penuh(u, a) && (u.y < 0 || u.y + u.h > a)).length; };

  // ---------- Jadi video ----------
  /** Yang masuk bersamaan: satu grup, atau tulisan beserta bentuk yang membungkusnya. Urutan masuknya dari atas ke bawah, urutan lapisannya tetap. */
  function langkah(s, H) {
    const q = []; s.unsur.forEach(u => {
      if (penuh(u, H)) return q.push({ u: [u], tetap: true }); const dalam = b => !b.tetap && b.u.some(z => z.jenis === 'bentuk' && u.x >= z.x - 4 && u.y >= z.y - 4 && u.x + u.w <= z.x + z.w + 4 && u.y + u.h <= z.y + z.h + 4), a = q.find(b => !b.tetap && u.grup && b.u[0].grup === u.grup) || (q.length && dalam(q[q.length - 1]) ? q[q.length - 1] : null);
      if (a) a.u.push(u); else q.push({ u: [u] });
    });
    q.forEach(b => { b.kiri = Math.min(...b.u.map(u => u.x)); b.atas = Math.min(...b.u.map(u => u.y)); b.cx = (b.kiri + Math.max(...b.u.map(u => u.x + u.w))) / 2; b.cy = (b.atas + Math.max(...b.u.map(u => u.y + u.h))) / 2; });
    const urut = q.filter(b => !b.tetap).sort((a, b) => (Math.abs(a.atas - b.atas) < 90 ? a.kiri - b.kiri : a.atas - b.atas)), sela = Math.min(.16, .9 / Math.max(1, urut.length)); urut.forEach((b, i) => { b.mulai = .15 + i * sela; }); return q;
  }
  /** Dari isi closing ke bahan perender: { d, gerak, bunyi: [[detik, nama]], latar, langkah }. */
  function siapkan(isi) {
    const H = SUSUN.UK.story, s = slideUntuk(isi, 'story'); if (isi.ai !== false) { // catatan AI hanya perlu di video, karena hanya di sana ada suara buatan
      const q = s.unsur.filter(u => u.jenis !== 'objek' && !penuh(u, H)), tulisan = q.filter(u => u.jenis === 'teks'), polos = tulisan.find(u => !q.some(b => b.jenis === 'bentuk' && u.x >= b.x - 4 && u.y >= b.y - 4 && u.y + u.h <= b.y + b.h + 4)), dasar = Math.max(0, ...q.map(u => u.y + u.h)), rata = (polos || {}).rata || 'center';
      s.unsur.push(T(CATATAN, 80, Math.min(dasar ? dasar + 40 : 1500, H - 120), 920, 32, { huruf: 'biasa', tebal: false, rata, warna: (polos || {}).warna || '#ffffff', pudar: .75, jarak: 1.2 }));
    }
    return { d: isi.durasi || 3.5, gerak: GERAK[isi.gerak] ? isi.gerak : 'naik', bunyi: isi.bunyi ? [[.5, isi.bunyi]] : [], latar: s.latar, langkah: langkah(s, H) };
  }
  const lembar = [0, 1].map(() => document.createElement('canvas'));
  /** Menggambar lewat kanvas sementara supaya yang setengah terlihat tidak memperlihatkan bagian yang bertumpuk. */
  function tembus(i, a, f) { if (a <= 0) return; const p = g, m = g.getTransform(); SUSUN.denganPena(lembar[i], L, TG, () => { g.setTransform(m); f(); }); p.save(); p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = a; p.drawImage(lembar[i], 0, 0); p.restore(); }
  /** Satu saat closing di kanvas 1080 × 1920 yang sedang dipegang g. t: detik sejak closing mulai. */
  function lukis(c, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); SUSUN.lukisLatar(c.latar || {}, TG);
    c.langkah.forEach(b => {
      const n = b.tetap || c.gerak === 'diam' ? 1 : halus((t - b.mulai) / .45), isi = () => b.u.forEach(u => { const a = u.pudar ?? 1; if (a < 1 && u.jenis === 'objek') tembus(1, a, () => SUSUN.lukisUnsur({ ...u, pudar: 1 }, t)); else SUSUN.lukisUnsur(u, t); }); if (n >= 1) return isi(); if (n <= 0) return;
      g.save(); if (c.gerak === 'naik') g.translate(0, (1 - n) * 130); else if (c.gerak === 'geser') g.translate((n - 1) * 260, 0); else if (c.gerak === 'muncul') { const k = Math.max(.02, pegas(t - b.mulai, .5)); g.translate(b.cx, b.cy); g.scale(k, k); g.translate(-b.cx, -b.cy); } tembus(0, c.gerak === 'muncul' ? Math.min(1, n * 2) : n, isi); g.restore();
    });
  }
  return { LOGO, GERAK, LAMA, TEMPLAT, CATATAN, muat, baru, slideUntuk, terpotong, siapkan, lukis };
})();
