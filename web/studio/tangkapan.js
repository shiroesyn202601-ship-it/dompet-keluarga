// Tangkapan layar aplikasi sebagai bahan: fotonya dibuat .github/tangkap-layar.js setiap deploy (studio/layar/layar.json), jadi selalu mengikuti
// tampilan terbaru. Didaftarkan ke katalog sebagai benda "layar-<kode>" di dalam bingkai HP, sehingga bisa dipakai di gambar, video, JSON, dan AI.
const TANGKAPAN = (() => {
  const T = 800, W = 390, H = 844, TEPI = 16, k = (T - TEPI * 2) / H, w = W * k, foto = new Map(), sorotan = new Map(); let dibuat = '';
  const alamat = (kode, v) => `studio/layar/${kode}.webp?v=${v}`;
  const rupiah = n => Math.round(n).toLocaleString('id-ID'), singkat = n => { const [b, s] = n >= 1e6 ? [1e6, 'jt'] : n >= 1e3 ? [1e3, 'rb'] : [1, '']; return (Math.round(n / b * 10) / 10).toLocaleString('id-ID') + s; }, versi = new Map();
  /**
   * Foto yang nama dan angkanya sudah diganti mengikuti ceritanya. ganti: { kode bagian: { nama, angka } }. Hanya bagian yang punya isi di layar.json
   * (angkanya berdiri sendiri) yang berubah; letak, huruf, dan warnanya memakai ukuran asli aplikasinya.
   */
  function gambar(kode, ganti) {
    const i = foto.get(kode), q = i && ganti ? Object.entries(ganti).map(([b, v]) => [((sorotan.get(kode) || {})[b] || [])[5], v]).filter(([r, v]) => r && v && (v.nama || v.angka)) : []; if (!q.length) return i;
    const kunci = kode + JSON.stringify(q.map(([, v]) => [v.nama, v.angka])) + Object.keys(ganti); if (versi.has(kunci)) return versi.get(kunci); const c = document.createElement('canvas'), p = c.getContext('2d'); c.width = i.width; c.height = i.height; p.drawImage(i, 0, 0); p.scale(i.width / W, i.width / W);
    const huruf = (o, px = o.px) => { p.font = `${o.tebal} ${px}px "Plus Jakarta Sans", sans-serif`; p.letterSpacing = o.rapat * px / o.px + 'px'; }, tutup = (o, x = o.x, w = o.w) => { p.fillStyle = o.latar; p.fillRect(x - 1, o.y, w + 2, o.h + 2.5) /* ekor huruf p dan g sedikit keluar dari kotaknya */; };
    const tulisan = (o, s, kanan, lega) => { let px = o.px; huruf(o); const w = p.measureText(s).width; if (w > lega) huruf(o, px = Math.max(px * .7, px * lega / w)); const m = p.measureText(s); p.fillStyle = o.warna; p.textAlign = kanan ? 'right' : 'left'; p.fillText(s, kanan ? o.x + o.w : o.x, o.y + o.h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, lega); return Math.min(lega, m.width); };
    q.forEach(([r, v]) => {
      const a = r.angka, n = r.nama, teks = v.angka ? a.teks.replace(/\d[\d.]*/, rupiah(v.angka)) : a.teks; let kiri = a.x; if (v.angka) { tutup(a); kiri = a.x + a.w - tulisan(a, teks, true, 150); } if (n) kiri = Math.min(kiri, a.kiri);
      if (n && v.nama) { tutup(n); tulisan(n, v.nama, false, kiri - n.x - 10); }
      if (r.huruf && v.nama) { const o = r.huruf, s = (v.nama.replace(/^((warung|toko|bu|ibu|pak|bapak|mbak|mas|kak)\s+)+/i, '') || v.nama)[0].toUpperCase(); tutup(o); huruf(o); tulisan({ ...o, x: o.x + (o.w - p.measureText(s).width) / 2 }, s, false, 40); }
      if (r.pil && v.angka) { const l = r.pil, s = l.teks.replace(/[\d.,]+\s*\p{L}*$/u, singkat(v.angka)); huruf(l); const ujung = l.x + p.measureText(s).width + 10; p.fillStyle = l.belakang; p.fillRect(l.x - 1, l.atas - 1, l.ujung - l.x + 2, l.tinggi + 2); p.fillStyle = l.latar; p.beginPath(); p.roundRect(l.x - 1.5, l.atas, ujung - l.x + 1.5, l.tinggi, [0, l.tinggi / 2, l.tinggi / 2, 0]); p.fill(); tulisan(l, s, false, 200); }
    });
    if (versi.size > 7) versi.delete(versi.keys().next().value); versi.set(kunci, c); return c;
  }
  const lukis = (kode, ganti) => { const i = gambar(kode, ganti); kotak(-w / 2 - TEPI, -T, w + TEPI * 2, T, 54, '#10191c'); g.save(); g.beginPath(); g.roundRect(-w / 2, -T + TEPI, w, T - TEPI * 2, 40); g.clip(); if (i) g.drawImage(i, -w / 2, -T + TEPI, w, T - TEPI * 2); else blok(-w / 2, -T, w, T, '#e8eef0'); g.restore(); };
  /**
   * Bagian layar yang sedang dibahas keluar dari HP, membesar, dan berbingkai putih. o: { sorot: kode bagian, ts: detik sejak disorot (kosong = gambar diam), batas: y terbawah yang boleh dipakai, ganti: isi yang mengikuti cerita }.
   * Letaknya dari layar.json, diukur saat difoto.
   */
  function sorot(kode, { sorot: b, ts = 9, batas = -40, ganti }) {
    const r = (sorotan.get(kode) || {})[b], i = gambar(kode, ganti); if (!r || !i || ts <= 0) return; const [, x, y, rw, rh] = r, a = rw * k, t = rh * k, z = Math.max(1.05, Math.min(w * 1.42 / a, Math.min(300, batas + T - 60) / t, 2.3)), p = pegas(ts, .5), h = halus(ts / .35), s = 1 + (z - 1) * p, px = -w / 2 + (x + rw / 2) * k, py = -T + TEPI + (y + rh / 2) * k, lega = Math.max(0, w * .72 - a * z / 2);
    const ke = [Math.max(-lega, Math.min(lega, px)), Math.max(-T + t * z / 2 + 30, Math.min(batas - t * z / 2 - 14, py))]; g.save(); g.translate(px + (ke[0] - px) * h, py + (ke[1] - py) * h); g.rotate(-.022 * h); g.scale(s, s); const tepi = 9 / z * h, sudut = Math.min(16, t / 2.4);
    bayang(() => kotak(-a / 2 - tepi, -t / 2 - tepi, a + tepi * 2, t + tepi * 2, sudut + tepi * .8, '#ffffff')); g.beginPath(); g.roundRect(-a / 2, -t / 2, a, t, sudut); g.clip(); const q = i.width / W; g.drawImage(i, x * q, y * q, rw * q, rh * q, -a / 2, -t / 2, a, t); g.restore();
  }
  /** Dipanggil sekali saat studio dibuka. Foto yang gagal dimuat tampil sebagai layar kosong, tidak menghentikan studio. */
  async function muat(K) {
    let d; try { const r = await fetch('studio/layar/layar.json', { cache: 'no-cache' }); if (!r.ok) return; d = await r.json(); } catch (e) { return; } dibuat = d.dibuat; if (document.fonts) await Promise.all([400, 500, 600, 700, 800].map(t => document.fonts.load(`${t} 16px "Plus Jakarta Sans"`))).catch(() => {});
    await Promise.all(Object.entries(d.layar).map(async ([kode, x]) => {
      const id = 'layar-' + kode; STOK.objek[id] = (s, o) => { lukis(kode, o && o.ganti); if (o && o.sorot) sorot(kode, o); }; sorotan.set(kode, x.sorot || {}); K.objek[id] = { nama: 'Layar ' + x.nama[0].toLowerCase() + x.nama.slice(1), alias: [], jenis: 'benda', sumber: 'layar', fungsi: '', berkas: alamat(kode, x.v), sudut: { depan: ['biasa'] }, ciri: 'phone showing the app', judul: x.nama, buku: x.grup, lama: !!x.lama, sorot: Object.fromEntries(Object.entries(x.sorot || {}).map(([b, r]) => [b, r[0]])), isian: Object.fromEntries(Object.entries(x.sorot || {}).filter(([, r]) => r[5]).map(([b, r]) => [b, { ...(r[5].nama && { nama: r[5].nama.teks }), angka: +r[5].angka.teks.replace(/\D/g, '') }])) };
      const i = new Image(); i.src = alamat(kode, x.v); try { await i.decode(); foto.set(kode, i); } catch (e) { /* tampil kosong */ }
    }));
  }
  return { muat, tanggal: () => (dibuat ? new Date(dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '') };
})();
