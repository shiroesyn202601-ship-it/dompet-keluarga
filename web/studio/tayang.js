/**
 * Closing bertipe "Rapor bulanan" (isi.untuk = 'rapor') → bagian akhir video rapor yang dibuat pengguna di aplikasi.
 * Aplikasi tidak punya mesin gambar studio, jadi closing-nya dirender sekali di sini dan dikirim ke bot sebagai satu berkas kecil:
 *   tanda 'DKTUTUP1' + panjang kepala (u32) + kepala JSON + potongan video H.264 berurutan + suara PCM 16 bit.
 *   kepala: { d, fps, n, codec, lebar, tinggi, tentang (setelan pembaca, base64), video: [[panjang, kunci 0/1, nomor bingkai]], suara: [[jenis, detik, laju, jumlah sampel]] }
 * Dibaca web/assets/video-rapor.js. Hanya satu closing yang tayang. Desain yang diubah baru sampai ke pengguna setelah ditayangkan lagi, supaya yang setengah jadi tidak bocor.
 */
const TAYANG = al => {
  const { $, aman, I, kabar } = al, FPS = 30, TANDA = 'DKTUTUP1';
  let kini, galat = ''; // kini: { id, sidik, nama } yang sedang tayang, null kalau tidak ada, undefined kalau belum diketahui
  const keB64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  const sidik = x => { const s = JSON.stringify([al.rapi(x.isi), al.rekaman(x)]); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

  async function kemas(x, lapor) {
    const { closing: c, vokal, efek } = await al.bahan(x), dasar = { width: 1080, height: 1920, bitrate: 4e6, framerate: FPS }; let setelan;
    if (window.VideoEncoder) for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hardwareAcceleration of ['no-preference', 'prefer-software']) { const s = { ...dasar, codec, hardwareAcceleration }; if (!setelan && (await VideoEncoder.isConfigSupported(s).catch(() => ({}))).supported) setelan = s; }
    if (!setelan) throw Error('Browser ini belum bisa membuat video. Pakai Chrome atau Edge terbaru.');
    const potong = [], video = [], n = Math.round(c.d * FPS), k = document.createElement('canvas'); k.width = 1080; k.height = 1920; let salah = null, tentang = null, codec = setelan.codec;
    const e = new VideoEncoder({ output: (p, i) => { const b = new Uint8Array(p.byteLength); p.copyTo(b); potong.push(b); video.push([b.length, p.type === 'key' ? 1 : 0, Math.round(p.timestamp * FPS / 1e6)]); const d = i && i.decoderConfig; if (d && d.description) { tentang = new Uint8Array(ArrayBuffer.isView(d.description) ? d.description.buffer.slice(d.description.byteOffset, d.description.byteOffset + d.description.byteLength) : d.description); codec = d.codec || codec; } }, error: z => { salah = z; } });
    try {
      e.configure(setelan);
      for (let i = 0; i < n; i++) { if (salah) throw salah; al.lukis(k, c, i / FPS); const f = new VideoFrame(k, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); e.encode(f, { keyFrame: !i }); f.close(); while (e.encodeQueueSize > 6 && !salah) await new Promise(o => setTimeout(o, 4)); if (i % 5 === 0) { lapor(i / n); await new Promise(o => setTimeout(o)); } }
      await e.flush(); if (salah) throw salah;
    } finally { if (e.state !== 'closed') e.close(); }
    const suara = [], pcm = (jenis, t, x, bagi) => { const q = new Int16Array(Math.floor(x.length / bagi)); for (let i = 0; i < q.length; i++) { let v = 0; for (let j = 0; j < bagi; j++) v += x[i * bagi + j]; q[i] = Math.max(-1, Math.min(1, v / bagi)) * 32767; } suara.push([jenis, +t.toFixed(3), 48000 / bagi, q.length]); potong.push(new Uint8Array(q.buffer)); };
    vokal.forEach(([t, x]) => pcm('vokal', t, x, 2)); efek.forEach(([t, x]) => pcm('efek', t, x, 1)); // rekaman Gemini aslinya memang 24 kHz
    const kepala = new TextEncoder().encode(JSON.stringify({ d: c.d, fps: FPS, n, codec, lebar: 1080, tinggi: 1920, tentang: tentang ? keB64(tentang) : '', video, suara })), pj = new Uint8Array(4); new DataView(pj.buffer).setUint32(0, kepala.length, true);
    const semua = [new TextEncoder().encode(TANDA), pj, kepala, ...potong], o = new Uint8Array(semua.reduce((a, z) => a + z.length, 0)); let i = 0; semua.forEach(z => { o.set(z, i); i += z.length; }); return o;
  }

  async function muat() { try { kini = (await al.api({ aksi: 'raporKini' }, true)).rapor || null; galat = ''; } catch (e) { galat = e.message; } al.segar(); }
  const tayangkan = x => {
    const lain = kini && kini.id !== x.id ? ` Closing "${kini.nama}" yang sekarang tampil diganti.` : '', bisu = al.belumSuara(x) ? ' Suara taglinenya belum dibuat, jadi closing ini tampil tanpa suara tagline.' : '';
    al.yakin('Tayangkan di aplikasi?', `Video rapor bulanan yang dibuat semua pengguna akan ditutup dengan closing ini.${lain}${bisu}`, 'Tayangkan', async lapor => {
      const s = sidik(x), b = await kemas(x, p => lapor(`Merender ${Math.round(p * 100)}%`)); lapor('Mengirim…');
      kini = (await al.api({ aksi: 'raporTayang', id: x.id, nama: x.nama, sidik: s, isi: keB64(b) })).rapor; galat = ''; al.segar(); kabar('Closing tayang di aplikasi');
    });
  };
  const turunkan = () => al.yakin('Turunkan dari aplikasi?', 'Video rapor pengguna kembali berakhir di slide nilai, tanpa closing. Desainnya tetap ada di sini.', 'Turunkan', async () => { kini = (await al.api({ aksi: 'raporTurun' })).rapor || null; al.segar(); kabar('Closing tidak lagi tampil di aplikasi'); });

  /** [jenis, teks] keadaan satu closing. */
  function keadaan(x) {
    if (kini === undefined) return ['', galat || 'Mengecek yang sedang tampil…'];
    if (!kini || kini.id !== x.id) return ['belum', kini ? `Belum tampil. Yang tampil sekarang: "${kini.nama}".` : 'Belum tampil di aplikasi.'];
    return kini.sidik === sidik(x) ? ['tayang', 'Tampil di akhir video rapor pengguna.'] : ['beda', 'Yang tampil masih desain sebelum diubah.'];
  }
  /** Kotak di panel Closing. Digambar ulang hanya kalau isinya berubah, supaya tombolnya tidak hilang saat ditekan. */
  function panel() {
    const el = $('#cl-tayang'), x = al.ini(); if (!el || !x || x.jenis !== 'closing') return; const rapor = x.isi.untuk === 'rapor', [j, t] = keadaan(x), hidup = j === 'tayang' || j === 'beda';
    const isi = !rapor && !hidup ? '' : `<p class="cl-lampu ${j}">${aman(t)}</p>${rapor && j !== 'tayang' && kini !== undefined ? `<button class="btn utama" data-cl-tayang>${I.unggah}${j === 'beda' ? 'Tayangkan perubahan' : 'Tayangkan di aplikasi'}</button>` : ''}${hidup ? '<button class="btn" data-cl-turun>Turunkan dari aplikasi</button>' : ''}${galat && kini === undefined ? '<button class="btn" data-cl-cek>Coba lagi</button>' : ''}`;
    if (el.tulisan !== isi) el.innerHTML = el.tulisan = isi;
  }
  function klik(d) { if ('clTayang' in d) return tayangkan(al.ini()), true; if ('clTurun' in d) return turunkan(), true; if ('clCek' in d) return muat(), true; return false; }
  return { muat, panel, klik, keadaan, kemas, tahu: () => kini !== undefined, lupakan: id => { if (kini && kini.id === id) kini = null; } };
};
