// Pena gaya gambar: selama aktif, semua yang digambar ke kanvas studio diratakan (gradasi jadi satu warna, kilau, bayangan, dan butiran kecil hilang) dan, kalau diminta, diberi garis tepi tebal seperti komik.
// Dengan begitu satu kode gambar bisa tampil di beberapa gaya (gaya.js). Dimuat sebelum tokoh, latar, dan benda. Di luar PENA.pakai(), kanvas bekerja seperti biasa.
// eslint-disable-next-line no-unused-vars
const PENA = (() => {
  const TINTA = '#2a2220', ASLI = CanvasRenderingContext2D.prototype, KEADAAN = new WeakMap(), HENTI = new WeakMap(), KOTAK = new WeakMap(), WARNA = new Map();
  /** Gaya yang sedang dipakai. tepi: tebal garis tepi. kecil: gambar sekecil ini tidak ikut digambar. samar: yang lebih tembus pandang dari ini hilang. ubah: mengganti warna. */
  let A = null, SATU = 0, DASAR = 0;
  const TANDA = document.createElement('canvas').getContext('2d');
  /** [r, g, b, a] dari tulisan warna apa pun. */
  function urai(c) {
    let q = WARNA.get(c); if (q) return q; TANDA.fillStyle = '#000'; TANDA.fillStyle = c; const s = TANDA.fillStyle;
    q = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)).concat(1) : s.match(/[\d.]+/g).map(Number); if (WARNA.size > 4000) WARNA.clear(); WARNA.set(c, q); return q;
  }
  /** Gradasi jadi satu warna: rata-rata semua hentinya. */
  const rata = q => q.reduce((a, c) => a.map((v, i) => v + c[i] * (i < 3 ? c[3] : 1)), [0, 0, 0, 0]), jadi = q => { const s = rata(q), a = s[3] || 1; if (q.bulat && !q[q.length - 1][3]) return [0, 0, 0, 0]; /* cahaya yang memudar ke tepi */ return [s[0] / a, s[1] / a, s[2] / a, s[3] / q.length]; };
  const gaya = z => { const q = typeof z === 'string' ? urai(z) : HENTI.has(z) && HENTI.get(z).length ? jadi(HENTI.get(z)) : null; return q && A.ubah ? [...A.ubah(q), q[3]] : q; }, tulisWarna = q => `rgba(${Math.round(q[0])},${Math.round(q[1])},${Math.round(q[2])},${q[3]})`;
  /** Kotak yang melingkupi jalur tertulis "M0 0Q...Z". */
  function kotakTulis(d) {
    const b = [1e9, 1e9, -1e9, -1e9]; let x = 0, y = 0, sx = 0, sy = 0; const t = (a, c) => { b[0] = Math.min(b[0], a); b[1] = Math.min(b[1], c); b[2] = Math.max(b[2], a); b[3] = Math.max(b[3], c); };
    (d.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(p => { const k = p[0], K = k.toUpperCase(), r = k !== K, n = (p.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number); if (K === 'Z') { x = sx; y = sy; return; } const jml = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, S: 4, C: 6, A: 7 }[K]; for (let i = 0; i + jml <= n.length; i += jml) { const u = n.slice(i, i + jml); if (K === 'H') x = r ? x + u[0] : u[0]; else if (K === 'V') y = r ? y + u[0] : u[0]; else if (K === 'A') { x = r ? x + u[5] : u[5]; y = r ? y + u[6] : u[6]; } else { for (let j = 0; j < jml - 2; j += 2) t(r ? x + u[j] : u[j], r ? y + u[j + 1] : u[j + 1]); const a = u[jml - 2], c = u[jml - 1]; x = r ? x + a : a; y = r ? y + c : c; } if (K === 'M' && !i) { sx = x; sy = y; } t(x, y); } }); return b;
  }
  const Jalur = window.Path2D; window.Path2D = class extends Jalur { constructor(d) { super(d); if (typeof d === 'string') KOTAK.set(this, d); } };
  const kotakJalur = p => { let b = KOTAK.get(p); if (typeof b === 'string') KOTAK.set(p, b = kotakTulis(b)); return b || [0, 0, 1e3, 1e3]; };
  /** Ukuran satu satuan gambar di kanvas ini, dan dibanding gambar 1080. */
  const besar = c => { const m = c.getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1e-6; };
  function lukis(c, k, b, w, isi, tepi) {
    if (A.diam) return isi(); const op = c.globalCompositeOperation, asal = w ? c.strokeStyle : c.fillStyle, q = gaya(asal), s = besar(c), u = DASAR ? s / DASAR : 1, a = q ? q[3] * c.globalAlpha : 1, pj = w ? Math.hypot(b[2] - b[0], b[3] - b[1]) + w : 0, l = w ? Math.min(pj, w) : Math.min(b[2] - b[0], b[3] - b[1]), p = w ? pj : Math.max(b[2] - b[0], b[3] - b[1]);
    if (op === 'screen' || op === 'lighten' || op === 'lighter' || op === 'overlay' || op === 'soft-light') return; if (op !== 'source-over') return isi();
    if (c.shadowBlur || c.shadowOffsetY) c.shadowColor = 'rgba(0,0,0,0)'; if (a < A.samar) return; if (p * u < A.kecil || l * u < (A.tipis || 0)) return;
    const kunci = w ? 'strokeStyle' : 'fillStyle', t = Math.min(A.tepi / Math.sqrt(u), (w ? w * .8 : l * .22)), bertepi = A.tepi && a > .8 && !k.klip && l * u >= (w ? A.garis : A.sempit), lw = c.lineWidth, sj = c.lineJoin, ss = c.strokeStyle;
    if (SATU === 1) { if (!bertepi) return; if (w) { c.strokeStyle = TINTA; c.lineWidth = w + t * 2; isi(); } else { c.strokeStyle = TINTA; c.lineWidth = t * 2; c.lineJoin = 'round'; tepi(); } c.lineWidth = lw; c.lineJoin = sj; c.strokeStyle = ss; return; }
    if (w && bertepi && !SATU) { c.strokeStyle = TINTA; c.lineWidth = w + t * 2; isi(); c.lineWidth = lw; c.strokeStyle = ss; }
    const banyak = !w && bertepi && !SATU && k.n > 2, pudar = c.globalAlpha; /* gumpalan awan dan sejenisnya: garisnya hanya di luar, dan isinya pekat supaya garis di baliknya tidak tembus */ if (banyak) { c.strokeStyle = TINTA; c.lineWidth = t * 2; c.lineJoin = 'round'; tepi(); c.lineWidth = lw; c.lineJoin = sj; c.strokeStyle = ss; }
    if (banyak) c.globalAlpha = 1; if (q) c[kunci] = tulisWarna(banyak ? [q[0], q[1], q[2], 1] : q); isi(); c.globalAlpha = pudar; if (!w && bertepi && !SATU && !banyak) { c.strokeStyle = TINTA; c.lineWidth = t; c.lineJoin = 'round'; tepi(); c.lineWidth = lw; c.lineJoin = sj; c.strokeStyle = ss; } if (q) c[kunci] = asal;
  }
  /** Memasang pena ke satu kanvas, sekali saja. */
  function pasang(c) {
    if (KEADAAN.has(c)) return; const k = { b: [1e9, 1e9, -1e9, -1e9], n: 0, klip: 0, tumpuk: [] }; KEADAAN.set(c, k); const t = (x, y) => { const b = k.b; k.utuh = 0; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }, ganti = (n, f) => { const asli = ASLI[n]; c[n] = function (...a) { f(...a); return asli.apply(c, a); }; };
    ganti('beginPath', () => { k.b = [1e9, 1e9, -1e9, -1e9]; k.n = 0; }); ganti('moveTo', (x, y) => { k.n++; t(x, y); }); ganti('lineTo', t); ganti('quadraticCurveTo', (a, b, x, y) => { t((a + x) / 2, (b + y) / 2); t(x, y); }); ganti('bezierCurveTo', (a, b, p, q, x, y) => { t((a + p) / 2, (b + q) / 2); t(x, y); });
    ganti('arc', (x, y, r) => { t(x - r, y - r); t(x + r, y + r); }); ganti('ellipse', (x, y, a, b) => { t(x - a, y - b); t(x + a, y + b); }); ['rect', 'roundRect'].forEach(n => ganti(n, (x, y, w, h) => { t(x, y); t(x + w, y + h); k.utuh = 1; }));
    { const asli = ASLI.closePath; c.closePath = () => { if (!A || !k.utuh) asli.call(c); }; } // kotak sudah tertutup; ditutup lagi meninggalkan satu titik tinta di pojoknya
    ganti('save', () => k.tumpuk.push(k.klip)); ganti('restore', () => { if (k.tumpuk.length) k.klip = k.tumpuk.pop(); }); ganti('clip', () => { k.klip++; });
    c.fill = (...a) => { if (!A) return ASLI.fill.apply(c, a); const p = a[0] instanceof Jalur ? a[0] : null; lukis(c, k, p ? kotakJalur(p) : k.b, 0, () => ASLI.fill.apply(c, a), () => (p ? ASLI.stroke.call(c, p) : ASLI.stroke.call(c))); };
    c.stroke = (...a) => { if (!A) return ASLI.stroke.apply(c, a); const p = a[0] instanceof Jalur ? a[0] : null; lukis(c, k, p ? kotakJalur(p) : k.b, c.lineWidth, () => ASLI.stroke.apply(c, a)); };
    c.fillRect = (x, y, w, h) => { if (!A) return ASLI.fillRect.call(c, x, y, w, h); lukis(c, k, [x, y, x + w, y + h], 0, () => ASLI.fillRect.call(c, x, y, w, h), () => ASLI.strokeRect.call(c, x, y, w, h)); };
    ['fillText', 'strokeText'].forEach(n => { c[n] = (...a) => { if (A && A.huruf && parseFloat((c.font.match(/([\d.]+)px/) || [0, 99])[1]) * (DASAR ? besar(c) / DASAR : 1) < A.huruf) return; ASLI[n].apply(c, a); }; });
    ['createLinearGradient', 'createRadialGradient'].forEach(n => { c[n] = (...a) => { const q = ASLI[n].apply(c, a); if (A) { const h = []; h.bulat = n === 'createRadialGradient'; HENTI.set(q, h); q.addColorStop = (o, w) => { h.push(urai(w)); CanvasGradient.prototype.addColorStop.call(q, o, w); }; } return q; }; });
  }
  /** Menjalankan f dengan gaya m. Di dalamnya boleh ada pena lain; yang luar kembali sesudahnya. */
  function pakai(m, f) { const lama = A, klip = g; pasang(g); const k = KEADAAN.get(g), kl = k.klip; A = m; k.klip = 0; try { return f(); } finally { A = lama; KEADAAN.get(klip).klip = kl; } }
  /** Beberapa bentuk yang menyatu, misalnya paha dan betis atau gerombol daun: garis tepinya hanya di luar. */
  function gabung(f) { if (!A || !A.tepi || SATU) return f(); SATU = 1; try { f(); SATU = 2; return f(); } finally { SATU = 0; } }
  /** Gambar yang sudah mengatur garisnya sendiri. */
  const bebas = f => { const lama = A; A = null; try { return f(); } finally { A = lama; } };
  return { TINTA, pakai, gabung, bebas, urai, aktif: () => A, /** k: satu satuan gambar 1080 di kanvas ini. Garis tepi benda yang dikecilkan jadi tidak ikut setipis bendanya. */ dasar: (k, f) => { const lama = DASAR; DASAR = k; try { return f(); } finally { DASAR = lama; } } };
})();
