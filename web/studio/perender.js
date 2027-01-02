// Menggambar rencana.json bingkai demi bingkai di panggung ../video.html. Dimuat setelah stok.js.
const PERENDER = (() => {
  const TAHAN = document.createElement('canvas'); TAHAN.width = L; TAHAN.height = TG; const foto = TAHAN.getContext('2d'); let R;
  /** Area aman gabungan TikTok, Reels, dan Shorts: tulisan berakhir di y 1248. Adegan ikut dinaikkan supaya teks dialog tetap di dada, tidak menutupi wajah. */
  const DASAR = 1248, NAIK = 1490 - DASAR, SISA = document.createElement('canvas'); SISA.width = L; SISA.height = 2; const sisa = SISA.getContext('2d');
  function latar(s, t) { const lukis = () => { g.save(); STOK.latar[s.latar.id](t + s.awal, s.latar); g.restore(); }, utama = g; if (STOK.latar[s.latar.id].penuh) { g.save(); g.translate(0, -NAIK); lukis(); g.restore(); return; } /* latar penuh sudah digambar sampai bawah, jadi tidak perlu ditarik */ g = sisa; g.setTransform(1, 0, 0, 1, 0, 2 - TG); lukis(); g = utama; g.save(); g.translate(0, -NAIK); lukis(); g.restore(); g.drawImage(SISA, 0, 1, L, 1, 0, TG - NAIK - 1, L, NAIK + 1); }
  const TITIK = new Map(); // titik nol tiap objek sebelum kamera, supaya benda yang dilepas dari tangan tetap di tempatnya
  const JEJAK = new Map(); // letak terakhir tiap objek di kanvas, untuk bingkai pilihan di editor
  /**
   * Menyusun waktu sebenarnya: panjang dialog mengikuti rekaman suara kalau sudah ada. suara: { kunci: { d, a } }
   * Di dalam adegan (d, t0, mulai, detik) waktunya sebelum dipercepat. awal, R.durasi, dan semua yang dikembalikan ke luar memakai waktu video yang sudah dibagi kecepatan.
   */
  const laju = s => s.kecepatan || 1;
  function siapkan(rencana, suara = {}) {
    const layarKah = s => !!s && s.objek.some(x => x.objek.startsWith('layar-')); let awal = 0; R = { ...rencana, adegan: rencana.adegan.map((s, no, semua) => {
      let kini = 0, taksiran = 0; const ekor = !layarKah(s) && layarKah(semua[no + 1]) ? .25 : .45 /* ke layar aplikasi langsung, tanpa jeda kosong */, dialog = s.dialog.map((q, j) => { if (!j && layarKah(s) && q.di_luar_layar && q.mulai > .42 && q.mulai < .62) { taksiran = q.mulai - .42; } /* HP-nya sudah sampai, kartunya tidak perlu menunggu */ const v = suara[`${rencana.id}-${s.id}-${j}`], d = v ? v.d : q.kira_kira, t0 = kini + Math.max(0, q.mulai - taksiran); taksiran = q.mulai + q.kira_kira; kini = t0 + d; return { ...q, t0, d, a: v && v.a, kunci: `${rencana.id}-${s.id}-${j}` }; });
      const baca = Math.max(0, ...s.teks_layar.map(x => x.mulai + (x.sampai_akhir ? x.teks.length / 14 + 1 : x.durasi))), d = !dialog.length ? s.durasi : Math.max(s.durasi_ikut_suara ? baca : s.durasi, kini + ekor, ...dialog.filter(q => q.sorot && Object.keys(q).some(k => k.startsWith('sorot_'))).slice(-1).map(q => Math.max(q.t0 + 2.4, q.t0 + q.d + .7)) /* kartunya sempat dibaca */), o = { ...s, dialog, d, awal }; awal += d / laju(s); return o;
    }) }; R.isi = awal; if (R.closing) { const c = R.closing, v = suara.closing; c.d = Math.max(c.lama, v ? c.mulai + v.d + c.ekor : 0); awal += c.d; } R.durasi = awal; return awal;
  }
  /** Urutan menggambar, dari belakang ke depan. Benda yang dipegang selalu sesudah pemegangnya, karena letaknya ikut tangan. */
  const lapis = (s, x) => (x.dipegang ? Math.max(x.lapis, (s.objek.find(z => z.siapa === x.dipegang) || x).lapis) : x.lapis), urut = s => [...s.objek].sort((a, b) => lapis(s, a) - lapis(s, b) || (a.dipegang ? 1 : 0) - (b.dipegang ? 1 : 0));
  const bicara = (s, t) => s.dialog.find(q => t >= q.t0 && t < q.t0 + q.d), mulut = (q, t) => (q ? (q.a ? Number(q.a[Math.floor((t - q.t0) * FPS)] || 0) / 9 : .25 + .55 * Math.abs(Math.sin((t - q.t0) * 11))) : 0);
  /** Kartu muncul sedikit mendahului kalimatnya, supaya angkanya terlihat waktu disebut. */
  const DAHULU = .2;
  /** Detik di dalam ucapan q saat sebagian hurufnya (0..1) sudah terucap. Jeda diam dilewati kalau rekamannya sudah ada. */
  function saatHuruf(q, bagian) { const a = q.a ? [...q.a].map(Number) : [], jml = a.filter(z => z > 0).length; if (jml < 5) return bagian * q.d; let sisa = bagian * jml; for (let i = 0; i < a.length; i++) if (a[i] > 0 && (sisa -= 1) < 0) return Math.min(q.d, i / FPS); return q.d; }
  /** Kalimat yang dibacakan selama kartu milik q tampil, waktunya dihitung dari munculnya kartu q. Angka di kartu baru terbuka waktu diucapkan (KARTU.jadwal). Sampul, yang digambar tanpa teks dialog, memakai kartu lengkap. */
  function ucapanKartu(s, q) {
    if (!R.gaya.takarir) return null; const isi = z => { const v = Object.values(SISIPAN.isiKartu(z)); return v.some(Boolean) ? JSON.stringify(v) : ''; }; let a = s.dialog.indexOf(q), b = a + 1, punya = isi(q); const sama = z => { if (!z.sorot) return true; const v = isi(z); if (z.sorot !== q.sorot || (v && punya && v !== punya)) return false; punya = punya || v; return true; };
    for (let i = a - 1; i >= 0 && sama(s.dialog[i]); i--) if (s.dialog[i].sorot) a = i; while (b < s.dialog.length && sama(s.dialog[b])) b++;
    return s.dialog.slice(a, b).map(z => { const awal = z.t0 - q.t0 + DAHULU; return { ucap: z.ucap, awal, akhir: awal + z.d, saat: f => awal + saatHuruf(z, f) }; });
  }
  /** Bagian tangkapan layar yang sedang dibahas: ikut kalimat terakhir yang menyebutkannya. Berhenti di atas teks dialog. */
  function sorotan(s, x, t) { if (!x.objek.startsWith('layar-')) return null; const ganti = {}; s.dialog.forEach(z => { const isi = SISIPAN.isiKartu(z); if (z.sorot && Object.values(isi).some(Boolean) && (!ganti[z.sorot] || z.t0 - DAHULU <= t)) ganti[z.sorot] = isi; }); const q = s.dialog.filter(z => z.sorot && z.t0 - DAHULU <= t).pop(); return { ganti, samar: Object.keys(ganti).length > 0 /* angka contoh di HP tidak sempat terbaca sebelum kartunya muncul */, ...(q && { sorot: q.sorot, ts: t - q.t0 + DAHULU, ucapan: ucapanKartu(s, q), batas: (DASAR - 200 - (x.y * TG - NAIK)) / x.ukuran }) }; }
  /** Cara masuk lama digambar di objekPolos; selebihnya, termasuk yang munculnya ditunda, lewat efek.js. */
  const MASUK_LAMA = ['diam', 'muncul', 'dari-kiri', 'dari-kanan', 'dari-bawah', 'jatuh'], masukLama = x => x.efek_mulai === undefined && MASUK_LAMA.includes(x.masuk || 'diam');
  const animasi = x => ({ masuk: masukLama(x) ? '' : x.masuk || 'diam', terus: x.efek, keluar: x.keluar, kuat: x.efek_kuat, laju: x.efek_laju }), berefek = x => !!(x.efek || x.keluar || !masukLama(x));
  const kotakObjek = x => { const [a, b, c, d] = GERAKAN.bidangVideo(x.objek, x.gerak, x.sudut) || SUSUN.bingkai(x.objek), k = x.ukuran, kiri = x.hadap === 'kiri' && !bertulisan(x.objek); return { x: x.x * L + (kiri ? -a - c : a) * k, y: x.y * TG - NAIK + b * k, w: c * k, h: d * k, L, H: TG }; };
  /** Benda yang dipegang ikut efek pemegangnya. */
  function objek(s, x, t, tangan) {
    const w = (x.dipegang && s.objek.find(z => z.siapa === x.dipegang)) || x, polos = () => objekPolos(s, x, t, tangan); if (!berefek(w)) return polos();
    const b = kotakObjek(w); EFEK.pakai(EFEK.hitung(animasi(w), t, b, w.efek_mulai || 0, s.d), b, polos);
  }
  /**
   * Cara tokoh w memegang benda x: x = jarak tangan dari tengah badan supaya tepi bendanya persis di luar wajah, naik = jarak tangan dari dasar benda.
   * Yang dijinjing dipegang di talinya, yang tinggi di batangnya, yang pipih dan mangkuk ditopang dari bawah supaya tulisannya tidak tertutup jari.
   */
  function genggam(x, w) {
    const [a, b, c, d] = SUSUN.bingkai(x.objek), c0 = SIAPA[w.objek] || {}, K = w.ukuran * (c0.kecil || 1), k = x.ukuran / K, sama = (x.hadap === 'kiri' && !bertulisan(x.objek)) === (w.hadap === 'kiri'), muka = (c0.gaya === 'hijab' ? 142 : 130) * (c0.besar || 1), dekat = (sama ? -a : a + c) * k, h = d * k;
    return { K, x: jepit(muka + 8 + dekat, 176, 250), jauh: (sama ? a + c : -a) * k, dekat, h, dasar: (b + d) * k, naik: /^(tas|keranjang|kantong|kresek)/.test(x.objek) ? h * .93 : d > c * 1.05 ? h * .28 : 12 };
  }
  /** Dasar benda yang dipegang, dihitung dari pinggang tokoh: tepat di atas teks dialog. */
  const dasarPegang = (s, t) => (ikut(s) && bidikan(s, t) ? -180 : -250);
  /** Seberapa tinggi benda sedang diangkat, 0..1: naik waktu pemegangnya bicara, turun lagi sesudahnya, supaya tangannya tidak kaku sepanjang video. */
  const angkat = (q, t) => (!q ? 0 : t < q.t0 + q.d ? halus((t - q.t0) / .35) : 1 - halus((t - q.t0 - q.d) / .45)), ANGKAT = 26;
  /** Ucapan yang menunjuk lawan bicaranya atau benda di tangannya: "Itu, yang lagi pegang donat." Gambarnya harus memuat keduanya. */
  const MENUNJUK = /^\s*(?:nah|tuh|lho|ya)?,?\s*itu,|\byang\s+(?:lagi\s+|sedang\s+)?(?:pegang|megang|memegang)\b/i, menunjuk = (s, q) => !!q && !q.di_luar_layar && MENUNJUK.test(q.ucap) && s.objek.some(x => x.emosi && !x.dipegang && x.siapa !== q.siapa);
  /** Mengajak membuka aplikasinya: yang mengucapkan mengangkat HP di tangan yang jauh dari lawan bicaranya, jadi benda di tangan satunya tetap terlihat. Ceritanya tidak perlu menuliskannya. */
  const berHP = (s, q) => !!q && !q.di_luar_layar && /dompet\s+keluarga/i.test(q.ucap) && !s.objek.some(x => x.objek.startsWith('layar-') || (x.objek === 'hp' && x.dipegang === q.siapa)) && s.objek.some(x => x.siapa === q.siapa && !x.dipegang && ['serong', 'depan'].includes(q.sudut || x.sudut) && STOK.orang.includes(x.objek) && !GERAKAN.bisa(x.objek, x.gerak)), TINGGI_HP = 158;
  const ucapanHP = (s, x, t) => s.dialog.filter(q => q.siapa === x.siapa && t >= q.t0 - .1 && berHP(s, q)).pop(), naikHP = (q, t) => (q ? halus((t - q.t0 + .1) / .35) * (1 - halus((t - q.t0 - q.d - .1) / .35)) : 0);
  /** Letak HP terhadap pinggang pemegangnya, dalam satuan tubuhnya: x tengah HP (selalu di sisi luar), setengah lebar, tinggi. */
  function letakHP(w) { const [, , c, d] = SUSUN.bingkai('hp'), c0 = SIAPA[w.objek] || {}, l = TINGGI_HP * c / d / 2; return { x: -jepit((c0.gaya === 'hijab' ? 144 : 134) * (c0.besar || 1) + 12 + l, 176, 206), l }; }
  /** Tepi luar HP di gambar sebelum kamera. */
  const tepiHP = x => { const p = letakHP(x), k = x.ukuran * ((SIAPA[x.objek] || {}).kecil || 1); return x.x * L + (x.hadap === 'kiri' ? -1 : 1) * (p.x - p.l - 6) * k; };
  const ramai = s => s.objek.filter(x => x.emosi && !x.dipegang).length > 1;
  /** Bidikan yang berpindah ke yang sedang bicara. "dekat" pada adegan berdua ikut cara ini dan lebih rapat, karena mendekat ke dua orang sekaligus memotong tepinya. */
  const ikut = s => !!s.kamera && (s.kamera.jarak === 'ikut' || (s.kamera.jarak === 'dekat' && ramai(s)));
  function objekPolos(s, x, t, tangan) {
    const milik = s.dialog.filter(q => q.siapa === x.siapa && !q.di_luar_layar && q.t0 - .08 <= t), kini = milik[milik.length - 1], lalu = milik[milik.length - 2], q = bicara(s, t), aku = q && q.siapa === x.siapa && !q.di_luar_layar, rasa = kini ? kini.emosi : x.emosi || 'biasa', sudut = (kini && kini.sudut) || x.sudut, orangKah = STOK.orang.includes(x.objek);
    const sumber = q && !aku && s.objek.find(z => z !== x && (z.siapa === q.siapa || z.siapa === q.dari)), arah = x.hadap === 'kiri' && !bertulisan(x.objek) ? -1 : 1, lirik = sumber ? Math.sign(sumber.x - x.x) * arah * (sudut === 'depan' ? .9 : .5) : 0;
    const aksi = !x.dipegang && GERAKAN.bisa(x.objek, x.gerak) ? x.gerak : '', o = { rasa, mulut: aku ? mulut(q, t) : 0, lirik, t: t + s.awal, aksi, ta: t, ...sorotan(s, x, t) }; const pegangan = s.objek.some(z => z.dipegang === x.siapa);
    if (orangKah && (pegangan || kini)) { const A = STOK.TANGAN, pose = (z, r) => (z && !pegangan && sudut !== 'belakang' && menunjuk(s, z) ? EKSPRESI.TUNJUK : A[r] || A.biasa), ke = pose(kini, rasa), dari = pose(lalu, (lalu ? lalu.emosi : x.emosi) || 'biasa'), n = kini ? halus((t - kini.t0 + .08) / .28) : 1; const siku = (z, i, j) => z[i][j] ?? [0, 0, i ? 46 : -46, 42][j]; o.tangan = [0, 1].map(i => [...[0, 1, 2, 3].map(j => siku(dari, i, j) + (siku(ke, i, j) - siku(dari, i, j)) * n), ke[i][4]]); if (pegangan) { const w = genggam(s.objek.find(z => z.dipegang === x.siapa), x); o.tangan[1] = [sudut === 'serong' ? (w.x - 112) / .8 : sudut === 'samping' ? w.x - 44 : w.x - 128, Math.max((dasarPegang(s, t) + 260) * x.ukuran / w.K - 55 - w.naik - angkat(kini, t) * ANGKAT, sudut === 'samping' ? -54 : -999) /* dari samping, tangan yang lebih tinggi dari ini ditarik ke depan muka */ + Math.sin(t * 2) * 5]; o.pegang = true; } } const ucapHP = orangKah ? ucapanHP(s, x, t) : null, nHP = naikHP(ucapHP, t), tHP = nHP > .01 && letakHP(x); let tinggiHP = 0; if (tHP) { const a = (o.tangan || [[-14, 190], [14, 190]]), K = x.ukuran * ((SIAPA[x.objek] || {}).kecil || 1), bahu = sudut === 'serong' ? -98 : -128, y = (dasarPegang(s, t) + 260) * x.ukuran / K - 55 - TINGGI_HP * .3 + Math.sin(t * 2) * 3, tuju = [tHP.x - bahu, y, -34, 40]; o.tangan = [[0, 1, 2, 3].map(j => { const d = a[0][j] ?? [0, 0, -46, 42][j]; return d + (tuju[j] - d) * nHP; }), a[1]]; tinggiHP = o.tangan[0]; }
    let px = x.x * L, py = x.y * TG - NAIK, sk = x.ukuran, r = 0; const m = halus(t / .5);
    if (!masukLama(x)) { /* digerakkan objek() */ } else if (x.masuk === 'dari-kiri') px -= (1 - m) * 1000; else if (x.masuk === 'dari-kanan') px += (1 - m) * 1000; else if (x.masuk === 'dari-bawah') py += (1 - m) * 1300; else if (x.masuk === 'jatuh') py -= (1 - pegas(t, .7)) * 1500; else if (x.masuk === 'muncul') sk *= pegas(t, .5);
    if (x.gerak === 'loncat') py -= Math.abs(Math.sin(t * 6.5)) * (aku || t < 1.2 ? 46 : 10); else if (x.gerak === 'ayun') r = Math.sin(t * 2.4) * .035; else if (aksi && GERAKAN.laju(aksi)) px += jepit((t - s.d / 2) * GERAKAN.laju(aksi), -300, 300) * (x.hadap === 'kiri' ? -1 : 1); else if (x.gerak === 'bergetar' && t % 1.3 < .4) r = Math.sin(t * 70) * .05;
    if (q && q.dari === x.siapa) { r += Math.sin(t * 46) * .012; px += Math.sin(t * 60) * 5; }
    const pgg = x.dipegang && s.objek.find(z => z.siapa === x.dipegang), titikPegang = pgg && tangan[x.dipegang]; if (titikPegang) { const w = genggam(x, pgg); px = titikPegang[0]; py = titikPegang[1] + (w.naik - w.dasar) * sk / x.ukuran * w.K; const u = s.dialog.filter(z => z.siapa === pgg.siapa && !z.di_luar_layar && z.t0 <= t).pop(); r += (pgg.hadap === 'kiri' ? 1 : -1) * (.045 - .11 * angkat(u, t)); }
    if (sk <= .01) return; const f = STOK.objek[x.objek]; if (!f) throw Error('Belum ada gambarnya: ' + x.objek);
    g.save(); g.translate(px, py); g.rotate(r); g.scale(sk * arah, sk); JEJAK.set(s.id + '/' + x.siapa, g.getTransform()); TITIK.set(s.id + '/' + x.siapa, [px / L, (py + NAIK) / TG]); const pemegang = pgg && SIAPA[pgg.objek]; BENDA_ALAT.SAAT.dipegang = !!x.dipegang; let h; try { h = f(sudut, o); } finally { BENDA_ALAT.SAAT.dipegang = false; }
    if (tHP && nHP > .25) { const kc = (SIAPA[x.objek] || {}).kecil || 1, [, b, c, d] = SUSUN.bingkai('hp'), k = TINGGI_HP / d, hx = (sudut === 'serong' ? -98 : -128) + tinggiHP[0], hy = -205 + Math.sin((t + s.awal) * 2.4 + x.objek.length) * 4 + tinggiHP[1], a0 = g.globalAlpha; g.save(); g.scale(kc, kc); g.translate(hx, hy); g.globalAlpha = a0 * jepit((nHP - .25) * 5); g.save(); g.rotate(-.09); g.scale(k * arah, k); g.translate(0, TINGGI_HP * .3 / k - b - d); BENDA_ALAT.SAAT.dipegang = true; try { STOK.objek.hp('depan', { rasa: 'biasa', t: o.t }); } finally { BENDA_ALAT.SAAT.dipegang = false; } g.restore(); g.translate(-tHP.l + 2, -2); g.scale(-.5, .5); g.translate(41, 62); MANUSIA.jari(SIAPA[x.objek].kulit); g.restore(); }
    g.restore(); if (pemegang && titikPegang) { const k = pgg.ukuran * (pemegang.kecil || 1) * .58; g.save(); g.translate(titikPegang[0] - (x.objek === 'hp' ? (pgg.hadap === 'kiri' ? -1 : 1) * 56 * sk : 0) /* HP digenggam di tepinya, layarnya tidak tertutup */, titikPegang[1] - 6); g.scale(k * (pgg.hadap === 'kiri' ? -1 : 1), k); g.translate(41, 62); MANUSIA.jari(pemegang.kulit); g.restore(); } /* jari yang menggenggam, sebesar tangannya */ if (h) tangan[x.siapa] = [px + h[0] * sk * arah, py + h[1] * sk];
  }
  // ---------- Letak: kamera, wajah, dan tulisan ----------
  /** Gambar yang ada tulisannya (label harga, layar aplikasi, foto) tidak boleh dicerminkan. */
  const TULISAN = new Map(); function bertulisan(id) { if (STOK.orang.includes(id)) return false; if (!TULISAN.has(id)) { let ada = false; const x = document.createElement('canvas').getContext('2d'), utama = g; x.fillText = x.strokeText = x.drawImage = () => { ada = true; }; g = x; try { STOK.objek[id]('depan', { rasa: 'biasa', mulut: 0, t: 1 }); } catch (e) { /* gambarnya belum ada */ } g = utama; TULISAN.set(id, ada); } return TULISAN.get(id); }
  /** Kotak wajah tiap tokoh sebelum kamera: [kiri, atas, kanan, bawah]. */
  function wajah(s) { return s.objek.filter(x => x.emosi && !x.dipegang).map(x => { const px = x.x * L, py = x.y * TG - NAIK, k = x.ukuran, orang = STOK.orang.includes(x.objek), sd = GERAKAN.arahBadan(x.gerak, x.sudut), [a, b, c, d] = orang && GERAKAN.bisa(x.objek, x.gerak) ? (w => (x.hadap === 'kiri' ? [-w[0] - w[2], w[1], w[2], w[3]] : w))(GERAKAN.kotakWajah(x.objek, x.gerak, sd)) : orang ? [-150, -535, 300, 275] : (u => [u[0], u[1], u[2], u[3] * .7])(SUSUN.bingkai(x.objek)); return [px + a * k, py + b * k, px + (a + c) * k, py + (b + d) * k]; }); }
  const adaTakarir = s => !!R.gaya.takarir && s.dialog.length > 0;
  /** Kamera "ikut": berpindah mendekat ke tokoh yang sedang bicara, seperti potongan gambar di komedi situasi. Wajahnya dinaikkan supaya benda di tangannya terlihat di atas teks dialog. */
  function bidikan(s, t) {
    const ucapan = s.dialog.filter((q, i) => i === 0 || q.t0 - .04 <= t), q = ucapan[ucapan.length - 1], rapat = s.kamera.jarak === 'dekat', maju = jepit((t - (q ? q.t0 : 0)) / Math.max(q ? q.d : 1, .5)); if (!q || q.di_luar_layar || menunjuk(s, q)) return null; const tokoh = s.objek.filter(x => x.emosi && !x.dipegang), i = tokoh.findIndex(x => x.siapa === q.siapa); if (i < 0 || tokoh.length < 2) return null;
    const w = wajah(s)[i], x = tokoh[i], bd = s.objek.find(y => y.dipegang === x.siapa), p = bd && genggam(bd, x), arah = x.hadap === 'kiri' ? -1 : 1, tepi = (p ? [0, arah * (p.x + p.jauh) * p.K] : [0]).map(v => x.x * L + v).concat(berHP(s, q) ? tepiHP(x) : []), ki = Math.min(w[0] - 24, ...tepi.map(v => v - 24)), ka = Math.max(w[2] + 24, ...tepi.map(v => v + 24)); // wajah dan benda di tangannya harus utuh
    const atasMin = s.teks_layar.length ? 580 : 330, fx = L / 2, fy = 1180 - NAIK, z = Math.min(jepit((rapat ? 590 : 505) / (w[2] - w[0]), 1.25, rapat ? 2.05 : 1.78) * (rapat && ucapan.length % 2 === 0 ? 1.05 - .05 * maju /* bergantian mendekat dan menjauh */ : 1 + (rapat ? .05 : .03) * maju), L / (ka - ki), (DASAR - (s.teks_layar.length ? 298 : 192) - atasMin) / (w[3] - w[1]) /* ubun-ubun di bawah papan judul, dagu dan benda di tangannya di atas teks dialog */), muat = jepit((fx - (w[0] + w[2]) / 2) * z, (fx - ki) * z - fx, fx - (ka - fx) * z), dx = jepit(muat, -fx * (z - 1), fx * (z - 1)), atas = fy + (w[1] - fy) * z, dagu = fy + (w[3] - fy) * z;
    return { fx, fy, z, dx, dy: -jepit(Math.min(dagu - (DASAR - 360), atas - atasMin), 0, (TG - fy) * (z - 1)) };
  }
  /** Di bidikan dekat, tokoh lain yang tidak muat utuh tidak digambar bersama bendanya, supaya tidak ada tangan atau benda terpotong di tepi. */
  function diLuar(s, t) {
    if (!ikut(s)) return []; const q = s.dialog.filter((z, i) => i === 0 || z.t0 - .04 <= t).pop(), c = q && bidikan(s, q.t0 + Math.max(q.d, .5)); if (!c) return [];
    return s.objek.filter(x => x.emosi && !x.dipegang && x.siapa !== q.siapa && [-1, 1].some(k => { const v = c.fx + c.dx + (x.x * L + k * 240 * x.ukuran - c.fx) * c.z; return v < 0 || v > L; })).map(x => x.siapa);
  }
  function kamera(s, t) {
    const dekati = ikut(s) && bidikan(s, t); if (dekati) return dekati; const hidup = s.objek.filter(x => x.emosi), fx = (hidup.length ? hidup.reduce((a, x) => a + jepit(x.x), 0) / hidup.length : .5) * L, fy = 1180 - NAIK, p = jepit(t / s.d), k = s.kamera; let z = { jauh: 1, sedang: 1.06, ikut: 1.06, dekat: 1.2 }[k.jarak], dx = 0, dy = 0;
    if (k.gerak === 'dorong-masuk') z *= 1 + .1 * p; if (k.gerak === 'tarik-keluar') z *= 1.1 - .1 * p; if (k.gerak.startsWith('geser')) { z = Math.max(z, 1.1); dx = (k.gerak === 'geser-kanan' ? .5 - p : p - .5) * 110; } if (k.gerak === 'guncang' && t < .6) { z = Math.max(z, 1.05); dx = Math.sin(t * 80) * 22 * (1 - t / .6); dy = Math.cos(t * 70) * 14 * (1 - t / .6); } dx = jepit(dx, -(L - fx) * (z - 1), fx * (z - 1));
    // Dua tokoh atau lebih: kamera tidak mendekat sampai ada yang terpotong di pinggir
    if (hidup.length > 1) { const TANGAN = 70, batas = Math.min(...wajah(s).flatMap(w => [w[0] < fx ? (fx - 12) / (fx - w[0] + TANGAN) : 9, w[2] > fx ? (L - 12 - fx) / (w[2] - fx + TANGAN) : 9]), ...s.dialog.filter(q => berHP(s, q)).map(q => { const v = tepiHP(s.objek.find(x => x.siapa === q.siapa)); return v < fx ? (fx - 8) / (fx - v) : (L - 8 - fx) / (v - fx); })); /* tangan dan HP-nya ikut dihitung */ if (z > batas) { z = Math.max(1, batas); dx = 0; } }
    // Dagu tidak boleh tertutup teks dialog: gambar dinaikkan sejauh sisa gambar di bawahnya
    if (adaTakarir(s)) { const dagu = Math.max(0, ...wajah(s).filter(w => w[1] < DASAR - 80).map(w => fy + (w[3] - fy) * z)); dy -= jepit(dagu - (DASAR - 200), 0, (TG - fy) * (z - 1)); } return { fx, fy, z, dx, dy };
  }
  /** Membagi tulisan jadi baris yang panjangnya mirip. k: lebar tiap kata untuk huruf setinggi 1. */
  function bagiBaris(kata, k, sp, px, muat) { const bagi = m => { const q = [[]]; let w = 0; kata.forEach((x, i) => { const l = k[i] * px; if (w && w + sp * px + l > m) { q.push([]); w = 0; } q[q.length - 1].push(x); w += (w ? sp * px : 0) + l; }); return q; }; let q = bagi(muat); for (let m = muat - 20; m > Math.max(...k) * px; m -= 20) { const z = bagi(m); if (z.length > q.length) break; q = z; } return q.map(z => z.join(' ')); }
  /** Papan judul adegan pertama yang tidak diberi durasi hilang sendiri, supaya tidak menutupi cerita sesudahnya. */
  const LAMA_PAPAN = 3.4;
  /** Letak semua tulisan di adegan ini: di ruang kosong yang diminta, tidak menutupi wajah dan teks dialog; hurufnya mengecil kalau ruangnya sempit. */
  function letakTeks(s) {
    if (!s.teks_layar.length) return []; const papan = s.objek.some(x => STOK.orang.includes(x.objek)) && s === R.adegan[0], ATAS = 286, bawah = DASAR - (adaTakarir(s) ? 206 : 0), layar = [0, .7, s.d].flatMap(t => { const c = kamera(s, Math.min(t, s.d)); return wajah(s).map(w => [c.fy + c.dy + (w[1] - c.fy) * c.z - (papan ? 92 * c.z : 14) /* rambutnya lebih tinggi dari kotak wajah */, c.fy + c.dy + (w[3] - c.fy) * c.z + 10]); }).concat(s.objek.filter(x => x.objek.startsWith('layar-') && x.ukuran > 1.3).map(x => [x.y * TG - NAIK - 800 * x.ukuran, bawah])) /* tulisan di atas HP besar */, jadi = [];
    return s.teks_layar.map(x => {
      const akhir = x.sampai_akhir ? (papan && s.dialog.length && s.d > LAMA_PAPAN + 1 ? x.mulai + LAMA_PAPAN : s.d + 1) : x.mulai + x.durasi, besar = x.letak === 'tengah', px0 = besar ? 124 : 84, halangan = [...layar, ...jadi.filter(z => z.x.mulai < akhir && x.mulai < z.akhir).map(z => [z.y - 30, z.y + z.h + 30])].sort((a, b) => a[0] - b[0]);
      let kini = ATAS; const ruang = []; halangan.forEach(([a, b]) => { if (a > kini) ruang.push([kini, Math.min(a, bawah)]); kini = Math.max(kini, b); }); if (kini < bawah) ruang.push([kini, bawah]); const pilih = ruang.filter(r => r[1] - r[0] > 90); if (!pilih.length) pilih.push([ATAS, bawah]);
      g.font = F(800, 100); g.letterSpacing = '-2.5px'; const kata = x.teks.split(/\s+/).filter(Boolean), k = kata.map(w => g.measureText(w).width / 100), sp = g.measureText(' ').width / 100; g.letterSpacing = '0px';
      const muat = ([a, b]) => { let px = Math.min(px0, 840 / Math.max(...k)); for (; ; px -= 4) { const baris = bagiBaris(kata, k, sp, px, 820), h = baris.length * px * 1.1; if (h + 52 <= b - a || px <= 48) return { px, baris, h, muat: h + 52 <= b - a }; } };
      const q = pilih.map((r, i) => { const o = muat(r), jauh = x.letak === 'atas' ? i : x.letak === 'bawah' ? pilih.length - 1 - i : 0; return { ...o, r, nilai: o.px / px0 - jauh * .18 - (o.muat ? 0 : 1) }; }).sort((a, b) => b.nilai - a.nilai)[0], [a, b] = q.r;
      const y = x.letak === 'atas' || (x.letak === 'bawah' && b < bawah - 1) ? a + 30 : x.letak === 'bawah' ? b - q.h - 26 : jepit(610 - q.h / 2, a + 26, Math.max(a + 26, b - q.h - 26)), o = { x, akhir, besar, px: q.px, baris: q.baris, h: q.h, y }; jadi.push(o); return o;
    });
  }
  function adegan(s, t) {
    const { fx, fy, z, dx, dy } = kamera(s, t);
    g.save(); g.translate(fx + dx, fy + dy); g.scale(z, z); g.translate(-fx, -fy); latar(s, t); const tangan = {}, luar = diLuar(s, t), kini = s.dialog.filter(q => q.t0 <= t).pop(), depan = menunjuk(s, kini) ? kini.siapa : null; /* telunjuknya tidak tertutup benda yang ditunjuk */ urut(s).sort((a, b) => (a.siapa === depan) - (b.siapa === depan)).forEach(x => (luar.includes(x.siapa) || luar.includes(x.dipegang) ? JEJAK.delete(s.id + '/' + x.siapa) : objek(s, x, t, tangan))); g.restore();
    const q = R.gaya.takarir && s.dialog.find(z => t >= z.t0 - .05 && t < z.t0 + z.d + .12);
    letakTeks(s).forEach(({ x, akhir, besar, px, baris, h, y }) => { const u = t - x.mulai; if (u < 0 || t > akhir) return; g.font = F(800, px); g.letterSpacing = -px * .025 + 'px';
      const w = Math.max(...baris.map(q => g.measureText(q).width)), n = x.masuk ? 1 : pegas(u, .45), jarak = g.letterSpacing, kotaknya = { x: 510 - w / 2 - 44, y: y - 26, w: w + 88, h: h + 52, L, H: TG };
      const isi = () => { g.save(); g.letterSpacing = jarak; if (!x.masuk) g.globalAlpha = jepit(u / .12); if (!x.keluar && akhir < s.d) g.globalAlpha *= jepit((akhir - t) / .2); g.translate(510, y + h / 2); g.scale(n, n); g.translate(-510, -y - h / 2); if (!besar || s.latar.id !== 'polos') kotak(510 - w / 2 - 44, y - 26, w + 88, h + 52, 34, '#062a2e'); baris.forEach((q, i) => tulis(q, 510, y + px * .86 + i * px * 1.1, F(800, px), besar ? '#fff' : '#ffc65c', 'center')); g.restore(); }; if (x.masuk || x.efek || x.keluar) EFEK.pakai(EFEK.hitung({ masuk: x.masuk, terus: x.efek, keluar: x.keluar, kuat: x.efek_kuat, laju: x.efek_laju }, t, kotaknya, x.mulai, Math.min(akhir, s.d)), kotaknya, isi); else isi(); g.letterSpacing = '0px'; });
    if (q) takarir(q.ucap, jepit(t - q.t0, 0, q.d), q.d, { dasar: DASAR, muat: 690 });
  }
  /** Closing (closing.js) menyapu dari bawah setelah adegan terakhir. */
  function lukisClosing(t) {
    CLOSING.lukis(R.closing, t); const s = R.adegan[R.adegan.length - 1], p = halus(t / .3); if (!s || t >= .3) return; foto.drawImage(g.canvas, 0, 0); adegan(s, s.d - .001); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, TG * (1 - p), L, TG); g.clip(); g.drawImage(TAHAN, 0, TG * (1 - p) * .35); g.restore();
  }
  const lukis = t => PENA.dasar(1, () => lukisBingkai(t));
  function lukisBingkai(t) {
    if (R.closing && t >= R.isi) return lukisClosing(t - R.isi);
    const n = R.adegan.length; let i = R.adegan.findIndex(s => t < s.awal + s.d / laju(s)); if (i < 0) i = n - 1; const s = R.adegan[i], u = t - s.awal, v = u * laju(s), tr = i ? R.adegan[i - 1].transisi_keluar : { durasi: 0 }; g.setTransform(1, 0, 0, 1, 0, 0);
    if (!i || u >= tr.durasi) return adegan(s, v); const lama = R.adegan[i - 1], p = halus(u / tr.durasi);
    if (tr.jenis === 'sapu-atas' || tr.jenis === 'sapu-kiri' || tr.jenis === 'lingkaran') { adegan(s, v); foto.drawImage(g.canvas, 0, 0); adegan(lama, lama.d - .001); g.save(); g.beginPath(); if (tr.jenis === 'lingkaran') g.arc(L / 2, 1000, 1250 * p, 0, 7); else if (tr.jenis === 'sapu-atas') g.rect(0, TG * (1 - p), L, TG); else g.rect(L * (1 - p), 0, L, TG); g.clip(); g.drawImage(TAHAN, tr.jenis === 'sapu-kiri' ? L * (1 - p) * .35 : 0, tr.jenis === 'sapu-atas' ? TG * (1 - p) * .35 : 0); g.restore(); return; }
    adegan(lama, lama.d - .001); foto.drawImage(g.canvas, 0, 0); adegan(s, v); g.save(); g.globalAlpha = 1 - (tr.jenis === 'pudar' ? u / tr.durasi : p); if (tr.jenis === 'zoom') { const z = 1 + p * .5; g.translate(L / 2, 1100); g.scale(z, z); g.translate(-L / 2, -1100); } g.drawImage(TAHAN, 0, 0); g.restore();
  }
  const bunyi = () => R.adegan.flatMap((s, i) => [...(i && !['potong', 'pudar'].includes(R.adegan[i - 1].transisi_keluar.jenis) ? [[s.awal, 'ganti']] : []), ...s.bunyi.map(b => { const q = s.dialog[b.dialog]; return [s.awal + (q ? q.t0 + (b.saat === 'selesai' ? q.d : 0) : b.detik) / laju(s), b.nama]; })]).concat(R.closing ? [...(R.adegan.length ? [[R.isi, 'ganti']] : []), ...R.closing.bunyi.map(([a, n]) => [R.isi + a, n])] : []).sort((a, b) => a[0] - b[0]);
  const vokal = () => R.adegan.flatMap(s => s.dialog.map(q => [s.awal + q.t0 / laju(s), q.kunci]));
  const bingkai = async (n, mutu = .92) => { lukis(n / FPS); return keB64(await new Promise(o => g.canvas.toBlob(o, 'image/jpeg', mutu))); };
  return { NAIK, urut, lapis, titik: k => TITIK.get(k), /** Untuk uji: kotak wajah di layar dan letak tulisan satu adegan. */ letak: i => { const s = R.adegan[i], c = kamera(s, s.d); return { wajah: wajah(s).map(w => [c.fx + c.dx + (w[0] - c.fx) * c.z, c.fy + c.dy + (w[1] - c.fy) * c.z, c.fx + c.dx + (w[2] - c.fx) * c.z, c.fy + c.dy + (w[3] - c.fy) * c.z]), teks: letakTeks(s).map(z => ({ y: z.y - 26, h: z.h + 52, px: z.px, baris: z.baris })), takarir: adaTakarir(s) ? DASAR - 186 : DASAR }; }, bertulisan, jejak: (adegan, siapa) => JEJAK.get(adegan + '/' + siapa), /** Rencana yang sedang dipakai; pembuat MP4 di belakang layar meminjam perender lalu mengembalikannya. */ pegang: () => R, pasang: r => { R = r; }, siapkan, lukis, bunyi, vokal, bingkai, waktu: () => R.adegan.map(s => ({ id: s.id, awal: s.awal, k: laju(s), d: s.d / laju(s), dialog: s.dialog.map(q => [q.t0 / laju(s), q.d / laju(s)]) })) };
})();
