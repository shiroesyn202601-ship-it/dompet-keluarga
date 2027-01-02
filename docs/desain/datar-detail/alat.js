// Rancangan gaya "Datar Detail": alat gambar dan wajahnya. Dipakai ../datar-detail.html, belum dipakai studio.
// Aturannya: warna rata, satu cahaya dari kiri atas, teduhnya satu bidang bertepi tegas. Tidak ada gradasi, kilap, kabur, atau garis tepi.
// Memakai g, jepit, bulat, garis, bentuk, kotak, F, tulis dari web/promosi-halus.js dan panggung, serta EKSPRESI supaya 30 ekspresinya sama dengan gaya lain.
const DD = (() => {
  const TINTA = '#2a1a16', J = new Map(), jalur = d => { if (typeof d !== 'string') return d; let p = J.get(d); if (!p) { if (J.size > 4000) J.clear(); J.set(d, p = new Path2D(d)); } return p; };
  const urai = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, susun = a => '#' + a.map(v => Math.round(jepit(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  /** f < 1: nada teduh (sedikit lebih hangat), f > 1: nada terang. */
  const nada = (c, f) => { const [r, b, d] = urai(c); return f <= 1 ? susun([r * f ** .8, b * f ** 1.15, d * f ** 1.02]) : susun([r, b, d].map(v => v + (255 - v) * (f - 1))); };
  const isi = (c, d) => { g.fillStyle = c; g.fill(jalur(d)); }, gores = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(jalur(d)); };
  const di = (x, y, f, s = 1, r = 0, sy = Math.abs(s)) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, sy); f(); g.restore(); };
  const dalam = (d, f) => { g.save(); g.clip(jalur(d)); f(); g.restore(); };
  /** Satu bidang warna dengan teduh bertepi tegas di sisi kanan bawah. f: isi tambahan (motif, lipatan) yang dipotong mengikuti bidangnya, di bawah teduh. */
  const bidang = (c, d, { x = 16, y = 5, k = .86, f } = {}) => {
    const p = jalur(d); isi(c, p); g.save(); g.clip(p); if (f) f();
    const luar = new Path2D(); luar.rect(-900, -1200, 1800, 2400); luar.addPath(p, new DOMMatrix([1, 0, 0, 1, -x, -y])); const a = nada(c, k); if (f) { g.globalCompositeOperation = 'multiply'; g.fillStyle = susun(urai(a).map((v, i) => 255 * v / Math.max(urai(c)[i], 1))); } else g.fillStyle = a; g.fill(luar, 'evenodd'); g.restore();
  };
  const lonjong = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${a * 2} 0a${a} ${b} 0 1 0 ${-a * 2} 0Z`, petak = (x, y, w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); return `M${x + r} ${y}h${w - r * 2}a${r} ${r} 0 0 1 ${r} ${r}v${h - r * 2}a${r} ${r} 0 0 1 ${-r} ${r}h${r * 2 - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${r * 2 - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`; };
  /** Lengan: pita melengkung yang mengecil. a..b: bagian lengkungnya (0 bahu, 1 pergelangan), w1, w2: setengah tebalnya di bahu dan pergelangan. */
  const pita = (P, a, b, w1, w2, topi = true) => {
    const [[x0, y0], [x1, y1], [x2, y2]] = P, kiri = [], kanan = [], n = 26; let awal;
    for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2, dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1), h = Math.hypot(dx, dy) || 1, w = w1 + (w2 - w1) * t; if (!i) awal = [x, y, w]; kiri.push([x - dy / h * w, y + dx / h * w]); kanan.push([x + dy / h * w, y - dx / h * w]); }
    const p = new Path2D(); kiri.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); kanan.reverse().forEach(q => p.lineTo(...q)); p.closePath(); if (!topi) return p;
    const l = new Path2D(); l.addPath(p); l.moveTo(awal[0] + awal[2], awal[1]); l.arc(awal[0], awal[1], awal[2], 0, Math.PI * 2, true); l.closePath(); return l;
  };
  /** Menggambar jalur gabungan: warna dasar, lalu teduh di sisi kanan bawah. */
  const pitaBidang = (c, p, k = .86) => { isi(c, p); g.save(); g.clip(p); const s = nada(c, k); g.fillStyle = s; g.beginPath(); g.rect(-900, -1200, 1800, 2400); g.fill(); g.translate(-11, -7); g.fillStyle = c; g.fill(p); g.restore(); };
  /** Tangan di (x, y), r = arah lengan bawah. jenis: santai, buka, genggam, telunjuk, jempol. q: sisi ibu jari di layar (-1 kiri, 1 kanan). */
  function tangan(x, y, r, S, jenis, q) {
    const T = nada(S, .8), a = r - Math.PI / 2; g.save(); g.translate(x, y);
    if (jenis === 'genggam') { bidang(S, 'M-27 -8C-30 -26 -12 -31 2 -31C20 -31 30 -20 29 -2C29 18 20 30 0 30C-20 30 -26 12 -27 -8Z', { x: 7, y: 5 }); [-13, 1, 15].forEach(v => gores(T, 3.5, `M${-22 * q} ${v}Q${-6 * q} ${v + 3} ${4 * q} ${v}`)); gores(nada(S, .9), 15, `M${20 * q} -20Q${6 * q} -24 ${-4 * q} -17`); g.restore(); return; }
    if (jenis === 'jempol') { gores(S, 19, `M${-q * 2} -10Q${-q * 2} -30 ${q * 4} -50`); bidang(S, lonjong(0, 4, 31, 28), { x: 7, y: 5 }); [-6, 6, 18].forEach(v => gores(T, 3.5, `M${-q * 4} ${v}H${-q * 26}`)); g.restore(); return; }
    g.rotate(a); q *= Math.cos(a) >= 0 ? 1 : -1;
    if (jenis === 'santai') { gores(S, 15, `M${q * 17} 0Q${q * 27} 12 ${q * 23} 27`); isi(S, 'M-23 -14H23C27 6 26 22 24 34C22 46 12 46 10 42C6 50 -4 50 -6 44C-12 50 -20 46 -22 36C-26 20 -27 4 -23 -14Z'); [-12, 1, 13].forEach((v, i) => gores(T, 3.2, `M${v} ${18 - i % 2 * 3}V41`)); gores(T, 3.2, `M${q * 15} 6Q${q * 19} 14 ${q * 16} 22`); }
    else { const jari = jenis === 'telunjuk' ? [[q * 13, 10, q * 15, 62, 16]] : [[-19, 16, -27, 47, 14.5], [-6.5, 20, -9, 59, 15], [7.5, 20, 9, 59, 15], [20, 15, 27, 46, 14]];
      if (jenis !== 'telunjuk') gores(S, 16, `M${q * 14} 0Q${q * 30} 6 ${q * 42} 22`); jari.forEach(([b, c, d, e, w]) => gores(S, w, `M${b} ${c}L${d} ${e}`)); isi(S, 'M-22 -14H22C31 0 31 16 25 26C12 36 -12 36 -25 26C-31 16 -31 0 -22 -14Z');
      if (jenis === 'telunjuk') [0, 1, 2].forEach(i => gores(T, 3.2, `M${-q * (2 + i * 9)} 12V30`)); else { gores(T, 3, `M${q * 20} 5Q${q * 6} 8 ${q * 3} 20`); gores(T, 3, `M-16 15Q0 20 15 13`); } }
    g.restore();
  }
  const tetes = (x, y, r) => isi('#8fd0ee', `M${x} ${y - r * 2}Q${x + r * 1.5} ${y + r * .2} ${x} ${y + r}Q${x - r * 1.5} ${y + r * .2} ${x} ${y - r * 2}`);
  const { RAUT, MATA } = EKSPRESI;
  /** Wajah dari depan, semua ekspresi. kulit: hanya orang. bulu: bulu mata. bibir: warna bibir. alis: warna alis. tebal: tebal alis. */
  function muka({ rasa = 'biasa', mulut = 0, lirik = 0, t = 0, benih = 0, alis = TINTA, tebal = 1, kulit, bulu, bibir, kumis, tua, senyumLebar = 1, tanpaMulut, garisMata = TINTA }) {
    const ru = RAUT[rasa] || RAUT.biasa, mt = ru.mata, ada = new Set((ru.tambahan || '').split(' ')), m = jepit(mulut), kedip = !['besar', 'gentar', 'selidik'].includes(mt) && (t + benih) % 3.1 < .12, D = [-1, 1], T = kulit ? nada(kulit, .8) : 'rgba(20,16,30,.28)', pipi = (c, a, b, y = 30) => D.forEach(s => bulat(s * 73, y, a, b, c));
    if (ada.has('merah')) pipi('rgba(235,70,80,.5)', 27, 17); else if (ada.has('gembung')) pipi('rgba(240,90,90,.5)', 30, 26, 40); else if (ada.has('panas')) pipi('rgba(216,38,30,.34)', 30, 19); else if (ada.has('mual')) pipi('rgba(92,160,70,.36)', 29, 20, 32); else pipi(`rgba(238,84,84,${ada.has('pipi') ? .36 : .22})`, 21, 13);
    if (ada.has('pucat')) D.forEach(s => [0, 12, 24].forEach((q, i) => gores('rgba(70,98,170,.55)', 4, `M${s * (64 + q)} 22V${40 + i % 2 * 9}`)));
    if (tua) D.forEach(s => { gores(T, 4, `M${s * 88} -14l${s * 9} -7M${s * 89} -4l${s * 11} 0`); gores(T, 4.5, `M${s * 33} 29Q${s * 52} 42 ${s * 50} 62`); });
    if (ada.has('kantung') || tua) D.forEach(s => gores(T, 4, `M${s * 48 - 15} 25Q${s * 48} 33 ${s * 48 + 15} 25`)); if (ada.has('kerut')) [-7, 7].forEach(x => gores(T, 5, `M${x} -42L${x * .8} -26`));
    D.forEach(s => {
      const x = s * 48;
      if (mt === 'senyum' || (mt === 'kedip' && s < 0)) gores(garisMata, 9, `M${x - 23} 3Q${x} -24 ${x + 23} 3`);
      else if (mt === 'rapat') gores(garisMata, 9, `M${x - 23} -11Q${x} 14 ${x + 23} -11`);
      else if (mt === 'hati') di(x, -8, () => isi('#f0334f', 'M0 31C-48 -2 -33 -35 -14 -31Q-3 -28 0 -15Q3 -28 14 -31C33 -35 48 -2 0 31Z'), 1 + Math.sin(t * 7) * .07);
      else if (mt === 'koin') { bulat(x, -7, 30, 30, '#c98a12'); bulat(x, -7, 24, 24, '#f8c93c'); tulis('Rp', x, 2, F(800, 26), '#8a5a0a', 'center'); }
      else if (mt === 'titik') { bulat(x, -6, 27, 31, '#fff'); bulat(x + lirik * 6, -6, 5, 6, TINTA); }
      else if (mt === 'pusar') { bulat(x, -6, 27, 28, '#fff'); di(x, -6, () => { g.rotate(t * 5 * s); let d = 'M0 0'; for (let i = 1; i < 40; i++) d += `L${(Math.cos(i * .38) * i * .54).toFixed(1)} ${(Math.sin(i * .38) * i * .54).toFixed(1)}`; gores(TINTA, 5, d); }); }
      else if (kedip || mt === 'tutup') { gores(garisMata, 7.5, `M${x - 21} -5Q${x} ${mt === 'tutup' ? 12 : 4} ${x + 21} -5`); if (bulu) gores(garisMata, 5, `M${x + s * 20} -4l${s * 9} 3`); }
      else {
        let [rx, ry, ix, iy, gx, gy, kl, kd, kb] = MATA[mt]; if (s < 0) { if (mt === 'ganjil') { ry = 21; kl = .3; kd = .34; kb = .14; } if (mt === 'sipit') { kl = .46; kd = .52; kb = .26; } if (mt === 'picing') { kl = .5; kd = .56; kb = .34; } }
        const atas = -6 - ry, Y = k => atas + ry * 2 * k, tirai = kl + kd > 0, [ya, yb] = s < 0 ? [Y(kl), Y(kd)] : [Y(kd), Y(kl)], bawah = Y(1 - kb), px = x + lirik * 9 + (mt === 'tajam' ? -s * gx : gx) + (mt === 'gentar' ? Math.sin(t * 38) * 1.6 : 0), py = -6 + gy - (kulit && mt === 'biasa' ? 2.5 : 0); if (kulit && mt === 'biasa') { ix *= 1.1; iy *= 1.16; ry = 24; }
        if (kulit) bulat(x, -10, rx + 2, ry + 3, nada(kulit, .88)); // kelopak
        g.save(); g.beginPath(); g.moveTo(x - rx - 4, tirai ? ya : atas - 4); g.lineTo(x + rx + 4, tirai ? yb : atas - 4); g.lineTo(x + rx + 4, kb ? bawah : Y(1) + 4); g.lineTo(x - rx - 4, kb ? bawah : Y(1) + 4); g.closePath(); if (tirai || kb) { if (kulit) { g.save(); bulat(x, -6, rx, ry, nada(kulit, .9)); g.restore(); } g.clip(); }
        bulat(x, -6, rx, ry, '#ffffff'); g.beginPath(); g.ellipse(x, -6, rx, ry, 0, 0, 7); g.clip(); bulat(px, py, ix, iy, '#4a2a1c'); bulat(px, py + 1, ix * .7, iy * .7, '#1d110d'); g.fillStyle = 'rgba(42,26,40,.16)'; g.fillRect(x - rx, atas, rx * 2, (tirai ? Math.min(ya, yb) - atas : 0) + ry * .42); const k = iy / 15; bulat(px + 5 * k, py - 6 * k, 4.4 * k, 4.4 * k, '#ffffff'); if (ada.has('genang')) bulat(x, Y(1) + 1, rx, 13, '#8fd0ee'); g.restore();
        if (tirai) gores(garisMata, mt === 'tajam' ? 9 : 7.5, `M${x - rx - 2} ${ya}L${x + rx + 2} ${yb}`); else { g.strokeStyle = garisMata; g.lineWidth = 6.5; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, -6, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
        if (bulu) { const e = tirai ? (s < 0 ? ya : yb) : -6 - ry * .45; gores(garisMata, 5.5, `M${x + s * (rx - 2)} ${e}l${s * 11} -7`); }
      }
      // Alis: ruas yang tebal di dalam dan runcing di luar
      const al = ru.alis.length === 4 && s < 0 ? ru.alis.slice(2) : ru.alis, [a, b] = al, naik = ['kaget', 'ngakak', 'senang', 'kagum', 'melongo', 'naksir'].includes(rasa) ? 13 : rasa === 'biasa' ? 10 : 6, w = (rasa === 'marah' ? 6.5 : 4.3) * tebal, x1 = s * 79, x2 = s * 24, xm = (x1 + x2) / 2, ym = (a + b) / 2 - naik;
      isi(alis, `M${x1} ${a + 1}Q${xm} ${ym - w * 1.5} ${x2} ${b - w}Q${x2 - s * 6} ${b} ${x2} ${b + w}Q${xm} ${ym + w * .9} ${x1} ${a + 1}Z`); gores(alis, 4.5, `M${x1} ${a + 1}Q${xm} ${ym - w * .3} ${x2} ${b}`);
      if (ada.has('air')) { const y = (t * 60 + s * 9) % 34; gores('#8fd0ee', 13, `M${x} 14V${42 + y}`); bulat(x, 50 + y, 9, 11, '#8fd0ee'); }
    });
    if (kulit) { if (ada.has('hidung')) bulat(1, 21, 17, 13, 'rgba(232,60,60,.45)'); isi(T, 'M4 -4C7 8 17 16 16 24C15 32 6 32 0 31C-7 32 -14 30 -14 23C-10 28 -3 26 1 27C7 27 9 22 6 15C4 9 3 3 4 -4Z'); }
    if (!tanpaMulut) {
      g.save(); if (!kulit) { g.translate(0, 54); g.scale(.9, .9); g.translate(0, -54); }
      const buka = ru.buka, diam = ru.lebar || 0, n = m > .08 ? jepit(diam * .4 + m * .78, .1, 1.05) : diam;
      if (n > 0) {
        const w = { tawa: 29 + n * 13, murung: 24 + n * 11, geram: 30 + n * 7, o: 14 + n * 11, gigil: 32, jerit: 26 + n * 11, julur: 29 + n * 12, mual: 30 }[buka], [a, b] = { tawa: [48, 62 + n * 40], murung: [55 - n * 10, 66 + n * 30], geram: [50 - n * 6, 66 + n * 24], o: [57 - n * 18, 63 + n * 32], gigil: [52, 68 + n * 12], jerit: [48 - n * 4, 66 + n * 34], julur: [49, 62 + n * 34], mual: [54, 74] }[buka], c = (a + b) / 2;
        const d = buka === 'tawa' || buka === 'julur' ? `M${-w} ${a - 2}Q0 ${a + 6} ${w} ${a - 2}Q${w * .84} ${b} 0 ${b}Q${-w * .84} ${b} ${-w} ${a - 2}Z` : buka === 'murung' || buka === 'mual' ? `M${-w} ${b}Q${-w * .8} ${a} 0 ${a}Q${w * .8} ${a} ${w} ${b}Q0 ${b - 8} ${-w} ${b}Z` : buka === 'o' ? lonjong(0, c, w, (b - a) / 2) : petak(-w, a, w * 2, b - a, 12);
        if (bibir) gores(bibir, 7, d); isi('#6d1f25', d); dalam(d, () => { const gigi = (y, h) => { g.fillStyle = '#ffffff'; g.fillRect(-60, y, 120, h); };
          if (buka === 'geram') { const q = m > .08 ? 2 + n * 11 : 0; gigi(a, c - a - q - 1.5); gigi(c + q + 1.5, b - c); [-20, -7, 7, 20].forEach(x => gores('#d9d3d6', 2.5, `M${x} ${a}V${b}`)); } else if (buka === 'gigil') { gigi(a, b - a); const u = Math.sin(t * 52) * 2; gores('#6d1f25', 4, `M${-w} ${c + 4 + u}L${-w / 2} ${c - 5 + u}L0 ${c + 4 + u}L${w / 2} ${c - 5 + u}L${w} ${c + 4 + u}`); }
          else { if (b - a > 18) { bulat(0, b + 1, w * .68, 14, '#e8757c'); gores('#c9515c', 3, `M0 ${b - 8}V${b}`); } if (buka !== 'murung' && buka !== 'mual') gigi(a - 8, buka === 'o' ? 9 + n * 6 : 15 + n * 9); } });
        if (buka === 'julur' || buka === 'mual') { const h = 30 + Math.sin(t * 7) * 3; kotak(-17, b - 12, 34, h, [0, 0, 17, 17], '#e8757c'); gores('#c9515c', 3.5, `M0 ${b - 10}V${b - 24 + h}`); }
        if (kulit) gores(T, 4.5, `M-10 ${b + 11}Q0 ${b + 15} 10 ${b + 11}`);
      } else { gores(bibir || '#7c2a2c', 8, { murung: 'M-28 74Q0 42 28 74', malu: 'M-20 58Q-2 72 20 58', bingung: 'M-26 66Q-2 46 25 62', curiga: 'M-26 58Q-4 61 24 70', angkuh: 'M-26 58Q12 82 34 44', senyum: `M-30 48Q0 ${80 * senyumLebar} 30 48`, manyun: 'M-15 66Q0 50 15 66', lurus: 'M-25 61H25', kecil: 'M-12 60Q1 66 13 56', melas: 'M-19 70Q0 50 19 70' }[ru.mulut] || 'M-24 54Q0 70 24 54'); if (kulit) gores(T, 4.5, 'M-9 77Q0 81 9 77'); }
      g.restore();
    }
    if (kumis) { isi(kumis, 'M0 33C14 26 34 30 42 40C47 46 54 46 58 43C56 56 38 60 24 54C14 50 6 46 0 46C-6 46 -14 50 -24 54C-38 60 -56 56 -58 43C-54 46 -47 46 -42 40C-34 30 -14 26 0 33Z'); [-1, 1].forEach(s => gores(nada(kumis, 1.3), 3.5, `M${s * 12} 38Q${s * 28} 38 ${s * 38} 48`)); }
    if (ada.has('iler')) { const y = 74 + (t * 12) % 16; gores('#8fd0ee', 7, `M30 64V${y + 6}`); tetes(30, y + 12, 7); }
    if (ada.has('keringat')) { tetes(-94, -46 + (t * 26) % 30, 11); if (!['capek', 'lega'].includes(rasa)) tetes(96, -30 + (t * 30 + 14) % 34, 10); }
  }
  const tanda = (rasa, t) => EKSPRESI.tanda(rasa, t, 'depan', { di: (x, y, f, s = 1, sy = s) => { g.save(); g.translate(x, y); g.scale(s, sy); f(); g.restore(); }, gores, isi, tetes, kilap() {}, pudar: (a, f) => { g.save(); g.globalAlpha *= a; f(); g.restore(); } });
  return { TINTA, nada, isi, gores, di, dalam, bidang, lonjong, petak, pita, pitaBidang, tangan, muka, tanda, tetes, SIKAP: EKSPRESI.SIKAP, TANGAN: EKSPRESI.TANGAN, BEBAS: EKSPRESI.BEBAS, TOKOH: {} };
})();
