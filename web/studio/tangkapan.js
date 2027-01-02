// Tangkapan layar aplikasi sebagai bahan: fotonya dibuat .github/tangkap-layar.js setiap deploy (studio/layar/layar.json), jadi selalu mengikuti
// tampilan terbaru. Didaftarkan ke katalog sebagai benda "layar-<kode>" di dalam bingkai HP, sehingga bisa dipakai di gambar, video, JSON, dan AI.
const TANGKAPAN = (() => {
  const T = 800, W = 390, H = 844, TEPI = 16, k = (T - TEPI * 2) / H, w = W * k, foto = new Map(), sorotan = new Map(), IKON = {}; let dibuat = '', katalog = null;
  const alamat = (kode, v) => `studio/layar/${kode}.webp?v=${v}`;
  /** Foto yang dibuat agak buram sekali saja, dipakai di belakang kartu. Dikecilkan lalu dibesarkan, karena filter kanvas tidak ada di semua browser. */
  const buram = new Map(), versiBuram = kode => { const i = foto.get(kode); if (!i || buram.has(kode)) return buram.get(kode); let dari = i; [.5, .25, .12, .06, .03, .06, .12, .25].forEach(s => { const c = document.createElement('canvas'), p = c.getContext('2d'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); p.imageSmoothingQuality = 'high'; p.drawImage(dari, 0, 0, c.width, c.height); dari = c; }); buram.set(kode, dari); return dari; };
  const ikon = gelap => (kode, x, y, s) => { const q = IKON[gelap ? 'ikon-gelap' : 'ikon'], no = q ? Math.max(q.daftar.indexOf(kode), 0) : -1; if (no >= 0) g.drawImage(q.gambar, no % 8 * 88, Math.floor(no / 8) * 88, 88, 88, x, y, s, s); };
  const isian = (kode, b) => katalog && SISIPAN.isian(katalog, 'layar-' + kode, b);
  const lukis = (kode, ts) => { const i = foto.get(kode), h = halus(ts / .35); kotak(-w / 2 - TEPI, -T, w + TEPI * 2, T, 54, '#10191c'); g.save(); g.beginPath(); g.roundRect(-w / 2, -T + TEPI, w, T - TEPI * 2, 40); g.clip(); if (i) g.drawImage(i, -w / 2, -T + TEPI, w, T - TEPI * 2); else blok(-w / 2, -T, w, T, '#e8eef0');
    if (i && h > 0) { const a = g.globalAlpha; g.globalAlpha = a * h; g.drawImage(versiBuram(kode), -w / 2, -T + TEPI, w, T - TEPI * 2); g.globalAlpha = a * h * .16; blok(-w / 2, -T, w, T, '#0b2a2e'); g.globalAlpha = a; } g.restore(); };
  /**
   * Bagian layar yang sedang dibahas keluar dari HP, membesar, dan berbingkai putih. o: { sorot: kode bagian, ts: detik sejak disorot (kosong = gambar diam), batas: y terbawah yang boleh dipakai, ganti: isi yang mengikuti cerita, ucapan: kalimat yang dibacakan selama kartunya tampil (kosong = kartunya langsung lengkap) }.
   * Letaknya dari layar.json, diukur saat difoto.
   */
  function sorot(kode, { sorot: b, ts = 9, batas = -40, ganti, ucapan }) {
    const i = foto.get(kode), isi = isian(kode, b), x = isi && SISIPAN.kartu((ganti || {})[b], isi), r = (sorotan.get(kode) || {})[b] || (x && ['', 0, 0, 0, 0, ''] /* kartu yang tidak ada di fotonya muncul dari tengah */); if (!r || (!i && !x) || ts <= 0) return; const ada = r[3] > 0, baca = SISIPAN.bacaDaftar, rw = x ? KARTU.W : r[3], rh = x ? KARTU.tinggi(x, baca) : r[4];
    const a = rw * k, t = rh * k, z = Math.max(1.05, Math.min(w * 1.42 / a, Math.min(x ? 420 : 300, batas + T - 60) / t, 2.3)), p = pegas(ts, .5), h = halus(ts / .35), s = 1 + (z - 1) * p, px = ada ? -w / 2 + (r[1] + r[3] / 2) * k : 0, py = ada ? -T + TEPI + (r[2] + r[4] / 2) * k : -T / 2, lega = Math.max(0, w * .72 - a * z / 2);
    const ke = [Math.max(-lega, Math.min(lega, px)), Math.max(-T + t * z / 2 + 30, Math.min(batas - t * z / 2 - 14, py))]; g.save(); if (x) g.globalAlpha *= Math.min(1, ts / .12); g.translate(px + (ke[0] - px) * h, py + (ke[1] - py) * h); g.rotate(-.022 * h); g.scale(s, s); const tepi = (x ? 5 : 9) / z * h, sudut = x ? 17 * k : Math.min(16, t / 2.4);
    bayang(() => kotak(-a / 2 - tepi, -t / 2 - tepi, a + tepi * 2, t + tepi * 2, sudut + tepi * .8, '#ffffff')); g.beginPath(); g.roundRect(-a / 2, -t / 2, a, t, sudut); g.clip();
    if (x) { const gelap = /-gelap$/.test(kode); g.translate(-a / 2, -t / 2); g.scale(k, k); KARTU.gambar(x, { gelap, usaha: kode.startsWith('usaha-'), p: halus((ts - .15) / .9), ts, buka: ucapan && ucapan.length ? KARTU.jadwal(x, ucapan, { baca, sebut: SISIPAN.nominal }) : null, gambarIkon: ikon(gelap), baca }); } else { const q = i.width / W; g.drawImage(i, r[1] * q, r[2] * q, rw * q, rh * q, -a / 2, -t / 2, a, t); } g.restore();
  }
  /** Dipanggil sekali saat studio dibuka. Foto yang gagal dimuat tampil sebagai layar kosong, tidak menghentikan studio. */
  async function muat(K) {
    let d; try { const r = await fetch('studio/layar/layar.json', { cache: 'no-cache' }); if (!r.ok) return; d = await r.json(); } catch (e) { return; } dibuat = d.dibuat; katalog = K; await Promise.all(Object.entries(d.ikon || {}).map(async ([n, x]) => { const i = new Image(); i.src = alamat(n, x.v); try { await i.decode(); IKON[n] = { gambar: i, daftar: x.daftar }; } catch (e) { /* ikon aslinya tetap dipakai */ } })); if (document.fonts) await Promise.all([400, 500, 600, 700, 800].map(t => document.fonts.load(`${t} 16px "Plus Jakarta Sans"`))).catch(() => {});
    await Promise.all(Object.entries(d.layar).map(async ([kode, x]) => {
      const id = 'layar-' + kode; STOK.objek[id] = (s, o) => { lukis(kode, o && o.samar ? 9 : o && o.sorot ? o.ts ?? 9 : 0); if (o && o.sorot) sorot(kode, o); }; sorotan.set(kode, x.sorot || {}); K.objek[id] = { nama: 'Layar ' + x.nama[0].toLowerCase() + x.nama.slice(1), alias: [], jenis: 'benda', sumber: 'layar', fungsi: '', berkas: alamat(kode, x.v), sudut: { depan: ['biasa'] }, ciri: 'phone showing the app', judul: x.nama, buku: x.grup, lama: !!x.lama, ...SISIPAN.dariLayar(kode, x.sorot) };
      const i = new Image(); i.src = alamat(kode, x.v); try { await i.decode(); foto.set(kode, i); } catch (e) { /* tampil kosong */ }
    }));
  }
  return { muat, tanggal: () => (dibuat ? new Date(dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '') };
})();
