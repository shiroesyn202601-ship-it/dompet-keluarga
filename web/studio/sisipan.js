/**
 * Sisipan promosi: konten yang wajib memperlihatkan aplikasinya. Dua bagian yang selalu ada:
 *   - satu adegan atau slide berisi HP besar dengan tangkapan layar (tangkapan.js), dan bagian yang dibahas membesar di depannya;
 *   - closing (closing.js) di akhir, dipasang studio.js.
 * AI diminta menulisnya (perintah), hasilnya diperiksa (kurang), lalu dijamin ada walaupun AI-nya lupa (video, gambar).
 */
if (typeof module !== 'undefined' && !globalThis.KARTU) globalThis.KARTU = require('./kartu.js');
const SISIPAN = (() => {
  const MEREK = 'Dompet Keluarga', AWAL = 'layar-', layarKah = id => String(id || '').startsWith(AWAL);
  /** Apa yang benar-benar terlihat di tiap layar, supaya ucapan tokohnya cocok dengan gambarnya. Layar baru yang belum ada di sini memakai namanya. */
  const KET = {
    beranda: 'total saldo semua dompet, pemasukan dan pengeluaran bulan ini, uang yang aman dibelanjakan per hari, dan tagihan yang akan datang', riwayat: 'daftar semua pengeluaran dan pemasukan per hari, lengkap dengan kategorinya', dompet: 'saldo tiap dompet, rekening, dan tabungan dalam satu halaman', laporan: 'pengeluaran, pemasukan, dan selisih bulan ini, beserta sorotannya', 'laporan-tahun': 'pemasukan dan pengeluaran setahun, dengan pengeluaran tiap bulan dalam 12 kotak: makin terang makin besar',
    bandingkan: 'pengeluaran tiap kategori beberapa bulan, berdampingan, jadi kelihatan kategori mana yang naik', catatan: 'kalender berisi daftar belanja dan pengingat yang bisa dicentang', kebiasaan: 'hitungan hari beruntun mencatat, dan tantangan menabung mingguan', 'catat-transaksi': 'mencatat pengeluaran dengan mengetik singkat, suara, atau foto struk', anggaran: 'batas belanja sebulan tiap kategori: mana yang masih sisa, hampir habis, atau sudah lewat', 'atur-anggaran': 'menentukan batas belanja bulanan tiap kategori',
    papan: 'catatan bersama seisi rumah, seperti daftar belanja dan ukuran baju anak', ringkasan: 'pemasukan dikurangi pengeluaran satu bulan, dibanding bulan lalu', 'aman-belanja': 'sisa anggaran dibagi sisa hari, jadi tahu boleh belanja berapa per hari', rutin: 'daftar tagihan dan pengeluaran rutin beserta tanggal berikutnya', zakat: 'perkiraan zakat harta dan zakat penghasilan', emas: 'nilai tabungan emas sekarang, serta untung atau ruginya', patungan: 'membagi tagihan makan bareng dan mencatat siapa yang belum bayar', buku: 'beberapa buku keuangan terpisah, misalnya buku keluarga dan buku usaha', aktivitas: 'siapa di keluarga yang mencatat apa, dan kapan',
    'cek-beli': 'hasil cek sebelum membeli: aman dibeli', 'cek-beli-hemat': 'hasil cek sebelum membeli: bisa, tapi harus berhemat', 'cek-beli-jangan': 'hasil cek sebelum beli: sebaiknya jangan dulu',
    suara: 'mengucapkan beberapa pengeluaran sekaligus, lalu semuanya tercatat sendiri', struk: 'memfoto struk, lalu total dan kategorinya terisi sendiri', transfer: 'memindahkan uang antar dompet, misalnya dari bank ke e-wallet', 'harga-barang': 'harga barang dari struk: naik, turun, dan toko termurah',
    tabungan: 'tabungan bertarget: sudah terkumpul berapa dan perkiraan bulan tercapainya', piutang: 'siapa yang meminjam uang, berapa, kapan jatuh temponya, dan tombol mengingatkannya', tantangan: 'pilihan tantangan, seperti beberapa hari tanpa jajan atau celengan harian', periode: 'memilih tanggal gajian, supaya hitungan sebulan dimulai dari tanggal itu', 'buku-baru': 'membuat buku baru: keuangan keluarga atau catatan usaha',
    'laporan-kategori': 'pengeluaran sebulan per kategori, beserta batas anggaran bulanannya', 'laporan-harian': 'kalender satu bulan: hari mana yang belanjanya paling besar', 'laporan-acara': 'total biaya tiap acara, seperti liburan atau hari raya', 'laporan-bagikan': 'rapor bulanan dan kilas balik setahun yang bisa dijadikan video', kekayaan: 'kekayaan bersih tiap bulan: dompet, tabungan, dan aset dikurangi utang', 'tren-kategori': 'pengeluaran satu kategori tiap bulan selama setahun',
    rapor: 'nilai keuangan satu bulan, dari D sampai A', 'kilas-balik': 'cerita uang setahun yang diputar seperti story', story: 'rangkuman satu bulan berbentuk gambar story, tanpa nominal', anggota: 'siapa saja yang ikut mencatat di buku keluarga, dan cara mengundangnya', samar: 'semua angka disamarkan, jadi aman dibuka di depan orang lain', sholat: 'jadwal sholat hari ini dan arah kiblat', pintasan: 'memilih tombol pintasan yang tampil di Beranda', cadangan: 'mengunduh semua catatan untuk dibuka di Excel',
    'usaha-nota': 'nota pesanan bergambar QRIS yang siap dikirim lewat WhatsApp', 'usaha-qris': 'gambar QRIS usaha yang bisa langsung ditunjukkan ke pembeli', 'usaha-pesanan-baru': 'mencatat pesanan baru: rasa, ukuran, tulisan, dan nama pelanggan', 'usaha-pelanggan-rinci': 'semua pesanan satu pelanggan dan totalnya', 'usaha-kasbon-rinci': 'sisa kasbon satu pelanggan, riwayat bayarnya, dan pesan pengingatnya', 'usaha-pemasok': 'utang belanja stok ke pemasok dan kapan harus dibayar', 'usaha-ambil': 'mengambil uang usaha untuk rumah, tercatat di kedua buku', 'usaha-biaya': 'mencatat biaya usaha seperti kemasan, listrik, atau ongkir', 'usaha-jenis': 'mengatur jenis pesanan dan isiannya sendiri',
    'usaha-beranda': 'untung bulan ini, penjualan hari ini, dan hal yang perlu ditindak', 'usaha-riwayat': 'penjualan, belanja stok, dan biaya usaha per hari', 'usaha-laporan': 'untung rugi usaha: penjualan dikurangi belanja stok dan semua biaya', 'usaha-uang': 'uang usaha di laci, rekening, dan saldo QRIS, terpisah dari uang pribadi', 'usaha-pesanan': 'pesanan yang belum selesai, kapan diambil, dan sisa bayarnya', 'usaha-pesanan-rinci': 'rincian satu pesanan, uang muka, dan sisa yang harus dibayar', 'usaha-pelanggan': 'daftar pelanggan, pesanannya, dan kasbonnya', 'usaha-kasbon': 'siapa yang masih berutang, berapa, dan kapan jatuh temponya', 'usaha-kas': 'riwayat tutup kas tiap hari: cocok atau kurang', 'usaha-jual': 'mencatat penjualan tunai, QRIS, transfer, atau kasbon', 'usaha-belanja': 'mencatat belanja stok, bisa dari foto nota', 'usaha-tutup-kas': 'menghitung uang di laci dan langsung tahu selisihnya',
  };
  /** Ikon kartu yang isinya diganti: kode → [ikon di aplikasi, nama kategorinya, kata yang cocok]. Gambarnya difoto dari aplikasi (layar/ikon.webp), urutannya sama. Yang di atas dicoba lebih dulu. */
  const IKON = {
    kopi: ['☕', 'Makan & Minum', /kopi|cafe|kafe|boba|teh\b/], makan: ['🍜', 'Makan & Minum', /makan|jajan|sarapan|bakso|nasi|mie|ayam|seblak|martabak|camilan|cemilan|snack|roti|sate|gorengan|es krim|minum/], susu: ['🍼', 'Anak', /susu|popok|bayi|diaper/], belanja: ['🛒', 'Belanja Harian', /belanja|sayur|sembako|dapur|pasar|beras|minyak|telur|sabun|galon|warung/], bensin: ['⛽', 'Transportasi', /bensin|pertalite|pertamax|bbm|solar/], ojek: ['🛵', 'Transportasi', /motor|ojek|ojol/], mobil: ['🚗', 'Transportasi', /mobil|parkir|tol\b|transport|angkot|taksi/],
    servis: ['🔧', 'Rumah Tangga', /servis|service|bengkel|oli\b|perbaikan|tukang/], listrik: ['💡', 'Tagihan & Utilitas', /listrik|token|tagihan|pln|pdam|air\b|utilitas|gas\b/], pulsa: ['📞', 'Tagihan & Utilitas', /pulsa|telepon|internet|wifi|kuota|paket data/], rumah: ['🏠', 'Rumah Tangga', /rumah|kos\b|kontrakan|sewa|kpr|perabot/], obat: ['💊', 'Kesehatan', /obat|bpjs|dokter|sehat|vitamin|klinik|sakit/], sekolah: ['📚', 'Pendidikan', /sekolah|spp|buku|les\b|kuliah|kursus|seragam|pendidikan/], anak: ['👶', 'Anak', /anak|mainan|boneka|capit/],
    game: ['🎮', 'Hiburan', /game|gim|top ?up|diamond|skin\b/], hiburan: ['🎬', 'Hiburan', /nonton|film|bioskop|hiburan|konser|langganan|streaming|karaoke/], baju: ['👕', 'Belanja Pribadi', /baju|kaos|celana|jilbab|sepatu|tas\b|sweater|jaket|pakaian|fashion/], sedekah: ['🤲', 'Sosial & Donasi', /sedekah|donasi|infak|zakat|sosial|sumbangan/], keluarga: ['👪', 'Keluarga', /orang tua|ibu|ayah|mertua|keluarga|kiriman/], hadiah: ['🎁', 'Hadiah', /hadiah|kado|ulang tahun|thr/], nikah: ['💍', 'Sosial & Donasi', /nikah|kondangan|hajatan/], hewan: ['🐱', 'Hewan', /kucing|anjing|hewan|ikan cupang/],
    liburan: ['🏖️', 'Liburan', /libur|wisata|pantai|piknik|hotel/], jalan: ['✈️', 'Liburan', /tiket|pesawat|mudik|kereta/], cicilan: ['💳', 'Cicilan', /cicil|kredit|paylater|pinjol|utang|kartu/], hp: ['📱', 'Belanja Pribadi', /\bhp\b|ponsel|gadget/], pajak: ['🧾', 'Tagihan & Utilitas', /pajak|stnk|pbb/], asuransi: ['🛡️', 'Asuransi', /asuransi|darurat/], tabungan: ['🐷', 'Tabungan', /tabung|nabung|celengan|arisan/], gaji: ['💼', 'Gaji', /gaji|kerja|bonus|honor/], paket: ['📦', 'Belanja Pribadi', /paket|online|ongkir|checkout/], umum: ['🏷️', 'Lainnya', /^$/],
  };
  const tebakIkon = s => { const t = String(s || '').toLowerCase(); return (Object.entries(IKON).find(([, x]) => x[2].test(t)) || ['umum'])[0]; };
  const ket = (K, id) => KET[id.slice(AWAL.length)] || ((K.objek[id] || {}).judul || '').toLowerCase(), bagian = (K, id) => (K.objek[id] || {}).sorot || {};
  /** Semua tangkapan layar yang punya bagian untuk disorot: [[kode, nama, buku]]. */
  const semua = K => Object.entries(K.objek).filter(([id]) => layarKah(id) && Object.keys(bagian(K, id)).length).map(([id, o]) => [id, o.judul || o.nama, o.buku || '']);
  /** Layar pelengkap: ada di Pustaka dan bisa dipilih pengguna, tetapi tidak ditawarkan ke AI supaya perintahnya tidak kepanjangan. */
  const PELENGKAP = /^layar-(pintasan|cadangan|buku-baru|sholat|periode|transfer|story|kilas-balik|tren-kategori|laporan-(kategori|bagikan|harian|acara)|kekayaan|rapor|samar|tantangan|anggota|cek-beli-hemat|suara|struk|tabungan|piutang|usaha-(nota|jenis|biaya|ambil|pemasok|qris|pelanggan-rinci|pesanan-baru|kasbon-rinci))$/;
  /** Yang ditawarkan ke AI: pilihan pengguna saja, atau semuanya tanpa kembaran mode gelap dan layar pelengkap. */
  const sah = (K, pilih) => (pilih && K.objek[pilih] ? pilih : ''), tawaran = (K, pilih) => (sah(K, pilih) ? [pilih] : semua(K).map(x => x[0]).filter(id => !/-gelap$/.test(id) && !PELENGKAP.test(id)));
  const wajibAda = K => { if (!semua(K).length) throw Error('Tangkapan layar aplikasinya belum termuat. Muat ulang halaman ini, lalu coba lagi.'); };
  /** Bagian yang disorot: yang diminta kalau ada di layar itu, atau yang paling pantas. */
  const pilihSorot = (K, id, mau) => { const q = bagian(K, id), m = String(mau || '').trim().toLowerCase(); return q[m] ? m : q.aman ? 'aman' : Object.keys(q)[0] || ''; };

  // ---------- Angka yang diucapkan dan angka yang terlihat ----------
  const SATUAN = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 }, GAUL = { goceng: 5000, ceban: 10000, gocap: 50000 }, KALI = { ribu: 1e3, rb: 1e3, k: 1e3, juta: 1e6, jt: 1e6, miliar: 1e9 };
  /** Semua nominal uang di satu kalimat: "seratus ribu", "1,2 juta", "Rp150.000", "50rb". Hitungan biasa (tanggal 25, dua boneka) tidak ikut. */
  function nominal(teks) {
    const h = []; let jml = 0, kini = 0, d = null, kali = 0, uang = false, setengah = false;
    const nilai = () => kini + (d || 0) + (setengah ? .5 : 0), habis = () => { const sisa = nilai(); let n = jml + (setengah && kali ? .5 * kali : sisa >= 100 || (!jml && uang) ? sisa : 0); if ((kali || uang) && n > 0) h.push(Math.round(n)); jml = kini = kali = 0; d = null; uang = setengah = false; };
    (String(teks || '').toLowerCase().match(/\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?|[a-z]+|[^\sa-z\d]/g) || []).forEach(t => {
      if (t === 'rp') { habis(); uang = true; } else if (t === '.' && uang && !nilai()) { /* Rp. 50.000 */ } else if (/^\d/.test(t)) { if (/\.\d{3}/.test(t)) { if (jml || nilai()) habis(); uang = true; } else if (d !== null) habis(); d = +t.replace(/\./g, '').replace(',', '.'); }
      else if (SATUAN[t]) d = SATUAN[t]; else if (GAUL[t]) { habis(); h.push(GAUL[t]); } else if (t === 'setengah') setengah = true; else if (t === 'sepuluh') { kini += 10; d = null; } else if (t === 'sebelas') { kini += 11; d = null; } else if (t === 'seratus') { kini += 100; d = null; } else if (t === 'seribu' || t === 'sejuta') { kali = t === 'seribu' ? 1e3 : 1e6; jml += kali; }
      else if (t === 'belas' && d) { kini += 10 + d; d = null; } else if (t === 'puluh' && d) { kini += d * 10; d = null; } else if (t === 'ratus' && d) { kini += d * 100; d = null; } else if (KALI[t] && nilai()) { kali = KALI[t]; jml += nilai() * kali; kini = 0; d = null; setengah = false; } else habis();
    }); habis(); return h;
  }
  /** Bagian yang digambar sebagai kartu (kartu.js) → isi contohnya, yang boleh diganti. Tidak ada = potongan foto. */
  const isian = (K, id, b) => ((K.objek[id] || {}).isian || {})[b], bacaAngka = (v, hari) => (hari ? +(/\d+/.exec(v) || [0])[0] || hitungHari(v + ' hari')[0] || 0 : typeof v === 'number' ? Math.round(v) : /^\s*(rp\.?\s*)?\d[\d.]*\s*$/i.test(v || '') ? +String(v).replace(/\D/g, '') : nominal(v)[0] || 0), kodeBagian = d => String(d.sorot || '').trim().toLowerCase();
  /** "tujuh hari beruntun" → [7]. */
  const hitungHari = t => [...String(t || '').toLowerCase().matchAll(/((?:(?:\d+|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|seratus|ratus)\s+)+)hari\b/g)].map(m => nominal('rp ' + m[1])[0]).filter(Boolean);
  /** Daftar yang bisa dicentang, ditulis "✓ Solasi; Baterai" → [{ teks, selesai }]. Tanda ✓ berarti sudah dicentang. */
  const MAKS_DAFTAR = 4, bacaDaftar = s => String(s || '').split(/[;\n]/).map(x => { const m = /^\s*(✓|✔|☑|✅|\[x\])?\uFE0F?\s*(.*?)\s*$/iu.exec(x); return { teks: m[2].replace(/^\[ ?\]\s*/, '').replace(/\s+/g, ' ').slice(0, 24).trim(), selesai: !!m[1] }; }).filter(x => x.teks).slice(0, MAKS_DAFTAR), tulisDaftar = q => q.map(x => (x.selesai ? '✓ ' : '') + x.teks).join('; ');
  const sebutDi = (t, i) => (i && i.satuan === 'hari' ? hitungHari(t) : nominal(t));
  /** Isi layar.json untuk satu layar → { sorot: keterangan, tulisan: yang terbaca, isian: isi contoh kartu yang boleh diganti } per bagian. */
  function dariLayar(kode, sorot) {
    const q = Object.entries(sorot || {}), isi = KARTU.contoh(kode), ada = q.filter(([b]) => isi[b]);
    return { sorot: Object.fromEntries(q.map(([b, r]) => [b, r[0]])), tulisan: Object.fromEntries(q.map(([b, r]) => [b, isi[b] ? KARTU.terbaca(isi[b], bacaDaftar) : String(r[r.length - 1] || '')])), isian: Object.fromEntries(ada.map(([b]) => [b, isi[b]])) };
  }
  /** Melengkapi isi kartu: ikon ditebak dari namanya, dan kategori di keterangannya ikut ikon itu. i: isi aslinya. */
  function lengkapi(v, i) {
    if (!v || !i) return {}; const ikon = !i.ikon ? '' : IKON[v.ikon] ? v.ikon : v.nama && v.nama !== i.nama ? tebakIkon(v.nama) : '', [kat, ...sisa] = (i.ket || '').split(' · '); let ket = v.ket || '';
    if (!ket && ikon && sisa.length && Object.values(IKON).some(x => x[1] === kat) && IKON[ikon][1] !== kat) ket = [IKON[ikon][1], ...sisa].join(' · '); if (!ket && i.satuan === 'hari' && v.angka > +(/\d+/.exec(i.ket) || [0])[0]) ket = i.ket.replace(/\d+/, v.angka); return { nama: v.nama || '', ket, angka: v.angka || 0, dari: (i.dari && v.dari) || 0, ikon, daftar: (i.daftar && v.daftar) || '' };
  }
  const isiKartu = d => ({ nama: d.sorot_nama, ket: d.sorot_ket, angka: d.sorot_angka, dari: d.sorot_dari, ikon: d.sorot_ikon, daftar: d.sorot_daftar });
  /** Isi kartu yang siap digambar: contoh i ditimpa isi dari cerita v. */
  const kartu = (v, i) => KARTU.gabung(i, lengkapi({ ...v, angka: bacaAngka((v || {}).angka, i.satuan === 'hari'), dari: bacaAngka((v || {}).dari) }, i)), tampilDi = (d, i) => KARTU.tampil(kartu(isiKartu(d), i));
  /** Tulisan yang dilihat penonton di satu kartu, setelah isinya diganti. */
  function terbaca(K, id, b, v) {
    const i = isian(K, id, b); return i ? KARTU.terbaca(kartu(v, i), bacaDaftar) : ((K.objek[id] || {}).tulisan || {})[b] || '';
  }
  const teksDi = a => [...dialogDari(a).map(d => d.ucap), ...(Array.isArray(a.teks_layar) ? a.teks_layar : []).map(t => (typeof t === 'string' ? t : (t && t.teks) || ''))], nominalDi = (a, i) => teksDi(a).flatMap(t => sebutDi(t, i));
  /** Dialog yang isi kartunya sedang tampil saat kalimat ke-k diucapkan. */
  const pemilikIsi = (q, k, b) => { const sini = z => kodeBagian(z) === b, isi = z => sini(z) && (z.sorot_angka || z.sorot_dari), lalu = q.slice(0, k + 1).reverse(); return lalu.find(isi) || q.find(isi) || lalu.find(sini); };
  /** Kalimat yang nominalnya tidak sama dengan yang terlihat di layar: [{ k: nomor dialog, bagian, sebut: [angka], tampil }]. hari: yang dihitung hari, bukan uang. tampil kosong = bagian itu memakai angka contoh yang tidak bisa diganti. */
  function bedaAngka(a, K) {
    const id = layarDi(a), q = dialogDari(a), h = []; if (!id) return h; let b = '';
    q.forEach((d, k) => {
      if (bagian(K, id)[kodeBagian(d)]) b = kodeBagian(d); if (!b) return; const i = isian(K, id, b), sebut = sebutDi(d.ucap, i), semuanya = nominalDi(a, i); if (!sebut.length) return; if (!i || !i.angka) { const ada = nominal(((K.objek[id] || {}).tulisan || {})[b]); return sebut.some(n => ada.includes(n)) ? 0 : h.push({ k, bagian: b, sebut }); }
      const hari = i.satuan === 'hari', pemilik = pemilikIsi(q, k, b), ada = tampilDi(pemilik || {}, i), cocok = n => ada.includes(n); if (!sebut.some(cocok) && (d.sorot || !semuanya.some(cocok))) h.push({ k, bagian: b, sebut, tampil: ada[0], ...(hari && { hari }) });
    }); return h;
  }
  /** Menyamakan angka di layar dengan yang diucapkan, dan membuang isian di bagian yang tidak bisa diganti. Tanpa paksa, isian pengguna dibiarkan. */
  function samakanAngka(a, K, paksa) {
    const id = layarDi(a), q = dialogDari(a);
    q.forEach((d, k) => {
      const i = d.sorot && isian(K, id, kodeBagian(d)); rapikanIsi(d, i); if (!i || !i.angka) return;
      const akhir = q.findIndex((z, m) => m > k && z.sorot), ikut = q.slice(k + 1, akhir < 0 ? undefined : akhir).map(z => z.ucap), ada = s => s.some(t => sebutDi(t, i).length); isiAngka(d, i, ada([d.ucap]) ? [d.ucap] : ada(ikut) ? ikut : q.some(z => z !== d && z.sorot) ? [] : teksDi(a), paksa);
    });
  }
  /** Mengisi angka kartu d dari kalimatnya. Angka yang sudah cocok dibiarkan, dan pasangannya yang masih kosong dilengkapi. */
  function isiAngka(d, i, kalimat, paksa) {
    const hari = i.satuan === 'hari', kini = { angka: bacaAngka(d.sorot_angka, hari), dari: i.dari ? bacaAngka(d.sorot_dari) : 0 }, sebut = kalimat.flatMap(t => sebutDi(t, i)), ada = tampilDi(d, i), cocok = sebut.some(n => ada.includes(n));
    if (sebut.some(n => !ada.includes(n)) && (!cocok || i.dari) && (paksa || !(kini.angka || kini.dari))) { const h = KARTU.tebak(i, kalimat, t => sebutDi(t, i), kini); ['angka', 'dari'].forEach(k => { if (h[k] && (!cocok || !kini[k])) kini[k] = h[k]; }); }
    ['angka', 'dari'].forEach(k => { if (kini[k]) d['sorot_' + k] = kini[k]; else delete d['sorot_' + k]; });
  }
  /** Tombol "Samakan layar": x dari bedaAngka. */
  function samakanSatu(a, K, x) { const q = dialogDari(a), d = pemilikIsi(q, x.k, x.bagian), i = isian(K, layarDi(a), x.bagian); if (!d || !i) return; const h = KARTU.tebak(i, [q[x.k].ucap], t => sebutDi(t, i), { angka: bacaAngka(d.sorot_angka), dari: bacaAngka(d.sorot_dari) }); Object.entries(h).forEach(([k, n]) => { d['sorot_' + k] = n; }); }
  const buangIsi = d => ['nama', 'ket', 'angka', 'dari', 'ikon', 'daftar', 'beda'].forEach(k => delete d['sorot_' + k]);
  /** Membuang isian yang tidak ada tempatnya di bagian itu, dan merapikan sisanya. */
  function rapikanIsi(d, i) { [['nama', 24], ['ket', 34]].forEach(([k, n]) => { const v = String(d['sorot_' + k] || '').replace(/\s+/g, ' ').trim().slice(0, n).trim(); if (i && i[k] && v) d['sorot_' + k] = v; else delete d['sorot_' + k]; }); const ikon = String(d.sorot_ikon || '').trim().toLowerCase(); if (i && i.ikon && IKON[ikon]) d.sorot_ikon = ikon; else delete d.sorot_ikon; const daftar = tulisDaftar(bacaDaftar(d.sorot_daftar)); if (i && i.daftar && daftar) d.sorot_daftar = daftar; else delete d.sorot_daftar; if (!i || !i.angka) delete d.sorot_angka; if (!i || !i.dari) delete d.sorot_dari; }
  const uang = n => 'Rp' + n.toLocaleString('id-ID'), sebutNya = x => x.sebut.map(n => (x.hari ? `${n} hari` : uang(n))).join(' dan '), tampilNya = x => (x.hari ? `${x.tampil} hari` : uang(x.tampil));

  // ---------- Permintaan ke AI ----------
  const boleh = (K, id, b) => { const i = isian(K, id, b); return i ? `, BISA DIISI ${[i.nama && 'nama', i.ket && 'ket', i.angka && (i.satuan === 'hari' ? 'angka hari' : KARTU.arti(i) ? `angka(${KARTU.arti(i)[0]})+dari(${KARTU.arti(i)[1]})` : 'angka'), i.ikon && 'ikon', i.daftar && 'daftar'].filter(Boolean).join('+')}` : ''; }, daftarIkon = Object.keys(IKON).join(', ');
  const daftarLayar = (K, pilih) => tawaran(K, pilih).map(id => `${id} = ${K.objek[id].buku === 'Usaha' ? '(usaha) ' : ''}${ket(K, id)}. Bagiannya: ${Object.entries(bagian(K, id)).map(([b, k]) => `${b} (${k}${boleh(K, id, b)}${!isian(K, id, b) && (K.objek[id].tulisan || {})[b] ? `; terbaca "${K.objek[id].tulisan[b].slice(0, 48)}"` : ''})`).join('; ')}`).join('\n');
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
  // ---------- Uang rumah atau uang usaha ----------
  const usahaKah = (K, id) => (K.objek[id] || {}).buku === 'Usaha';
  /** Kata yang hanya dipakai untuk uang toko, kantor, atau usaha. Jadi pembeli di toko dan gaji dari kantor tidak ikut. */
  const URUSAN = /\b(?:kas (?:toko|kantor|warung|kecil|laci|kasir)|uang (?:kas )?(?:toko|kantor|perusahaan|laci|kasir|operasional)|buku kas|(?:belanja|biaya|dana|pengeluaran) (?:operasional|kantor|toko)|operasional (?:toko|kantor)|laporan (?:toko|kantor|kasir)|nota kantor|selisih kas|tutup (?:buku|kas)|laci kasir|omzet|belanja stok|stok (?:toko|warung|dagangan))\b/i;
  /** Cerita uang toko atau kantor yang dijawab layar buku keluarga → kata yang ketahuan, kosong kalau cocok. */
  const salahUrusan = (K, teks, id) => (!K.objek[id] || usahaKah(K, id) ? '' : (URUSAN.exec(String(teks || '')) || [''])[0]);
  const aturanUrusan = (K, pilih) => `- Urusannya harus cocok dengan layarnya, dan ini mengalahkan idenya. ${usahaKah(K, sah(K, pilih)) ? '' : 'Layar tanpa tanda (usaha) berisi uang pribadi dan uang rumah, jadi ceritanya tentang belanja rumah, jajan, tagihan, gaji, atau tabungan tokohnya sendiri. Jangan dipakai untuk kas toko, kas kantor, barang keperluan kantor, atau laporan ke atasan. '}Layar (usaha) hanya untuk pemilik usaha kecil yang mengurus uang usahanya sendiri, bukan karyawan yang melapor ke bos. Kalau idenya tidak begitu, pertahankan kejadian dan lucunya, tetapi pindahkan ke ${usahaKah(K, sah(K, pilih)) ? 'pemilik usaha dan uang usahanya' : 'uang rumah atau uang pribadi tokohnya'}.`;
  const perintah = (K, bentuk, pilih, kata = '', buat = false) => `SISIPAN PROMOSI, WAJIB ADA. Pengguna meminta konten ini memperkenalkan ${MEREK}. Kalau berbenturan dengan petunjuk promosi atau aturan "bukan iklan" di atas, ikuti bagian ini.
${bentuk === 'video' ? `- Tepat satu adegan memperlihatkan aplikasinya: saat tokoh menemukan jalan keluar, setelah masalahnya jelas dan sebelum adegan terakhir. HP-nya tampil besar memenuhi layar, jadi "objek" adegan itu hanya berisi satu kode layar dari daftar di bawah, tanpa tokoh dan benda lain. Tokohnya tetap berbicara di "dialog", suaranya terdengar sambil penonton melihat HP.
- "teks_layar" adegan itu satu judul paling banyak 5 kata, letak "tengah", misalnya "Cek dulu, baru jajan".
- Selagi dibicarakan, bagian layarnya membesar di depan HP. Isi "sorot" di dialognya dengan kode bagian yang sedang dibahas kalimat itu. Pakai satu atau dua bagian berbeda. Dialog di adegan lain tidak memakai "sorot".
- Di adegan itu satu tokoh menyebut "${MEREK}" tepat satu kali dengan kalimat sehari-hari, lalu menjelaskan bagian yang disorot sesuai keterangannya. Lawan bicaranya menanggapi, boleh tidak percaya atau malah ketahuan.
- Aplikasinya bagian dari cerita, bukan tempelan: pilih "penyebab" dan "jalan_keluar" yang memang dibereskan oleh isi layar itu. Kalau adegan ini dibuang, ceritanya harus terasa bolong.
- Kejutannya tetap di adegan terakhir, dan adegan terakhir tidak menyebut aplikasinya. Slide promosi penutup dipasang otomatis sesudahnya, jadi jangan menulis ajakan, slogan, atau alamat.` : `- Tepat satu slide berjenis "layar", ditaruh setelah isi utamanya dan sebelum penutup (kalau hanya satu slide, slide itulah). "tokoh" berisi satu kode layar dari daftar di bawah, "sorot" berisi kode bagian yang diperbesar, "label" dan "kecil" kosong, "judul" paling banyak 5 kata, dan "baris" satu kalimat paling banyak 10 kata yang menjelaskan bagian yang disorot serta menyebut ${MEREK}.
- Isi slide lain tetap berguna tanpa aplikasinya. Slide "layar" menjawab langkah yang paling merepotkan dari slide-slide sebelumnya, jadi pilih layar dan bagian yang cocok dengan topiknya.
- Slide lain tidak menyebut aplikasinya dan tidak memakai "sorot". Slide promosi penutup dipasang otomatis di paling akhir, jadi jangan menulis ajakan, slogan, atau alamat.`}
- Hanya sebut kemampuan yang tertulis di keterangannya. Angka di layar HP di belakang kartu cuma contoh, jadi jangan dibacakan.
- Yang dilihat dan yang ${bentuk === 'video' ? 'diucapkan' : 'ditulis'} harus sama. Bagian bertanda BISA DIISI adalah kartu kosong yang Anda isi sesuai ceritanya. Isi SEMUA kolom yang disebut di tandanya, karena yang dikosongkan memakai contoh yang mungkin tidak cocok: "sorot_nama" = nama yang tampil, paling banyak 18 huruf (misalnya "Jajan Anak"); "sorot_ket" = tulisan kecil di bawahnya, paling banyak 30 huruf (misalnya "Tiap bulan · tanggal 20" atau "Makan & Minum · Tunai"); "sorot_angka" = jumlahnya dengan angka saja (misalnya "100000"); "sorot_dari" = angka pembandingnya sesuai tanda kurung, misalnya angka(terpakai) "300000" dan dari(batas) "500000". Sisa, lewat, selisih, untung, serta persennya dihitung kartunya sendiri dari dua angka itu, jadi ucapannya harus sama dengan hasil hitungan itu; "sorot_ikon" = satu kode ikon yang cocok dengan namanya: ${daftarIkon}; "sorot_daftar" = isi daftarnya, 1 sampai 4 barang dipisah titik koma, tanda ✓ di depan yang sudah dicentang (misalnya "✓ Popok; Susu; Telur 1 kg"). Barang yang disebut ${bentuk === 'video' ? 'tokohnya' : 'tulisannya'} wajib ada di daftar itu dengan centang yang sesuai. Kalau ${bentuk === 'video' ? 'kalimat di adegan itu' : 'slide itu'} menyebut nominal, nominal itu wajib kelihatan di kartunya, sama dengan angka di ${bentuk === 'video' ? 'adegan' : 'slide'} lain.
- Bagian tanpa tanda BISA DIISI tidak bisa diganti. Tulisan setelah "terbaca" adalah isinya, jadi pilih hanya kalau memang cocok dengan ceritanya. Kalau bagian itu yang disorot, jangan menyebut nominal sama sekali di ${bentuk === 'video' ? 'adegan' : 'slide'} itu, dan jangan mengisi kolom "sorot_..." lain.
${buat ? mintaClosing(bentuk) : kata ? `- ${arahClosing(kata)}\n` : ''}${aturanUrusan(K, pilih)}
- Jangan menjanjikan hasil, dan jangan menulis "unduh", "gratis", atau "coba sekarang".
- Di "teks" (caption), sebut ${MEREK} satu kali menjelang akhir, lalu bilang tautannya ada di bio.
Kode layar yang boleh dipakai beserta kode bagiannya, tulis persis:
${daftarLayar(K, pilih)}
Periksa sendiri sebelum menjawab: (1) urusan uangnya cocok dengan buku layarnya, rumah atau usaha; (2) tiap barang, nama, angka, dan centang yang ${bentuk === 'video' ? 'diucapkan di adegan layar itu, termasuk oleh lawan bicaranya,' : 'ditulis di slide layar itu'} memang terbaca di kartu yang disorot; (3) yang dibereskan layar itu memang masalah di awal cerita. Kalau ada yang tidak, ganti ceritanya atau isi kartunya dulu.`;
  /** Tambahan saat mencari ide, supaya idenya memang bisa dijawab aplikasinya. */
  const perintahIde = (K, pilih, kata = '') => `Konten ini nanti menyisipkan promosi ${MEREK}, jadi tiap ide WAJIB cocok dengan layar aplikasi yang diperlihatkan.
- ${sah(K, pilih) ? 'Layarnya sudah dipilih pengguna, yaitu satu layar di bawah. Semua ide berangkat dari masalah yang dibereskan layar itu, dengan kejadian dan orang yang berbeda-beda.' : 'Untuk tiap ide, pilih satu layar dari daftar di bawah yang langsung membereskan masalahnya. Pakai layar yang beragam, asal tetap cocok.'}
- Masalah utamanya terjadi karena tokohnya belum melihat atau belum mencatat apa yang ada di layar itu. Kalau layar itu dibuang dan ceritanya tetap selesai, ganti idenya.
- Kalau ada topik dari pengguna, ambil sisi topik itu yang bertemu dengan layarnya.
- Ceritanya tetap menarik sebagai cerita. Jangan menyebut nama aplikasinya di "judul", dan sebutkan di "isi" apa yang dilihat tokohnya di layar itu sehingga masalahnya beres. "isi" hanya berisi kejadian: tanpa slogan, ajakan, atau "tautan di bio".
- Hanya pakai kemampuan yang tertulis di keterangannya.
${aturanUrusan(K, pilih)}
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
  function kurang(j, K, pilih) {
    const q = (j && j.adegan) || [], h = [], i = q.findIndex(layarDi), n = sebutan(j || {}).length, id = i < 0 ? '' : layarDi(q[i]);
    if (i < 0) h.push('Belum ada adegan yang memperlihatkan tangkapan layar aplikasinya. Taruh satu kode "layar-..." di "objek" adegan jalan keluarnya.'); else if (i === 0 && q.length > 2) h.push('Tangkapan layarnya sudah muncul di adegan pertama. Pindahkan ke adegan jalan keluarnya.'); else if (i === q.length - 1 && i > 0) h.push('Tangkapan layarnya ada di adegan terakhir. Pindahkan ke adegan sebelumnya, supaya adegan terakhir hanya berisi kejutannya.');
    if (id && !dialogDari(q[i]).some(d => bagian(K, id)[d.sorot])) h.push(`Belum ada bagian layar yang disorot. Isi "sorot" di dialog adegan ${i + 1} dengan salah satu dari: ${Object.keys(bagian(K, id)).join(', ')}.`);
    if (id) { const a = structuredClone(q[i]); samakanAngka(a, K, true); bedaAngka(a, K).forEach(x => h.push(`Kalimat ke-${x.k + 1} di adegan ${i + 1} menyebut ${sebutNya(x)}, tetapi ${x.tampil ? `layarnya memperlihatkan ${tampilNya(x)}. Samakan kalimatnya dengan "sorot_angka".` : `angka di bagian "${x.bagian}" cuma contoh dan tidak bisa diganti. Hapus nominalnya dari kalimat itu, atau sorot bagian yang BISA DIISI.`}`)); }
    const urusan = id && salahUrusan(K, [j.judul, j.cerita, ...ucapan(j), ...q.flatMap(a => (Array.isArray(a.teks_layar) ? a.teks_layar : []).map(t => (typeof t === 'string' ? t : (t && t.teks) || '')))].join('. '), sah(K, pilih) || id);
    if (urusan) h.push(`Ceritanya tentang "${urusan}", padahal layarnya berisi uang rumah tangga. Pindahkan seluruh kejadiannya ke uang rumah atau uang pribadi tokohnya: ganti tempat, barang, dan orangnya, termasuk "judul", "cerita", dan caption-nya, tanpa kas toko, kantor, atau atasan. Alur dan kejutannya tetap.`);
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
      samakanAngka(a, K, ditata || baru);
    });
    q.forEach(a => { if (!ada.includes(a)) dialogDari(a).forEach(d => { delete d.sorot; buangIsi(d); }); });
    const tulisan = a => (Array.isArray(a.teks_layar) ? a.teks_layar : []).some(t => /dompet keluarga/i.test(typeof t === 'string' ? t : (t && t.teks) || '')); if (!sebutan(j).length && !q.some(tulisan)) ada[0].teks_layar = [{ teks: MEREK, letak: 'tengah' }]; return j;
  }

  // ---------- Gambar ----------
  /** Nominal di tulisan slide yang tidak sama dengan yang terlihat di layar u. Kosong kalau cocok. */
  const nominalSlide = (s, i) => (s.unsur || []).filter(u => u.jenis === 'teks').flatMap(u => sebutDi(u.teks, i));
  function bedaSlide(s, u, K) { const i = u.sorot && isian(K, u.objek, u.sorot), sebut = u.sorot ? nominalSlide(s, i) : [], bisa = i && i.angka, ada = bisa ? tampilDi(u, i) : nominal(((K.objek[u.objek] || {}).tulisan || {})[u.sorot]); return !sebut.length || sebut.some(n => ada.includes(n)) ? null : { sebut, tampil: bisa ? ada[0] : 0, ...(bisa && i.satuan === 'hari' && { hari: true }) }; }
  function samakanSlide(s, u, K) {
    const i = u.sorot && isian(K, u.objek, u.sorot); rapikanIsi(u, i); if (i && i.angka) isiAngka(u, i, (s.unsur || []).filter(z => z.jenis === 'teks').map(z => z.teks), true);
  }
  /** isi: konten gambar yang sudah tertata. Slide "layar" ditambahkan sebelum penutup kalau belum ada. */
  function gambar(isi, K, pilih, U) {
    wajibAda(K); const mau = sah(K, pilih), layar = isi.slide.flatMap(s => s.unsur || []).filter(u => u.jenis === 'objek' && layarKah(u.objek));
    if (layar.length) { layar.forEach(u => { const objek0 = u.objek; u.objek = mau || u.objek; u.sorot = pilihSorot(K, u.objek, u.sorot); if (!u.sorot) delete u.sorot; if (u.objek !== objek0) buangIsi(u); samakanSlide(isi.slide.find(s => s.unsur.includes(u)), u, K); }); isi.slide.forEach(s => { if (s.asal && layarKah(s.asal.tokoh)) { s.asal.tokoh = mau || s.asal.tokoh; s.asal.sorot = pilihSorot(K, s.asal.tokoh, s.asal.sorot); } }); return isi; }
    const id = mau || tebakLayar(K, isi.slide.flatMap(s => (s.unsur || []).map(u => u.teks || '')).join(' ')), sorot = pilihSorot(K, id), t = bagian(K, id)[sorot] || ket(K, id), s = U.susun({ jenis: 'layar', label: '', judul: 'Lihat di satu tempat', baris: [`${t[0].toUpperCase() + t.slice(1)}, ada di ${MEREK}.`], kecil: '', tokoh: id, sorot, rasa: 'biasa', latar: '' }, isi.tema);
    isi.slide.splice(Math.max(1, isi.slide.length - 1), 0, U.ubahUkuran(s, 'feed', isi.uk || 'feed')); return isi;
  }

  // ---------- Mencocokkan ucapan dengan kartunya (AI kedua) ----------
  /** Semua kartu yang membesar di satu konten: [{ d: dialog atau unsur yang memilikinya, id, wadah: adegan atau slide, teks: yang diucapkan atau ditulis }]. */
  const kartuDi = (isi, bentuk) => (bentuk === 'video' ? (isi.adegan || []).flatMap(a => { const id = layarDi(a), q = dialogDari(a), judul = (Array.isArray(a.teks_layar) ? a.teks_layar : []).map(t => (typeof t === 'string' ? t : (t && t.teks) || '')); return !id ? [] : q.flatMap((d, k) => { if (!d.sorot) return []; const akhir = q.findIndex((z, m) => m > k && z.sorot), baris = [d, ...q.slice(k + 1, akhir < 0 ? undefined : akhir)]; return [{ d, id, wadah: a, baris, teks: baris.map(z => z.ucap), judul }]; }); })
    : (isi.slide || []).flatMap(s => (s.unsur || []).filter(u => u.jenis === 'objek' && layarKah(u.objek) && u.sorot).map(u => ({ d: u, id: u.objek, wadah: s, teks: s.unsur.filter(x => x.jenis === 'teks').map(x => String(x.teks || '').replace(/\s+/g, ' ')), judul: [] })))).slice(0, 8);
  const TS = { type: 'string' }, SKEMA_COCOK = { type: 'object', properties: { kartu: { type: 'array', items: { type: 'object', properties: { nomor: { type: 'integer' }, cocok: { type: 'boolean' }, alasan: TS, bagian: TS, nama: TS, ket: TS, angka: TS, dari: TS, ikon: TS, daftar: TS, ucap: TS, lanjutan: { type: 'array', items: TS }, beres: { type: 'boolean' } }, required: ['nomor', 'cocok', 'alasan', 'beres'] } } }, required: ['kartu'] };
  /** ucap: kalimatnya boleh ikut diperbaiki (belum ada suaranya). Kosong kalau tidak ada kartu. */
  function perintahCocok(K, isi, bentuk, ucap) {
    const q = kartuDi(isi, bentuk), semuaTeks = bentuk === 'video' ? (isi.adegan || []).flatMap((a, i) => dialogDari(a).map(d => `${i + 1}. ${d.siapa}: ${d.ucap}`)) : (isi.slide || []).map((s, i) => `${i + 1}. ${(s.unsur || []).filter(u => u.jenis === 'teks').map(u => String(u.teks || '').replace(/\s+/g, ' ')).join(' / ')}`); if (!q.length) return '';
    return `Anda pemeriksa akhir konten promosi aplikasi ${MEREK}. Di beberapa bagian, satu kartu dari layar aplikasinya membesar saat penonton ${bentuk === 'video' ? 'mendengar ucapan tokohnya' : 'membaca tulisan slidenya'}. Periksa apakah isi kartu itu cocok dengan yang ${bentuk === 'video' ? 'diucapkan' : 'ditulis'}.

Isi lengkap kontennya:
${semuaTeks.join('\n').slice(0, 6000)}

Kartunya:
${q.map((x, n) => { const b = kodeBagian(x.d); return `${n + 1}. ${bentuk === 'video' ? 'Diucapkan' : 'Ditulis'}: ${x.teks.map(t => `"${t}"`).join(' lalu ')}${x.judul.length ? ` Judul di layar: "${x.judul.join(' ')}"` : ''}
   Terbaca di kartu "${b}": "${terbaca(K, x.id, b, isiKartu(x.d))}"${boleh(K, x.id, b) || '. Isinya tidak bisa diganti'}
   Bagian lain di layar yang sama: ${Object.keys(bagian(K, x.id)).filter(z => z !== b).map(z => `${z}${boleh(K, x.id, z)} terbaca "${terbaca(K, x.id, z)}"`).join('; ') || 'tidak ada'}`; }).join('\n')}

Yang harus cocok: kategori atau jenis barangnya, nama orang atau tagihannya, jumlah uang, jumlah hari, tanggal, barang di dalam daftarnya beserta centangnya, kondisinya (hemat atau boros, naik atau turun, sisa atau lewat, sudah atau belum bayar), dan ikonnya. Nominal yang disebut untuk hal yang sama di bagian lain cerita juga harus sama. Ucapan yang hanya umum dan tidak bertentangan dianggap cocok. Jangan mencari-cari kesalahan.
Untuk tiap kartu, isi "nomor", "cocok", dan "alasan" (satu kalimat pendek bahasa Indonesia sehari-hari untuk pembuat kontennya, misalnya: Kalimatnya membahas bensin, tetapi kartunya Makan & Minum).
Kalau tidak cocok, perbaiki dengan cara yang paling sedikit mengubah, berurutan:
1. Ganti isi kartunya kalau BISA DIISI, hanya kolom yang disebut: "nama" paling banyak 18 huruf, "ket" paling banyak 30 huruf, "angka" dan "dari" berupa angka saja (artinya di dalam kurung; sisa, selisih, dan persennya dihitung sendiri oleh kartunya), "ikon" salah satu dari ${daftarIkon}, "daftar" berisi 1 sampai 4 barang dipisah titik koma dengan tanda ✓ di depan yang sudah dicentang (misalnya "✓ Popok; Susu").
2. Pindah ke bagian lain di layar yang sama lewat "bagian", kalau yang terbaca di sana lebih cocok.
${ucap ? `3. Kalau dua cara itu tidak bisa, tulis ulang kalimatnya: kalimat pertama di "ucap", dan semua kalimat sesudahnya di "lanjutan" dengan urutan dan jumlah yang sama. Tiap kalimat sama panjang, gaya dan maksudnya tetap, nama "${MEREK}" tetap ada kalau tadinya ada, dan ceritanya tetap nyambung.` : '3. Jangan mengubah kalimatnya. Kalau dua cara itu tidak bisa, biarkan saja dan jelaskan di "alasan".'}
"beres" bernilai true kalau setelah perbaikan Anda kartunya sudah cocok. Kolom yang tidak diubah dikosongkan. Balas hanya dengan JSON { "kartu": [ ... ] }.`;
  }
  /** Memasang perbaikan AI ke isi. Yang tidak bisa dibereskan dicatat di "sorot_beda" supaya terlihat di editor. Hasilnya { ubah, sisa }. */
  function pasangCocok(K, isi, bentuk, jawab, ucap) {
    const q = kartuDi(isi, bentuk), h = { ubah: 0, sisa: 0 }, t = v => String(v || '').replace(/\s+/g, ' ').trim(); if (!jawab || !Array.isArray(jawab.kartu)) return null;
    q.forEach(({ d, id, wadah, baris = [d] }, n) => {
      const x = jawab.kartu.find(z => z && +z.nomor === n + 1); if (!x) return; delete d.sorot_beda; if (x.cocok) return; const dulu = JSON.stringify(baris), b = t(x.bagian).toLowerCase(); if (b && b !== kodeBagian(d) && bagian(K, id)[b]) { d.sorot = b; buangIsi(d); }
      const i = isian(K, id, kodeBagian(d)) || {}; ['nama', 'ket', 'ikon', 'daftar'].forEach(k => { if (i[k] && t(x[k])) d['sorot_' + k] = t(x[k]); }); const angka = i.angka && bacaAngka(t(x.angka), i.satuan === 'hari'); if (angka) d.sorot_angka = angka; const dari = i.dari && bacaAngka(t(x.dari)); if (dari) d.sorot_dari = dari;
      const sebut = s => (s.match(/dompet keluarga/gi) || []).length; if (ucap && bentuk === 'video') [x.ucap, ...(Array.isArray(x.lanjutan) ? x.lanjutan : [])].map(t).forEach((baru, k) => { const z = baris[k]; if (z && baru && sebut(baru) === sebut(z.ucap) && baru.length > z.ucap.length * .5 && baru.length < z.ucap.length * 1.4 + 10) z.ucap = baru; });
      if (bentuk === 'video') samakanAngka(wadah, K, true); else samakanSlide(wadah, d, K); const ubah = JSON.stringify(baris) !== dulu; if (ubah) h.ubah++; if (!x.beres || !ubah) { d.sorot_beda = t(x.alasan).slice(0, 180) || 'Isi kartunya belum cocok dengan kalimatnya.'; h.sisa++; }
    }); return h;
  }
  return { kartu, isiKartu, samakanSatu, bacaDaftar, tulisDaftar, salahUrusan, IKON, tebakIkon, lengkapi, dariLayar, terbaca, kartuDi, SKEMA_COCOK, perintahCocok, pasangCocok, buangIsi, sebutNya, tampilNya, nominal, isian, bedaAngka, bedaSlide, uang, MEREK, KET, layarKah, bagian, semua, tawaran, pilihSorot, perintah, perintahClosing, rapikanClosing, perintahIde, ideLayar, cocok, kurang, video, gambar };
})();
if (typeof module !== 'undefined') module.exports = SISIPAN;
