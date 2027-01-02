// Stok gambar konten: daftar objek dan latar, serta alat kecil yang dipakai bersama. Semuanya digambar kode (gratis). Dimuat setelah orang.js.
// Objek: STOK.objek[id](sudut, { rasa, mulut 0..1, lirik -1..1, t, tangan }). Titik nol: pinggang untuk orang, tengah bawah untuk benda. Latar: STOK.latar[id](t, { waktu, warna }).
// Isinya ditambahkan berkas lain: orang2.js (tokoh tambahan), benda-*.js (benda dan tokoh yang bisa bicara), latar-*.js (latar).
const STOK = (() => {
  const { muka, RAUT, TANGAN, BAWAH, TAPAK, kaki, manusia, alat: { isi, gores } } = MANUSIA;
  const poli = (c, p) => bentuk(c, () => p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))), miring = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); f(); g.restore(); };
  const ALAT = {
    TUA: '#062a2e', TOSKA: '#0e7c86', MERAH: '#cc3a2e', EMAS: '#f5a524', KAYU: '#a9713f', KAYU2: '#8c5a30', HIJ: '#4c9b5a', BIRU: '#3d6be0', ABU: '#8b98a5', KREM: '#fff1dc',
    /** Bidang bersudut dari daftar titik. */ poli, miring,
    /** Mengisi dan menggores jalur SVG. */ isi, gores,
    kata: (s, x, y, px, c, rata = 'center', tebal = 800) => tulis(s, x, y, F(tebal, px), c, rata),
    roda: (x, y, r, velg = '#dfe5ea') => { bulat(x, y, r, r, '#20262c'); bulat(x, y, r * .55, r * .55, velg); bulat(x, y, r * .16, r * .16, '#20262c'); },
    busur: (x, y, r, a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); },
    daun: (x, y, r, a, c) => miring(x, y, a, () => bentuk(c, () => { g.moveTo(0, 0); g.quadraticCurveTo(-r * .5, -r * .55, 0, -r); g.quadraticCurveTo(r * .5, -r * .55, 0, 0); })),
    /** Wajah benda yang bisa bicara, 15 emosi. */ hidup: (o, x, y, s, lain = {}) => { g.save(); g.translate(x, y); g.scale(s, s); muka({ ...o, benih: 1.7, ...lain }); g.restore(); },
    /** Naik turun badan. */ napas: o => Math.sin((o.t || 0) * 2.4) * 4,
  };
  const objek = Object.fromEntries(Object.keys(SIAPA).map(k => [k, (s, o) => manusia(k, s, o)])), latar = { polos: (t, l) => blok(0, 0, L, TG, l.warna || (l.waktu === 'malam' ? '#062a2e' : '#0e7c86')) };
  return { TAPAK, objek, latar, TANGAN, RAUT, orang: Object.keys(SIAPA), muka, manusia, kaki, BAWAH, ALAT };
})();
