// Menggambar rencana.json bingkai demi bingkai di panggung ../video.html. Dimuat setelah stok.js.
const PERENDER = (() => {
  const TAHAN = document.createElement('canvas'); TAHAN.width = L; TAHAN.height = TG; const foto = TAHAN.getContext('2d'); let R;
  /** Area aman gabungan TikTok, Reels, dan Shorts: tulisan berakhir di y 1248. Adegan ikut dinaikkan supaya teks dialog tetap di dada, tidak menutupi wajah. */
  const DASAR = 1248, NAIK = 1490 - DASAR, SISA = document.createElement('canvas'); SISA.width = L; SISA.height = 2; const sisa = SISA.getContext('2d');
  function latar(s, t) { const lukis = () => { g.save(); STOK.latar[s.latar.id](t + s.awal, s.latar); g.restore(); }, utama = g; g = sisa; g.setTransform(1, 0, 0, 1, 0, 2 - TG); lukis(); g = utama; g.save(); g.translate(0, -NAIK); lukis(); g.restore(); g.drawImage(SISA, 0, 1, L, 1, 0, TG - NAIK - 1, L, NAIK + 1); }
  const JEJAK = new Map(); // letak terakhir tiap objek di kanvas, untuk bingkai pilihan di editor
  /** Menyusun waktu sebenarnya: panjang dialog mengikuti rekaman suara kalau sudah ada. suara: { kunci: { d, a } } */
  function siapkan(rencana, suara = {}) {
    let awal = 0; R = { ...rencana, adegan: rencana.adegan.map(s => {
      let kini = 0, taksiran = 0; const dialog = s.dialog.map((q, j) => { const v = suara[`${rencana.id}-${s.id}-${j}`], d = v ? v.d : q.kira_kira, t0 = kini + Math.max(0, q.mulai - taksiran); taksiran = q.mulai + q.kira_kira; kini = t0 + d; return { ...q, t0, d, a: v && v.a, kunci: `${rencana.id}-${s.id}-${j}` }; });
      const baca = Math.max(0, ...s.teks_layar.map(x => x.mulai + (x.sampai_akhir ? x.teks.length / 14 + 1 : x.durasi))), d = !dialog.length ? s.durasi : Math.max(s.durasi_ikut_suara ? baca : s.durasi, kini + .45), o = { ...s, dialog, d, awal }; awal += d; return o;
    }) }; R.durasi = awal; return awal;
  }
  const bicara = (s, t) => s.dialog.find(q => t >= q.t0 && t < q.t0 + q.d), mulut = (q, t) => (q ? (q.a ? Number(q.a[Math.floor((t - q.t0) * FPS)] || 0) / 9 : .25 + .55 * Math.abs(Math.sin((t - q.t0) * 11))) : 0);
  function objek(s, x, t, tangan) {
    const milik = s.dialog.filter(q => q.siapa === x.siapa && !q.di_luar_layar && q.t0 - .08 <= t), kini = milik[milik.length - 1], lalu = milik[milik.length - 2], q = bicara(s, t), aku = q && q.siapa === x.siapa && !q.di_luar_layar, rasa = kini ? kini.emosi : x.emosi || 'biasa', sudut = (kini && kini.sudut) || x.sudut, orangKah = STOK.orang.includes(x.objek);
    const sumber = q && !aku && s.objek.find(z => z !== x && (z.siapa === q.siapa || z.siapa === q.dari)), arah = x.hadap === 'kiri' ? -1 : 1, lirik = sumber ? Math.sign(sumber.x - x.x) * arah * (sudut === 'depan' ? .9 : .5) : 0;
    const o = { rasa, mulut: aku ? mulut(q, t) : 0, lirik, t: t + s.awal }; const pegangan = s.objek.some(z => z.dipegang === x.siapa);
    if (orangKah && (pegangan || kini)) { const A = STOK.TANGAN, ke = A[rasa] || A.biasa, dari = A[(lalu ? lalu.emosi : x.emosi) || 'biasa'] || A.biasa, n = kini ? halus((t - kini.t0 + .08) / .28) : 1; o.tangan = [0, 1].map(i => [0, 1].map(j => dari[i][j] + (ke[i][j] - dari[i][j]) * n)); if (pegangan) o.tangan[1] = [104, 24 + Math.sin(t * 2) * 5]; }
    let px = x.x * L, py = x.y * TG - NAIK, sk = x.ukuran, r = 0; const m = halus(t / .5);
    if (x.masuk === 'dari-kiri') px -= (1 - m) * 1000; else if (x.masuk === 'dari-kanan') px += (1 - m) * 1000; else if (x.masuk === 'dari-bawah') py += (1 - m) * 1300; else if (x.masuk === 'jatuh') py -= (1 - pegas(t, .7)) * 1500; else if (x.masuk === 'muncul') sk *= pegas(t, .5);
    if (x.gerak === 'loncat') py -= Math.abs(Math.sin(t * 6.5)) * (aku || t < 1.2 ? 46 : 10); else if (x.gerak === 'ayun') r = Math.sin(t * 2.4) * .035; else if (x.gerak === 'jalan') { py -= Math.abs(Math.sin(t * 7)) * 16; px += (t - s.d / 2) * 60 * arah; } else if (x.gerak === 'bergetar' && t % 1.3 < .4) r = Math.sin(t * 70) * .05;
    if (q && q.dari === x.siapa) { r += Math.sin(t * 46) * .012; px += Math.sin(t * 60) * 5; }
    if (x.dipegang) { const p = tangan[x.dipegang]; if (p) { px = p[0]; py = p[1] + 90 * sk; } }
    if (sk <= .01) return; const f = STOK.objek[x.objek]; if (!f) throw Error('Belum ada gambarnya: ' + x.objek);
    g.save(); g.translate(px, py); g.rotate(r); g.scale(sk * arah, sk); JEJAK.set(s.id + '/' + x.siapa, g.getTransform()); const h = f(sudut, o); if (x.dipegang && SIAPA[s.objek.find(z => z.siapa === x.dipegang).objek]) [0, 1, 2].forEach(i => bulat(-44 + i * 3, -92 + i * 30, 26, 15, SIAPA[s.objek.find(z => z.siapa === x.dipegang).objek].kulit)); g.restore(); if (h) tangan[x.siapa] = [px + h[0] * sk * arah, py + h[1] * sk];
  }
  function adegan(s, t) {
    const hidup = s.objek.filter(x => x.emosi), fx = (hidup.length ? hidup.reduce((a, x) => a + jepit(x.x), 0) / hidup.length : .5) * L, fy = 1180 - NAIK, p = jepit(t / s.d), k = s.kamera; let z = { jauh: 1, sedang: 1.06, dekat: 1.2 }[k.jarak], dx = 0, dy = 0;
    if (k.gerak === 'dorong-masuk') z *= 1 + .1 * p; if (k.gerak === 'tarik-keluar') z *= 1.1 - .1 * p; if (k.gerak.startsWith('geser')) { z = Math.max(z, 1.1); dx = (k.gerak === 'geser-kanan' ? .5 - p : p - .5) * 110; } if (k.gerak === 'guncang' && t < .6) { z = Math.max(z, 1.05); dx = Math.sin(t * 80) * 22 * (1 - t / .6); dy = Math.cos(t * 70) * 14 * (1 - t / .6); } dx = jepit(dx, -(L - fx) * (z - 1), fx * (z - 1));
    g.save(); g.translate(fx + dx, fy + dy); g.scale(z, z); g.translate(-fx, -fy); latar(s, t); const tangan = {}; [...s.objek].sort((a, b) => a.lapis - b.lapis || (a.dipegang ? 1 : 0) - (b.dipegang ? 1 : 0)).forEach(x => objek(s, x, t, tangan)); g.restore();
    const q = R.gaya.takarir && s.dialog.find(z => t >= z.t0 - .05 && t < z.t0 + z.d + .12);
    s.teks_layar.forEach(x => { const u = t - x.mulai, akhir = x.sampai_akhir ? s.d + 1 : x.mulai + x.durasi; if (u < 0 || t > akhir) return; const besar = x.letak === 'tengah', px = besar ? 124 : 84, n = pegas(u, .45), baris = []; g.font = F(800, px); g.letterSpacing = -px * .025 + 'px'; let b = ''; x.teks.split(' ').forEach(w => { const c = b ? b + ' ' + w : w; if (b && g.measureText(c).width > 820) { baris.push(b); b = w; } else b = c; }); baris.push(b);
      const w = Math.max(...baris.map(q => g.measureText(q).width)), h = baris.length * px * 1.1, y = { atas: 316, tengah: 610 - h / 2, bawah: DASAR - h - 26 - (q ? 230 : 0) }[x.letak]; g.save(); g.globalAlpha = jepit(u / .12); g.translate(510, y + h / 2); g.scale(n, n); g.translate(-510, -y - h / 2); if (!besar || s.latar.id !== 'polos') kotak(510 - w / 2 - 44, y - 26, w + 88, h + 52, 34, '#062a2e'); baris.forEach((q, i) => tulis(q, 510, y + px * .86 + i * px * 1.1, F(800, px), besar ? '#fff' : '#ffc65c', 'center')); g.restore(); g.letterSpacing = '0px'; });
    if (q) takarir(q.ucap, jepit(t - q.t0, 0, q.d), q.d, { dasar: DASAR, muat: 690 });
  }
  function lukis(t) {
    const n = R.adegan.length; let i = R.adegan.findIndex(s => t < s.awal + s.d); if (i < 0) i = n - 1; const s = R.adegan[i], u = t - s.awal, tr = i ? R.adegan[i - 1].transisi_keluar : { durasi: 0 }; g.setTransform(1, 0, 0, 1, 0, 0);
    if (!i || u >= tr.durasi) return adegan(s, u); const lama = R.adegan[i - 1], p = halus(u / tr.durasi);
    if (tr.jenis === 'sapu-atas' || tr.jenis === 'sapu-kiri' || tr.jenis === 'lingkaran') { adegan(s, u); foto.drawImage(g.canvas, 0, 0); adegan(lama, lama.d - .001); g.save(); g.beginPath(); if (tr.jenis === 'lingkaran') g.arc(L / 2, 1000, 1250 * p, 0, 7); else if (tr.jenis === 'sapu-atas') g.rect(0, TG * (1 - p), L, TG); else g.rect(L * (1 - p), 0, L, TG); g.clip(); g.drawImage(TAHAN, tr.jenis === 'sapu-kiri' ? L * (1 - p) * .35 : 0, tr.jenis === 'sapu-atas' ? TG * (1 - p) * .35 : 0); g.restore(); return; }
    adegan(lama, lama.d - .001); foto.drawImage(g.canvas, 0, 0); adegan(s, u); g.save(); g.globalAlpha = 1 - (tr.jenis === 'pudar' ? u / tr.durasi : p); if (tr.jenis === 'zoom') { const z = 1 + p * .5; g.translate(L / 2, 1100); g.scale(z, z); g.translate(-L / 2, -1100); } g.drawImage(TAHAN, 0, 0); g.restore();
  }
  const bunyi = () => R.adegan.flatMap((s, i) => [...(i && !['potong', 'pudar'].includes(R.adegan[i - 1].transisi_keluar.jenis) ? [[s.awal, 'ganti']] : []), ...s.bunyi.map(b => { const q = s.dialog[b.dialog]; return [s.awal + (q ? q.t0 + (b.saat === 'selesai' ? q.d : 0) : b.detik), b.nama]; })]).sort((a, b) => a[0] - b[0]);
  const vokal = () => R.adegan.flatMap(s => s.dialog.map(q => [s.awal + q.t0, q.kunci]));
  const bingkai = async (n, mutu = .92) => { lukis(n / FPS); return keB64(await new Promise(o => g.canvas.toBlob(o, 'image/jpeg', mutu))); };
  return { NAIK, jejak: (adegan, siapa) => JEJAK.get(adegan + '/' + siapa), /** Rencana yang sedang dipakai; pembuat MP4 di belakang layar meminjam perender lalu mengembalikannya. */ pegang: () => R, pasang: r => { R = r; }, siapkan, lukis, bunyi, vokal, bingkai, waktu: () => R.adegan.map(s => ({ id: s.id, awal: s.awal, d: s.d, dialog: s.dialog.map(q => [q.t0, q.d]) })) };
})();
