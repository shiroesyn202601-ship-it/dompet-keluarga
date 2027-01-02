// Penolong studio konten yang tidak bergantung pada layar: keterangan suara, area aman platform, panduan dan skema untuk AI, pemeriksaan sebelum unduh, dan cadangan.
const BANTU = (() => {
  // Sifat suara dari dokumentasi Gemini (speech generation), diterjemahkan. W wanita, P pria.
  const KET = { Zephyr: 'W cerah', Puck: 'P ceria', Charon: 'P informatif', Kore: 'W tegas', Fenrir: 'P bersemangat', Leda: 'W muda', Orus: 'P tegas', Aoede: 'W ringan', Callirrhoe: 'W santai', Autonoe: 'W cerah', Enceladus: 'P berdesah', Iapetus: 'P jernih', Umbriel: 'P santai', Algieba: 'P halus', Despina: 'W halus', Erinome: 'W jernih', Algenib: 'P serak', Rasalgethi: 'P informatif', Laomedeia: 'W ceria', Achernar: 'W lembut', Alnilam: 'P tegas', Schedar: 'P rata', Gacrux: 'W matang', Pulcherrima: 'W lugas', Achird: 'P ramah', Zubenelgenubi: 'P kasual', Vindemiatrix: 'W lemah lembut', Sadachbia: 'P hidup', Sadaltager: 'P berwawasan', Sulafat: 'W hangat' };
  const suara = v => { const k = KET[v]; return k ? `${v}, ${k[0] === 'W' ? 'wanita' : 'pria'}, ${k.slice(2)}` : v; };
  /** Bagian yang tertutup tombol dan tulisan aplikasi, dalam piksel 1080 × 1920: [atas, bawah, kiri, kanan]. Angkanya dari panduan iklan tiap platform. */
  const ZONA = { tiktok: ['TikTok', 240, 660, 120, 120], reels: ['Reels', 269, 672, 65, 120], shorts: ['Shorts', 288, 672, 48, 192] };

  // ---------- Aturan isi, dipakai semua permintaan ke AI ----------
  // Isinya dari buku panduan (panduan.js), yang bisa diubah di studio.
  const PD = typeof PANDUAN !== 'undefined' ? PANDUAN : require('./panduan.js'), GS = typeof GAYA_SUARA !== 'undefined' ? GAYA_SUARA : require('./pemeran.js').GAYA_SUARA;
  const aturan = () => `Aturan isi:\n${PD.isi('aturan')}`;
  /** promosi: petunjuk sisipan dari sisipan.js, atau kosong. */
  const akun = (ide, promosi) => `Tentang akunnya:\n${PD.isi('akun')}${promosi || /promosi|iklan|dompet keluarga/i.test(ide || '') ? `\n\nKonten ini untuk promosi:\n${PD.isi('promosi')}` : ''}`;
  const sudahAda = lama => (lama.length ? `\nSudah pernah dibuat, jangan mengulang ide atau leluconnya:\n${lama.map(x => '- ' + x).join('\n')}\n` : '');
  /** Resep yang dipilih, atau semuanya supaya AI memilih yang paling cocok. */
  const alur = nama => { const q = PD.resep(), x = q.find(z => z[0] === nama); return !q.length ? '' : x ? `Pakai alur ini, "${x[0]}":\n${x[1]}` : `Pilih satu alur yang paling cocok dengan idenya, lalu ikuti:\n${q.map(z => `${z[0]}\n${z[1]}`).join('\n\n')}`; };
  /** Caption dan hashtag ditulis bersama kontennya, dengan aturan yang sama untuk video dan gambar. */
  const aturanCaption = video => `Caption ("teks") dan hashtag ("tagar"), keduanya wajib diisi:
- Kalimat pertama paling banyak 100 huruf dan langsung memancing, karena sisanya tersembunyi di balik tombol "selengkapnya". Jangan mengulang judulnya mentah-mentah.
- Lanjutkan 2 sampai 4 kalimat pendek yang menambah isi, bukan menceritakan ulang. Pisahkan bagiannya dengan baris kosong, lalu tutup dengan satu pertanyaan yang mudah dijawab di komentar.${video ? '\n- Baris terakhir caption: (Cerita rekaan. Suaranya dibuat dengan AI.)' : ''}
- "tagar" berisi 3 sampai 5 hashtag: satu atau dua yang luas, sisanya khusus tentang isi kontennya. Huruf kecil, tanpa spasi, tanpa nama merek. Jangan menulis hashtag di dalam "teks".`;
  /** Hashtag dari AI atau ketikan ("#nabung gaji, kos") → ['#nabung', '#gaji', '#kos'], tanpa yang kembar. */
  const tagar = v => { const q = (Array.isArray(v) ? v : [v]).flatMap(x => String(x ?? '').split(/[\s,#]+/)).map(x => x.replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean); return q.filter((x, i) => q.findIndex(z => z.toLowerCase() === x.toLowerCase()) === i).slice(0, 30).map(x => '#' + x); };
  const gabungCaption = (teks, q) => [String(teks || '').trim(), tagar(q).join(' ')].filter(Boolean).join('\n\n');
  const perintahCaption = ({ nama, video, isi }) => `Tulis caption dan hashtag untuk ${video ? 'video cerita kartun' : 'postingan gambar geser (carousel)'} berjudul "${nama}".

Isinya:
${isi}

Balas hanya dengan JSON: { "teks": "...", "tagar": ["#..."] }

${akun(nama)}

${aturanCaption(video)}
- Hanya tulis yang benar-benar ada di isinya. Jangan menambah angka atau janji baru.

${aturan()}`;
  /** Daftar bahan beserta keterangannya: "kode = keterangan". */
  const bahan = (o, bagian, f, pisah) => { const ket = PD.urai(bagian); return Object.entries(o).filter(([, x]) => f(x)).map(([k, x]) => k + (ket[k] ? ' = ' + ket[k] : x.nama && x.nama.toLowerCase().replace(/ /g, '-') !== k ? ` (${x.nama}${x.sumber === 'unggahan' ? ', foto unggahan' : ''})` : '')).join(pisah); };
  /** Data dan hubungan tokoh, supaya pekerjaan, status, dan keluarganya sama di semua cerita. */
  const dataTokoh = () => `Data tetap tokoh. Orang: pekerjaan | status | tempat tinggal | keinginan. Hewan dan benda: pemilik | tempat.
${PD.isi('data')}

Hubungan tokoh. "a > b: x | y" berarti a adalah x bagi b, dan b adalah y bagi a. "dipanggil" adalah sapaan yang dipakai lawan bicaranya.
${PD.isi('hubungan')}

Memakai data dan hubungan itu:
- Jangan bertentangan dengannya. Jangan mengarang pasangan, anak, saudara, atau pekerjaan lain. Tokoh yang hubungannya tidak tertulis bukan keluarga, dan boleh baru bertemu.
- Pakai sapaan yang tertulis, dan pilih tokoh yang hubungannya cocok dengan idenya. Uang belanja rumah, tagihan rumah, dan uang jajan anak urusan Ibu dan Bapak. Dinda, Raka, dan teman-temannya hanya mengurus uangnya sendiri.
- Ini latar, bukan isi cerita: jangan dijelaskan ke penonton, cukup terasa dari ucapannya. Kalau idenya jelas meminta yang lain, ikuti idenya.`;
  // Gemini menolak skema yang daftar pilihannya terlalu panjang (galat 400), jadi daftar panjang cukup ditulis di perintah lalu dicocokkan lagi oleh rapikanCerita/rapikanGambar.
  const MAKS_PILIHAN = 40;
  const T = (type, lain) => ({ type, ...lain }), S = T('string'), pilihan = q => T('string', q.length > MAKS_PILIHAN ? {} : { enum: q }), daftar = (items, lain) => T('array', { items, ...lain }), O = (properties, required = Object.keys(properties)) => T('object', { properties, required });
  const SKEMA_TOPIK = O({ topik: daftar(O({ judul: S, isi: S })) }), SKEMA_TOPIK_LAYAR = O({ topik: daftar(O({ layar: S, hitungan: S, kejutan: S, judul: S, isi: S })) }), SKEMA_CAPTION = O({ teks: S, tagar: daftar(S) }), SKEMA_CLOSING = O({ kalimat: S, slogan: S, ucap: S, tokoh: S, rasa: S });
  /** Skema cerita atau gambar yang sekalian meminta closing-nya. */
  const skemaBerclosing = s => ({ ...s, properties: { ...s.properties, closing: SKEMA_CLOSING }, required: [...s.required, 'closing'] });
  /** Ide yang tidak punya taruhan tidak bisa diselamatkan naskah sebagus apa pun. */
  const ideKuat = ({ detik = 0, resep = '' } = {}) => { const q = PD.resep(), x = q.find(z => z[0] === resep), orang = Object.entries(PD.urai('data')).map(([k, v]) => [k, v.split('|').map(z => z.trim())]).filter(([, v]) => v.length > 2); return `
Ide videonya harus membuat orang menonton sampai habis:
- Pikirkan dua kali lebih banyak dari yang diminta, lalu kirim hanya yang paling kuat.
- Berangkat dari orang yang sedang terjepit saat ini juga, bukan dari kebiasaan umum. Ada yang ia mau, ada yang menghalangi, dan ada yang hilang atau terbongkar kalau ia gagal.
- "isi" untuk video dua atau tiga kalimat pendek: kejadian pertamanya dengan barang dan angkanya, apa yang mempersulit, lalu apa yang membalik keadaan di akhir. Tulis kejutannya dengan jelas, karena "isi" dibaca penulis naskah, bukan penonton.
- "judul" dibaca penonton: sebut masalahnya, jangan bocorkan akhirnya. Ide yang akhirnya sudah tertebak dari judulnya jangan dipakai.
- Kalau topiknya tips, rumus, atau hitungan, cara itulah yang melepaskan tokohnya dari jepitan, dan tetap disebut lengkap.
- Harus muat dalam ${detik || '20 sampai 45'} detik: satu kejadian, dua atau tiga tokoh, satu atau dua tempat. Bisa diceritakan hanya lewat percakapan.
- Contoh ide lemah: "Bapak suka boros, lalu Ibu menasihatinya." Contoh ide kuat: "Sepuluh menit lagi Ibu menghitung uang di kaleng biskuit, padahal Bapak sudah memakai 200 ribu. Ia meminjam ke Bimo yang minta bunga. Ternyata Ibu pulang juga untuk diam-diam mengembalikan 200 ribu." Tiru kekuatannya, jangan ceritanya.
${x ? `- Semua ide memakai alur "${x[0]}":\n${x[1]}` : `- Bagi rata ke alur yang berbeda: ${q.map(z => z[0]).join(', ')}.`}
- Jangan mengarang pakaian tokohnya. Kalau kejutannya butuh tempat menyimpan, sebut "saku" atau "tas" saja.
- Pilih tokoh yang cocok dan jangan itu-itu saja. Hewan dan benda juga boleh bicara. Orang yang tersedia: ${orang.map(([k, v]) => `${k} (${v[0]}, ${v[1]})`).join('; ')}.`; };
  /** Topik dari pengguna: isinya yang utama, gaya bercerita hanya cara menyampaikannya. */
  const perintahIde = (topik, bentuk, lama, n, atur = {}) => `Buat ${n} ide ${bentuk === 'video' ? 'video kartun pendek (20 sampai 45 detik)' : 'postingan gambar geser (carousel)'} untuk topik dari pengguna ini:

"${topik}"

Topik itu yang paling penting. Kalau ada petunjuk lain di bawah yang berbenturan dengannya, ikuti topiknya.
- Kenali dulu apa yang diminta topik: tips, rumus, hitungan, langkah, daftar, perbandingan, fakta, atau cerita. Semua ide harus memberikan hal itu, bukan sekadar menyebut katanya.
- Tiap ide membahas satu pokok nyata yang berbeda dari dalam topik. Topik tentang rumus: tiap ide satu rumus yang berbeda, lengkap dengan cara menghitungnya. Topik tentang tips: tiap ide satu cara yang bisa langsung dilakukan. Topik tentang cerita atau situasi: tiap ide satu kejadian.
- "judul" paling banyak 9 kata. Pokoknya langsung terbaca, sehingga orang yang hanya melihat judulnya tahu isinya dan tahu itu bagian dari topik. Untuk topik rumus, "Rumus Dana Darurat: Pengeluaran Dikali Enam" benar, sedangkan "Dompetku Menangis Tiap Malam" salah karena rumusnya tidak terlihat.
- "isi" ${bentuk === 'video' ? 'dua atau tiga' : 'satu atau dua'} kalimat yang langsung menyebut pokoknya secara lengkap: rumusnya beserta contoh angka yang hitungannya benar, langkahnya, faktanya, atau kejadiannya. Jangan menulis "kamu akan tahu cara..." tanpa menyebut caranya.
- Tokoh, drama, dan lelucon hanya cara menyampaikan. Jangan jadikan pokok idenya, kecuali topiknya memang meminta cerita.
- Pakai rumus, istilah, dan cara yang benar-benar dikenal atau bisa dibuktikan dengan hitungan. Jangan mengarang nama rumus.
${bentuk === 'video' ? ideKuat(atur) + '\n' : ''}${sudahAda(lama)}
${akun(topik, atur.promosi)}${atur.promosi ? '\n\n' + atur.promosi : ''}

${aturan()}

Ingat, semua ide harus jelas-jelas tentang: ${topik}${atur.promosi ? '\nMasalah di tiap ide juga harus dibereskan oleh layar aplikasi yang ditulis di "layar".' : ''}`;
  /** atur: { detik, resep } yang sudah dipilih pengguna, hanya untuk video. */
  const perintahTopik = (bidang, bentuk, lama = [], n = 8, atur = {}) => (bidang || '').trim() ? perintahIde(bidang.trim(), bentuk, lama, n, atur) : `Cari ${n} topik ${bentuk === 'video' ? 'video cerita pendek (kartun, 20 sampai 45 detik)' : 'postingan gambar geser (carousel)'} tentang uang sehari-hari: gaji, belanja, nabung, utang, usaha kecil.
Tiap topik: "judul" maksimal 9 kata yang bikin penasaran, dan "isi" ${bentuk === 'video' ? 'ringkasan ceritanya' : 'satu kalimat tentang apa yang didapat pembaca'}.
Judulnya memakai kejadian yang khusus, bukan topik umum.${bentuk === 'video' ? '\n' + ideKuat(atur) : ' Buat beragam: tebak-tebakan, hitungan, cerita, daftar cek, perbandingan, kebiasaan lucu.'}
${sudahAda(lama)}
${akun(bidang, atur.promosi)}${atur.promosi ? '\n\n' + atur.promosi : ''}

${aturan()}`;

  // ---------- Saran topik yang disimpan: [{ judul, isi, layar, waktu, dibuat }], yang terbaru di depan. layar: tangkapan layar yang dipromosikan, atau tidak ada. dibuat: kapan dijadikan konten, atau tidak ada. ----------
  const MAKS_SARAN = 80, samaTopik = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  /** Menambah saran baru tanpa yang kembar. Kalau penuh, yang dibuang dulu adalah yang sudah dibuat, lalu yang paling lama. */
  function tambahSaran(lama, baru, waktu = Date.now()) {
    const q = baru.map(x => ({ judul: String(x.judul || '').trim(), isi: String(x.isi || '').trim(), ...(x.layar && { layar: x.layar }), ...(x.topik && { topik: x.topik }), waktu })).filter((x, i, s) => x.judul && s.findIndex(z => samaTopik(z.judul, x.judul)) === i && !lama.some(z => samaTopik(z.judul, x.judul))), semua = [...q, ...lama];
    while (semua.length > MAKS_SARAN) { const i = semua.findLastIndex(x => x.dibuat); semua.splice(i < 0 ? semua.length - 1 : i, 1); } return semua;
  }
  /** Saran yang dipakai sebuah teks ide. Teksnya boleh sudah disunting, asal judul atau isinya masih utuh. */
  const saranDari = (daftar, ide) => { const t = String(ide || '').toLowerCase(), ada = s => s && t.includes(s.toLowerCase()); return daftar.find(x => ada(x.judul)) || daftar.find(x => ada(x.isi)); };
  const tandaiSaran = (daftar, ide, waktu = Date.now()) => { const x = saranDari(daftar, ide); return x ? daftar.map(z => (z === x ? { ...z, dibuat: waktu } : z)) : daftar; };
  /** Yang belum dibuat di atas. */
  const urutSaran = daftar => [...daftar.filter(x => !x.dibuat), ...daftar.filter(x => x.dibuat)];

  /** Topik luas untuk Buat banyak: satu topik harus cukup untuk puluhan ide. */
  const perintahTema = (bentuk, lama = []) => `Sarankan 12 topik besar untuk membuat banyak ${bentuk === 'video' ? 'video cerita pendek' : 'postingan gambar geser'} tentang uang sehari-hari. "judul" adalah topiknya, 4 sampai 12 kata, cukup luas untuk 20 ide berbeda tapi tetap khusus soal situasi atau orangnya. "isi" satu kalimat singkat tentang sudut pandangnya. Buat beragam: pasangan, orang tua, anak kos, pekerja, usaha kecil, kebiasaan, musim.${bentuk === 'video' ? `
Pilih topik yang di dalamnya orang mudah terjepit, supaya tiap idenya bisa jadi cerita yang ditonton sampai habis: dua orang dengan keinginan bertentangan, rahasia yang bisa terbongkar, gengsi, atau waktu yang hampir habis. "Uang yang disembunyikan dari pasangan" kuat, sedangkan "Pentingnya menabung sejak muda" lemah karena tidak ada kejadiannya.` : ''}
${lama.length ? `\nSudah disarankan, jangan mengulang:\n${lama.map(x => '- ' + x).join('\n')}\n` : ''}
${akun('')}

${aturan()}`;

  /** Untuk ide dari Buat banyak: pokok topiknya harus sampai ke hasil akhir, tidak hilang di balik ceritanya. */
  const pokok = (topik, video) => (topik ? `

PALING PENTING. Topik dari pengguna: "${topik}". Pokok idenya wajib disampaikan dengan jelas dan utuh, mengalahkan petunjuk bercerita di atas kalau berbenturan.
- Rumus atau hitungan: ${video ? 'tokoh mengucapkan rumusnya dan menghitung satu contoh angka sampai hasilnya, dan rumusnya tampil di teks_layar (boleh sampai 8 kata, boleh di dua adegan)' : 'tulis rumusnya, lalu hitung satu contoh angka sampai hasilnya, misalnya dengan slide rumus atau tabel'}. Periksa lagi hitungannya.
- Tips atau langkah: caranya disebut langkah demi langkah sampai bisa langsung ditiru${video ? ', lewat percakapan tokohnya' : ''}.
- Cerita atau situasi: kejadiannya tetap tentang topik itu.
Penonton yang tidak tahu apa-apa harus bisa menyebutkan lagi isinya setelah selesai${video ? ' menonton. Ceritanya hanya pembungkus' : ' membaca'}.` : '');

  // ---------- Cerita video ----------
  const HIDUP = ['orang', 'hewan', 'benda_hidup'];
  /** Tokoh yang gambarnya tidak punya semua emosi → { kode: [emosi yang ada] }, supaya AI tidak memilih yang belum digambar. */
  const emosiTerbatas = (K, P) => Object.fromEntries(Object.entries(K.objek).filter(([, o]) => HIDUP.includes(o.jenis)).map(([k, o]) => [k, P.EMOSI.filter(e => ((o.sudut || {}).depan || []).includes(e)), o.jenis === 'orang' ? P.EMOSI.length : P.EMOSI.length - P.EMOSI_ORANG.length]).filter(([, q, n]) => q.length && q.length < n).map(([k, q]) => [k, q]));
  /** Ukuran naskah untuk panjang video tertentu: jumlah adegan, kata seluruhnya, lalu dialog dan kata tiap adegan selain penutup. */
  const ukuranCerita = detik => { const n = detik <= 20 ? 4 : detik <= 35 ? 6 : detik <= 50 ? 8 : 10 /* gambar berganti tiap 4 sampai 6 detik */, dari = Math.round(detik * 2), sampai = Math.round(detik * 2.4), per = Math.round(((dari + sampai) / 2 - 8) / (n - 1)), dialog = Math.max(2, Math.round(per / 6.5)); return { n, dari, sampai, per, dialog, ucap: Math.round(per / dialog) }; };
  /** Panjang video yang diminta sebuah perintah cerita (juga kalau angkanya diubah pengguna), atau 0. */
  const detikDiminta = perintah => +(/cerita video vertikal sekitar (\d+) detik/.exec(perintah) || [])[1] || 0;
  /** Perkiraan durasi masih cocok dengan yang diminta? Suara asli rata-rata sedikit lebih cepat dari perkiraan, jadi batas atasnya lebih longgar. */
  const panjangPas = (kira, detik) => kira >= detik * .95 && kira <= detik * 1.25;
  const hitungKata = a => (a.dialog || []).reduce((n, q) => n + String(q.ucap || '').split(/\s+/).filter(Boolean).length, 0);
  /** Perintah lanjutan supaya AI menulis ulang cerita yang kependekan. j: jawaban sebelumnya, kira: perkiraan durasinya. */
  function perintahPanjang(perintah, j, kira, detik) {
    const kata = (j.adegan || []).map(hitungKata), jumlah = kata.reduce((a, b) => a + b, 0), u = ukuranCerita(detik), n = Math.max(kata.length, u.n), mau = Math.round((u.dari + u.sampai) / 2), per = Math.round((mau - 8) / (n - 1)), dialog = Math.max(1, Math.round(per / 6.5));
    return `${perintah}

Ini jawaban Anda sebelumnya:
${JSON.stringify(j)}

Panjangnya belum sesuai. Setelah diukur, videonya jadi sekitar ${Math.round(kira)} detik (${jumlah} kata), padahal yang diminta ${detik} detik (sekitar ${mau} kata). Tulis ulang cerita yang sama secara lengkap dengan ukuran ini:
${Array.from({ length: n }, (_, i) => `- Adegan ${i + 1}: ${i < kata.length ? `sekarang ${kata[i]} kata, jadikan` : 'tambahkan,'} ${i === n - 1 ? 'sekitar 8 kata (penutup)' : `sekitar ${per} kata dalam ${dialog} "dialog"`}`).join('\n')}
Tambahannya harus alasan, bantahan, atau kejadian baru yang memperkuat cerita, bukan mengulang dan bukan kata pengisi. Masalah, angka, hitungan, dan akhirnya tidak berubah. Balas hanya dengan JSON lengkapnya.`;
  }
  /** Bunyi iklan yang tidak pernah diucapkan orang ke temannya. */
  const BROSUR = /^\W*(yuk\W+|ayo\W+|mari\W+|coba\W+)?(mulai\s+|selalu\s+|terus\s+|tertib\s+)*(gunakan|pantau|kelola|nikmati|manfaatkan|kendalikan)\b|\baplikasi pencatat\b|\b(agar|supaya|biar|demi|bantu)\b[^.!?]*\b(keuangan|pengeluaran|arus kas|anggaran|kantong|dompetmu|belanja)\b[^.!?]*\b(terpantau|aman|rapi|terjaga|terkendali|sehat|stabil|transparan|terkontrol)\b|\b(keuangan|pengeluaran|arus kas|anggaran|belanja)\b[^.!?]*\b(makin|semakin|jadi|lebih) (terpantau|aman|rapi|terjaga|terkendali|sehat|stabil|transparan|terkontrol|teratur)\b|\bkeuangan (anda|keluarga anda)\b|\bdengan (lebih )?(mudah|praktis)\b|\b(solusi|cerdas|bijak) (keuangan|mengatur|mengelola)\b/i;
  const TEMPAT = 'Tempatnya terlalu banyak';
  /** Kelemahan yang bikin penonton pergi dan bisa diperiksa tanpa AI. Hasilnya kalimat perbaikan untuk AI, kosong kalau ceritanya sudah baik. */
  function lemah(j) {
    const q = (j && j.adegan) || [], dialog = q.flatMap(a => a.dialog || []), kata = s => String(s || '').split(/\s+/).filter(Boolean).length, h = []; if (!dialog.length) return h;
    const awal = String(dialog[0].ucap || ''), penutup = (q[q.length - 1].dialog || []).map(x => x.ucap).join(' ');
    const satu = String(awal).split(/(?<=[.!?])\s/)[0]; if (kata(satu) > 12) h.push(`Kalimat pertama ${kata(satu)} kata, terlalu panjang. Jadikan paling banyak 10 kata yang langsung menyebut masalahnya.`);
    if (/^\W*((halo|hai|hei) (semua|teman|guys|kak)|perkenalkan|pada suatu|suatu hari|tahukah)/i.test(awal)) h.push('Kalimat pertama masih berupa sapaan atau pengantar. Mulai langsung dari kejadiannya.');
    if (kata(penutup) > 14) h.push(`Adegan terakhir ${kata(penutup)} kata, jadi kejutannya tenggelam. Sisakan satu kalimat pemukul, sekitar 8 kata.`);
    if (/\b(yuk|jangan lupa|makanya|mulai sekarang|intinya|pelajarannya|kesimpulannya)\b/i.test(penutup)) h.push('Adegan terakhir menasihati penonton. Ganti dengan ucapan tokoh yang membalik keadaan.');
    const sapa = (q[q.length - 1].dialog || []).find(x => /^\W*(pernah (punya|ngalamin|mengalami|merasa|nggak)|siapa (di sini|yang (juga|suka|sering))|kalian|ada yang (pernah|sama))\b.*\?\s*$/i.test(x.ucap || '')); if (sapa) h.push(`"${sapa.ucap}" menyapa penonton. Pertanyaan untuk penonton cukup di teks layar; tokohnya tetap bicara ke lawan bicaranya.`);
    if (new Set(dialog.map(x => x.siapa).filter(x => x !== 'narator')).size < 2) h.push('Yang bicara cuma satu tokoh. Harus ada lawan bicara yang keinginannya bertentangan.');
    const bersih = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim(), layar = a => (a.objek || []).some(o => String((o && o.pakai) || o).startsWith('layar-')), judul = a => (Array.isArray(a.teks_layar) ? a.teks_layar : []).map(t => (typeof t === 'string' ? t : (t && t.teks) || ''));
    if (/\bnumpang lewat\b|\b(lebih|jadi|makin) (tertata|terkendali|teratur|terpantau)\b/i.test(dialog.map(x => x.ucap).join(' '))) h.push('Ada ucapan yang berbunyi slogan iklan ("numpang lewat", "lebih tertata"). Ganti dengan ucapan orang biasa tentang kejadiannya.');
    const kembar = dialog.map(x => bersih(x.ucap)).filter((t, i, s) => t && s.indexOf(t) !== i); if (kembar.length) h.push(`Ucapan "${kembar[0]}" muncul dua kali. Ganti salah satunya.`);
    if (dialog.length >= 6) { const per = {}; dialog.forEach(x => { per[x.siapa] = (per[x.siapa] || 0) + 1; }); const [siapa, n] = Object.entries(per).sort((a, b) => b[1] - a[1])[0]; if (n / dialog.length > .7) h.push(`${n} dari ${dialog.length} ucapan dikuasai ${siapa}. Beri lawan bicaranya bantahan dan kemauan sendiri.`); }
    const sepi = q.length > 3 ? q.map((a, i) => (i && i < q.length - 1 && new Set((a.dialog || []).map(d => d.siapa)).size === 1 ? i + 1 : 0)).filter(Boolean) : []; if (sepi.length > 1) h.push(`Di adegan ${sepi.join(', ')} hanya satu orang yang bicara. Tambahkan ucapan lawan bicaranya yang menanggapi.`);
    q.forEach((a, i) => { if (judul(a).some(t => bersih(t).split(' ').length > (layar(a) ? 1 : 2) && !/^dompet keluarga$/.test(bersih(t)) && (a.dialog || []).some(d => bersih(d.ucap).includes(bersih(t))))) h.push(`Teks layar adegan ${i + 1} mengulang ucapannya. Ganti dengan informasi atau lelucon lain.`); const hilang = !layar(a) && Array.isArray(a.objek) && a.objek.length ? [...new Set((a.dialog || []).map(d => d.siapa))].filter(s => s && s !== 'narator' && !a.objek.some(o => ((o && o.pakai) || o) === s)) : []; if (hilang.length) h.push(`Adegan ${i + 1}: ${hilang.join(', ')} berbicara tetapi tidak ada di "objek".`); });
    const tanya = judul(q[q.length - 1]); if (tanya.length && (!/\?\s*$/.test(tanya[0]) || kata(tanya[0]) > 7)) h.push(`Teks layar di adegan terakhir ("${tanya[0]}") harus berupa pertanyaan untuk penonton, paling banyak 7 kata dan diakhiri tanda tanya.`); else if (tanya.length && tanya[0].length > 36) h.push(`Pertanyaan penutup ("${tanya[0]}") terlalu panjang untuk dibaca sekilas. Jadikan paling banyak 30 huruf.`);
    const semuaUcap = dialog.map(x => x.ucap).join(' '); if (/\bdemi (allah|tuhan)\b|\bwallahi\b/i.test(semuaUcap)) h.push('Ada sumpah atas nama Tuhan. Ganti dengan bantahan biasa, misalnya "Beneran, Bu!".');
    const gantung = dialog.find(x => /\b(sisa|sisanya|masih|tinggal|cuma|harganya|totalnya|jadi|jatah|lewat|kurang)\s+(?:(?!sejuta|juta)\p{L}+\s+){0,2}?(?:se(?:puluh|belas)|(?:dua|tiga|empat|lima|enam|tujuh|delapan|sembilan) (?:puluh|belas))(?: (?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan))?[.!?]*$/iu.test(String(x.ucap || '').trim())); const angka = !gantung && dialog.find(x => /\b(sisa|sisanya|tinggal|cuma|harganya|totalnya|jatah|lewat|kurang)\s+(?:\p{L}+\s+){0,1}?\d{2,3}[.!?]*$/iu.test(String(x.ucap || '').trim())); if (angka) h.push(`Jumlah di ucapan "${angka.ucap}" belum lengkap. Tulis dengan huruf beserta satuannya, misalnya "dua puluh lima ribu".`); if (gantung) h.push(`Jumlah di ucapan "${gantung.ucap}" belum lengkap. Sebut satuannya, misalnya "tiga puluh ribu".`);
    const KOSONG = /\bdompet\w*( \p{L}+)? (ketinggalan|tertinggal|kosong)\b|\b(tidak|nggak|enggak|gak|lupa) bawa (uang|dompet)\b|\b(tidak|nggak|enggak|gak) punya uang\b/iu, BAYAR = /\b(bayar|lunasi|lunas)\b.*\b(sekarang|semua|semuanya|tunai|kontan)\b|\bini uang(nya|ku|mu)\b/i, k0 = dialog.findIndex(x => KOSONG.test(x.ucap || '')), k1 = k0 < 0 ? -1 : dialog.findIndex((x, i) => i > k0 && x.siapa === dialog[k0].siapa && BAYAR.test(x.ucap || '') && !/\?\s*$/.test(x.ucap)); if (k1 > 0 && !dialog.slice(k0 + 1, k1 + 1).some(x => /\b(transfer|qris|pinjam|ambil|ketemu|pura-pura|bohong|di saku)\b/i.test(x.ucap || ''))) h.push(`"${dialog[k0].ucap}" dibantah "${dialog[k1].ucap}". Jelaskan dari mana uangnya, misalnya dompetnya ternyata ada di saku, atau ganti akhirnya.`);
    const tutup = j.closing && [j.closing.kalimat, j.closing.slogan, j.closing.ucap].join('. '); if (tutup && [j.closing.kalimat, j.closing.slogan, j.closing.ucap].some(x => BROSUR.test(String(x || '')))) h.push(`Closing-nya berbunyi brosur ("${j.closing.ucap || j.closing.kalimat}"). Tulis ulang seperti teman yang menyindir, memakai barang atau kejadian dari cerita ini, tanpa "gunakan", "pantau", "kelola", atau janji hasil.`);
    const jual = dialog.find(x => BROSUR.test(x.ucap || '')); if (jual) h.push(`Ucapan "${jual.ucap}" berbunyi brosur. Ganti dengan ucapan orang biasa tentang kejadiannya.`);
    const inti = s => new Set(bersih(s).split(' ').filter(w => w.length > 3 && !/^(ternyata|memang|sudah|tadi|juga|saja|kalau|bukan|yang|kita|kamu|saya|sendiri|dulu|lagi|banget)$/.test(w))), ujung = dialog[dialog.length - 1], punca = inti(ujung.ucap), ulang = punca.size > 1 && dialog.slice(0, -1).find(x => { const w = inti(x.ucap), sama = [...punca].filter(k => w.has(k)).length; return sama / punca.size >= .7; }); if (ulang && !kembar.length) h.push(`Ucapan terakhir ("${ujung.ucap}") hanya mengulang "${ulang.ucap}". Tutup dengan hal baru yang membalik keadaan, misalnya pelakunya ketahuan atau tokohnya termakan ucapannya sendiri.`);
    const mirip = s => { const w = inti(s), n = Math.min(w.size, punca.size); return n > 1 && [...punca].filter(k => w.has(k)).length / n >= .75; }; if (!ulang && (mirip(j.judul) || judul(q[q.length - 1]).some(mirip))) h.push(`Ucapan terakhir ("${ujung.ucap}") hanya mengulang judul atau teks layarnya. Tutup dengan kejadian baru yang lucu.`);
    if (/\b(ternyata|memang|jadi|lebih|sangat|sekali|banget|semua(nya)?)\b.*\b(rapi|praktis|gampang|mudah|tercatat|beres|aman|tenang|lega)\b|\b(rapi|praktis|gampang|mudah|tercatat|lega)\b.*\b(sekali|banget|ya|deh)\b|\buntung\b.*\b(cek|catat|lihat)|\b(nggak|tidak|jangan) (asal|perlu|usah)\b.*\b(panik|boros|khawatir)\b|\bmasih bisa\b.*\b(santai|aman|tenang|nongkrong|ngopi|jajan)\b/i.test(ujung.ucap || '')) h.push(`Ucapan terakhir ("${ujung.ucap}") hanya memuji atau lega. Ganti dengan hal yang membuat orang tertawa: pelakunya ketahuan, rahasianya terbongkar, atau tokohnya mengulangi kelakuannya.`);
    const rupa = a => JSON.stringify([(a.latar || {}).id, (a.latar || {}).waktu, (a.kamera || {}).jarak, (a.objek || []).map(o => o.pakai).sort()]);
    q.forEach((a, i) => { if (i && !((a.kamera || {}).jarak === 'ikut' && a.dialog.length > 3) && rupa(a) === rupa(q[i - 1])) h.push(`Gambar adegan ${i} dan ${i + 1} sama persis. Ganti jarak kamera atau siapa yang tampil.`); });
    const tanpa = dialog.find(x => /(?<!\b(?:ribu|juta) )\b(?:seratus|(?:dua|tiga|empat|lima|enam|tujuh|delapan|sembilan) ratus)(?: (?:(?:dua|tiga|empat|lima|enam|tujuh|delapan|sembilan) (?:puluh|belas)|sepuluh|sebelas))?(?: (?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan))?(?=\s*(?:[,.!?…]|$))/i.test(x.ucap || '')); if (tanpa && tanpa !== gantung) h.push(`Jumlah di ucapan "${tanpa.ucap}" belum lengkap. Nominal selalu diucapkan dengan "ribu" atau "juta".`);
    const arahan = q.slice(0, -1).flatMap(judul).find(t => /^\W*\p{Lu}\p{L}+ (pura-pura|mulai|sedang|lagi|mencari|melihat|membuka|mengecek|memegang|menatap|datang|masuk|keluar)\b/u.test(t)); if (arahan) h.push(`Teks layar "${arahan}" berbunyi seperti petunjuk adegan. Ganti dengan informasi atau lelucon untuk penonton.`);
    const potong = dialog.flatMap(x => { const w = bersih(x.ucap).split(' '); return [...new Set(w.slice(0, -2).map((_, i) => w.slice(i, i + 3).join(' ')))]; }).filter(x => x.length > 11 && !/\b(puluh|belas|ratus|ribu|juta|tanggal)\b/.test(x)), sering = potong.find(x => potong.filter(y => y === x).length > 2); if (sering) h.push(`"${sering}" diucapkan tiga kali. Cukup sekali; sisanya ganti dengan reaksi atau kejadian baru.`);
    const tempat = [...new Set(q.filter(a => !layar(a)).map(a => (a.latar || {}).id).filter(x => x && x !== 'polos'))]; if (tempat.length > 2 && q.length < 8) h.push(`${TEMPAT} (${tempat.join(', ')}). Pakai paling banyak dua, supaya kejadiannya tidak terasa melompat.`); return h;
  }
  // ---------- Pakaian yang disebut harus sama dengan gambarnya ----------
  const KEMBAR = { jaket: 'hoodie|jaket|sweater|sweter', jas: 'jas|blazer', kaus: 'kaus|kaos', rompi: 'rompi', kemeja: 'kemeja', blus: 'blus', kebaya: 'kebaya', koko: 'baju koko', celemek: 'celemek', gamis: 'gamis|daster', seragam: 'seragam' }, PAKAIAN = Object.values(KEMBAR).join('|');
  /** Yang dipakai satu tokoh di gambarnya: "hoodie" untuk Raka. Kosong kalau tidak diketahui. */
  const pakaianDi = (K, id) => { const o = K.objek[id], f = o && o.jenis === 'orang' && o.profil, r = f && ((f.pakaian && f.pakaian.atasan) || f.rupa); return r ? (new RegExp(`\\b(?:${PAKAIAN})\\b`, 'i').exec(r) || ['baju'])[0].toLowerCase() : ''; };
  /** "nyelip di saku rompi sendiri" diucapkan Raka yang memakai hoodie → "saku hoodie". Hanya pakaian yang sedang dipakai; "mau beli jaket" tidak disentuh. */
  function benahiPakaian(j, K) {
    const q = j.adegan || [], ganti = {}, orang = Object.entries(K.objek).filter(([, o]) => o.jenis === 'orang'), sama = (a, b) => a === b || Object.values(KEMBAR).some(x => x.split('|').includes(a) && x.split('|').includes(b));
    const pola = new RegExp(`\\b((?:saku|kantong|kantung|kerah|lengan|lipatan|selipan|balik)\\s+|(?:di|dalam)\\s+(?=(?:${PAKAIAN})(?:ku|mu|nya|\\s+sendiri)\\b))(${PAKAIAN})(?:-?(ku|mu|nya))?\\b(?=(?:\\s+(\\p{L}+))?)`, 'giu');
    const benar = (teks, siapa, lain) => teks.replace(pola, (utuh, awal, kata, akhiran = '', sesudah = '') => {
      const nama = orang.find(([id, o]) => [id, o.nama.toLowerCase()].includes(sesudah.toLowerCase())), lawan = /^(mu|nya)$/i.test(akhiran) || /^(kamu|lo|lu|dia)$/i.test(sesudah), id = nama ? nama[0] : lawan ? (lain.length === 1 ? lain[0] : '') : siapa, pakai = id ? pakaianDi(K, id) : ''; if (!pakai || sama(pakai, kata.toLowerCase())) return utuh; ganti[kata.toLowerCase()] = pakai; return awal + pakai + akhiran; });
    q.forEach(a => { const ada = [...new Set([...(a.objek || []).map(o => (o && o.pakai) || o), ...(a.dialog || []).map(d => d.siapa)])].filter(id => pakaianDi(K, id)); (a.dialog || []).forEach(d => { if (d.ucap) d.ucap = benar(d.ucap, d.siapa, ada.filter(id => id !== d.siapa)); }); });
    Object.entries(ganti).forEach(([dari, ke]) => { // judul dan caption ikut, kecuali pakaian itu memang dibahas sebagai barang lain
      const kata = new RegExp(`\\b${dari}\\b`, 'giu'); if (q.some(a => (a.dialog || []).some(d => kata.test(d.ucap || '')))) return; const tulis = s => (typeof s === 'string' ? s.replace(kata, m => (m[0] === m[0].toUpperCase() ? ke[0].toUpperCase() + ke.slice(1) : ke)) : s);
      ['judul', 'cerita'].forEach(k => { if (j[k]) j[k] = tulis(j[k]); }); if (j.unggahan && j.unggahan.teks) j.unggahan.teks = tulis(j.unggahan.teks); q.forEach(a => { if (a.judul) a.judul = tulis(a.judul); (Array.isArray(a.teks_layar) ? a.teks_layar : []).forEach(t => { if (t && t.teks) t.teks = tulis(t.teks); }); });
    }); return j;
  }
  const perintahPerbaiki = (perintah, j, salah) => `${perintah}

Ini jawaban Anda sebelumnya:
${JSON.stringify(j)}

Panjangnya sudah pas, tapi bagian ini akan membuat penonton berhenti menonton:
${salah.map(x => '- ' + x).join('\n')}
Perbaiki bagian itu. Kejadian, benda, dan jumlah adegannya tetap, dan jumlah katanya kurang lebih sama. Ucapan sebelum dan sesudahnya boleh disesuaikan supaya tetap saling menjawab: pertanyaan yang ditambahkan harus dijawab, dan orang yang baru ikut bicara tidak lagi dibicarakan seolah tidak ada di situ. Tuduhan, petunjuk, dan lelucon yang sudah ada jangan dihapus. Balas hanya dengan JSON lengkapnya.`;
  /**
   * periksa(jawaban): kelemahan tambahan, misalnya promosi yang belum disisipkan.
   * Meminta cerita, dan mengulangnya kalau kependekan atau masih lemah (lemah), paling banyak tiga kali. minta(perintah) → jawaban AI, ukur(jawaban) → { hasil, kira }.
   * Cerita yang panjangnya sudah cukup diperbaiki sekali saja, dan hasilnya hanya dipakai kalau memang lebih baik.
   * Cerita yang kepanjangan tidak disentuh: pengguna melihatnya dulu di editor, lalu memilih sendiri mau dipendekkan atau tidak.
   * Kalau tetap kependekan, atau AI-nya berhenti menjawab di tengah jalan, yang dipakai jawaban yang paling panjang.
   */
  async function tulisPas({ perintah, minta, ukur, lapor = () => {}, periksa = () => [] }) {
    const detik = detikDiminta(perintah); let j = await minta(perintah), baik = null, kurang = [], diperbaiki = false;
    for (let k = 0; ; k++) {
      let u; try { u = ukur(structuredClone(j)); } catch (e) { if (!baik) throw e; break; }
      const cukup = x => !detik || x.kira >= detik * .95, salah = [...lemah(j), ...periksa(j)];
      if (!baik || (cukup(u) && cukup(baik) ? salah.length < kurang.length : u.kira > baik.kira)) { baik = u; kurang = salah; }
      if (k > 1 || diperbaiki || (cukup(u) && !salah.length)) break; diperbaiki = cukup(u);
      const lagi = diperbaiki ? perintahPerbaiki(perintah, j, salah) : perintahPanjang(perintah, j, u.kira, detik) + (salah.length ? `\n\nSekalian perbaiki:\n${salah.map(x => '- ' + x).join('\n')}` : ''); if (lagi.length > 90000) break;
      lapor(diperbaiki ? 'Gemini sedang memperkuat bagian yang bikin penonton berhenti…' : `Baru sekitar ${Math.round(u.kira)} detik. Gemini sedang memanjangkannya jadi ${detik} detik…`); try { j = await minta(lagi); } catch { break; }
    }
    return { ...baik, detik, pas: !detik || panjangPas(baik.kira, detik) };
  }
  // ---------- Meringkas cerita yang kepanjangan, atas permintaan pengguna ----------
  const SKEMA_RINGKAS = O({ dialog: daftar(O({ adegan: T('integer'), nomor: T('integer'), ucap: S })) });
  /** isi: cerita di editor, kira: panjangnya sekarang, detik: yang dituju. Hanya ucapannya yang diringkas, jadi gambar dan letaknya tetap. */
  function perintahRingkas(isi, kira, detik) {
    const jumlah = isi.adegan.reduce((n, a) => n + hitungKata(a), 0), mau = Math.max(8, Math.round(jumlah * detik / kira));
    return `Video kartun ini sekitar ${Math.round(kira)} detik (${jumlah} kata), dan harus jadi ${detik} detik. Ringkas ucapannya menjadi ${Math.round(mau * .95)} sampai ${Math.round(mau * 1.05)} kata. Jadi yang dibuang cuma sekitar ${Math.max(1, jumlah - mau)} kata; jangan lebih, nanti videonya kependekan.

Judul: ${isi.judul || '-'}
${isi.cerita ? `Cerita: ${isi.cerita}\n` : ''}
${isi.adegan.map((a, i) => `Adegan ${i + 1}${a.judul ? ` (${a.judul})` : ''}\n${(a.dialog || []).map((q, k) => `  nomor ${k + 1}, ${q.siapa} (${hitungKata({ dialog: [q] })} kata): ${q.ucap}`).join('\n') || '  (tanpa dialog)'}`).join('\n')}

Aturannya:
- Ceritanya tetap sama dan tetap nyambung: masalah, penyebab, jalan keluar, dan kejutannya masih terdengar. Dialog yang tersisa harus masih saling menjawab: kalau sebuah ucapan dibuang, buang atau ubah juga ucapan yang menanggapinya.
- Buang dulu dialog yang paling tidak penting, baru pendekkan yang lain. Dialog yang sudah bagus salin persis, huruf demi huruf, karena suaranya mungkin sudah direkam.
- Kalimat pertama dan kalimat terakhir video tidak boleh dibuang: yang pertama menghentikan jempol, yang terakhir membayar rasa penasarannya.
- Jangan menambah dialog, memindahkan dialog ke adegan lain, atau mengganti siapa yang bicara. Tiap adegan yang punya dialog menyisakan minimal satu.
- Angka dan hitungannya tetap benar.

Balas hanya dengan JSON berisi dialog yang dipertahankan: { "dialog": [{ "adegan": 1, "nomor": 1, "ucap": "..." }] }. Yang tidak disebut akan dihapus.`;
  }
  /** Memasang jawaban ringkas ke salinan cerita. Hasil: { isi, peta }; peta[adegan][dialog lama] = nomor barunya, atau -1 kalau dihapus. */
  function pasangRingkas(isi, jawab) {
    const baru = structuredClone(isi), simpan = new Map(((jawab && jawab.dialog) || []).filter(q => q && String(q.ucap || '').trim()).map(q => [`${q.adegan}-${q.nomor}`, String(q.ucap).trim()]));
    const peta = baru.adegan.map((a, i) => {
      const lama = a.dialog || [], ada = lama.map((_, k) => simpan.has(`${i + 1}-${k + 1}`)); if (!lama.length) return []; if (!ada.includes(true)) ada[0] = true; // adegan tidak boleh kehilangan semua ucapannya
      const ke = new Map(); a.dialog = lama.filter((q, k) => { const u = ada[k] ? simpan.get(`${i + 1}-${k + 1}`) || q.ucap : ''; if (!u) return false; ke.set(k, ke.size); q.ucap = u; return true; });
      if (Array.isArray(a.bunyi)) a.bunyi = a.bunyi.filter(z => z.dialog === undefined || ke.has(z.dialog)).map(z => (z.dialog === undefined ? z : { ...z, dialog: ke.get(z.dialog) })); return lama.map((_, k) => (ke.has(k) ? ke.get(k) : -1));
    }); return { isi: baru, peta };
  }
  // Daftar Pustaka di dalam perintah. Dipakai bersama oleh pisahPustaka, jadi tulisannya harus dari sini.
  /** Daftar tokoh beserta yang benar-benar tergambar (katalog.json, profil.pakaian), supaya ucapannya tidak mengarang pakaian. */
  const tokohTerlihat = K => bahan(K.objek, 'tokoh', o => HIDUP.includes(o.jenis), '\n').split('\n').map(b => { const o = K.objek[b.split(' ')[0]], f = (o && o.jenis === 'orang' && o.profil) || {}, p = f.pakaian, r = p ? [p.kepala, p.atasan, p.bawahan, p.alas_kaki, p.aksesori].filter(Boolean).join('; ') : f.rupa; return r ? `${b} Terlihat: ${r[0].toLowerCase() + r.slice(1)}.${p ? ` Saku: ${p.saku || 'tidak ada'}.` : ''}` : b; }).join('\n');
  const daftarTokoh = (K, P) => { const terbatas = emosiTerbatas(K, P); return tokohTerlihat(K).split('\n').map(b => { const q = terbatas[b.split(' ')[0]]; return q ? `${b} [emosi hanya: ${q.join(', ')}]` : b; }).join('\n'); };
  const daftarBenda = K => bahan(K.objek, 'benda', o => !HIDUP.includes(o.jenis), '\n'), kodeLatar = K => Object.keys(K.latar).join(', ');
  const waktuIni = (K, w) => Object.keys(K.latar).filter(k => K.latar[k].waktu.join() === w && (w !== 'siang' || K.latar[k].grup !== 'Pola dan warna')).join(', ');
  const daftarLatar = K => `${bahan(K.latar, 'latar', () => true, '\n')}
Waktu: siang, sore, atau malam. Hanya siang: semua pola dan gradasi, ${waktuIni(K, 'siang')}. Hanya malam: ${waktuIni(K, 'malam')}. Hanya siang dan sore: ${waktuIni(K, 'siang,sore')}. Hanya siang dan malam: ${waktuIni(K, 'siang,malam')}.`;
  const AWAL_PISAH = `Berkas pustaka.json dilampirkan bersama pesan ini. Baca semuanya dulu: isinya tokoh, benda, dan latar yang boleh dipakai. Kalau berkasnya tidak ada, minta dulu dan jangan mengarang kodenya.

`;
  /** Mengeluarkan daftar Pustaka dari perintah supaya jadi pendek. Daftar yang sudah diubah pengguna dibiarkan. Hasil: { teks, isi: [[penunjuk, daftar asli]] } */
  function pisahPustaka(teks, K, P) {
    const isi = []; [['tokoh', daftarTokoh(K, P)], ['tokoh', tokohTerlihat(K)], ['data" tiap "tokoh', PD.isi('data')], ['hubungan" tiap "tokoh', PD.isi('hubungan')], ['benda', daftarBenda(K)], ['latar', daftarLatar(K)], ['latar', kodeLatar(K)]].forEach(([n, q]) => {
      if (q.length < 40 || !teks.includes(q)) return; const tunjuk = `[lihat "${n}" di pustaka.json, tulis "kode"-nya persis]`; teks = teks.replace(q, () => tunjuk); isi.push([tunjuk, q]); });
    return { teks: isi.length ? AWAL_PISAH + teks : teks, isi };
  }
  /** Kebalikan pisahPustaka: perintah lengkap lagi, termasuk perubahan pengguna di bagian lain. */
  const gabungPustaka = (teks, isi) => isi.reduce((t, [tunjuk, q]) => t.replace(tunjuk, () => q), teks.replace(AWAL_PISAH, ''));
  /** Isi Pustaka untuk dilampirkan ke AI lain. */
  function berkasPustaka(K, P) {
    const ada = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))), sifat = PD.urai('tokoh'), guna = PD.urai('benda'), tempat = PD.urai('latar'), terbatas = emosiTerbatas(K, P), q = Object.entries(K.objek), kunci = n => n.toLowerCase().replace(/ /g, '_');
    return {
      cara_pakai: 'Pakai "kode" persis seperti tertulis dan jangan membuat kode baru. "emosi" hanya ditulis untuk tokoh yang pilihannya terbatas. "hubungan" menyebut siapa orang itu bagi tokoh ini. "waktu" adalah pilihan waktu untuk latar itu.',
      tokoh: [...q.filter(([, o]) => HIDUP.includes(o.jenis)).map(([kode, o]) => ada({ kode, nama: o.nama, jenis: o.jenis, sifat: sifat[kode], ...(o.profil ? { umur: o.profil.umur, rupa: o.profil.rupa, pakaian: o.profil.pakaian, bicara: o.profil.bicara } : {}), data: Object.fromEntries(PD.data(kode, o.jenis === 'orang').filter(x => x[1]).map(([n, v]) => [kunci(n), v])), hubungan: PD.hubungan(kode).map(([k, peran]) => ({ kode: k, peran })), emosi: terbatas[kode] })), { kode: 'narator', nama: 'Narator', sifat: sifat.narator || 'tidak terlihat, hanya suaranya' }],
      benda: q.filter(([, o]) => !HIDUP.includes(o.jenis)).map(([kode, o]) => ada({ kode, nama: o.nama, kelompok: o.grup, guna: guna[kode] })),
      latar: Object.entries(K.latar).map(([kode, o]) => ada({ kode, nama: o.nama, kelompok: o.grup, guna: tempat[kode], waktu: o.waktu })),
    };
  }
  function panduanCerita(K, P, { ide = '', detik = 30, resep = '', lama = [], topik = '', promosi = '' } = {}) {
    const u = ukuranCerita(detik), narator = PD.urai('tokoh').narator, terbatas = emosiTerbatas(K, P), tokoh = daftarTokoh(K, P);
    return `Tulis satu cerita video vertikal sekitar ${detik} detik dalam bentuk JSON. ${ide ? `Idenya: ${ide}` : 'Idenya: [TULIS IDE ANDA DI SINI]'}

Balas hanya dengan JSON, tanpa penjelasan.

{
  "benang": { "masalah": "siapa mau apa dan apa persisnya yang salah, dengan barang dan angkanya", "penyebab": "satu penyebab masalah itu", "jalan_keluar": "yang mencegah penyebab itu terulang, atau akibat lucunya kalau tidak beres", "kejutan": "akhir yang tidak terduga tapi petunjuknya sudah ada", "taruhan": "apa yang hilang atau terbongkar kalau gagal, dan batas waktunya", "penasaran": "satu pertanyaan di kepala penonton yang baru terjawab di dua adegan terakhir", "kalimat_akhir": "ucapan pemukul di adegan terakhir, tulis ini sebelum yang lain", "kalimat_awal": "ucapan pertama, paling banyak 10 kata" },
  "judul": "...",
  "cerita": "ringkasan satu atau dua kalimat",
  "musik": { "tema": "pasangan" },
  "suara": [{ "siapa": "narator", "gaya": "dokumenter" }],
  "adegan": [
    {
      "judul": "nama adegan",
      "latar": { "id": "kamar-kos", "waktu": "malam" },
      "kamera": { "jarak": "sedang", "gerak": "dorong-masuk" },
      "objek": [
        { "pakai": "dinda", "x": 0.35, "sudut": "serong", "hadap": "kanan", "emosi": "senang", "masuk": "diam", "gerak": "napas" },
        { "pakai": "hp", "dipegang": "dinda" }
      ],
      "dialog": [{ "siapa": "dinda", "ucap": "...", "intonasi": "berbisik, gemas", "emosi": "senang" }],
      "teks_layar": [{ "teks": "...", "letak": "atas" }],
      "bunyi": [{ "nama": "ting", "detik": 0.2 }],
      "transisi_keluar": { "jenis": "sapu-atas" }
    }
  ],
  "unggahan": { "teks": "caption postingan", "tagar": ["#..."] }
}

${akun(ide, promosi)}

Cara bercerita:
${PD.isi('cerita')}

Supaya ditonton sampai habis. Ini sama pentingnya dengan ceritanya sendiri:
- Tulis dari belakang. Tentukan "kalimat_akhir" dulu, lalu susun semua adegan supaya kalimat itu mengena.
- Kalimat pertama paling banyak 10 kata, diucapkan tokoh yang sedang dalam masalah. Masalahnya sudah terjadi, bukan akan terjadi. Benda yang jadi masalah sudah terlihat di gambar pertama, jadi orang yang menonton tanpa suara pun paham ada yang tidak beres.
- Kalimat kedua menaikkan taruhannya: apa yang hilang, siapa yang akan tahu, atau berapa lama lagi. Setelah dua kalimat ini penonton sudah punya satu pertanyaan, dan pertanyaan itu jangan dijawab sebelum dua adegan terakhir.
- Di antara dua adegan harus bisa disisipkan "tapi" atau "gara-gara itu". Kalau yang cocok cuma "lalu" atau "terus", adegannya tidak mengubah apa-apa; buang atau ganti.
- Tiap usaha tokoh membuat keadaannya lebih sulit daripada sebelumnya. Tiap adegan sebelum penutup berhenti saat ada yang belum beres: ada yang datang, ketahuan, menolak, atau menawar. Jangan berhenti saat semuanya sudah tenang.
- Di tengah cerita ada satu belokan: rahasia bocor, orang yang tidak diharapkan muncul, atau yang dikira jawaban ternyata salah.
- Biarkan penonton tahu sesuatu yang belum diketahui salah satu tokoh. Mereka bertahan untuk melihat wajahnya saat tahu.
- Selipkan petunjuk kejutannya di awal sebagai ucapan yang terdengar biasa. Jangan membocorkan kejutannya lewat judul, teks_layar, atau narator.
- Begitu kejutannya terucap, videonya selesai. Tidak ada penjelasan, rangkuman, atau nasihat sesudahnya. Paling bagus kalau kalimat terakhir membuat kalimat pertama terdengar beda saat videonya berputar lagi.
- Satu ucapan satu maksud, dengan kata yang dimengerti anak kelas lima SD. Istilah keuangan diganti kata sehari-hari.
- Gambar berganti tiap adegan lewat jarak kamera atau siapa yang tampil. Tempatnya paling banyak dua di seluruh cerita, dan baru pindah kalau waktunya memang berganti; satu obrolan yang bersambung tetap di satu tempat. Pakai kamera dekat saat rahasianya terbongkar.

Ceritanya wajib nyambung:
- Isi "benang" dulu sebelum menulis adegan, lalu semua adegan mengikuti benang itu. Penonton tidak melihat "benang", jadi masalah, penyebab, dan jalan keluarnya harus terdengar jelas di dialog.
- Dua adegan pertama sudah memperjelas masalahnya dengan hal nyata: siapa mau apa, dan apa persisnya yang salah. Harga atau selisih disebut lengkap: barang apa, seharusnya berapa, jadinya berapa.
- Satu penyebab dari awal sampai akhir. Penyebab yang diucapkan tokoh adalah penyebab yang dibahas sampai selesai, jangan berganti di tengah.
- Kalau ada jalan keluar, ia harus mencegah penyebab itu, bukan masalah lain. Salah ambil barang: bawa catatan atau foto barangnya. Belanja kebanyakan karena bawa uang lebih: bawa uang pas di amplop. Jangan menempelkan tips keuangan umum yang tidak ada hubungannya dengan kejadiannya.
- Tokoh yang marah atau menolak baru berubah setelah ada ucapan atau kejadian yang membuatnya berubah, dan itu terlihat di cerita.
- Hubungan tokoh mengikuti data tetap tokoh di bawah. Jangan menjadikan yang pacaran suami istri, kecuali idenya meminta.

${alur(resep)}

Contoh cerita yang bagus. Tiru mutunya, jangan ide, tokoh, leluconnya, atau panjangnya:
${PD.isi('contoh')}
${sudahAda(lama)}
Yang boleh dipakai. Tulis kodenya persis, jangan membuat kode baru. Keterangan setelah "=" menjelaskan sifat atau kegunaannya.

Tokoh yang bisa bicara (sifatnya harus terasa dari ucapannya):
${tokoh}
narator = ${narator || 'tidak terlihat, hanya suaranya'}

${dataTokoh()}

Benda (tidak bisa bicara):
${daftarBenda(K)}

Latar:
${daftarLatar(K)}

Pilihan lain:
- Emosi: ${P.EMOSI.join(', ')}. Hanya manusia yang boleh ${P.EMOSI_ORANG.join(', ')}; pakai yang paling tepat (tergiur untuk diskon, melongo untuk harga yang tidak masuk akal, lega saat tagihan lunas), jangan hanya senang dan sedih.${Object.keys(terbatas).length ? ' Tokoh yang bertanda [emosi hanya: ...] cuma punya gambar untuk emosi itu, jadi "emosi" di objek dan dialognya harus salah satunya. Perasaan lain cukup ditulis di "intonasi".' : ''}
- Sudut: depan, serong, samping, belakang untuk orang; depan untuk benda.
- Jarak kamera: ${P.JARAK.join(', ')} (ikut = mendekat bergantian ke yang sedang bicara). Gerak kamera: ${P.KAMERA.join(', ')}.
- Cara masuk: ${P.MASUK_DASAR.join(', ')}. Gerak: ${P.GERAK.join(', ')}. Hewan dan benda yang bisa bicara hanya: ${P.GERAK_SEMUA.join(', ')}.
- Pakai gerak yang cocok dengan kejadiannya, misalnya duduk saat menghitung, lari saat dikejar tagihan, pingsan saat melihat harga. Saat tokoh hanya mengobrol, pakai gerak bicara yang sesuai ucapannya: menjelaskan, angkat-bahu, hitung-jari, menegur, memohon, lipat-tangan, tepok-jidat. Bendanya (kursi, meja, sapu, kasur, motor, troli, kompor, celengan, struk, uang) sudah ikut tergambar bersama gerakannya, jadi jangan ditulis lagi di objek. Jangan semua tokoh bergerak besar sekaligus, dan jangan memberi "dipegang" pada tokoh yang tangannya sedang dipakai gerakannya.
- Transisi: ${P.TRANSISI.join(', ')}. Letak teks: ${P.LETAK.join(', ')}.
- Musik: ${P.MUSIK.join(', ')}.
- Bunyi: ${P.BUNYI.join(', ')}.
- Gaya suara: ${Object.keys(GS).join(', ')}. Tiap tokoh sudah punya suara sendiri, jadi "suara" hanya diisi kalau ceritanya butuh yang lain, misalnya narator horor. Kalau tidak, kosongkan: [].

Susunan:
- Panjang videonya ditentukan oleh jumlah kata yang diucapkan, jadi ini wajib: ${u.n} adegan, total ${u.dari} sampai ${u.sampai} kata di semua "ucap". Tiap adegan selain penutup berisi ${u.dialog} "dialog" yang masing-masing sekitar ${u.ucap} kata, jadi sekitar ${u.per} kata per adegan. Penutup sekitar 8 kata. Hitung dulu sebelum menjawab; kalau kurang dari ${u.dari} kata, videonya kependekan.
- Dialog dalam satu adegan saling menjawab, dan semua yang bicara di adegan itu (kecuali narator) ada di "objek". Paling banyak 3 objek per adegan.
- Ceritanya percakapan: minimal dua tokoh yang saling menjawab, dengan keinginan yang bertentangan. Narator paling banyak dua kalimat di seluruh cerita, kecuali alurnya parodi dokumenter.
- Kalau idenya berupa daftar atau tips, ubah jadi kejadian. Jangan membacakan "pertama, kedua, ketiga".
- Yang terlihat di layar hanya tokoh, benda, latar, dan teks_layar. Jangan membuat cerita yang bergantung pada gerakan di luar daftar gerak, seperti memeluk atau membuka sesuatu.
- Pakaian tokoh selalu sama dan tidak bisa berganti. Yang disebut harus persis seperti keterangan "Terlihat", dan uang atau barang hanya bisa terselip di tempat yang tertulis di "Saku". Yang "Saku: tidak ada" menyimpannya di tas atau dompet. Benda yang dipegang, ditunjuk, atau ditemukan tokohnya juga harus ada di "objek" adegan itu, dan tempat yang disebut sama dengan "latar"-nya.
- "ucap" ditulis seperti orang mengobrol: kalimat utuh, diawali huruf besar, diakhiri titik, tanda tanya, atau tanda seru. Jangan bahasa brosur seperti "agar pengeluaran lebih tertata".
- Kalimat pertama terdengar sebelum detik pertama.
- x dari 0 (kiri) sampai 1 (kanan). Dua tokoh: 0.3 dan 0.72, saling menghadap. Benda yang dipegang tidak perlu x.
- intonasi menjelaskan cara mengucapkannya dengan jelas, misalnya "berbisik, merasa bersalah". Emosi tokoh tidak sama terus.
- teks_layar paling banyak satu per adegan, paling banyak 5 kata, dan tidak mengulang ucapan. Pakai letak "atas"; ruang di bawah kepala dipakai teks dialog.
- Letak tokoh: dua tokoh x .28 dan .74, tiga tokoh x .2, .5, .8, sendirian .5 (atau .34 kalau ada benda di sebelahnya). Paling banyak tiga tokoh per adegan.
- Adegan terakhir: latar polos, satu tokoh, satu teks_layar "tengah" berisi pertanyaan paling banyak 7 kata untuk penonton. Yang diucapkan tokohnya adalah "kalimat_akhir", bukan pertanyaan itu.
- Sebelum menjawab, baca lagi tiap "ucap" sambil membayangkan gambarnya. Semua yang disebut (pakaian, barang, tempat, orang, angka) harus sama dengan yang terlihat di adegan itu. Yang berbeda diganti ucapannya.

${aturanCaption(true)}

${aturan()}${pokok(topik, true)}${promosi ? '\n\n' + promosi : ''}

Sebelum menjawab, periksa ceritanya: kalau jalan keluarnya sudah dipakai sejak awal, apakah masalahnya tetap terjadi? Kalau ya, jalan keluarnya salah; ganti jalan keluarnya atau masalahnya. Periksa juga apakah tiap dialog menjawab dialog sebelumnya. Terakhir, baca sebagai orang yang jempolnya siap menggeser: di adegan mana ia sudah bisa menebak akhirnya atau tidak punya alasan menunggu? Tulis ulang adegan itu.${ide ? `

Sekarang tulis ceritanya: ${detik} detik, ${u.n} adegan, ${u.dari} sampai ${u.sampai} kata yang diucapkan. Idenya: ${ide}` : ''}${promosi ? '\nSisipan promosinya wajib ada.' : ''}`;
  }
  function skemaCerita(K, P) {
    const id = Object.keys(K.objek), bicara = [...id.filter(k => HIDUP.includes(K.objek[k].jenis)), 'narator'];
    return O({ benang: O({ masalah: S, penyebab: S, jalan_keluar: S, kejutan: S, taruhan: S, penasaran: S, kalimat_akhir: S, kalimat_awal: S }), judul: S, cerita: S, musik: O({ tema: pilihan(P.MUSIK) }), suara: daftar(O({ siapa: S, gaya: S })), adegan: daftar(O({ judul: S, latar: O({ id: pilihan(Object.keys(K.latar)), waktu: pilihan(['siang', 'sore', 'malam']) }), kamera: O({ jarak: pilihan(P.JARAK), gerak: pilihan(P.KAMERA) }),
      objek: daftar(O({ pakai: pilihan(id), x: T('number'), sudut: pilihan(['depan', 'serong', 'samping', 'belakang']), hadap: pilihan(['kiri', 'kanan']), emosi: pilihan(P.EMOSI), masuk: pilihan(P.MASUK_DASAR), gerak: pilihan(P.GERAK), dipegang: S }, ['pakai', 'x'])),
      dialog: daftar(O({ siapa: pilihan(bicara), ucap: S, intonasi: S, emosi: pilihan(P.EMOSI), sorot: S, sorot_nama: S, sorot_ket: S, sorot_angka: S, sorot_dari: S, sorot_ikon: S, sorot_daftar: S }, ['siapa', 'ucap', 'intonasi', 'emosi'])), teks_layar: daftar(O({ teks: S, letak: pilihan(P.LETAK) })), bunyi: daftar(O({ nama: pilihan(P.BUNYI), detik: T('number') })), transisi_keluar: O({ jenis: pilihan(P.TRANSISI) }) })), unggahan: O({ teks: S, tagar: daftar(S) }) });
  }
  /** "suara": [{ siapa, gaya }] dari AI → suara di "pemeran", bentuk yang dipakai studio. Yang tidak dikenal dilewati. */
  function pasangSuara(j) {
    if (j && typeof j === 'object') delete j.benang; // rancangan AI sebelum menulis adegan, tidak dipakai studio
    if (!j || !Array.isArray(j.suara)) return j; const { suara: q, ...x } = j; x.pemeran = x.pemeran && typeof x.pemeran === 'object' && !Array.isArray(x.pemeran) ? { ...x.pemeran } : {};
    q.forEach(z => { const k = z && String(z.siapa || '').trim(), g = z && GS[String(z.gaya || '').trim().toLowerCase().replace(/\s+/g, '-')]; if (!k || !g) return; const p = x.pemeran[k]; x.pemeran[k] = { ...(typeof p === 'string' ? { objek: p } : p), suara: { nama: g[1], gaya: g[2], laju: g[3] } }; }); return x;
  }
  /** Merapikan cerita dari AI: yang tidak dikenal atau tidak masuk akal dibuang supaya tetap bisa disusun. */
  function rapikanCerita(j, K, P) {
    j = pasangSuara(j);
    const slug = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), cari = (daftar, v) => { const s = slug(v); return !s ? '' : daftar[s] ? s : Object.keys(daftar).find(k => slug(daftar[k].nama) === s || (daftar[k].alias || []).some(a => slug(a) === s)) || ''; };
    if (P && j.musik && !P.MUSIK.includes(j.musik.tema)) j.musik.tema = P.MUSIK.includes(slug(j.musik.tema)) ? slug(j.musik.tema) : 'santai';
    (j.adegan || []).forEach(a => {
      (a.objek || []).forEach(o => { o.pakai = cari(K.objek, o.pakai); if (o.dipegang) o.dipegang = cari(K.objek, o.dipegang); }); (a.dialog || []).forEach(q => { const s = cari(K.objek, q.siapa); q.siapa = s && HIDUP.includes(K.objek[s].jenis) ? s : 'narator'; });
      if (a.latar) a.latar.id = cari(K.latar, a.latar.id) || 'polos'; if (P) a.bunyi = (a.bunyi || []).filter(b => P.BUNYI.includes(b.nama));
    });
    const bicara = new Set((j.adegan || []).flatMap(a => (a.dialog || []).map(q => q.siapa)));
    (j.adegan || []).forEach(a => {
      a.objek = (a.objek || []).filter((o, i, q) => K.objek[o.pakai] && q.findIndex(z => z.pakai === o.pakai) === i); a.dialog = (a.dialog || []).filter(q => q.ucap && q.ucap.trim()); a.teks_layar = (a.teks_layar || []).filter(x => x.teks && x.teks.trim()); const l = K.latar[a.latar && a.latar.id]; if (l && !l.waktu.includes(a.latar.waktu)) a.latar.waktu = l.waktu[0];
      a.objek.forEach(o => { const k = K.objek[o.pakai]; if (!o.dipegang || !a.objek.some(z => z.pakai === o.dipegang && K.objek[z.pakai].jenis === 'orang')) delete o.dipegang; if (BERDIRI.test(o.pakai)) delete o.dipegang; /* troli dan kulkas berdiri di lantai */ if (o.sudut && !k.sudut[o.sudut]) delete o.sudut; if (!HIDUP.includes(k.jenis)) delete o.emosi; else if (o.emosi && !(k.sudut[o.sudut || 'depan'] || []).includes(o.emosi)) delete o.emosi; });
      a.dialog.forEach(q => { const k = K.objek[q.siapa], o = a.objek.find(z => z.pakai === q.siapa); if (k && q.emosi && !(k.sudut[(o && o.sudut) || 'depan'] || []).includes(q.emosi)) delete q.emosi; });
      if (!a.objek.some(o => o.pakai.startsWith('layar-'))) a.dialog.forEach(q => { if (q.siapa !== 'narator' && !a.objek.some(o => o.pakai === q.siapa) && a.objek.filter(o => HIDUP.includes(K.objek[o.pakai].jenis)).length < 3) a.objek.push({ pakai: q.siapa, x: .5, ...(q.emosi && { emosi: q.emosi }) }); }); // yang bicara ikut terlihat
      a.objek.forEach(o => { if (/^(tidur|pingsan)$/.test(o.gerak || '') && a.dialog.some(q => q.siapa === o.pakai)) delete o.gerak; if (/^(jalan|lari)/.test(o.gerak || '') && a.dialog.some(q => q.siapa === o.pakai)) { delete o.gerak; if (!o.masuk || o.masuk === 'diam') o.masuk = o.hadap === 'kiri' ? 'dari-kanan' : 'dari-kiri'; } /* berjalan cukup jadi cara masuk; kalau terus berjalan sambil bicara, tokohnya keluar dari gambar */ }); // yang sedang bicara tidak tertidur
      if (a.objek.some(o => K.objek[o.pakai].jenis === 'orang')) a.objek.forEach(o => { const ganti = MATI[o.pakai]; if (ganti && K.objek[ganti] && !bicara.has(o.pakai) && !a.objek.some(z => z.pakai === ganti)) { o.pakai = ganti; delete o.emosi; delete o.sudut; } }); // benda bermuka yang tidak pernah bicara cuma jadi benda biasa, jadi bisa dipegang dan tidak melayang
      a.objek.forEach(o => { if (o.dipegang && K.objek[o.pakai].jenis === 'benda_hidup') delete o.dipegang; }); // benda bermuka yang bicara berdiri sendiri; kalau dipegang, menutupi wajah tokohnya
      const main = new Set(a.objek.filter(o => o.gerak === 'main-hp').map(o => o.pakai)), pegang = a.objek.find(o => o.pakai === 'hp' && !o.dipegang), orang = a.objek.filter(o => K.objek[o.pakai].jenis === 'orang');
      if (main.size) a.objek = a.objek.filter(o => o.pakai !== 'hp'); else if (pegang) { const o = orang.find(z => !/^(makan|menyapu|angkat-barang|tidur|pingsan)$/.test(z.gerak || '') && !P.GERAK_ORANG.includes(z.gerak) && !a.objek.some(x => x.dipegang === z.pakai)); if (o) pegang.dipegang = o.pakai; } // HP tidak melayang sendirian
      a.dialog.forEach(q => { let u = q.ucap.replace(/\s+/g, ' ').trim().replace(/\b(dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)(puluh|ratus|belas|ribu)\b/gi, '$1 $2') /* "tigapuluh" */; if (!/[.!?…]["”')]*$/.test(u)) u += '.'; if (a.objek.some(o => o.pakai === 'raka') || q.siapa === 'raka' || bicara.has('raka')) u = u.replace(/\bKa(?=[,.!?])/g, 'Raka'); /* "Ka" terdengar seperti "Kak" */ q.ucap = u.replace(/^(["“'(]*)(\p{Ll})/u, (m, x, y) => x + y.toUpperCase()); });
    }); if (Array.isArray(j.adegan)) j.adegan = j.adegan.filter(a => a.objek.length || a.dialog.length || a.teks_layar.length);
    if (j.unggahan && String(j.unggahan.teks || '').trim() && !/\bAI\b/.test(j.unggahan.teks)) j.unggahan.teks = `${j.unggahan.teks.trim()}\n\n(Cerita rekaan. Suaranya dibuat dengan AI.)`;
    const gambar = a => JSON.stringify([(a.latar || {}).id, (a.latar || {}).waktu, (a.kamera || {}).jarak || 'sedang', a.objek.map(o => o.pakai).sort()]); (j.adegan || []).forEach((a, i, q) => { if (i && a.objek.length && !((a.kamera || {}).jarak === 'ikut' && a.dialog.length > 3) /* kameranya sudah berpindah tiap ucapan; adegan panjang tidak dijadikan satu gambar diam */ && gambar(a) === gambar(q[i - 1])) a.kamera = { ...a.kamera, jarak: ((q[i - 1].kamera || {}).jarak || 'sedang') === 'sedang' ? 'dekat' : 'sedang' }; }); return j; // dua adegan berurutan dengan gambar yang sama dibedakan jarak kameranya
  }

  /**
   * Merapikan letak tokoh dan benda satu adegan (rencana dari periksa.js): wajah sejajar di atas teks dialog, tidak berdempetan,
   * benda tidak menutupi wajah. Yang sudah pas tidak disentuh. Hasilnya [{ x, y, ukuran, lapis } atau null] per objek.
   */
  /** Benda bermuka → benda biasa yang sama. */
  const MATI = { dompet: 'dompet-lipat', hoodie: 'jaket', uang: 'uang-gulung', 'celengan-pigi': 'celengan', paylater: 'kartu-kredit', tagihan: 'tumpukan-tagihan', weker: 'jam-dinding', 'atm-galak': 'mesin-atm', 'kalkulator-jujur': 'kalkulator', receh: 'koin', 'emas-kalem': 'emas-batangan', 'brankas-tua': 'brankas', 'struk-panjang': 'struk', 'amplop-rapi': 'amplop', 'diskon-licik': 'label-diskon', 'keranjang-rakus': 'keranjang-belanja', 'kulkas-lapar': 'kulkas', 'galon-haus': 'galon', 'gas-melon': 'tabung-gas', 'mi-sakti': 'mi', 'beras-setia': 'beras', 'cabai-pedas': 'cabai', 'bakso-gembul': 'bakso', 'ac-dingin': 'pendingin-ruangan', 'bantal-malas': 'bantal', 'ember-bocor': 'ember', 'pot-sabar': 'pot-tanaman', 'gembok-teguh': 'gembok', 'hp-cerewet': 'hp', 'kalender-tua': 'kalender', 'buku-ingat': 'buku', 'motor-tua': 'motor', 'sepatu-baru': 'sepatu' };
  const BERDIRI = /^(layar|grafik|mesin|kompor|tabung|kulkas|dispenser|galon|troli|oven|microwave|peti|karung|brankas|timbangan|koper|rice-cooker|blender|motor|mobil|sepeda|meja|kursi|sofa|rak(?!et)|lemari|pohon|tv|label|uang-terbang|kue-ulang)/, LUANG = /^(|diam|napas|loncat|ayun|bergetar|jalan|lari|mengendap|jongkok|berlutut|lambai|salam|hormat|menunjuk|angguk|geleng|joget|senam|squat|tinju|tendang|berputar|berpikir|menggigil)$/; // gerakan yang tangannya masih bisa memegang benda lain
  /** Yang selalu berdiri di lantai. Tidak dinaikkan ke atas teks dialog, karena jadinya melayang. */
  const LANTAI = /^(troli|motor|mobil|sepeda|kulkas|koper|karung|galon|meja|kursi|sofa|rak|lemari|mesin|tabung|peti|dispenser)/;
  function tataLetak(s, ukur, orang, NAIK) {
    const L = 1080, T = 1920, DAGU = 1055, hasil = s.objek.map(x => ({ x: x.x, y: x.y, ukuran: x.ukuran, lapis: x.lapis })), jepit = (v, a, b) => Math.max(a, Math.min(b, v)), no = v => +v.toFixed(3), bentuk = x => (orang(x.objek) ? [-150, -535, 300, 275] : (u => [u[0], u[1], u[2], u[3] * .7])(ukur(x.objek)));
    const hidup = s.objek.map((x, k) => ({ x, k, o: hasil[k], b: bentuk(x) })).filter(z => z.x.emosi && !z.x.dipegang), n = hidup.length, jatah = { 1: 620, 2: 440, 3: 320 }[n] || 260;
    hidup.forEach(z => { const lebar = orang(z.x.objek) ? (/^(naik-|dorong-troli|tarik-koper|menyiram|menulis|memasak|menyetrika|berpayung)/.test(z.x.gerak || '') ? 600 : /^(duduk|bersila|selonjor|ngopi|nonton|main-gim|bawa-belanjaan|selfie|peluk$)/.test(z.x.gerak || '') ? 480 : 350) : z.b[2]; z.o.ukuran = no(orang(z.x.objek) ? jepit(z.o.ukuran, n > 2 ? .8 : .9, n > 2 ? 1 : 1.12) /* lebih besar dari ini, sepatunya keluar dari layar */ : jepit(z.o.ukuran, Math.min(1, 220 / lebar), Math.max(.3, jatah / lebar))); z.lebar = lebar * z.o.ukuran; });
    const urut = [...hidup].sort((a, b) => a.o.x - b.o.x), sempit = n === 2 && s.objek.some(x => x.dipegang || (!x.emosi && !BERDIRI.test(x.objek))) /* yang belum dipegang pun akan dipegang di bawah */ && urut[1].o.x - urut[0].o.x < .44; /* benda di tangan tidak mengenai wajah orang di sebelahnya */ if (sempit || urut.some((z, i) => i && (z.o.x - urut[i - 1].o.x) * L < (z.lebar + urut[i - 1].lebar) / 2 * .92) || urut.some(z => z.o.x < .14 || z.o.x > .86)) urut.forEach((z, i) => { z.o.x = n === 1 ? .5 : no(({ 2: .28, 3: .2 }[n] || .16) + i * ({ 2: .46, 3: .3 }[n] || .68 / (n - 1))); });
    hidup.forEach(z => { const k = z.o.ukuran, py = z.o.y * T - NAIK, bawah = py + (z.b[1] + z.b[3]) * k, atas = py + z.b[1] * k; if (bawah > DAGU + 15 || bawah < 880 || atas < 420) z.o.y = no((Math.max(DAGU, 470 + z.b[3] * k) - (z.b[1] + z.b[3]) * k + NAIK) / T); });
    const kotak = hidup.map(z => { const px = z.o.x * L, py = z.o.y * T - NAIK, k = z.o.ukuran; return [px + z.b[0] * k, py + z.b[1] * k, px + (z.b[0] + z.b[2]) * k, py + (z.b[1] + z.b[3]) * k]; }), depan = Math.min(...hidup.map(z => z.o.lapis), 2);
    s.objek.forEach((x, k) => { if (x.dipegang && !x.emosi) { const u = ukur(x.objek), maks = x.objek === 'hp' ? 300 : /^(kartu|koin|kunci|cincin)/.test(x.objek) ? 150 : x.objek === 'piring-kosong' ? 170 /* piring seukuran aslinya menyentuh pipi */ : /^(donat|klepon|onde-onde|risoles|cokelat|biskuit|roti|lipstik|parfum|jam-tangan)$/.test(x.objek) ? 135 /* jajanan segenggam tidak sebesar muka */ : x.objek === 'durian' ? 220 : 180; hasil[k].ukuran = no(Math.min(hasil[k].ukuran, maks / u[3], maks / u[2])); return; } /* benda di tangan tidak sampai menutupi wajah */ if (x.emosi) return; const o = hasil[k], u = ukur(x.objek);
      if (x.objek === 'kantong-belanja' && s.objek.some(y => y.dipegang && !y.emosi)) { o.lapis = 0; return; } /* belanjaan di lantai, barang yang diributkan ada di tangan orangnya */
      if (hidup.length && hidup.length < 3 && u[2] * o.ukuran < 420 && u[3] * o.ukuran < 420 && !BERDIRI.test(x.objek)) { // benda kecil dipegang tokoh di sebelah kiri, jadi terlihat di antara keduanya dan tidak melayang
        const z = [...hidup].sort((a, b) => a.o.x - b.o.x).find(z => orang(z.x.objek) && LUANG.test(z.x.gerak || '') && !s.objek.some((y, m) => y.dipegang === z.x.siapa || hasil[m].dipegang === z.x.siapa)); if (z) { o.dipegang = z.x.siapa; o.ukuran = no(Math.min(o.ukuran, 180 / u[3], 180 / u[2])); o.lapis = Math.max(o.lapis, z.o.lapis + 1); return; } }
      const px = () => o.x * L + (u[0] + u[2] / 2) * o.ukuran, w = u[2] * o.ukuran, h = u[3] * o.ukuran, atas = () => o.y * T - NAIK + u[1] * o.ukuran;
      if (w < 420 && h < 420) { if (hidup.length === 1 && Math.abs(px() - hidup[0].o.x * L) < (w + 300) / 2) { if (hidup[0].o.x > .35 && hidup[0].o.x < .65) hidup[0].o.x = hidup[0].o.x < .5 || o.x >= .5 ? .34 : .66; o.x = no((hidup[0].o.x < .5 ? .76 : .24) - (u[0] + u[2] / 2) * o.ukuran / L); } if (!LANTAI.test(x.objek) && s.dialog.length && atas() + h > DAGU + 20 && atas() < 1248) o.y = no((DAGU - (u[1] + u[3]) * o.ukuran + NAIK) / T); }
      const a = atas(); if (o.lapis >= depan && kotak.some(q => px() + w / 2 > q[0] && px() - w / 2 < q[2] && a < q[3] && a + h > q[1])) o.lapis = Math.max(0, depan - 1); });
    return hasil.map((o, k) => (!o.dipegang && ['x', 'y', 'ukuran', 'lapis'].every(z => Math.abs(o[z] - s.objek[k][z]) < .002) ? null : o));
  }

  // ---------- Konten gambar ----------
  const bahanSlide = (K, P) => { return `Jenis slide dan isi "baris":
- sampul: judul paling banyak 8 kata yang bikin berhenti menggulir. baris kosong. Pakai tokoh.
- cerita: satu adegan. judul = narasi pendek, baris = [satu ucapan tokoh], wajib tokoh dan latar.
- daftar: 3 sampai 5 baris, tiap baris satu langkah atau poin paling banyak 12 kata.
- tabel: 3 sampai 6 baris berbentuk "nama | nilai".
- rumus: tepat 3 baris: pembilang, penyebut, "= hasil".
- angka: baris[0] satu angka besar (paling banyak 10 huruf), baris[1] penjelasan pendek.
- banding: baris pertama "judul kiri | judul kanan", lalu 2 sampai 4 baris "kiri | kanan".
- tebak: 3 atau 4 pilihan jawaban, tanpa huruf A B C.
- obrolan: 3 sampai 5 pesan pendek; pesan balasan diawali "> ".
- kutipan: judul = satu kalimat yang ingin disimpan orang. Bukan kutipan tokoh nyata.
- langkah: 3 sampai 5 langkah berurutan.
- linimasa: 3 sampai 5 baris "waktu pendek | kejadian".
- ceklis: 3 sampai 6 hal; yang belum beres diawali "- ".
- boleh: 2 sampai 4 baris "yang boleh | yang jangan".
- mitos: tepat 2 baris: mitosnya, lalu faktanya.
- batang, kolom: 3 sampai 5 baris "nama | angka" (contoh "Makan | 1,5 juta"), satuannya sama.
- progres: 2 sampai 4 baris "nama | persen".
- porsi: 2 sampai 5 baris "bagian | persen", jumlahnya 100%.
- kisi: tepat 4 baris "kata kunci | penjelasan pendek".
- poin: 3 atau 4 baris "poin | penjelasan pendek".
- tanya: tepat 2 baris: pertanyaan, lalu jawabannya.
- sebelum: tepat 2 baris: keadaan sebelum, lalu sesudah.
- struk: 3 sampai 7 baris "barang | harga"; baris terakhir "Total | jumlah" dan harus benar.
- catatan: 1 sampai 3 baris pendek seperti catatan tempel.
- lencana: baris[0] paling banyak 10 huruf, baris[1] keterangan pendek.
- surat: 2 sampai 4 kalimat, baris terakhir nama pengirim.
- notif: 2 sampai 4 baris "pengirim | pesan pendek". Jangan pakai nama perusahaan nyata.
- arti: judul = istilahnya, baris[0] artinya, baris[1] contohnya tanpa kata "Contoh".
- podium: tepat 3 baris "nama | nilai", dari juara 1.
- kalender: 2 sampai 4 baris "tanggal 1-31 | acara".
- pilih: tepat 2 baris "pilihan | keterangan".
- penutup: judul = pertanyaan untuk pembaca. Pakai tokoh.
- sampul-bingkai, sampul-stabilo, sampul-kartu, sampul-pita, sampul-tanya, sampul-balon, sampul-belah, sampul-samping, sampul-koran, sampul-tiket, sampul-polaroid, sampul-poster, sampul-stempel: sampul dengan gaya lain, isinya sama. Di koran, "label" adalah nama korannya. Di poster, judulnya seperti judul film. Di stempel, "label" adalah cap pendek seperti "Bagian 1".
- sampul-angka: baris[0] = angka besar (contoh "5"), judul melanjutkan angkanya (contoh "kebiasaan sebelum tidur").
- kutipan-kartu, kutipan-tokoh, kutipan-garis: seperti kutipan.
- daftar-kartu, daftar-zigzag, daftar-pita, daftar-polos, daftar-buku: seperti daftar, 3 sampai 5 baris.
- daftar-tempel: tepat 4 catatan pendek. daftar-mundur: 3 sampai 5 baris, yang terakhir juaranya.
- daftar-enam: 6 baris "nama | keterangan pendek". daftar-tiga: tepat 3 baris "nama | keterangan".
- menu: 3 sampai 6 baris "nama | harga". jadwal: 3 sampai 7 baris "hari atau jam | kegiatan". pekan: tepat 4 baris "Minggu 1 | isinya".
- resep: 2 sampai 4 bahan diawali "- ", lalu 2 sampai 4 langkah tanpa awalan.
- cerita3: tepat 3 kalimat: awalnya, lalu, akhirnya.
- donat: 2 sampai 5 baris "bagian | persen", jumlahnya 100%, yang terpenting di atas.
- meter, persen-besar, kotak100: baris[0] = persen, baris[1] = penjelasan. orang10: baris[0] = "3 dari 10", baris[1] = penjelasan.
- tangga, tren, peringkat, label-harga: 3 sampai 5 baris "nama | angka", satuannya sama.
- corong: 3 sampai 5 baris "tahap | jumlah", makin sedikit. piramida: 3 sampai 5 baris "nama | keterangan", dasarnya paling bawah.
- dua-sisi: baris pertama "pos | nama kiri | nama kanan", lalu 2 sampai 5 baris "nama | angka | angka".
- termometer: baris[0] = "Terkumpul | jumlah", lalu 2 sampai 4 baris "target | jumlah".
- kotak-nabung: satu baris berisi banyaknya kotak, 10 sampai 30.
- dua-angka: tepat 2 baris "angka | keterangan". tiga-angka: 3 baris "angka | keterangan".
- selisih: "Dulu | harga", "Sekarang | harga", lalu satu kalimat hematnya.
- hitung: 3 sampai 7 baris "nama | angka"; pengurang diawali "- ", penambah "+ ", hasil di baris terakhir diawali "= ". Hitungannya harus benar.
- rumus-rantai: isi dan tanda bergantian, contoh "Gaji", "×", "10%", "=", "Tabungan".
- saku-tiga: 2 sampai 4 baris "nama | persen". amplop: tepat 4 baris "nama | jumlah uang".
- alur: 3 sampai 5 langkah pendek. siklus: tepat 4 baris "kegiatan | kapan". jalan, level: 3 sampai 5 baris "nama tahap | keterangan".
- cabang: tepat 3 baris: pertanyaan ya atau tidak, akibat kalau ya, akibat kalau tidak.
- akibat: 2 sampai 4 baris "sebab | akibat". rentang: 3 atau 4 baris "waktu | kejadian singkat".
- untung-rugi: 2 sampai 4 baris "kelebihan | kekurangan". kuadran: tepat 4 baris "nama kotak | isinya".
- irisan: tepat 3 baris "nama | keterangan": kiri, kanan, lalu yang di tengah. versus: tepat 2 baris "nama | keterangan".
- paket: tepat 3 baris "nama | harga | isi". harapan: tepat 2 baris: harapan, lalu kenyataan.
- komentar: 2 sampai 4 baris "nama | komentar". grup: 3 sampai 5 baris "nama | pesan", pesan pembaca memakai nama "Aku".
- unggahan: baris[0] = "nama | @akun", baris[1] = isi statusnya. ulasan: 2 atau 3 baris "nama | bintang 1-5 | ulasan". Semua nama rekaan.
- pencarian: baris[0] = yang diketik, lalu 3 sampai 5 saran. polling: 2 sampai 5 baris "pilihan | persen".
- telepon: penelepon, lalu keterangan. alarm: jam, lalu keterangan. dialog: pertanyaan, tombol kiri, tombol kanan. surel: pengirim, perihal, lalu isinya.
- benar-salah: satu pernyataan untuk ditebak. isian: 2 sampai 4 kalimat dengan "____". bingo: tepat 9 hal pendek; yang dilingkari diawali "*".
- skor: 3 sampai 6 baris "hal | +2", "kecil" = arti jumlahnya. tantangan: nama tantangan 7 hari, lalu caranya.
- sertifikat: penerima, lalu alasannya. profil: 3 sampai 5 baris "sifat | 7/10", wajib tokoh. dicari: yang dicari, lalu cirinya, pakai tokoh atau benda.
- kamus: 2 sampai 4 baris "istilah | arti". kapur: 2 sampai 5 baris hitungan. fakta: satu fakta, lalu hitungan atau sumbernya.
- waspada: 3 sampai 5 tanda bahaya. fokus: angka atau kata pendek, tipsnya, lalu penjelasannya.
- penutup-ajak: tepat 3 baris "ajakan | keterangan". penutup-ringkas: 3 sampai 5 baris inti isi. penutup-komentar: judul = pertanyaan, "kecil" = contoh jawaban.
- layar: tangkapan layar aplikasi dengan satu bagian yang diperbesar. "tokoh" = kode "layar-...", "sorot" = kode bagiannya, baris = satu kalimat pendek. Hanya untuk promosi yang diminta.
Angka hasil survei, polling, atau contoh yang Anda karang wajib diberi "kecil": "Angka contoh."
Isian lain: "label" = tulisan kecil di atas judul (paling banyak 6 kata), "kecil" = keterangan satu kalimat; kosongkan kalau tidak perlu.
Yang boleh dipakai (tulis persis):
- tokoh, atau benda sebagai pengganti tokoh; kosongkan kalau tidak perlu. Keterangan setelah "=" menjelaskan sifat atau kegunaannya:
${tokohTerlihat(K)}
${daftarBenda(K)}
- rasa: ${P.EMOSI.join(', ')}.
- latar: ${kodeLatar(K)}. "polos" berarti warna tema; pakai tempat lain hanya kalau ceritanya butuh.`; };
  const perintahGambar = (K, P, { ide = '', n = 5, resep = '', lama = [], topik = '', promosi = '' } = {}) => `Tulis isi postingan gambar geser (carousel) dalam bentuk JSON, tepat ${n} slide. ${ide ? `Topiknya: ${ide}` : 'Topiknya: [TULIS TOPIK ANDA DI SINI]'}

Balas hanya dengan JSON, tanpa penjelasan. Gambarnya sudah ada, jadi Anda hanya menulis isi dan memilih bahannya.

{ "judul": "nama konten", "tema": "${Object.keys(SUSUN.TEMA).join(' | ')}", "teks": "caption postingan", "tagar": ["#..."], "slide": [ { "jenis": "sampul", "label": "", "judul": "...", "baris": [], "kecil": "", "tokoh": "raka", "rasa": "kaget", "latar": "polos" } ] }

${akun(ide, promosi)}

Cara bercerita:
${PD.isi('cerita')}
${resep ? `\n${alur(resep)}\n` : ''}${sudahAda(lama)}
${bahanSlide(K, P)}

${dataTokoh()}

Susunan: ${n < 2 ? 'satu slide yang langsung lengkap isinya.' : `slide pertama sampul${n > 2 ? ', slide terakhir penutup' : ''}. Isinya bertahap: tiap slide membuat orang ingin menggeser ke berikutnya. Beragamkan jenisnya, dan ganti ekspresi tokohnya.`} Tiap slide harus benar-benar memberi sesuatu: contoh nyata, hitungan, langkah, atau cerita.

${aturanCaption(false)}

${aturan()}${pokok(topik)}${promosi ? '\n\n' + promosi : ''}`;
  const perintahSlide = (K, P, { asal, teks, arahan }) => `Tulis ulang satu slide dari postingan gambar geser dalam bentuk JSON.
Isi sekarang: ${JSON.stringify(asal || { teks })}${asal && teks.length ? `\nTulisan yang tampil: ${JSON.stringify(teks)}` : ''}
Permintaannya: ${arahan.trim() || 'buat lebih menarik dan lebih jelas, dengan arti yang sama'}

Balas hanya dengan JSON satu slide: { "jenis", "label", "judul", "baris", "kecil", "tokoh", "rasa", "latar" }${asal && asal.sorot ? '. Pertahankan "jenis", "tokoh", "sorot", dan semua "sorot_..."-nya, dan jangan menyebut nominal lain' : ''}

${bahanSlide(K, P)}
${aturan()}`;
  const skemaSlide = (K, P, U) => O({ jenis: pilihan(Object.keys(U.TEMPLAT)), label: S, judul: S, baris: daftar(S), kecil: S, tokoh: S, rasa: pilihan(P.EMOSI), latar: pilihan(Object.keys(K.latar)), sorot: S, sorot_nama: S, sorot_ket: S, sorot_angka: S, sorot_dari: S, sorot_ikon: S, sorot_daftar: S }, ['jenis', 'label', 'judul', 'baris', 'kecil', 'tokoh', 'rasa', 'latar']), skemaGambar = (K, P, U) => O({ judul: S, tema: pilihan(Object.keys(U.TEMA)), teks: S, tagar: daftar(S), slide: daftar(skemaSlide(K, P, U)) });
  /** Isi gambar dari AI atau tempelan: yang tidak dikenal diganti yang aman, bentuk yang salah dijelaskan. */
  function rapikanGambar(j, K, U) {
    if (!j || !Array.isArray(j.slide) || !j.slide.length) throw Error('JSON ini tidak punya "slide". Bentuknya: { "judul": "…", "slide": [ { "jenis": "sampul", "judul": "…" } ] }'); const s = v => (v === undefined || v === null ? '' : String(v).trim());
    const slide = j.slide.slice(0, 20).filter(x => x && typeof x === 'object').map(x => { const id = s(x.tokoh).toLowerCase(), o = K.objek[id], rasa = s(x.rasa), sd = o && (o.sudut.depan || []); return { jenis: U.TEMPLAT[x.jenis] ? x.jenis : 'sampul', label: s(x.label), judul: s(x.judul), baris: (Array.isArray(x.baris) ? x.baris : s(x.baris).split('\n')).map(s).filter(Boolean), kecil: s(x.kecil), tokoh: o ? id : '', rasa: o && sd.includes(rasa) ? rasa : 'biasa', ...(U.TANGAN[x.tangan] && { tangan: x.tangan }), ...(o && o.sorot && o.sorot[s(x.sorot)] && { sorot: s(x.sorot), ...Object.fromEntries(['sorot_nama', 'sorot_ket', 'sorot_ikon', 'sorot_daftar'].filter(k => s(x[k])).map(k => [k, s(x[k])])), ...(x.sorot_angka && { sorot_angka: x.sorot_angka }), ...(x.sorot_dari && { sorot_dari: x.sorot_dari }) }), latar: K.latar[x.latar] ? x.latar : '' }; }).filter(x => x.judul || x.baris.length);
    if (!slide.length) throw Error('Semua slide di JSON ini masih kosong.'); return { judul: s(j.judul).slice(0, 80) || slide[0].judul.slice(0, 80) || 'Gambar baru', tema: U.TEMA[j.tema] ? j.tema : 'toska', teks: s(j.teks), tagar: tagar(j.tagar), ...(j.closing && typeof j.closing === 'object' && { closing: j.closing }), slide };
  }

  // ---------- Kecepatan ----------
  const CEPAT = [.5, 3];
  /** Kecepatan baru tiap adegan supaya totalnya jadi target detik. asli: panjang tiap adegan pada kecepatan 1. Perbandingan antaradegan dijaga; yang mentok di batas ditutup adegan lain. */
  function kecepatanUntuk(asli, k, target) {
    const jepit = v => Math.max(CEPAT[0], Math.min(CEPAT[1], v)), total = q => asli.reduce((a, d, i) => a + d / q[i], 0); let lo = .01, hi = 100;
    for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (total(k.map(v => jepit(v * m))) > target) lo = m; else hi = m; } return k.map(v => +jepit(v * hi).toFixed(4));
  }

  /** Tempo tiap adegan supaya videonya tidak lebih panjang dari target, atau null kalau sudah pas. Hanya dipercepat, paling banyak maks; yang sudah lebih cepat dari itu dibiarkan. */
  const TEMPO = 1.06 /* lebih cepat dari ini terasa terburu-buru */, tempoPas = (asli, k, target) => { const kini = asli.reduce((a, d, i) => a + d / k[i], 0); if (!(target > 0) || kini <= target) return null; const baru = kecepatanUntuk(asli, k, target).map((v, i) => +Math.max(k[i], Math.min(TEMPO, v)).toFixed(3)); return baru.some((v, i) => v > k[i] + .002) ? baru : null; };

  // ---------- Pemeriksaan sebelum unduh ----------
  /** [lolos, pesan, saran] untuk tiap hal yang memengaruhi hasil postingan. */
  function cek({ rencana: r, waktu, durasi, belum, teks, tagar: tg }) {
    const s = r.adegan[0], w = waktu[0], awal = Math.min(...(w ? w.dialog.map(d => d[0]) : []), ...s.teks_layar.map(x => x.mulai / (s.kecepatan || 1)), 99), d = durasi.toFixed(0);
    return [[awal <= 1.2, awal <= 1.2 ? 'Pembukanya langsung mulai' : awal > 90 ? 'Adegan pertama tidak punya dialog atau tulisan' : `Kalimat pertama baru muncul di detik ${awal.toFixed(1).replace('.', ',')}`, 'Mulai sebelum detik pertama supaya tidak dilewati.'],
      [!belum, belum ? `${belum} kalimat belum ada suaranya` : 'Semua kalimat ada suaranya', 'Tanpa suara, kalimatnya hanya tampil sebagai teks.'],
      [durasi >= 8 && durasi <= 60, `Durasi ${d} detik`, durasi > 60 ? 'Lebih dari semenit. Percepat lewat tombol Kecepatan, atau bagi dua.' : 'Terlalu singkat untuk satu cerita.'],
      [!!(teks || '').trim(), (teks || '').trim() ? 'Caption sudah ada' : 'Caption masih kosong', 'Tulis di atas, atau tekan Tulis dengan AI.'],
      [!!tagar(tg).length, tagar(tg).length ? `${tagar(tg).length} hashtag` : 'Belum ada hashtag', 'Pakai 3 sampai 5 hashtag yang sesuai isinya.'],
      [/\bAI\b/.test(teks || '') || !r.adegan.some(a => a.dialog.length), /\bAI\b/.test(teks || '') ? 'Sudah menyebut suara buatan AI' : 'Belum menyebut suara buatan AI', 'Tambahkan di caption: (Suaranya dibuat dengan AI.)']];
  }

  // ---------- Cadangan ----------
  // Berkas: 'DKSTUDIO1' + panjang kepala (u32) + kepala JSON + semua rekaman 16 bit berurutan.
  const TANDA = 'DKSTUDIO1', ke16 = f => Int16Array.from(f, v => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))), keF = q => Float32Array.from(q, v => v / 32767);
  function bungkus({ karya, suara, gambar }) {
    const isi = [], taruh = f => { const q = ke16(f); isi.push(q); return q.length; }, kepala = { dibuat: new Date().toISOString(), karya, gambar, suara: suara.map(x => ({ kunci: x.kunci, sumber: x.sumber, dibuat: x.dibuat, n: taruh(x.asal), ...(x.lama && { lama: { sumber: x.lama.sumber, dibuat: x.lama.dibuat, n: taruh(x.lama.asal) } }) })) };
    const k = new TextEncoder().encode(JSON.stringify(kepala)), n = new Uint32Array([k.length]); return new Blob([TANDA, new Uint8Array(n.buffer), k, ...isi], { type: 'application/octet-stream' });
  }
  async function buka(blob) {
    const b = await blob.arrayBuffer(), a = TANDA.length; if (new TextDecoder().decode(b.slice(0, a)) !== TANDA) throw Error('Ini bukan berkas cadangan studio.'); const n = new DataView(b).getUint32(a, true); let h, letak = a + 4 + n; try { h = JSON.parse(new TextDecoder().decode(b.slice(a + 4, letak))); } catch (e) { throw Error('Berkas cadangannya rusak.'); }
    const ambil = p => { const q = b.slice(letak, letak + p * 2); if (q.byteLength !== p * 2) throw Error('Berkas cadangannya tidak lengkap.'); letak += p * 2; return keF(new Int16Array(q)); };
    return { karya: h.karya || [], gambar: h.gambar || [], suara: (h.suara || []).map(({ n: p, lama, ...x }) => { const asal = ambil(p); return { ...x, asal, ...(lama && { lama: { sumber: lama.sumber, dibuat: lama.dibuat, asal: ambil(lama.n) } }) }; }) };
  }
  return { bendaBiasa: id => MATI[id] || id, CEPAT, kecepatanUntuk, tempoPas, suara, ZONA, O, S, T, pilihan, daftar, tagar, gabungCaption, perintahCaption, SKEMA_CAPTION, SKEMA_TOPIK, SKEMA_TOPIK_LAYAR, SKEMA_CLOSING, skemaBerclosing, perintahTopik, perintahTema, tambahSaran, saranDari, tandaiSaran, urutSaran, ukuranCerita, detikDiminta, panjangPas, perintahPanjang, lemah, TEMPAT, brosur: c => BROSUR.test([c.kalimat, c.slogan, c.ucap].join('. ')) || BROSUR.test(c.ucap || ''), benahiPakaian, tulisPas, SKEMA_RINGKAS, perintahRingkas, pasangRingkas, pisahPustaka, gabungPustaka, berkasPustaka, panduanCerita, skemaCerita, pasangSuara, rapikanCerita, tataLetak, perintahGambar, perintahSlide, skemaGambar, skemaSlide, rapikanGambar, cek, bungkus, buka };
})();
if (typeof module !== 'undefined') module.exports = BANTU;
