/**
 * Menyimpan JSON konten dan foto unggahan ke Drive lewat bot (studioDaftar/Ambil/Simpan/Hapus), dan mengambil yang dibuat di laptop lain.
 * Browser tetap menyimpan salinannya sendiri, jadi menyunting tidak menunggu internet. Suara video ikut disimpan, diurus suara-awan.js.
 * Tiap catatan menyimpan `awan`: waktu ubah versi Drive yang terakhir sama. diubah !== awan berarti ada perubahan yang belum terkirim.
 */
const AWAN = al => {
  const { simpanan, salinan, aset } = al, KUNCI = 'dk_studio_hapus', PANDU = 'panduan-ai'; let antrean = Promise.resolve(), keadaan = ['', ''], tunda = 0, terakhir = 0, tundaSuara = 0, suaraTertunda = false, sedang = false; const versiJauh = new Map(); // versi tiap konten yang terakhir diketahui ada di Drive
  const lapor = (jenis, pesan) => { keadaan = [jenis, pesan]; al.status(jenis, pesan); }, api = isi => al.api(isi, true);
  const dihapus = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { return []; } }, catatHapus = q => { try { localStorage.setItem(KUNCI, JSON.stringify(q)); } catch (e) { /* mode privat */ } };
  const waktu = x => x.diubah || x.dibuat || 1, isiKarya = x => { const { awan, ...y } = salinan(x); return y; };
  /** Konten yang sedang dibuka diambil dari penyuntingnya. Yang di daftar baru diperbarui setelah ditutup, dan kalau itu yang dikirim, suntingan terbaru di Drive tertimpa. */
  const karyaKini = () => { const i = al.ini(); return al.karya().map(x => (i && x.id === i.id ? salinan(i) : x)); };
  async function tandai(id, w) { versiJauh.set(id, w); al.karya().filter(x => x.id === id).concat(al.ini() && al.ini().id === id ? [al.ini()] : []).forEach(x => { x.awan = w; }); const r = await simpanan('karya', 'get', id); if (r) { r.awan = w; await simpanan('karya', 'put', r); } }
  async function ambilKarya(id) { if (al.ini() && al.ini().id === id) return; const h = await api({ aksi: 'studioAmbil', jenis: 'karya', id }), x = h.isi; if (!x || !['video', 'gambar', 'closing'].includes(x.jenis) || !x.isi) return; const y = { ...x, id, nama: String(x.nama || 'Tanpa nama'), diubah: h.diubah, awan: h.diubah }; versiJauh.set(id, h.diubah); await simpanan('karya', 'put', y); al.setKarya(al.karya().filter(z => z.id !== id).concat(y)); return true; }
  /** Diubah di dua laptop: versi di sini jadi konten sendiri, versi Drive tetap dengan nama aslinya. Tidak ada yang hilang. */
  async function pisah(x) { const id = crypto.randomUUID(), nama = x.nama + ' (versi laptop ini)', y = { ...isiKarya(x), id, nama }, i = al.ini(); if (i && i.id === x.id) { i.id = id; i.nama = nama; delete i.awan; al.namaBaru(); } await simpanan('karya', 'delete', x.id); await simpanan('karya', 'put', y); al.setKarya(al.karya().filter(z => z.id !== x.id).concat(y)); await kirimKarya(y); al.kabar(`"${x.nama}" juga diubah di laptop lain. Dua-duanya disimpan.`); }
  async function kirimKarya(x) { const w = waktu(x), h = await api({ aksi: 'studioSimpan', jenis: 'karya', id: x.id, nama: x.nama, diubah: w, dasar: x.awan || 0, isi: isiKarya(x) }); if (h.bentrok) { await pisah(x); return ambilKarya(x.id); } await tandai(x.id, w); }
  async function gantiKode(lama, baru) { const x = await aset.ganti(lama, baru); for (const z of al.karya()) if (aset.tukar(z.isi, lama, baru)) { z.diubah = Date.now(); await simpanan('karya', 'put', salinan(z)); } const i = al.ini(); if (i && aset.tukar(i.isi, lama, baru)) al.kodeBerubah(); return x; }
  async function ambilGambar(id) { const h = await api({ aksi: 'studioAmbil', jenis: 'gambar', id }); await aset.pasang({ id, nama: h.nama, data: h.isi, dibuat: h.diubah, diubah: h.diubah, awan: h.diubah }); return true; }
  async function kirimGambar(x) { const w = waktu(x), h = await api({ aksi: 'studioSimpan', jenis: 'gambar', id: x.id, nama: x.nama, diubah: w, dasar: x.awan || 0, isi: x.data }); if (h.bentrok) { const y = await gantiKode(x.id, aset.kodeBaru(x.id)); await kirimGambar(y); return ambilGambar(x.id); } const y = aset.ambil(x.id); if (y) { y.awan = w; await simpanan('gambar', 'put', y); } }
  /** Panduan AI: satu catatan untuk semua laptop. Kalau diubah di dua tempat, yang terakhir diubah yang dipakai. */
  async function samakanPandu(s) {
    const x = al.panduan.ambil(), bersih = x.diubah === x.awan; if (s && s.hapus) s = null;
    if (s && s.diubah !== x.awan && (bersih || s.diubah > x.diubah)) { const h = await api({ aksi: 'studioAmbil', jenis: 'karya', id: PANDU }); if (h.isi && h.isi.isi) al.panduan.pasang({ isi: h.isi.isi, diubah: h.diubah, awan: h.diubah }); return; }
    if (!x.diubah || (s && bersih)) return; const h = await api({ aksi: 'studioSimpan', jenis: 'karya', id: PANDU, nama: 'Panduan AI', diubah: x.diubah, dasar: s ? s.diubah : 0, isi: { jenis: 'panduan', isi: x.isi } }); if (!h.bentrok) al.panduan.pasang({ ...x, awan: x.diubah });
  }
  async function jalankan() {
    if (!al.token()) return lapor('putus', 'Belum tersimpan ke Drive. Masuk lagi untuk melanjutkan.'); lapor('jalan', 'Menyamakan dengan Drive…'); let berubah = false, jauhPandu = null;
    for (const [jenis, id] of dihapus()) { await api({ aksi: 'studioHapus', jenis, id }); catatHapus(dihapus().filter(z => z[1] !== id || z[0] !== jenis)); }
    const daftar = await api({ aksi: 'studioDaftar' }), semua = (daftar.studio || []).filter(x => x.id !== PANDU || !(jauhPandu = x)), di = j => new Map(semua.filter(x => x.jenis === j && !dihapus().some(z => z[0] === j && z[1] === x.id)).map(x => [x.id, x]));
    await samakanPandu(jauhPandu);
    // Satu yang gagal tidak menahan yang lain; tiga kali gagal berarti sambungannya yang bermasalah
    const galat = [], coba = async (f, x) => { try { return await f(x); } catch (e) { galat.push(e); if (galat.length > 2) throw e; } };
    // Foto yang dihapus di laptop lain tetap disimpan selama masih dipakai konten di sini
    const karyaJauh = di('karya'); versiJauh.clear(); karyaJauh.forEach(x => { if (!x.hapus) versiJauh.set(x.id, x.diubah); }); const terpakai = k => karyaKini().some(z => !(karyaJauh.get(z.id) || {}).hapus && aset.dipakaiDi(z.isi, k));
    // Foto dulu, supaya konten yang memakainya langsung lengkap
    for (const [jenis, lokal, ambil, kirim, buang] of [['gambar', aset.daftar, ambilGambar, kirimGambar, x => aset.hapus(x.id)], ['karya', karyaKini, ambilKarya, kirimKarya, x => al.buangLokal(x.id)]]) {
      const jauh = di(jenis), punya = new Map(lokal().map(x => [x.id, x]));
      for (const s of jauh.values()) { const x = punya.get(s.id); if (s.hapus) { if (x && jenis === 'gambar' && terpakai(x.id)) x.awan = 0; else if (x && x.awan && waktu(x) === x.awan && !(al.ini() && al.ini().id === x.id)) { await buang(x); berubah = true; } } else if (!x || (s.diubah !== x.awan && waktu(x) === x.awan)) berubah = (await coba(ambil, s.id)) || berubah; }
      for (const x of [...lokal()]) { const s = jauh.get(x.id); if (waktu(x) !== x.awan || (!s && punya.has(x.id))) berubah = (await coba(kirim, !s || s.hapus ? { ...x, awan: 0 } : x)) || berubah; }
    }
    if (berubah) al.segarkan();
    // Bot lama belum mengenal suara. Konten yang masih menunggu dikirim dilewati dulu, supaya suaranya tidak disusun dari daftar kalimat yang basi
    if (daftar.suara) { suaraTertunda = false; await suara.samakan({ jauh: di('suara'), coba, lapor: p => lapor('jalan', p), siap: x => { const oke = waktu(x) === x.awan && versiJauh.get(x.id) === x.awan; if (!oke) suaraTertunda = true; return oke; } }); if (!al.ini()) await suara.bersihkan(); }
    if (galat.length) throw galat[0];
    terakhir = Date.now(); lapor('oke', 'Tersimpan di Drive');
  }
  /** Semua pekerjaan berurutan, satu per satu. */
  const sinkron = () => (antrean = antrean.then(async () => { sedang = true; try { await jalankan(); } catch (e) { lapor('putus', 'Belum tersimpan ke Drive. ' + e.message); } finally { sedang = false; } }));
  /** Suara baru dikirim setelah pembuatannya selesai, sekali untuk semuanya. */
  const suaraNanti = () => { clearTimeout(tundaSuara); tundaSuara = setTimeout(() => (al.sibuk() ? suaraNanti() : sinkron()), 3000); };
  const suara = SUARA_AWAN({ simpanan, api, karya: karyaKini, ini: al.ini, sibuk: al.sibuk, nanti: suaraNanti, kunciSuara: al.kunciSuara, terima: al.terimaSuara, selesaiAmbil: al.suaraTerambil, buang: al.buangKlip });
  /** Suara video ini (atau video mana pun) masih akan diambil dari Drive. Kalau sambungannya gagal, tidak ditunggu lagi. */
  const menungguSuara = id => sedang && suara.menunggu(id), tungguSuara = async id => { while (menungguSuara(id)) await new Promise(o => setTimeout(o, 200)); };
  const kirimNanti = () => { clearTimeout(tunda); tunda = setTimeout(() => { const i = al.ini(); if (!i) return sinkron(); antrean = antrean.then(async () => { if (al.ini() !== i || waktu(i) === i.awan) return; if (!al.token()) return lapor('putus', 'Tersimpan di browser ini saja. Masuk lagi untuk menyimpan ke Drive.'); lapor('jalan', 'Menyimpan ke Drive…'); await kirimKarya(salinan(i)); lapor('oke', waktu(i) === i.awan ? 'Tersimpan di Drive' : 'Menyimpan…'); if (suaraTertunda || (i.jenis !== 'gambar' && suara.beda(i))) suaraNanti(); }).catch(e => lapor('putus', 'Tersimpan di browser ini saja. ' + e.message)); }, 3000); };
  const hapus = (jenis, ids) => { catatHapus([...dihapus(), ...ids.map(id => [jenis, id])]); return sinkron(); }, batalHapus = ids => catatHapus(dihapus().filter(z => !ids.includes(z[1])));
  addEventListener('online', sinkron);
  return { suaraBerubah: x => { suara.catat(x); suaraNanti(); }, menungguSuara, tungguSuara, /** Ada versi yang lebih baru di Drive yang belum diambil. */ tertinggal: x => versiJauh.has(x.id) && versiJauh.get(x.id) !== x.awan, sinkron, kirimNanti, hapus, batalHapus, gantiKode, keadaan: () => keadaan, basi: () => Date.now() - terakhir > 30000 };
};
