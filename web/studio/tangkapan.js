// Tangkapan layar aplikasi sebagai bahan: fotonya dibuat .github/tangkap-layar.js setiap deploy (studio/layar/layar.json), jadi selalu mengikuti
// tampilan terbaru. Didaftarkan ke katalog sebagai benda "layar-<kode>" di dalam bingkai HP, sehingga bisa dipakai di gambar, video, JSON, dan AI.
const TANGKAPAN = (() => {
  const T = 800, W = 390, H = 844, TEPI = 16, k = (T - TEPI * 2) / H, w = W * k, foto = new Map(); let dibuat = '';
  const alamat = (kode, v) => `studio/layar/${kode}.webp?v=${v}`;
  const lukis = kode => { const i = foto.get(kode); kotak(-w / 2 - TEPI, -T, w + TEPI * 2, T, 54, '#10191c'); g.save(); g.beginPath(); g.roundRect(-w / 2, -T + TEPI, w, T - TEPI * 2, 40); g.clip(); if (i) g.drawImage(i, -w / 2, -T + TEPI, w, T - TEPI * 2); else blok(-w / 2, -T, w, T, '#e8eef0'); g.restore(); };
  /** Dipanggil sekali saat studio dibuka. Foto yang gagal dimuat tampil sebagai layar kosong, tidak menghentikan studio. */
  async function muat(K) {
    let d; try { const r = await fetch('studio/layar/layar.json', { cache: 'no-cache' }); if (!r.ok) return; d = await r.json(); } catch (e) { return; } dibuat = d.dibuat;
    await Promise.all(Object.entries(d.layar).map(async ([kode, x]) => {
      const id = 'layar-' + kode; STOK.objek[id] = () => lukis(kode); K.objek[id] = { nama: 'Layar ' + x.nama[0].toLowerCase() + x.nama.slice(1), alias: [], jenis: 'benda', sumber: 'layar', fungsi: '', berkas: alamat(kode, x.v), sudut: { depan: ['biasa'] }, ciri: 'phone showing the app', judul: x.nama, buku: x.grup, lama: !!x.lama };
      const i = new Image(); i.src = alamat(kode, x.v); try { await i.decode(); foto.set(kode, i); } catch (e) { /* tampil kosong */ }
    }));
  }
  return { muat, tanggal: () => (dibuat ? new Date(dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '') };
})();
