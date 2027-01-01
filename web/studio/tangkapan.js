// Tangkapan layar aplikasi sebagai bahan: fotonya dibuat .github/tangkap-layar.js setiap deploy (studio/layar/layar.json), jadi selalu mengikuti
// tampilan terbaru. Didaftarkan ke katalog sebagai benda "layar-<kode>" di dalam bingkai HP, sehingga bisa dipakai di gambar, video, JSON, dan AI.
const TANGKAPAN = (() => {
  const T = 800, W = 390, H = 844, TEPI = 16, k = (T - TEPI * 2) / H, w = W * k, foto = new Map(), sorotan = new Map(), IKON = {}; let dibuat = '', isian = () => null;
  const alamat = (kode, v) => `studio/layar/${kode}.webp?v=${v}`;
  const rupiah = n => Math.round(n).toLocaleString('id-ID'), singkat = n => { const [b, s] = n >= 1e6 ? [1e6, 'jt'] : n >= 1e3 ? [1e3, 'rb'] : [1, '']; return (Math.round(n / b * 10) / 10).toLocaleString('id-ID') + s; }, versi = new Map();
  /**
   * Foto yang isinya sudah diganti mengikuti ceritanya. ganti: { kode bagian: { nama, ket, angka, ikon } }. Hanya bagian yang punya isi di layar.json
   * (angkanya berdiri sendiri) yang berubah; letak, huruf, dan warnanya memakai ukuran asli aplikasinya.
   */
  function gambar(kode, ganti) {
    const i = foto.get(kode), q = i && ganti ? Object.entries(ganti).map(([b, v]) => [((sorotan.get(kode) || {})[b] || [])[5], SISIPAN.lengkapi(v, isian(kode, b))]).filter(([r, v]) => r && Object.values(v).some(Boolean)) : []; if (!q.length) return i;
    const kunci = kode + JSON.stringify(q.map(([, v]) => v)) + Object.keys(ganti); if (versi.has(kunci)) return versi.get(kunci); const c = document.createElement('canvas'), p = c.getContext('2d'); c.width = i.width; c.height = i.height; p.drawImage(i, 0, 0); p.scale(i.width / W, i.width / W);
    const huruf = (o, px = o.px) => { p.font = `${o.tebal} ${px}px "Plus Jakarta Sans", sans-serif`; p.letterSpacing = o.rapat * px / o.px + 'px'; }, tutup = (o, x = o.x, w = o.w) => { p.fillStyle = o.latar; p.fillRect(x - 1, o.y, w + 2, o.h + 2.5) /* ekor huruf p dan g sedikit keluar dari kotaknya */; };
    const tulisan = (o, s, kanan, lega) => { let px = o.px; huruf(o); const w = p.measureText(s).width; if (w > lega) huruf(o, px = Math.max(px * .7, px * lega / w)); const m = p.measureText(s); p.fillStyle = o.warna; p.textAlign = kanan ? 'right' : 'left'; p.fillText(s, kanan ? o.x + o.w : o.x, o.y + o.h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, lega); return Math.min(lega, m.width); };
    q.forEach(([r, v]) => {
      const a = r.angka, n = r.nama, hari = a && a.satuan, k = r.ket; let kiri = hari ? 340 : r.batas || (a ? a.kiri : 340); if (a && v.angka) { tutup(a); const teks = a.teks.replace(/\d[\d.]*/, rupiah(v.angka)); if (hari) tulisan(a, teks, false, 240); else kiri = Math.min(kiri, a.x + a.w - tulisan(a, teks, true, 150)); }
      if (k && v.ket) { tutup(k); tulisan(k, v.ket, false, kiri - k.x - 8); }
      const i2 = IKON[/-gelap$/.test(kode) ? 'ikon-gelap' : 'ikon'], no = i2 && v.ikon ? i2.daftar.indexOf(v.ikon) : -1; if (r.ikon && no >= 0) p.drawImage(i2.gambar, no % 8 * 88, Math.floor(no / 8) * 88, 88, 88, r.ikon.x, r.ikon.y, r.ikon.w, r.ikon.h);
      if (n && v.nama) { tutup(n); tulisan(n, v.nama, false, kiri - n.x - 10); }
      if (r.daftar && v.daftar) daftar(p, i, r.daftar, SISIPAN.bacaDaftar(v.daftar), { tutup, tulisan });
      if (r.huruf && v.nama) { const o = r.huruf, s = (v.nama.replace(/^((warung|toko|bu|ibu|pak|bapak|mbak|mas|kak)\s+)+/i, '') || v.nama)[0].toUpperCase(); tutup(o); huruf(o); tulisan({ ...o, x: o.x + (o.w - p.measureText(s).width) / 2 }, s, false, 40); }
      if (r.pil && v.angka) { const l = r.pil, s = l.teks.replace(/[\d.,]+\s*\p{L}*$/u, singkat(v.angka)); huruf(l); const ujung = l.x + p.measureText(s).width + 10; p.fillStyle = l.belakang; p.fillRect(l.x - 1, l.atas - 1, l.ujung - l.x + 2, l.tinggi + 2); p.fillStyle = l.latar; p.beginPath(); p.roundRect(l.x - 1.5, l.atas, ujung - l.x + 1.5, l.tinggi, [0, l.tinggi / 2, l.tinggi / 2, 0]); p.fill(); tulisan(l, s, false, 200); }
    });
    if (versi.size > 7) versi.delete(versi.keys().next().value); versi.set(kunci, c); return c;
  }
  /** Daftar yang dicentang: kotaknya disalin dari baris asli yang keadaannya sama, jumlah selesai dan garis kemajuannya ikut. */
  function daftar(p, i, r, isi, { tutup, tulisan }) {
    const q = i.width / W, selesai = isi.filter(x => x.selesai).length;
    r.baris.forEach((o, n) => { const x = isi[n], k = o.kotak; p.fillStyle = o.latar; p.fillRect(k.x - 2, k.y - 3, r.kanan - k.x + 2, k.h + 6); if (!x) return; const c = r.baris.find(z => z.selesai === x.selesai) || o, s = c.kotak; p.drawImage(i, s.x * q, s.y * q, s.w * q, s.h * q, k.x, k.y, k.w, k.h); const w = tulisan({ ...c, x: o.x, y: o.y, h: o.h }, x.teks, false, r.kanan - o.x - 6); if (x.selesai) { p.fillStyle = c.warna; p.fillRect(o.x, o.y + o.h * .56, w, 1); } });
    if (r.hitung) { tutup(r.hitung); tulisan(r.hitung, `${selesai}/${isi.length} selesai`, false, r.hitung.w + 6); }
    if (r.maju) { const m = r.maju, pil = (w, c) => { p.fillStyle = c; p.beginPath(); p.roundRect(m.x, m.y, w, m.h, m.h / 2); p.fill(); }; p.fillStyle = r.baris[0].latar; p.fillRect(m.x - 1, m.y - 1, m.w + 2, m.h + 2); pil(m.w, m.latar); if (selesai) pil(m.w * selesai / isi.length, m.warna); }
  }
  /** Tinggi bagian yang membesar. Daftar yang lebih pendek dari aslinya dipotong sesudah baris terakhirnya. */
  const tinggi = (r, v) => { const q = r[5] && r[5].daftar && v && v.daftar ? r[5].daftar.baris : [], n = q.length && SISIPAN.bacaDaftar(v.daftar).length; return n && n < q.length ? Math.round(q[n - 1].kotak.y + q[n - 1].kotak.h + 14 - r[2]) : r[4]; };
  const lukis = (kode, ganti) => { const i = gambar(kode, ganti); kotak(-w / 2 - TEPI, -T, w + TEPI * 2, T, 54, '#10191c'); g.save(); g.beginPath(); g.roundRect(-w / 2, -T + TEPI, w, T - TEPI * 2, 40); g.clip(); if (i) g.drawImage(i, -w / 2, -T + TEPI, w, T - TEPI * 2); else blok(-w / 2, -T, w, T, '#e8eef0'); g.restore(); };
  /**
   * Bagian layar yang sedang dibahas keluar dari HP, membesar, dan berbingkai putih. o: { sorot: kode bagian, ts: detik sejak disorot (kosong = gambar diam), batas: y terbawah yang boleh dipakai, ganti: isi yang mengikuti cerita }.
   * Letaknya dari layar.json, diukur saat difoto.
   */
  function sorot(kode, { sorot: b, ts = 9, batas = -40, ganti }) {
    const r = (sorotan.get(kode) || {})[b], i = gambar(kode, ganti); if (!r || !i || ts <= 0) return; const [, x, y, rw] = r, rh = tinggi(r, ganti && ganti[b]), a = rw * k, t = rh * k, z = Math.max(1.05, Math.min(w * 1.42 / a, Math.min(300, batas + T - 60) / t, 2.3)), p = pegas(ts, .5), h = halus(ts / .35), s = 1 + (z - 1) * p, px = -w / 2 + (x + rw / 2) * k, py = -T + TEPI + (y + rh / 2) * k, lega = Math.max(0, w * .72 - a * z / 2);
    const ke = [Math.max(-lega, Math.min(lega, px)), Math.max(-T + t * z / 2 + 30, Math.min(batas - t * z / 2 - 14, py))]; g.save(); g.translate(px + (ke[0] - px) * h, py + (ke[1] - py) * h); g.rotate(-.022 * h); g.scale(s, s); const tepi = 9 / z * h, sudut = Math.min(16, t / 2.4);
    bayang(() => kotak(-a / 2 - tepi, -t / 2 - tepi, a + tepi * 2, t + tepi * 2, sudut + tepi * .8, '#ffffff')); g.beginPath(); g.roundRect(-a / 2, -t / 2, a, t, sudut); g.clip(); const q = i.width / W; g.drawImage(i, x * q, y * q, rw * q, rh * q, -a / 2, -t / 2, a, t); g.restore();
  }
  /** Dipanggil sekali saat studio dibuka. Foto yang gagal dimuat tampil sebagai layar kosong, tidak menghentikan studio. */
  async function muat(K) {
    let d; try { const r = await fetch('studio/layar/layar.json', { cache: 'no-cache' }); if (!r.ok) return; d = await r.json(); } catch (e) { return; } dibuat = d.dibuat; isian = (kode, b) => SISIPAN.isian(K, 'layar-' + kode, b); await Promise.all(Object.entries(d.ikon || {}).map(async ([n, x]) => { const i = new Image(); i.src = alamat(n, x.v); try { await i.decode(); IKON[n] = { gambar: i, daftar: x.daftar }; } catch (e) { /* ikon aslinya tetap dipakai */ } })); if (document.fonts) await Promise.all([400, 500, 600, 700, 800].map(t => document.fonts.load(`${t} 16px "Plus Jakarta Sans"`))).catch(() => {});
    await Promise.all(Object.entries(d.layar).map(async ([kode, x]) => {
      const id = 'layar-' + kode; STOK.objek[id] = (s, o) => { lukis(kode, o && o.ganti); if (o && o.sorot) sorot(kode, o); }; sorotan.set(kode, x.sorot || {}); K.objek[id] = { nama: 'Layar ' + x.nama[0].toLowerCase() + x.nama.slice(1), alias: [], jenis: 'benda', sumber: 'layar', fungsi: '', berkas: alamat(kode, x.v), sudut: { depan: ['biasa'] }, ciri: 'phone showing the app', judul: x.nama, buku: x.grup, lama: !!x.lama, sorot: Object.fromEntries(Object.entries(x.sorot || {}).map(([b, r]) => [b, r[0]])), ...SISIPAN.dariLayar(x.sorot) };
      const i = new Image(); i.src = alamat(kode, x.v); try { await i.decode(); foto.set(kode, i); } catch (e) { /* tampil kosong */ }
    }));
  }
  return { muat, tanggal: () => (dibuat ? new Date(dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '') };
})();
