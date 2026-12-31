// Gerakan badan semua tokoh: duduk, jongkok, lari, tidur, joget, dan lainnya. Semuanya digambar kode (gratis). Dimuat setelah semua berkas tokoh dan benda, sebelum perender.js.
// Pakai: STOK.objek[id](sudut, { aksi: 'duduk', ta: detik sejak gerakan dimulai, ... }). Tanpa aksi, gambarnya sama seperti biasa.
// Tiap gerakan orang: f(ta, sudut) → { kaki: [kiri atau jauh, kanan atau dekat], tangan, lengan, condong, rebah, ... }. Sudut kaki dalam derajat: paha ke depan, lutut menekuk, buka ke samping.
const GERAKAN = (() => {
  const { manusia, kaki, TAPAK } = STOK, S = Math.sin, C = Math.cos, R = Math.PI / 180, abs = Math.abs, plus = v => Math.max(0, v), campur = (a, b, n) => a + (b - a) * n, RUAS = 172, SOL = 58, PINGGUL = 40;
  /** 0 → 1 → 0 yang lembut, sekali tiap d detik. */
  const ulang = (t, d) => (1 - C(t / d * 2 * Math.PI)) / 2;

  // ---------- Benda kecil pelengkap gerakan. Titik nol: lantai di bawah tokoh ----------
  const kursi = (s, y) => { const c = '#b9793f', t = '#8a5527'; if (s === 'samping') { kotak(-138, y - 250, 26, 262, 10, t); kotak(-138, y - 250, 30, 130, 12, c); [-122, 74].forEach(x => kotak(x, y, 24, -y, 6, t)); kotak(-140, y - 6, 262, 30, 12, c); } else { const x = s === 'serong' ? -26 : 0; kotak(x - 196, y - 240, 392, 210, 34, c); kotak(x - 170, y - 214, 340, 158, 22, t); [-168, 144].forEach(q => kotak(x + q, y - 40, 24, 40 - y, 6, t)); kotak(x - 184, y - 6, 368, 30, 12, c); } };
  const hp = (x, y, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); kotak(-34, -64, 68, 122, 14, '#1f262d'); kotak(-27, -54, 54, 100, 8, '#8fe0dc'); g.restore(); };
  const kardus = (x, y, w, h) => { kotak(x - w / 2, y - h, w, h, 10, '#d39a5b'); kotak(x - w / 2, y - h, w, h * .16, 6, '#b67d41'); kotak(x - w * .09, y - h, w * .18, h * .42, 4, '#efd0a2'); };
  const huruf = f => { const k = g.getTransform().a < 0 ? -1 : 1; g.save(); g.scale(k, 1); f(k); g.restore(); };
  const zzz = (x, y, t) => [0, 1, 2].forEach(i => { const n = (t * .45 + i / 3) % 1; g.save(); g.globalAlpha *= S(n * Math.PI); g.translate(x + n * 60 + S(n * 7) * 12, y - n * 170); huruf(() => tulis('z', 0, 0, F(800, 46 + n * 46), '#0e7c86', 'center')); g.restore(); });
  const bintang = (x, y, t) => [0, 1, 2, 3].forEach(i => { const a = t * 3 + i * 1.57; bentuk('#f5a524', () => { for (let j = 0; j < 10; j++) { const r = j % 2 ? 9 : 21, b = j * Math.PI / 5; g.lineTo(x + C(a) * 105 + S(b) * r, y + S(a) * 30 - C(b) * r); } }); });

  // ---------- Kaki ----------
  const lurus = [{ paha: 0, lutut: 0 }, { paha: 0, lutut: 0 }], dua = k => [k, { ...k }];
  /** Letak pinggul, lutut, dan pergelangan satu kaki, dilihat dari sudut tertentu. */
  function hitung(sudut, i, k) {
    const s = i ? 1 : -1, smp = sudut === 'samping', srg = sudut === 'serong', arah = (p, b) => { const maju = S(p * R) * C(b * R), turun = C(p * R) * C(b * R), luar = S(b * R) * s; return smp ? [maju * RUAS, turun * RUAS] : srg ? [(luar * .75 + maju * .62) * RUAS, (turun + maju * .1) * RUAS] : [luar * RUAS, (turun + maju * (sudut === 'belakang' ? -.08 : .16)) * RUAS]; };
    const pinggul = [smp ? (i ? 4 : -10) : srg ? s * 62 : s * 76, PINGGUL], a = arah(k.paha, k.buka || 0), b = arah(k.paha - k.lutut, k.buka2 ?? k.buka ?? 0), lutut = k.titik ? [pinggul[0] + s * k.titik[0], pinggul[1] + k.titik[1]] : [pinggul[0] + a[0], pinggul[1] + a[1]], ujung = k.titik ? [pinggul[0] + s * k.titik[2], pinggul[1] + k.titik[3]] : [lutut[0] + b[0], lutut[1] + b[1]];
    return { pinggul, lutut, kaki: ujung, condong: (smp || srg) ? -(k.paha - k.lutut) * R * (smp ? 1 : .6) : 0, telapak: k.telapak, silang: k.silang ? -s : 0 };
  }

  // ---------- Daftar gerakan orang ----------
  const PUNDAK = [[-14, 190], [14, 190]], langkah = (t, laju, ayun, tekuk, dasar = 0, lipat = 6) => [-1, 1].map(s => ({ paha: dasar + s * ayun * S(t * laju), lutut: lipat + tekuk * plus(s * C(t * laju)) })), ayunLengan = (t, laju, w, y = 185) => [-1, 1].map(s => [12 - s * w * S(t * laju), y - abs(S(t * laju)) * 12]);
  const maju = t => ({ kaki: langkah(t, 7, 27, 46), lengan: ayunLengan(t, 7, 92), tangan: PUNDAK.map(([x, y], i) => [x, y - 26 * plus((i ? -1 : 1) * S(t * 7))]), bebas: true });
  const jongkokKaki = s => (s === 'samping' ? dua({ paha: 116, lutut: 148 }) : s === 'serong' ? dua({ paha: 104, lutut: 138, buka: 20, buka2: 6 }) : dua({ paha: 84, lutut: 100, buka: 34, buka2: -9 }));
  const antara = (a, b, n) => a.map((z, i) => Object.fromEntries(['paha', 'lutut', 'buka', 'buka2'].map(k => [k, campur(z[k] || 0, b[i][k] || 0, n)])));
  const duduk = (t, s) => ({ kaki: [0, 1].map(i => ({ paha: 86, lutut: 86 + S(t * 2 + i * 2) * 5, buka: s === 'samping' ? 0 : 9, buka2: 0 })), depan: true, condong: s === 'samping' ? -.04 : 0, tangan: [[22, 178], [-22, 178]], lengan: [[118, 150], [104, 158]], belakang: y => kursi(s, y) });
  /** Tidur atau pingsan: badan rebah, kepala di kiri, wajah ke atas. */
  const rebahan = t => ({ rebah: -90, tinggi: 98, x: 86, kaki: [{ paha: 38, lutut: 72 }, { paha: 4, lutut: 6 }], lengan: [[60, 150], [94 + S(t * 2) * 4, 112, 46, 20]], bayang: 470, skala: .84 });
  const ORANG = {
    jalan: ['Jalan', 'Berpindah', 1.8, maju, { ikut: 60 }],
    lari: ['Lari', 'Berpindah', 1.72, t => { const p = t * 11, w = S(p); return { kaki: [-1, 1].map(s => ({ paha: 14 + s * 50 * w, lutut: 30 + 74 * plus(s * C(p)) + 26 * plus(-s * w) })), lompat: 30 * abs(C(p)), condong: .2, lengan: [-1, 1].map(s => [30 - s * 112 * w, 108 - abs(w) * 34, -62, 62]), tangan: [-1, 1].map(s => [-s * 30, 92 - s * 58 * w, s * 60, 60]) }; }, { utama: 'samping', ikut: 120 }],
    mengendap: ['Mengendap', 'Berpindah', 4.2, t => ({ kaki: [-1, 1].map(s => ({ paha: 40 + s * 30 * S(t * 3), lutut: 54 + 46 * plus(s * C(t * 3)) })), condong: .24, lengan: [[134, 44 + S(t * 3) * 10, 0, 60], [104, 60 - S(t * 3) * 10, -20, 60]], tangan: [[60, 40, -46, 70], [-60, 40, 46, 70]], lirik: S(t * 1.5) > .3 ? -1 : 1 }), { utama: 'samping', ikut: 45 }],
    merangkak: ['Merangkak', 'Berpindah', 2.1, t => { const w = S(t * 6); return { kaki: [-1, 1].map(s => ({ paha: 4 + s * 20 * w, lutut: 88 + s * 14 * w })), lututLantai: true, condong: 1.36, angguk: -1.02, lengan: [-1, 1].map(s => [198 - abs(w) * 6, 34 + s * 52 * w, 10, -16]), x: -150, bayang: 300 }; }, { utama: 'samping', paksa: ['samping'], ikut: 45, bidang: [-460, -330, 920, 790] }],
    dorong: ['Mendorong', 'Berpindah', 2.1, t => ({ kaki: langkah(t, 6, 34, 44, -8, 14), condong: .42, lengan: [[168, 34, 0, 46], [160, 52, 0, 50]], x: -90, angguk: -.2, depanLantai: () => kardus(276, 0, 270, 560) }), { utama: 'samping', paksa: ['samping'], ikut: 40, bidang: [-440, -620, 880, 1080] }],

    duduk: ['Duduk', 'Posisi badan', 6.3, duduk, {}],
    bersila: ['Bersila', 'Posisi badan', 5.2, (t, s) => ({ kaki: dua({ paha: 0, lutut: 0, silang: true, titik: s === 'serong' ? [112, 48, -92, 62] : [128, 48, -96, 62] }), depan: true, pantat: true, tangan: [[-48, 244], [48, 244]], miring: S(t * 1.2) * .012, bayang: 260 }), { paksa: ['depan', 'serong', 'belakang'] }],
    selonjor: ['Selonjor', 'Posisi badan', 5.2, t => ({ kaki: [{ paha: 86, lutut: 5 + S(t * 2) * 2 }, { paha: 80, lutut: 9 }], depan: true, pantat: true, condong: -.2, lengan: [[-122, 214, -14, 10], [-96, 232, -14, 10]], x: -120, bayang: 330 }), { utama: 'samping', paksa: ['samping'], bidang: [-440, -550, 880, 1040] }],
    jongkok: ['Jongkok', 'Posisi badan', 5.2, (t, s) => ({ kaki: jongkokKaki(s), depan: true, condong: s === 'samping' ? .3 : 0, tangan: [[-22, 178, -30, 20], [22, 178, 30, 20]], lengan: [[136, 92, 0, 40], [116, 110, 0, 40]], x: s === 'samping' ? -30 : 0, miring: S(t * 2.4) * .035, kepala: [S(t * 1.2) * 5, S(t * 2.4) * 5] }), { utama: 'samping' }],
    berlutut: ['Berlutut', 'Posisi badan', 3.2, (t, s) => ({ kaki: dua({ paha: 4, lutut: 92, buka: 3, buka2: 0 }), lututLantai: true, tangan: [[112, 46 + S(t * 4) * 8], [-112, 46 + S(t * 4) * 8]], lengan: [[138, 8 + S(t * 4) * 8], [130, 16 + S(t * 4) * 8]], condong: s === 'samping' ? .08 : 0, kepala: [0, S(t * 2) * 5] }), { utama: 'samping', paksa: ['samping', 'serong'] }],
    tidur: ['Tidur', 'Posisi badan', 6.7, t => ({ ...rebahan(t), tinggi: 178, rasa: 'tidur', belakangLantai: () => { kotak(-520, -86, 1040, 80, 26, '#0e7c86'); kotak(-520, -46, 1040, 40, [0, 0, 20, 20], '#0b5f68'); kotak(-510, -122, 250, 62, 30, '#ffffff'); }, atasLantai: () => zzz(-330, -330, t) }), { utama: 'samping', paksa: ['samping'], bidang: [-560, -40, 1120, 500] }],
    tengkurap: ['Tengkurap', 'Posisi badan', 4.2, t => ({ rebah: 90, tinggi: 92, x: -70, kaki: [{ paha: 0, lutut: 62 + S(t * 3) * 26 }, { paha: 0, lutut: 62 - S(t * 3) * 26 }], condong: -.4, angguk: -.92, lengan: [[186, -88, 30, 60], [172, -54, 32, 66]], bayang: 430, skala: .84 }), { utama: 'samping', paksa: ['samping'], bidang: [-520, -200, 1040, 660] }],

    lambai: ['Melambai', 'Menyapa', 2.1, t => ({ tangan: [PUNDAK[0], [92 + S(t * 9) * 34, -186]], lengan: [[10, 188], [96 + S(t * 9) * 34, -170]], miring: S(t * 3) * .015 }), {}],
    salam: ['Salam', 'Menyapa', 3.2, (t, s) => { const n = ulang(t, 3.2); return { tangan: [[116, 34], [-116, 34]], lengan: [[118, 26], [110, 34]], condong: s === 'samping' ? n * .42 : 0, kepala: s === 'samping' ? [0, 0] : [0, n * 30], rasa: n > .75 ? 'tidur' : 0 }; }, {}],
    hormat: ['Hormat', 'Menyapa', 3.2, t => ({ tangan: [PUNDAK[0], [-4, -176, 118, 10]], lengan: [[0, 192], [62, -226, 70, 60]], miring: 0, kepala: [0, -4] }), {}],
    menunjuk: ['Menunjuk', 'Menyapa', 1.6, t => ({ tangan: [[20, 172, -70, 20], [174 + S(t * 8) * 10, -66]], lengan: [[20, 180], [186 + S(t * 8) * 10, -34, 0, 20]] }), {}],
    'tepuk-tangan': ['Tepuk tangan', 'Menyapa', 1.05, t => { const d = 62 * abs(S(t * 9)); return { tangan: [[112 - d, 38], [-112 + d, 38]], lengan: [[146, 26 - d * .5], [138, 40 + d * .5]], kepala: [0, S(t * 9) * 3] }; }, {}],
    angguk: ['Mengangguk', 'Menyapa', 1.8, (t, s) => { const n = plus(S(t * 7)); return s === 'samping' ? { angguk: n * .24 } : { kepala: [0, n * 26] }; }, {}],
    geleng: ['Menggeleng', 'Menyapa', 1.8, t => ({ kepala: [S(t * 7) * 20, 0], angguk: S(t * 7) * .05, lirik: S(t * 7) * .9 }), {}],

    joget: ['Joget', 'Kegiatan', 1.57, (t, s) => { const w = S(t * 8), smp = s === 'samping'; return { kaki: [-1, 1].map(q => ({ paha: 26 + q * 20 * w, lutut: 42 + q * 34 * w, buka: smp ? 0 : 11, buka2: smp ? 0 : 3 })), miring: w * .09, geser: w * 24, tangan: [[-54, 20 - 170 * w, -30, 40], [54, 20 + 170 * w, 30, 40]], lengan: [[110, 10 - 110 * w], [96, 20 + 110 * w]], angguk: -w * .1 }; }, {}],
    senam: ['Senam', 'Kegiatan', 1.4, (t, s) => { const n = ulang(t, .7), a = campur(12, 168, n) * R; return { kaki: dua({ paha: 0, lutut: 0, buka: campur(2, 24, n) }), lompat: 46 * S(n * Math.PI), tangan: [-1, 1].map(q => [q * S(a) * 176, C(a) * 196, q * 30, 0]) }; }, { paksa: ['depan', 'belakang', 'serong'] }],
    squat: ['Squat', 'Kegiatan', 2.4, (t, s) => { const n = ulang(t, 2.4); return { kaki: antara(s === 'depan' || s === 'belakang' ? dua({ buka: 8, buka2: 8 }) : lurus, jongkokKaki(s), n * .8), depan: n > .45, condong: s === 'samping' ? n * .34 : 0, lengan: [[campur(20, 176, n), campur(188, 20, n), 0, 24], [campur(12, 168, n), campur(190, 30, n), 0, 24]], tangan: [[campur(-14, 96, n), campur(190, 30, n)], [campur(14, -96, n), campur(190, 30, n)]] }; }, { utama: 'samping' }],
    'push-up': ['Push up', 'Kegiatan', 1.8, t => { const p = campur(188, 96, ulang(t, 1.8)), b = Math.asin((p + 34 - 92) / 650), r = Math.PI / 2 - b; return { rebah: r / R, tinggi: 92 + 402 * S(b), x: -84, kaki: lurus, telapakTetap: true, angguk: -.6, lengan: [0, 1].map(() => [p * S(r), p * C(r), -30 * (188 - p) / 92, 60 * (188 - p) / 92]), bayang: 440, skala: .84 }; }, { utama: 'samping', paksa: ['samping'], bidang: [-560, -120, 1120, 580] }],
    tinju: ['Meninju', 'Kegiatan', 1.26, t => { const w = S(t * 10), a = plus(w), b = plus(-w); return { kaki: [{ paha: 22, lutut: 26, buka: 8 }, { paha: -16, lutut: 18, buka: 8 }], condong: .06 + a * .06, geser: S(t * 20) * 5, lengan: [[80 + b * 110, -10 - b * 14, -20, 70 * (1 - b)], [70 + a * 122, 4 - a * 24, -20, 70 * (1 - a)]], tangan: [[56 + b * 30, -6 - b * 30, -40, 70], [-56 - a * 30, -6 - a * 30, 40, 70]] }; }, { utama: 'samping' }],
    tendang: ['Menendang', 'Kegiatan', 1.8, t => { const n = plus(S(t * 3.5)) ** 2, m = plus(-S(t * 3.5)); return { kaki: [{ paha: 6, lutut: 12 }, { paha: campur(-24 * m, 92, n), lutut: campur(30 * m + 8, 4, n) }], condong: -.22 * n, lengan: [[campur(20, 120, n), campur(180, 20, n)], [campur(10, -120, n), campur(186, 80, n)]], tangan: [[-90, 70], [90, 70]] }; }, { utama: 'samping', paksa: ['samping', 'serong'] }],
    berputar: ['Berputar', 'Kegiatan', 1.8, t => { const i = Math.floor((t / 1.8 % 1) * 8); return { sudut: ['depan', 'serong', 'samping', 'belakang', 'belakang', 'samping', 'serong', 'depan'][i], balik: i > 4 && i < 7, tangan: [[-100, 60], [100, 60]], lengan: [[60, 110], [-40, 120]] }; }, {}],
    'main-hp': ['Main HP', 'Kegiatan', 3.2, t => ({ tangan: [[104, 70], [-88 + S(t * 11) * 5, 74]], lengan: [[136, 44], [120 + S(t * 11) * 4, 62]], kepala: [0, 12], angguk: .06, setelah: (h, s) => { if (s === 'belakang') return; const [x, y] = s === 'samping' ? [152, -178] : s === 'serong' ? [14, -164] : [6, -158]; hp(x, y, s === 'samping' ? .3 : 0); bulat(h[0], h[1], 26, 24, h[2]); } }), {}],
    mengetik: ['Mengetik', 'Kegiatan', 1.9, t => ({ ...duduk(t, 'samping'), condong: .06, angguk: .06, lengan: [[176, 88 + S(t * 24) * 7, 0, 60], [166, 96 - S(t * 24) * 7, 0, 60]], x: -110, depanLantai: () => { kotak(60, -330, 300, 26, 8, '#8a5527'); [92, 316].forEach(x => kotak(x, -306, 22, 306, 6, '#6b4120')); garis([[296, -344], [330, -466]], 14, '#5d6b76'); kotak(148, -344, 156, 14, 7, '#8b98a5'); } }), { utama: 'samping', paksa: ['samping'], bidang: [-330, -600, 720, 1060] }],
    makan: ['Makan', 'Kegiatan', 2.1, t => { const n = ulang(t, 2.1); return { tangan: [[104, 92], [campur(-40, -96, n), campur(80, -92, n), 60, 60]], lengan: [[130, 80], [campur(130, 92, n), campur(50, -92, n), 40, 60]], kunyah: n < .7 ? abs(S(t * 9)) * .3 : .6, setelah: (h, s) => { if (s === 'belakang') return; const x = s === 'samping' ? 132 : -6, y = -104; bentuk('#ffffff', () => { g.moveTo(x - 74, y - 18); g.lineTo(x + 74, y - 18); g.quadraticCurveTo(x + 60, y + 50, x, y + 50); g.quadraticCurveTo(x - 60, y + 50, x - 74, y - 18); }); bulat(x, y - 18, 74, 15, '#f1d28a'); kotak(x - 40, y + 6, 80, 9, 4, '#0e7c86'); garis([[h[0], h[1]], [h[0] + (s === 'samping' ? 34 : -34), h[1] - 26]], 9, '#8b98a5'); bulat(h[0] + (s === 'samping' ? 38 : -38), h[1] - 28, 17, 12, '#aab6bf'); } }; }, {}],
    menyapu: ['Menyapu', 'Kegiatan', 1.8, t => { const w = S(t * 3.5); return { tangan: [[150 + w * 30, 70], [-10 + w * 34, 118]], lengan: [[110 + w * 24, 60], [96 + w * 34, 126]], miring: w * .03, setelah: (h, s) => { const x = h[0], y = h[1], a = w * .2 - (s === 'samping' ? .28 : .16); g.save(); g.translate(x, y); g.rotate(a); garis([[0, -190], [0, 380]], 16, '#c08a4a'); bentuk('#e2b866', () => { g.moveTo(-26, 370); g.lineTo(26, 370); g.lineTo(72, 500); g.lineTo(-72, 500); }); garis([[-30, 392], [30, 392]], 14, '#cc3a2e'); [-30, 0, 30].forEach(q => garis([[q * .6, 410], [q * 1.5, 492]], 4, '#b98d42')); g.restore(); bulat(x, y, 32, 28, h[2]); } }; }, {}],
    'angkat-barang': ['Angkat barang', 'Kegiatan', 3.2, t => { const n = ulang(t, 3.2) ** .7; return { kaki: antara(dua({ paha: 100, lutut: 126 }), lurus, n), depan: n < .5, condong: campur(.5, -.08, n), lengan: [[campur(130, 146, n), campur(150, 74, n), 0, 40], [campur(122, 138, n), campur(160, 86, n), 0, 40]], x: -50, setelahLantai: h => { kardus(h[0] + 62, h[1] + 56, 190, 160); bulat(h[0], h[1], 32, 30, h[2]); } }; }, { utama: 'samping', paksa: ['samping'], bidang: [-330, -600, 700, 1060] }],

    sorak: ['Bersorak', 'Reaksi', 1.26, t => { const n = abs(S(t * 5)); return { kaki: [0, 1].map(i => ({ paha: 16 * n + (i ? 12 * n : 0), lutut: 12 + 44 * n, buka: 10 * n, buka2: 0 })), lompat: 96 * n, tangan: [[-74 - n * 16, -206], [74 + n * 16, -206]], lengan: [[60, -214], [30, -222]] }; }, {}],
    berpikir: ['Berpikir', 'Reaksi', 4.2, t => ({ tangan: [[166, 96], [-78, -74, 60, 90]], lengan: [[110, 92], [104, -78 + S(t * 3) * 4, 30, 90]], angguk: .07 + S(t * 1.5) * .04, lirik: S(t * 1.5) > 0 ? .8 : -.6 }), {}],
    menggigil: ['Menggigil', 'Reaksi', 2, t => ({ kaki: dua({ paha: 14, lutut: 24, buka: -4 }), geser: S(t * 55) * 6, tangan: [[176, 44], [-176, 52]], lengan: [[80, 60, 30, 60], [70, 74, 30, 60]], kepala: [S(t * 61) * 4, 10] }), {}],
    pingsan: ['Pingsan', 'Reaksi', 3.6, t => { const n = halus(jepit((t - .7) / .55)), pantul = t > 1.25 && t < 1.55 ? S((t - 1.25) / .3 * Math.PI) * 24 : 0, z = rebahan(0); return { rebah: -90 * n, condong: .12 * n, tinggi: campur(402, 106, n) + pantul, x: 86 * n + (t < .7 ? S(t * 9) * 16 : 0), kaki: [0, 1].map(i => ({ paha: z.kaki[i].paha * n * .5, lutut: z.kaki[i].lutut * n * .5 })), lengan: [[campur(0, -90, n), campur(190, 120, n)], [campur(60, 60, n), campur(-190, -60, n)]], bayang: campur(178, 470, n), skala: campur(1, .84, n), rasa: t < .9 ? 'capek' : 'tidur', atasLantai: () => n > .98 && bintang(-390, -300, t) }; }, { utama: 'samping', paksa: ['samping'], sekali: true, saat: 2.4, bidang: [-560, -560, 1120, 1020] }],
  };

  // ---------- Hewan dan benda: seluruh gambarnya yang bergerak ----------
  const BENDA = {
    jalan: t => ({ y: -abs(S(t * 7)) * 18, r: S(t * 7) * .07 }), lari: t => ({ y: -abs(S(t * 13)) * 40, r: .13 + S(t * 13) * .06, sy: 1 + S(t * 26) * .03 }), mengendap: t => ({ r: S(t * 3) * .1, sy: .92 + S(t * 6) * .04, x: S(t * 3) * 14 }),
    jongkok: t => ({ sy: .76 + S(t * 2.4) * .015, sx: 1.1 }), tidur: t => ({ sy: .88 + S(t * 1.8) * .025, sx: 1.04, r: -.1, rasa: 'tidur', z: 1 }), salam: t => ({ r: ulang(t, 3.2) * .3 }), angguk: t => ({ sy: 1 - plus(S(t * 7)) * .09, sx: 1 + plus(S(t * 7)) * .04 }), geleng: t => ({ r: S(t * 9) * .1 }),
    joget: t => ({ r: S(t * 8) * .16, x: S(t * 8) * 26, y: -abs(S(t * 8)) * 22, sy: 1 + S(t * 16) * .05 }), senam: t => ({ y: -ulang(t, .7) * 60, sx: 1 + ulang(t, .7) * .08 }), squat: t => ({ sy: 1 - ulang(t, 2.4) * .28, sx: 1 + ulang(t, 2.4) * .12 }), berputar: t => ({ sx: Math.max(.08, abs(C(t * 3.5))) }), sorak: t => { const n = abs(S(t * 5)); return { y: -n * 100, sy: .9 + n * .14, sx: 1.07 - n * .1 }; }, menggigil: t => ({ x: S(t * 55) * 6, r: S(t * 47) * .015 }),
    pingsan: t => { const n = halus(jepit((t - .6) / .5)); return { r: t < .6 ? S(t * 9) * .07 : -1.45 * n, jatuh: n, rasa: t < .8 ? 'capek' : 'tidur' }; },
  };
  const orangKah = id => STOK.orang.includes(id), bisa = (id, aksi) => (orangKah(id) ? !!ORANG[aksi] : !!BENDA[aksi]);
  /** Arah badan yang benar-benar dipakai: sebagian gerakan hanya terbaca dari samping. */
  const arahBadan = (aksi, sudut = 'depan') => { const a = (ORANG[aksi] || [])[4] || {}, s = sudut === 'atas' ? 'depan' : sudut; return a.paksa && !a.paksa.includes(s) ? a.paksa[0] : s === 'depan' && a.utama ? a.utama : s; };

  /** Menghitung satu pose: kaki, tinggi badan supaya menapak lantai, dan letak wajah. */
  function pose(aksi, sudut, ta) {
    const [, , lama, f, a] = ORANG[aksi], s0 = arahBadan(aksi, sudut), p = f(a.sekali ? Math.min(ta, lama) : ta, s0), s = p.sudut || s0, rebah = (p.rebah || 0) * R, sendi = (p.kaki || lurus).map((k, i) => hitung(s, i, k)), bawah = Math.max(...sendi.map(z => z.kaki[1]));
    sendi.forEach(z => { z.putar = z.telapak !== undefined ? z.telapak : p.telapakTetap ? 0 : rebah ? z.condong * .5 : p.lututLantai ? z.condong + (s === 'samping' ? 1.1 : .5) : p.pantat ? z.condong : z.condong * jepit((bawah - z.kaki[1] - 6) / 60) * .8; });
    const rendah = p.pantat ? PINGGUL + 112 : p.lututLantai ? Math.max(...sendi.map(z => z.lutut[1])) + 62 : bawah + SOL, x = (p.x || 0) + (p.geser || 0), y = p.tinggi !== undefined ? TAPAK - p.tinggi - PINGGUL : TAPAK - rendah - (p.lompat || 0), k = p.skala || 1;
    const putar = ([u, v], r, py) => [u * C(r) - (v - py) * S(r), py + u * S(r) + (v - py) * C(r)]; let w = putar([6 + (p.kepala || [0])[0], -385 + (p.kepala || [0, 0])[1]], (p.condong || 0) + (p.miring || 0), 30); w = putar(w, rebah, PINGGUL);
    return { ...p, s, rebah, sendi, x, y, k, wajah: [(w[0] + x) * k, TAPAK + (w[1] + y - TAPAK) * k] };
  }
  const simpan = new Map();
  /** Kotak yang dilewati wajah selama gerakan: [kiri, atas, kanan, bawah], telapak di lantai. */
  function jelajah(aksi, sudut) { const n = aksi + '|' + sudut; if (!simpan.has(n)) { const d = ORANG[aksi][2], q = Array.from({ length: 24 }, (_, i) => pose(aksi, sudut, d * i / 23)), x = q.map(z => z.wajah[0] * (z.balik ? -1 : 1)), y = q.map(z => z.wajah[1]); simpan.set(n, [Math.min(...x) - 150, Math.min(...y) - 150, Math.max(...x) + 150, Math.max(...y) + 125]); } return simpan.get(n); }
  /** Naiknya gambar di video supaya dagu tetap di atas teks dialog, sama tinggi dengan dagu orang yang berdiri. */
  const REBAH = { tidur: 'tidur', pingsan: 'tidur', tengkurap: 'tengkurap', 'push-up': 'push-up' }; // tergeletak di lantai, di bawah teks dialog
  const naik = (id, aksi, sudut) => { const k = SIAPA[id].kecil || 1; if (REBAH[aksi]) return -62 - (TAPAK + (jelajah(REBAH[aksi], sudut)[1] - TAPAK) * k); const dagu = TAPAK + (jelajah(aksi, sudut)[3] - TAPAK) * k; return -260 - dagu; };
  /** Kotak wajah di video terhadap titik nol tokoh, menghadap kanan. */
  const kotakWajah = (id, aksi, sudut) => { const k = SIAPA[id].kecil || 1, n = naik(id, aksi, sudut), w = jelajah(REBAH[aksi] || aksi, sudut); return [w[0] * k, TAPAK + (w[1] - TAPAK) * k + n, (w[2] - w[0]) * k, (w[3] - w[1]) * k]; };

  /** Bidang seluruh gambarnya di video, untuk bingkai pilihan. Kosong kalau sama dengan orang berdiri. */
  const bidangVideo = (id, aksi, sudut) => { const b = orangKah(id) && ORANG[aksi] && ORANG[aksi][4].bidang; if (!b) return null; const k = SIAPA[id].kecil || 1, n = naik(id, aksi, arahBadan(aksi, sudut)); return [b[0] * k, TAPAK + (b[1] - TAPAK) * k + n, b[2] * k, b[3] * k]; };

  function lukisOrang(id, sudut, o) {
    const p = pose(o.aksi, sudut, o.ta ?? o.t ?? 0), c = SIAPA[id], kc = c.kecil || 1, bicara = (o.mulut || 0) > 0, angkat = o.lantai ? 0 : naik(id, o.aksi, arahBadan(o.aksi, sudut)), depan = p.depan && p.s !== 'belakang', M0 = g.getTransform();
    g.save(); g.translate(0, TAPAK * (1 - kc) + angkat); g.scale(kc * (p.balik ? -1 : 1), kc); g.translate(0, TAPAK * (1 - p.k)); g.scale(p.k, p.k);
    const lantai = f => { if (!f) return; g.save(); g.translate(p.x - (p.geser || 0), TAPAK); f(); g.restore(); };
    bulat(p.rebah ? 0 : p.x + (p.s === 'samping' ? 20 : 0), TAPAK - 2, (p.bayang || (p.s === 'samping' ? 160 : 186)) * (1 - (p.lompat || 0) / 260), 15, 'rgba(10,16,20,.18)');
    const dariLantai = f => { g.save(); g.translate(0, TAPAK); f(); g.restore(); }; if (p.belakangLantai) dariLantai(p.belakangLantai); if (p.belakang) lantai(() => p.belakang(p.y + PINGGUL + 70 - TAPAK));
    g.translate(p.x, p.y); if (p.rebah) { g.translate(0, PINGGUL); g.rotate(p.rebah); g.translate(0, -PINGGUL); } if (p.miring) { g.translate(0, TAPAK - p.y); g.rotate(p.miring * .4); g.translate(0, p.y - TAPAK); }
    const M = g.getTransform(), smp = p.s === 'samping', rok = (STOK.BAWAH[id] || [])[0] === 'rok', dulu = !depan ? [0, 1] : smp && !rok ? [0] : [], nanti = depan ? (smp && !rok ? [1] : [0, 1]) : [], lukisKaki = b => b.length && kaki(id, p.s, { sendi: p.sendi, bagian: b });
    lukisKaki(p.s === 'serong' ? dulu.slice().reverse() : dulu); const r = (p.condong || 0) + (p.miring || 0) * .6; if (r) { g.translate(0, 30); g.rotate(r); g.translate(0, -30); }
    // Tangan: yang sedang memegang benda dan yang dipilih sendiri menang atas gerakannya
    let tangan = o.pilihTangan || (p.bebas && o.tangan) || p.tangan || o.tangan, lengan = o.pilihTangan || (p.bebas && o.tangan) ? undefined : p.lengan; if (o.pegang && o.tangan) { tangan = [(tangan || o.tangan)[0], o.tangan[1]]; if (lengan) lengan = [lengan[0], [134, 40]]; }
    STOK.menekuk = 1; let h; try { h = manusia(id, p.s, { ...o, sendi: p.sendi, tangan, lengan, rasa: (!bicara && p.rasa) || o.rasa, mulut: bicara ? o.mulut : p.kunyah || 0, lirik: o.lirik || p.lirik || 0, angguk: p.angguk, kepala: p.kepala, sebelumLengan: nanti.length ? () => { g.save(); g.setTransform(M); lukisKaki(nanti); g.restore(); } : undefined }); } finally { STOK.menekuk = 0; }
    if (p.setelah && !o.pegang && !o.pilihTangan) p.setelah([...h, c.kulit], p.s);
    // Letak tangan terhadap titik nol tokoh, untuk benda yang dipegang
    const q = M0.inverse().multiply(g.getTransform()).transformPoint({ x: h[0], y: h[1] }); if (p.setelahLantai && !o.pegang) { const z = M.inverse().multiply(g.getTransform()).transformPoint({ x: h[0], y: h[1] }); g.save(); g.setTransform(M); p.setelahLantai([z.x, z.y, c.kulit]); g.restore(); }
    g.setTransform(M0); g.translate(0, TAPAK * (1 - kc) + angkat); g.scale(kc * p.k, kc * p.k); g.translate(0, TAPAK * (1 - p.k) / p.k); if (p.depanLantai) dariLantai(p.depanLantai); if (p.atasLantai) dariLantai(p.atasLantai);
    g.restore(); return [q.x, q.y];
  }
  /** Tokoh lama yang matanya hanya bisa terpejam saat tersenyum. */
  const MATA_TETAP = ['dompet', 'kucing', 'kopi', 'hoodie', 'paket', 'helm', 'uang', 'laci'];
  function lukisBenda(asli, id, sudut, o) {
    const t = o.ta ?? o.t ?? 0, p = BENDA[o.aksi](o.aksi === 'pingsan' ? Math.min(t, 3.6) : t), b = p.jatuh || p.z ? SUSUN.bingkai(id) : 0; g.save(); g.translate(p.x || 0, p.y || 0);
    // Yang jatuh berputar di sisi kirinya, jadi berakhir rebah di lantai yang sama
    if (p.jatuh) { const sisi = -b[2] * .42, dasar = b[1] + b[3]; g.translate(sisi + (b[3] / 2 - sisi) * p.jatuh, dasar); g.rotate(p.r); g.translate(-sisi, -dasar); } else { g.rotate(p.r || 0); g.scale(p.sx || 1, p.sy || 1); }
    const h = asli(sudut, { ...o, rasa: (!(o.mulut > 0) && p.rasa && (MATA_TETAP.includes(id) ? 'senang' : p.rasa)) || o.rasa }); g.restore(); if (p.z) zzz(b[0] + b[2] * .72, b[1] + 60, t); return h;
  }
  Object.keys(STOK.objek).forEach(pasang);
  function pasang(id) { const asli = STOK.objek[id]; if (asli.bergerak) return; const f = (s, o = {}) => (!o.aksi || !bisa(id, o.aksi) ? asli(s, o) : orangKah(id) ? lukisOrang(id, s, o) : lukisBenda(asli, id, s, o)); f.bergerak = true; STOK.objek[id] = f; }

  const BAKU = [-330, -620, 660, 1080], NAMA = { napas: 'Bernapas', loncat: 'Meloncat', ayun: 'Berayun', bergetar: 'Bergetar', diam: 'Diam', ...Object.fromEntries(Object.entries(ORANG).map(([k, z]) => [k, z[0]])) };
  return { bisa, arahBadan, kotakWajah, bidangVideo, NAMA, nama: k => NAMA[k] || k,
    /** Gerakan yang bisa dipakai tokoh ini: [id, nama, kelompok]. */ daftar: id => Object.entries(ORANG).filter(([k]) => bisa(id, k)).map(([k, z]) => [k, z[0], z[1]]),
    /** Lama satu putaran dalam detik, dan detik yang paling jelas untuk gambar diam. */ lama: k => (ORANG[k] || [0, 0, 2])[2], saat: k => { const z = ORANG[k]; return z ? z[4].saat ?? { squat: 1.2, senam: .35, sorak: .31, jalan: .22, lari: .14, tendang: .45, berputar: .3, makan: 1, 'angkat-barang': 1.4, salam: 1.2, joget: .2, tinju: .157, merangkak: .26, mengendap: .5, dorong: .26 }[k] ?? .1 : 0; },
    /** Pindah tempat di video, piksel per detik. */ laju: k => ((ORANG[k] || [])[4] || {}).ikut || 0,
    /** Bidang yang dipakai gambarnya saat menapak lantai: [x, y, lebar, tinggi]. khusus: hanya kalau tidak muat di bidang orang berdiri. */ bidang: k => ((ORANG[k] || [])[4] || {}).bidang || BAKU, khusus: k => ((ORANG[k] || [])[4] || {}).bidang };
})();
