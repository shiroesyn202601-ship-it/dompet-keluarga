// Pengolah suara studio konten: memotong rekaman per kalimat, merapikan jeda, mempercepat tanpa mengubah nada, dan mencampur dengan musik serta efek.
// Semua bekerja dengan Float32Array mono 48 kHz. Dipakai studio.js dan docs/promosi/studio/uji-suara.js.
const SUARA_ALAT = (() => {
  const SR = 48000, H = 480; // satu bingkai = 10 md
  const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
  const bingkai = (x, h = H) => Array.from({ length: Math.ceil(x.length / h) }, (_, i) => rms(x, i * h, Math.min(x.length, (i + 1) * h)));
  const persen = (r, p) => { const s = Float64Array.from(r).sort(); return s[Math.min(s.length - 1, Math.floor(s.length * p))] || 0; };
  const gabung = q => { const o = new Float32Array(q.reduce((a, x) => a + x.length, 0)); let i = 0; q.forEach(x => { o.set(x, i); i += x.length; }); return o; };

  /**
   * Rekaman berisi beberapa kalimat dibelah di jeda antarkalimat. Letaknya dipilih dari panjang jeda, tanda baca (jeda yang wajar di dalam kalimat),
   * dan panjang ucapan yang sebanding dengan panjang kalimatnya. Hasil: daftar rekaman, atau null kalau ada pilihan lain yang hampir sama baiknya.
   */
  const potong = (x, ucap) => potongKalimat(x, ucap) || potongKlausa(x, ucap);
  function potongKalimat(x, ucap) {
    const r = bingkai(x), batas = .03 * persen(r, .95), ada = r.flatMap((v, i) => (v > batas ? [i] : [])), N = ucap.length; if (!ada.length) return null;
    let belah = [[ada[0], ada[0] + 1]]; ada.slice(1).forEach(i => { const q = belah[belah.length - 1]; if (i - q[1] > 12) belah.push([i, i + 1]); else q[1] = i + 1; }); belah = belah.filter(q => q[1] - q[0] > 6); const B = belah.length; if (B < N || !B) return null;
    const huruf = ucap.map(s => { const z = s.replace(/<[^>]*>/g, ''); return z.replace(/[^\p{L}\p{N}]/gu, '').length + 4 * (z.match(/\d/g) || []).length + 2; }), koma = ucap.map(s => (s.trim().replace(/[.!?…,:;"”]+$/, '').match(/[.!?…,:;]+/g) || []).length), jumlahHuruf = huruf.reduce((p, q) => p + q, 0), bunyi = [0]; belah.forEach(([p, q]) => bunyi.push(bunyi[bunyi.length - 1] + q - p)); const laju = bunyi[B] / jumlahHuruf;
    const jeda = i => Math.min(belah[i][0] - belah[i - 1][1], 140) / 100, cocok = (k, i, j) => { const n = j - i - 1; let v = -2.2 * Math.abs(Math.log((bunyi[j] - bunyi[i]) / (huruf[k] * laju))) - .5 * Math.max(0, n - koma[k]); for (let z = i + 1; z < j; z++) v -= jeda(z) * .8; return v; };
    // Dua susunan terbaik untuk tiap (kalimat, belahan)
    let kini = [[{ v: 0, p: [0] }]]; for (let k = 0; k < N; k++) { const baru = []; for (let j = k + 1; j <= B - (N - k - 1); j++) { const c = []; for (let i = k; i < j; i++) (kini[i] || []).forEach(s => c.push({ v: s.v + cocok(k, i, j) + (i ? jeda(i) : 0), p: [...s.p, j] })); baru[j] = c.sort((p, q) => q.v - p.v).slice(0, 2); } kini = baru; }
    const [satu, dua] = kini[B] || []; if (!satu || (dua && satu.v - dua.v < .6)) return null;
    if (ucap.some((_, k) => { const z = (bunyi[satu.p[k + 1]] - bunyi[satu.p[k]]) / (huruf[k] * laju); return N > 1 ? z < .45 || z > 2.2 : false; })) return null;
    return ucap.map((_, k) => x.slice(Math.max(0, belah[satu.p[k]][0] - 4) * H, (belah[satu.p[k + 1] - 1][1] + 8) * H));
  }
  /** Pendapat kedua kalau cara di atas ragu: yang dicocokkan tiap anak kalimat (dipecah di tanda baca), jadi jeda sesudah "Oh." tidak dikira pergantian kalimat. */
  function potongKlausa(x, ucap) {
    const r = bingkai(x), batas = .03 * persen(r, .95), ada = r.flatMap((v, i) => (v > batas ? [i] : [])), N = ucap.length; if (!ada.length) return null;
    let belah = [[ada[0], ada[0] + 1]]; ada.slice(1).forEach(i => { const q = belah[belah.length - 1]; if (i - q[1] > 12) belah.push([i, i + 1]); else q[1] = i + 1; }); belah = belah.filter(q => q[1] - q[0] > 6); const B = belah.length; if (B < N || !B) return null;
    // Anak kalimat: dipecah di tiap tanda baca. akhir = kalimat ke berapa yang selesai di sini, atau -1
    const klausa = ucap.flatMap((s, k) => { const q = s.replace(/<[^>]*>/g, '').split(/(?<=[.!?…,:;]+)\s+/).map(z => ({ n: z.replace(/[^\p{L}\p{N}]/gu, '').length + 4 * (z.match(/\d/g) || []).length, berat: /[.!?…]["”]?$/.test(z) ? 1 : 0 })).filter(z => z.n); if (!q.length) q.push({ n: 1, berat: 1 }); return q.map((z, i) => ({ ...z, akhir: i === q.length - 1 ? k : -1 })); }), K = klausa.length;
    const jumlahHuruf = klausa.reduce((a, z) => a + z.n + 1.5, 0), bunyi = [0], huruf = [0]; belah.forEach(([p, q]) => bunyi.push(bunyi[bunyi.length - 1] + q - p)); klausa.forEach(z => huruf.push(huruf[huruf.length - 1] + z.n + 1.5)); const laju = bunyi[B] / jumlahHuruf;
    const jeda = i => Math.min(belah[i][0] - belah[i - 1][1], 200) / 100;
    // Dua susunan terbaik untuk tiap (anak kalimat, belahan): a anak kalimat diucapkan dalam b belahan
    const kini = Array.from({ length: K + 1 }, () => Array.from({ length: B + 1 }, () => [])); kini[0][0] = [{ v: 0, p: [0] }];
    for (let c = 1; c <= K; c++) for (let j = 1; j <= B; j++) {
      const calon = []; for (let a = 1; a <= 5 && a <= c; a++) { if (a > 1 && klausa[c - a].akhir >= 0) break; /* jeda antarkalimat selalu ada */
        for (let b = 1; b <= (a > 1 ? 1 : 4) && b <= j; b++) { const lalu = kini[c - a][j - b]; if (!lalu.length) continue; const harap = (huruf[c] - huruf[c - a]) * laju, nyata = bunyi[j] - bunyi[j - b], beda = Math.log(nyata / harap), lebar = .22 + .9 / Math.sqrt(harap / laju); let v = -.5 * (beda / lebar) ** 2;
          for (let z = c - a; z < c - 1; z++) v -= klausa[z].berat ? 1.6 : .5; for (let z = j - b + 1; z < j; z++) v -= .9 + 2.2 * jeda(z);
          if (j < B) { const g = jeda(j), k = klausa[c - 1]; v += k.akhir >= 0 ? 1.6 * Math.log(Math.max(.05, g) / .5) + .8 : k.berat ? -.5 * Math.max(0, g - .7) : -1.4 * Math.max(0, g - .35); }
          lalu.forEach(s => calon.push({ v: s.v + v, p: klausa[c - 1].akhir >= 0 ? [...s.p, j] : s.p })); } }
      calon.sort((p, q) => q.v - p.v); const q = calon.slice(0, 1), lain = calon.find(s => q.length && s.p.join() !== q[0].p.join()); if (lain) q.push(lain); kini[c][j] = q;
    }
    const [satu, dua] = kini[K][B]; if (!satu) return null; if (dua && satu.v - dua.v < 2.4) return null; /* di bawah ini pernah meleset di rekaman uji */
    return ucap.map((_, k) => x.slice(Math.max(0, belah[satu.p[k]][0] - 4) * H, (belah[satu.p[k + 1] - 1][1] + 8) * H));
  }
  /** Kerasnya disamakan untuk semua tokoh. */
  function ratakan(x) { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); let s = 0, n = 0; for (const v of x) if (Math.abs(v) > .05 * p) { s += v * v; n++; } const k = p ? .154 / Math.sqrt(s / n) : 0; return x.map(v => Math.tanh(v * k)); }
  /** Dipercepat atau diperlambat tanpa mengubah nada (WSOLA). */
  function regang(x, laju) {
    if (Math.abs(laju - 1) < .01 || x.length < 5000) return x; const W = 1440, S = W / 2, C = 420, n = Math.floor((x.length / laju - W) / S), o = new Float32Array(Math.max(W, (n + 1) * S + W)), jendela = Float32Array.from({ length: W }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / W));
    for (let i = 0; i < S; i++) o[i] = x[i]; let lama = 0; // paruh pertama utuh
    for (let k = 0; k <= n; k++) {
      const ideal = Math.round(k * S * laju), lanjut = lama + S; let p = ideal;
      if (k) { let besar = -Infinity; for (let d = -C; d <= C; d += 6) { const q = ideal + d; if (q < 0 || q + W > x.length || lanjut + S > x.length) continue; let a = 0, e = 1e-6; for (let i = 0; i < S; i += 6) { a += x[lanjut + i] * x[q + i]; e += x[q + i] * x[q + i]; } const v = a / Math.sqrt(e); if (v > besar) { besar = v; p = q; } } }
      for (let i = k ? 0 : S; i < W && p + i < x.length; i++) o[k * S + i] += x[p + i] * jendela[i]; lama = p;
    }
    return o.subarray(0, Math.min(o.length, Math.round(x.length / laju)));
  }
  /** Jeda yang lebih panjang dari 'jeda' detik dipendekkan jadi segitu, ujungnya dipangkas, lalu dipercepat. 0,24 membuat koma dan titik terdengar sama, jadi rekaman baru memakai 0,5 (lihat jedaRekaman). Hasil: { x, d, a } dengan a = gerak bibir 0-9 per bingkai video. */
  function rapi(asal, laju, jeda = .24) {
    const M = Math.round(jeda * 50), batas = jeda > .24 ? 2 * M : 30;
    const r = bingkai(asal), ada = r.flatMap((v, i) => (v > .0126 ? [i] : [])), q = []; if (!ada.length) return { x: asal, d: asal.length / SR, a: '0' }; let kini = Math.max(0, ada[0] - 3); const akhir = Math.min(r.length, ada[ada.length - 1] + 8);
    ada.slice(1).forEach((b, i) => { if (b - ada[i] > batas) { q.push(asal.slice(kini * H, (ada[i] + M) * H)); kini = b - M; } }); q.push(asal.slice(kini * H, akhir * H));
    q.forEach((z, i) => { for (let k = 0; k < 240; k++) { if (i) z[k] *= k / 240; if (i < q.length - 1) z[z.length - 1 - k] *= k / 240; } });
    const x = regang(gabung(q), laju), v = bingkai(x, 1600), h = v.map((z, i) => .2 * (v[i - 1] ?? z) + .6 * z + .2 * (v[i + 1] ?? z)), p = persen(h, .92) || 1;
    return { x, d: x.length / SR, a: h.map(z => Math.min(9, Math.floor(z / p * 9))).join('') };
  }
  /** Rekaman lama tetap memakai jeda lama, supaya lama adegan dan potongan suara di video yang sudah jadi tidak bergeser. */
  const jedaRekaman = x => ((x.dibuat || 0) >= 1798894087000 ? .5 : .24);
  /** Kerasnya menurut telinga (LUFS, BS.1770, mono di dua kanal). */
  function lufs(x) {
    const saring = (x, b, a) => { const o = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b[0] * v + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; o[i] = y; } return o; };
    const k = saring(saring(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, .73248077421585]), [1, -2, 1], [-1.99004745483398, .99007225036621]), B = .4 * SR, q = []; for (let i = 0; i + B <= k.length; i += B / 4) q.push(2 * rms(k, i, i + B) ** 2);
    const L = z => -.691 + 10 * Math.log10(z || 1e-12), rata = z => z.reduce((a, v) => a + v, 0) / (z.length || 1), satu = q.filter(z => L(z) > -70), batas = L(rata(satu)) - 10; return L(rata(satu.filter(z => L(z) > batas)));
  }
  /**
   * Campuran akhir. vokal & efek: [[detik, rekaman]], musik: satu putaran (atau null), kuat: 1 = biasa.
   * Musik mengecil sendiri di bawah suara tokoh. Hasil akhirnya sekitar -14 LUFS, puncak di bawah -1,5 dB.
   */
  function campur({ durasi, vokal = [], efek = [], musik, kuat = 1 }) {
    const N = Math.round(durasi * SR), s = new Float32Array(N), e = new Float32Array(N), tahan = new Float32Array(Math.ceil(N / H) + 1), taruh = (ke, t, x, v = 1) => { for (let i = Math.max(0, Math.round(t * SR)), j = 0; i < N && j < x.length; i++, j++) ke[i] += x[j] * v; };
    vokal.forEach(([t, x]) => { taruh(s, t, x); for (let i = Math.max(0, Math.floor((t - .12) * 100)); i < Math.min(tahan.length, (t + .1) * 100 + x.length / H); i++) tahan[i] = 1; }); efek.forEach(([t, x]) => taruh(e, t, x));
    const lembut = tahan.map((_, i) => { let a = 0; for (let k = -8; k <= 8; k++) a += tahan[Math.max(0, Math.min(tahan.length - 1, i + k))]; return a / 17; }), o = new Float32Array(N), adaSuara = vokal.length > 0;
    for (let i = 0; i < N; i++) { const p = i / H, a = Math.floor(p), z = lembut[a] + (lembut[a + 1] - lembut[a]) * (p - a), m = musik ? musik[i % musik.length] * kuat : 0; o[i] = Math.tanh(adaSuara ? s[i] * 1.15 + m * (1 - .68 * z) + e[i] * .42 * (1 - .35 * z) : (m * 2 + e[i] * .6) * 1.1) * Math.min(1, (durasi - i / SR) / .8); }
    const l = lufs(o), k = l > -60 ? 10 ** ((-14 - l) / 20) : 1, C = .84; for (let i = 0; i < N; i++) { const v = o[i] * k, b = Math.abs(v); o[i] = b > .6 ? Math.sign(v) * (.6 + (C - .6) * Math.tanh((b - .6) / (C - .6))) : v; } return o;
  }
  /** Kalimat dikemas supaya hemat jatah: paling banyak 6 kalimat dan dua suara dalam satu permintaan. */
  function kemas(baris, isi = 6) {
    const per = {}; baris.forEach(b => (per[b.suara] = per[b.suara] || []).push(b)); const ikat = Object.values(per).flatMap(q => Array.from({ length: Math.ceil(q.length / isi) }, (_, i) => q.slice(i * isi, (i + 1) * isi))).sort((a, b) => b.length - a.length), hasil = [];
    while (ikat.length) { const q = ikat.shift(), k = ikat.findIndex(z => q.length + z.length <= isi && z[0].suara !== q[0].suara); hasil.push(k < 0 ? q : [...q, ...ikat.splice(k, 1)[0]]); } return hasil;
  }
  /** Lama bagian sebelum orangnya benar-benar bicara (hening, desis, atau napas), dalam detik. Ucapan: minimal 6 dari 8 bingkai terdengar jelas dibanding suara utamanya. */
  function jedaAwal(x) {
    const r = bingkai(x), b = .14 * persen(r, .92), i = r.findIndex((_, k) => r[k] > b && r.slice(k, k + 8).filter(v => v > b).length >= 6); return Math.max(0, i * H / SR - .06);
  }
  /** Potongan dari detik a sampai b, ujungnya dihaluskan supaya tidak berbunyi klik. */
  function potongan(x, a, b) { const o = x.slice(Math.round(a * SR), Math.round(b * SR)), n = Math.min(240, o.length >> 1); for (let i = 0; i < n; i++) { o[i] *= i / n; o[o.length - 1 - i] *= i / n; } return o; }
  /** Berkas WAV 16 bit untuk diunduh. */
  function wav(x) {
    const b = new DataView(new ArrayBuffer(44 + x.length * 2)), t = (i, s) => [...s].forEach((c, k) => b.setUint8(i + k, c.charCodeAt(0))); t(0, 'RIFF'); b.setUint32(4, 36 + x.length * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, SR, true); b.setUint32(28, SR * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Blob([b.buffer], { type: 'audio/wav' });
  }
  return { SR, potong, ratakan, regang, rapi, jedaRekaman, lufs, campur, kemas, wav, jedaAwal, potongan };
})();
if (typeof module !== 'undefined') module.exports = SUARA_ALAT;
