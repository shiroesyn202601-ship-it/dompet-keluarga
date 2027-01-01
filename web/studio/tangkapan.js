// Tangkapan layar aplikasi sebagai bahan: fotonya dibuat .github/tangkap-layar.js setiap deploy (studio/layar/layar.json), jadi selalu mengikuti
// tampilan terbaru. Didaftarkan ke katalog sebagai benda "layar-<kode>" di dalam bingkai HP, sehingga bisa dipakai di gambar, video, JSON, dan AI.
const TANGKAPAN = (() => {
  const T = 800, W = 390, H = 844, TEPI = 16, k = (T - TEPI * 2) / H, w = W * k, foto = new Map(), sorotan = new Map(); let dibuat = '';
  const alamat = (kode, v) => `studio/layar/${kode}.webp?v=${v}`;
  const lukis = kode => { const i = foto.get(kode); kotak(-w / 2 - TEPI, -T, w + TEPI * 2, T, 54, '#10191c'); g.save(); g.beginPath(); g.roundRect(-w / 2, -T + TEPI, w, T - TEPI * 2, 40); g.clip(); if (i) g.drawImage(i, -w / 2, -T + TEPI, w, T - TEPI * 2); else blok(-w / 2, -T, w, T, '#e8eef0'); g.restore(); };
  /**
   * Bagian layar yang sedang dibahas keluar dari HP, membesar, dan berbingkai putih. o: { sorot: kode bagian, ts: detik sejak disorot (kosong = gambar diam), batas: y terbawah yang boleh dipakai }.
   * Letaknya dari layar.json, diukur saat difoto.
   */
  function sorot(kode, { sorot: b, ts = 9, batas = -40 }) {
    const r = (sorotan.get(kode) || {})[b], i = foto.get(kode); if (!r || !i || ts <= 0) return; const [, x, y, rw, rh] = r, a = rw * k, t = rh * k, z = Math.max(1.05, Math.min(w * 1.42 / a, Math.min(300, batas + T - 60) / t, 2.3)), p = pegas(ts, .5), h = halus(ts / .35), s = 1 + (z - 1) * p, px = -w / 2 + (x + rw / 2) * k, py = -T + TEPI + (y + rh / 2) * k, lega = Math.max(0, w * .72 - a * z / 2);
    const ke = [Math.max(-lega, Math.min(lega, px)), Math.max(-T + t * z / 2 + 30, Math.min(batas - t * z / 2 - 14, py))]; g.save(); g.translate(px + (ke[0] - px) * h, py + (ke[1] - py) * h); g.rotate(-.022 * h); g.scale(s, s); const tepi = 9 / z * h, sudut = Math.min(16, t / 2.4);
    bayang(() => kotak(-a / 2 - tepi, -t / 2 - tepi, a + tepi * 2, t + tepi * 2, sudut + tepi * .8, '#ffffff')); g.beginPath(); g.roundRect(-a / 2, -t / 2, a, t, sudut); g.clip(); const q = i.width / W; g.drawImage(i, x * q, y * q, rw * q, rh * q, -a / 2, -t / 2, a, t); g.restore();
  }
  /** Dipanggil sekali saat studio dibuka. Foto yang gagal dimuat tampil sebagai layar kosong, tidak menghentikan studio. */
  async function muat(K) {
    let d; try { const r = await fetch('studio/layar/layar.json', { cache: 'no-cache' }); if (!r.ok) return; d = await r.json(); } catch (e) { return; } dibuat = d.dibuat;
    await Promise.all(Object.entries(d.layar).map(async ([kode, x]) => {
      const id = 'layar-' + kode; STOK.objek[id] = (s, o) => { lukis(kode); if (o && o.sorot) sorot(kode, o); }; sorotan.set(kode, x.sorot || {}); K.objek[id] = { nama: 'Layar ' + x.nama[0].toLowerCase() + x.nama.slice(1), alias: [], jenis: 'benda', sumber: 'layar', fungsi: '', berkas: alamat(kode, x.v), sudut: { depan: ['biasa'] }, ciri: 'phone showing the app', judul: x.nama, buku: x.grup, lama: !!x.lama, sorot: Object.fromEntries(Object.entries(x.sorot || {}).map(([b, r]) => [b, r[0]])) };
      const i = new Image(); i.src = alamat(kode, x.v); try { await i.decode(); foto.set(kode, i); } catch (e) { /* tampil kosong */ }
    }));
  }
  return { muat, tanggal: () => (dibuat ? new Date(dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '') };
})();
