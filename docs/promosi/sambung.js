// Menyambungkan cerita.js & cerita2.js ke panggung video.html: panjang adegan, gerak bibir, takarir, dan daftar suaranya.
const SPASI = .16; // jeda antarkalimat
/** Semua kalimat yang harus disuarakan: [{ kunci, siapa, ucap }]. */
const naskah = () => Object.entries(CERITA).flatMap(([id, v]) => v.adegan.flatMap((a, i) => a.baris.map((b, j) => ({ kunci: `${id}-${i}-${j}`, ucap: b[1], suara: SUARA[`${b[0]}@${id}`] || SUARA[b[0]] }))));
if (window.SULIH) Object.entries(CERITA).forEach(([id, v]) => {
  VIDEO[id] = v.adegan.map((a, i) => {
    let p = a.awal || .22; const isi = a.baris.map((b, j) => { const s = SULIH[`${id}-${i}-${j}`] || { d: 2, a: '5' }; p += (b[3] && b[3].jeda) || (j ? SPASI : 0); const o = { siapa: b[0], teks: b[1], t0: p, d: s.d, a: s.a, kunci: `${id}-${i}-${j}` }; p += s.d; return o; });
    const kini = t => isi.find(o => t >= o.t0 && t < o.t0 + o.d), d = Math.max(a.min || 0, p + (a.ekor || .35));
    const buat = t => ({ d, mulai: k => isi[k].t0, selesai: k => isi[k].t0 + isi[k].d, bicara: k => { const o = kini(t); return !!o && o.siapa === k; }, mulut: k => { const o = kini(t); return o && o.siapa === k ? Number(o.a[Math.floor((t - o.t0) * FPS)] || 0) / 9 : 0; } });
    return { d, w: a.w || '#000', bunyi: a.bunyi ? a.bunyi(buat(0)) : [], vokal: isi.map(o => [o.t0, o.kunci]), f: t => { a.f(t, buat(t)); const o = isi.find(q => t >= q.t0 - .05 && t < q.t0 + q.d + .12); if (o && !a.polos) takarir(o.teks, jepit(t - o.t0, 0, o.d), o.d); } };
  });
});
const vokalVideo = id => { let a = 0; return VIDEO[id].flatMap(x => { const o = (x.vokal || []).map(([t, k]) => [a + t, k]); a += x.d; return o; }); };
window.CERITA_GAYA = Object.fromEntries(Object.entries(CERITA).map(([id, v]) => [id, v.gaya]));
