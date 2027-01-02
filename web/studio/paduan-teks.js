// Templat tulisan di panel Teks: paduan beberapa huruf yang berbeda dalam satu grup, dan gaya satu huruf. Dipakai editor.js, butuh susun.js dan huruf.js.
// Warnanya mengikuti latar slide: teks = warna tulisan yang terbaca, aksen = warna penonjol, balok = tulisan di atas pita berwarna aksen. Kode warna (#…) dipakai apa adanya selama masih terbaca.
const PADUAN_TEKS = (() => {
  const U = SUSUN;
  // Jarak baris tiap huruf, supaya ekor huruf sambung tidak terpotong dan huruf poster tidak terlalu renggang
  const JARAK = { sambung: 1.4, lobster: 1.2, dancing: 1.15, spidol: 1.1, komik: 1.02, poster: 1.06, bebas: .92, gemuk: 1, luckiest: .98, mewah: 1.15, buku: 1.1, tangan: 1.1, greatvibes: 1.2 };
  // t(isi, huruf, ukuran, warna, lain). lain: atas = jarak ke baris di atasnya, putar, geser = ke kanan, dan sifat unsur teks lainnya. Larik di dalam larik = satu baris dengan garis dasar yang sama.
  const t = (teks, huruf, px, warna = 'teks', lain = {}) => ({ teks, huruf, px, warna, ...lain }), pita = (teks, huruf, px, lain = {}) => t(teks, huruf, px, 'balok', lain), coret = (w, warna = 'aksen', lain = {}) => ({ bentuk: 'coret', w, h: w * .09, warna, ...lain });
  const DAFTAR = {
    'Judul': {
      lewat: [t('Gajian itu', 'tangan', 84), t('CUMA LEWAT', 'poster', 170, 'aksen', { atas: 16 })],
      rahasia: [t('Rahasia', 'sambung', 104, 'aksen'), t('HEMAT BELANJA', 'bebas', 168, 'teks', { atas: -14 }), t('tanpa menyiksa diri', 'biasa', 46, 'teks', { tebal: false, atas: 6 })],
      kenapa: [t('KENAPA', 'ketik', 62, 'aksen'), t('uangku habis?', 'mewah', 132, 'teks', { miring: true, tebal: false })],
      tujuh: [t('7 HARI', 'gemuk', 190, 'aksen'), t('belajar mencatat', 'sambung', 80, 'teks', { atas: -10 })],
      bagian: [pita('Bagian 1', 'poppins', 46), t('Mulai dari', 'dmserif', 118, 'teks', { atas: 30 }), t('yang kecil', 'dmserif', 118, 'aksen', { miring: true })],
      jujur: [t('jujur saja,', 'spidol', 74, 'aksen', { putar: -4, geser: -90 }), t('Aku juga boros', 'judul', 124)],
      plot: [t('plot twist:', 'elite', 62), pita('SALDONYA MINUS', 'poster', 128, { atas: 20 })],
      malam: [t('Tengah malam', 'mewah', 88, 'teks', { miring: true, tebal: false }), t('CHECKOUT LAGI!', 'komik', 150, 'aksen', { putar: -3 })],
    },
    'Harga dan angka': {
      murah: [t('kelihatannya murah', 'caveat', 84), [t('Rp', 'judul', 76, 'aksen', { atas: 16 }), t('49.900', 'poster', 190, 'aksen')], t('x 30 hari = Rp1.497.000', 'ketik', 50, 'teks', { atas: 10 })],
      saldo: [t('Sisa saldo', 'montserrat', 56), t('Rp12.500', 'gemuk', 168, '#ffffff', { efek: 'tepi', warnaTepi: '#0b4f55' }), t('padahal baru tanggal 10', 'caveat', 74, 'aksen', { atas: 4 })],
      bagi: [t('50 : 30 : 20', 'archivo', 124, 'aksen'), t('cara membagi gaji', 'sambung', 70)],
      diskon: [t('DISKON', 'komik', 96), t('70%', 'luckiest', 230, 'aksen'), t('tetap saja keluar uang', 'tangan', 66)],
      total: [[t('TOTAL', 'elite', 62), t('Rp385.000', 'judul', 128)], coret(560, 'aksen', { atas: 2 }), t('padahal cuma beli sabun', 'shadows', 68, 'teks', { atas: 12 })],
      lebih: [pita('+ Rp500.000', 'grotesk', 92), t('bulan ini lebih lega', 'lobster', 84, 'teks', { atas: 26 })],
      tanggal: [t('Tanggal', 'buku', 78, 'teks', { miring: true, tebal: false }), t('25', 'abril', 260, 'aksen', { atas: -12 }), t('AKHIRNYA GAJIAN', 'oswald', 62)],
    },
    'Kutipan dan obrolan': {
      ibu: [t('kata Ibu,', 'caveat', 88, 'aksen'), t('"Beli yang perlu dulu."', 'mewah', 88, 'teks', { miring: true, tebal: false })],
      kutip: [t('“', 'abril', 200, 'aksen', { jarak: .62 }), t('Uang kecil pun\nada ceritanya.', 'buku', 96, 'teks', { miring: true, tebal: false }), t('CATATAN HARI INI', 'montserrat', 36, 'aksen', { atas: 20 })],
      obrolan: [t('Kok sisa segini?', 'fredoka', 76, '#062a2e', { latar: '#ffffff', geser: -70 }), t('ya segitu terus…', 'spidol', 62, 'aksen', { atas: 28, geser: 90 })],
      hati: [t('(dalam hati)', 'buku', 64, 'teks', { miring: true, tebal: false }), t('JANGAN CHECKOUT', 'luckiest', 112, 'aksen', { atas: 12 })],
      arti: [t('bo·ros', 'dmserif', 150, 'aksen'), t('(kata sifat)', 'elite', 44), t('beli dulu, mikir belakangan', 'quicksand', 56, 'teks', { atas: 14 })],
      pelan: [t('Pelan-pelan', 'greatvibes', 160, 'aksen'), t('YANG PENTING TERCATAT', 'raleway', 50, 'teks', { atas: 22 })],
    },
    'Reaksi': {
      hah: [t('HAH?!', 'komik', 220, '#ffc65c', { efek: 'tepi', warnaTepi: '#062a2e', putar: -5 }), t('sudah habis lagi?', 'tangan', 84, 'teks', { atas: 8 })],
      stop: [t('STOP', 'poster', 190, '#ffffff', { latar: '#d63c2f' }), t('Pikir dulu 10 menit', 'poppins', 64, 'teks', { atas: 34 })],
      segitu: [t('Serius', 'sambung', 100), t('SEGITU?', 'titan', 160, 'aksen', { atas: -10 })],
      gawat: [t('Gawat!', 'spidol', 130, 'aksen', { putar: -4 }), t('Tagihannya barengan', 'judul', 86)],
      lunas: [t('YES!', 'righteous', 190, 'aksen'), t('cicilan terakhir lunas', 'dancing', 84)],
      kalah: [t('GAME OVER', 'piksel', 88, 'aksen'), t('dompetku kalah sama promo', 'caveat', 78, 'teks', { atas: 20 })],
    },
    'Ajakan': {
      yuk: [t('Yuk,', 'sambung', 110, 'aksen'), t('CATAT MALAM INI', 'bebas', 156, 'teks', { atas: 2 })],
      simpan: [t('Simpan dulu,', 'judul', 116), t('nanti pasti butuh', 'caveat', 92, 'aksen')],
      tandai: [t('TANDAI TEMANMU', 'amatic', 130), pita('yang suka khilaf', 'fredoka', 66, { atas: 16 })],
      mulai: [t('Mulai', 'mewah', 110, 'teks', { miring: true, tebal: false }), t('HARI INI', 'poster', 190, 'aksen'), t('cukup satu catatan', 'quicksand', 56, 'teks', { atas: 8 })],
      komentar: [pita('Tulis di komentar', 'montserrat', 48), t('Kamu tim mana?', 'bulat', 124, 'teks', { atas: 22 })],
    },
  };
  const GAYA = { stabilo: t('Catat ini', 'judul', 110, '#062a2e', { latar: '#ffc65c' }), tepi: t('Serius?!', 'bulat', 130, '#ffffff', { efek: 'tepi', warnaTepi: '#0b4f55' }), tangan: t('kata Ibu sih...', 'tangan', 100, 'teks', { tebal: false }), bayang: t('Rp1.380.000', 'judul', 120, 'teks', { efek: 'bayang' }), label: t('Bagian 1', 'biasa', 56, '#ffffff', { latar: '#0e7c86' }), buku: t('Pelan-pelan saja.', 'buku', 96, 'teks', { tebal: false, miring: true }) };
  const ISI = Object.assign({}, ...Object.values(DAFTAR)), datar = id => ISI[id].flat();

  // ---------- Warna ----------
  const terang = w => { const [r, g, b] = [1, 3, 5].map(i => parseInt(w.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; }, kontras = (a, b) => { const [x, y] = [terang(a), terang(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  /** Warna yang dipakai di atas latar slide ini. Di atas foto atau gambar dianggap latar gelap, sama dengan warna tulisan biasa di editor. */
  function palet(l = {}) { const foto = l.id || l.gambar, dasar = foto || !/^#[0-9a-f]{6}$/i.test(l.warna || '') ? '#0b4f55' : l.warna, tema = !foto && Object.values(U.TEMA).find(z => z[0] === l.warna), teks = tema ? tema[1] : kontras('#ffffff', dasar) >= kontras(U.TINTA, dasar) ? '#ffffff' : U.TINTA, aksen = tema ? tema[2] : ['#ffc65c', '#0e7c86', '#a8322a'].find(w => kontras(w, dasar) >= 3) || teks; return { dasar, teks, aksen, balok: kontras('#ffffff', aksen) >= kontras(U.TINTA, aksen) ? '#ffffff' : U.TINTA }; }
  function warnai(x, p) {
    const { warna, latar, ...sisa } = x; if (warna === 'balok') return { ...sisa, warna: p.balok, latar: p.aksen }; if (latar) return kontras(latar, p.dasar) < 1.25 ? { ...sisa, warna: p.balok, latar: p.aksen } : { ...sisa, warna, latar };
    return { ...sisa, warna: p[warna] || (x.efek === 'tepi' || kontras(warna, p.dasar) >= 2 ? warna : p.teks) };
  }

  // ---------- Susunan ----------
  const blok = (x, p) => { const { teks, huruf, px, atas, geser, bentuk, ...sisa } = warnai(x, p); if (bentuk) return { id: U.no(), jenis: 'bentuk', bentuk, x: 0, y: 0, sudut: 0, ...sisa }; const u = U.teks(teks, 0, 0, 2000, px, { huruf, rata: 'center', jarak: sisa.latar ? (huruf === 'poster' ? 1.34 : 1.26) : JARAK[huruf] || 1.1, ...sisa }); u.w = Math.ceil(U.lebarTeks(u)) + 24; u.h = U.tinggiTeks(u); return u; };
  const dasarHuruf = u => u.px * u.jarak / 2 + u.px * .35, tepi = u => (u.latar ? u.px * .28 : 0);
  /** Unsur-unsur satu paduan, mulai dari titik nol dan tidak lebih lebar dari `maks`. Hurufnya harus sudah termuat supaya ukurannya pas. */
  function susun(id, latar, maks = 940) {
    const p = palet(latar), q = []; let y = 0;
    ISI[id].forEach(baris => { const b = [].concat(baris), a = b.map(x => blok(x, p)), sela = 18, lebar = a.reduce((n, u) => n + u.w, 0) + sela * (a.length - 1), dasar = Math.max(...a.map(u => (u.jenis === 'teks' ? dasarHuruf(u) : 0))); let x = -lebar / 2; y += b[0].atas || 0; a.forEach((u, i) => { u.x = x + (b[i].geser || 0); u.y = y + (a.length > 1 ? dasar - dasarHuruf(u) : 0); x += u.w + sela; }); y = Math.max(...a.map(u => u.y + u.h)); q.push(...a); });
    const x0 = Math.min(...q.map(u => u.x - tepi(u))), y0 = Math.min(...q.map(u => u.y)), w = Math.max(...q.map(u => u.x + u.w + tepi(u))) - x0, s = Math.min(1, maks / w), grup = U.no();
    q.forEach(u => { u.x = (u.x - x0) * s; u.y = (u.y - y0) * s; u.w *= s; u.h *= s; if (u.px) u.px *= s; u.grup = grup; if (u.jenis === 'teks') { u.w = Math.ceil(u.w) + 1; u.h = U.tinggiTeks(u); } }); return q;
  }
  const gaya = (id, latar) => blok({ jarak: 1.15, ...GAYA[id] }, palet(latar));
  return { DAFTAR, GAYA, palet, susun, gaya, huruf: id => [...new Set(datar(id).map(x => x.huruf).filter(Boolean))], nama: id => datar(id).map(x => x.teks).filter(Boolean).join(' ').replace(/\s+/g, ' ') };
})();
