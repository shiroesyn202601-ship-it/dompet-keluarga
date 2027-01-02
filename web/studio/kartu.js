/**
 * Kartu yang membesar di depan HP pada konten promosi. Digambar sendiri, bukan potongan foto, jadi seluruh isinya bisa mengikuti cerita, dan sisa, selisih,
 * serta persennya dihitung dari angkanya. Foto aplikasinya (tangkapan.js) tetap tampil di belakang, dibuat buram.
 * Bagian yang tidak tercatat di CONTOH (tombol, formulir, grafik) tetap memakai potongan fotonya.
 * Menambah kartu: satu baris di CONTOH. Kode layar dan bagiannya sama dengan SOROT di .github/tangkap-layar.js.
 */
const KARTU = (() => {
  const aman = { jenis: 'saldo', judul: 'Aman dibelanjakan', angka: 65000, akhir: '/hari', ket: '8 hari lagi gajian' }, bulan = { jenis: 'ringkasan', nama: 'Bulan ini', angka: 3900000, dari: 5200000 }, anggaran = { jenis: 'anggaran' }, batas = { jenis: 'baris', ket: 'Batas belanja sebulan' }, rutin = { jenis: 'baris' }, tabungan = { jenis: 'target', nama: 'Liburan keluarga', angka: 3500000, dari: 8000000, ikon: 'liburan' };
  /**
   * layar → bagian → isi contoh. Yang tidak diisi cerita memakai contohnya. judul = tulisan tetap; nama, ket, angka, dari, ikon, daftar = boleh diganti.
   * angka dan dari: dua angka yang dibandingkan, artinya ada di ARTI. tentang: keterangan kartu yang tidak punya foto sendiri di layar.json, jadi muncul di tengah HP.
   * rincian: daftar "nama = jumlah" yang dijumlahkan kartunya; akhir = nama jumlahnya, belum = yang dijumlahkan hanya yang belum dicentang.
   */
  const CONTOH = {
    beranda: { saldo: { jenis: 'saldo', judul: 'Total saldo dompet', angka: 4250000 }, 'masuk-keluar': bulan, aman, jadwal: { ...rutin, nama: 'Iuran BPJS', ket: '3 hari lagi', angka: 300000, ikon: 'obat' } },
    riwayat: { transaksi: { jenis: 'baris', nama: 'Makan siang', ket: 'Makan & Minum · Tunai', angka: 28500, ikon: 'makan', tanda: '−' } },
    dompet: { total: { jenis: 'saldo', judul: 'Total saldo dompet', angka: 4250000 }, rekening: { jenis: 'saldo', nama: 'Uang tunai', angka: 650000 }, tabungan },
    laporan: { masuk: { jenis: 'saldo', judul: 'Pemasukan bulan ini', angka: 5200000 }, keluar: bulan, selisih: bulan }, 'laporan-tahun': { bulan },
    bandingkan: { keluar: { jenis: 'banding', nama: 'Pengeluaran', angka: 3900000, dari: 3400000, ikon: 'umum' }, makan: { jenis: 'banding', nama: 'Makan & Minum', angka: 1250000, dari: 980000, ikon: 'makan' }, selisih: { jenis: 'banding', nama: 'Sisa uang', angka: 1300000, dari: 900000, ikon: 'tabungan', bagus: 'naik' } },
    catatan: { belanja: { jenis: 'daftar', nama: 'Belanja mingguan', daftar: '✓ Beras 5 kg; Telur 1 kg; Minyak goreng; Sabun cuci' } }, papan: { catatan: { jenis: 'daftar', nama: 'Rencana belanja', daftar: '✓ Blender; Rak buku; Sepatu sekolah' } },
    kebiasaan: { beruntun: { jenis: 'beruntun', angka: 12, satuan: 'hari', ket: 'Terbaik: 20 hari' }, menabung: { jenis: 'target', nama: '52 minggu menabung', angka: 500000, dari: 2600000, ikon: 'tabungan' } },
    anggaran: { total: { ...anggaran, nama: 'Semua anggaran', angka: 3100000, dari: 4000000, ikon: 'umum' }, makan: { ...anggaran, nama: 'Makan & Minum', angka: 850000, dari: 1200000, ikon: 'makan' }, belanja: { ...anggaran, nama: 'Belanja Harian', angka: 1300000, dari: 1500000, ikon: 'belanja' } },
    'atur-anggaran': { batas: { ...batas, nama: 'Makan & Minum', angka: 1200000, ikon: 'makan' }, belanja: { ...batas, nama: 'Belanja Harian', angka: 1500000, ikon: 'belanja' }, transportasi: { ...batas, nama: 'Transportasi', angka: 500000, ikon: 'bensin' }, tagihan: { ...batas, nama: 'Tagihan & Utilitas', angka: 800000, ikon: 'listrik' } },
    ringkasan: { selisih: bulan, banding: { jenis: 'banding', nama: 'Pengeluaran', angka: 3900000, dari: 3400000, ikon: 'umum' } }, 'aman-belanja': { sisa: { jenis: 'saldo', judul: 'Sisa anggaran bulan ini', angka: 520000 }, harian: aman },
    'catat-transaksi': { cepat: { jenis: 'ketik', nama: 'Kopi susu', ket: 'Makan & Minum · Tunai', angka: 18000, ikon: 'kopi' } }, patungan: { rincian: { jenis: 'rincian', nama: 'Makan bareng', daftar: '✓ Dinda = 75000; Raka = 75000; Nina = 75000', akhir: 'Belum dibayar', belum: true, tentang: 'bagian tiap orang; yang dicentang sudah bayar, sisanya masih berutang' } },
    rutin: { semua: { jenis: 'rincian', nama: 'Tagihan bulan ini', daftar: 'Kos = 1200000; Listrik = 250000; Internet = 300000', akhir: 'Total', tentang: 'beberapa tagihan sekaligus beserta totalnya' }, listrik: { ...rutin, nama: 'Token listrik', ket: 'Tiap bulan · tanggal 5', angka: 250000, ikon: 'listrik' }, sekolah: { ...rutin, nama: 'SPP sekolah', ket: 'Tiap bulan · tanggal 10', angka: 350000, ikon: 'sekolah' }, iuran: { ...rutin, nama: 'Iuran BPJS', ket: 'Tiap bulan · tanggal 27', angka: 300000, ikon: 'obat' } },
    emas: { nilai: { jenis: 'saldo', judul: 'Nilai jual emas sekarang', angka: 4300000 }, modal: { jenis: 'saldo', judul: 'Total modal beli emas', angka: 3900000 } },
    'cek-beli': { hasil: { jenis: 'vonis', judul: 'Aman dibeli', nada: 'baik', nama: 'Mainan anak', angka: 90000 } }, 'cek-beli-hemat': { hasil: { jenis: 'vonis', judul: 'Bisa, tapi harus berhemat', nada: 'awas', nama: 'Sepatu lari', angka: 850000 } }, 'cek-beli-jangan': { hasil: { jenis: 'vonis', judul: 'Sebaiknya jangan dulu', nada: 'buruk', nama: 'HP baru', angka: 4500000 } },
    struk: { nominal: { ...rutin, nama: 'Belanja mingguan', ket: 'Terbaca dari foto struk', angka: 168500, ikon: 'belanja', tanda: '−' } }, transfer: { jumlah: { ...rutin, nama: 'BCA ke GoPay', ket: 'Transfer antar dompet', angka: 500000, ikon: 'umum' } }, 'harga-barang': { termurah: { ...rutin, nama: 'Minyak goreng 2 L', ket: 'Termurah di Pasar Minggu', angka: 33000, ikon: 'belanja' } },
    tabungan: { target: tabungan }, piutang: { orang: { jenis: 'orang', nama: 'Joko', ket: 'Jatuh tempo 10 hari lagi', angka: 500000 } }, 'laporan-kategori': { makan: { ...anggaran, nama: 'Makan & Minum', angka: 850000, dari: 1200000, ikon: 'makan' }, belanja: { ...anggaran, nama: 'Belanja Harian', angka: 1300000, dari: 1500000, ikon: 'belanja' } }, 'laporan-acara': { acara: { ...rutin, nama: 'Liburan ke pantai', ket: '2 hari · 3 transaksi', angka: 570000, ikon: 'liburan' } },
    kekayaan: { total: { jenis: 'saldo', judul: 'Kekayaan bersih', angka: 73000000 } }, 'tren-kategori': { bulan: { jenis: 'banding', nama: 'Makan & Minum', angka: 1550000, dari: 1880000, ikon: 'makan' } },
    'usaha-kasbon-rinci': { sisa: { jenis: 'orang', nama: 'Rina', ket: 'Jatuh tempo 4 hari lagi', angka: 150000 } }, 'usaha-pemasok': { orang: { jenis: 'orang', nama: 'Toko Bahan Makmur', ket: 'Jatuh tempo 5 hari lagi', angka: 750000 } }, 'usaha-ambil': { jumlah: { jenis: 'saldo', judul: 'Diambil untuk uang rumah', angka: 300000 } }, 'usaha-biaya': { jumlah: { ...rutin, nama: 'Ongkir & bensin', ket: 'Biaya usaha · Laci kas', angka: 85000, ikon: 'bensin', tanda: '−' } },
    'usaha-beranda': { untung: { jenis: 'saldo', judul: 'Untung bulan ini', angka: 2150000 }, jual: { jenis: 'saldo', judul: 'Penjualan hari ini', angka: 250000 } }, 'usaha-riwayat': { transaksi: { jenis: 'baris', nama: 'Penjualan', ket: 'Brownies x2 · Tunai', angka: 130000, ikon: 'paket', tanda: '+' } },
    'usaha-laporan': { jual: { jenis: 'saldo', judul: 'Penjualan bulan ini', angka: 5400000 }, stok: { jenis: 'saldo', judul: 'Belanja stok bulan ini', angka: 2600000 }, untung: { jenis: 'untung', nama: 'Bulan ini', angka: 3250000, dari: 5400000 } },
    'usaha-uang': { laci: { jenis: 'saldo', nama: 'Laci kas', angka: 480000 }, rekening: { jenis: 'saldo', nama: 'Rekening usaha', angka: 3600000 } }, 'usaha-pesanan': { total: { jenis: 'saldo', judul: 'Pesanan belum selesai', angka: 1370000 }, pesanan: { jenis: 'orang', nama: 'Hendra', ket: 'Kue wisuda · diambil besok', angka: 220000 } }, 'usaha-pesanan-rinci': { dibayar: { jenis: 'saldo', judul: 'Sudah dibayar', angka: 150000 }, sisa: { jenis: 'saldo', judul: 'Sisa bayar', angka: 215000 } },
    'usaha-pelanggan': { kasbon: { jenis: 'orang', nama: 'Bu Tini', ket: 'Kasbon · 1 pesanan', angka: 120000 }, pelanggan: { jenis: 'orang', nama: 'Budi', ket: '11 pesanan' } }, 'usaha-kasbon': { total: { jenis: 'saldo', judul: 'Kasbon belum dibayar', angka: 470000 }, orang: { jenis: 'orang', nama: 'Rina', ket: 'Jatuh tempo 4 hari lagi', angka: 150000 } },
    'usaha-kas': { cocok: { jenis: 'kas', judul: 'Tutup kas hari ini', angka: 480000, dari: 480000 } }, 'usaha-tutup-kas': { seharusnya: { jenis: 'kas', judul: 'Tutup kas hari ini', angka: 460000, dari: 480000 } },
  };
  const ALIAS = { 'usaha-gelap': 'usaha-beranda' }, dasar = kode => ALIAS[kode] || kode.replace('-gelap', ''), contoh = kode => CONTOH[dasar(kode)] || {};
  /** Arti "angka" dan "dari" di kartu yang membandingkan dua angka, dan nama hasil hitungannya. */
  const ARTI = { anggaran: ['terpakai', 'batas', 'sisa'], target: ['terkumpul', 'target', 'kurang'], ringkasan: ['pengeluaran', 'pemasukan', 'selisih'], untung: ['belanja dan biaya', 'penjualan', 'untung'], kas: ['uang di laci', 'seharusnya', 'selisih'], banding: ['bulan ini', 'bulan lalu', 'beda'] };
  const arti = i => ARTI[i && i.jenis] || null, uang = n => (n < 0 ? '−' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');
  /** Isi contoh yang ditimpa isi dari cerita. Keterangan contoh yang berisi angka ("8 hari lagi gajian") tidak ikut tampil di kartu yang sudah diisi cerita. */
  const gabung = (i, v = {}) => ({ ...i, ...(v.nama || v.angka || v.dari) && !v.ket && /\d/.test(i.ket || '') && i.satuan !== 'hari' && { ket: '' }, ...Object.fromEntries(['nama', 'ket', 'angka', 'dari', 'ikon', 'daftar'].filter(k => v[k] && i[k] !== undefined).map(k => [k, v[k]])) });
  const jumlah = (x, baca) => baca(x.daftar).filter(z => !(x.belum && z.selesai)).reduce((n, z) => n + (z.angka || 0), 0), pendek = n => (n >= 1e6 && n % 1e5 === 0 ? String(n / 1e6).replace('.', ',') + 'jt' : n >= 1000 && n % 1000 === 0 ? n / 1000 + 'rb' : n.toLocaleString('id-ID')), ketikan = x => `${x.nama.toLowerCase()} ${pendek(x.angka)}`;
  const persen = (a, b) => (b ? Math.round(a / b * 100) : 0);
  /** Kalimat hasil hitungan di bawah kartu → { teks, nada: baik | awas | buruk | biasa }. */
  function hasil(x) {
    const sisa = x.dari - x.angka, p = persen(x.angka, x.dari);
    if (x.jenis === 'anggaran') return sisa < 0 ? { teks: `Lewat ${uang(-sisa)}`, nada: 'buruk' } : !sisa ? { teks: 'Pas habis', nada: 'awas' } : p >= 80 ? { teks: `Hampir habis, sisa ${uang(sisa)}`, nada: 'awas' } : { teks: `Sisa ${uang(sisa)}`, nada: 'baik' };
    if (x.jenis === 'target') return sisa <= 0 ? { teks: 'Target tercapai', nada: 'baik' } : { teks: `Kurang ${uang(sisa)} lagi`, nada: 'biasa' };
    if (x.jenis === 'kas') return !sisa ? { teks: 'Cocok', nada: 'baik' } : { teks: `${sisa > 0 ? 'Kurang' : 'Lebih'} ${uang(Math.abs(sisa))}`, nada: sisa > 0 ? 'buruk' : 'awas' };
    if (x.jenis === 'banding') { const b = persen(Math.abs(sisa), x.dari), naik = sisa < 0; return !sisa ? { teks: 'Sama dengan bulan lalu', nada: 'biasa' } : { teks: naik && x.angka % x.dari === 0 ? `Naik ${x.angka / x.dari}x lipat dari bulan lalu` : `${naik ? 'Naik' : 'Turun'} ${b}% dari bulan lalu`, nada: naik === (x.bagus === 'naik') ? 'baik' : 'buruk', naik }; }
    return { teks: uang(sisa), nada: sisa < 0 ? 'buruk' : 'baik' };
  }
  /** Semua nominal yang kelihatan di kartu, termasuk hasil hitungannya. */
  const tampil = (x, baca) => (x.jenis === 'rincian' ? [...new Set([...baca(x.daftar).map(z => z.angka), jumlah(x, baca)])].filter(Boolean) : arti(x) && x.dari ? [x.angka, x.dari, Math.abs(x.dari - x.angka)] : [x.angka]).filter(Boolean);
  /** Yang dibaca penonton, untuk dicocokkan AI. baca: pembaca daftar centang. */
  function terbaca(x, baca) {
    const a = arti(x), nama = x.judul || x.nama; if (x.jenis === 'daftar') return `${nama}: ${baca(x.daftar).map(z => `${z.teks} (${z.selesai ? 'sudah' : 'belum'} dicentang)`).join(', ')}`; if (x.jenis === 'rincian') return `${nama}: ${baca(x.daftar).map(z => `${z.teks} ${uang(z.angka || 0)}${x.belum ? z.selesai ? ' (sudah bayar)' : ' (belum bayar)' : ''}`).join(', ')} | ${x.akhir} ${uang(jumlah(x, baca))}`; if (x.satuan === 'hari') return `${x.angka} hari beruntun | ${x.ket}`; if (x.jenis === 'ketik') return `diketik "${ketikan(x)}", lalu langsung tercatat: [ikon ${x.ikon}] ${x.nama} | ${x.ket} | ${uang(x.angka)}`; if (x.jenis === 'vonis') return `${x.judul} | ${x.nama} | ${uang(x.angka)}`;
    return [x.ikon && `[ikon ${x.ikon}]`, nama, x.ket, ...(a ? [`${a[0]} ${uang(x.angka)}`, `${a[1]} ${uang(x.dari)}`, (x.jenis === 'ringkasan' || x.jenis === 'untung' ? a[2] + ' ' : '') + hasil(x).teks] : [x.angka && (x.tanda || '') + uang(x.angka) + (x.akhir || '')])].filter(Boolean).join(' | ');
  }
  /**
   * Menebak isi angka dari kalimatnya: "jajan tiga ratus ribu dari batas lima ratus ribu" → { angka: 300000, dari: 500000 }; "sisa dua ratus ribu" menggeser yang terpakai.
   * sebut: pembaca nominal. Yang tidak disebut memakai isi sekarang.
   */
  function tebak(i, kalimat, sebut, kini = {}) {
    if (!arti(i) || !i.dari) { const n = kalimat.flatMap(sebut)[0]; return n ? { angka: n } : {}; }
    const DARI = { anggaran: /batas|dari\b|jatah|anggaran/, target: /target|dari\b|butuh/, ringkasan: /gaji|pemasukan|masuk|dari\b|penghasilan/, untung: /penjualan|jualan|omzet|laku|terjual|dari\b/, kas: /seharusnya|harusnya|catatan|dari\b/, banding: /bulan lalu|kemarin|dari\b|sebelumnya/ }[i.jenis], KURANG = { kas: /kurang|selisih|hilang/, target: /kurang/, banding: /turun|hemat|berkurang/ }[i.jenis] || /sisa|selisih|tinggal|untung/, LEBIH = i.jenis === 'banding' ? /naik|bengkak|tambah/ : /lewat|lebih|jebol|minus|tekor|nombok|bengkak/;
    const h = {}; let beda = null; kalimat.forEach(s => String(s || '').toLowerCase().replace(/[;!?]|[,.](?!\d)|\b(?=(?:padahal|dari|tapi|sisa(?:nya)?|tinggal|lewat|kurang|batas(?:nya)?|jatah(?:nya)?|gaji|target(?:nya)?|seharusnya|harusnya|untung(?:nya)?)\b)/g, '|').split('|').reduce((bawa, p) => {
      const n = sebut(p)[0], t = bawa + ' ' + p; if (!n) return p.trim().split(/\s+/).length < 4 ? t : ''; if (KURANG.test(t)) beda ??= n; else if (LEBIH.test(t)) beda ??= -n; else if (DARI.test(t)) h.dari ??= n; else h.angka ??= n; return ''; }, ''));
    if (beda !== null) { const d = h.dari || kini.dari || i.dari; if (h.angka && !h.dari) h.dari = h.angka + beda; else if (!h.angka) h.angka = d - beda; } ['angka', 'dari'].forEach(k => { if (!(h[k] > 0)) delete h[k]; }); return h;
  }

  // ---------- Menggambar (butuh kanvas g). Satuannya piksel layar HP, lebar kartu 330. ----------
  const W = 330, TEMA = { terang: { kartu: '#ffffff', teks: '#0c111d', redup: '#667085', garis: '#e9ecf1', baik: '#079455', awas: '#b76e00', buruk: '#d63c2f', biasa: '#475467' }, gelap: { kartu: '#273136', teks: '#f4f7f8', redup: '#a9b6bb', garis: '#3b484e', baik: '#a2e57b', awas: '#ffc46b', buruk: '#ff8593', biasa: '#c6d1d5' } };
  const tinggi = (x, baca) => ({ baris: 84, orang: 84, ketik: 158, rincian: 100 + 33 * (x.jenis === 'rincian' ? baca(x.daftar).length : 0), vonis: 112, anggaran: 130, target: 130, ringkasan: 158, untung: 158, kas: 158, beruntun: 146, banding: 172, daftar: 92 + 34 * (x.daftar ? baca(x.daftar).length : 0), saldo: x.ket ? 124 : 106 })[x.jenis];
  /** Satu tulisan. Yang terlalu panjang dikecilkan sampai 70%, lalu dipotong dengan titik-titik. Hasilnya lebar tulisan. */
  function kata(s, x, y, px, tebal, warna, { kanan, lega = 400, rapat = 0 } = {}) {
    const huruf = p => { g.font = `${tebal} ${p}px "Plus Jakarta Sans", sans-serif`; g.letterSpacing = rapat * p + 'px'; return g.measureText(s).width; }; s = String(s); let w = huruf(px); if (w > lega) { w = huruf(Math.max(px * .7, px * lega / w)); while (w > lega && s.length > 2) { s = s.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; w = g.measureText(s).width; } }
    g.fillStyle = warna; g.textAlign = kanan ? 'right' : 'left'; g.fillText(s, x, y); g.textAlign = 'left'; g.letterSpacing = '0px'; return w;
  }
  const lintasan = (x, y, w, t, isi, warna, dasarnya) => { kotak(x, y, w, t, t / 2, dasarnya); if (isi > 0) kotak(x, y, Math.max(t, w * Math.min(1, isi)), t, t / 2, warna); };
  const api = (x, y, s, nyala, mati) => { g.save(); g.translate(x, y); g.scale(s, s); const lidah = (c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-17 * k, 20, -19 * k, 3, -9 * k, -7 * k + 4); g.bezierCurveTo(-8 * k, 0, -4 * k, 1, -3 * k, -2); g.bezierCurveTo(-7 * k, -12 * k, 0, -19 * k, 4 * k, -22 * k); g.bezierCurveTo(4 * k, -12 * k, 18 * k, -6 * k, 16 * k, 7); g.bezierCurveTo(15 * k, 16, 8 * k, 20, 0, 20); g.fill(); }; lidah(nyala ? '#f2642b' : mati, 1); if (nyala) lidah('#ffc247', .52); g.restore(); };
  /** x: isi lengkap (gabung). p: 0..1 kemajuan animasi batangnya. gambarIkon(kode, x, y, sisi). Digambar dari sudut kiri atas 0,0. */
  function gambar(x, { gelap, usaha, p = 1, urut = 1, gambarIkon, baca }) {
    const T = TEMA[gelap ? 'gelap' : 'terang'], A = usaha ? (gelap ? '#b9a4ff' : '#2653a3') : gelap ? '#5fdcd3' : '#0e7c86', H = tinggi(x, baca), nama = x.judul || x.nama, a = arti(x), R = a && hasil(x);
    if (x.jenis === 'saldo') {
      const w = g.createLinearGradient(0, 0, W, H); (usaha ? ['#10234e', '#2653a3'] : ['#053b41', '#0e7c86']).forEach((c, i) => w.addColorStop(i, c)); g.fillStyle = w; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; [50, 80, 110, 140].forEach(r => { g.beginPath(); g.arc(W - 20, 10, r, 0, 7); g.stroke(); });
      kata(nama, 20, 36, 14.5, 600, 'rgba(255,255,255,.86)', { lega: 290 }); const akhir = x.akhir || '', l = kata(uang(x.angka), 20, 78, 35, 800, '#ffffff', { lega: akhir ? 220 : 290, rapat: -.02 }); if (akhir) kata(akhir, 24 + l, 78, 17, 700, 'rgba(255,255,255,.86)'); if (x.ket) kata(x.ket, 20, 104, 13.5, 500, 'rgba(255,255,255,.8)', { lega: 290 }); return;
    }
    g.fillStyle = T.kartu; g.fillRect(0, 0, W, H);
    if (x.jenis === 'vonis') { // hasil "Cek sebelum beli": tandanya mengikuti nada, centang, seru, atau silang
      const c = T[x.nada]; g.globalAlpha *= .12; g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha /= .12; g.fillStyle = c; g.beginPath(); g.arc(46, 56, 25, 0, 7); g.fill(); g.strokeStyle = T.kartu; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath();
      (x.nada === 'baik' ? [[35, 57, 43, 65, 58, 48]] : x.nada === 'awas' ? [[46, 44, 46, 58], [46, 68, 46, 68.1]] : [[37, 47, 55, 65], [55, 47, 37, 65]]).forEach(q => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); }); g.stroke();
      kata(x.judul, 86, 51, 19, 800, T.teks, { lega: 228 }); kata(`${x.nama} · ${uang(x.angka)}`, 86, 76, 14, 600, T.redup, { lega: 228 }); return;
    }
    if (x.jenis === 'baris' || x.jenis === 'orang') {
      if (x.jenis === 'orang') { kotak(18, 20, 44, 44, 13, gelap ? '#37406a' : '#dfe8fb'); g.textAlign = 'center'; const s = (x.nama.replace(/^((warung|toko|bu|ibu|pak|bapak|mbak|mas|kak|bang|mang|abang|nenek|kakek|om|tante)\s+)+/i, '') || x.nama)[0].toUpperCase(); g.font = '800 20px "Plus Jakarta Sans", sans-serif'; g.fillStyle = gelap ? '#c9d6ff' : '#2653a3'; g.fillText(s, 40, 49); g.textAlign = 'left'; } else gambarIkon(x.ikon, 18, 20, 44);
      const n = x.angka ? kata((x.tanda || '') + uang(x.angka), W - 18, 48, 17, 800, x.tanda === '+' ? T.baik : T.teks, { kanan: true, lega: 130 }) : 0, lega = W - 18 - 74 - n - (n ? 12 : 0); kata(nama, 74, x.ket ? 38 : 48, 16.5, 700, T.teks, { lega }); if (x.ket) { const telat = /^terlambat/i.test(x.ket); kata(x.ket, 74, 59, 12.5, telat ? 700 : 500, telat ? T.buruk : T.redup, { lega }); } return;
    }
    if (x.jenis === 'ketik') { // kolom "Ketik cepat": tulisannya muncul huruf demi huruf, lalu jadi satu catatan
      const s = ketikan(x), n = Math.ceil(s.length * Math.min(1, p / .6)), q = jepit((p - .65) / .35); kotak(18, 16, W - 36, 46, 14, A); kotak(20, 18, W - 40, 42, 12, T.kartu); const l = kata(s.slice(0, n), 34, 45, 17, 600, T.teks, { lega: 250 }); blok(37 + l, 29, 2, 21, A); const a0 = g.globalAlpha; g.globalAlpha = a0 * q; kata('Terisi sendiri, tinggal simpan', 18, 86, 12.5, 700, T.baik);
      gambarIkon(x.ikon, 18, 98, 44); const m = kata('−' + uang(x.angka), W - 18, 126, 17, 800, T.teks, { kanan: true, lega: 130 }), lega = W - 104 - m; kata(nama, 74, x.ket ? 116 : 126, 16.5, 700, T.teks, { lega }); if (x.ket) kata(x.ket, 74, 137, 12.5, 500, T.redup, { lega }); g.globalAlpha = a0; return;
    }
    if (x.jenis === 'rincian') {
      const q = baca(x.daftar), a0 = g.globalAlpha, tampak = i => { g.globalAlpha = a0 * jepit((urut * (q.length + .4) - i) * 5); }; kata(nama, 18, 35, 17, 700, T.teks, { lega: 294 }); q.forEach((z, i) => { tampak(i); const y = 66 + i * 33, lunas = x.belum && z.selesai, m = kata(uang(z.angka || 0), W - 18, y, 15.5, 700, lunas ? T.redup : T.teks, { kanan: true }); if (x.belum) { g.fillStyle = lunas ? T.baik : T.awas; g.beginPath(); g.arc(24, y - 5, 5, 0, 7); g.fill(); } const l = kata(z.teks, x.belum ? 38 : 18, y, 15, 500, lunas ? T.redup : T.teks, { lega: 190 - (x.belum ? 20 : 0) }); if (x.belum) kata(lunas ? 'sudah bayar' : 'belum bayar', 46 + l, y, 13, 700, lunas ? T.baik : T.awas, { lega: Math.max(20, W - 74 - l - m) }); });
      tampak(q.length); const y = 52 + q.length * 33, n = jumlah(x, baca); kotak(18, y, W - 36, 1.5, 0, T.garis); kata(x.belum && !n ? 'Semua sudah bayar' : x.akhir, 18, y + 30, 15.5, 700, x.belum && !n ? T.baik : T.teks); if (n) kata(uang(n), W - 18, y + 31, 20, 800, x.belum ? T.awas : T.teks, { kanan: true, lega: 180 }); g.globalAlpha = a0; return;
    }
    if (x.jenis === 'anggaran' || x.jenis === 'target') {
      const q = x.angka / x.dari, c = R.nada === 'biasa' || R.nada === 'baik' ? A : T[R.nada], pr = kata(persen(x.angka, x.dari) + '%', W - 18, 38, 17, 800, c, { kanan: true }); gambarIkon(x.ikon, 18, 18, 44); kata(nama, 74, 38, 16.5, 700, T.teks, { lega: 228 - pr }); kata(`${uang(x.angka)} dari ${uang(x.dari)}`, 74, 59, 13, 500, T.redup, { lega: 238 }); lintasan(18, 78, W - 36, 10, q * p, c, T.garis); kata(R.teks, 18, 112, 14, 700, R.nada === 'baik' ? T.baik : T[R.nada], { lega: 294 }); return;
    }
    if (x.jenis === 'ringkasan' || x.jenis === 'untung' || x.jenis === 'kas') {
      const baris = (n, v, y, c) => { kata(n[0].toUpperCase() + n.slice(1), 18, y, 14.5, 500, T.redup); kata(v, W - 18, y, 15.5, 700, c, { kanan: true }); }; kata(nama, 18, 34, 16.5, 700, T.teks, { lega: 294 }); baris(a[1], uang(x.dari), 64, x.jenis === 'kas' ? T.teks : T.baik); baris(a[0], (x.jenis === 'kas' ? '' : '−') + uang(x.angka), 90, x.jenis === 'kas' ? T.teks : T.buruk); kotak(18, 104, W - 36, 1.5, 0, T.garis);
      const akhir = x.jenis !== 'ringkasan' ? a[2] : x.angka > x.dari ? 'kurang' : 'sisa'; kata(akhir[0].toUpperCase() + akhir.slice(1), 18, 135, 15.5, 700, T.teks); kata(R.teks.replace(/^−(?=Rp)/, x.jenis === 'ringkasan' ? '' : '−'), W - 18, 136, 20, 800, T[R.nada], { kanan: true, lega: 210 }); return;
    }
    if (x.jenis === 'banding') {
      const maks = Math.max(x.angka, x.dari), baris = (n, v, y, c) => { kata(n, 18, y, 13, 600, T.redup); kata(uang(v), W - 18, y, 14.5, 700, T.teks, { kanan: true }); lintasan(18, y + 8, W - 36, 9, v / maks * p, c, T.garis); }; gambarIkon(x.ikon, 16, 14, 30); kata(nama, 54, 35, 16.5, 700, T.teks, { lega: 258 }); baris('Bulan lalu', x.dari, 66, gelap ? '#6d7d84' : '#a9b4c0'); baris('Bulan ini', x.angka, 104, A);
      if (R.naik !== undefined) { const s = R.naik ? -1 : 1; g.fillStyle = T[R.nada]; g.beginPath(); g.moveTo(18, 146 - s * 5); g.lineTo(30, 146 - s * 5); g.lineTo(24, 146 + s * 6); g.fill(); } kata(R.teks, R.naik === undefined ? 18 : 37, 151, 14, 700, T[R.nada], { lega: 276 }); return;
    }
    if (x.jenis === 'beruntun') {
      api(40, 42, 1.05, true); kata(`${x.angka} hari beruntun`, 74, 41, 21, 800, T.teks, { lega: 238 }); kata(x.ket, 74, 62, 13, 500, T.redup, { lega: 238 }); const n = Math.min(7, x.angka); for (let i = 0; i < 7; i++) { const cx = 35 + i * 43.4, hidup = i < n; g.fillStyle = hidup ? (gelap ? '#4a382f' : '#fff0e4') : T.garis; g.beginPath(); g.arc(cx, 103, 18, 0, 7); g.fill(); if (p * 7 >= i) api(cx, 104, .5, hidup, gelap ? '#56646a' : '#c9d0d8'); } return;
    }
    const q = baca(x.daftar), selesai = q.filter(z => z.selesai).length; kata(nama, 18, 35, 17, 700, T.teks, { lega: 294 }); kata(`${selesai} dari ${q.length} selesai`, 18, 56, 12.5, 600, T.redup); lintasan(18, 67, W - 36, 5, selesai / q.length * p, T.baik, T.garis);
    q.forEach((z, i) => { const y = 84 + i * 34; if (z.selesai) { kotak(18, y, 22, 22, 7, T.baik); g.strokeStyle = gelap ? '#1d282c' : '#ffffff'; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(23.5, y + 11.5); g.lineTo(27.5, y + 15.5); g.lineTo(34.5, y + 7); g.stroke(); } else { g.strokeStyle = T.redup; g.lineWidth = 2; g.beginPath(); g.roundRect(19, y + 1, 20, 20, 6); g.stroke(); } const l = kata(z.teks, 52, y + 16.5, 15, 500, z.selesai ? T.redup : T.teks, { lega: 260 }); if (z.selesai) { g.fillStyle = T.redup; g.fillRect(52, y + 11, l, 1.2); } });
  }
  return { W, CONTOH, contoh, arti, gabung, hasil, tampil, terbaca, tebak, tinggi, gambar };
})();
if (typeof module !== 'undefined') module.exports = KARTU;
