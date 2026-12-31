// Foto unggahan sebagai aset: tiap foto punya kode (mis. "logo-toko") dan didaftarkan ke katalog yang sama dengan benda bawaan,
// jadi kodenya bisa dipakai di JSON, editor gambar, video, Pustaka, dan pilihan AI. Berkasnya disimpan ke Drive oleh awan.js.
const ASET = ({ simpanan, KATALOG }) => {
  let isi = []; const SAH = /^[a-z0-9][a-z0-9-]{0,39}$/, POLA = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 34).replace(/-+$/, '') || 'foto', dipakai = k => k in KATALOG.objek || k in KATALOG.latar || k in STOK.objek;
  const kodeBaru = nama => { const a = slug(nama); let k = a; for (let i = 2; dipakai(k); i++) k = `${a}-${i}`; return k; };
  async function daftarkan(x) {
    if (!POLA.test(x.data)) return; await SUSUN.muatFoto(x); const k = x.id; if (!SUSUN.foto.get(k)) return;
    STOK.objek[k] = () => { const i = SUSUN.foto.get(k); if (!i) return; const s = 420 / Math.max(i.width, i.height); g.drawImage(i, -i.width * s / 2, -i.height * s, i.width * s, i.height * s); };
    KATALOG.objek[k] = { nama: x.nama || k, alias: [], jenis: 'benda', sumber: 'unggahan', fungsi: '', berkas: '', sudut: { depan: ['biasa'] }, ciri: 'uploaded picture' };
  }
  const lepas = k => { delete STOK.objek[k]; delete KATALOG.objek[k]; SUSUN.foto.delete(k); SUSUN.lupaUkuran(k); };
  /** Dipanggil sekali saat studio dibuka, dan lagi setelah cadangan dipulihkan. */
  async function muat() { isi.forEach(x => lepas(x.id)); isi = (await simpanan('gambar', 'getAll')).sort((a, b) => (b.dibuat || 0) - (a.dibuat || 0)); for (const x of isi) await daftarkan(x); }
  async function pasang(x) { await simpanan('gambar', 'put', x); isi = [x, ...isi.filter(z => z.id !== x.id)]; await daftarkan(x); return x; }
  const namaRapi = s => { const n = String(s || 'Foto').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 40) || 'Foto'; return n[0].toUpperCase() + n.slice(1); };
  const tambah = (nama, data) => { const w = Date.now(); return pasang({ id: kodeBaru(nama), nama: namaRapi(nama), data, dibuat: w, diubah: w }); };
  async function hapus(k) { await simpanan('gambar', 'delete', k); isi = isi.filter(x => x.id !== k); lepas(k); }
  /** Mengganti kode. Pemakaian di konten ditukar pemanggil lewat tukar(). */
  async function ganti(lama, baru) { const x = isi.find(z => z.id === lama), w = Date.now(); if (!x) return null; const { awan, ...y } = x; await hapus(lama); return pasang({ ...y, id: baru, diubah: w }); }
  const periksaKode = k => (!SAH.test(k) ? 'Kode hanya boleh huruf kecil, angka, dan tanda hubung.' : dipakai(k) ? 'Kode ini sudah dipakai.' : '');
  /** Menukar kode di isi satu konten. Hasil: ada yang berubah atau tidak. */
  function tukar(o, lama, baru) { let ada = false; const jalan = z => { if (!z || typeof z !== 'object') return; if (Array.isArray(z.objek)) z.objek.forEach((v, i) => { if (v === lama) { z.objek[i] = baru; ada = true; } }); Object.keys(z).forEach(k => { if (['gambar', 'objek', 'pakai', 'tokoh'].includes(k) && z[k] === lama) { z[k] = baru; ada = true; } else jalan(z[k]); }); }; jalan(o); return ada; }
  const dipakaiDi = (o, k) => { const c = JSON.parse(JSON.stringify(o)); return tukar(c, k, k + '.'); };
  return { muat, pasang, tambah, hapus, ganti, kodeBaru, periksaKode, tukar, dipakaiDi, daftar: () => isi, ambil: k => isi.find(x => x.id === k) };
};
