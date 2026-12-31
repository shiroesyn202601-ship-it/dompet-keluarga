// Isi rencana untuk promosi-2.html: tema tiap minggu, penjelasan tiap postingan, dan hitungan jadwalnya.
const RENCANA = (() => {
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MULAI = new Date(2027, 0, 4), AKHIR = new Date(2027, 11, 31); // MULAI selalu hari Senin
  const RUBRIK = {
    simpan: { nama: 'Simpan', hari: 'Selasa', guna: 'Isinya bisa langsung dipakai, supaya orang menyimpannya.' },
    komedi: { nama: 'Komedi', hari: 'Kamis', guna: 'Bikin orang ketawa karena merasa itu dirinya, supaya dikirim ke teman.' },
    cerita: { nama: 'Cerita', hari: 'Minggu', guna: 'Berhenti saat genting, supaya orang menunggu kelanjutannya.' },
  };
  // Tahap: 4 minggu pertama dikenal, 4 minggu kedua dipercaya, 4 minggu ketiga diajak bicara.
  const TAHAP = [['Bikin orang merasa "ini gue banget"', 'Belum ada yang kenal akun ini. Jadi mulai dari rasa yang semua orang punya: uang hilang, nggak enakan, takut kurang. Pengakuan bahwa ini akun promosi baru muncul di minggu ke-4, setelah orang telanjur suka.'], ['Bikin orang percaya', 'Pembacanya sudah mulai datang lagi. Sekarang masuk ke yang lebih dalam: beban lama, harga diri, dan cara ngobrol yang jujur.'], ['Bikin orang ikut bicara', 'Topiknya melebar ke teman, orang tua, dan gengsi. Penutupnya selalu pertanyaan yang gampang dijawab.']];
  const MINGGU = [
    ['Uang yang hilang tanpa sadar', 'Hampir semua orang pernah merasakannya, dan nggak ada yang disalahkan. Pembuka yang aman buat akun baru.'],
    ['Nggak enakan', 'Lanjutan dari minggu lalu: ternyata banyak uang keluar karena sungkan. Orang mulai merasa dibaca pikirannya.'],
    ['Rasa aman', 'Setelah sadar uangnya ke mana, pertanyaan berikutnya: aku aman nggak? Dijawab dengan satu rumus gampang.'],
    ['Ngomongin uang berdua', 'Penutup musim 1. Di sini akun mengaku terang-terangan sebagai akun promosi, sekali saja.'],
    ['Beban dari bulan lalu', 'Cicilan dan belanja malam. Musim 2 dibuka dengan misteri baru supaya orang tetap menunggu.'],
    ['Harga diri', 'Minta naik gaji, gengsi Bapak, dan utang yang disembunyikan Ibu. Tema yang jarang dibahas akun keuangan.'],
    ['Belajar jujur', 'Panduan 20 menit yang dipakai Raka dan Dinda bisa dicoba sendiri di rumah. Cerita dan tips saling menyambung.'],
    ['Belanja waktu capek', 'Ringan dulu setelah minggu yang berat. Musim 2 ditutup dengan kejutan yang hangat.'],
    ['Uang dan pertemanan', 'Topik yang enak dikirim ke teman. Mulai minggu ini ceritanya selesai dalam satu postingan.'],
    ['Orang tua dan keputusan besar', 'Pesta nikah dan Bapak yang tetap berangkat kerja. Ajak orang bercerita di komentar.'],
    ['Gengsi', 'Kondangan, reuni, dan bayar bon. Semua orang pernah pura-pura.'],
    ['Mulai lagi', 'Merapikan anggapan lama soal uang. Setelah ini putaran diulang dari minggu 1 dengan warna baru.'],
  ];
  const BAHAS = {
    'r-detektif': 'Rp1.100.000 hilang dalam 12 hari. Pembaca diajak menebak pelakunya, dan ternyata bukan kopi.', 'r-nolak': 'Empat kalimat siap salin untuk menolak, membantu sebagian, dan menagih.', 'r-napas': 'Gaji 12 juta kalah aman dari gaji 5 juta. Pembaca belajar menghitung berapa bulan ia bisa bertahan.', 'r-tujuh': 'Tujuh pertanyaan soal uang untuk pasangan, satu malam satu pertanyaan.',
    'r-detektif2': 'Gaji habis dalam sehari tanpa belanja. Pelakunya cicilan bulan-bulan lalu.', 'r-naikgaji': 'Empat kalimat untuk 15 menit bersama atasan, plus catatan sebelum masuk ruangan.', 'r-panduan': 'Lima bagian ngobrol soal uang selama 20 menit supaya tidak berakhir ribut.', 'r-checkout': 'Lima pertanyaan sebelum menekan checkout. Kalau lolos semua, boleh beli tanpa rasa bersalah.', 'r-darurat': 'Lima kasus untuk ditebak: boleh pakai dana darurat atau tidak.', 'r-pesta': 'Dua pasangan, dua biaya pesta. Yang dibandingkan keadaannya sebulan sesudahnya.', 'r-kondangan': 'Menentukan isi amplop dari jatah yang ada, bukan dari rasa sungkan.', 'r-katanya': 'Lima kalimat umum soal uang, lalu dihitung benar atau tidaknya. Termasuk: habis untuk yang wajib bukan boros.',
    'r-ibu': 'Kalimat Ibu yang dulu terasa pelit, lalu keluar dari mulut kita sendiri.', 'r-sidang': 'Diri sendiri di awal bulan disidang oleh diri sendiri di akhir bulan. Hakimnya kucing.', 'r-grup': 'Rencana liburan 14 orang yang menyusut jadi ngopi berdua.', 'r-ngaku': 'Satu-satunya postingan yang menyebut aplikasi. Mengaku terus terang, singkat, lalu kembali ke cerita.', 'r-malam': 'Yang menghapus aplikasi belanja dan yang mengunduhnya lagi ternyata orang yang sama.', 'r-bapak': 'Kalimat andalan Bapak. Mulai lucu, berakhir bikin diam.', 'r-keluarga': 'Semua setuju patungan, yang transfer satu orang, yang membereskan Nenek.', 'r-diskon': 'Enam langkah menahan diri yang gagal dengan rapi.', 'r-artinya': 'Ucapan teman dan arti sebenarnya, dengan satu teman yang tulus di akhir.', 'r-token': 'Listrik kos tinggal 3 kWh dan tidak ada yang mengaku pakai AC.', 'r-tipe': 'Enam tipe orang saat bon datang. Mudah untuk saling tag.', 'r-kopi': 'Kopi susu diwawancarai soal tuduhan bikin orang tidak punya rumah.',
    'r-ep1': 'Dinda menemukan buku tabungan yang tidak pernah diceritakan Raka. Berhenti di nama Sri.', 'r-ep2': 'Sri terjawab. Sekarang giliran Dinda yang menyimpan rahasia.', 'r-ep3': 'Rahasia Dinda terbuka. Lalu Bapak menelepon.', 'r-ep4': 'Bapak ternyata sudah tahu. Lahir aturan tanggal 3 yang dipakai di kartu story bulanan.', 'r-ep5': 'Dinda bekerja di toko Bu Sri dan menemukan nama Ibunya di buku utang.', 'r-ep6': 'Utang itu untuk pernikahan Dinda. Ia bingung, bilang Raka atau tidak.', 'r-ep7': 'Dua puluh menit yang paling berat, saat dua-duanya tidak salah.', 'r-ep8': 'Alasan Bu Sri tidak pernah mencoret nama Ibu.', 'r-diangkat': 'Kontak yang tidak pernah diangkat ternyata mau membayar utang.', 'r-pukultujuh': 'Bapak kena PHK tapi tetap berangkat tiap pagi. Ibu tahu sejak hari pertama.', 'r-reuni': 'Semua orang di meja reuni sama-sama pura-pura mampu.', 'r-kulkas': 'Kulkas hadiah gaji pertama tidak pernah dinyalakan. Isinya bukan makanan.',
    'm-puasa': 'Kenapa makan jadi dua kali tapi belanja naik, dan cara menyiapkannya sejak awal.', 'm-bukber': 'Grup buka bersama yang berubah jadi halalbihalal.', 'm-thr': 'Membagi THR ke lima amplop sebelum sempat habis.', 'm-lebaran': 'Jawaban aman untuk pertanyaan keluarga di hari Lebaran.', 'm-tutup': 'Lima pertanyaan penutup tahun yang gampang dijawab di komentar.',
    'k-1': 'Suasana hari pertama yang serba boleh.', 'k-3': 'Mengingatkan aturan Raka dan Dinda: ngobrol soal uang 20 menit.', 'k-8': 'Menanyakan kabar dompet di minggu kedua.', 'k-12': 'Menghitung napas sebulan sekali, dari postingan "Siapa yang lebih aman".', 'k-17': 'Pertengahan bulan, saat kulkas mulai kosong.', 'k-21': 'Mengajak menanyakan kabar orang yang selalu bilang aman.', 'k-25': 'Pengingat di hari gajian, sebelum buka keranjang.', 'k-28': 'Absen akhir bulan, dari postingan Sidang.',
  };
  const kunci = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tambah = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), beda = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  // Musiman menggantikan slot rubrik yang sama, jadi warna kolomnya tetap rapi.
  const MUSIM = { '2027-02-09': 'm-puasa', '2027-02-18': 'm-bukber', '2027-03-02': 'm-thr', '2027-03-11': 'm-lebaran', '2027-12-28': 'm-tutup' };
  // Libur nasional menurut SKB 3 Menteri 2027 (setneg.go.id). Awal puasa menurut Muhammadiyah; pemerintah menunggu sidang isbat.
  const LIBUR = { '2027-01-01': 'Tahun Baru', '2027-01-05': 'Isra Mikraj', '2027-02-06': 'Imlek', '2027-02-08': 'Perkiraan awal puasa', '2027-03-08': 'Nyepi', '2027-03-10': 'Idulfitri', '2027-03-11': 'Idulfitri', '2027-03-26': 'Wafat Yesus Kristus', '2027-03-28': 'Paskah', '2027-05-01': 'Hari Buruh', '2027-05-06': 'Kenaikan Yesus Kristus', '2027-05-17': 'Iduladha', '2027-05-20': 'Waisak', '2027-06-01': 'Hari Lahir Pancasila', '2027-06-06': '1 Muharam', '2027-08-15': 'Maulid Nabi', '2027-08-17': 'Kemerdekaan', '2027-12-25': 'Natal', '2027-12-26': 'Isra Mikraj' };
  const puasa = d => beda(d, new Date(2027, 1, 8)) >= 0 && beda(d, new Date(2027, 2, 9)) <= 0;
  const cari = id => SIAP.SEMUA.find(k => k.id === id);
  const mingguKe = d => Math.floor(beda(d, MULAI) / 7);
  /** Semua yang tayang di satu tanggal: [{ k, d, jam, putaran, minggu }]. */
  function hari(d) {
    const n = beda(d, MULAI), isi = []; if (n < 0 || beda(d, AKHIR) > 0) return isi;
    const m = mingguKe(d), putaran = Math.floor(m / 12), slot = { 2: 0, 4: 1, 0: 2 }[d.getDay()];
    if (slot !== undefined) isi.push({ k: cari(MUSIM[kunci(d)] || SIAP.URUT[m % 12][slot]), jam: puasa(d) ? '20.30' : '19.30' });
    const s = SIAP.KARTU.find(k => k.tgl === d.getDate()); if (s) isi.push({ k: s, jam: '12.00' });
    return isi.sort((a, b) => (a.jam < b.jam ? -1 : 1)).map(x => ({ ...x, d, putaran, minggu: m % 12 }));
  }
  const rentang = (dari, sampai) => { const a = []; for (let d = dari; beda(d, sampai) <= 0; d = tambah(d, 1)) a.push(...hari(d)); return a; };
  const ULANG = { simpan: ['', 'Kami tayangkan lagi, siapa tahu dulu belum sempat disimpan.', 'Tayang ulang. Coba lihat, sekarang jawabanmu masih sama?', 'Sudah pernah kami bahas, dan masih sering kejadian.', 'Tayang lagi, buat yang dulu cuma lewat.'], komedi: ['', 'Tayang ulang, karena kejadiannya juga berulang.', 'Kami kira sudah lewat. Ternyata belum.', 'Masih relevan. Sayangnya.', 'Tayang lagi. Kamu tahu siapa yang harus ditag.'], cerita: ['', 'Kami putar lagi ceritanya, buat yang belum sempat baca.', 'Tayang ulang. Ada bagian yang baru terasa waktu dibaca dua kali.', 'Cerita lama, diputar lagi pelan-pelan.', 'Kami ceritakan sekali lagi.'] };
  const teks = (x, pendek) => { const u = x.k.id[0] === 'r' ? ULANG[x.k.rubrik][Math.min(x.putaran, 4)] : ''; return (u ? u + (pendek ? ' ' : '\n\n') : '') + (pendek ? x.k.pendek : x.k.isi); };
  const kenapa = x => {
    if (x.k.story) return `Kartu ini dipakai lagi tiap tanggal ${x.k.tgl}, jadi akun tetap terlihat hidup di antara postingan utama. Orang juga hafal ritmenya.`;
    if (x.k.id[0] === 'm') return `Khusus momen ini, menggantikan postingan ${RUBRIK[x.k.rubrik].nama} biasa. Bisa dipakai lagi tahun depan.`;
    return MINGGU[x.minggu][1] + ' ' + RUBRIK[x.k.rubrik].guna;
  };
  const tulis = (d, pendek) => `${pendek ? HARI[d.getDay()].slice(0, 3) : HARI[d.getDay()]}, ${d.getDate()} ${pendek ? BULAN[d.getMonth()].slice(0, 3) : BULAN[d.getMonth()] + ' ' + d.getFullYear()}`;
  return { HARI, BULAN, MULAI, AKHIR, RUBRIK, TAHAP, MINGGU, BAHAS, LIBUR, MUSIM, kunci, tambah, beda, mingguKe, hari, rentang, teks, kenapa, tulis, cari };
})();
