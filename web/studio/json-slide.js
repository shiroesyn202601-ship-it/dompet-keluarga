// JSON lengkap konten gambar: tiap unsur dengan letak, ukuran, warna, dan putarannya. Urutan di "unsur" adalah lapisannya: yang pertama paling belakang.
const JSONSLIDE = (() => {
  const WARNA = /^#[0-9a-f]{6}$/i, bulat = v => Math.round(v * 10) / 10;
  const satu = s => ({ latar: { ...s.latar }, unsur: s.unsur.map(({ id, asal, ...u }) => Object.fromEntries(Object.entries(u).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, typeof v === 'number' && !['pudar', 'jarak', 'lirik', 'ekor', 'geser'].includes(k) ? bulat(v) : v]))) });
  /** Satu unsur per baris, supaya mudah dibaca dan diubah. */
  const tulisSatu = s => { const j = satu(s); return `{\n  "latar": ${JSON.stringify(j.latar)},\n  "unsur": [${j.unsur.map(u => '\n    ' + JSON.stringify(u)).join(',')}\n  ]\n}`; };
  const tulis = (nama, isi) => `{\n"judul": ${JSON.stringify(nama)},\n"uk": "${isi.uk}",\n"tema": "${isi.tema || 'toska'}",\n"teks": ${JSON.stringify(isi.teks || '')},\n"tagar": ${JSON.stringify(BANTU.tagar(isi.tagar))},\n"slide": [\n${isi.slide.map(tulisSatu).join(',\n')}\n]\n}`;
  /** Satu slide dari JSON → slide yang aman dipakai. Yang salah dijelaskan dengan letaknya. */
  function bacaSatu(s, K, di = 'Slide') {
    const U = SUSUN, tolak = p => { throw Error(`${di}: ${p}`); }, warna = (v, n, tanpa) => { if (v === undefined || v === '') return undefined; if (WARNA.test(v) || (tanpa && v === 'tanpa')) return v; return tolak(`${n} "${v}" bukan warna. Tulis seperti "#0e7c86".`); }, angka = (v, n, a, b, awal) => { if (v === undefined) return awal; if (typeof v !== 'number' || !Number.isFinite(v)) return tolak(`${n} harus angka.`); return Math.max(a, Math.min(b, v)); }, ada = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
    if (!s || typeof s !== 'object' || !Array.isArray(s.unsur)) tolak('tidak punya "unsur".'); const l = s.latar || {}, latar = {};
    if (l.id && l.id !== 'polos') { if (!ada(K.latar, l.id)) tolak(`latar "${l.id}" tidak ada di Pustaka.`); latar.id = l.id; latar.waktu = K.latar[l.id].waktu.includes(l.waktu) ? l.waktu : K.latar[l.id].waktu[0]; } else if (l.gambar) { if (!U.foto.has(l.gambar)) tolak(`foto dengan kode "${l.gambar}" tidak ada di Unggahan.`); latar.gambar = l.gambar; } else { latar.warna = warna(l.warna, 'warna latar') || '#0e7c86'; if (l.warna2) latar.warna2 = warna(l.warna2, 'warna2 latar'); }
    if (l.redup) latar.redup = angka(l.redup, 'redup', 0, 1); if (l.geser !== undefined) latar.geser = angka(l.geser, 'geser', 0, 1);
    const unsur = s.unsur.map((u, i) => {
      const n = `unsur ke-${i + 1}`; if (!u || typeof u !== 'object') tolak(`${n} kosong.`); const h = { id: U.no(), jenis: u.jenis }, isi = (k, a, b, awal) => { const v = angka(u[k], `${k} di ${n}`, a, b, awal); if (v !== undefined) h[k] = v; }, w1 = (k, tanpa) => { const v = warna(u[k], `${k} di ${n}`, tanpa); if (v) h[k] = v; }, pilih = (k, daftar, awal) => { if (u[k] === undefined) { if (awal !== undefined) h[k] = awal; return; } if (!ada(daftar, u[k])) tolak(`${k} "${u[k]}" di ${n} tidak dikenal. Pilihannya: ${Object.keys(daftar).slice(0, 20).join(', ')}.`); h[k] = u[k]; };
      isi('x', -4000, 5000, 100); isi('y', -4000, 6000, 100); isi('w', 1, 6000, 400);
      if (u.jenis === 'teks') { h.teks = String(u.teks ?? '').slice(0, 3000); pilih('huruf', U.HURUF, 'judul'); isi('px', 8, 900, 60); h.tebal = !!u.tebal; h.miring = !!u.miring; h.warna = warna(u.warna, `warna di ${n}`) || U.TINTA; pilih('rata', { left: 1, center: 1, right: 1 }, 'left'); isi('jarak', .6, 3, 1.1); w1('latar'); pilih('efek', { bayang: 1, tepi: 1 }); w1('warnaTepi'); if ([1, 2].includes(u.peran)) h.peran = u.peran; h.h = U.tinggiTeks(h); }
      else if (u.jenis === 'bentuk') { pilih('bentuk', U.BENTUK, 'kotak'); isi('h', 1, 6000, h.w); h.warna = warna(u.warna, `warna di ${n}`, true) || U.TOSKA; w1('tepi'); isi('tebalTepi', 0, 200); isi('sudut', 0, 2000); isi('ekor', 0, 1); if (u.bayang) h.bayang = true; }
      else if (u.jenis === 'objek') { if (!ada(K.objek, u.objek)) tolak(`"${u.objek}" di ${n} tidak ada di Pustaka atau Unggahan.`); const o = K.objek[u.objek], b = U.bingkai(u.objek); h.objek = u.objek; h.sudut = o.sudut[u.sudut] ? u.sudut : 'depan'; h.rasa = (o.sudut[h.sudut] || []).includes(u.rasa) ? u.rasa : 'biasa'; pilih('tangan', U.TANGAN, 'ikut'); if (u.gerak) { pilih('gerak', GERAKAN.NAMA); if (!GERAKAN.bisa(u.objek, u.gerak)) delete h.gerak; } isi('lirik', -1, 1, 0); h.h = h.w * b[3] / b[2]; }
      else if (u.jenis === 'gambar') { const f = U.foto.get(u.gambar); if (!f) tolak(`foto dengan kode "${u.gambar}" di ${n} tidak ada di Unggahan.`); h.gambar = u.gambar; isi('h', 1, 6000, h.w * f.height / f.width); isi('sudut', 0, 2000); isi('geser', 0, 1); }
      else tolak(`jenis "${u.jenis}" di ${n} tidak dikenal. Pilihannya: teks, bentuk, objek, gambar.`);
      isi('putar', -360, 360); isi('pudar', 0, 1); if (u.balik) h.balik = true; if (u.kunci) h.kunci = true; if (u.grup) h.grup = String(u.grup).slice(0, 20); return h;
    }); return { latar, unsur };
  }
  const urai = s => { try { return JSON.parse(String(s).replace(/^\uFEFF/, '').replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '')); } catch (e) { const m = /position (\d+)/.exec(e.message), b = m ? String(s).slice(0, +m[1]).split('\n').length : 0; throw Error(`JSON-nya belum benar${b ? `, periksa sekitar baris ${b}` : ''}. Biasanya kurang koma, tanda kutip, atau kurung.`); } };
  const lengkap = j => !!j && Array.isArray(j.slide) && j.slide.some(s => s && Array.isArray(s.unsur));
  /** Konten lengkap { judul, uk, tema, teks, tagar, slide } → { judul, isi }. */
  const baca = (j, K) => ({ judul: String(j.judul || 'Gambar baru').slice(0, 80), isi: { uk: SUSUN.UK[j.uk] ? j.uk : 'feed', tema: SUSUN.TEMA[j.tema] ? j.tema : 'toska', teks: String(j.teks || ''), tagar: BANTU.tagar(j.tagar), slide: j.slide.slice(0, 40).map((s, i) => bacaSatu(s, K, 'Slide ' + (i + 1))) } });
  return { tulis, tulisSatu, baca, bacaSatu, urai, lengkap };
})();
