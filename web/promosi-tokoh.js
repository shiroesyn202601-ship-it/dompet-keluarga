// Tokoh kartun untuk video (docs/promosi/video.html) dan gambar promosi (promosi-halus.js), digambar di kanvas `g`. Semua rekaan, bukan orang sungguhan.
// orang(x, y, s, siapa, gerak): x,y = titik tengah pinggang; s = skala. gerak: { t, mulut 0..1, rasa, kiri:[dx,dy], kanan:[dx,dy], miring, lirik }
const SIAPA = {
  dinda: { kulit: '#e9b48c', rambut: '#2b1a17', gaya: 'bob', baju: '#ff6a3d', kerah: '#ffd9c9' },
  raka: { kulit: '#c98d62', rambut: '#1d1a1f', gaya: 'ikal', baju: '#3d6be0', hoodie: true },
  penyiar: { kulit: '#d9a077', rambut: '#231815', gaya: 'rapi', baju: '#1d2b52', jas: true },
  reporter: { kulit: '#e6ad84', rambut: '#3a211a', gaya: 'kuncir', baju: '#0e7c86', kerah: '#cdebe8', mik: true },
  host: { kulit: '#b97b52', rambut: '#17130f', gaya: 'jambul', baju: '#7a2f8f', jas: true, mik: true },
  ibu: { kulit: '#dda37c', gaya: 'hijab', hijab: '#e2568a', baju: '#8c2f5d' },
  bapak: { kulit: '#c98f66', rambut: '#55504d', gaya: 'rapi', baju: '#5f7f56', kerah: '#dfe8d2', kumis: '#55504d' },
  pembela: { kulit: '#d59a70', gaya: 'hijab', hijab: '#2b3a67', baju: '#17191d', jas: true },
};
const gelap = (c, f = .82) => { const n = parseInt(c.slice(1), 16); return `rgb(${[16, 8, 0].map(k => Math.round(((n >> k) & 255) * f)).join()})`; };
const bulat = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
const garis = (p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); if (p.length === 3) g.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
const bentuk = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); };

function wajah(k, { t = 0, mulut = 0, rasa = 'biasa', lirik = 0 }) {
  const tidur = rasa === 'tidur', kaget = rasa === 'kaget' || rasa === 'takut', kedip = tidur || (t * 1.0 + k.length) % 3.1 < .12 && !kaget;
  [-1, 1].forEach(s => {
    const x = s * 48;
    if (kedip) garis([[x - 19, -4], [x, tidur ? 9 : 2], [x + 19, -4]], 7, '#2a1a16');
    else { bulat(x, -6, kaget ? 27 : 22, kaget ? 31 : 25, '#fff'); bulat(x + lirik * 9, -4, kaget ? 9 : 13, kaget ? 10 : 15, '#2a1a16'); bulat(x + lirik * 9 + 4, -10, 4, 4, '#fff'); }
    const a = { kaget: [-54, -54], takut: [-42, -58], marah: [-52, -34], sedih: [-36, -50], senang: [-48, -46] }[rasa] || [-44, -44];
    garis([[s * 74, a[0]], [s * 26, a[1]]], 9, SIAPA[k].alis || '#2a1a16');
    if (rasa === 'senang') bulat(s * 74, 28, 18, 11, 'rgba(240,90,90,.28)');
  });
  garis([[0, 8], [9, 24], [-3, 28]], 6, gelap(SIAPA[k].kulit, .78));
  if (SIAPA[k].kumis) bentuk(SIAPA[k].kumis, () => { g.moveTo(0, 32); g.quadraticCurveTo(36, 26, 50, 50); g.quadraticCurveTo(22, 46, 0, 46); g.quadraticCurveTo(-22, 46, -50, 50); g.quadraticCurveTo(-36, 26, 0, 32); });
  const m = jepit(mulut);
  if (m > .08) { bentuk('#6d1f25', () => g.ellipse(0, 58, 21 + m * 9, 5 + m * 24, 0, 0, 7)); g.save(); g.beginPath(); g.ellipse(0, 58, 21 + m * 9, 5 + m * 24, 0, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fillRect(-20, 58 - 5 - m * 24, 40, 9); bulat(0, 60 + m * 24, 18, 12, '#e8757c'); g.restore(); } else if (kaget) bulat(0, 60, 14, 17, '#6d1f25');
  else if (rasa === 'senang') garis([[-28, 48], [0, 76], [28, 48]], 8, '#6d1f25'); else if (rasa === 'sedih' || rasa === 'marah') garis([[-22, 66], [0, 48], [22, 66]], 8, '#6d1f25'); else garis([[-20, 56], [0, 66], [20, 56]], 8, '#6d1f25');
}

/** Rambut ikal terdiri dari banyak bulatan; di studio garis tepinya hanya di luar (studio/pena.js). */
const menyatu = f => (typeof PENA === 'undefined' ? f() : PENA.gabung(f));

function orang(x, y, s, k, o = {}) {
  const c = SIAPA[k], t = o.t || 0, napas = Math.sin(t * 2.4 + k.length) * 4, m = o.mulut || 0;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.miring || 0);
  // lengan belakang & depan memakai titik tangan relatif terhadap bahu
  const lengan = (sisi, tangan) => { const bx = sisi * 128, by = -205 + napas, hx = bx + tangan[0], hy = by + tangan[1], ex = (bx + hx) / 2 + (tangan[2] ?? sisi * 46), ey = (by + hy) / 2 + (tangan[3] ?? 42); garis([[bx, by], [ex, ey], [hx, hy]], 66, o.lengan || gelap(c.baju, .88)); if (o.telapak) o.telapak(hx, hy, Math.atan2(hy - ey, hx - ex), tangan, sisi); else bulat(hx, hy, 34, 34, c.kulit); return [hx, hy]; };
  // badan
  bentuk(c.baju, () => { const bw = o.ujung || (o.potong ? 40 : 620); g.moveTo(-160, bw); g.lineTo(-160, 40); g.quadraticCurveTo(-172, -190, -138, -232 + napas); g.quadraticCurveTo(-70, -272 + napas, 0, -272 + napas); g.quadraticCurveTo(70, -272 + napas, 138, -232 + napas); g.quadraticCurveTo(172, -190, 160, 40); g.lineTo(160, bw); });
  if (c.gaya !== 'hijab') { garis([[0, -300 + napas], [0, -254 + napas]], 74, gelap(c.kulit, .86)); if (c.kerah) garis([[-42, -266 + napas], [0, -222 + napas], [42, -266 + napas]], 16, c.kerah); }
  if (c.jas) { bentuk('#fff', () => { g.moveTo(-44, -270 + napas); g.lineTo(44, -270 + napas); g.lineTo(0, -110); }); bentuk(k === 'penyiar' ? '#d93636' : '#f7b23b', () => { g.moveTo(-14, -236 + napas); g.lineTo(14, -236 + napas); g.lineTo(20, -130); g.lineTo(0, -104); g.lineTo(-20, -130); }); garis([[-46, -270 + napas], [0, -96]], 14, gelap(c.baju, .7)); garis([[46, -270 + napas], [0, -96]], 14, gelap(c.baju, .7)); }
  if (c.hoodie) { garis([[-66, -262 + napas], [0, -206 + napas], [66, -262 + napas]], 34, gelap(c.baju, .8)); garis([[-24, -222 + napas], [-26, -160]], 6, '#fff'); garis([[24, -222 + napas], [26, -160]], 6, '#fff'); }
  if (c.hias && c.hias.badan) c.hias.badan('depan', napas); // hiasan tokoh tambahan: studio/gaya-datar/tokoh.js
  // kepala
  g.save(); g.translate((o.kepala || [0])[0], -385 + napas - m * 5 + (o.kepala || [0, 0])[1]); g.rotate((o.angguk || 0) + Math.sin(t * 1.7 + k.length) * .025); const besar = o.besar || c.besar; if (besar) { g.translate(0, 128 * (1 - besar)); g.scale(besar, besar); } if (c.hias && c.hias.dasar) c.hias.dasar('depan', t);
  if (c.gaya === 'hijab') { bentuk(gelap(c.hijab, .86), () => { g.moveTo(-128, 0); g.quadraticCurveTo(-150, 150, -120, 200); g.quadraticCurveTo(0, 262, 120, 200); g.quadraticCurveTo(150, 150, 128, 0); }); bulat(0, -14, 140, 152, c.hijab); bulat(0, 6, 100, 112, c.kulit); garis([[-84, 66], [10, 170], [104, 128]], 14, gelap(c.hijab, .76)); } else {
    if (c.gaya === 'bob') bentuk(c.rambut, () => { g.ellipse(0, -20, 142, 148, 0, Math.PI, 0); g.lineTo(146, 92); g.quadraticCurveTo(110, 128, 70, 100); g.lineTo(-70, 100); g.quadraticCurveTo(-110, 128, -146, 92); });
    if (c.gaya === 'kuncir') { const a = Math.sin(t * 3) * 14; bentuk(c.rambut, () => { g.moveTo(90, -100); g.quadraticCurveTo(230, -120, 206 + a, 90); g.quadraticCurveTo(170 + a, 60, 110, -20); }); }
    bulat(-116, 6, 24, 30, gelap(c.kulit, .9)); bulat(116, 6, 24, 30, gelap(c.kulit, .9));
    bentuk(c.kulit, () => g.roundRect(-114, -118, 228, 246, [106, 106, 112, 112]));
    if (c.gaya === 'ikal') menyatu(() => [[-104, -62, 40], [-84, -108, 48], [-34, -138, 54], [28, -142, 54], [80, -112, 48], [106, -64, 38], [-10, -112, 46], [44, -106, 40], [-52, -100, 40]].forEach(b => bulat(b[0], b[1], b[2], b[2], c.rambut)));
    if (c.gaya === 'rapi') bentuk(c.rambut, () => { g.moveTo(-122, -14); g.quadraticCurveTo(-142, -158, 0, -162); g.quadraticCurveTo(142, -158, 122, -14); g.quadraticCurveTo(112, -70, 84, -84); g.quadraticCurveTo(-10, -62, -66, -96); g.quadraticCurveTo(-104, -70, -122, -14); });
    if (c.gaya === 'jambul') bentuk(c.rambut, () => { g.moveTo(-120, -22); g.quadraticCurveTo(-134, -120, -74, -136); g.quadraticCurveTo(-30, -226, 104, -178); g.quadraticCurveTo(142, -100, 118, -22); g.quadraticCurveTo(108, -84, 60, -90); g.quadraticCurveTo(-60, -70, -92, -92); g.quadraticCurveTo(-112, -60, -120, -22); });
    if (c.gaya === 'bob' || c.gaya === 'kuncir') bentuk(c.rambut, () => { g.moveTo(-120, 0); g.quadraticCurveTo(-136, -156, 0, -160); g.quadraticCurveTo(136, -156, 120, 0); g.quadraticCurveTo(110, -66, 50, -96); g.quadraticCurveTo(-40, -44, -100, -58); });
  }
  wajah(k, Object.assign({}, o)); if (c.hias && c.hias.kepala) c.hias.kepala('depan', t); if (o.atasKepala) o.atasKepala(); g.restore();
  if (o.sebelumLengan) o.sebelumLengan(); // kaki yang terlipat ke depan: studio/gerak.js
  lengan(-1, o.kiri || [-14, 190]); const h = lengan(1, o.kanan || [14, 190]);
  if (c.mik && o.kanan && (!o.kanan[4] || o.kanan[4] === 'kepal')) { garis([[h[0] - 6, h[1] + 44], [h[0] - 14, h[1] - 40]], 22, '#22252b'); bulat(h[0] - 16, h[1] - 60, 27, 32, '#4a505c'); bulat(h[0], h[1], 32, 28, c.kulit); }
  g.restore();
}

/** Dompet hijau bermata, tokoh tetap merek. aksesori: 'hakim' | 'kiper'. */
function dompet(x, y, s, o = {}) {
  const t = o.t || 0, m = jepit(o.mulut || 0), r = o.rasa;
  g.save(); g.translate(x, y + Math.sin(t * 3) * 5); g.scale(s, s); g.rotate(o.miring || 0);
  const tangan = (sisi, p) => { garis([[sisi * 170, 40], [sisi * 235 + p[0] / 2, 70 + p[1] / 2], [sisi * 200 + p[0], 60 + p[1]]], 34, '#0a5a62'); bulat(sisi * 200 + p[0], 60 + p[1], o.aksesori === 'kiper' ? 58 : 32, o.aksesori === 'kiper' ? 58 : 32, o.aksesori === 'kiper' ? '#ff6a3d' : '#0a5a62'); };
  garis([[-80, 150], [-84, 220]], 34, '#0a5a62'); garis([[80, 150], [84, 220]], 34, '#0a5a62'); bulat(-98, 226, 48, 22, '#073b40'); bulat(98, 226, 48, 22, '#073b40');
  g.save(); g.translate(-60, -150); g.rotate(-.18); kotak(-90, -60, 180, 150, 14, '#7fd08c'); g.restore(); g.save(); g.translate(50, -156); g.rotate(.12); kotak(-90, -56, 180, 150, 14, '#a9e3a0'); bulat(0, -8, 26, 26, '#5fb36c'); g.restore();
  kotak(-190, -130, 380, 300, 54, '#11888f'); kotak(-190, -130, 380, 74, [54, 54, 0, 0], '#0e7078'); kotak(118, -6, 104, 84, 34, '#0a5a62'); bulat(164, 36, 20, 20, '#f7b23b');
  if (o.muka) o.muka(); else {
  [-1, 1].forEach(q => { const ex = -36 + q * 56; if (r === 'senang' && m < .1) garis([[ex - 22, 8], [ex, -18], [ex + 22, 8]], 9, '#fff'); else { bulat(ex, -4, 27, 31, '#fff'); bulat(ex + (o.lirik || 0) * 9, 0, 13, 16, '#06282c'); } if (r === 'marah') garis([[ex + q * 26, -58], [ex - q * 24, -40]], 11, '#06282c'); });
  if (m > .08) bulat(-36, 74, 26 + m * 6, 6 + m * 26, '#06282c'); else garis([[-62, 66], [-36, r === 'marah' ? 56 : 88], [-10, 66]], 9, '#06282c');
  }
  if (o.aksesori === 'hakim') { for (let i = 0; i < 5; i++) { bulat(-172, -112 + i * 46, 38, 30, '#f3f1ea'); bulat(172, -112 + i * 46, 38, 30, '#f3f1ea'); } for (let i = 0; i < 7; i++) bulat(-150 + i * 50, -150 - Math.sin(i / 6 * Math.PI) * 48, 44, 40, '#f3f1ea'); }
  tangan(-1, o.kiri || [-10, 60]); tangan(1, o.kanan || [10, 60]);
  if (o.palu !== undefined) { g.save(); g.translate(200 + (o.kanan || [10, 60])[0], 60 + (o.kanan || [10, 60])[1]); g.rotate(o.palu); kotak(-12, -170, 24, 190, 10, '#9a5b2c'); kotak(-78, -226, 156, 82, 18, '#7a431c'); kotak(-52, -226, 14, 82, 0, '#f7b23b'); kotak(38, -226, 14, 82, 0, '#f7b23b'); g.restore(); }
  g.restore();
}
/** Benda hidup: kopi, hoodie, paket, helm, dan bola. */
function benda(jenis, x, y, s, o = {}) {
  const t = o.t || 0; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.miring || 0);
  const mata = (dy, w = 34) => { if (o.muka) return o.muka(dy, w); [-w, w].forEach(q => { bulat(q, dy, 17, 20, '#fff'); bulat(q + (o.lirik || 0) * 6, dy + 2, 8, 10, '#1b1512'); }); if (o.jahat) { garis([[-w - 20, dy - 34], [-w + 18, dy - 20]], 8, '#1b1512'); garis([[w + 20, dy - 34], [w - 18, dy - 20]], 8, '#1b1512'); } const m = o.mulut || 0; if (m > .1) bulat(0, dy + 42, 15, 6 + m * 16, '#5b1a1f'); else garis([[-16, dy + 38], [0, dy + (o.jahat || o.senang ? 54 : 32)], [16, dy + 38]], 6, '#1b1512'); };
  if (o.kaki) { const a = Math.sin(t * 14) * 26; garis([[-34, 120], [-40 + a, 190]], 20, '#1b1512'); garis([[34, 120], [40 - a, 190]], 20, '#1b1512'); }
  if (jenis === 'kopi') { garis([[20, -120], [44, -230]], 14, '#ff6a3d'); bentuk('#ecd7bd', () => { g.moveTo(-86, -120); g.lineTo(86, -120); g.lineTo(64, 140); g.lineTo(-64, 140); }); bentuk('#8a5230', () => { g.moveTo(-80, -50); g.quadraticCurveTo(0, -74, 80, -50); g.lineTo(64, 140); g.lineTo(-64, 140); }); kotak(-100, -146, 200, 40, 18, '#fff'); mata(14); }
  if (jenis === 'hoodie') { bentuk('#2b3040', () => { g.moveTo(-60, -110); g.quadraticCurveTo(0, -190, 60, -110); g.lineTo(140, -66); g.lineTo(178, 90); g.lineTo(122, 104); g.lineTo(100, 10); g.lineTo(100, 140); g.lineTo(-100, 140); g.lineTo(-100, 10); g.lineTo(-122, 104); g.lineTo(-178, 90); g.lineTo(-140, -66); }); bulat(0, -100, 46, 32, '#454c62'); mata(-10, 32); kotak(-56, 66, 112, 56, 14, '#3a4156'); g.save(); g.translate(120, -96); g.rotate(.2 + Math.sin(t * 4) * .1); kotak(-52, -24, 104, 48, 10, '#f7b23b'); tulis('Sisa 1', 0, 11, F(800, 28), '#2a1b00', 'center'); g.restore(); }
  if (jenis === 'paket') { if (o.ekor) garis([[-110, 40], [-190, 10 + Math.sin(t * 9) * 30], [-196, -60 + Math.sin(t * 9) * 30]], 22, '#c8843f'); bentuk('#c8843f', () => { g.moveTo(-110, -96); g.lineTo(-80, -164); g.lineTo(-44, -96); g.lineTo(44, -96); g.lineTo(80, -164); g.lineTo(110, -96); }); kotak(-122, -104, 244, 236, 16, '#dc9a52'); kotak(-24, -104, 48, 70, 0, '#f0c48e'); mata(6, 44); kotak(-92, 72, 184, 46, 8, '#fff'); tulis('GRATIS ONGKIR', 0, 104, F(800, 22), '#c33a12', 'center'); }
  if (jenis === 'helm') { bentuk('#ff8a2b', () => { g.moveTo(-120, 70); g.quadraticCurveTo(-140, -130, 0, -134); g.quadraticCurveTo(140, -130, 120, 70); }); kotak(-128, 50, 256, 34, 17, '#d9660f'); kotak(-92, -50, 184, 92, 40, '#2b3040'); mata(-6, 40); tulis('OJOL', 0, -76, F(800, 34), '#fff', 'center'); if (!o.kaki) { bulat(-60, 130, 30, 30, '#1b1512'); bulat(60, 130, 30, 30, '#1b1512'); } }
  if (jenis === 'uang') { const l = Math.sin(t * 2.2) * 10; bentuk('#6cc47c', () => { g.moveTo(-170, -96); g.quadraticCurveTo(-60, -96 - l, 0, -96); g.quadraticCurveTo(80, -96 + l, 170, -96); g.lineTo(170, 96); g.quadraticCurveTo(80, 96 + l, 0, 96); g.quadraticCurveTo(-60, 96 - l, -170, 96); }); g.lineWidth = 7; g.strokeStyle = '#3f9a55'; g.strokeRect(-146, -72, 292, 144); bulat(0, 4, 78, 66, '#a9e3a0'); mata(-8, 32); tulis('GAJI', -132, -36, F(800, 30), '#1f5a30'); tulis('GAJI', 132, 60, F(800, 30), '#1f5a30', 'right'); if (o.dasi) { bentuk('#d93636', () => { g.moveTo(-26, 92); g.lineTo(26, 92); g.lineTo(0, 112); }); bentuk('#d93636', () => { g.moveTo(0, 106); g.lineTo(24, 180); g.lineTo(0, 206); g.lineTo(-24, 180); }); } }
  if (jenis === 'laci') { kotak(-190, -190, 380, 150, 24, '#33405e'); kotak(-150, -164, 190, 92, 12, '#bfe6d2'); tulis(o.layar || 'LARIS', -55, -102, F(800, 44), '#1c4a35', 'center'); for (let i = 0; i < 6; i++) kotak(62 + (i % 3) * 38, -160 + Math.floor(i / 3) * 44, 28, 32, 6, '#8fa1c9'); kotak(-220, -50, 440, 210, 24, '#465680'); mata(20, 60); const u = o.buka || 0; if (u > 0) { kotak(-200, 150, 400, 24 + 96 * u, [0, 0, 20, 20], '#27324d'); for (let i = 1; i < 4; i++) blok(-200 + i * 100, 150, 6, 24 + 90 * u, '#465680'); } else kotak(-60, 122, 120, 18, 9, '#8fa1c9'); }
  if (jenis === 'bola') { bulat(0, 0, 62, 62, '#fff'); g.rotate(t * 6); bentuk('#1b1512', () => { for (let i = 0; i < 5; i++) g.lineTo(Math.cos(i * 1.257) * 24, Math.sin(i * 1.257) * 24); }); for (let i = 0; i < 5; i++) { garis([[Math.cos(i * 1.257) * 24, Math.sin(i * 1.257) * 24], [Math.cos(i * 1.257) * 50, Math.sin(i * 1.257) * 50]], 6, '#1b1512'); } }
  g.restore();
}
