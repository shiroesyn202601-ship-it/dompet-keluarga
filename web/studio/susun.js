// Konten gambar: isi satu slide, templat, dan cara menggambarnya. Dipakai editor.js, daftar konten, dan unduhan. Dimuat setelah stok.js.
// slide = { latar: { warna, warna2 } | { id, waktu, geser, redup } | { gambar, geser, redup }, unsur: [ dari belakang ke depan ], asal: isian templatnya }
// unsur = { id, jenis: 'teks' | 'bentuk' | 'objek' | 'gambar', x, y, w, h, putar (derajat), pudar (0..1), balik, kunci, grup, ... } dalam piksel halaman 1080 × UK.
const SUSUN = (() => {
  const UK = { feed: 1350, story: 1920 }, TINTA = '#062a2e', TOSKA = '#0e7c86';
  const TEMA = { toska: ['#0e7c86', '#ffffff', '#ffe0a0'], tua: ['#0b4f55', '#fff3dc', '#ffc65c'], emas: ['#f5a524', '#062a2e', '#0b4f55'], muda: ['#cdebec', '#062a2e', '#0b5f67'], hijau: ['#1f7a5c', '#ffffff', '#ffe0a0'], krem: ['#fff3dc', '#062a2e', '#0e7c86'] };
  const NAMATEMA = { toska: 'Toska', tua: 'Toska tua', emas: 'Kuning emas', muda: 'Toska muda', hijau: 'Hijau', krem: 'Krem' };
  // [nama, keluarga huruf, tebal biasa, tebal]
  const HURUF = { judul: ['Bricolage', '"Bricolage Grotesque", sans-serif', 600, 800], biasa: ['Jakarta', '"Plus Jakarta Sans", sans-serif', 500, 800], bulat: ['Baloo', '"Baloo 2", sans-serif', 600, 800], tangan: ['Tulisan tangan', '"Patrick Hand", cursive', 400, 700], buku: ['Buku', '"Newsreader", serif', 400, 700], ketik: ['Mesin ketik', '"Courier Prime", monospace', 400, 700] };
  const TANGAN = { ikut: ['Ikut ekspresi', null], santai: ['Santai', [[-14, 190], [14, 190]]], lambai: ['Melambai', [[-14, 190], [90, -190]]], tunjuk: ['Menunjuk', [[-14, 190], [170, -70]]], angkat: ['Angkat tangan', [[-80, -230], [80, -230]]], pipi: ['Pegang pipi', [[40, -110], [-40, -110]]], dada: ['Di dada', [[110, 90], [-110, 110]]], pinggang: ['Tolak pinggang', [[20, 170], [-20, 170]]] };
  const no = () => Math.random().toString(36).slice(2, 9);
  const denganPena = (c, w, h, f) => { const lama = g; c.width = w; c.height = h; g = c.getContext('2d'); g.save(); try { f(); } catch (e) { console.warn(e); } g.restore(); g = lama; };

  // ---------- Teks ----------
  const alatUkur = document.createElement('canvas').getContext('2d');
  const font = (u, px = u.px) => { const h = HURUF[u.huruf] || HURUF.biasa; return `${u.miring ? 'italic ' : ''}${u.tebal ? h[3] : h[2]} ${px}px ${h[1]}`; };
  /** Baris-baris teks menurut lebar kotaknya; kata yang lebih panjang dari kotak dipotong. */
  function barisTeks(u) {
    alatUkur.font = font(u); const muat = s => alatUkur.measureText(s).width <= u.w + .5, q = [];
    String(u.teks).split('\n').forEach(p => { let k = ''; p.split(' ').forEach(z => { const c = k ? k + ' ' + z : z; if (muat(c)) { k = c; return; } if (k) q.push(k); while (!muat(z) && z.length > 1) { let n = z.length - 1; while (n > 1 && !muat(z.slice(0, n))) n--; q.push(z.slice(0, n)); z = z.slice(n); } k = z; }); q.push(k); }); return q;
  }
  const tinggiTeks = u => Math.round(barisTeks(u).length * u.px * u.jarak), lebarTeks = u => { alatUkur.font = font(u); return Math.max(...String(u.teks).split('\n').map(z => alatUkur.measureText(z).width)); };
  const kataTerpanjang = u => { alatUkur.font = font(u); return Math.max(...String(u.teks).split(/\s+/).map(z => alatUkur.measureText(z).width)); };
  function lukisTeks(u) {
    const b = barisTeks(u), th = u.px * u.jarak, x = { left: 0, center: u.w / 2, right: u.w }[u.rata] || 0; g.font = font(u); g.textAlign = u.rata || 'left';
    if (u.latar) { const r = u.px * .22, m = u.px * .28; g.fillStyle = u.latar; b.forEach((s, i) => { if (!s.trim()) return; const w = g.measureText(s).width, kx = u.rata === 'center' ? x - w / 2 : u.rata === 'right' ? x - w : x; g.beginPath(); g.roundRect(kx - m, i * th - u.px * .02, w + m * 2, th + u.px * .04, r); g.fill(); }); }
    if (u.efek === 'bayang') { const k = g.getTransform().a; g.shadowColor = 'rgba(4,26,29,.45)'; g.shadowBlur = u.px * .12 * k; g.shadowOffsetY = u.px * .05 * k; }
    b.forEach((s, i) => { const y = (i + .5) * th + u.px * .35; if (u.efek === 'tepi') { g.lineWidth = u.px * .16; g.lineJoin = 'round'; g.strokeStyle = u.warnaTepi || TINTA; g.strokeText(s, x, y); } g.fillStyle = u.warna; g.fillText(s, x, y); }); g.textAlign = 'left';
  }

  // ---------- Bentuk ----------
  const poligon = (n, w, h, dalam = 1, awal = -Math.PI / 2) => { const m = dalam < 1 ? n * 2 : n; for (let i = 0; i < m; i++) { const r = i % 2 && dalam < 1 ? dalam : 1, a = awal + i / m * Math.PI * 2; g[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * w / 2 * r, h / 2 + Math.sin(a) * h / 2 * r); } g.closePath(); };
  const BENTUK = {
    kotak: ['Kotak', (w, h, u) => g.roundRect(0, 0, w, h, Math.min(u.sudut || 0, w / 2, h / 2))], bulat: ['Lingkaran', (w, h) => g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7)],
    balon: ['Balon bicara', (w, h, u) => { const b = Math.max(h * .8, h - 60), r = Math.min(u.sudut || 40, w / 2, b / 2), e = Math.min(60, w * .12), x = w * (u.ekor ?? .3); g.moveTo(r, 0); g.arcTo(w, 0, w, b, r); g.arcTo(w, b, 0, b, r); g.lineTo(x + e, b); g.lineTo(x - e * .2, h); g.lineTo(x, b); g.arcTo(0, b, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.closePath(); }],
    segitiga: ['Segitiga', (w, h) => { g.moveTo(w / 2, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); }], bintang: ['Bintang', (w, h) => poligon(5, w, h, .45)], kilau: ['Kilau', (w, h) => { g.moveTo(w / 2, 0); [[w, h / 2], [w / 2, h], [0, h / 2], [w / 2, 0]].forEach(([x, y]) => g.quadraticCurveTo(w / 2, h / 2, x, y)); g.closePath(); }], lencana: ['Lencana', (w, h) => poligon(14, w, h, .86)],
    hati: ['Hati', (w, h) => { g.moveTo(w / 2, h); g.bezierCurveTo(-w * .25, h * .5, w * .06, -h * .18, w / 2, h * .24); g.bezierCurveTo(w * .94, -h * .18, w * 1.25, h * .5, w / 2, h); g.closePath(); }],
    panah: ['Panah', (w, h) => { const b = h * .3, k = Math.min(h * .75, w * .5); g.moveTo(0, h / 2 - b / 2); g.lineTo(w - k, h / 2 - b / 2); g.lineTo(w - k, 0); g.lineTo(w, h / 2); g.lineTo(w - k, h); g.lineTo(w - k, h / 2 + b / 2); g.lineTo(0, h / 2 + b / 2); g.closePath(); }],
    garis: ['Garis', (w, h) => g.roundRect(0, 0, w, h, h / 2)], cincin: ['Lingkaran coret', null], coret: ['Garis bawah', null], centang: ['Centang', null], silang: ['Silang', null] };
  const GORES = { cincin: (w, h) => { g.moveTo(w * .62, h * .05); g.bezierCurveTo(w * .2, -h * .06, -w * .02, h * .3, w * .02, h * .55); g.bezierCurveTo(w * .06, h * .95, w * .5, h * 1.02, w * .75, h * .93); g.bezierCurveTo(w * 1.06, h * .8, w * 1.04, h * .3, w * .8, h * .12); g.bezierCurveTo(w * .66, h * .02, w * .5, 0, w * .4, h * .04); }, coret: (w, h) => { g.moveTo(0, h * .55); g.quadraticCurveTo(w * .5, -h * .15, w, h * .3); g.quadraticCurveTo(w * .5, h * .35, w * .2, h * .95); }, centang: (w, h) => { g.moveTo(w * .08, h * .55); g.lineTo(w * .38, h * .88); g.lineTo(w * .92, h * .12); }, silang: (w, h) => { g.moveTo(w * .1, h * .1); g.lineTo(w * .9, h * .9); g.moveTo(w * .9, h * .1); g.lineTo(w * .1, h * .9); } };
  function lukisBentuk(u) {
    const { w, h } = u; g.beginPath(); if (GORES[u.bentuk]) { GORES[u.bentuk](w, h); g.lineWidth = u.tebalTepi || Math.max(6, Math.min(w, h) * (u.bentuk === 'cincin' ? .05 : .16)); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = u.warna; return g.stroke(); }
    BENTUK[u.bentuk][1](w, h, u); if (u.bayang) { const k = g.getTransform().a; g.shadowColor = 'rgba(6,42,46,.14)'; g.shadowBlur = 30 * k; g.shadowOffsetY = 10 * k; } if (u.warna !== 'tanpa') { g.fillStyle = u.warna; g.fill(); } g.shadowColor = 'transparent';
    if (u.tepi) { g.lineWidth = u.tebalTepi || 8; g.lineJoin = 'round'; g.strokeStyle = u.tepi; g.stroke(); }
  }

  // ---------- Tokoh dan benda ----------
  // Bingkai tiap objek: letak dan ukuran aslinya terhadap titik nol gambarnya. Orang memakai bingkai tetap supaya tidak melompat saat posenya diganti.
  const bingkaiOrang = [-260, -600, 520, 1218], ukuran = new Map();
  function bingkai(id) {
    if (STOK.orang.includes(id)) return bingkaiOrang; if (ukuran.has(id)) return ukuran.get(id); const c = document.createElement('canvas'), n = 200; let u = [-200, -400, 400, 400];
    denganPena(c, n, n, () => { g.translate(100, 150); g.scale(.12, .12); STOK.objek[id]('depan', { rasa: 'biasa', mulut: 0, t: 1 }); }); const d = c.getContext('2d').getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let i = 3, k = 0; i < d.length; i += 4, k++) if (d[i] > 60) { const x = k % n, y = (k / n) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 >= x0) u = [(x0 - 100) / .12, (y0 - 150) / .12, (x1 - x0 + 1) / .12, (y1 - y0 + 1) / .12]; ukuran.set(id, u); return u;
  }
  const lukisObjek = u => { const b = bingkai(u.objek), k = u.w / b[2], tg = (TANGAN[u.tangan] || [])[1]; g.scale(k, k); g.translate(-b[0], -b[1]); STOK.objek[u.objek](u.sudut || 'depan', { rasa: u.rasa || 'biasa', mulut: 0, t: 1, lirik: u.lirik || 0, ...(tg && { tangan: tg }) }); };

  // ---------- Gambar unggahan ----------
  const foto = new Map(), muatFoto = x => new Promise(ok => { const i = new Image(); i.onload = () => { foto.set(x.id, i); ok(); }; i.onerror = () => ok(); i.src = x.data; });
  /** Gambar i memenuhi kotak w × h; yang berlebih dipotong di tengah (atau menurut geser 0..1). */
  const penuhi = (i, w, h, geser = .5) => { const k = Math.max(w / i.width, h / i.height), a = w / k, b = h / k; g.drawImage(i, (i.width - a) / 2, (i.height - b) * geser, a, b, 0, 0, w, h); };
  const lukisFoto = u => { const i = foto.get(u.gambar); g.beginPath(); g.roundRect(0, 0, u.w, u.h, Math.min(u.sudut || 0, u.w / 2, u.h / 2)); if (!i) { g.fillStyle = '#c9d3d6'; return g.fill(); } g.clip(); penuhi(i, u.w, u.h, u.geser); };

  // ---------- Satu slide ----------
  function lukisLatar(l, H) {
    g.fillStyle = l.warna || '#ffffff'; if (l.warna2) { const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, l.warna); a.addColorStop(1, l.warna2); g.fillStyle = a; } g.fillRect(0, 0, 1080, H); const y = l.geser ?? .6;
    if (l.id && STOK.latar[l.id]) { g.save(); g.translate(0, (H - 1920) * y); STOK.latar[l.id](1, l); g.restore(); } else if (l.gambar && foto.get(l.gambar)) penuhi(foto.get(l.gambar), 1080, H, l.geser);
    if (l.redup) { g.fillStyle = `rgba(4,26,29,${l.redup})`; g.fillRect(0, 0, 1080, H); }
  }
  const lukisUnsur = u => { g.save(); g.translate(u.x + u.w / 2, u.y + u.h / 2); g.rotate((u.putar || 0) * Math.PI / 180); if (u.balik) g.scale(-1, 1); g.translate(-u.w / 2, -u.h / 2); g.globalAlpha = u.pudar ?? 1; ({ teks: lukisTeks, bentuk: lukisBentuk, objek: lukisObjek, gambar: lukisFoto }[u.jenis] || (() => {}))(u); g.restore(); };
  /** Menggambar slide ke kanvas c selebar `lebar` piksel. `kecuali`: id unsur yang dilewati (teks yang sedang diketik). Yang tembus pandang digambar dulu di kanvas sendiri supaya bagian yang bertumpuk tidak kelihatan. */
  function lukis(c, s, uk = 'feed', lebar = 1080, kecuali) {
    const H = UK[uk], k = lebar / 1080; denganPena(c, lebar, Math.round(H * k), () => { g.scale(k, k); lukisLatar(s.latar || {}, H);
      s.unsur.forEach(u => { if (u.id === kecuali) return; if ((u.pudar ?? 1) < 1 && u.jenis === 'objek') { const z = document.createElement('canvas'), p = g; denganPena(z, c.width, c.height, () => { g.scale(k, k); lukisUnsur({ ...u, pudar: 1 }); }); p.save(); p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = u.pudar; p.drawImage(z, 0, 0); p.restore(); } else lukisUnsur(u); }); });
  }
  /** Memindahkan slide ke ukuran lain: isinya tetap di tengah, yang memenuhi halaman ikut memanjang. */
  function ubahUkuran(s, dari, ke) { const a = UK[dari], b = UK[ke]; if (a === b) return s; s.unsur.forEach(u => { if (u.jenis !== 'teks' && u.jenis !== 'objek' && !u.putar && u.y <= 0 && u.y + u.h >= a) { u.h += b - a; } else u.y += (b - a) / 2; }); return s; }

  // ---------- Templat ----------
  const TEMPLAT = { sampul: 'Sampul', cerita: 'Adegan cerita', daftar: 'Daftar', tabel: 'Tabel', rumus: 'Rumus', angka: 'Angka besar', banding: 'Perbandingan', tebak: 'Tebak-tebakan', obrolan: 'Obrolan', kutipan: 'Kutipan', penutup: 'Penutup' };
  const teks = (isi, x, y, w, px, lain = {}) => { const u = { id: no(), jenis: 'teks', x, y, w, h: 0, teks: isi, huruf: 'judul', px, tebal: true, warna: TINTA, rata: 'left', jarak: 1.05, ...lain }; u.h = tinggiTeks(u); return u; };
  /** Huruf dikecilkan sampai muat di tinggi maks dan tidak ada kata yang terpotong. */
  const muat = (u, maks, min = 26) => { while (u.px > min && (tinggiTeks(u) > maks || kataTerpanjang(u) > u.w)) u.px -= 2; u.h = tinggiTeks(u); return u; };
  /** Lebar kotak dirapatkan supaya baris terakhir judul tidak tinggal satu kata. */
  const imbang = u => { const n = barisTeks(u).length, w0 = u.w; if (n < 2) return u; let w = u.w; while (w > w0 * .55 && kataTerpanjang(u) <= w - 16 && barisTeks({ ...u, w: w - 16 }).length === n) w -= 16; if (u.rata === 'center') u.x += (w0 - w) / 2; u.w = w; return u; };
  const kotak = (x, y, w, h, warna, lain = {}) => ({ id: no(), jenis: 'bentuk', bentuk: 'kotak', x, y, w, h, warna, sudut: 0, ...lain }), kartu = (x, y, w, h, lain) => kotak(x, y, w, h, '#ffffff', { sudut: 36, bayang: true, ...lain });
  const objek = (id, lain) => ({ id: no(), jenis: 'objek', objek: id, sudut: 'depan', rasa: 'biasa', tangan: 'ikut', lirik: 0, ...lain });
  /** Meletakkan tokoh atau benda di ruang kosong antara y0 dan dasar slide. Orang berdiri sampai tepi bawah. */
  function dudukkan(s, y0) {
    const b = bingkai(s.tokoh), o = { rasa: s.rasa || 'biasa', tangan: s.tangan || 'ikut', ...(s.sudut && { sudut: s.sudut }) }; if (STOK.orang.includes(s.tokoh)) { const k = Math.max(.55, Math.min(1.4, (1350 - y0) / 650)); return objek(s.tokoh, { ...o, x: 540 - 260 * k, y: 1350 - 640 * k, w: 520 * k, h: 1218 * k }); }
    const k = Math.min(Math.max(200, 1290 - y0) / b[3], 640 / b[2]); return objek(s.tokoh, { ...o, x: 540 - b[2] * k / 2, y: 1290 - b[3] * k, w: b[2] * k, h: b[3] * k });
  }
  /** Isian singkat { jenis, label, judul, baris, kecil, tokoh, rasa, tangan, latar } → slide yang tertata. Ini juga bentuk JSON yang ditulis AI. */
  function susun(s, tema = 'toska') {
    const q = tata(s, tema), w = TEMA[tema] || TEMA.toska, foto = q.latar.id; q.unsur.forEach(u => { const i = ['', '@tulis', '@aksen'].indexOf(u.warna); if (i > 0) { u.warna = foto ? ['', '#ffffff', '#ffe0a0'][i] : w[i]; u.peran = i; } }); return q;
  }
  function tata(s, tema) {
    const [dasar] = TEMA[tema] || TEMA.toska, tulis = '@tulis', aksen = '@aksen'; const u = [], baris = (Array.isArray(s.baris) ? s.baris : String(s.baris || '').split('\n')).map(z => String(z).trim()).filter(Boolean), adegan = s.latar && s.latar !== 'polos' && STOK.latar[s.latar], jenis = TEMPLAT[s.jenis] ? s.jenis : 'sampul', cerita = jenis === 'cerita';
    const latar = adegan || cerita ? { id: adegan ? s.latar : 'ruang-tamu', waktu: s.waktu || KATA_WAKTU(s.latar || 'ruang-tamu'), ...(!cerita && { redup: .62 }) } : { warna: dasar };
    const besar = jenis === 'sampul' || jenis === 'penutup', tokoh = s.tokoh && STOK.objek[s.tokoh] ? s.tokoh : ''; let y = 96;
    if (cerita) { // satu adegan: narasi di kartu atas, ucapan di balon, tokohnya di bawah
      if (s.judul) { const j = muat(teks(s.judul, 100, 0, 880, 58, { rata: 'center', jarak: 1.15 }), 210); u.push(kartu(60, 70, 960, j.h + 64, { sudut: 30 }), Object.assign(j, { y: 102 })); y = 70 + j.h + 64 + 34; }
      if (baris[0]) { const j = muat(teks(baris[0].replace(/^>\s*/, ''), 0, 0, 700, 50, { huruf: 'biasa', tebal: false, rata: 'center', jarak: 1.28 }), 260), w = Math.min(700, lebarTeks(j) + 4), gr = no(); j.w = w; j.x = 540 - w / 2; j.y = y + 34; j.grup = gr; const h = j.h + 68, H = Math.max(h + 60, h / .8); u.push({ id: no(), jenis: 'bentuk', bentuk: 'balon', x: j.x - 48, y, w: w + 96, h: h + 60 > h / .8 ? H : h / .8, warna: '#fff3dc', sudut: 40, ekor: .4, bayang: true, grup: gr }, j); y += H + 6; }
      if (tokoh) u.push(dudukkan({ ...s, tokoh }, y)); return { latar, unsur: u, asal: s };
    }
    if (s.label) { const l = muat(teks(s.label, 76, y, 928, 42, { tebal: false, warna: aksen, jarak: 1.2 }), 60); u.push(l); y += l.h + 14; }
    if (s.judul && jenis !== 'kutipan') { const j = imbang(muat(teks(s.judul, 76, y, 928, { sampul: 132, penutup: 112, angka: 76 }[jenis] || 88, { warna: tulis, jarak: 1.03 }), besar ? (tokoh ? 480 : 800) : 290)); u.push(j); y += j.h + (besar ? 26 : 44); }
    const catatan = (atas, maks) => s.kecil && muat(teks(s.kecil, 78, atas, 924, 44, { huruf: 'biasa', tebal: false, warna: tulis, jarak: 1.34 }), maks), kaki = s.kecil ? catatan(0, 180) : null, akhir = 1350 - 84 - (kaki ? kaki.h + 40 : 0), ruang = Math.max(260, akhir - y); let bawah = y;
    const isi = (z, x, atas, w, tinggi, px, lain) => { const q = muat(teks(z, x, 0, w, px, { huruf: 'biasa', tebal: false, jarak: 1.24, ...lain }), tinggi); q.y = atas + (tinggi - q.h) / 2; return q; };
    if (besar) { if (s.kecil) { const k = catatan(y, tokoh ? 130 : 260); u.push(k); y += k.h + 26; } if (tokoh) u.push(dudukkan({ ...s, tokoh }, y)); else { const g0 = Math.max(0, (1350 - y - 60) / 2 - 40); u.forEach(z => { z.y += g0; }); } return { latar, unsur: u, asal: s }; }
    if (jenis === 'rumus') { const h = Math.min(520, ruang), [a, b, c] = baris, p = h / 520; u.push(kartu(60, y, 960, h)); if (a) u.push(isi(a, 110, y + 40 * p, 860, 120 * p, 80, { huruf: 'judul', tebal: true, rata: 'center', jarak: 1.1 })); if (b) u.push(kotak(150, y + 172 * p, 780, 10, TOSKA, { sudut: 5 }), isi(b, 110, y + 196 * p, 860, 130 * p, 80, { huruf: 'judul', tebal: true, rata: 'center', jarak: 1.1 })); if (c) u.push(isi(c, 110, y + 350 * p, 860, 140 * p, 84, { huruf: 'judul', tebal: true, rata: 'center', warna: TOSKA, jarak: 1.1 })); bawah = y + h; }
    if (jenis === 'tabel' || jenis === 'daftar') { const q = baris.slice(0, 8), h = Math.min(jenis === 'tabel' ? 180 : 230, ruang / Math.max(1, q.length)); if (q.length) u.push(kartu(60, y, 960, h * q.length)); q.forEach((z, i) => { const a = y + i * h; if (i) u.push(kotak(100, a - 1, 880, 3, '#dcebec')); if (jenis === 'daftar') u.push(isi(String(i + 1), 104, a, 76, h, 64, { huruf: 'judul', tebal: true, warna: TOSKA, jarak: 1 }), isi(z.replace(/^\d+[.)]\s*|^-\s*/, ''), 192, a + 14, 780, h - 28, 46)); else { const [l, r] = z.split('|').map(v => v.trim()); u.push(isi(l, 104, a + 8, r ? 500 : 872, h - 16, 46, { tebal: true })); if (r) u.push(isi(r, 616, a + 8, 360, h - 16, 54, { huruf: 'judul', tebal: true, warna: TOSKA, rata: 'right', jarak: 1.1 })); } }); bawah = y + h * q.length; }
    if (jenis === 'obrolan') { const mulai = u.length; let px = 50, q; do { u.length = mulai; q = y; for (const z of baris) { const aku = z.startsWith('>'), t = teks(z.replace(/^>\s*/, ''), 0, q + 26, 690, px, { huruf: 'biasa', tebal: false, jarak: 1.28 }), w = Math.min(690, Math.ceil(lebarTeks(t)) + 4), gr = no(); t.w = w; t.x = aku ? 972 - w : 108; t.h = tinggiTeks(t); t.grup = gr; u.push(kotak(t.x - 38, q, w + 76, t.h + 52, aku ? '#ffc65c' : '#ffffff', { sudut: 32, grup: gr }), t); q += t.h + 52 + 24; } px -= 2; } while (q - 24 > akhir && px > 28); bawah = q - 24; }
    if (jenis === 'angka') { const n = muat(teks(baris[0] || '0', 76, y, 928, 300, { warna: aksen, jarak: 1 }), Math.min(420, ruang)); u.push(n); bawah = y + n.h; if (baris[1]) { const b = muat(teks(baris[1], 78, bawah + 10, 924, 60, { warna: tulis, jarak: 1.15 }), 200); u.push(b); bawah = b.y + b.h; } }
    if (jenis === 'banding') { const q = baris.slice(0, 7).map(z => z.split('|').map(v => (v || '').trim())), n = q.length, h0 = 120, h = Math.min(170, (ruang - h0) / Math.max(1, n - 1)), H = h0 + h * Math.max(0, n - 1) + 16; [0, 1].forEach(k => { const x = 60 + k * 490; u.push(kartu(x, y, 470, H), kotak(x, y, 470, h0, k ? '#ffc65c' : '#cdebec', { sudut: 36 })); q.forEach((z, i) => { if (z[k]) u.push(i ? isi(z[k], x + 34, y + h0 + (i - 1) * h + 12, 402, h - 14, 42, { rata: 'center' }) : isi(z[k], x + 30, y + 10, 410, h0 - 20, 56, { huruf: 'judul', tebal: true, rata: 'center', jarak: 1.05 })); }); }); bawah = y + H; }
    if (jenis === 'tebak') { const q = baris.slice(0, 5), h = Math.min(170, (ruang - 20 * (q.length - 1)) / Math.max(1, q.length)); q.forEach((z, i) => { const a = y + i * (h + 20), d = Math.min(96, h - 24); u.push(kartu(60, a, 960, h, { sudut: 34 }), { id: no(), jenis: 'bentuk', bentuk: 'bulat', x: 92, y: a + (h - d) / 2, w: d, h: d, warna: TOSKA }, isi('ABCDE'[i], 92, a + (h - d) / 2, d, d, d * .58, { huruf: 'judul', tebal: true, rata: 'center', warna: '#ffffff', jarak: 1 }), isi(z.replace(/^[A-Ea-e][.)]\s*/, ''), 224, a + 10, 756, h - 20, 48, { tebal: true })); }); bawah = y + q.length * (h + 20) - 20; }
    if (jenis === 'kutipan') { const a = muat(teks(s.judul || baris[0] || '', 110, 0, 860, 96, { warna: tulis, rata: 'center', jarak: 1.1 }), 760), y0 = Math.max(y + 170, 640 - a.h / 2); a.y = y0; u.push(teks('“', 440, y0 - 210, 200, 300, { warna: aksen, rata: 'center', jarak: .8 }), imbang(a)); bawah = y0 + a.h; }
    if (kaki) { kaki.y = Math.min(bawah + 40, 1350 - 70 - kaki.h); if (jenis === 'kutipan') Object.assign(kaki, { rata: 'center' }); u.push(kaki); bawah = kaki.y + kaki.h; }
    const sisa = 1350 - bawah; if (tokoh && jenis !== 'kutipan' && sisa >= 330) { const o = dudukkan({ ...s, tokoh }, Math.max(bawah + 24, 930)); o.x += 230; u.push(o); } else if (jenis !== 'kutipan' && sisa > 200) u.forEach(z => { z.y += Math.min(190, (sisa - 90) * .45); });
    return { latar, unsur: u, asal: s };
  }
  let waktuLatar = {}; const KATA_WAKTU = id => (waktuLatar[id] || ['siang'])[0], aturKatalog = K => { waktuLatar = Object.fromEntries(Object.entries(K.latar).map(([k, l]) => [k, l.waktu])); };
  /** Contoh isi tiap templat; juga dipakai untuk gambar kecilnya. */
  const CONTOH = {
    sampul: { judul: 'Paylater "cuma" 2,5%. Yakin?', label: 'Hitung sebentar', tokoh: 'raka', rasa: 'kaget', tangan: 'pipi' }, cerita: { judul: 'Tanggal 25, jam 9 pagi.', baris: ['Gajiku baru masuk. Kok sudah pamit?'], tokoh: 'dinda', rasa: 'bingung', latar: 'ruang-tamu' },
    daftar: { label: 'Sebelum klik bayar', judul: 'Cek tiga hal ini', baris: ['Kali berapa cicilannya, lalu jumlahkan.', 'Bandingkan dengan harga tunai.', 'Masih mau? Beli dengan tenang.'] }, tabel: { label: 'Selisihnya bisa jadi', judul: 'Rp180.000 itu banyak', baris: ['Beras 5 kg | 75.000', 'Bensin motor | 55.000', 'Token listrik | 50.000'], kecil: 'Harga contoh, ganti sesuai kotamu.' },
    rumus: { label: '6 × Rp230.000 = Rp1.380.000', judul: 'Selisihnya berapa persen?', baris: ['Rp180.000 × 100', 'Rp1.200.000', '= 15% lebih mahal'], kecil: 'Rp180.000 itu selisih dari harga kasir Rp1.200.000.' }, angka: { label: 'Kopi Rp22.000 tiap hari kerja', judul: 'Setahun jadi', baris: ['5,8 juta', 'Bukan berarti harus berhenti.'], tokoh: 'kopi', rasa: 'kaget', kecil: 'Hitungan: Rp22.000 × 22 hari × 12 bulan.' },
    banding: { label: 'Dua cara, satu barang', judul: 'Tunai atau cicil?', baris: ['Tunai | Cicil', 'Rp1.200.000 | Rp1.380.000', 'Nunggu 2 bulan | Dapat hari ini', 'Selesai | 6 bulan lagi'] }, tebak: { label: 'Tebak dulu', judul: 'Mana yang paling sering bikin bocor?', baris: ['Ongkir', 'Biaya admin', 'Langganan yang lupa', 'Jajan sore'] },
    obrolan: { label: 'Percakapan semalam', judul: 'Dompet mulai curiga', baris: ['Kok sisa segini?', '> Kan cuma nyicil', 'Cicilan keberapa?', '> ...yang ketujuh'], tokoh: 'dompet', rasa: 'curiga' }, kutipan: { judul: 'Hemat itu bukan menahan semua, tapi tahu mana yang penting.' }, penutup: { judul: 'Cicilan apa yang bikin kamu kaget?', kecil: 'Tulis barangnya saja.', tokoh: 'dinda', rasa: 'senang', tangan: 'lambai' } };
  const contoh = jenis => ({ jenis, ...JSON.parse(JSON.stringify(CONTOH[jenis])) }), kosong = tema => ({ latar: { warna: (TEMA[tema] || TEMA.toska)[0] }, unsur: [] });
  const contohKonten = () => ({ uk: 'feed', tema: 'emas', teks: '', slide: ['sampul', 'rumus', 'tabel', 'obrolan', 'daftar', 'penutup'].map(k => susun(contoh(k), 'emas')) });
  /** Mengganti warna dasar tanpa mengubah susunan. Teks yang warnanya sudah dipilih sendiri tidak lagi punya `peran`, jadi dibiarkan. */
  function gantiTema(s, ke) { if (s.latar.id || s.latar.gambar) return; s.latar = { warna: TEMA[ke][0] }; warnaiTeks(s); }
  const terang = w => { const [r, v, b] = [1, 3, 5].map(i => parseInt(w.slice(i, i + 2), 16)); return r * .299 + v * .587 + b * .114 > 140; };
  /** Teks bawaan templat menyesuaikan latarnya supaya selalu terbaca. */
  function warnaiTeks(s) { const l = s.latar, b = l.id || l.gambar ? ['', '#ffffff', '#ffe0a0'] : Object.values(TEMA).find(z => z[0] === l.warna) || (terang(l.warna || '#ffffff') ? ['', TINTA, '#0b5f67'] : ['', '#ffffff', '#ffe0a0']); s.unsur.forEach(u => { if (u.peran) u.warna = b[u.peran]; }); }
  /** Slide buatan editor lama (satu templat per slide) dijadikan unsur yang bisa digeser. */
  function dariLama(isi) {
    if (!isi.slide.some(s => !s.unsur)) return isi; const uk = isi.uk || 'feed'; isi.tema = isi.tema || isi.slide[0].tema || 'toska';
    isi.slide = isi.slide.map(s => { if (s.unsur) return s; const { x, y, sk, ...sisa } = s, q = susun({ ...sisa, tangan: s.tangan === 'santai' ? 'santai' : s.tangan }, s.tema), o = q.unsur.find(u => u.jenis === 'objek'); if (o && sk) { if (STOK.orang.includes(o.objek)) Object.assign(o, { x: x - 260 * sk, y: y - 600 * sk, w: 520 * sk, h: 1218 * sk, lirik: s.lirik || 0 }); else { const b = bingkai(o.objek), k = 1.15 * sk; Object.assign(o, { x: x + b[0] * k, y: y + 57 * sk + b[1] * k, w: b[2] * k, h: b[3] * k }); } } return ubahUkuran(q, 'feed', uk); }); return isi;
  }
  /** Id gambar unggahan yang dipakai sebuah konten. */
  const gambarDipakai = isi => [...new Set(isi.slide.flatMap(s => [(s.latar || {}).gambar, ...(s.unsur || []).map(u => u.gambar)]).filter(Boolean))];
  return { UK, TEMA, NAMATEMA, HURUF, TANGAN, BENTUK, GORES, TEMPLAT, TINTA, TOSKA, no, denganPena, font, barisTeks, tinggiTeks, lebarTeks, bingkai, foto, muatFoto, lukis, lukisUnsur, ubahUkuran, teks, muat, kotak, objek, susun, contoh, kosong, contohKonten, gantiTema, warnaiTeks, dariLama, gambarDipakai, aturKatalog };
})();
