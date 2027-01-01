/**
 * Penyunting naskah video: permintaan AI kedua dengan perintah pendek, khusus menguji logika ceritanya.
 * Perintah penulisan cerita panjangnya puluhan ribu huruf, dan model cadangan Gemini sering lupa separuhnya: angkanya bertabrakan, akhirnya membantah awalnya,
 * atau aplikasinya disebut bisa hal yang tidak bisa. Di sini naskah yang sudah jadi dibaca ulang seperti penonton, lalu dialognya ditulis ulang di susunan adegan yang sama.
 * Hasilnya hanya dipakai kalau utuh dan tidak lebih lemah daripada naskah sebelumnya (pasang → null kalau tidak layak).
 */
const NASKAH = (() => {
  const S = { type: 'string' }, O = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required }), D = items => ({ type: 'array', items }), SOROT = ['sorot', 'sorot_nama', 'sorot_ket', 'sorot_angka', 'sorot_dari', 'sorot_ikon', 'sorot_daftar'], BENDA = 2;
  const skema = (P, closing) => O({ temuan: D(S), benang: O({ masalah: S, penyebab: S, uang: S, yang_baru_diketahui: S, petunjuk: S, kenapa_akhirnya_mungkin: S, akhir: S }), adegan: D(O({ teks_layar: S, benda: D(S), dialog: D(O({ siapa: S, ucap: S, intonasi: S, emosi: { type: 'string', enum: P.EMOSI }, ...Object.fromEntries(SOROT.map(k => [k, S])) }, ['siapa', 'ucap', 'intonasi', 'emosi'])) }, ['teks_layar', 'dialog'])), caption: S, ...(closing && { closing }) });
  const daftar = v => (Array.isArray(v) ? v : []).filter(Boolean), pakai = o => (typeof o === 'string' ? o : o.pakai), teks = a => daftar(a.teks_layar).map(t => (typeof t === 'string' ? t : t.teks) || '')[0] || '', hidup = (K, id) => ['orang', 'hewan', 'benda_hidup'].includes((K.objek[id] || {}).jenis), kata = s => String(s || '').split(/\s+/).filter(Boolean).length;
  const jumlahKata = j => daftar(j.adegan).reduce((n, a) => n + daftar(a.dialog).reduce((m, d) => m + kata(d.ucap), 0), 0), layarDi = a => daftar(a.objek).map(pakai).find(id => String(id || '').startsWith('layar-')) || '', nama = (K, id) => (id === 'narator' ? 'Narator' : (K.objek[id] || {}).nama || id);
  const pemain = (K, j) => [...new Set(daftar(j.adegan).flatMap(a => [...daftar(a.objek).map(pakai), ...daftar(a.dialog).map(d => d.siapa)]))].filter(id => hidup(K, id));
  /**
   * o: { ide, lemah: [kelemahan yang sudah ketahuan], layar: keterangan layar dari SISIPAN.infoLayar, atau kosong, terbaca(a, d): isi kartunya, closing: bentuk closing yang diminta, PD: buku panduan }.
   */
  function perintah(K, j, { ide = '', lemah = [], layar = '', terbaca = () => '', closing = '', PD }) {
    const q = daftar(j.adegan), main = pemain(K, j), sifat = PD.urai('tokoh'), hubungan = PD.semuaHubungan().filter(x => main.includes(x[0]) && main.includes(x[1])), n = jumlahKata(j);
    const siapa = id => { const o = K.objek[id], f = o.profil || {}, p = f.pakaian, r = p ? [p.kepala, p.atasan, p.bawahan, p.aksesori].filter(Boolean).join('; ') : f.rupa, data = PD.data(id, o.jenis === 'orang').map(x => x[1]).filter(Boolean).slice(0, 3).join(', '); return `- ${id} (${o.nama}): ${sifat[id] || ''}${data ? ` Data: ${data}.` : ''}${r ? ` Terlihat memakai: ${r}.` : ''}`; };
    const adegan = q.map((a, i) => { const l = layarDi(a), t = a.latar || {}, tempat = (K.latar[t.id] || {}).nama || 'polos', ob = daftar(a.objek).map(pakai); return `Adegan ${i + 1}. ${l ? 'LAYAR APLIKASI (HP besar, tokohnya hanya terdengar)' : `Tempat: ${tempat}, ${t.waktu || 'siang'}. Terlihat: ${ob.map(id => `${id}${hidup(K, id) ? '' : ' (benda)'}`).join(', ') || 'kosong'}`}. Teks layar: "${teks(a)}"
${daftar(a.dialog).map(d => `  ${d.siapa}: ${d.ucap}${l && d.sorot ? `\n     [kartu "${d.sorot}" membesar, terbaca: ${terbaca(a, d)}]` : ''}`).join('\n')}`; }).join('\n');
    return `Anda penyunting naskah video kartun pendek yang sangat teliti. Baca naskah di bawah seperti penonton yang baru pertama kali menonton, cari semua yang janggal, lalu tulis ulang dialognya sampai masuk akal, lucu, dan enak didengar.

Ide dari pengguna, pokoknya wajib tetap terasa: ${String(ide).slice(0, 900) || j.cerita || j.judul}
Judul: ${j.judul}

NASKAH:
${adegan}

TOKOH:
${main.map(siapa).join('\n')}
${main.length > 1 && !hubungan.length ? 'Hubungan: mereka bukan keluarga, jadi jangan memanggil seperti orang tua dan anak.\n' : ''}${hubungan.length ? `Hubungan: ${hubungan.map(([a, b, ab]) => `${nama(K, a)} adalah ${ab} bagi ${nama(K, b)}`).join('; ')}.\n` : ''}${layar ? `
LAYAR APLIKASI DOMPET KELUARGA YANG DIPERLIHATKAN:
${layar}
` : ''}${lemah.length ? `
SUDAH KETAHUAN SALAH, wajib dibereskan:
${lemah.map(x => '- ' + x).join('\n')}
` : ''}
UJI SATU PER SATU, lalu perbaiki yang gagal:
1. Sebab akibat. Masalahnya apa, penyebabnya satu, dan akhirnya akibat dari kejadian itu. Urutan waktunya jelas: yang baru terjadi tidak disebut "kemarin". Akhir cerita tidak membantah awalnya. Yang tadinya kosong, kurang, atau habis tidak tiba-tiba cukup, aman, atau lunas.
2. Uang. Catat semua angka di "benang.uang" sebagai hitungan, misalnya "batas 300 ribu, terpakai 340 ribu, lewat 40 ribu". Semua ucapan, teks layar, dan kartu harus cocok dengan hitungan itu. Satu hal hanya punya satu angka. Yang terpakai, batasnya, dan lewatnya adalah tiga angka berbeda, jadi jangan tertukar: terpakai 340 ribu dari batas 300 ribu berarti "lewat 40 ribu", bukan "jajannya 40 ribu". Jumlah beberapa barang harus sama dengan totalnya, dan harganya wajar di Indonesia (kopi warung 5 ribu, kopi kafe 25 ribu, bakso 20 ribu). Yang memesan paling mahal bagiannya paling besar, dan patungan rata berarti bagiannya sama. Kalau angka di naskah atau di idenya sendiri tidak masuk akal, ganti angkanya beserta semua kalimat yang menyebutnya.
3. Aplikasi${layar ? '' : ' (kalau disebut)'}. Aplikasi hanya mencatat, menjumlahkan, dan memperlihatkan. Ia tidak menambah uang, tidak memberi jatah, tidak membayar, tidak menagih, dan tidak mengirim apa pun ke orang lain. Yang terlihat di sana sudah dicatat tokohnya sebelumnya; kalau tokohnya baru mulai mencatat, biarkan ia mencatat dulu.
4. Yang baru diketahui. Ada satu kenyataan yang baru ketahuan dari layar aplikasi dan membalik dugaan tokohnya. Kenyataan itu harus terbaca dari kartunya dan diucapkan tokohnya secara lengkap, bukan sekadar "ternyata salah". Kenyataan atau angka itu belum boleh diucapkan atau ditulis di teks layar sebelum adegan layarnya. Tulis di "benang.yang_baru_diketahui".
5. Saling menjawab. Tiap ucapan menanggapi ucapan sebelumnya, diucapkan orang yang memang tahu hal itu, dan sikapnya tidak berubah tanpa alasan. Dua tokohnya sama-sama punya kemauan, dan tiap adegan mengubah keadaan; permintaan atau janji yang sama tidak diulang. Tiap adegan selain yang terakhir berisi minimal dua ucapan dari dua orang, termasuk adegan layar aplikasi.
6. Akhir. Ucapan terakhir membuat orang tertawa atau kaget karena petunjuknya sudah ada, misalnya pelakunya ketahuan atau tokohnya termakan ucapannya sendiri. Bukan pujian untuk aplikasinya, bukan rasa lega, bukan pertanyaan kepada penonton, bukan nasihat, bukan slogan, bukan kesimpulan, bukan kalimat yang sudah pernah diucapkan, dan paling banyak 12 kata.
7. Pembuka. Ucapan pertama paling banyak 10 kata, menyebut masalah yang sudah terjadi dengan barang atau angkanya.
8. Bahasa. Seperti orang Indonesia mengobrol di rumah: kalimat lengkap, diawali huruf besar, memakai tanda baca, tanpa kata pengisi dan tanpa bahasa brosur. Tokohnya tidak memuji atau menerangkan aplikasinya; mereka bereaksi pada isi yang terlihat. Baca keras-keras; kalau tidak ada orang yang akan berkata begitu, ganti. Panggilan dan nama diucapkan utuh. Salah: "Gunakan aplikasi agar pengeluaran lebih tertata." Benar: "Coba lihat, jajanmu sudah lewat empat puluh ribu."
9. Gambar. Jangan menyebut pakaian, tempat, atau waktu yang berbeda dari keterangan adegannya. Barang yang jadi pokok cerita ditulis kodenya di "benda" adegan itu, paling banyak ${BENDA}, supaya terlihat.
10. Teks layar. Paling banyak 5 kata, menambah informasi atau lelucon, tidak mengulang ucapan dan tidak membocorkan jawaban. Di adegan terakhir berupa pertanyaan untuk penonton, paling banyak 7 kata, diakhiri tanda tanya.
11. Pengeluaran wajib seperti kos, listrik, sekolah, obat, cicilan, popok, dan susu anak tidak disebut boros atau kalap.${layar ? `
12. Kartu. Yang diucapkan saat kartu membesar harus sama dengan yang terbaca di kartu: nama, angka, sudah atau belum, sisa atau lewat. Warna merah hanya kalau sudah lewat batas; pas habis dan hampir habis berwarna kuning. Isi kartunya boleh Anda ganti lewat kolom "sorot_..." sesuai keterangan layar di atas; isi lagi semua kolomnya, termasuk yang tidak berubah.
13. Nama "Dompet Keluarga" diucapkan tepat satu kali, di adegan layar aplikasi, dengan kalimat sehari-hari.` : ''}

KODE BENDA yang boleh dipakai di "benda": ${Object.entries(K.objek).filter(([id, o]) => !hidup(K, id) && o.sumber === 'kode').map(([id]) => id).join(', ')}

Balas hanya dengan JSON:
- "temuan": hasil uji naskah lama, satu butir untuk tiap nomor uji di atas dan berurutan. Tulis "1. lolos" atau "1. gagal: ..." dengan mengutip kalimat yang janggal. Jangan meluluskan yang belum Anda hitung atau bandingkan.
- "benang": masalah, penyebab, uang (uang di tangan, harga, lalu sisanya), yang_baru_diketahui, petunjuk (kutip kalimat di awal yang sudah mengisyaratkan akhirnya), kenapa_akhirnya_mungkin (dari mana uangnya, atau kenapa tokohnya berubah sikap), dan akhir menurut naskah baru. Kalau petunjuknya tidak ada atau akhirnya tidak mungkin, ganti akhirnya.
- "adegan": tepat ${q.length} adegan dengan urutan, tempat, dan tokoh yang sama seperti di atas. Tiap "dialog" berisi siapa (kode tokoh yang terlihat di adegan itu, atau tokoh lain dari cerita untuk adegan layar), ucap, intonasi, dan emosi. Kolom "sorot" hanya dipakai di adegan layar.
- Seluruh ucapan berjumlah sekitar ${n} kata, jangan kurang dari ${Math.round(n * .96)} dan jangan lebih dari ${Math.round(n * 1.15)}.
- "caption": caption postingan yang cocok dengan naskah baru, tanpa hashtag. Kalimat pertamanya memancing, isinya tidak menggurui, diakhiri satu pertanyaan${layar ? ', menyebut Dompet Keluarga satu kali dan tautannya ada di bio' : ''}. Baris terakhirnya: (Cerita rekaan. Suaranya dibuat dengan AI.)${closing ? `\n- "closing": ${closing}` : ''}
Kejadian dan tokohnya tetap, tetapi jangan ragu menulis ulang kalimat yang kaku atau janggal. Kalimat yang sudah bagus dipertahankan.`;
  }
  /** Memasang dialog baru ke salinan naskah lama. null kalau jawabannya tidak utuh, supaya naskah lama yang dipakai. */
  function pasang(K, P, j, jawab, iklan) {
    const disebut = (id, a) => { const o = K.objek[id]; if (!o) return false; const s = [...daftar(a.dialog), ...daftar(jawab.adegan).flatMap(x => daftar(x.dialog))].map(d => d.ucap).join(' ').toLowerCase(); return [id.replace(/-/g, ' '), id.split('-')[0], o.nama, ...(o.alias || [])].some(x => x && x.length > 2 && new RegExp(`\\b${x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '.')}`, 'u').test(s)); }; // hanya benda yang dibicarakan di cerita ini, supaya gambarnya tidak dipenuhi hiasan

    const q = daftar(j.adegan), baru = jawab && daftar(jawab.adegan), main = new Set(pemain(K, j)), t = v => String(v || '').replace(/\s+/g, ' ').trim(); if (!baru || baru.length !== q.length) return null; const h = structuredClone(j); let sah = true;
    h.adegan.forEach((a, i) => {
      const b = baru[i] || {}, l = layarDi(a), ada = daftar(a.objek).map(pakai), d = daftar(b.dialog).map(x => ({ ...x, siapa: t(x.siapa).toLowerCase(), ucap: t(x.ucap) })).filter(x => x.ucap); if (!d.length && daftar(a.dialog).length) { sah = false; return; }
      const datang = l ? [] : [...new Set(d.map(x => x.siapa))].filter(s => s !== 'narator' && !ada.includes(s)), penuh = ada.filter(id => hidup(K, id)).length + datang.length > 3; if (d.length > 5 || d.some(x => x.siapa !== 'narator' && !main.has(x.siapa)) || (datang.length && penuh)) { sah = false; return; }
      datang.forEach(s => a.objek.push({ pakai: s, x: .5 })); /* tokoh yang ikut bicara ikut terlihat; letaknya dirapikan bantu.js */ const bagian = l ? Object.keys((K.objek[l] || {}).sorot || {}) : [], dulu = (daftar(a.dialog).find(x => x.sorot) || {}).sorot; if (bagian.length) d.forEach(x => { if (t(x.sorot) && !bagian.includes(t(x.sorot).toLowerCase())) x.sorot = dulu || bagian[0]; }); if (dulu && !d.some(x => t(x.sorot))) { const x = d.find(z => /dompet keluarga/i.test(z.ucap)) || d[0], z = daftar(a.dialog).find(y => y.sorot); SOROT.forEach(k => { if (z[k] !== undefined) x[k] = String(z[k]); }); }
      a.dialog = d.map(x => ({ siapa: x.siapa, ucap: x.ucap, intonasi: t(x.intonasi), ...(P.EMOSI.includes(x.emosi) && { emosi: x.emosi }), ...(l && t(x.sorot) ? Object.fromEntries(SOROT.filter(k => t(x[k])).map(k => [k, t(x[k])])) : {}), ...(l && x.siapa !== 'narator' && { di_luar_layar: true }) }));
      const judul = t(b.teks_layar), lama = daftar(a.teks_layar)[0], bersih = s => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ''), kembar = kata(judul) > 2 && d.some(x => bersih(x.ucap).includes(bersih(judul))); const kembarKah = s => kata(s) > (l ? 1 : 2) && !/^dompet keluarga$/i.test(s.trim()) && d.some(x => bersih(x.ucap).includes(bersih(s))); if (!(judul && !kembar) && kembarKah(teks(a)) && i < q.length - 1) a.teks_layar = []; /* lebih baik kosong daripada mengulang ucapannya */ if (judul && !kembar && !(i === q.length - 1 && !/\?$/.test(judul) && /\?\s*$/.test(teks(a)))) a.teks_layar = [{ ...(lama && typeof lama === 'object' ? lama : { letak: l || i === q.length - 1 ? 'tengah' : 'atas' }), teks: judul }];
      if (Array.isArray(a.bunyi) && !d.some(x => /^(senang|ngakak|bangga)$/.test(x.emosi || ''))) a.bunyi = a.bunyi.filter(x => x && x.nama !== 'menang'); // bunyi menang tidak cocok untuk tokoh yang sedang sedih
      if (!l && i < q.length - 1 && daftar(b.benda).some(x => t(x).toLowerCase() !== 'hp' && disebut(t(x).toLowerCase(), a)) && !/\b(hp|ponsel|cek|lihat)\b/i.test(d.map(x => x.ucap).join(' '))) a.objek = a.objek.filter(o => pakai(o) !== 'hp'); // HP yang tidak dibahas mengalah untuk benda pokok cerita
      const benda = daftar(b.benda).map(x => t(x).toLowerCase()).filter((id, k, s) => K.objek[id] && !hidup(K, id) && !id.startsWith('layar-') && s.indexOf(id) === k && !ada.includes(id) && !ada.some(y => y.split('-')[0] === id.split('-')[0]) && disebut(id, a)), orang = ada.filter(id => hidup(K, id)).length; if (!l && i < q.length - 1) benda.slice(0, Math.max(0, Math.min(BENDA, 3 - ada.length, orang > 2 ? 0 : BENDA))).forEach(id => a.objek.push({ pakai: id, x: orang === 1 ? .76 : .5 }));
    });
    if (jawab.closing && j.closing && iklan && iklan(jawab.closing) && !iklan(j.closing)) jawab = { ...jawab, closing: null }; // closing yang lama lebih baik
    const lama = jumlahKata(j), kini = jumlahKata(h); if (!sah || kini < lama * .75 || kini > lama * 1.4) return null;
    if (t(jawab.caption) && !/gara-gara (aplikasi )?dompet keluarga/i.test(jawab.caption)) h.unggahan = { ...h.unggahan, teks: String(jawab.caption).trim() }; if (jawab.closing && h.closing && t(jawab.closing.kalimat)) h.closing = jawab.closing; return h;
  }
  return { skema, perintah, pasang, jumlahKata };
})();
if (typeof module !== 'undefined') module.exports = NASKAH;
