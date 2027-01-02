// Alat untuk benda Pustaka yang rinci (semua berkas benda-*.js): warna bertingkat, bayangan, dan bahan seperti logam, kaca, kayu, dan kain. Dimuat setelah latar-alat.js.
// Titik nol benda: tengah bawah, lantainya di y 0. Cahaya datang dari KIRI ATAS, sama dengan latar: sisi kiri dan atas terang, sisi kanan dan bawah gelap.
const BENDA_ALAT = (() => {
  const { TUA, TOSKA, MERAH, EMAS, KAYU, KAYU2, HIJ, BIRU, ABU, KREM, poli, busur, miring, daun, isi: P, gores: G, kata: T } = STOK.ALAT, { nada, tegak, datar, pijar, rona, di, dalam, acak, ulang } = LATAR_ALAT;
  const W = '#ffffff', PINK = '#e2568a', UNGU = '#8a5cc2', HITAM = '#2b353d', K = kotak, E = bulat;
  /** Menggambar f dengan keburaman a, dikalikan dengan keburaman yang sedang berlaku. */
  const pudar = (a, f) => { g.save(); g.globalAlpha *= a; f(); g.restore(); };
  /** Benda yang dipegang tokoh tidak punya bayangan lantai. Diatur perender.js. */
  const SAAT = { dipegang: false }, jatuh = (...a) => SAAT.dipegang || LATAR_ALAT.jatuh(...a);
  /** Bayangan lembut di lantai. w: setengah lebar benda. */
  const alas = (w, x = 0, y = 2, a = .34) => jatuh(x, y, w * 1.12, a, Math.max(9, w * .13));
  /** Hanya menggambar di dalam jalur SVG d. Untuk corak, lipatan, dan bayangan yang tidak boleh keluar dari bentuknya. */
  const dalamJalur = (d, f) => { g.save(); g.clip(new Path2D(d)); f(); g.restore(); };
  /** Kilap lonjong putih. putar dalam radian. */
  const kilap = (x, y, a, b, k = .42, putar = 0) => pudar(k, () => { g.fillStyle = W; g.beginPath(); g.ellipse(x, y, a, b, putar, 0, 7); g.fill(); });
  /** Warna bertingkat siap pakai. Mendatar untuk bidang tegak dan tabung, tegak untuk bidang datar, bola untuk yang bulat. */
  const sisi = (x, w, c) => datar(x, w, nada(c, 1.26), nada(c, 1.06), c, nada(c, .74)), turun = (y, h, c) => tegak(y, h, nada(c, 1.24), c, nada(c, .8));
  const bola = (x, y, r, c) => pijar(x - r * .34, y - r * .4, r * 1.6, nada(c, 1.5), nada(c, 1.08), c, nada(c, .66));
  const logam = (x, w, c = '#a9b6be') => datar(x, w, nada(c, .8), nada(c, 1.5), nada(c, 1.15), nada(c, .72), nada(c, 1.05)), emas = (x, w) => datar(x, w, '#c98a1c', '#ffe79a', '#f2b632', '#b97612', '#e9b03a');
  /** Kotak bertingkat dengan garis terang di tepi atas dan gelap di tepi bawah. */
  const papan = (x, y, w, h, r, c, arah = 0) => { K(x, y, w, h, r, arah ? turun(y, h, c) : sisi(x, w, c)); const k = Math.min(r, 12); K(x + k, y + 3, w - 2 * k, 4, 2, 'rgba(255,255,255,.45)'); K(x + k, y + h - 6, w - 2 * k, 4, 2, 'rgba(20,16,30,.18)'); };
  /** Serat kayu di dalam kotak. */
  const serat = (x, y, w, h, c = KAYU, n = 4) => dalam(x, y, w, h, 3, () => ulang(n, i => pudar(.3, () => G(nada(c, .62), 2.5, `M${x} ${y + (i + .6) * h / n}q${w * .25} ${(acak(i) - .5) * h / n} ${w * .5} 0t${w * .5} ${(acak(i, 2) - .5) * h / n * .6}`)))) ;
  /** Kaca bening: isi kebiruan, tepi terang, dan kilap miring. */
  const kaca = (x, y, w, h, r = 8, c = '#bfe2ee') => { K(x, y, w, h, r, rona(x, y, x + w, y + h, nada(c, 1.5), c, nada(c, .86))); dalam(x, y, w, h, r, () => pudar(.5, () => { poli(W, [[x + w * .18, y], [x + w * .44, y], [x + w * .1, y + h], [x - w * .16, y + h]]); poli(W, [[x + w * .54, y], [x + w * .62, y], [x + w * .28, y + h], [x + w * .2, y + h]]); })); };
  /** Uap yang naik pelan. o.t dari benda. */
  const asap = (o, y, X = [-46, 0, 46]) => X.forEach((x, i) => { const t = (o.t || 0) * 1.6 + i * 2; pudar(.5, () => G(W, 10, `M${x} ${y}q${-18 + Math.sin(t) * 7} -22 0 -44t${Math.sin(t + 1) * 9} -42`)); });
  /** Gelas bening berisi minuman. a: setengah lebar atas, b: bawah, penuh: tinggi isinya 0..1. */
  const gelas = (c, h, a, b, penuh = .8) => { alas(b); const jalur = `M${-a} ${-h}H${a}L${b} -12Q${b - 2} 0 ${b - 14} 0H${14 - b}Q${2 - b} 0 ${-b} -12Z`; P(datar(-a, a * 2, 'rgba(236,249,253,.78)', 'rgba(190,222,233,.5)', 'rgba(150,196,212,.72)'), jalur); dalamJalur(jalur, () => { const y = -h * penuh, l = b + (a - b) * penuh; P(datar(-l, l * 2, nada(c, 1.22), c, nada(c, .78)), `M${-l + 9} ${y}H${l - 9}L${b - 9} -12H${9 - b}Z`); E(0, y, l - 9, (l - 9) * .15, nada(c, 1.3)); }); pudar(.62, () => P(W, `M${-a + 17} ${-h + 16}h13L${-b + 23} -26h-11Z`)); E(0, -h, a, a * .15, 'rgba(255,255,255,.5)'); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -h, a, a * .15, 0, 0, 7); g.stroke(); };
  /** Mangkuk berisi. c: warna luar, kuah: warna permukaan isinya. Isi (bakso, mi) digambar sesudahnya di sekitar y -h. */
  const mangkuk = (c, kuah, w = 170, h = 140, pita) => { alas(w * .62); const d = `M${-w} ${-h}H${w}Q${w * .94} -18 ${w * .42} -8V-4Q${w * .42} 0 ${w * .36} 0H${-w * .36}Q${-w * .42} 0 ${-w * .42} -4V-8Q${-w * .94} -18 ${-w} ${-h}Z`; P(datar(-w, w * 2, nada(c, 1.2), c, nada(c, .94), nada(c, .7)), d); dalamJalur(d, () => { if (pita) { G(pita, 15, `M${-w} ${-h * .66}Q0 ${-h * .3} ${w} ${-h * .66}`); G(nada(pita, 1.4), 4, `M${-w} ${-h * .54}Q0 ${-h * .18} ${w} ${-h * .54}`); } P('rgba(20,16,30,.12)', `M${w * .3} 0Q${w * .86} ${-h * .3} ${w} ${-h}V0Z`); }); kilap(-w * .68, -h * .62, 11, h * .2, .7, .28); E(0, -h, w, w * .2, tegak(-h - w * .2, w * .4, nada(c, 1.3), nada(c, .84))); E(0, -h + 3, w * .91, w * .16, tegak(-h - w * .16, w * .32, nada(kuah, .8), kuah, nada(kuah, 1.16))); };
  const piring = (w = 200, c = '#ffffff') => { alas(w * .72); E(0, -9, w * .5, 12, nada(c, .68)); E(0, -17, w, w * .16, nada(c, .76)); E(0, -23, w, w * .155, tegak(-23 - w * .16, w * .32, c, nada(c, .9))); E(0, -22, w * .7, w * .1, tegak(-22 - w * .1, w * .2, nada(c, .84), nada(c, .98))); pudar(.9, () => { g.strokeStyle = W; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -24, w * .95, w * .142, 0, 2.6, 4.4); g.stroke(); }); };
  /** Botol bulat berlabel. */
  const botol = (c, tutup, label, s, w = 74, h = 300) => { alas(w); const d = `M-24 ${-h}H24Q${w} ${-h + 34} ${w} ${-h + 90}V-16Q${w} 0 ${w - 16} 0H${16 - w}Q${-w} 0 ${-w} -16V${-h + 90}Q${-w} ${-h + 34} -24 ${-h}Z`; P(sisi(-w, w * 2, c), d); dalamJalur(d, () => { if (label) { blok(-w, -172, w * 2, 112, datar(-w, w * 2, nada(label, 1.1), label, nada(label, .84))); blok(-w, -172, w * 2, 5, 'rgba(255,255,255,.6)'); blok(-w, -65, w * 2, 5, 'rgba(20,16,30,.16)'); T(s, 0, -102, Math.min(46, w * 2.6 / s.length), label === W || label === KREM ? TUA : W); } pudar(.45, () => K(-w + 13, -h + 66, 13, h - 90, 7, W)); }); K(-25, -h - 46, 50, 52, 8, sisi(-25, 50, tutup)); ulang(5, i => K(-19 + i * 9, -h - 40, 3, 32, 1, 'rgba(20,16,30,.2)')); K(-29, -h - 2, 58, 10, 5, nada(tutup, .8)); };
  /** Kemasan plastik atau kardus tegak dengan label. */
  const kemasan = (c, s, w = 110, h = 300, c2 = W) => { alas(w); const d = `M${-w} ${-h + 14}Q${-w} ${-h} ${-w + 14} ${-h}H${w - 14}Q${w} ${-h} ${w} ${-h + 14}V-14Q${w} 0 ${w - 14} 0H${14 - w}Q${-w} 0 ${-w} -14Z`; P(sisi(-w, w * 2, c), d); dalamJalur(d, () => { blok(-w, -h, w * 2, 34, nada(c, .8)); ulang(Math.round(w / 7), i => blok(-w + 4 + i * 14, -h, 4, 34, nada(c, 1.06))); P('rgba(255,255,255,.16)', `M${-w} ${-h + 34}H${-w * .3}L${-w * .7} 0H${-w}Z`); }); K(-w + 16, -h * .7, w * 2 - 32, h * .34, 12, tegak(-h * .7, h * .34, nada(c2, 1.1), nada(c2, .93))); T(s, 0, -h * .53 + 16, Math.min(54, w * 3 / s.length), c); };
  /** Roda kendaraan dengan alur ban, pelek berkilau, dan jari-jari. */
  const roda = (x, y, r, velg = '#c9d3da', n = 5) => { E(x, y, r, r, pijar(x - r * .3, y - r * .3, r * 1.4, '#4a555e', '#232a30', '#11161a')); ulang(20, i => { const a = i * .314; G('#0c1013', 3, `M${x + Math.cos(a) * r * .9} ${y + Math.sin(a) * r * .9}L${x + Math.cos(a) * r * .99} ${y + Math.sin(a) * r * .99}`); }); E(x, y, r * .64, r * .64, '#14191d'); E(x, y, r * .58, r * .58, pijar(x - r * .2, y - r * .24, r, nada(velg, 1.5), velg, nada(velg, .6))); ulang(n, i => { const a = i * 6.283 / n - 1.57; G(nada(velg, .55), r * .13, `M${x + Math.cos(a) * r * .2} ${y + Math.sin(a) * r * .2}L${x + Math.cos(a) * r * .46} ${y + Math.sin(a) * r * .46}`); }); E(x, y, r * .17, r * .17, pijar(x - 3, y - 3, r * .3, W, nada(velg, .7))); };

  // Untuk benda yang bisa bicara. Wajahnya selalu lewat muka() di orang.js (hidup(o, x, y, skala, lain)) supaya 15 emosinya sama; napas(o) = naik turun badan.
  const { hidup, napas } = STOK.ALAT, geraknya = (o, x) => (o.tangan || STOK.TANGAN[o.rasa] || STOK.TANGAN.biasa)[x > 0 ? 1 : 0];
  const ruas = (q, w, c) => { garis(q, w, nada(c, .74)); garis(q.map(([x, y]) => [x - w * .1, y - w * .06]), w * .74, c); garis(q.map(([x, y]) => [x - w * .24, y - w * .1]), w * .2, nada(c, 1.4)); };
  /** Tangan kecil dari (x, y), mengikuti emosi. */
  const tangan = (o, x, y, c, w = 30, p = .62) => { const q = Math.sign(x), [dx, dy] = geraknya(o, x), hx = x + q * 34 + dx * p, hy = y + dy * p; ruas([[x, y], [(x + hx) / 2 + q * 34, (y + hy) / 2 + 24], [hx, hy]], w, c); E(hx, hy, w * .74, w * .74, bola(hx, hy, w * .74, nada(c, 1.12))); };
  /** Dua kaki bersepatu. x: jarak dari tengah, y: pangkal kaki. */
  const kaki = (x, y, c, sp) => [-1, 1].forEach(q => { ruas([[q * x, y], [q * x, -20]], 26, c); const a = q * (x + 12); P(pijar(a - 14, -30, 62, nada(sp, 1.5), nada(sp, 1.1), nada(sp, .7)), `M${a - 40} -12Q${a - 40} -37 ${a} -37T${a + 40} -12Z`); K(a - 42, -14, 84, 14, 7, tegak(-14, 14, '#f4f7f8', '#a9b6be')); kilap(a - 15, -28, 9, 4, .5); });

  /** Mendaftarkan benda: { id(o, sudut) { ... } }. o.t: detik, untuk yang bergerak. sudut hanya untuk yang punya lebih dari satu. */
  const daftar = semua => Object.entries(semua).forEach(([id, f]) => { STOK.objek[id] = (s, o = {}) => { g.save(); f(o || {}, s || 'depan'); g.restore(); }; });
  return { TUA, TOSKA, MERAH, EMAS, KAYU, KAYU2, HIJ, BIRU, ABU, KREM, W, PINK, UNGU, HITAM, poli, busur, miring, daun, P, G, T, K, E, nada, tegak, datar, pijar, rona, di, dalam, acak, ulang, jatuh, pudar, alas, dalamJalur, kilap, sisi, turun, bola, logam, emas, papan, serat, kaca, asap, gelas, mangkuk, piring, botol, kemasan, roda, hidup, napas, ruas, tangan, kaki, daftar, SAAT };
})();
if (typeof window !== 'undefined') window.BENDA_ALAT = BENDA_ALAT;
