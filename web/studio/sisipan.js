/**
 * Sisipan promosi: konten yang wajib memperlihatkan aplikasinya. Dua bagian yang selalu ada:
 *   - satu adegan atau slide berisi HP besar dengan tangkapan layar (tangkapan.js), dan bagian yang dibahas membesar di depannya;
 *   - closing (closing.js) di akhir, dipasang studio.js.
 * AI diminta menulisnya (perintah), hasilnya diperiksa (kurang), lalu dijamin ada walaupun AI-nya lupa (video, gambar).
 */
const SISIPAN = (() => {
  const MEREK = 'Dompet Keluarga', AWAL = 'layar-', layarKah = id => String(id || '').startsWith(AWAL);
  /** Apa yang benar-benar terlihat di tiap layar, supaya ucapan tokohnya cocok dengan gambarnya. Layar baru yang belum ada di sini memakai namanya. */
  const KET = {
    beranda: 'total saldo semua dompet, pemasukan dan pengeluaran bulan ini, uang yang aman dibelanjakan per hari, dan tagihan yang akan datang', riwayat: 'daftar semua pengeluaran dan pemasukan per hari, lengkap dengan kategorinya', dompet: 'saldo tiap dompet, rekening, dan tabungan dalam satu halaman', laporan: 'pengeluaran, pemasukan, dan selisih bulan ini, beserta sorotannya', 'laporan-tahun': 'pemasukan dan pengeluaran setahun, dengan grafik per bulan',
    bandingkan: 'pengeluaran tiap kategori beberapa bulan, berdampingan, jadi kelihatan kategori mana yang naik', catatan: 'kalender berisi daftar belanja dan pengingat yang bisa dicentang', kebiasaan: 'hitungan hari beruntun mencatat, dan tantangan menabung mingguan', 'catat-transaksi': 'mencatat pengeluaran dengan mengetik singkat, suara, atau foto struk', anggaran: 'batas belanja tiap kategori: mana yang masih sisa, hampir habis, atau sudah lewat', 'atur-anggaran': 'menentukan batas belanja bulanan tiap kategori',
    papan: 'catatan bersama seisi rumah, seperti daftar belanja dan ukuran baju anak', ringkasan: 'pemasukan dikurangi pengeluaran satu bulan, dibanding bulan lalu', 'aman-belanja': 'sisa anggaran dibagi sisa hari, jadi tahu boleh belanja berapa per hari', rutin: 'daftar tagihan dan pengeluaran rutin beserta tanggal berikutnya', zakat: 'perkiraan zakat harta dan zakat penghasilan', emas: 'nilai tabungan emas sekarang, serta untung atau ruginya', patungan: 'membagi tagihan makan bareng dan mencatat siapa yang belum bayar', buku: 'beberapa buku keuangan terpisah, misalnya buku keluarga dan buku usaha', aktivitas: 'siapa di keluarga yang mencatat apa, dan kapan',
    'usaha-beranda': 'untung bulan ini, penjualan hari ini, dan hal yang perlu ditindak', 'usaha-riwayat': 'penjualan, belanja stok, dan biaya usaha per hari', 'usaha-laporan': 'untung rugi usaha: penjualan dikurangi belanja stok dan semua biaya', 'usaha-uang': 'uang usaha di laci, rekening, dan saldo QRIS, terpisah dari uang pribadi', 'usaha-pesanan': 'pesanan yang belum selesai, kapan diambil, dan sisa bayarnya', 'usaha-pesanan-rinci': 'rincian satu pesanan, uang muka, dan sisa yang harus dibayar', 'usaha-pelanggan': 'daftar pelanggan, pesanannya, dan kasbonnya', 'usaha-kasbon': 'siapa yang masih berutang, berapa, dan kapan jatuh temponya', 'usaha-kas': 'riwayat tutup kas tiap hari: cocok atau kurang', 'usaha-jual': 'mencatat penjualan tunai, QRIS, transfer, atau kasbon', 'usaha-belanja': 'mencatat belanja stok, bisa dari foto nota', 'usaha-tutup-kas': 'menghitung uang di laci dan langsung tahu selisihnya',
  };
  const ket = (K, id) => KET[id.slice(AWAL.length)] || ((K.objek[id] || {}).judul || '').toLowerCase(), bagian = (K, id) => (K.objek[id] || {}).sorot || {};
  /** Semua tangkapan layar yang punya bagian untuk disorot: [[kode, nama, buku]]. */
  const semua = K => Object.entries(K.objek).filter(([id]) => layarKah(id) && Object.keys(bagian(K, id)).length).map(([id, o]) => [id, o.judul || o.nama, o.buku || '']);
  /** Yang ditawarkan ke AI: pilihan pengguna saja, atau semuanya tanpa kembaran mode gelap. */
  const sah = (K, pilih) => (pilih && K.objek[pilih] ? pilih : ''), tawaran = (K, pilih) => (sah(K, pilih) ? [pilih] : semua(K).map(x => x[0]).filter(id => !/-gelap$/.test(id)));
  const wajibAda = K => { if (!semua(K).length) throw Error('Tangkapan layar aplikasinya belum termuat. Muat ulang halaman ini, lalu coba lagi.'); };
  /** Bagian yang disorot: yang diminta kalau ada di layar itu, atau yang paling pantas. */
  const pilihSorot = (K, id, mau) => { const q = bagian(K, id), m = String(mau || '').trim().toLowerCase(); return q[m] ? m : q.aman ? 'aman' : Object.keys(q)[0] || ''; };

  // ---------- Permintaan ke AI ----------
  const daftarLayar = (K, pilih) => tawaran(K, pilih).map(id => `${id} = ${K.objek[id].buku === 'Usaha' ? '(usaha) ' : ''}${ket(K, id)}. Bagiannya: ${Object.entries(bagian(K, id)).map(([b, k]) => `${b} (${k})`).join('; ')}`).join('\n');
  /** Tulisan closing yang dipasang di akhir, supaya isinya searah dan tidak diulang. */
  const arahClosing = kata => (kata ? `Konten ini ditutup slide promosi bertuliskan: "${kata}". Arahkan masalah ceritanya ke pesan itu, tetapi jangan mengulang kalimatnya.` : '');
  /** Cara menulis closing yang khusus untuk satu konten (pilihan "Dibuat AI"). */
  const isiClosing = bentuk => `{ "kalimat": "...", "slogan": "...", "ucap": "...", "tokoh": "kode tokoh", "rasa": "senang" }. Closing tampil tepat setelah ${bentuk === 'video' ? 'adegan' : 'slide'} terakhir, jadi harus terasa sebagai sambungan isi ini, bukan iklan yang bisa ditempel di konten lain:
  - "kalimat": ajakan besar di layar, paling banyak 7 kata. Pakai barang, kejadian, atau lelucon khas dari isi ini, lalu belokkan ke kebiasaan mencatat atau mengecek uang.
  - "slogan": satu kalimat kecil, paling banyak 9 kata, tentang apa yang tidak perlu terulang kalau uangnya kelihatan.
  - "ucap": yang diucapkan pembawa acara, 8 sampai 16 kata, enak didengar, menyambung "kalimat", dan menyebut ${MEREK} tepat satu kali.
  - "tokoh": satu kode tokoh yang paling diingat dari isi ini, bukan layar dan bukan benda mati. "rasa": emosinya setelah masalahnya beres.
  - Jangan menyalin ucapan atau tulisan dari isinya, jangan menjelaskan ulang ceritanya, jangan menjanjikan hasil, dan jangan menulis alamat, "unduh", "gratis", atau "tautan di bio".`;
  const mintaClosing = bentuk => `- Tulis juga closing-nya di "closing", sejajar dengan "judul" di tingkat paling luar JSON. Aturan "jangan menulis ajakan dan slogan" di atas tidak berlaku untuk bagian ini. Bentuknya: ${isiClosing(bentuk)}\n`;
  /** Meminta closing saja, untuk konten yang isinya sudah jadi. isi: ucapan atau tulisannya. */
  const perintahClosing = (K, bentuk, { judul, isi, layar }) => `Tulis slide penutup promosi aplikasi ${MEREK} untuk satu ${bentuk === 'video' ? 'video cerita pendek' : 'postingan gambar geser'} ini.

Judul: ${judul}
Isinya:
${isi}
${sah(K, layar) ? `\nAplikasinya diperlihatkan lewat layar: ${ket(K, layar)}.\n` : ''}
Bahasa Indonesia sehari-hari, seperti mengobrol dengan teman. Balas hanya dengan JSON ${isiClosing(bentuk)}`;
  /** Closing dari AI → isi yang aman dipasang, atau null kalau tidak ada kalimatnya. pemain: tokoh di kontennya, dipakai kalau pilihan AI tidak dikenal. */
  function rapikanClosing(j, K, hidup, pemain = []) {
    if (!j || typeof j !== 'object') return null; const bersih = (v, n) => { let s = (typeof v === 'string' ? v : '').replace(/(https?:\/\/|www\.)\S+|\b\S+\.\S+\/\S*/gi, '').replace(/\s+/g, ' ').trim(); if (s.length > n) s = s.slice(0, n + 1).replace(/\s+\S*$/, '').slice(0, n); return s; };
    const kalimat = bersih(j.kalimat, 70), bisa = id => K.objek[id] && hidup.includes(K.objek[id].jenis); if (!kalimat) return null; const tokoh = [String(j.tokoh || '').trim().toLowerCase(), ...pemain, 'dinda'].find(bisa) || '', ada = ((K.objek[tokoh] || {}).sudut || {}).depan || [];
    return { kalimat, slogan: bersih(j.slogan, 90), ucap: bersih(j.ucap, 200) || `${MEREK}. ${kalimat}`, tokoh, rasa: [String(j.rasa || '').trim().toLowerCase(), 'senang'].find(r => ada.includes(r)) || 'biasa' };
  }
  const perintah = (K, bentuk, pilih, kata = '', buat = false) => `SISIPAN PROMOSI, WAJIB ADA. Pengguna meminta konten ini memperkenalkan ${MEREK}. Kalau berbenturan dengan petunjuk promosi atau aturan "bukan iklan" di atas, ikuti bagian ini.
${bentuk === 'video' ? `- Tepat satu adegan memperlihatkan aplikasinya: saat tokoh menemukan jalan keluar, setelah masalahnya jelas dan sebelum adegan terakhir. HP-nya tampil besar memenuhi layar, jadi "objek" adegan itu hanya berisi satu kode layar dari daftar di bawah, tanpa tokoh dan benda lain. Tokohnya tetap berbicara di "dialog", suaranya terdengar sambil penonton melihat HP.
- "teks_layar" adegan itu satu judul paling banyak 5 kata, letak "tengah", misalnya "Cek dulu, baru jajan".
- Selagi dibicarakan, bagian layarnya membesar di depan HP. Isi "sorot" di dialognya dengan kode bagian yang sedang dibahas kalimat itu. Pakai satu atau dua bagian berbeda. Dialog di adegan lain tidak memakai "sorot".
- Di adegan itu satu tokoh menyebut "${MEREK}" tepat satu kali dengan kalimat sehari-hari, lalu menjelaskan bagian yang disorot sesuai keterangannya. Lawan bicaranya menanggapi, boleh tidak percaya atau malah ketahuan.
- Aplikasinya bagian dari cerita, bukan tempelan: pilih "penyebab" dan "jalan_keluar" yang memang dibereskan oleh isi layar itu. Kalau adegan ini dibuang, ceritanya harus terasa bolong.
- Kejutannya tetap di adegan terakhir, dan adegan terakhir tidak menyebut aplikasinya. Slide promosi penutup dipasang otomatis sesudahnya, jadi jangan menulis ajakan, slogan, atau alamat.` : `- Tepat satu slide berjenis "layar", ditaruh setelah isi utamanya dan sebelum penutup (kalau hanya satu slide, slide itulah). "tokoh" berisi satu kode layar dari daftar di bawah, "sorot" berisi kode bagian yang diperbesar, "label" dan "kecil" kosong, "judul" paling banyak 5 kata, dan "baris" satu kalimat paling banyak 10 kata yang menjelaskan bagian yang disorot serta menyebut ${MEREK}.
- Isi slide lain tetap berguna tanpa aplikasinya. Slide "layar" menjawab langkah yang paling merepotkan dari slide-slide sebelumnya, jadi pilih layar dan bagian yang cocok dengan topiknya.
- Slide lain tidak menyebut aplikasinya dan tidak memakai "sorot". Slide promosi penutup dipasang otomatis di paling akhir, jadi jangan menulis ajakan, slogan, atau alamat.`}
- Hanya sebut kemampuan yang tertulis di keterangannya. Angka di tangkapan layar cuma contoh, jadi jangan dibacakan atau dianggap uang tokohnya.
${buat ? mintaClosing(bentuk) : kata ? `- ${arahClosing(kata)}\n` : ''}- Jangan menjanjikan hasil, dan jangan menulis "unduh", "gratis", atau "coba sekarang".
- Di "teks" (caption), sebut ${MEREK} satu kali menjelang akhir, lalu bilang tautannya ada di bio.
Kode layar yang boleh dipakai beserta kode bagiannya, tulis persis:
${daftarLayar(K, pilih)}`;
  /** Tambahan saat mencari ide, supaya idenya memang bisa dijawab aplikasinya. */
  const perintahIde = (K, pilih, kata = '') => `Konten ini nanti menyisipkan promosi ${MEREK}, jadi tiap ide WAJIB cocok dengan layar aplikasi yang diperlihatkan.
- ${sah(K, pilih) ? 'Layarnya sudah dipilih pengguna, yaitu satu layar di bawah. Semua ide berangkat dari masalah yang dibereskan layar itu, dengan kejadian dan orang yang berbeda-beda.' : 'Untuk tiap ide, pilih satu layar dari daftar di bawah yang langsung membereskan masalahnya. Pakai layar yang beragam, asal tetap cocok.'}
- Masalah utamanya terjadi karena tokohnya belum melihat atau belum mencatat apa yang ada di layar itu. Kalau layar itu dibuang dan ceritanya tetap selesai, ganti idenya.
- Kalau ada topik dari pengguna, ambil sisi topik itu yang bertemu dengan layarnya.
- Ceritanya tetap menarik sebagai cerita. Jangan menyebut nama aplikasinya di "judul", dan sebutkan di "isi" apa yang dilihat tokohnya di layar itu sehingga masalahnya beres. "isi" hanya berisi kejadian: tanpa slogan, ajakan, atau "tautan di bio".
- Hanya pakai kemampuan yang tertulis di keterangannya.
- "layar" berisi kode layarnya, tulis persis.
${kata ? `- ${arahClosing(kata)}\n` : ''}Yang bisa diperlihatkan aplikasinya:
${tawaran(K, pilih).map(id => `- ${id} = ${K.objek[id].buku === 'Usaha' ? '(usaha) ' : ''}${ket(K, id)}`).join('\n')}`;
  /** Ide dari AI → ide yang tercatat untuk layar mana. Pilihan pengguna selalu menang; kode yang ngawur ditebak dari tulisannya. */
  const ideLayar = (K, x, pilih) => { const mau = String(x.layar || '').trim().toLowerCase(); return { ...x, layar: sah(K, pilih) || (tawaran(K).includes(mau) ? mau : tebakLayar(K, `${x.judul} ${x.isi}`)) }; };
  /** Apakah saran ini dicari untuk pilihan promosi yang sekarang. pr: null kalau promosinya mati. */
  const cocok = (K, x, pr) => (!pr ? !x.layar : sah(K, pr.layar) ? x.layar === pr.layar : !!x.layar);

  // ---------- Video ----------
  const objekDari = a => (Array.isArray(a.objek) ? a.objek : a.objek ? [a.objek] : []).map(o => (typeof o === 'string' ? { pakai: o } : o)).filter(Boolean), dialogDari = a => (Array.isArray(a.dialog) ? a.dialog : []).filter(Boolean), layarDi = a => (objekDari(a).find(o => layarKah(o.pakai)) || {}).pakai || '';
  const ucapan = j => (j.adegan || []).flatMap(dialogDari).map(q => String(q.ucap || '')), sebutan = j => ucapan(j).join(' ').match(/dompet keluarga/gi) || [];
  /** Kekurangan promosi di jawaban AI untuk video, supaya AI sendiri yang memperbaikinya. */
  function kurang(j, K) {
    const q = (j && j.adegan) || [], h = [], i = q.findIndex(layarDi), n = sebutan(j || {}).length, id = i < 0 ? '' : layarDi(q[i]);
    if (i < 0) h.push('Belum ada adegan yang memperlihatkan tangkapan layar aplikasinya. Taruh satu kode "layar-..." di "objek" adegan jalan keluarnya.'); else if (i === 0 && q.length > 2) h.push('Tangkapan layarnya sudah muncul di adegan pertama. Pindahkan ke adegan jalan keluarnya.'); else if (i === q.length - 1 && i > 0) h.push('Tangkapan layarnya ada di adegan terakhir. Pindahkan ke adegan sebelumnya, supaya adegan terakhir hanya berisi kejutannya.');
    if (id && !dialogDari(q[i]).some(d => bagian(K, id)[d.sorot])) h.push(`Belum ada bagian layar yang disorot. Isi "sorot" di dialog adegan ${i + 1} dengan salah satu dari: ${Object.keys(bagian(K, id)).join(', ')}.`);
    if (!n) h.push(`Nama "${MEREK}" belum diucapkan. Seorang tokoh menyebutnya satu kali di adegan yang ada tangkapan layarnya.`); else if (n > 1) h.push(`Nama "${MEREK}" diucapkan ${n} kali. Cukup satu kali.`); return h;
  }
  const tebakLayar = (K, teks) => { const q = tawaran(K), mau = AWAL + (/\b(usaha|warung|dagang|jualan|toko|pelanggan|kasbon)\b/i.test(teks) ? 'usaha-beranda' : 'beranda'); return q.includes(mau) ? mau : q[0] || semua(K)[0][0]; };
  /** HP besar di tengah dengan latar polos dan judul di atasnya; tokohnya tinggal terdengar. */
  function tata(a, id) {
    a.objek = [{ pakai: id, x: .5, y: 1.084, ukuran: 1.6, lapis: 1, masuk: 'dari-bawah', gerak: 'diam' }]; a.latar = { id: 'polos', waktu: 'siang', warna: '#0b4f55' }; a.kamera = { jarak: 'jauh', gerak: 'diam' }; a.dialog.forEach(d => { if (d.siapa !== 'narator') d.di_luar_layar = true; });
    a.teks_layar = (Array.isArray(a.teks_layar) ? a.teks_layar : []).map(t => (typeof t === 'string' ? { teks: t } : t)).filter(t => t && String(t.teks || '').trim()).slice(0, 1).map(t => ({ teks: t.teks, letak: 'tengah' }));
  }
  /** Memastikan ceritanya memuat tangkapan layar yang disorot dan nama aplikasinya. ditata: cerita dari AI, adegannya boleh ditata ulang; tulisan pengguna hanya ditambah kalau belum ada. */
  function video(j, K, pilih, ditata) {
    const q = j && j.adegan; if (!Array.isArray(q) || !q.length) return j; wajibAda(K); const mau = sah(K, pilih); let ada = q.filter(layarDi), baru = false; if (!ada.length && q.length < 2) q.push({ dialog: [] }); // satu-satunya adegan tidak diganti
    if (!ada.length) { ada = [q[q.length > 2 ? q.length - 2 : 1]]; baru = true; } // tepat sebelum penutup
    ada.forEach(a => {
      const id = mau || (baru ? tebakLayar(K, `${j.judul} ${j.cerita} ${ucapan(j).join(' ')}`) : layarDi(a)); a.dialog = dialogDari(a); if (!a.dialog.length) a.dialog.push({ siapa: 'narator', ucap: `Semuanya kelihatan di ${MEREK}.`, intonasi: 'santai, seperti memberi tahu teman', emosi: 'senang' });
      if (ditata || baru) tata(a, id); else { let n = 0; a.objek = objekDari(a).map(o => (layarKah(o.pakai) ? { ...o, pakai: id } : o)).filter(o => !layarKah(o.pakai) || !n++); }
      a.dialog.forEach(d => { if (d.sorot) d.sorot = pilihSorot(K, id, d.sorot); }); if (!a.dialog.some(d => d.sorot)) { const d = a.dialog.find(z => /dompet keluarga/i.test(z.ucap)) || a.dialog[a.dialog.length > 1 ? 1 : 0], b = pilihSorot(K, id); if (b) d.sorot = b; }
    });
    q.forEach(a => { if (!ada.includes(a)) dialogDari(a).forEach(d => { delete d.sorot; }); });
    const tulisan = a => (Array.isArray(a.teks_layar) ? a.teks_layar : []).some(t => /dompet keluarga/i.test(typeof t === 'string' ? t : (t && t.teks) || '')); if (!sebutan(j).length && !q.some(tulisan)) ada[0].teks_layar = [{ teks: MEREK, letak: 'tengah' }]; return j;
  }

  // ---------- Gambar ----------
  /** isi: konten gambar yang sudah tertata. Slide "layar" ditambahkan sebelum penutup kalau belum ada. */
  function gambar(isi, K, pilih, U) {
    wajibAda(K); const mau = sah(K, pilih), layar = isi.slide.flatMap(s => s.unsur || []).filter(u => u.jenis === 'objek' && layarKah(u.objek));
    if (layar.length) { layar.forEach(u => { u.objek = mau || u.objek; u.sorot = pilihSorot(K, u.objek, u.sorot); if (!u.sorot) delete u.sorot; }); isi.slide.forEach(s => { if (s.asal && layarKah(s.asal.tokoh)) { s.asal.tokoh = mau || s.asal.tokoh; s.asal.sorot = pilihSorot(K, s.asal.tokoh, s.asal.sorot); } }); return isi; }
    const id = mau || tebakLayar(K, isi.slide.flatMap(s => (s.unsur || []).map(u => u.teks || '')).join(' ')), sorot = pilihSorot(K, id), t = bagian(K, id)[sorot] || ket(K, id), s = U.susun({ jenis: 'layar', label: '', judul: 'Lihat di satu tempat', baris: [`${t[0].toUpperCase() + t.slice(1)}, ada di ${MEREK}.`], kecil: '', tokoh: id, sorot, rasa: 'biasa', latar: '' }, isi.tema);
    isi.slide.splice(Math.max(1, isi.slide.length - 1), 0, U.ubahUkuran(s, 'feed', isi.uk || 'feed')); return isi;
  }
  return { MEREK, KET, layarKah, bagian, semua, tawaran, pilihSorot, perintah, perintahClosing, rapikanClosing, perintahIde, ideLayar, cocok, kurang, video, gambar };
})();
if (typeof module !== 'undefined') module.exports = SISIPAN;
