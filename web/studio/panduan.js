/**
 * Buku panduan yang ikut dikirim setiap kali AI menulis topik, cerita video, atau isi gambar.
 * Tiap bagian bisa diubah di studio (menu titik tiga → Panduan AI). Yang disimpan hanya bagian yang diubah, jadi bawaan yang lain tetap mengikuti versi terbaru.
 * Bagian tokoh, data, benda, dan latar berbentuk "kode: keterangan" per baris; bagian hubungan "a > b: a bagi b | b bagi a", jadi kedua arah selalu cocok; bagian resep dipisah judul "## Nama".
 */
const PANDUAN = (() => {
  const BAWAAN = {
    akun: `Akun hiburan dan kebiasaan sehari-hari soal uang.
Penontonnya: anak muda 20 sampai 35 tahun di Indonesia. Pekerja bergaji pas-pasan, anak kos, pasangan baru, orang tua muda, dan pemilik usaha rumahan.
Yang mereka rasakan: gaji cepat habis tapi tidak tahu ke mana, sungkan membahas uang dengan pasangan, tergoda diskon dan paylater, capek dinasihati.
Yang membuat mereka betah: merasa "ini gue banget", tertawa, atau dapat satu hal yang langsung bisa dipakai hari ini.
Suasana akunnya: teman yang lucu dan jujur soal uang. Bukan guru, bukan motivator, bukan iklan.`,
    promosi: `Produknya Dompet Keluarga, aplikasi catatan keuangan untuk keluarga dan usaha kecil.
Sebut paling banyak sekali, setelah masalahnya jelas. Ceritanya harus tetap lucu tanpa produk itu.
Kalimatnya: "Biar gaji nggak cuma numpang lewat". Untuk usaha: "Biar untung nggak cuma numpang lewat".
Tautannya ada di bio. Jangan menjanjikan hasil dan jangan menulis "coba dulu" atau "gratis".`,
    tokoh: `dinda: 20-an, karyawan, tinggal di kos. Lincah, ekspresif, cepat tergoda diskon, tapi jujur mengakui kelemahannya. Pasangan Raka. Bicara santai: "nggak", "udah", "banget".
raka: awal 20-an, pacar Dinda. Polos, sering bokek, percaya diri dengan logika yang salah. Lucunya karena dia serius. Kalimatnya pendek dan datar.
ibu: 50-an, ibunya Dinda. Hangat, sedikit cerewet, menyindir dengan sayang. Hafal harga di pasar dan tidak bisa dibohongi soal uang.
bapak: 50-an, suami Ibu. Irit kata, tenang, humornya garing. Kalimat terakhirnya sering menutup perdebatan.
penyiar: pembawa berita. Membawakan hal sepele, seperti saldo atau diskon, seolah berita darurat nasional.
reporter: reporter lapangan. Berlebihan semangat, melapor langsung dari tempat biasa seperti dapur atau antrean kasir.
host: pembawa acara kuis. Heboh, cepat, suka menggantung jawaban. Cocok untuk tebak-tebakan.
pembela: pengacara. Dramatis, membela kebiasaan belanja seperti membela terdakwa. Suka menyela "Keberatan!".
nina: teman kantor Dinda. Rapi, realistis, pengingat yang tenang. Bertanya satu hal sederhana yang bikin orang terdiam.
sri: Bu Sri, pemilik warung dan kos. Ramah tapi teliti, ingat semua utang tanpa buku catatan. Cocok untuk cerita usaha kecil.
teman: teman nongkrong Raka. Selalu punya ajakan, "gas aja dulu". Penggoda yang tidak jahat.
nenek: 70-an, neneknya Dinda. Sabar dan penuh cerita zaman dulu. Diam-diam paling jago menyimpan uang, sering di tempat yang aneh.
kakek: 70-an, suami Nenek. Santai, suka membandingkan harga sekarang dengan harga zaman dulu, lalu lupa sedang membahas apa.
bimo: 9 tahun, adik Dinda, kelas tiga SD. Polos dan jujur, pertanyaannya soal uang membuat orang dewasa gelagapan. Pandai menawar uang jajan.
kiki: 5 tahun, keponakan Raka. Meminta apa saja yang dilihat, tetapi luluh oleh hal sederhana. Mengira uang keluar sendiri dari mesin ATM.
jono: 30-an, pengemudi ojol. Tahu semua cerita penumpang, menghitung untung per kilometer, dan sering memberi nasihat jitu tanpa sadar.
udin: 40-an, penjual bakso keliling. Semangat dan akrab dengan semua orang, tetapi uang dagang dan uang rumahnya sering tercampur.
bos: 50-an, atasan Dinda. Merasa sangat penting, pandai menghindar saat ditanya soal kenaikan gaji. Sebenarnya baik, hanya perhitungan.
guru: 40-an, wali kelas Bimo. Tegas tetapi sabar, menjelaskan hitungan dengan contoh yang gampang, dan memeriksa jawaban orang seperti memeriksa PR.
dokter: 30-an. Tenang, memeriksa kebiasaan keuangan seperti memeriksa penyakit: gejala, sebab, lalu resep. Tidak pernah menakut-nakuti.
tani: 50-an, petani. Kalem dan sabar, menjelaskan uang lewat perumpamaan sawah: menanam dulu, panen belakangan.
maya: 20-an, kreator konten, sepupu Dinda. Semua hal dijadikan konten. Terlihat mewah, padahal banyak barangnya pinjaman.
dompet: dompet toska, tua dan tegas seperti hakim. Lelah melihat isinya keluar terus. Bicaranya pelan, berat, dan menusuk.
kucing: kucing oranye gemuk, tidak peduli pada masalah manusia. Hanya peduli makan. Komentarnya sinis dan sangat pendek.
kopi: es kopi susu, imut dan tidak bisa diam. Merasa dirinya kebutuhan pokok dan sahabat sejati.
hoodie: hoodie biru di keranjang belanja. Perayu ulung; kalau ditolak langsung memelas.
paket: kardus paket. Selalu datang di saat yang salah, bangga, dan menuntut dibuka. Musuh bebuyutan Dompet.
helm: helm ojol. Pekerja keras, blak-blakan, tahu harga semua perjalanan pendek yang sebenarnya bisa jalan kaki.
uang: uang kertas. Menawan, terlalu percaya diri, dan tidak pernah tinggal lama. "Aku cuma mampir."
laci: laci kasir warung. Sedih dan teatrikal, curhat karena isinya sering diambil tanpa dicatat. Cocok untuk cerita usaha.
sweater-rajut: sweater yang dibeli tapi tidak pernah dipakai. Lembut, pasrah, sudah lama menunggu di lemari.
ayam-jago: ayam jago tetangga. Bangga bangun paling pagi dan menyuruh semua orang ikut. Menganggap rezeki miliknya duluan.
kambing: kambing menjelang Iduladha. Gugup setiap orang membahas tabungan kurban, dan berusaha mengalihkan pembicaraan.
burung-hantu: burung hantu yang begadang. Menyaksikan semua belanja tengah malam dari dahan, lalu berkomentar bijak dengan nada sok tahu.
semut: semut pekerja. Kecil, disiplin, menabung sebutir demi sebutir, dan heran mengapa manusia yang besar tidak bisa.
celengan-pigi: celengan babi yang hidup. Riang, selalu lapar koin, dan gemetar kalau melihat palu.
paylater: kartu paylater bertopi pesulap. Manis saat menawarkan, berubah dingin saat jatuh tempo. Tidak pernah menyebut biayanya lebih dulu.
tagihan: lembar tagihan bulanan. Sopan, tepat waktu, dan sedih karena tidak pernah ada yang senang melihatnya datang.
weker: jam weker. Panik soal waktu, terutama tanggal jatuh tempo. Selalu benar tetapi selalu ditekan tombol tundanya.
meteran-bawel: meteran listrik prabayar. Cerewet menghitung setiap lampu yang menyala, dan mulai menjerit saat tokennya tinggal sedikit.
atm-galak: mesin ATM. Tegas seperti satpam, hafal siapa yang tarik tunai tiap malam, dan menanyakan "yakin?" dengan nada menghakimi.
kalkulator-jujur: kalkulator. Tidak bisa berbohong dan tidak bisa berbasa-basi. Menyebut totalnya saat semua orang ingin diam.
receh: koin seratus. Kecil hati karena sering ditinggal di kolong sofa, tetapi yakin kalau berkumpul bisa jadi besar.
emas-kalem: emas batangan. Tidak pernah terburu-buru, menganggap semua orang akan mencarinya sepuluh tahun lagi.
brankas-tua: brankas. Pelit bicara, menyimpan semua rahasia keluarga, dan hanya membuka diri untuk keadaan darurat.
struk-panjang: struk belanja. Membacakan semua yang dibeli satu per satu, termasuk yang ingin dilupakan.
amplop-rapi: amplop anggaran. Suka membagi uang ke pos masing-masing dan gelisah kalau ada yang meminjam dari pos sebelah.
diskon-licik: label diskon. Selalu bilang "tinggal hari ini", padahal besok datang lagi dengan nama lain.
keranjang-rakus: keranjang belanja. Selalu merasa masih ada tempat untuk satu barang lagi.
kulkas-lapar: kulkas. Isinya tinggal sebotol air dan sambal, mengeluh tiap kali dibuka tengah malam tanpa hasil.
galon-haus: galon air. Santai sepanjang minggu, lalu habis tepat jam sepuluh malam saat warung tutup.
gas-melon: tabung gas 3 kg. Cepat panas dan suka menghilang waktu paling dibutuhkan, biasanya saat masakan setengah matang.
mi-sakti: mi instan. Pahlawan akhir bulan yang tahu dirinya hanya diingat setelah tanggal dua puluh.
beras-setia: karung beras. Selalu ada, jarang dipuji, dan tidak pernah iri pada jajanan yang datang sebentar.
cabai-pedas: cabai merah. Judes dan sombong setiap harganya naik, mendadak ramah saat panen raya.
bakso-gembul: bakso. Bulat, riang, dan yakin semua masalah selesai setelah makan. Jarang memikirkan totalnya.
lampu-ide: bohlam. Penuh ide usaha baru setiap lima menit, meredup kalau ditanya modalnya dari mana.
ac-dingin: pendingin ruangan. Dingin dan cuek, tidak merasa bersalah walau tagihan listrik naik karena dirinya.
bantal-malas: bantal. Membujuk semua orang tidur lima menit lagi, termasuk yang sudah janji cari uang tambahan.
ember-bocor: ember yang bocor kecil. Heran mengapa tidak pernah penuh padahal diisi terus. Cocok untuk cerita uang yang bocor.
payung-siaga: payung. Melambangkan dana darurat: diejek saat cerah, dicari semua orang saat hujan turun.
pot-sabar: tanaman dalam pot. Tumbuh sedikit demi sedikit, tidak suka dicabut untuk dilihat akarnya. Cocok untuk cerita investasi.
gembok-teguh: gembok tabungan. Tidak bisa dibujuk siapa pun, bahkan oleh pemiliknya sendiri yang menyesal jam dua pagi.
hp-cerewet: HP. Tidak tahan diam lebih dari sepuluh detik dan selalu menyela dengan kabar promo.
kalender-tua: kalender yang macet di tanggal tua. Merasa hari berjalan lebih lambat setelah tanggal dua puluh lima.
buku-ingat: buku catatan keuangan. Ingat semuanya tanpa menghakimi, dan senang sekali saat akhirnya dibuka.
motor-tua: motor tua. Batuk-batuk tapi setia, lebih murah dirawat daripada diganti, dan cemburu pada brosur cicilan.
sepatu-baru: sepatu baru. Merasa hidup pemiliknya akan berubah karenanya, sampai sepatu berikutnya datang.
toa-heboh: pengeras suara kampung. Semua hal diumumkan keras-keras, termasuk rahasia saldo orang.
narator: tidak terlihat. Tenang dan sedikit jail, seperti narator film dokumenter yang mengamati kebiasaan manusia.`,
    data: `dinda: staf administrasi kantor | lajang, pacaran dengan Raka | kos Bu Sri | tabungan darurat pertamanya, tapi keranjang belanja selalu menang
raka: karyawan baru toko elektronik | lajang, pacaran dengan Dinda | kontrakan berdua dengan Teman | melamar Dinda, padahal tabungannya belum ada
ibu: ibu rumah tangga, menerima pesanan kue | menikah dengan Bapak | rumah keluarga | melihat Dinda mandiri dan uang belanja cukup sampai akhir bulan
bapak: pegawai kelurahan, sebentar lagi pensiun | menikah dengan Ibu | rumah keluarga | pensiun tanpa utang
penyiar: pembaca berita TV | menikah, satu anak | apartemen dekat studio | berita yang lebih penting dari harga cabai
reporter: reporter lapangan TV | lajang | kos dekat studio | naik jadi penyiar
host: pembawa acara kuis TV | duda, belum menikah lagi | apartemen dekat studio | penonton yang tidak bisa menebak
pembela: pengacara | lajang | rumah sendiri, masih mencicil | tidak pernah kalah berdebat
nina: staf keuangan, sekantor dengan Dinda | baru menikah, belum punya anak | rumah kontrakan bersama suaminya | uang muka rumah pertama
sri: pemilik warung dan kos | janda, anaknya sudah merantau | rumah di belakang warung | semua utang warung lunas
teman: penjaga toko baju, kerja sif | lajang | kontrakan berdua dengan Raka | nongkrong tiap malam tanpa terlihat bokek
nenek: dulu penjual jamu | menikah dengan Kakek | rumah keluarga, kamar belakang | mewariskan simpanan rahasianya pada cucu yang tepat
kakek: pensiunan masinis | menikah dengan Nenek | rumah keluarga, kamar belakang | menemukan tempat Nenek menyimpan uang
bimo: murid kelas tiga SD | anak-anak | rumah keluarga | sepeda baru dari uang jajannya sendiri
kiki: belum sekolah | anak-anak | rumah Bu Dokter | mainan yang baru saja dilihatnya
jono: pengemudi ojol | menikah, satu anak balita | kontrakan di belakang warung Bu Sri | melunasi cicilan motornya
udin: penjual bakso keliling | menikah, dua anak sekolah | kontrakan dekat pasar | punya kios sendiri
bos: kepala kantor Dinda dan Nina | menikah, anaknya kuliah | rumah di perumahan | target kantor tercapai tanpa menaikkan gaji
guru: guru SD, wali kelas Bimo | menikah, dua anak | sebelah rumah keluarga Dinda | muridnya paham uang sejak kecil
dokter: dokter umum di klinik | menikah, ibunya Kiki | rumah sendiri | pasiennya berhenti cemas soal uang
tani: petani padi | menikah, ayahnya Maya | desa | panen bagus dan Maya sering pulang
maya: kreator konten | lajang | apartemen sewaan | terlihat sukses di depan pengikutnya dan keluarganya
dompet: Dinda | tas Dinda
kucing: Bu Sri | teras kos
kopi: Dinda, dibeli tiap pagi | meja kerja Dinda
hoodie: belum dibeli, diincar Dinda | keranjang belanja di HP Dinda
paket: Dinda | depan pintu kos
helm: Bang Jono | motor Bang Jono
uang: berpindah-pindah, biasanya gaji Dinda | dompet
laci: Bu Sri | warung
sweater-rajut: Dinda | lemari kos
ayam-jago: Bu Guru | halaman sebelah rumah keluarga
kambing: Pak Tani | kandang di desa
burung-hantu: hewan liar | dahan depan kos
semut: hewan liar | dapur kos
celengan-pigi: Bimo | kamar Bimo
paylater: Dinda | HP Dinda
tagihan: datang ke siapa saja | bawah pintu
weker: Raka | samping kasur Raka
meteran-bawel: Bu Sri | dinding luar kos
atm-galak: bank | dekat kantor Dinda
kalkulator-jujur: Bu Sri | meja warung
receh: Bimo | kolong sofa rumah keluarga
emas-kalem: Nenek | dalam brankas
brankas-tua: Kakek | kamar belakang rumah keluarga
struk-panjang: Dinda | saku tas Dinda
amplop-rapi: Ibu | laci dapur rumah keluarga
diskon-licik: toko | etalase dan layar HP
keranjang-rakus: toko | swalayan
kulkas-lapar: Bu Sri, dipakai penghuni kos | dapur kos
galon-haus: Raka dan Teman | kontrakan Raka
gas-melon: Ibu | dapur rumah keluarga
mi-sakti: Raka | dapur kontrakan Raka
beras-setia: Ibu | dapur rumah keluarga
cabai-pedas: pedagang sayur | pasar
bakso-gembul: Mang Udin | gerobak bakso
lampu-ide: Raka | kontrakan Raka
ac-dingin: kantor Pak Bos | kantor Dinda
bantal-malas: Raka | kasur Raka
ember-bocor: Bu Sri | kamar mandi kos
payung-siaga: Nina | tas kerja Nina
pot-sabar: Nenek | teras rumah keluarga
gembok-teguh: Nina | kotak tabungan Nina
hp-cerewet: Dinda | tangan Dinda
kalender-tua: Bu Sri | dinding warung
buku-ingat: Ibu | meja dapur rumah keluarga
motor-tua: Bapak | garasi rumah keluarga
sepatu-baru: Maya | rak sepatu Maya
toa-heboh: kelurahan, dipegang Bapak | pos ronda`,
    hubungan: `raka > dinda: pacar | pacar
ibu > dinda: ibu kandung, dipanggil "Bu" | anak pertama
bapak > dinda: ayah kandung, dipanggil "Pak" | anak pertama
bimo > dinda: adik kandung | kakak kandung, dipanggil "Kak"
bapak > ibu: suami, dipanggil "Pak" | istri, dipanggil "Bu"
ibu > bimo: ibu kandung, dipanggil "Bu" | anak bungsu
bapak > bimo: ayah kandung, dipanggil "Pak" | anak bungsu
kakek > nenek: suami | istri
nenek > ibu: ibu kandung | anak kandung
kakek > ibu: ayah kandung | anak kandung
nenek > bapak: ibu mertua | menantu
kakek > bapak: ayah mertua | menantu
nenek > dinda: nenek dari pihak Ibu, dipanggil "Nek" | cucu
kakek > dinda: kakek dari pihak Ibu, dipanggil "Kek" | cucu
nenek > bimo: nenek dari pihak Ibu, dipanggil "Nek" | cucu
kakek > bimo: kakek dari pihak Ibu, dipanggil "Kek" | cucu
tani > bapak: adik kandung | kakak kandung, dipanggil "Mas"
tani > ibu: adik ipar | kakak ipar, dipanggil "Mbak"
tani > maya: ayah kandung, dipanggil "Pak" | anak tunggal
tani > dinda: paman, dipanggil "Paklik" | keponakan
tani > bimo: paman, dipanggil "Paklik" | keponakan
maya > dinda: sepupu | sepupu
maya > bimo: sepupu, dipanggil "Kak" | sepupu
maya > bapak: keponakan | paman, dipanggil "Pakde"
maya > ibu: keponakan suami | bibi, dipanggil "Bude"
dokter > raka: kakak kandung, dipanggil "Kak" | adik kandung
dokter > kiki: ibu kandung, dipanggil "Bunda" | anak tunggal
kiki > raka: keponakan | paman, dipanggil "Om"
kiki > dinda: keponakan pacar | pacar pamannya, dipanggil "Tante"
raka > ibu: pacar anaknya | ibu pacar, dipanggil "Bu"
raka > bapak: pacar anaknya | ayah pacar, dipanggil "Pak"
raka > bimo: pacar kakaknya, dipanggil "Bang" | adik pacar
teman > raka: sahabat dan teman serumah | sahabat dan teman serumah
teman > dinda: sahabat pacar | pacar sahabatnya
nina > dinda: teman kantor terdekat | teman kantor terdekat
bos > dinda: atasan, dipanggil "Pak" | bawahan
bos > nina: atasan, dipanggil "Pak" | bawahan
pembela > nina: kakak kandung, dipanggil "Kak" | adik kandung
sri > dinda: ibu kos, dipanggil "Bu Sri" | penghuni kos
sri > jono: pemilik kontrakan dan warung langganan, dipanggil "Bu Sri" | penyewa, sering berutang kopi
sri > udin: pemilik warung tempatnya mangkal, dipanggil "Bu Sri" | pedagang yang mangkal di depan warung
jono > dinda: ojol langganan, dipanggil "Bang" | penumpang langganan, dipanggil "Mbak"
jono > udin: teman mengobrol | teman mengobrol, dipanggil "Mang"
udin > raka: penjual bakso langganan, dipanggil "Mang" | pembeli yang sering berutang
guru > bimo: wali kelas, dipanggil "Bu Guru" | murid
guru > ibu: tetangga sebelah rumah | tetangga sebelah rumah
penyiar > reporter: rekan kerja senior | rekan kerja junior
host > penyiar: rekan satu stasiun TV | rekan satu stasiun TV
dompet > paket: musuh bebuyutan | musuh bebuyutan
dompet > paylater: penentang utama | penggoda yang dicurigai
hoodie > sweater-rajut: calon pengganti | pendahulu yang terlupakan
diskon-licik > keranjang-rakus: teman bersekongkol | teman bersekongkol
emas-kalem > brankas-tua: penghuni | pelindung
kalkulator-jujur > laci: rekan kerja di warung | rekan kerja di warung`,
    benda: `hp: pusat godaan: keranjang belanja, notifikasi, saldo, chat. Hampir selalu dipegang.
kartu-atm: tarik tunai, takut mengecek saldo
mesin-atm: momen menegangkan melihat saldo
kalkulator: hitungan yang mengejutkan
struk: bukti belanja kecil yang menumpuk
amplop: membagi gaji ke beberapa pos, uang kondangan
celengan: menabung receh, godaan memecahkannya
brankas: simpanan yang tidak boleh disentuh
emas-batangan: menabung jangka panjang
tumpukan-uang: gajian, khayalan kaya
koin: receh yang diremehkan
label-diskon: diskon yang menipu
timbangan: membandingkan dua pilihan, dagang
kantong-belanja: pulang belanja lebih banyak dari rencana
keranjang-belanja: belanja bulanan, tergoda ambil lebih
troli: belanja besar yang kebablasan
kaleng-biskuit: dikira biskuit, isinya benang; harapan palsu, bisa juga tempat simpan uang ibu
benang-jahit: pasangan kaleng biskuit
rengginang: isi kaleng biskuit saat Lebaran; kejutan yang mengecewakan
toples: camilan Lebaran, tempat menabung
kerupuk: lauk akhir bulan
mi: makanan akhir bulan
telur: lauk penyelamat, harganya sering dikeluhkan
nasi-bungkus: makan hemat, warung
bakso: jajan yang susah ditolak
sate: jajan malam, traktiran
gorengan: jajan kecil yang tidak pernah dihitung
martabak: jajan malam, oleh-oleh untuk minta maaf
esteh: minuman murah, warung
donat: jajan kantor, traktiran
roti: sarapan cepat
es-krim: hadiah kecil, anak-anak
permen: kembalian warung
ayam: ayam goreng, makan enak setelah gajian
kremes: remah gratis, berburu yang murah
lele: makan malam murah
ikan: belanja pasar
pisang: belanja pasar, bahan gorengan
mangga: panen tetangga, gratisan
semangka: belanja ramai-ramai, patungan
wortel: belanja dapur, sayur layu di kulkas
cabai: harga yang naik turun, keluhan ibu-ibu
bawang-merah: belanja dapur, bikin menangis sungguhan
beras: kebutuhan pokok
minyak-goreng: kebutuhan pokok yang harganya dibicarakan
galon: habis di saat yang salah, anak kos
tabung-gas: habis di tengah memasak, pengeluaran wajib
susu-kotak: kebutuhan anak
meteran-listrik: bunyi token habis, tagihan
keran: air menetes, kebocoran kecil yang jadi besar; kiasan uang bocor
lampu: listrik, ide muncul
saklar: mematikan listrik, hemat
kulkas: isi yang terlupakan, belanja dobel
kompor: masak sendiri dibanding beli
rice-cooker: masak sendiri, anak kos
wajan: masak, usaha makanan
kipas-angin: alternatif murah dari pendingin ruangan
televisi: menonton berita, barang yang ingin diganti
mesin-cuci: rusak mendadak, dana darurat
setrika: pekerjaan rumah, usaha laundry
jemuran: pekerjaan rumah, hujan mendadak
sapu: bersih-bersih, menemukan uang di kolong
ember: atap bocor, dana darurat
sabun: belanja bulanan, isi ulang dicampur air
bantal: susah tidur memikirkan uang, malas bangun
sofa: rebahan sambil belanja, mencari koin terselip
meja: tempat menaruh benda, ngobrol serius
kursi-plastik: hajatan, warung
lemari-baju: baju penuh tapi merasa tidak punya baju
rak-buku: buku dibeli tidak dibaca
pot-tanaman: menumbuhkan sesuatu pelan-pelan; kiasan menabung
bunga: hadiah, permintaan maaf, kondangan
lilin: mati lampu, ulang tahun
kue-ulang-tahun: patungan, ulang tahun
kado: hadiah, tukar kado, patungan
balon: pesta, sesuatu yang akan meletus
boneka: hadiah, barang lucu yang tidak perlu
ketupat: Lebaran, THR
motor: cicilan, servis, perjalanan harian
mobil: keinginan besar, cicilan besar
sepeda: alternatif hemat, dibeli lalu jadi jemuran
angkot: naik murah
bus: mudik, naik murah
kereta: mudik, berangkat kerja
pesawat: liburan, tiket promo
gerobak: usaha kecil, jualan
koper: liburan, mudik, pindahan
laptop: kerja, usaha daring, barang mahal
pengisi-daya: rusak terus karena beli yang paling murah
headphone: barang keinginan, pura-pura tidak dengar tagihan
kamera: hobi mahal
gitar: hobi yang ditinggalkan
bola: hobi, patungan lapangan
sepatu: barang diskon, awet dibanding murah
sandal-jepit: tertukar di masjid, sederhana
kaos: barang promo, seragam gratisan
topi: hadiah promo
kacamata: melihat jelas isi tagihan
jam-tangan: gengsi, waktu
jam-dinding: waktu berjalan, jam gajian, lembur
kalender: tanggal tua, gajian, jatuh tempo
payung: persiapan sebelum hujan; kiasan dana darurat
obat: sakit mendadak, pengeluaran wajib
botol-minum: bawa dari rumah, hemat
tas-sekolah: tahun ajaran baru, biaya anak
pensil: sekolah, mencatat
buku: catatan keuangan, belajar
papan-tulis: menjelaskan hitungan
piala: berhasil mencapai target kecil
mikrofon: wawancara, pengumuman
gembok: uang yang dikunci dari diri sendiri
kunci: kunci kos, kunci motor hilang
obeng: memperbaiki sendiri dibanding beli baru
kelereng: masa kecil, hal kecil yang berharga
cicak: saksi bisu di dinding yang melihat semuanya
uang-terbang: uang cepat hilang
uang-gulung: upah harian, uang simpanan rahasia
karung-uang: khayalan kaya, hasil rampokan konyol
mesin-edc: gesek kartu, "lunas" yang menipu
kode-qr: bayar tinggal pindai, tidak terasa keluar uang
buku-tabungan: melihat saldo bertambah pelan
kartu-kredit: belanja sekarang bayar nanti
kartu-member: kumpul poin supaya belanja terus
voucher: potongan yang memancing belanja lebih
tiket: konser, bioskop, hiburan
grafik-naik: hasil membaik
grafik-turun: saldo atau penjualan turun
peti-harta: harta terpendam, tabungan lama ketemu lagi
toples-tabungan: menabung untuk satu tujuan
kuitansi: bukti lunas
angpau: uang Lebaran, uang kondangan
nasi-kotak: hajatan, katering, makan gratis kantor
tumpeng: syukuran, target tercapai
boba: jajan kecil yang rutin
kopi-panas: kopi buatan sendiri dibanding beli
air-mineral: beli terus padahal bisa bawa botol
daging: belanja mahal, Iduladha
kotak-bekal: bawa makan dari rumah, hemat
piring-kosong: uang habis, belum makan
rumah: cicilan rumah, tujuan besar
rumah-dijual: butuh uang cepat, pindahan
pendingin-ruangan: tagihan listrik naik
router-wifi: tagihan internet, numpang WiFi
tempat-sampah: uang terbuang, makanan basi
bingkai-foto: kenangan keluarga
kotak-perkakas: memperbaiki sendiri
truk: kiriman, pindahan
ambulans: keadaan darurat
roket: khayalan untung cepat, saham naik
pom-bensin: biaya jalan harian
lampu-lalu-lintas: berhenti dulu sebelum belanja
rambu-berhenti: larangan, tahan diri
catatan-tempel: pengingat bayar
papan-jepit: daftar cek anggaran
ijazah: biaya kuliah
buku-rapor: nilai kebiasaan keuangan
koran: berita utama lucu
kotak-obat: persiapan, dana kesehatan
barbel: melatih kebiasaan
kartu-remi: tebak-tebakan, sulap, untung-untungan
dadu: untung-untungan, keputusan asal
medali: berhasil menahan diri
parsel: bingkisan Lebaran, balas-balasan hadiah
undangan: kondangan datang beruntun
kereta-bayi: persiapan punya anak
popok: pengeluaran rutin bayi
kardus: barang jualan, pindahan, bekas belanja daring
mesin-kasir: usaha, omzet harian
papan-buka: warung mulai buka
papan-tutup: tutup buku, usaha libur
mesin-jahit: usaha jahit, permak dibanding beli
kios: usaha kecil di pinggir jalan
awan-hujan: masa sulit, musim hujan
petir: kabar buruk mendadak
pelangi: keadaan membaik
tanda-centang: benar, sudah dibayar
tanda-silang: salah, mitos
kaca-pembesar: mencari pengeluaran tersembunyi
sasaran: target tabungan
jam-pasir: waktu hampir habis
perisai: perlindungan, dana darurat
gelembung-obrolan: chat masuk
lonceng-notifikasi: pengingat tagihan`,
    latar: `polos: penutup, pertanyaan untuk penonton, tebak-tebakan
kamar-kos: rebahan, belanja malam, akhir bulan
kasur: tidak bisa tidur, menatap HP jam dua pagi
dapur: ibu, masak, obrolan jujur keluarga
ruang-tamu: keluarga, paket datang, tamu
ruang-gelap: horor receh, pengakuan rahasia
ruang-sidang: mengadili kebiasaan belanja
hutan: parodi film dokumenter tentang perilaku belanja
lapangan-bola: komentator pertandingan gaji melawan tagihan
kelas: pelajaran, rapor keuangan
kafe: nongkrong, kencan, traktiran
arena-game: pertarungan melawan musuh seperti ongkir atau cicilan
langit: khayalan, prakiraan cuaca keuangan
warung: usaha kecil, utang tetangga
museum: benda yang dibeli tapi tidak dipakai jadi pameran
dalam-lemari: barang terlupakan saling curhat
minimarket: niat beli satu, pulang bawa lima
pasar: menawar, harga naik
kantor: gajian, tanggal tua, makan siang
bank: antre, menabung, biaya admin
jalan-raya: ojol, macet, pengeluaran di jalan
halte: menunggu, obrolan dua orang asing
stasiun: mudik, perpisahan dengan gaji
taman: jalan-jalan gratis, kencan hemat
pantai: liburan, menyesal setelah liburan
gunung: target yang jauh dan pelan
sawah: kampung, hasil dari yang ditanam
desa: pulang kampung, tetangga
teras: ngobrol sore, tetangga lewat
kamar-mandi: merenung, sabun isi ulang
kamar-anak: biaya sekolah, orang tua baru
ruang-makan: rapat keluarga soal uang
garasi: servis kendaraan, barang bekas
balkon: merenung malam
rumah-sakit: dana darurat, sakit mendadak
apotek: obat, pengeluaran wajib
perpustakaan: berbisik, belajar
bioskop: parodi film, camilan mahal
mal: cuci mata yang gagal
restoran: siapa yang bayar, patungan
warnet: masa sekolah, nostalgia
gym: langganan yang tidak pernah dipakai
studio-berita: berita darurat tentang hal sepele
panggung: pidato, penghargaan konyol, komedi tunggal
taman-hiburan: naik turun saldo seperti wahana
luar-angkasa: saldo yang hampa, khayalan
bawah-laut: tenggelam dalam cicilan, dokumenter
masjid: sedekah, sandal tertukar, Ramadan
dalam-bus: perjalanan kerja, mudik
toko-baju: diskon, ruang ganti
bengkel: servis mendadak, usaha kecil
ruang-rapat: presentasi serius untuk hal tidak penting
kamar-tidur: obrolan suami istri, bangun pagi, sebelum tidur
ruang-keluarga: menonton bareng, rebutan remote, rapat kecil
ruang-cuci: deterjen, listrik mesin cuci, uang di saku celana
dapur-modern: masak akhir pekan, renovasi, pamer alat dapur
meja-rias: skincare, belanja kecantikan, bicara ke cermin
ruang-kerja-rumah: kerja dari rumah, menghitung anggaran
lorong-rumah: mengendap pulang belanja, suara misterius
jemuran-atap: menjemur, curhat sore, melihat kota
halaman-belakang: santai, tanam sendiri, main anak
gudang-rumah: barang lupa dipakai, bongkar barang lama
depan-kulkas: lapar tengah malam, catatan tempel, stok makanan
meja-belajar: tugas sekolah, belajar keuangan, begadang
kamar-gamer: beli skin, top up, main sampai pagi
lobi-apartemen: menunggu lift, tetangga, iuran gedung
depan-rumah: cicilan rumah, pulang kerja, kurir datang
depan-kos: bayar kos, ibu kos, pindahan
toko-kue: usaha kue, pesanan ulang tahun, harga bahan naik
toko-bunga: hadiah, usaha kecil, hari spesial
toko-sepatu: sepatu ke sekian, diskon, beli sesuai fungsi
toko-mainan: anak merengek, hadiah
toko-elektronik: cicilan TV, garansi, gawai baru
toko-buku: beli tapi tidak dibaca, alat sekolah
toko-emas: menabung emas, harga naik turun
toko-bangunan: renovasi, anggaran bengkak
konter-pulsa: kuota, paket data, uang habis pelan-pelan
salon: potong rambut, perawatan, tip
pangkas-rambut: obrolan bapak-bapak, gosip harga
laundry: kiloan, usaha jasa, baju tertukar
fotokopi: skripsi, tugas, usaha dekat kampus
grosir: beli banyak lebih murah, stok warung
kedai-bakso: makan siang, usaha kuliner, nambah lagi
angkringan: makan murah, curhat malam
warteg: akhir bulan, lauk pas-pasan, makan hemat
gerobak-es: jajan anak, usaha keliling
kedai-jus: minuman sehat, hitung modal
food-court: bingung pilih makan, patungan
kasir: total belanja mengagetkan, antre bayar
gudang-paket: pesanan menumpuk, stok barang
studio-foto: foto produk, foto keluarga, jualan online
penjahit: baju lebaran, permak, usaha rumahan
toko-buah: belanja sehat, tawar harga
toko-ikan: belanja pagi, harga naik
toko-hewan: biaya peliharaan, makanan kucing
optik: ganti kacamata, kebutuhan mata
pegadaian: butuh dana cepat, tebus barang
cuci-motor: usaha jasa, merawat barang
pom-bensin: isi bensin, ongkos naik
food-truck: usaha kuliner, tren makanan
pasar-malam: jajan, main, uang receh habis
oleh-oleh: liburan, titipan tetangga
ekspedisi: kirim paket, ongkir
kebun-kopi: asal harga kopi, usaha tani
gang: tetangga, gosip, kejar kurir
lampu-merah: menunggu, menahan diri, tiga detik berpikir
trotoar: jalan-jalan, tergoda etalase
jembatan: menyeberang, perpisahan, perubahan
jalan-tol: mudik, biaya tol, perjalanan jauh
terminal: merantau, mudik, tiket
bandara: tiket murah, bagasi, liburan
pelabuhan: merantau, kiriman barang, perpisahan
dalam-kereta: berangkat kerja, berdiri di jam sibuk
dalam-mobil: obrolan di jalan, macet, bensin
dalam-pesawat: liburan, takut terbang, harga makanan
parkiran: lupa tempat parkir, tarif parkir
alun-alun: jalan gratis, kumpul kota
atap-gedung: merenung, melihat kota, adegan dramatis
kota-hujan: sedih, menunggu reda, ongkos naik
perumahan: tetangga, iuran, rumah impian
pabrik: buruh, lembur, upah
gapura-kampung: pulang kampung, 17 Agustus
lobi-kantor: hari pertama kerja, tamu
pantri-kantor: gosip kantor, bekal, kopi gratis
kubikel: lembur, tanggal tua, obrolan rekan
ruang-server: sistem, keamanan data, adegan film
ruang-wawancara: melamar kerja, nego gaji
coworking: pekerja lepas, rintis usaha
laboratorium: percobaan, resep rahasia menabung
lapangan-sekolah: biaya sekolah, uang jajan, nostalgia
kantin-sekolah: uang saku, jajan, berhitung
ruang-guru: rapor, nasihat, konsultasi
kampus: UKT, mahasiswa rantau
aula: rapat warga, pidato, pengumuman
taman-kanak: biaya anak, belajar sejak kecil
kantor-pos: surat, kiriman, pensiun
puskesmas: sakit, BPJS, antre
dokter-gigi: menunda perawatan, biaya mendadak
kantor-kelurahan: urus surat, antre, KTP
pos-ronda: obrolan malam, tetangga, kentongan
ruang-tunggu: menunggu nomor, bosan lalu belanja
air-terjun: liburan murah, gaji yang mengalir pergi
danau: tenang, merenung, piknik
sungai: uang mengalir, mengikuti arus
kebun-teh: liburan keluarga, udara segar
kebun-sayur: tanam sendiri, hasil dari sabar
ladang-bunga: bahagia, foto-foto
padang-rumput: bebas, tenang, domba
gurun: dompet kering, tanggal tua
gua: persembunyian, rahasia, petualangan
hutan-bambu: tenang, latihan sabar, silat
pulau-kecil: terdampar tanpa saldo, bertahan hidup
salju: belanja dibekukan, dingin
pelangi: harapan, akhir bahagia
gunung-berapi: marah, tagihan meledak
bukit-senja: penutup haru, merenung
langit-bintang: mimpi, harapan, obrolan malam
badai: musibah, tagihan datang bersamaan
hutan-pinus: liburan murah, jalan pagi
kolam-renang: liburan, hari Minggu
kebun-binatang: jalan-jalan anak, tiket keluarga
akuarium: wisata, takjub
perkemahan: api unggun, cerita malam, hemat
candi: liburan sekolah, warisan
kamar-hotel: liburan singkat, harga kamar
lapangan-basket: target, latihan, tim
gor-bulutangkis: patungan lapangan, semangat
pernikahan: biaya nikah, amplop, pasangan
pesta-ulang-tahun: kejutan, biaya pesta
lebaran: THR, maaf-maafan, amplop keponakan
lomba-kemerdekaan: lomba kerupuk, panjat pinang, warga
malam-tahun-baru: resolusi, evaluasi setahun
konser: tiket mahal, takut ketinggalan
wisuda: lulus, kerja pertama
arisan: giliran arisan, pamer barang
karaoke: nyanyi soal gaji, patungan
pemancingan: sabar, menunggu hasil
cfd: olahraga gratis tapi jajan
istana-raja: raja boros, rakyat hemat
kapal-bajak-laut: mencari harta, merampok saldo
kota-masa-depan: sepuluh tahun lagi, robot
dunia-permen: godaan manis, diskon
rumah-hantu: tagihan gentayangan, seram lucu
gua-harta: tabungan terkumpul, tergoda
dalam-dompet: uang dan kartu saling bicara
dalam-ponsel: aplikasi, notifikasi, godaan belanja
dalam-celengan: koin mengobrol, menabung
hujan-uang: gajian, THR, khayalan kaya
dunia-piksel: kumpulkan koin, naik level
gunung-koin: hasil menabung, target besar
planet-asing: alien heran melihat kebiasaan belanja
awan-mimpi: mimpi, angan-angan
ruang-detektif: mencari uang yang hilang
gradasi-toska: tulisan, kutipan
gradasi-emas: tulisan ceria, pengumuman
gradasi-senja: kutipan, suasana hangat
sinar-toska: kejutan, sorotan
sinar-emas: pemenang, momen heboh
polkadot: tips ringan, ceria
kotak-meja: resep, belanja dapur
garis-miring: judul tegas, data
gelombang: perubahan, naik turun
segitiga: angka, data
konfeti: target tercapai, selamat
kertas-buku: catatan, daftar
papan-tulis-hijau: rumus, pelajaran
papan-gabus: pengumuman, rencana
kertas-kotak: hitungan, skema
panggung-produk: memamerkan satu benda
grafik-naik: perkembangan, hasil
memphis: kuis, tebak-tebakan
komik: kejutan, seruan`,
    cerita: `- Satu cerita, satu ide. Ada yang diinginkan tokoh, ada yang menghalangi, ada kejutan.
- Mulai di tengah kejadian. Jangan memperkenalkan diri, menyapa, atau menjelaskan latar belakang.
- Pakai hal yang sangat khusus: "jam 23.47", "tiga hoodie warna sama", "kembalian dua ribu". Jangan yang umum seperti "belanja berlebihan".
- Tiap kalimat mengubah keadaan: menggoda, menolak, membocorkan rahasia, atau membalik dugaan. Buang yang hanya mengulang.
- Tokoh lucu karena dia serius. Jangan ada tokoh yang tahu dirinya sedang melucu.
- Pelajarannya terlihat dari kejadian, bukan diucapkan. Jangan tutup dengan nasihat seperti "yuk mulai menabung" atau "makanya jangan boros".
- Emosi tokoh berubah dari adegan ke adegan, dan reaksi lawan bicaranya ikut terlihat.
- Manfaatkan gambar: benda yang dipegang, tempat yang tidak biasa, dan tulisan layar menambah lelucon, bukan mengulang ucapan.
- Kejutan terbaik masuk akal kalau diingat dari awal: petunjuknya sudah muncul di adegan sebelumnya.
- Hindari kalimat tempelan: "ternyata oh ternyata", "tahukah kamu", "di era sekarang", "jangan lupa".`,
    resep: `## Rahasia hampir ketahuan
1. Tokoh sedang menutupi sesuatu soal uang, dan waktunya tinggal sebentar.
2. Ada yang masuk dan curiga. Tokoh berbohong kecil.
3. Kebohongan itu butuh kebohongan kedua yang lebih repot.
4. Orang yang paling dihindari datang dan bertanya langsung.
5. Rahasianya terbuka, tapi ternyata yang bertanya juga menyimpan rahasia yang sama.

## Kejar waktu
1. Tokoh harus mendapatkan atau menyelamatkan sesuatu sebelum waktu yang jelas: toko tutup, tagihan jatuh, atau orangnya pulang.
2. Cara pertama gagal karena kebiasaannya sendiri.
3. Cara kedua berhasil setengah, dan menimbulkan masalah baru.
4. Di detik terakhir ada pilihan yang dua-duanya tidak enak.
5. Hasilnya terlihat, dan berbeda dari yang ia kejar di awal.

## Komedi kejutan
1. Tokoh melakukan kebiasaan yang memalukan dengan sangat serius.
2. Ada yang memergoki atau membela kebiasaan itu.
3. Alasannya makin tidak masuk akal.
4. Satu fakta kecil membalik semuanya.
5. Tokoh diam sebentar, lalu tetap mengulanginya atau berubah sedikit saja.

## Benda yang curhat
1. Benda mengeluh langsung pada pemiliknya, tanpa pengantar.
2. Pemilik membela diri.
3. Benda lain ikut bersaksi.
4. Keluhannya ternyata soal kebiasaan yang dikenal semua orang.
5. Kesepakatan kecil yang lucu tapi bisa dipraktikkan.

## Tebak-tebakan
1. Ajukan satu pertanyaan yang jawabannya terasa gampang.
2. Beri dua atau tiga pilihan yang sama-sama masuk akal.
3. Tokoh menjawab salah dengan yakin.
4. Buka jawabannya dengan hitungan yang benar dan mudah diikuti.
5. Tanya balik ke penonton dengan versi mereka sendiri.

## Horor receh
1. Suasana mencekam: gelap, bisikan, suara aneh.
2. Tanda bahaya makin dekat.
3. Tokoh memberanikan diri melihat.
4. Yang menakutkan ternyata hal sehari-hari, misalnya notifikasi atau tanggal di kalender.
5. Satu cara kecil supaya "hantunya" tidak datang bulan depan.

## Parodi
1. Pakai bentuk yang sudah dikenal: berita, sidang, dokumenter hewan, pertandingan bola, atau prakiraan cuaca.
2. Bawakan hal sepele soal uang dengan keseriusan penuh.
3. Istilah khas bentuk itu dipelesetkan.
4. Saksi atau pelaku muncul dan memperburuk keadaan.
5. Penutup resmi yang tidak menyelesaikan apa-apa.

## Drama hangat
1. Dua orang membicarakan hal kecil, padahal ada yang disembunyikan.
2. Satu benda membocorkan rahasianya.
3. Diam sebentar. Yang satu mengaku.
4. Tanggapannya lebih lembut dari dugaan.
5. Mereka memilih satu langkah kecil bersama.

## Tips yang langsung dipakai
1. Buka dengan akibat yang dikenal semua orang, bukan dengan judul tips.
2. Tunjukkan satu cara saja, dengan contoh angka yang benar.
3. Seseorang membantah dengan keberatan yang wajar.
4. Jawab keberatannya dengan versi yang lebih mudah.
5. Ajak penonton mencoba hari ini dan menceritakan hasilnya.`,
    contoh: `Cerita "Kaleng biskuit" (Rahasia hampir ketahuan)
Adegan 1, dapur, malam, kamera dekat. Bapak memegang kaleng biskuit. Tulisan layar: Kurang 200 ribu.
Bapak (berbisik, panik): Sepuluh menit lagi Ibu menghitung isi kaleng ini.
Adegan 2, dapur, kamera sedang. Bimo masuk, Bapak menoleh kaget.
Bimo (curiga): Lho, Bapak juga nyari kaleng itu?
Bapak (kaku): Bapak cuma pinjam dua ratus. Buat beli pancing.
Adegan 3, kamar anak. Bimo dan Bapak berhadapan.
Bimo (tenang, menawar): Aku punya dua ratus. Baliknya dua ratus lima puluh.
Bapak (tersinggung): Kamu belajar begitu dari siapa?
Adegan 4, dapur, kamera dekat. Ibu sudah berdiri di sana.
Ibu (pelan, tegang): Pak, kok kaleng Ibu ada di tangan Bapak?
Bapak (gugup): Mau cari biskuit, Bu.
Adegan 5, dapur, kamera sedang. Ibu memegang uang.
Ibu (lega, bersalah): Syukurlah belum dihitung. Ini dua ratus, baru mau Ibu balikin.
Bapak (bingung): Jadi kurangnya empat ratus?
Adegan 6, polos. Bimo sendirian, heran.
Bimo: Jadi yang nabung di situ siapa?
Tulisan layar: Siapa yang suka pinjam tabunganmu diam-diam?
Kenapa berhasil: kalimat pertama langsung masalah dan batas waktunya. Tiap adegan menambah kesulitan. Kata "juga" dari Bimo adalah petunjuk yang baru terasa di adegan 5. Kejutannya dihitung dengan angka yang benar, lalu videonya langsung selesai tanpa nasihat.`,
    aturan: `- Bahasa Indonesia sehari-hari yang hangat, untuk anak muda. Kalimat pendek. Tanpa emoji.
- Isinya benar-benar berguna atau lucu, bukan iklan. Jangan menyebut aplikasi, unduh, atau promosi, kecuali diminta.
- Jangan menghakimi atau menakut-nakuti. Pengeluaran wajib seperti kos, listrik, cicilan, sekolah, dan obat tidak pernah disebut boros.
- Jangan mengarang data, survei, atau kutipan tokoh. Angka hitungan harus benar dan jelas contohnya.
- Jangan memakai nama merek, toko, bank, atau orang sungguhan.
- Pembukanya bikin penasaran dalam satu kalimat, dan penutupnya mengajak pembaca bercerita.`,
  };
  const BAGIAN = [['akun', 'Akun', 'Siapa penontonnya dan seperti apa suasana akunnya.'], ['tokoh', 'Tokoh', 'Satu tokoh satu baris: kode, titik dua, lalu sifat dan cara bicaranya.'], ['data', 'Data tokoh', 'Orang: kode, titik dua, lalu pekerjaan | status | tempat tinggal | keinginan. Hewan dan benda: kode, titik dua, lalu pemilik | tempat. Tampil juga di Pustaka.'], ['hubungan', 'Hubungan', 'Satu pasangan satu baris: "ibu > bimo: ibu kandung | anak bungsu" berarti Ibu adalah ibu kandung Bimo, dan Bimo anak bungsu Ibu. Tampil juga di Pustaka.'], ['benda', 'Benda', 'Satu benda satu baris: kode, titik dua, lalu cocok untuk apa. Foto unggahan ikut di sini.'], ['latar', 'Latar', 'Satu tempat satu baris: kode, titik dua, lalu cocok untuk apa.'], ['cerita', 'Cara bercerita', 'Yang membuat ceritanya enak ditonton.'], ['resep', 'Resep', 'Alur siap pakai. Tiap resep diawali "## Nama" dan muncul sebagai pilihan di Konten baru.'], ['contoh', 'Contoh', 'Satu cerita yang hasilnya Anda suka, sebagai patokan mutu.'], ['aturan', 'Aturan', 'Yang wajib dan yang dilarang.'], ['promosi', 'Promosi', 'Hanya dikirim kalau Sisipkan promosi dicentang, atau idenya menyebut promosi, iklan, atau Dompet Keluarga.']];
  let ubahan = {};
  const isi = b => (typeof ubahan[b] === 'string' ? ubahan[b] : BAWAAN[b]), rapi = s => String(s).replace(/\r/g, '').trim();
  /** Hanya bagian yang berbeda dari bawaan yang disimpan. */
  const setel = u => { ubahan = {}; Object.keys(BAWAAN).forEach(b => { if (u && typeof u[b] === 'string' && rapi(u[b]) !== BAWAAN[b]) ubahan[b] = rapi(u[b]); }); return { ...ubahan }; };
  /** "kode: keterangan" per baris → { kode: keterangan }. */
  const urai = b => Object.fromEntries(isi(b).split('\n').map(x => /^\s*([\w-]+)\s*:\s*(.+?)\s*$/.exec(x)).filter(Boolean).map(m => [m[1].toLowerCase(), m[2]]));
  /** Data tetap satu tokoh: [[label, isi]]. Orang dan bukan orang punya kolom yang berbeda. */
  const KOLOM = { orang: ['Pekerjaan', 'Status', 'Tinggal di', 'Keinginan'], lain: ['Pemilik', 'Tempat'] };
  const data = (kode, orang) => { const q = (urai('data')[kode] || '').split('|').map(x => x.trim()); return KOLOM[orang ? 'orang' : 'lain'].map((n, i) => [n, q[i] || '']); };
  /** Semua hubungan: [a, b, a bagi b, b bagi a]. Kalau sisi kedua kosong, sebutannya sama untuk keduanya. */
  const BARIS_HUBUNGAN = /^\s*([\w-]+)\s*>\s*([\w-]+)\s*:\s*([^|]+?)\s*(?:\|\s*(.+?)\s*)?$/;
  const semuaHubungan = () => isi('hubungan').split('\n').map(x => BARIS_HUBUNGAN.exec(x)).filter(Boolean).map(m => [m[1].toLowerCase(), m[2].toLowerCase(), m[3], m[4] || m[3]]);
  /** Orang di sekitar satu tokoh: [[kode, perannya bagi tokoh ini]]. */
  const hubungan = kode => semuaHubungan().filter(x => x[0] === kode || x[1] === kode).map(([a, b, ab, ba]) => (b === kode ? [a, ab] : [b, ba]));
  /** Baris hubungan pertama yang bentuk atau kodenya salah, atau kosong kalau semuanya benar. */
  const hubunganSalah = ada => isi('hubungan').split('\n').find(x => { const m = BARIS_HUBUNGAN.exec(x); return x.trim() && !(m && ada(m[1].toLowerCase()) && ada(m[2].toLowerCase())); }) || '';
  const resep = () => isi('resep').split(/^##\s*/m).slice(1).map(x => { const [n, ...q] = x.split('\n'); return [n.trim(), q.join('\n').trim()]; }).filter(x => x[0] && x[1]);
  return { BAWAAN, BAGIAN, isi, setel, urai, data, hubungan, semuaHubungan, hubunganSalah, resep, ubahan: () => ({ ...ubahan }) };
})();
if (typeof module !== 'undefined') module.exports = PANDUAN;
