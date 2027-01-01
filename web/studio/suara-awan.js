/**
 * Suara video di Drive: semua suara satu video dijadikan satu berkas yang kuncinya sama dengan videonya. Karena satu video satu berkas, tidak ada suara yang tertinggal:
 *   - videonya dihapus → bot menghapus berkas suaranya dalam permintaan yang sama;
 *   - kalimat diganti atau dibuang → berkasnya ditulis ulang hanya dengan suara yang masih dipakai;
 *   - video tanpa suara → berkasnya dihapus.
 * Closing yang punya suara tagline diperlakukan sama seperti video.
 * Rekaman dipadatkan dengan Opus (sekitar 0,5 MB per menit). Yang dikirim hanya versi yang dipakai; "versi lama" tetap di laptop masing-masing.
 * Kalau dua laptop punya suara berbeda untuk kalimat yang sama, yang terakhir dipilih (sejak) yang menang, dan yang kalah disimpan sebagai versi lama.
 */
const SUARA_AWAN = al => {
  const KUNCI = 'dk_studio_suara', TANDA = 'DKSUARA1', SR = 48000, { simpanan } = al;
  // konten: { id video: { awan: versi Drive yang terakhir sama, isi: { sidik kalimat: sejak } } }, klip: { sidik kalimat: sejak } untuk rekaman di browser ini
  const baca = () => { try { const x = JSON.parse(localStorage.getItem(KUNCI)); if (x && x.konten && x.klip) return x; } catch (e) { /* mode privat atau rusak */ } return { konten: {}, klip: {} }; }, tulis = x => { try { localStorage.setItem(KUNCI, JSON.stringify(x)); } catch (e) { /* mode privat */ } }, ubah = f => { const x = baca(); f(x); tulis(x); };
  const sidik = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const sejak = x => x.sejak || x.dibuat || 1, catat = x => ubah(b => { b.klip[sidik(x.kunci)] = sejak(x); });

  // ---------- Memadatkan ----------
  const gabung = q => { const o = new Uint8Array(q.reduce((a, x) => a + x.length, 0)); let i = 0; q.forEach(x => { o.set(x, i); i += x.length; }); return o; };
  async function padatkan(asal) {
    const setelan = { codec: 'opus', sampleRate: SR, numberOfChannels: 1, bitrate: 64000 }, bisa = window.AudioEncoder && (await AudioEncoder.isConfigSupported(setelan).catch(() => ({}))).supported;
    if (!bisa) { const q = Int16Array.from(asal, v => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))); return { bentuk: 'pcm', ukuran: [], isi: new Uint8Array(q.buffer) }; }
    const q = []; let galat = null; const e = new AudioEncoder({ output: c => { const x = new Uint8Array(c.byteLength); c.copyTo(x); q.push(x); }, error: x => { galat = x; } }); e.configure(setelan);
    for (let i = 0; i < asal.length; i += SR) { const x = Float32Array.from(asal.subarray(i, i + SR)), d = new AudioData({ format: 'f32', sampleRate: SR, numberOfFrames: x.length, numberOfChannels: 1, timestamp: Math.round(i * 1e6 / SR), data: x }); e.encode(d); d.close(); }
    await e.flush(); e.close(); if (galat) throw galat; return { bentuk: 'opus', ukuran: q.map(x => x.length), isi: gabung(q) };
  }
  async function kembangkan(p) {
    if (p.bentuk === 'pcm') return Float32Array.from(new Int16Array(p.isi.slice().buffer), v => v / 32767); if (!window.AudioDecoder) throw Error('Browser ini belum bisa membaca suara dari Drive. Pakai Chrome atau Edge terbaru.');
    const q = []; let galat = null; const d = new AudioDecoder({ output: a => { const x = new Float32Array(a.numberOfFrames); a.copyTo(x, { planeIndex: 0, format: 'f32-planar' }); a.close(); q.push(x); }, error: x => { galat = x; } }); d.configure({ codec: 'opus', sampleRate: SR, numberOfChannels: 1 });
    let i = 0; p.ukuran.forEach((n, k) => { d.decode(new EncodedAudioChunk({ type: 'key', timestamp: k * 20000, data: p.isi.subarray(i, i + n) })); i += n; }); await d.flush(); d.close(); if (galat) throw galat; const o = new Float32Array(q.reduce((a, x) => a + x.length, 0)); let j = 0; q.forEach(x => { o.set(x, j); j += x.length; }); return o;
  }
  // Berkas: tanda + panjang kepala (u32) + kepala JSON + rekaman berurutan
  function bungkus(q) { const k = new TextEncoder().encode(JSON.stringify(q.map(x => ({ kunci: x.kunci, sumber: x.sumber, dibuat: x.dibuat, sejak: sejak(x), bentuk: x.padat.bentuk, ukuran: x.padat.ukuran, n: x.padat.isi.length })))), n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, k.length, true); return gabung([new TextEncoder().encode(TANDA), n, k, ...q.map(x => x.padat.isi)]); }
  function urai(b) { const a = TANDA.length; if (new TextDecoder().decode(b.subarray(0, a)) !== TANDA) throw Error('Berkas suara di Drive rusak.'); const n = new DataView(b.buffer, b.byteOffset).getUint32(a, true); let i = a + 4 + n; return JSON.parse(new TextDecoder().decode(b.subarray(a + 4, i))).map(({ bentuk, ukuran, n: m, ...x }) => { const isi = b.slice(i, i + m); if (isi.length !== m) throw Error('Berkas suara di Drive tidak lengkap.'); i += m; return { ...x, padat: { bentuk, ukuran, isi } }; }); }
  const keB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }, dariB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // ---------- Menyamakan ----------
  /** null: daftar Drive belum pernah dilihat. Set: video yang suaranya masih harus diambil. */
  let tunggu = null;
  const samaIsi = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]); };
  /** jauh: suara di Drive (id video → { diubah }). siap(x): konten ini sudah sama dengan versi Drive, jadi daftar kalimatnya bisa dipercaya. */
  async function samakan({ jauh, siap, coba, lapor }) {
    const kunciAda = await simpanan('suara', 'getAllKeys'); if (!kunciAda) return; const ada = new Set(kunciAda), semua = al.karya().filter(x => x.jenis !== 'gambar');
    ubah(b => { const id = new Set(semua.map(x => x.id)), k = new Set(kunciAda.map(sidik)); Object.keys(b.konten).forEach(x => id.has(x) || delete b.konten[x]); Object.keys(b.klip).forEach(x => k.has(x) || delete b.klip[x]); });
    const antre = new Map(); semua.sort((a, b) => (b.diubah || 0) - (a.diubah || 0)).forEach(x => { const k = siap(x) && al.kunciSuara(x); if (k) antre.set(x.id, { x, k }); });
    const perluAmbil = (id, k) => { const s = jauh.get(id), c = baca().konten[id]; return !!s && (!c || c.awan !== s.diubah || k.some(z => !ada.has(z) && c.isi[sidik(z)])); }; tunggu = new Set([...antre].filter(([id, z]) => perluAmbil(id, z.k)).map(([id]) => id)); const total = antre.size;
    const satu = async ([id, { x, k }]) => {
      for (let i = 0; i < 4; i++) {
        if (perluAmbil(id, k)) { lapor('Mengambil suara dari Drive…'); await ambil(id, k, ada); } tunggu.delete(id);
        const mau = {}, pakai = k.filter(z => ada.has(z)); for (const z of pakai) { const h = sidik(z); let w = baca().klip[h]; if (!w) { const r = await simpanan('suara', 'get', z); if (!r) continue; catat(r); w = sejak(r); } mau[h] = w; }
        const c = baca().konten[id], s = jauh.get(id); if (s ? samaIsi(mau, c.isi) : !Object.keys(mau).length) return; if (al.sibuk()) return al.nanti();
        if (!Object.keys(mau).length) { lapor('Merapikan suara di Drive…'); await al.api({ aksi: 'studioHapus', jenis: 'suara', id }); jauh.delete(id); return ubah(b => { delete b.konten[id]; }); }
        lapor('Menyimpan suara ke Drive…'); const q = []; for (const z of pakai) { const r = await simpanan('suara', 'get', z); if (!r) continue; if (!r.padat) { r.padat = await padatkan(r.asal); const kini = await simpanan('suara', 'get', z); if (kini && sejak(kini) === sejak(r)) await simpanan('suara', 'put', r); } q.push(r); }
        const w = Date.now(), h = await al.api({ aksi: 'studioSimpan', jenis: 'suara', id, nama: x.nama, diubah: w, dasar: s ? s.diubah : 0, isi: keB64(bungkus(q)) }); if (h.bentrok) { jauh.set(id, { diubah: h.diubah }); continue; } if (h.tanpaKonten) return;
        jauh.set(id, { diubah: w }); return ubah(b => { b.konten[id] = { awan: w, isi: Object.fromEntries(q.map(r => [sidik(r.kunci), sejak(r)])) }; });
      }
    };
    // Video yang sedang dibuka selalu didahulukan
    while (antre.size) { const i = al.ini(), id = i && antre.has(i.id) ? i.id : antre.keys().next().value, z = antre.get(id); antre.delete(id); if (total > 1 && tunggu.has(id)) lapor(`Mengambil suara dari Drive, sisa ${tunggu.size} video…`); await coba(satu, [id, z]); }
  }
  async function ambil(id, k, ada) {
    const h = await al.api({ aksi: 'studioAmbil', jenis: 'suara', id }), q = urai(dariB64(h.isi)), isi = {}; let baru = false;
    for (const x of q) { isi[sidik(x.kunci)] = sejak(x); if (!k.includes(x.kunci)) continue; const lokal = ada.has(x.kunci) && await simpanan('suara', 'get', x.kunci); if (lokal && sejak(lokal) >= sejak(x)) { catat(lokal); continue; }
      const r = { ...x, asal: await kembangkan(x.padat), ...(lokal && lokal.dibuat !== x.dibuat ? { lama: { asal: lokal.asal, sumber: lokal.sumber, dibuat: lokal.dibuat } } : lokal && lokal.lama ? { lama: lokal.lama } : {}) }; await simpanan('suara', 'put', r); ada.add(x.kunci); catat(r); al.terima(id, r); baru = true; }
    ubah(b => { b.konten[id] = { awan: h.diubah, isi }; }); if (baru) al.selesaiAmbil(id);
  }
  /** Rekaman di browser ini yang sudah sehari tidak dipakai konten mana pun (sisa kalimat yang diganti) dihapus. */
  async function bersihkan() {
    const dipakai = new Set(); for (const x of al.karya()) if (x.jenis !== 'gambar') { const k = al.kunciSuara(x); if (!k) return; k.forEach(z => dipakai.add(z)); }
    for (const k of (await simpanan('suara', 'getAllKeys')) || []) { if (dipakai.has(k)) continue; let w = baca().klip[sidik(k)]; if (!w) { const r = await simpanan('suara', 'get', k); if (!r) continue; w = sejak(r); catat(r); } if (Date.now() - w > 864e5) { if (al.ini() || al.sibuk()) return; al.buang(k); await simpanan('suara', 'delete', k); } }
  }
  /** Suara yang dipakai konten ini tidak lagi sama dengan berkasnya di Drive, misalnya setelah satu adegan dibuang atau dikembalikan. */
  const beda = x => { const k = al.kunciSuara(x), b = baca(); return !!k && !samaIsi(Object.fromEntries(k.map(sidik).filter(h => b.klip[h]).map(h => [h, b.klip[h]])), (b.konten[x.id] || { isi: {} }).isi); };
  return { catat, beda, samakan, bersihkan, menunggu: id => !tunggu || (id ? tunggu.has(id) : tunggu.size > 0), padatkan, kembangkan, bungkus, urai };
};
