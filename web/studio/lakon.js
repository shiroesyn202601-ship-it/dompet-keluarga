/**
 * Kerangka cerita promosi (lakon). Alur, kartu, pengakuan, dan leluconnya sudah jadi di sini; AI hanya memilih lakon, pemeran, barang, dan tempat yang cocok dengan idenya, lalu menyesuaikan pembukanya.
 * Kalimatnya tidak pernah ditambal: usulan AI dipakai utuh, atau kalimat cadangan di lakon yang dipakai.
 * Di kalimat: {aku} {kamu} {pgl} mengikuti siapa yang bicara dan kepada siapa. A selalu penuduh yang ternyata pelakunya, kecuali di lakon yang menulis lain.
 */
const KISAH = (() => {
  const S = { type: 'string' }, O = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required }), D = items => ({ type: 'array', items });
  const t = v => String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(), kode = v => t(v).toLowerCase(), kata = s => t(s).split(' ').filter(Boolean).length, besar = s => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, p, h) => p + h.toUpperCase());
  // ---------- Bahan ----------
  /** Harga satuan yang wajar. Hanya barang di daftar ini yang boleh jadi pokok cerita. */
  const MAKANAN = { donat: 10000, gorengan: 10000, sate: 25000, bakso: 20000, 'ayam-geprek': 20000, pempek: 25000, siomay: 15000, seblak: 15000, burger: 30000, hotdog: 20000, pizza: 60000, roti: 15000, klepon: 10000, 'onde-onde': 10000, 'kue-lapis': 15000, cokelat: 20000, biskuit: 15000, popcorn: 20000, keripik: 15000, puding: 15000, risoles: 10000, boba: 20000, 'es-kelapa': 15000, 'es-cendol': 12000, 'es-krim': 15000, durian: 60000, mangga: 25000, semangka: 30000, alpukat: 25000, anggur: 40000, kepiting: 90000, udang: 50000, rendang: 30000, martabak: 35000, 'kopi-panas': 15000, esteh: 5000, ramen: 35000, soto: 20000, mi: 15000, 'nasi-bungkus': 15000 };
  const BENDA = { sepatu: 250000, topi: 60000, 'tas-tangan': 200000, 'jam-tangan': 200000, parfum: 120000, headphone: 150000, boneka: 75000, 'robot-mainan': 90000, skateboard: 250000, 'raket-bulu-tangkis': 150000, 'bola-basket': 120000, barbel: 120000, pancingan: 150000, 'layang-layang': 20000, 'kipas-angin': 200000, 'lampu-meja': 80000, 'pot-tanaman': 50000, kaktus: 35000, bunga: 50000, gitar: 400000, bantal: 60000, selimut: 90000, 'sandal-jepit': 20000, lipstik: 60000 };
  const HARGA = { ...MAKANAN, ...BENDA };
  /** Ikon kategori tiap benda, sama dengan kategori di aplikasinya. Yang tidak ada di sini: rumah tangga. */
  const IKON = { sepatu: 'baju', topi: 'baju', 'tas-tangan': 'baju', 'jam-tangan': 'baju', parfum: 'baju', 'sandal-jepit': 'baju', headphone: 'hp', boneka: 'anak', 'robot-mainan': 'anak', 'layang-layang': 'anak', skateboard: 'hiburan', 'raket-bulu-tangkis': 'hiburan', 'bola-basket': 'hiburan', barbel: 'hiburan', pancingan: 'hiburan', gitar: 'hiburan', lipstik: 'belanja' };
  /** Benda yang kategorinya ditebak sendiri oleh ketik cepat di aplikasi (KATA_KATEGORI di app-form.js). */
  const DIKENAL = ['sepatu', 'topi', 'tas-tangan', 'jam-tangan', 'sandal-jepit', 'boneka', 'robot-mainan', 'kipas-angin', 'lampu-meja', 'pot-tanaman', 'bantal', 'lipstik'];
  /** Hukuman. Tawarannya ada di pengakuan tiap lakon, supaya baris terakhir memakai lagi kata dari ceritanya sendiri. Semua bisa ditambah "-nya". */
  const HUKUMAN = [['cuci piring', 'seminggu'], ['masak', 'seminggu'], ['siram tanaman', 'sebulan'], ['nyapu teras', 'seminggu'], ['angkat galon', 'sebulan'], ['cuci motor', 'sebulan'], ['jemur baju', 'seminggu'], ['nyikat kamar mandi', 'seminggu'], ['setrika baju', 'seminggu'], ['buang sampah', 'sebulan'], ['bersihin kulkas', 'sebulan'], ['lipat baju', 'seminggu']].map(([v, w]) => ({ v, w }));
  const WARUNG = [['nyapu warung', 'seminggu'], ['cuci gelas', 'seminggu'], ['angkat galon', 'sebulan'], ['jaga warung', 'seminggu'], ['ngelap meja', 'seminggu']].map(([v, w]) => ({ v, w }));
  /** Ancaman di tengah cerita, dan tagih: cara lawannya mengungkit ancaman itu sesudah ketahuan. {salah} dari lakonnya: "yang bikin jebol". */
  const ANCAMAN = [
    { q: [['a', 'Pokoknya yang {salah} harus {v} {w}!', 'marah'], ['b', 'Siapa pun orangnya?', 'licik'], ['a', 'Siapa pun! Nggak ada ampun.', 'bangga']], tagih: 'Tadi katanya nggak ada ampun.' },
    { q: [['a', 'Kalau {kamu} yang {salah}, {kamu} {v} {w}!', 'marah'], ['b', 'Boleh. Kalau ternyata {kamu}?', 'licik'], ['a', 'Ya {aku} yang {v}. Tapi mana mungkin!', 'bangga']], tagih: 'Tadi ada yang bilang mana mungkin.' },
    { q: [['a', 'Yang {salah} enaknya dihukum apa, ya?', 'licik'], ['b', '{v} {w}, biar kapok.', 'biasa'], ['a', 'Setuju! Nggak boleh nawar, ya.', 'bangga']], tagih: 'Ingat, nggak boleh nawar, ya.' },
    { q: [['a', 'Ngaku sekarang, hukumannya {aku} kurangi.', 'licik'], ['b', 'Memang hukumannya apa?', 'penasaran'], ['a', '{v} {w}! Berlaku buat siapa saja.', 'bangga']], tagih: 'Katanya berlaku buat siapa saja.' },
    { q: [['a', 'Taruhan, yuk. Yang {salah}, {v} {w}.', 'licik'], ['b', 'Nanti nyesel, lho.', 'penasaran'], ['a', 'Ngapain nyesel? Kan bukan {aku}.', 'bangga']], tagih: 'Sudah mulai nyesel belum?' },
    { q: [['b', 'Kalau ketemu orangnya, mau diapain?', 'penasaran'], ['a', 'Suruh {v} {w}!', 'marah'], ['b', 'Oke. {Aku} ingat, ya.', 'licik']], tagih: '{Aku} masih ingat hukumannya, lho.' },
    { q: [['a', 'Yang {salah} harus {v} {w}. Setuju?', 'marah'], ['b', 'Setuju. Jangan berubah pikiran, ya.', 'licik']], tagih: 'Belum berubah pikiran, kan?' },
    { q: [['a', 'Yang {salah}, {v} {w}!', 'marah'], ['b', 'Deal. Nggak pakai alasan, ya.', 'licik']], tagih: 'Tadi janjinya nggak pakai alasan.' },
    { q: [['b', 'Sudahlah, nggak usah dibesar-besarkan.', 'biasa'], ['a', 'Enak saja! Yang {salah}, {v} {w}. Titik!', 'marah']], tagih: 'Tadi katanya titik.' },
    { q: [['b', '{Aku} berani {v} {w} kalau {aku} yang {salah}.', 'biasa'], ['a', 'Kalau {aku}, berani dua kali lipat!', 'bangga']], tagih: 'Tadi katanya dua kali lipat.' },
  ];
  /** Selingan untuk video panjang. Semuanya menyiapkan kejutannya: A makin yakin pada dirinya sendiri. */
  const SELINGAN = [
    [['a', 'Dari tadi {kamu} jawab terus. Mencurigakan.', 'curiga'], ['b', 'Kalau {aku} diam?', 'bingung'], ['a', 'Tambah mencurigakan!', 'marah']],
    [['a', 'Firasat {aku} nggak pernah salah.', 'bangga'], ['b', 'Kemarin {kamu} nuduh kucing, lho.', 'ngeledek'], ['a', 'Kucingnya juga nggak ngaku!', 'marah']],
    [['a', '{Aku} ini orang paling hemat di sini.', 'bangga'], ['b', 'Kata siapa?', 'penasaran'], ['a', 'Kata {aku} sendiri.', 'bangga']],
  ];
  // ---------- Lakon ----------
  const ikonMakan = c => (c.makanan ? 'makan' : IKON[c.id] || 'rumah'), kategori = c => ({ makan: 'Makan & Minum', baju: 'Belanja Pribadi', hp: 'Belanja Pribadi', anak: 'Anak', hiburan: 'Hiburan', belanja: 'Belanja Harian', rumah: 'Rumah Tangga' })[ikonMakan(c)], rp = n => Math.round(n / 5000) * 5000;
  /**
   * layar: layar yang bisa dipakai, yang pertama paling cocok. bagian: isian kartunya. pegang: siapa memegang barangnya. hanya: 'makanan' kalau barangnya harus dimakan.
   * adegan: buka → desak (dipakai secukupnya) → ancaman → kartu (ajak, baca) → sadar → akhir.
   */
  const DAFTAR = {
    jebol: { tantang: ['a', 'Halah, alasan! Coba buktikan.', 'marah'], layar: ['layar-anggaran', 'layar-laporan-kategori'], bagian: 'makan', jelas: 'jatah atau anggaran jajan sebulan terlampaui; penuduhnya ternyata yang paling sering jajan', hanya: 'makanan', pegang: 'b', musik: 'kuis', salah: 'bikin jebol', judul: 'Siapa yang Bikin Jebol?', tagar: '#anggaranjajan',
      buka: [[['a', '{Barang} lagi? Pantas anggaran jajan jebol terus!', 'marah'], ['b', 'Ini baru yang pertama bulan ini.', 'takut']], [['a', 'Anggaran jajan jebol lagi! Pasti gara-gara {barang}.', 'marah'], ['b', '{Aku} baru beli sekali ini, {pgl}.', 'takut']], [['a', 'Tanggal tua masih jajan {barang}? Pantas anggarannya jebol!', 'marah'], ['b', 'Ini baru yang pertama bulan ini.', 'takut'], /tanggal tua|akhir bulan|gajian/i]],
      desak: [[['a', 'Terus yang tiap sore jajan {barang} siapa?', 'curiga'], ['b', 'Nah, itu {aku} juga mau tahu.', 'bingung']], [['a', 'Jajan itu harus bisa ditahan, tahu!', 'bangga'], ['b', '{Kamu} sendiri nahan?', 'penasaran'], ['a', 'Jelas! {Aku} cuma nyium baunya.', 'bangga']]],
      kartu: c => ({ sorot_nama: `Jajan ${c.A}`, sorot_dari: c.batas, sorot_angka: c.batas + c.lebih, sorot_ikon: 'makan' }), angka: h => { const batas = Math.max(50000, Math.round(h * 5 / 50000) * 50000); return { batas, lebih: Math.max(20000, rp(batas * .4)) }; },
      ajak: [['b', 'Kita lihat di Dompet Keluarga, ya.', 'biasa']], baca: ['b', 'Jajan {A} yang jebol, lewat {lebih}!', 'kaget'],
      sadar: [[['a', 'Tapi {aku} kan cuma nyicip.', 'malu'], ['b', 'Nyicip kok tiap sore?', 'ngeledek'], 'Mulai besok {aku} nyicipnya pakai mata saja.', '{V}nya nyicip sehari dulu, boleh?'], [['a', 'Beli dua gratis satu kok ikut dihitung?', 'malu'], ['b', 'Yang dua kan tetap bayar.', 'ngeledek'], 'Ya sudah, besok {aku} ambil gratisannya saja.', '{V} dua hari, gratis sehari, ya?', ['Gratis satu, yang dua tetap bayar.', 'Promo juga ada harganya. Tengok sisa jatah jajan bulan ini di Dompet Keluarga.']], [['a', 'Itu {aku} belinya sedikit-sedikit, kok.', 'malu'], ['b', 'Sedikitnya tiap hari, {pgl}.', 'ngeledek'], 'Besok {aku} kurangi. Sedikit juga.', '{V}nya juga sedikit-sedikit, boleh?', ['Sedikit-sedikit, lama-lama jebol.', 'Sedikit-sedikit juga dihitung. Tengok sisa jatah jajan bulan ini di Dompet Keluarga.']]],
      hook: ['Dicari: tukang jajan'], tanya: 'Siapa yang begini di rumah?', cap: '{A} marah karena anggaran jajan jebol, dan {B} ketahuan pegang {barang}. Kira-kira siapa yang jajannya paling banyak?',
      closing: { kalimat: 'Tengok sisa jatah jajan bulan ini', slogan: 'Nyicip tiap sore itu namanya jajan.', ucap: 'Nyicip juga ada harganya. Tengok sisa jatah jajan bulan ini di Dompet Keluarga.' } },
    naik: { tantang: ['a', 'Sekali kok bisa seboros ini?', 'curiga'], layar: ['layar-bandingkan', 'layar-tren-kategori'], bagian: 'makan', jelas: 'pengeluaran bulan ini lebih boros daripada bulan lalu', hanya: 'makanan', pegang: 'b', musik: 'kuis', salah: 'bikin boros', judul: 'Bulan Ini Kok Boros?', tagar: '#borosbulanini',
      buka: [[['a', 'Bulan ini kita boros banget! Pasti gara-gara {barang}.', 'marah'], ['b', '{Aku} baru beli sekali, lho.', 'takut']], [['a', 'Belanja bulan ini bengkak! {Barang} terus, sih.', 'marah'], ['b', 'Masa? Ini kan baru sekali.', 'bingung']], [['a', 'Gaji belum turun, uang sudah habis! {Barang} terus, sih.', 'marah'], ['b', 'Masa? Ini kan baru sekali.', 'bingung'], /tanggal tua|akhir bulan|gajian/i]],
      desak: [[['a', 'Sekali sehari, atau sekali sebulan?', 'curiga'], ['b', 'Sekali sebulan, {pgl}. Itu juga nggak habis.', 'cemberut']], [['a', 'Bulan lalu kita nggak seboros ini.', 'curiga'], ['b', 'Berarti ada yang baru doyan jajan.', 'penasaran'], ['a', 'Nah, makanya! Siapa, coba?', 'marah']]],
      kartu: c => ({ sorot_nama: `Jajan ${c.A}`, sorot_dari: c.lalu, sorot_angka: c.kini, sorot_ikon: 'makan' }), angka: h => { const lalu = Math.max(150000, Math.round(h * 5 / 50000) * 50000); return { lalu, kini: lalu * 3 }; },
      ajak: [['b', 'Sini, kita bandingkan di Dompet Keluarga.', 'biasa']], baca: ['b', 'Jajan {A} bulan ini {kini}. Naik tiga kali lipat!', 'kaget'],
      sadar: [[['a', 'Kok bisa? {Aku} cuma jajan kalau lagi capek.', 'malu'], ['b', 'Berarti bulan ini capeknya tiap hari.', 'ngeledek'], 'Ya sudah, besok {aku} capeknya libur dulu.', '{V}nya kalau lagi nggak capek, ya?'], [['a', 'Itu kan cuma jajan tiap hari Senin.', 'malu'], ['b', 'Berarti bulan ini Senin semua.', 'ngeledek'], 'Pantas hari Minggunya nggak datang-datang.', 'Kalau hari Senin libur {v}, ya?', ['Ternyata bulan ini Senin semua.', '']]],
      hook: ['Siapa biang borosnya?'], tanya: 'Siapa yang begini di rumah?', cap: '{A} yakin bulan ini boros gara-gara {B}. Untung bulan lalu ada catatannya.',
      closing: { kalimat: 'Bandingkan jajan bulan ini dan bulan lalu', slogan: 'Ternyata bulan ini capeknya tiap hari.', ucap: 'Bulan ini kok lebih boros? Bandingkan dengan bulan lalu di Dompet Keluarga.' } },
    kurir: { tantang: ['a', 'Masa nggak ada yang pesan?', 'curiga'], layar: ['layar-riwayat', 'layar-beranda'], bagian: 'transaksi', jelas: 'uang menipis atau tanggal tua, tetapi ada barang atau makanan yang dibeli; ternyata pesanan penuduhnya sendiri', pegang: 'b', musik: 'misteri', salah: 'pesan', judul: 'Siapa yang Pesan {Barang}?', tagar: '#tanggaltua',
      buka: [[['a', 'Tanggal tua begini malah beli {barang}!', 'marah'], ['b', 'Bukan {aku}. Ini tadi diantar kurir.', 'bingung']], [['a', 'Uang tinggal segini, kok ada {barang} datang?', 'marah'], ['b', 'Nggak tahu. Tadi kurirnya langsung pergi.', 'bingung']], [['a', 'Tanggal tua masih mau nongkrong! Ini {barang} siapa yang pesan?', 'marah'], ['b', 'Bukan {aku}. Ini tadi diantar kurir.', 'bingung'], /nongkrong/i]],
      desak: [[['a', 'Masa {barang} datang sendiri tanpa ada yang pesan?', 'curiga'], ['b', 'Makanya {aku} bingung. {Aku} cuma nerima.', 'bingung']], [['b', 'Kurirnya bilang sudah dibayar.', 'biasa'], ['a', 'Dibayar pakai uang siapa? Ini tinggal sedikit!', 'panik']]],
      kartu: c => ({ sorot_nama: `${c.Barang} ${c.A}`, sorot_ket: `${kategori(c)} · Transfer`, sorot_angka: c.harga, sorot_ikon: ikonMakan(c) }),
      ajak: [['b', 'Kita cek di Dompet Keluarga, ya.', 'biasa']], baca: ['b', '{Barang} {A}, {harga}.', 'kaget'],
      sadar: [[['a', 'Oh iya. Tadi {aku} pesannya sambil merem.', 'malu'], ['b', 'Merem kok alamatnya benar?', 'ngeledek'], 'Kalau {aku} merem lagi, umpetin HP-nya, ya.', '{V}nya sambil merem, boleh?'], [['a', 'Lho, itu kan baru {aku} masukin keranjang.', 'malu'], ['b', 'Keranjangnya sudah sampai sini.', 'ngeledek'], 'Ya sudah, kita pura-pura kaget saja.', '{V}nya masukin keranjang dulu, ya?'], [['a', 'Oh iya. Itu {aku} pesan waktu lapar.', 'malu', 'makanan'], ['b', 'Giliran kenyang, nuduh orang.', 'ngeledek'], 'Ya sudah, makan dulu. Nuduhnya dilanjut nanti.', '{V}nya nunggu {aku} lapar lagi, ya?']],
      hook: ['Paket tanpa pemesan'], tanya: 'Pernah lupa pesan sendiri?', cap: 'Tanggal tua, tiba-tiba ada {barang} datang. {A} yakin {B} yang pesan.',
      closing: { kalimat: 'Cek dulu, siapa yang pesan', slogan: 'Yang nuduh kadang yang pesan.', ucap: 'Lupa pernah pesan apa? Cek dulu riwayatnya di Dompet Keluarga.' } },
    tuyul: { layar: ['layar-catat-transaksi'], bagian: 'cepat', jelas: 'malas mencatat karena ribet, atau uang habis entah ke mana', pegang: 'a', musik: 'misteri', salah: '', judul: 'Ada Tuyul di Sini?', catat: true, tagar: '#tuyul',
      buka: [[['a', 'Uang {aku} hilang lagi! Di sini pasti ada tuyul.', 'panik'], ['b', 'Sudah dicatat belum, uangnya ke mana?', 'biasa']]],
      desak: [[['a', 'Nyatat itu ribet. Keburu malas.', 'cemberut'], ['b', 'Nggak sampai lima detik, kok.', 'bangga']], [['b', 'Terus {barang} itu beli pakai apa?', 'curiga'], ['a', 'Ini kan cuma {barang}. Nggak dihitung.', 'biasa']], [['a', 'Semalam ada suara kresek-kresek. Itu tuyulnya!', 'takut'], ['b', 'Tuyul kok bawa kresek?', 'ngeledek']]],
      ancaman: [{ q: [['a', 'Kalau nyatatnya lama, {kamu} {v} {w}!', 'licik'], ['b', 'Boleh. Kalau cepat, gantian {kamu}.', 'licik']], tagih: 'Jadi, siapa yang {v}?' }],
      kartu: c => ({ sorot_nama: c.Barang, sorot_ket: `${kategori(c)} · Tunai`, sorot_angka: c.harga, sorot_ikon: ikonMakan(c) }),
      minta: ['a', 'Ya sudah, gimana caranya?', 'bingung'], minta0: ['a', 'Nyatat itu ribet! Memang gimana caranya?', 'bingung'], ajak: [['b', 'Ketik di Dompet Keluarga. Tadi beli apa?', 'biasa']], baca: ['a', '{Barang}, {harga}.', 'biasa'],
      sadar: [[['a', 'Lho, sudah? Gitu doang?', 'kaget'], ['b', 'Tuyulnya juga ketemu. Pakai {baju}.', 'ngeledek'], 'Jangan bilang-bilang, tuyulnya masih mau belanja.', '{V}nya bagi dua sama tuyulnya, boleh?'], [['a', 'Sudah. Terus, tuyulnya mana?', 'penasaran'], ['b', 'Itu, yang lagi pegang {barang}.', 'ngeledek'], 'Pantas betah banget di sini.', 'Tuyul mana bisa {v}?', ['Tuyulnya lagi pegang {barang}.', '']], [['a', 'Jadi uang {aku} nggak dicuri?', 'kaget'], ['b', 'Nggak. Cuma {kamu} belanjain.', 'ngeledek'], 'Ya sudah, tuyulnya {aku} maafkan.', 'Coba {v}nya saja yang dicuri tuyul.', ['Uangnya nggak hilang, cuma jadi {barang}.', '']]],
      hook: ['Laporan uang hilang'], tanya: 'Tuyul di rumahmu beli apa?', cap: '{A} yakin ada tuyul, soalnya uangnya hilang terus. {B} punya cara menangkapnya.',
      closing: { kalimat: 'Tangkap tuyulnya, catat belanjanya', slogan: 'Ternyata tuyulnya suka belanja.', ucap: 'Uang hilang terus? tangkap tuyulnya, catat belanjanya di Dompet Keluarga.' } },
    titipan: { layar: ['layar-catatan'], bagian: 'belanja', jelas: 'niatnya cuma beli satu barang, pulangnya bawa yang lain', pegang: 'b', musik: 'belanja', salah: 'nulis {barang}', judul: 'Cuma Mau Beli Sabun', tagar: '#daftarbelanja',
      buka: [[['a', 'Katanya cuma beli sabun, kok bawa {barang}?', 'marah'], ['b', 'Kan ada di daftar belanjanya.', 'biasa']], [['a', 'Niatnya cuma sabun, kok pulangnya borong {barang}?', 'marah'], ['b', 'Kan ada di daftar belanjanya.', 'biasa'], /troli|borong/i]], tantang: ['a', 'Mana, coba lihat! Pasti ada yang nambahin.', 'curiga'],
      desak: [[['a', 'Mana mungkin! Pasti ada yang nambahin.', 'marah'], ['b', 'Siapa, ya, kira-kira?', 'licik']], [['a', 'Sabun sama {barang} itu jauh, lho.', 'curiga'], ['b', 'Di tokonya sebelahan, {pgl}.', 'biasa']]],
      kartu: c => ({ sorot_nama: 'Belanja hari ini', sorot_daftar: `✓ Sabun cuci; ✓ ${c.Barang} buat ${c.A}` }),
      ajak: [['b', 'Nih, daftarnya di Dompet Keluarga.', 'biasa']], baca: ['b', 'Sabun cuci, sudah. {Barang} buat {A}, sudah.', 'biasa'],
      sadar: [[['a', 'Oh. Itu {aku} nulisnya waktu lapar.', 'malu', 'makanan'], ['b', 'Untung nggak sekalian nulis tokonya.', 'ngeledek'], 'Memangnya bisa?', 'Tapi {v} nggak ada di daftarnya, kan?', ['Jangan nulis daftar belanja waktu lapar.', '']], [['a', 'Itu kan {aku} cuma iseng nulis.', 'malu'], ['b', 'Isengnya sudah dibayar di kasir.', 'ngeledek'], 'Besok {aku} iseng nulis mobil, ah.', 'Hukumannya tadi juga cuma iseng, kok.']],
      hook: ['Beli sabun, dapat {barang}'], tanya: 'Niat beli satu, pulang bawa apa?', cap: 'Niatnya cuma beli sabun, pulangnya bawa {barang}. {A} mau tahu itu ide siapa.',
      closing: { kalimat: 'Baca lagi daftar belanjanya', slogan: 'Isengnya ikut dibayar di kasir.', ucap: 'Sebelum ke toko, baca lagi daftar belanjanya di Dompet Keluarga.' } },
    patungan: { tantang: ['a', 'Semua orang juga bilangnya sudah!', 'curiga'], layar: ['layar-patungan'], bagian: 'rincian', jelas: 'patungan dengan teman, ada yang belum bayar. a = yang paling ribut menagih, b = yang menalangi', hanya: 'makanan', sebaya: true, pegang: 'b', musik: 'sidang', salah: 'belum bayar', judul: 'Patungan {Barang} Belum Lunas', tagar: '#patungan',
      buka: [[['a', '{Kamu} yang nalangin {barang}? Pasti {C} belum bayar!', 'marah'], ['b', '{C} bilangnya sudah, kok.', 'bingung']], [['a', 'Kasihan {kamu}, nalangin {barang}. Pasti {C} belum bayar!', 'curiga'], ['b', 'Kata {C}, dia sudah bayar.', 'bingung']]],
      tetap: true /* arah utangnya harus tepat, jadi pembukanya tidak diganti */,
      desak: [[['a', 'Soal utang, {aku} paling ingat.', 'bangga'], ['b', 'Utang siapa?', 'penasaran'], ['a', 'Ya utang orang lain.', 'bangga']], [['a', 'Semua orang juga bilangnya sudah.', 'curiga'], ['b', 'Kalau {kamu}?', 'penasaran'], ['a', '{Aku} yang bantu nagih, masa {aku} yang belum?', 'bangga']], [['a', 'Orang yang belum bayar itu gampang dikenali.', 'bangga'], ['b', 'Gimana cirinya?', 'penasaran'], ['a', 'Kalau ditanya, dia banyak alasan.', 'bangga']]],
      kartu: c => ({ sorot_nama: `Patungan ${c.barang}`, sorot_daftar: `✓ ${c.C} = ${c.harga}; ${c.A} = ${c.harga}` }),
      ajak: [['b', 'Sebentar, {aku} buka Dompet Keluarga.', 'biasa']], baca: ['b', '{C}, sudah bayar. {A}, {harga}, belum.', 'kaget'],
      sadar: [[['a', 'Lho, {aku} kan sudah niat bayar!', 'kaget'], ['b', 'Niat belum bisa ditransfer, {pgl}.', 'ngeledek'], 'Ya sudah, besok niatnya {aku} tambah.', 'Kalau baru niat {v}, sudah dihitung belum?'], [['a', 'Oh, {aku} kan nunggu ditagih.', 'malu'], ['b', 'Dari tadi {kamu} nagih diri sendiri.', 'ngeledek'], 'Ya sudah, besok {aku} tagih lagi.', '{V}nya juga nunggu ditagih, ya?', ['Yang nagih ternyata yang ditagih.', '']]],
      hook: ['Yang nagih paling galak'], tanya: 'Temanmu ada yang begini?', cap: '{B} nalangin {barang}, {A} yang bantu nagih. Yang belum bayar siapa, ya?',
      closing: { kalimat: 'Lihat siapa yang belum bayar', slogan: 'Niat bayar belum dihitung lunas.', ucap: 'Patungan belum lunas? Lihat siapa yang belum bayar di Dompet Keluarga.' } },
    sungkan: { layar: ['layar-usaha-kasbon', 'layar-usaha-kasbon-rinci', 'layar-usaha-pelanggan', 'layar-piutang'], bagian: 'orang', jelas: 'sungkan menagih utang; yang berutang malah ikut mengomel tanpa sadar itu dirinya. a = yang menagih, b = yang berutang', hanya: 'makanan', pegang: 'b', musik: 'santai', salah: '', judul: '{A} Sungkan Menagih', warung: true, kalah: 'b', tagar: '#kasbonwarung',
      buka: [[['a', '{Pgl}, ada {orang} yang belum bayar {barang}.', 'bingung'], ['b', 'Waduh, tega banget orangnya!', 'marah']]],
      desak: [[['a', '{Aku} sungkan mau nagihnya.', 'malu'], ['b', 'Jangan sungkan! Orang begitu nggak tahu malu.', 'marah']], [['a', 'Orangnya sering ke sini. Pakai {baju}.', 'biasa'], ['b', 'Wah, seleranya sama kayak {aku}.', 'senang']], [['b', 'Sini, biar {aku} yang tegur orangnya!', 'bangga'], ['a', 'Yakin mau {kamu} tegur?', 'bingung'], ['b', 'Yakin! Biar dia malu sendiri.', 'bangga']]],
      ancaman: [{ q: [['a', 'Enaknya dihukum apa, ya?', 'penasaran'], ['b', 'Suruh {v} {w}!', 'bangga'], ['a', '{w}? Nggak kebanyakan?', 'kaget'], ['b', 'Kurang malah!', 'bangga']], tagih: 'Jadi, kapan mulai {v}?' }, { q: [['b', 'Suruh {v} {w}, biar kapok!', 'marah'], ['a', 'Nggak kasihan?', 'bingung'], ['b', 'Ngapain kasihan?', 'bangga']], tagih: 'Jadi, {v}nya mulai kapan?' }],
      kartu: c => ({ sorot_nama: c.B, sorot_ket: 'Terlambat 1 hari', sorot_angka: c.harga * (c.harga < 40000 ? 3 : 1) }), angka: h => ({ utang: h * (h < 40000 ? 3 : 1) }),
      ajak: [['a', 'Sebentar, {aku} buka Dompet Keluarga dulu.', 'biasa']], baca: ['a', '{B}, {barang}{kali}, {utang}.', 'biasa'],
      sadar: [[['b', '{B} yang mana, ya?', 'bingung'], ['a', 'Yang lagi pegang {barang} di depan {aku}.', 'biasa'], 'Orangnya sebetulnya baik, kok.', 'Kalau soal hukuman, {kamu} boleh sungkan lagi.'], [['b', 'Namanya kok sama kayak {aku}?', 'bingung'], ['a', 'Mukanya juga sama.', 'biasa'], 'Orangnya sebetulnya baik, kok.', 'Kalau soal hukuman, {aku} yang sungkan.']],
      hook: ['Dia belum sadar'], tanya: 'Pernah sungkan nagih juga?', cap: '{A} sungkan menagih utang {barang}. Untung ada {B} yang siap menegur orangnya.',
      closing: { kalimat: 'Sungkan nagih? Tunjukkan catatannya', slogan: 'Yang galak belum tentu sudah bayar.', ucap: 'Sungkan nagih? Tunjukkan saja catatannya di Dompet Keluarga.' } },
    laci: { tantang: ['a', 'Terus, uangnya jalan sendiri?', 'curiga'], layar: ['layar-usaha-tutup-kas', 'layar-usaha-kas'], bagian: 'kas', jelas: 'uang laci warung atau toko selisih. a = pemilik atau penjaga yang menuduh, b = orang yang sedang di situ', pegang: 'a', musik: 'laci', salah: 'ngambil', judul: 'Uang Laci Kurang', warung: true, tagar: '#uanglaci',
      buka: [[['a', 'Mau tutup, uang laci malah kurang! {Kamu} yang ambil, ya?', 'marah'], ['b', 'Bukan! Dari tadi {aku} di sini saja.', 'kaget']], [['a', 'Uang laci kok kurang? Tadi pagi masih pas!', 'marah'], ['b', 'Bukan {aku}, lho. {Aku} cuma mampir.', 'kaget']]],
      desak: [[['b', 'Itu {barang} dari mana?', 'penasaran'], ['a', 'Jangan ngalihin pembicaraan!', 'marah']], [['b', 'Memang kurangnya berapa?', 'penasaran'], ['a', 'Belum {aku} hitung. Pokoknya kurang!', 'marah']], [['a', 'Di sini cuma ada kita berdua, lho.', 'curiga'], ['b', 'Berarti tinggal dua kemungkinan.', 'licik']]],
      kartu: c => ({ sorot_angka: 480000 - c.harga, sorot_dari: 480000 }),
      ajak: [['b', 'Hitung dulu di Dompet Keluarga.', 'biasa']], baca: ['a', 'Kurang {harga}. Tuh, kan!', 'marah'],
      sadar: [[['b', 'Kok pas sama harga {barang} yang {kamu} pegang?', 'ngeledek'], ['a', 'Oh. Tadi {aku} bayarnya pakai uang laci, ya?', 'malu'], 'Ini salah lacinya, nggak ngingetin {aku}.', 'Lacinya saja yang {v}, boleh?'], [['b', 'Terakhir yang buka laci siapa?', 'penasaran'], ['a', '{Aku}. Tapi cuma pinjam buat beli {barang}.', 'malu'], 'Besok {aku} balikin. Kalau ingat.', '{V}nya {aku} utang dulu, boleh?', ['Pinjam uang laci juga dicatat.', '']], [['b', 'Tersangkanya tinggal satu. Yang pegang {barang}.', 'ngeledek'], ['a', 'Oh. Tadi {aku} kira itu uang {aku} sendiri.', 'malu'], 'Lacinya kan juga punya {aku}.', 'Lho, {aku} kira {v} itu tugas {kamu}.', ['Uang warung bukan uang sendiri.', 'Uang warung kecampur uang sendiri? Pisahkan catatannya di Dompet Keluarga.']]],
      hook: ['Tersangkanya cuma dua'], tanya: 'Laci warungmu pernah begini?', cap: 'Mau tutup warung, uang lacinya kurang. {A} langsung curiga ke {B}.',
      closing: { kalimat: 'Hitung laci sebelum menuduh', slogan: 'Lacinya nggak pernah jajan sendiri.', ucap: 'Uang laci kurang? Hitung dulu sebelum menuduh, di Dompet Keluarga.' } },
    terminal: { layar: ['layar-tabungan', 'layar-dompet'], bagian: 'target', jelas: 'menabung untuk liburan tetapi uangnya selalu kepakai. a = yang pamer tabungannya banyak, b = yang ragu', pegang: 'a', musik: 'santai', salah: '', judul: 'Jadi Liburan ke Bali?', tagar: '#nabungliburan',
      buka: [[['a', 'Tahun ini {aku} jadi liburan ke Bali!', 'bangga'], ['b', 'Yakin? Kok {baruLagi}?', 'curiga']]],
      desak: [[['a', 'Ini cuma {barang}. Tabungan {aku} masih banyak.', 'bangga'], ['b', 'Minggu lalu juga bilangnya cuma.', 'curiga']], [['b', 'Memang tabungannya sudah berapa?', 'penasaran'], ['a', 'Pokoknya banyak. {Aku} sudah beli kacamata hitam.', 'bangga']]],
      ancaman: [{ q: [['a', 'Kalau kurang dari sejuta, {aku} {v} {w}!', 'bangga'], ['b', 'Sejuta? Yakin ada segitu?', 'penasaran']], tagih: 'Tadi ada yang janji {v}, lho.' }],
      kartu: c => ({ sorot_nama: 'Liburan ke Bali', sorot_angka: 200000, sorot_dari: 3000000, sorot_ikon: 'liburan' }),
      minta: ['a', 'Ada, dong! Lihat saja.', 'bangga'], minta0: ['a', 'Yakin! Tabungan {aku} banyak.', 'bangga'], ajak: [['b', 'Coba kita buka Dompet Keluarga.', 'biasa']], baca: ['b', 'Liburan ke Bali, baru dua ratus ribu.', 'kaget'],
      sadar: [[['a', 'Dua ratus ribu itu sampai mana?', 'kaget'], ['b', 'Sampai terminal. Sisanya jadi {barang}.', 'ngeledek'], 'Ya sudah, liburannya di terminal dulu.', 'Kalau {v}nya di Bali, {aku} mau.'], [['a', 'Baru segitu? Perasaan {aku} sudah banyak.', 'kaget'], ['b', 'Yang nabung perasaannya, bukan uangnya.', 'ngeledek'], 'Ya sudah, yang ke Bali perasaan {aku} saja.', 'Perasaan {aku} tadi nggak janji apa-apa.', ['Perasaan sudah banyak, ternyata segini.', '']], [['a', 'Segitu sudah bisa beli tiket, kan?', 'malu'], ['b', 'Bisa. Tiket kolam renang.', 'ngeledek'], 'Ya sudah, kolam renangnya {aku} kasih nama Bali.', '{V}nya habis dari kolam renang, boleh?', ['Tabungannya baru sampai kolam renang.', '']]],
      hook: ['Katanya jadi ke Bali'], tanya: 'Tabunganmu sampai mana?', cap: '{A} yakin tahun ini jadi liburan ke Bali. {B} cuma minta lihat tabungannya dulu.',
      closing: { kalimat: 'Cek tabunganmu sampai mana', slogan: 'Tabungannya baru sampai terminal.', ucap: 'Mau liburan? Cek tabunganmu sudah sampai mana di Dompet Keluarga.' } },
    langganan: { layar: ['layar-rutin'], bagian: 'semua', tantang: ['a', 'Terus, ini langganan siapa?', 'curiga'], jelas: 'tagihan bulanan datang bersamaan atau terasa berat; ternyata ada langganan penuduhnya sendiri yang tidak pernah dipakai', pegang: 'a', tanpaBarang: true, benda: () => 'kuitansi', musik: 'mundur', salah: 'langganannya mubazir', judul: 'Tagihan Bulanan Siapa?', tagar: '#tagihanbulanan',
      buka: [[['a', 'Tagihan datang barengan semua! Pasti ada langganan {kamu}.', 'marah'], ['b', '{Aku} nggak langganan apa-apa.', 'kaget']], [['a', 'Tagihan datang barengan, banyak banget! {Kamu} langganan apa lagi?', 'marah'], ['b', '{Aku} nggak langganan apa-apa.', 'kaget']]],
      desak: [[['a', 'Pasti ada yang dibayar tapi nggak pernah dipakai.', 'curiga'], ['b', 'Nah, itu {aku} setuju.', 'biasa']], [['a', 'Kalau {aku}, yang dibayar pasti dipakai.', 'bangga'], ['b', 'Yakin?', 'penasaran'], ['a', 'Yakin! Nggak ada yang mubazir.', 'bangga']]],
      kartu: c => ({ sorot_nama: 'Tagihan bulan ini', sorot_daftar: `Listrik = 250000; Internet = 300000; ${c.L.nama} ${c.A} = ${c.L.harga}` }),
      ajak: [['b', 'Kita lihat di Dompet Keluarga.', 'biasa']], baca: ['b', 'Listrik, internet. Nah, ini {langganan} {A}, {biaya}!', 'kaget'],
      sadar: [[['b', '{tanyaL}', 'ngeledek'], ['a', '{jawabL}', 'malu'], '{pukulL}', '{hukumL}']],
      hook: ['Tagihan tanpa tuan'], tanya: 'Langganan apa yang mubazir?', cap: 'Tagihan datang barengan, dan {A} yakin itu gara-gara langganan {B}.',
      closing: { kalimat: 'Cek langganan yang nggak pernah dipakai', slogan: '{sloganL}', ucap: 'Tagihan datang barengan? Cek langganan yang nggak pernah dipakai di Dompet Keluarga.' } },
  };
  const LANGGANAN = [{ nama: 'Gym', harga: 300000, tanya: 'Setahun bayar, terakhir ke gym kapan?', jawab: 'Waktu daftar.', slogan: 'Yang sehat cuma gym-nya.', pukul: 'Besok {aku} daftar lagi, biar semangat.', hukum: '{V}nya {aku} daftar dulu. Mulainya kapan-kapan.' }, { nama: 'Kursus Inggris', harga: 350000, tanya: 'Setahun kursus, sudah bisa ngomong apa?', jawab: 'Yes.', slogan: 'Kursusnya jalan, orangnya tidak.', pukul: 'Yes, besok {aku} berangkat.', hukum: 'Hukumannya? No.' }, { nama: 'Kursus gitar', harga: 250000, tanya: 'Setahun kursus, sudah bisa lagu apa?', jawab: 'Baru bisa megang gitarnya.', slogan: 'Gitarnya lebih sering istirahat.', pukul: 'Besok {aku} belajar bunyinya.', hukum: '{V}nya {aku} kursus dulu, boleh?' }, { nama: 'Langganan film', harga: 120000, tanya: 'Setahun bayar, sudah nonton film apa?', jawab: 'Belum ada. Masih milih.', slogan: 'Sebulan habis buat milih film.', pukul: 'Besok {aku} tonton. Habis selesai milih.', hukum: 'Hukumannya {aku} pilih-pilih dulu, ya?' }];
  // ---------- Panggilan ----------
  const TUA = { bu: 'Ibu', pak: 'Bapak', nek: 'Nenek', kek: 'Kakek' }, nama = (K, id) => (K.objek[id] || {}).nama || id, orang = (K, id) => (K.objek[id] || {}).jenis === 'orang';
  /** dari menyebut ke: { kamu, pgl, aku }. */
  function sapa(K, PD, dari, ke) {
    const x = PD.semuaHubungan().find(z => (z[0] === dari && z[1] === ke) || (z[1] === dari && z[0] === ke)), m = x && /dipanggil "([^"]+)"/.exec(x[0] === ke ? x[2] : x[3]), p = m ? m[1] : '', gelar = (/^(\p{L}+)/u.exec(p) || [''])[0].toLowerCase(), nk = nama(K, ke), nd = nama(K, dari), pasutri = ['ibu', 'bapak'].includes(dari) && ['ibu', 'bapak'].includes(ke);
    const kamu = TUA[gelar] || { kak: 'Kakak', bang: 'Abang', mbak: 'Mbak', mas: 'Mas', mang: 'Mamang' }[gelar] || (pasutri || (/^(nenek|kakek)$/.test(ke) && !/^(nenek|kakek)$/.test(dari)) ? nk : 'kamu'), pgl = p || (/^(bang|mang|bu|pak) /i.test(nk) && ['sri', 'udin', 'jono'].includes(dari) ? nk.replace(/^(bang|mang|bu|pak) /i, '') : nk);
    const muda = !p && !pasutri && /^(ibu|bapak|nenek|kakek)$/.test(dari) && !/^(ibu|bapak|nenek|kakek)$/.test(ke); return { kamu, pgl, aku: muda || pasutri ? nd : /^(sri|jono|udin|guru|bos|dokter|tani|raka)$/.test(dari) && (dari !== 'raka' || TUA[gelar]) ? 'saya' : 'aku' };
  }
  const tua = (K, PD, a, b) => !!TUA[(/^(\p{L}+)/u.exec(sapa(K, PD, a, b).kamu) || [''])[0].toLowerCase().replace('ibu', 'bu').replace('bapak', 'pak').replace('nenek', 'nek').replace('kakek', 'kek')] && !(['ibu', 'bapak'].includes(a) && ['ibu', 'bapak'].includes(b));
  const acak = (q, r) => q[Math.floor(r() * q.length) % q.length];
  /** Mengisi kalimat untuk pengucap s ('a' atau 'b'). */
  const isi = (s, kal, c) => besar(t(kal).replace(/\{(\p{L}+)\}/gu, (_, k) => { const q = c.sapa[s] || {}, kecil = k[0].toLowerCase() + k.slice(1), v = k in c ? c[k] : ['aku', 'kamu', 'pgl'].includes(kecil) ? q[kecil] : c[kecil]; return v === undefined ? '' : k[0] !== kecil[0] ? String(v)[0].toUpperCase() + String(v).slice(1) : String(v); }).replace(/\b(uang|tabungan|firasat|kata|punya) aku\b/gi, '$1ku').replace(/\bkataku sendiri/gi, m => m[0] + 'ata aku sendiri'));
  // ---------- Pemeran dan barang ----------
  const PASANGAN = [['ibu', 'bimo'], ['bapak', 'bimo'], ['ibu', 'dinda'], ['ibu', 'bapak'], ['dinda', 'raka'], ['raka', 'dinda'], ['teman', 'raka'], ['nina', 'dinda'], ['dinda', 'bimo']], SEBAYA = [['dinda', 'raka'], ['teman', 'raka'], ['nina', 'dinda'], ['raka', 'dinda']], WARUNGAN = [['sri', 'jono'], ['sri', 'dinda'], ['sri', 'udin']];
  const TEMPAT = { rumah: ['dapur', 'ruang-keluarga', 'teras', 'ruang-makan', 'depan-kulkas'], kos: ['teras-kos', 'kafe'] /* dapur kos penuh tulisan yang bersaing dengan judulnya */, warung: ['dalam-warung'] /* di depan warung, judulnya menutupi papan nama */, kantor: ['pantri-kantor', 'kantin-kantor'], kontrakan: ['dapur-kontrakan', 'tongkrongan'] };
  const tempatUntuk = (f, a, b) => (f.warung && a === 'sri' ? TEMPAT.warung : [a, b].includes('teman') ? TEMPAT.kontrakan : [a, b].includes('nina') ? [...TEMPAT.kantor, 'kafe'] : [a, b].sort().join() === 'dinda,raka' ? TEMPAT.kos : TEMPAT.rumah);
  const cari = (K, v, ada) => { const q = kode(v).replace(/[_\s]+/g, '-'); return ada.includes(q) ? q : ada.find(id => kode(nama(K, id)).replace(/\s+/g, '-') === q) || ''; };
  const barangUntuk = (K, f) => Object.keys(f.hanya ? MAKANAN : f.catat ? { ...MAKANAN, ...Object.fromEntries(DIKENAL.map(k => [k, 1])) } : HARGA).filter(id => K.objek[id]);
  /** Lakon yang bisa dipakai untuk layar-layar ini. */
  const untuk = (K, layar) => Object.entries(DAFTAR).filter(([, f]) => f.layar.some(id => K.objek[id] && layar.includes(id))).map(x => x[0]);
  /** Kejadian yang bisa diceritakan tiap lakon, untuk pencari ide: idenya jadi selalu cocok dengan ceritanya. Pelakunya sengaja tidak disebut. */
  const KEJADIAN = {
    jebol: 'anggaran jajan bulan ini jebol; yang satu memarahi yang lain karena sedang memegang satu makanan',
    naik: 'bulan ini lebih boros daripada bulan lalu; yang satu menyalahkan yang lain gara-gara satu makanan',
    kurir: 'tanggal tua, kurir mengantar satu barang atau makanan; yang satu menuduh yang menerimanya sudah memesan',
    tuyul: 'yang satu malas mencatat karena ribet, lalu menuduh ada tuyul karena uangnya hilang terus; di tangannya ada satu barang yang baru dibeli',
    titipan: 'niatnya ke toko cuma beli sabun, pulangnya membawa satu barang lain; yang menunggu di rumah marah',
    patungan: 'patungan satu makanan belum lunas; yang satu sibuk membantu menagih, yang menalangi bingung siapa yang belum bayar',
    sungkan: 'pemilik warung sungkan menagih satu makanan yang belum dibayar, lalu curhat ke pelanggannya yang ikut mengomel',
    laci: 'mau tutup warung, uang laci kurang; pemiliknya memegang satu barang dan menuduh orang yang duduk di situ',
    terminal: 'yang satu pamer tahun ini jadi liburan ke Bali, yang lain ragu karena melihat satu barang baru lagi',
    langganan: 'tagihan bulanan datang barengan; yang satu menuduh ada langganan milik yang lain yang mubazir',
  };
  /** Kata di topik yang menunjuk satu lakon. Gemini ringan sering menyeret topik ke kejadian yang paling umum (jajan), jadi pilihannya disempitkan kode. */
  const KUNCI = { jebol: /jajan|jatah|anggaran/i, naik: /boros|bulan lalu|bengkak/i, kurir: /tanggal tua|gajian|kurir|paket|checkout|belanja online|pesan(an)? online/i, tuyul: /men?catat|nyatat|tuyul|uang.*(hilang|ke mana|kemana)/i, titipan: /sabun|supermarket|minimarket|swalayan|troli|daftar belanja/i, patungan: /patung|talang/i, sungkan: /utang|ngutang|kasbon|sungkan/i, laci: /laci|tutup kas|uang kas|kembalian/i, terminal: /tabung|nabung|liburan/i, langganan: /tagihan|langganan|listrik|wifi|cicilan/i };
  const sempit = (q, teks) => { const pas = q.filter(k => KUNCI[k].test(teks)); return pas.length ? pas : q; };
  /** Keterangan untuk pencari ide, atau kosong kalau layar yang dipilih belum punya lakon. */
  function situasi(K, layar, topik = '') {
    const q = sempit(layar ? untuk(K, [layar]) : Object.keys(DAFTAR).filter(k => DAFTAR[k].layar.some(id => K.objek[id])), topik); if (!q.length) return ''; const barang = [...new Set(q.filter(k => !DAFTAR[k].tanpaBarang).flatMap(k => barangUntuk(K, DAFTAR[k])))].map(id => nama(K, id).toLowerCase());
    return `- Kejadiannya HARUS salah satu dari ini, diceritakan dengan tokoh, tempat, dan barang yang berbeda-beda:\n${q.map(k => `  - ${KEJADIAN[k]}${layar ? '' : ` ("layar": ${DAFTAR[k].layar.find(id => K.objek[id])})`}. Orangnya: ${DAFTAR[k].warung ? 'Bu Sri (pemilik warung) dengan Bang Jono, Mang Udin, atau Dinda, di warung' : DAFTAR[k].sebaya ? 'dua teman sebaya, misalnya Dimas dan Raka atau Nina dan Dinda' : 'orang serumah atau teman; anak tidak menuduh orang tuanya'}.`).join('\n')}\n${barang.length ? `- Barang itu hanya boleh dari daftar ini: ${barang.join(', ')}.` : '- Abaikan soal barang: yang diributkan tagihan dan langganannya, jadi jangan menyebut barang apa pun.'}`;
  }
  /** Ide yang barangnya ada di daftar didahulukan; Gemini ringan kadang tetap memakai barang lain, dan barang itu tidak bisa digambar atau dihargai. */
  const urutIde = (K, q) => { const nilai = x => (Object.keys(HARGA).some(id => K.objek[id] && new RegExp(`\\b${kode(nama(K, id)).replace(/\s+/g, '[ -]')}\\b`).test(kode(`${x.judul} ${x.isi}`))) ? 0 : 1); return q.map((x, i) => [nilai(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); };
  const SKEMA = O({ lakon: S, a: S, b: S, barang: S, latar: S, waktu: { type: 'string', enum: ['siang', 'sore', 'malam'] } });
  function perintahPilih(K, ide, daftar) {
    return `Pilih bahan untuk video komedi pendek dari ide ini: "${t(ide).slice(0, 700)}"

Ceritanya selalu begini: "a" menuduh atau yakin sekali, "b" menanggapinya, lalu catatan uangnya membalik keadaan.
"lakon": satu yang paling cocok dengan pokok idenya:
${daftar.map(k => `- ${k}: ${DAFTAR[k].jelas}`).join('\n')}
"a" dan "b": kode dua orang dari idenya. "a" yang menuduh, "b" yang dituduh, persis seperti di idenya. Kode: ${Object.keys(K.objek).filter(id => orang(K, id)).map(id => `${id} (${nama(K, id)})`).join(', ')}.
"barang": kode satu barang yang disebut idenya, dari daftar ini. Kalau tidak ada yang sama, pilih yang paling mirip: ${Object.keys(HARGA).filter(id => K.objek[id]).join(', ')}.
"latar": kode tempat yang sesuai idenya: ${[...new Set(Object.values(TEMPAT).flat())].join(', ')}, kafe.
"waktu": siang, sore, atau malam.
Balas hanya dengan JSON.`;
  }
  /** Jawaban AI → bahan yang pasti sah. Yang tidak sah diganti dari daftar, bukan ditolak. */
  function bahan(K, PD, jawab, daftar, ide, r = Math.random) {
    const x = jawab || {}, k = daftar.includes(kode(x.lakon)) ? kode(x.lakon) : sempit(daftar, t(ide))[0], f = DAFTAR[k], semua = Object.keys(K.objek).filter(id => orang(K, id)); let a = cari(K, x.a, semua), b = cari(K, x.b, semua);
    const pas = (p, q) => !!p && !!q && p !== q && PD.semuaHubungan().some(z => (z[0] === p && z[1] === q) || (z[1] === p && z[0] === q)), boleh = f.sebaya ? SEBAYA : k === 'sungkan' && !/usaha/.test(daftar.layar || 'usaha') ? SEBAYA : f.warung ? WARUNGAN : PASANGAN;
    if (f.warung && boleh === WARUNGAN && (a === 'sri' || b === 'sri')) { if (b === 'sri') b = a; a = 'sri'; if (!b || !pas(a, b)) b = 'jono'; }
    else if (f.sebaya || (f.warung && boleh === SEBAYA)) { if (!boleh.some(z => z[0] === a && z[1] === b)) { const z = boleh.find(y => y.includes(a) && y.includes(b)); if (z) [a, b] = pas(a, b) ? [a, b] : z; else [a, b] = acak(boleh, r); } }
    else if (!pas(a, b) || (f.warung && a !== 'sri')) [a, b] = boleh.find(z => z.includes(a) && z.includes(b)) || boleh.find(z => z[0] === a) || acak(boleh, r);
    if (tua(K, PD, a, b) && !tua(K, PD, b, a) && !(f.warung && a === 'sri')) [a, b] = [b, a]; // anak tidak mengancam orang tuanya
    const teks = kode(ide), pria = !/^(ibu|dinda|nina|sri|nenek)$/.test(a), ada = barangUntuk(K, f).filter(id => !(pria && id === 'lipstik')), barang = ada.filter(id => id.length > 2 && new RegExp(`\\b${kode(nama(K, id)).replace(/\s+/g, '[ -]')}\\b`).test(teks))[0] || cari(K, x.barang, ada) || acak(ada, r), tempat = tempatUntuk(f, a, b); // barang yang tertulis di idenya selalu menang
    return { k, a, b, barang, latar: tempat.includes(kode(x.latar)) && K.latar[kode(x.latar)] ? kode(x.latar) : tempat.find(id => K.latar[id]) || 'dapur', waktu: ['siang', 'sore', 'malam'].includes(x.waktu) ? x.waktu : 'sore' };
  }
  // ---------- Naskah ----------
  /** Semua isian kalimat untuk satu pilihan. */
  function isian(K, PD, terbilang, p, r = Math.random) {
    const f = DAFTAR[p.k], makanan = !!MAKANAN[p.barang], harga = HARGA[p.barang], n = nama(K, p.barang).replace('Onde onde', 'Onde-onde').replace('Layang layang', 'Layang-layang'), barang = n.toLowerCase(), L = acak(LANGGANAN, r), hukum = acak(f.warung ? WARUNG : HUKUMAN.filter(h => !(h.v === 'masak' && [p.a, p.b].includes('bimo')) && (p.a !== 'nina' || /galon|sampah|kulkas|piring/.test(h.v)) /* di kantor */), r), angka = f.angka ? f.angka(harga) : {}, baju = t((((K.objek[f.kalah === 'b' ? p.b : p.a].profil || {}).pakaian || {}).atasan)).replace(/ (ber|lengan|dan|dengan)\b.*$| ber\p{L}+.*$/u, ''), C = ['Nina', 'Dimas', 'Maya'].find(z => ![nama(K, p.a), nama(K, p.b)].includes(z));
    const c = { ...p, id: p.barang, f, makanan, barang, Barang: n, A: nama(K, p.a), B: nama(K, p.b), C, harga, ...angka, L, hukum, v: hukum.v, w: hukum.w, baju, orang: p.a === 'sri' ? 'pelanggan' : 'teman', sapa: { a: sapa(K, PD, p.a, p.b), b: sapa(K, PD, p.b, p.a) }, langganan: L.nama[0].toLowerCase() + L.nama.slice(1), tanyaL: L.tanya, jawabL: L.jawab, sloganL: L.slogan, pukulL: L.pukul, hukumL: L.hukum };
    c.kartu = { sorot: f.bagian, ...f.kartu(c) }; const huruf = { ...c, biaya: terbilang(L.harga) }; huruf.kali = c.utang > c.harga ? ' tiga kali' : ''; huruf.baruLagi = makanan ? `jajan ${barang} lagi` : `${barang} baru lagi`; ['harga', 'lebih', 'kini', 'lalu', 'utang'].forEach(z => { if (c[z]) huruf[z] = terbilang(c[z]); }); huruf.salah = t(f.salah).replace('{barang}', huruf.barang); ['pukulL', 'hukumL'].forEach(z => { huruf[z] = isi('a', c[z], huruf); }); return { c, h: huruf };
  }
  const muat = (q, c) => q.every(z => !Array.isArray(z) || !z[3] || (z[3] === 'makanan' && c.makanan && !/^(esteh|boba|kopi-panas|es-kelapa|es-cendol)$/.test(c.id)) /* minuman tidak dipesan karena lapar */);
  /** Semua bagian naskah yang mungkin; lalu dipilih yang panjangnya paling dekat dengan yang diminta. */
  function bagian(c, r = Math.random, singkat = false) {
    const f = c.f, kocok = q => q.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), selingan = kocok(f.warung || f.catat || f.sebaya || c.k === 'terminal' ? [] : SELINGAN);
    return { buka: acak((q => (q.length ? q : f.buka.filter(z => !z[2])))(f.buka.filter(z => z[2] && z[2].test(c.ide || ''))), r).slice(0, 2) /* pembuka yang menyebut pokok idenya didahulukan */, desak: f.desak.filter(q => muat(q, c)), selingan, ancaman: kocok((q => (singkat && q.some(z => z.q.length < 3) ? q.filter(z => z.q.length < 3) : q))(f.ancaman || ANCAMAN)), sadar: acak(f.sadar.filter(q => muat(q, c)), r) };
  }
  /** Urutan adegan. d: banyak desakan, s: banyak selingan, lengkap: pertanyaan penagih sebelum tawarannya, hukum: ada ancaman dan akhirnya menawar hukuman; tanpa itu akhirnya menyambung pengakuannya. */
  function urutan(c, q, d, s, lengkap, hukum = true) {
    const f = c.f, kalah = f.kalah || 'a', menang = kalah === 'a' ? 'b' : 'a', ajak = f.ajak, awal = [q.buka, ...q.desak.slice(0, d), ...q.selingan.slice(0, s)], ancaman = q.ancaman.find(z => z.q[0][0] !== awal[awal.length - 1].at(-1)[0]) /* orang yang sama tidak bicara dua kali berturut-turut */ || q.ancaman[0], tagih = [[menang, ancaman.tagih, 'licik']], depan = [...awal, ...(hukum ? [ancaman.q] : [])];
    { const z = depan[depan.length - 1]; depan[depan.length - 1] = [...z, ...(z[z.length - 1][0] === ajak[0][0] ? [(!hukum && f.tantang) || (!d && f.minta0) || f.minta || ['a', 'Ayo, kita buktikan sekarang!', 'bangga']] : []), ...ajak]; } /* ajakan membuka aplikasi diucapkan sebelum pindah ke HP, jadi adegan HP langsung membacakan kartunya */
    return { depan, kartu: [[...f.baca, 'kartu']], tutup: q.sadar[4], sadar: q.sadar.slice(0, 2), akhir: [...(lengkap && hukum ? tagih : []), [kalah, q.sadar[hukum ? 3 : 2], hukum ? 'memelas' : 'malu']] };
  }
  const KAMERA = [{ jarak: 'sedang', gerak: 'dorong-masuk' }, { jarak: 'ikut', gerak: 'diam' }, { jarak: 'sedang', gerak: 'diam' }, { jarak: 'dekat', gerak: 'diam' }];
  const NADA = { marah: 'menuduh, tegas', takut: 'membela diri', curiga: 'menyelidik', bingung: 'bingung, jujur', licik: 'tenang, menyimpan senyum', bangga: 'yakin sekali', biasa: 'santai', kaget: 'kaget', malu: 'pelan, salah tingkah', ngeledek: 'menggoda, santai', memelas: 'memelas, menawar', penasaran: 'penasaran', senang: 'ceria', panik: 'panik', cemberut: 'kesal' };
  /** Di video pendek, closing cukup mengucapkan ajakannya. */
  const ringkasUcap = (s, singkat) => { const q = s.match(/[^.!?]+[.!?]+/g) || [s], z = t(q[q.length - 1]); return singkat && q.length > 1 && kata(z) > 4 ? z : s; };
  /** Naskah → cerita lengkap untuk studio. */
  function rakit(K, susun, c, h, u) {
    const f = c.f, layar = c.layar, blok = [...u.depan, u.kartu, u.sadar, u.akhir], ik = u.depan.length, n = blok.length, j = susun(K, { a: c.a, b: c.b, layar, latar: c.latar, waktu: c.waktu, benda: f.pegang ? [{ kode: f.benda && K.objek[f.benda(c)] ? f.benda(c) : c.id, pemegang: c[f.pegang], mulai: 1 }] : [], musik: f.musik, judul: isi('a', f.judul, h), kenyataan: isi('a', f.cap, h) }, ik + 2), akhir = j.adegan.pop(); while (j.adegan.length < n) j.adegan.push(structuredClone(akhir)); const rasa = { [c.a]: 'biasa', [c.b]: 'biasa' };
    blok.forEach((q, i) => {
      const a = j.adegan[i], diLayar = i === ik; a.dialog = q.map(([s, kal, emosi]) => ({ siapa: c[s], ucap: isi(s, kal, h), intonasi: NADA[emosi] || 'santai', emosi, ...(diLayar && { di_luar_layar: true, jeda_sebelum: .35 /* HP-nya sampai di tempatnya dulu */ }) })); a.teks_layar = []; if (u.singkat) a.kecepatan = 1.12; if (diLayar) { Object.assign(a.dialog[a.dialog.length - 1], c.kartu); return; }
      a.judul = i < ik ? `Adegan ${i + 1}` : i === n - 1 ? 'Pukulan' : 'Pengakuan'; a.kamera = { ...(i === n - 1 ? { jarak: 'sedang', gerak: 'dorong-masuk' } : i > ik ? KAMERA[1] : KAMERA[i % KAMERA.length]) }; a.bunyi = i === n - 1 ? [{ nama: 'jreng', dialog: a.dialog.length - 1, saat: 'selesai' }] : []; a.transisi_keluar = { jenis: i === ik - 1 ? 'sapu-atas' : 'potong' };
      a.objek.forEach(o => { if (!(o.pakai in rasa)) return; const d = a.dialog.filter(z => z.siapa === o.pakai); o.emosi = a.dialog[0].siapa === o.pakai ? a.dialog[0].emosi : rasa[o.pakai]; /* pendengar belum bereaksi sebelum gilirannya */ if (i === n - 1 && !d.length) o.emosi = 'licik'; /* yang menang menahan senyum */ if (d.length) rasa[o.pakai] = d[d.length - 1].emosi; if (i) o.masuk = 'diam'; });
    });
    j.adegan[0].teks_layar = [{ teks: isi('a', f.hook[0], h), letak: 'atas' }];
    const q = f.closing, kalah = c[f.kalah || 'a']; const serumah = [c.a, c.b].some(z => /^(ibu|bapak|bimo|nenek|kakek)$/.test(z)); j.unggahan = { teks: [isi('a', f.cap, h), 'Catatannya pakai Dompet Keluarga, tautannya ada di bio.', serumah ? f.tanya : f.tanya.replace('Siapa yang begini di rumah?', 'Temanmu ada yang begini?')].join('\n\n'), tagar: ['#dompetkeluarga', f.warung ? '#ceritawarung' : serumah ? '#komedikeluarga' : '#komedipertemanan', f.tagar] }; j.closing = { kalimat: isi('a', q.kalimat, h), slogan: isi('a', (u.tutup || [])[0] || q.slogan, h), ucap: ringkasUcap(isi('a', (u.tutup || [])[1] || q.ucap, h), u.singkat), tokoh: kalah, rasa: 'malu' }; return j;
  }
  // ---------- Pembuka dari AI ----------
  const SKEMA_BUKA = O({ pilihan: D(O({ a: S })) }), SKEMA_ADU = O({ alasan: S, pilih: { type: 'string', enum: ['1', '2'] } });
  const LARANG = /\b(ternyata|rupanya|padahal aku|dompet keluarga|aplikasi|catatan\w*|ribu|juta|rupiah)\b|[—\d{}[\]:|]|\.\.\.|…/i;
  /** Pembuka dari AI hanya dipakai kalau pendek, membawa barang yang sama, dan panggilannya benar. */
  function bukaSah(K, c, h, x, asli) {
    const a = t(x && x.a), lama = asli.map(([s, kal]) => isi(s, kal, h)), hormat = { a: c.sapa.a.kamu !== 'kamu', b: c.sapa.b.kamu !== 'kamu' }, lain = Object.keys(K.objek).filter(id => orang(K, id) && ![c.a, c.b].includes(id)).map(id => nama(K, id)).filter(z => z !== h.C);
    return (!lama[0].includes(h.C) || a.includes(h.C)) /* yang dituduh tetap orang yang sama */ && [[a, 'a', 0]].every(([s, p, i]) => kata(s) > 2 && kata(s) <= Math.max(11, kata(lama[i]) + 2) && /[.!?]$/.test(s) && !LARANG.test(s) && !(hormat[p] && /\b(kamu|kau|lo|elo)\b|\p{L}mu\b/iu.test(s)) && !(/^\p{Lu}/u.test(c.sapa[p].aku) && /\b(aku|saya|gue)\b/i.test(s)) && !(c.sapa[p].aku === 'saya' && /\baku\b/i.test(s)) && !(c.sapa[p].aku === 'aku' && /\b(saya|gue)\b/i.test(s)) && !lain.some(z => new RegExp(`\\b${z}\\b`, 'i').test(s))) && (!lama.join(' ').toLowerCase().includes(c.barang === undefined ? '' : h.barang) || a.toLowerCase().includes(h.barang));
  }
  const naskahTeks = (c, h, u) => [...u.depan, u.kartu, u.sadar, u.akhir].map((q, i) => `${i + 1}. ${q.map(([s, kal]) => `${h[s.toUpperCase()]}: ${isi(s, kal, h)}`).join(' / ')}`).join('\n');
  function perintahBuka(K, c, h, u, ide) {
    const [x, y] = u.depan[0].map(([s, kal]) => isi(s, kal, h)), ket = s => `${h[s.toUpperCase()]} menyebut dirinya "${c.sapa[s].aku}" dan lawannya "${c.sapa[s].kamu}"`;
    return `Naskah komedi pendek ini sudah jadi. Tulis ulang HANYA ucapan pertama ${h.A} supaya keluhan dari idenya langsung terdengar.

IDE: ${t(ide).slice(0, 500)}

NASKAH:
${naskahTeks(c, h, u)}

Ucapan pertama sekarang: "${x}"
Kirim tiga "pilihan" pengganti ucapan itu ("a").
- Semua ucapan lain tidak berubah. ${h.B} tetap menjawab: "${y}" Jadi artinya harus tetap sama: siapa dituduh, soal apa, dan jawaban itu masih menyambung.
- ${x.toLowerCase().includes(h.barang) ? `Menyebut "${h.barang}", paling` : 'Paling'} banyak 10 kata.
- Bahasa lisan sehari-hari, seperti orang Indonesia mengomel di rumah. Bukan bahasa buku.
- ${ket('a')}.
- Jangan menyebut nominal, catatan, aplikasi, orang lain, atau siapa yang sebenarnya salah.
Balas hanya dengan JSON.`;
  }
  const perintahAdu = (h, satu, dua, sambung, ide) => `Dua pembuka untuk video komedi yang sama, dari ide: "${t(ide).slice(0, 300)}". Mana yang lebih wajar diucapkan orang Indonesia sehari-hari dan paling nyambung dengan lanjutannya? Kalau sama wajarnya, pilih yang menyebut masalah di idenya.

1. ${h.A}: ${satu[0]} / ${h.B}: ${satu[1]}
2. ${h.A}: ${dua[0]} / ${h.B}: ${dua[1]}

LANJUTANNYA: ${sambung}

Tulis "alasan" singkat dulu, lalu "pilih": "1" atau "2". Balas hanya dengan JSON.`;
  // ---------- Alur lengkap ----------
  /**
   * Hasilnya { hasil, kira, r, catatan, lemah }, atau null kalau layarnya belum punya lakon, sehingga cara lama (rancang.js) yang dipakai.
   * alat: { K, SI, PD, R: RANCANG }. minta(perintah, skema, ringan) → jawaban AI.
   */
  async function tulis({ K, SI, PD, R }, { ide, detik, pilih = '', usul = '', closing = false, minta, rapi, lama, lapor = () => {}, r = Math.random }) {
    const layar = pilih ? [pilih] : [...new Set([usul, ...SI.layarUntuk(K, '', ide), ...Object.values(DAFTAR).map(f => f.layar[0])])].filter(id => K.objek[id]), daftar = untuk(K, layar), catatan = []; if (!daftar.length) return null; if (!pilih && usul) { const q = untuk(K, [usul]); if (q.length) daftar.sort((a, b) => q.includes(b) - q.includes(a)); } daftar.layar = pilih || (daftar.length === 1 ? DAFTAR[daftar[0]].layar[0] : 'usaha');
    lapor('Gemini sedang memilih ceritanya…'); let jawab = null; try { jawab = await minta(perintahPilih(K, ide, daftar), SKEMA); } catch (e) { if (/jatah|kunci|sibuk/i.test(e.message)) throw e; } catatan.push(['pilihan', jawab]);
    const p = { ...bahan(K, PD, jawab, daftar, ide, r), ide: t(ide) }, f = DAFTAR[p.k]; p.layar = f.layar.find(id => layar.includes(id) && K.objek[id] && SI.bagian(K, id)[f.bagian]) || f.layar.find(id => layar.includes(id) && K.objek[id]); { const ada = SI.bagian(K, p.layar); if (!SI.isian(K, p.layar, f.bagian)) { const mau = SI.isian(K, f.layar[0], f.bagian), b = Object.keys(ada).find(z => { const i = SI.isian(K, p.layar, z); return i && (!mau || i.jenis === mau.jenis); }); if (!b) return null; p.bagian = b; } }
    const { c, h } = isian(K, PD, R.terbilang, p, r); if (p.bagian) c.kartu.sorot = p.bagian; const q = bagian(c, r, detik <= 25), target = detik > 35 ? detik * 1.2 : detik > 25 ? detik * 1.06 : detik - 5 /* taksiran studio lebih panjang daripada videonya; di video pendek, closing ikut dihitung */; let terbaik = null;
    for (let d = 0; d <= q.desak.length; d++) for (let s = 0; s <= q.selingan.length; s++) for (const [lengkap, hukum] of [[true, true], [false, true], [false, false]]) { if ((s && d < q.desak.length) || (!hukum && detik > 25)) continue; const u = { ...urutan(c, q, d, s, lengkap, hukum), singkat: detik <= 25 }, kira = lama(rapi(rakit(K, R.susun, c, h, u), p.layar)), beda = Math.abs(kira - target) + (lengkap ? 0 : 1.5) + (d || detik <= 25 ? 0 : 3); if (!terbaik || beda < terbaik.beda) terbaik = { u, kira, beda }; }
    const { u } = terbaik; lapor('Gemini sedang menyesuaikan pembukanya…');
    if (!f.tetap) try { const asli = u.depan[0], sah = ((await minta(perintahBuka(K, c, h, u, ide), SKEMA_BUKA)).pilihan || []).filter(x => bukaSah(K, c, h, x, asli)); catatan.push(['pembuka sah', sah.length]);
      if (sah.length) { const satu = asli.map(([s, kal]) => isi(s, kal, h)), dua = [t(sah[0].a), satu[1]], tukar = r() < .5, adu = await minta(perintahAdu(h, tukar ? dua : satu, tukar ? satu : dua, [u.depan[0].slice(2), ...u.depan.slice(1), u.kartu].flat().slice(0, 5).map(([s, kal]) => `${h[s.toUpperCase()]}: ${isi(s, kal, h)}`).join(' / '), ide), SKEMA_ADU, 'sunting'); catatan.push(['adu', { satu, dua, adu, tukar }]); if (String(adu.pilih) === (tukar ? '1' : '2')) u.depan[0] = asli.map((z, i) => (i ? z : [z[0], dua[0], z[2]])); } } catch (e) { catatan.push(['pembuka tetap', String(e.message)]); }
    const j = rapi(rakit(K, R.susun, c, h, u), p.layar); if (!closing) delete j.closing; return { hasil: j, kira: lama(j), r: { ...p, pola: p.k, terbaca: SI.terbaca(K, p.layar, c.kartu.sorot, SI.isiKartu(c.kartu)) }, catatan, lemah: [] };
  }
  return { tulis, situasi, urutIde, KEJADIAN, DAFTAR, HARGA, HUKUMAN, WARUNG, ANCAMAN, SELINGAN, LANGGANAN, sapa, isi, untuk, bahan, isian, bagian, urutan, rakit, bukaSah, naskahTeks, perintahPilih, perintahBuka, tempatUntuk };
})();
if (typeof module !== 'undefined') module.exports = KISAH;
