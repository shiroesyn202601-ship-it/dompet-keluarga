// Uji kamus tebakan kategori (KATA_KATEGORI di web/assets/app-form.js dan bot/Kode.gs). Jalankan: node .github/uji-kamus.js
//   - kalimat di bawah dijalankan lewat bacaKetikCepat yang asli, di buku baru dengan kategori bawaan
//   - daftar di aplikasi dan di bot harus sama persis
//   - --kode berkas.js   : menguji app-form.js lain (mis. versi lama: git show HEAD~1:web/assets/app-form.js > lama.js)
//   - --rinci            : menampilkan semua yang meleset per kelompok tanpa berhenti
const fs = require('fs'), path = require('path'), vm = require('vm');
const AKAR = path.join(__dirname, '..'), arg = n => { const i = process.argv.indexOf(n); return i < 0 ? '' : process.argv[i + 1]; };
const baca = f => fs.readFileSync(f, 'utf8');

// Tiap baris: kategori: kalimat | kalimat | ... ("kosong" = tidak boleh menebak; "+gaji" dst. = dicatat di tab Pemasukan).
const KALIMAT = {
  // Disusun SEBELUM kata tambahan ditulis (Januari 2027), sengaja dari hal yang diduga belum dikenal. Jangan disesuaikan dengan kamus.
  awal: `
makan: esteh 5rb | kopsus 18rb | mi goreng 12rb | nasgor 15rb | hotdog 20rb | popcorn 35rb | puding 10rb | pisang goreng 10rb | sandwich 25rb | mendoan 5rb | ayam kremes 22rb | spaghetti 45rb | jco selusin 110rb | es jeruk 7rb | tahu gejrot 12rb | baso aci 15rb | chicken katsu 35rb | brownies 50rb | salad buah 20rb | maem siang 17rb | jagung bakar 10rb | kulineran malam 90rb | opor 20rb
belanja: semangka 30rb | durian 75rb | mangga 2 kilo 40rb | alpukat 25rb | anggur 50rb | kepiting 90rb | jeruk 20rb | pisang 18rb | terong 5rb | jagung 8rb | keju 23rb | nugget 45rb | parfum 120rb | sunscreen 65rb | santan 8rb | jahe 6rb | wipol 14rb | mentega 9rb
transport: isi bbm 50rb | tiket whoosh 250rb | tiket lion air 900rb | spion 45rb | ongkos pulang kampung 300rb | bayar sopir 150rb | kaca film mobil 600rb
tagihan: langganan koran 90rb | biaya admin bank 15rb | starlink 750rb | hosting 300rb | bayar angsuran home credit 400rb
rumah: selimut 120rb | kaktus 25rb | sofa 2,5jt | bunga mawar 30rb | pisau dapur 35rb | tv 3jt | duplikat kunci 20rb | baterai jam 10rb | meja makan 1,5jt | oven 800rb
kesehatan: termometer 50rb | salonpas 12rb | scaling 300rb | swab antigen 100rb | entrostop 9rb
pendidikan: spidol 10rb | kertas hvs 55rb | pramuka 50rb | kalkulator 80rb
anak: layang-layang 5rb | puzzle 40rb | cerelac 30rb | botol susu 60rb
hiburan: skateboard 350rb | raket 200rb | bola basket 150rb | barbel 180rb | gitar 900rb | jalan-jalan 200rb | robux 100rb | yoga 75rb
pakaian: koper 450rb | kalung 90rb | dress 180rb | kebaya 350rb
sosial: shodaqoh 50rb | ultah teman 100rb | karangan bunga 400rb
nafkah: kirim adik 200rb
+gaji: pensiunan 3jt | rapelan 1,2jt
+bonus: giveaway 100rb
+usaha: hasil panen 4jt
+investasi: bunga tabungan 12rb
`,
  // Ejaan lisan, merek, makanan daerah, dan kata yang lebih jarang; disusun bersamaan dengan kamusnya.
  lanjutan: `
makan: jajan esteh dua 10rb | mi ayam bakso 20rb | mie instan 4rb | popmie 7rb | es cincau 8rb | es kopyor 12rb | es 5rb | eskrim 15rb | kopken 22rb | latte 30rb | jeruk anget 5rb | jus alpukat 15rb | rujak mangga 12rb | semangka potong 10rb | buah potong 10rb | pancake durian 35rb | nasduk 10rb | nasi uduk 12rb | ayam suwir 15rb | ayam geprek level 5 18rb | sosis bakar 10rb | jagung rebus 5rb | singkong goreng 10rb | pisang ijo 15rb | piscok 5rb | getuk 6rb | lemper 10rb | arem-arem 10rb | otak-otak 20rb | bakpia 45rb | pie susu 30rb | brownis kukus 40rb | roti maryam 10rb | kebuli 45rb | rice bowl 25rb | gyoza 30rb | topokki 25rb | kimbap 30rb | dunkin 60rb | bakery 35rb | oreo 10rb | kacang garuda 8rb | tahu walik 10rb | tempe orek 5rb | coto makassar 30rb | papeda 35rb | dendeng balado 30rb | gudeg 20rb | tengkleng 35rb | mangan siang 15rb | bekal kantor 20rb | kuliner malam 100rb | kepiting saus padang 120rb | udang goreng 45rb | bir pletok 10rb | air kelapa 10rb | thai tea 12rb | agar-agar 5rb
belanja: duren 60rb | alpokat 20rb | jeruk sekilo 25rb | apel fuji 40rb | apel 1kg 35rb | apel 25rb | buah naga 25rb | pepaya 12rb | nanas 10rb | salak 15rb | rambutan 10rb | kelengkeng 35rb | kurma 60rb | stroberi 30rb | mangga harum manis 30rb | pir 30rb | kol 5rb | labu siam 6rb | toge 3rb | timun 5rb | pete 10rb | jengkol 20rb | daun salam 2rb | sereh 2rb | ketumbar 3rb | kelapa parut 8rb | singkong 7rb | udang 60rb | bandeng 35rb | tuna 50rb | salmon 90rb | lobster 250rb | teri 15rb | sosis 30rb | frozen food 80rb | sarden 15rb | madu 70rb | kara 5rb | royco 2rb | micin 2rb | sirup marjan 25rb | ultra milk 20rb | teh celup 9rb | bumbu rendang 6rb | tepung bakwan 7rb | tukang sayur 35rb | blanja mingguan 400rb | vixal 15rb | baygon 35rb | kapas 8rb | cotton bud 6rb | kresek 10rb | lilin 5rb | plastik 5rb | softex 12rb | body lotion 30rb | handbody 25rb | pelembab 60rb | lip balm 35rb | wardah 80rb | ponds 30rb | lifebuoy 5rb | pomade 50rb | pensil alis 25rb | ongkir 15rb | jne 20rb | warung madura 30rb
transport: velg 800rb | jok motor 150rb | knalpot 400rb | tambal tubles 20rb | servis rutin 250rb | kunci motor 40rb | bpkb 300rb | balik nama motor 500rb | parfum mobil 35rb | steam motor 15rb | tj 4rb | transjogja 4rb | pete-pete 7rb | bentor 15rb | citilink 750rb | tiket mudik 400rb | garuda indonesia 1,5jt | traveloka 900rb | tiket bus padang 350rb | etol 100rb | pertadex 300rb | cas mobil 80rb | motor bekas 7jt
tagihan: telpon rumah 90rb | paketan 50rb | waifai 250rb | chat gpt 300rb | capcut 90rb | domain 200rb | denda telat 20rb | bunga pinjaman 100rb | angsur motor 700rb | langganan zoom 200rb | ngontrak 1jt | sewa ruko 2jt | retribusi pasar 5rb | dp rumah 20jt | tebus gadai 500rb | premi 350rb
rumah: bed cover 250rb | keset 20rb | sprei 120rb | wajan 90rb | tumbler 100rb | botol minum 45rb | kotak bekal 30rb | sendok makan 25rb | teflon 120rb | panci presto 300rb | air fryer 600rb | kompor listrik 350rb | terminal listrik 40rb | tukang listrik 150rb | stop kontak 25rb | kabel 30rb | obeng 20rb | gunting 15rb | triplek 80rb | batu bata 500rb | engsel pintu 15rb | pompa air 700rb | selang air 40rb | cermin 75rb | jam dinding 60rb | payung 50rb | lemari es 3jt | ac 4jt | televisi 2jt | korden 200rb | ember 20rb | benih cabe 10rb | bunga anggrek 75rb | media tanam 20rb | raket nyamuk 45rb | cuci sepatu 35rb | cuci selimut 25rb | batre 10rb | mr diy 80rb | burung 150rb | jangkrik 5rb | me-o 25rb | pasir kucing 40rb | ikan cupang 15rb
kesehatan: kaca mata 300rb | tensimeter 250rb | balsem 12rb | minyak tawon 30rb | hand sanitizer 15rb | oralit 5rb | mylanta 15rb | parasetamol 5rb | imboost 45rb | sangobion 20rb | testpack 10rb | kerokan 20rb | infus vitamin 250rb | poli gigi 100rb | kursi roda 1,2jt | batuk pilek anak 50rb
pendidikan: tipe-x 8rb | binder 30rb | stabilo 12rb | map 5rb | gramedia 120rb | potokopi 5rb | laminating 6rb | legalisir ijazah 20rb | uang masuk sekolah 3jt | kas kelas 20rb | tryout 100rb | buku tulis 25rb | almamater 200rb | spp mi 150rb | iqro 15rb
anak: pempers 60rb | diapers 75rb | pospak 50rb | dot 20rb | pompa asi 300rb | promina 15rb | layangan 5rb | rubik 30rb | hot wheels 40rb | mobil-mobilan 35rb | sepeda anak 700rb | slime 10rb | balon 5rb | kelereng 5rb
hiburan: komik 35rb | novel 80rb | diamond ff 20rb | topup ml 50rb | ps5 8jt | sewa ps 15rb | papan catur 60rb | bola voli 120rb | sepak bola 50rb | tenis meja 40rb | shuttlecock 90rb | pancingan 150rb | senar gitar 30rb | kolam renang 40rb | sepatu roda 300rb | skuter 250rb | waterboom 150rb | taman safari 500rb | borobudur 100rb | trip bromo 600rb | oyo 150rb | kencan 200rb | odong-odong 5rb | sepeda 2jt | basket 30rb | zumba 30rb | photobox 35rb | matras yoga 120rb | outbond 100rb | gundam 300rb
pakaian: koko 150rb | abaya 250rb | sempak 30rb | bh 50rb | ransel 300rb | cincin 500rb | gelang 40rb | anting 75rb | sabuk 60rb | dasi 40rb | jersey bola 120rb | sepatu basket 400rb | sepatu lari 500rb | baju coklat 90rb | tas warna mocca 150rb | kerudung bawal 35rb | jilbab salem 30rb | kain batik 120rb | resleting 10rb | tukang jahit 60rb | thrift 50rb | crocs 200rb | cd cowok 30rb | sajadah 80rb
sosial: ulang tahun mama 200rb | buket bunga 75rb | bunga papan 500rb | undangan 150rb | souvenir 300rb | panti asuhan 200rb | korban banjir 100rb | umroh 30jt | daftar haji 25jt | reuni 100rb | sodaqoh 20rb | pengamen 2rb | ziarah 50rb | seserahan 1jt | beras zakat 45rb | oleh-oleh 100rb
nafkah: kirim ke suami 500rb | kirim ke nenek 200rb | simbah 100rb | ngasih adek 50rb | mami 300rb
+gaji: uang transport 300rb | pensiun 2jt | lemburan 150rb | borongan 900rb
+bonus: hadiah giveaway 50rb | reward 75rb | ampao 100rb
+usaha: jastip 150rb | adsense 800rb | orderan kue 200rb | setoran warung 300rb | hasil ngojek 120rb | terjual 50rb
+investasi: sewa kontrakan 1,5jt | uang kontrakan 2jt | dividen saham 200rb | stockbit 300rb | hasil kos 2jt
`,
  // Jebakan: kata yang mirip, nama tempat, nama orang, dan benda yang namanya memuat kata kelompok lain.
  jebakan: `
kosong: bunga 30rb | apel pagi 20rb | apel upacara 15rb | bola 40rb | mangga dua 100rb | kelapa gading 50rb | bayar budi 50rb | titip rini 100rb | informasi 10rb | menganggur 50rb | koperasi 100rb | headphone 150rb | charger 50rb | potong rambut 25rb | mi band 400rb | paket 50rb | model 20rb | toko 50rb | catur 10rb | lapis 10rb | tape 20rb | palu 50rb | putu 50rb
transport: parkir mangga dua 10rb | ojek ke manggarai 15rb | ongkos ke kelapa gading pakai grab 40rb | ganti oli 800 ml 60rb | tiket bus 120rb | aki motor 250rb | bensin main ke pantai 30rb
tagihan: bunga kpr 500rb | langganan internet 300rb | cicilan kulkas 200rb | kredit motor 700rb | sewa rumah di pare 800rb | cicilan sepeda motor 800rb
rumah: bola lampu 20rb | lampu belajar 80rb | tanaman bunga 20rb | pot bunga 15rb | kunci 20rb | kain pel 15rb | gaji art 1,5jt | gas 22rb | gas melon 22rb | baterai remote tv 12rb
makan: nasi kucing 5rb | es buah 10rb | makan di warung 20rb | pastel 5rb | bubur ayam 12rb | teh hangat 3rb | nasi padang 25rb | burung dara goreng 45rb | kopi dan roti di stasiun 30rb | nasi kotak makan siang 25rb | telur gulung 5rb
belanja: pasta gigi 15rb | obat nyamuk 10rb | kayu manis 5rb | koko crunch 20rb | ikan 30rb | sabun cuci 12rb | gula merah 10rb | ayam potong 35rb | minyak goreng 20rb | kacang hijau 12rb | selada 5rb | pembalut sayap 15rb | susu 500 ml 12rb | pisau cukur 10rb | kertas nasi 12rb | soda kue 5rb | sabun cuci baju 15rb | melon 20rb
kesehatan: obat sakit kepala 10rb | obat jamur 20rb | obat batuk anak 25rb | pijat refleksi 80rb | vitamin c 30rb | susu hamil dokter 90rb | obat demam 8rb | tolak angin 4rb | dokter hamil 200rb
pendidikan: les gitar 200rb | les renang 150rb | buku mewarnai 15rb | pensil 3rb | kursus bahasa di pare 1jt | seragam pramuka 120rb | kelas online 100rb
anak: mainan kayu 50rb | susu anak 120rb | boneka beruang 75rb | uang jajan anak 10rb | sikat gigi bayi 15rb
hiburan: langganan netflix 54rb | youtube premium 60rb | mobile legends 50rb | nonton ac milan 100rb | sewa payung pantai 30rb | main bola 50rb | wisata kuliner 150rb | liburan ke lombok 2jt | game 50rb | main squash 60rb | hotel dekat bandara 400rb
pakaian: sepatu bata 200rb | jas hujan 80rb | jas 500rb | tas rajut 90rb | baju mangga dua 150rb | sarung 75rb | kaos kaki 15rb | topi 40rb | ongkos jahit 50rb | celana anak 50rb
sosial: kado yoga 50rb | kado nila 50rb | kado stella 75rb | oleh oleh bromo 50rb | donasi tuna netra 50rb | kado ultah 100rb | sewa tenda hajatan 500rb | jenguk orang sakit 100rb | oleh oleh palu 60rb | wakaf quran 100rb | amplop nikahan 100rb
nafkah: uang bulanan ibu 1jt | kirim ke ibu 500rb | jatah istri 2jt | ibu 200rb
+gaji: gaji bulan ini 5jt | gaji ke 13 4jt
+bonus: thr 3jt | bonus tahunan 5jt
+usaha: jual pisang goreng 200rb | jual motor bekas 7jt | laku 3 baju 150rb
+investasi: bunga tabungan 15rb | bunga deposito 120rb
`,
  // Ditulis penulis lain yang tidak melihat kamusnya, jadi paling mirip pemakaian nyata. Enam label disesuaikan dengan pola aplikasi
  // yang sudah lama: aqua, gas melon, netflix, sepatu sekolah, uang lembur, dan untung jual emas.
  buta: `
makan: bakso 25rb | nasi padang lauk rendang 28k | seblak ceker 15rb | es teh jumbo 5000 | kemarin jajan cilok 7rb | mie ayam ceker 2 porsi 34rb | beli gorengan 10 ribu | kopsus gula aren 18k | nasi uduk buat sarapan 12rb | pecel lele 20rb | martabak telor 35rb | tahu gejrot 8000 | gofud ayam geprek 27.500 | lontong sayur 13rb | boba brown sugar 22rb | soto betawi 40rb | serabi solo 16rb
belanja: beras 5 kg 72rb | minyak goreng 2L 38rb | telor sekilo 29rb | cabe rawit sama bawang 23rb | beli kangkung 3 iket 9000 | tempe tahu di tukang sayur 14rb | ayam potong 1 ekor 45rb | rinso 22rb | sabun mandi sama odol 31rb | pembalut 18k | skincare toner 85rb | galon isi ulang 7rb | indomart 127.500 | pisang kepok sesisir 25rb | ikan asin jambal 30rb | kecap sama saos 19rb | tisu 2 pak 24rb | aqua botol di jalan 4rb
transport: bensin 30rb | isi pertalit motor 25k | gojek ke stasiun 14rb | parkir 3rb | tiket kereta mudik 340rb | ganti oli 65rb | tambal ban 20rb | bayar tol 47.500 | ongkos angkot 10rb | perpanjang stnk 280rb | solar buat pickup 200rb | grab car ke bandara 118rb | servis motor di ahas 175rb | tiket bus ke solo 160rb | cuci motor 18rb | isi etoll 100rb
tagihan: bayar listrik 200rb | token pln 100k | air pdam 87rb | indihome bulanan 375rb | pulsa 50rb | paket data kuota 65rb | cicilan motor 850rb | bayar kontrakan 1,2jt | uang kos bulan ini 900rb | pbb tahunan 143rb | bpjs sekeluarga 175rb | premi asuransi jiwa 500rb | langganan zoom buat kerja 240rb | angsuran koperasi 300rb
rumah: beli panci 95rb | sapu sama pengki 42rb | lampu led 2 biji 36rb | semen 1 sak buat tembok 68rb | tukang benerin genteng bocor 250rb | londry kiloan 28rb | pupuk tanaman 20rb | makanan kucing 58rb | kasur busa 650rb | rak piring 135rb | paku sama engsel 17rb | servis ac 90rb | sprei baru 120rb | gas melon 22rb
kesehatan: obat batuk 18rb | ke dokter gigi 250rb | urut kaki keseleo 75rb | paracetamol di apotek 6rb | tolak angin 1 renceng 42rb | periksa ke bidan 60rb | vitamin c 35rb | minyak kayu putih 27rb | cek gula darah 25rb
pendidikan: spp anak 350rb | buku tulis 1 pak 38rb | les inggris bulanan 300rb | print tugas kuliah 12rb | pulpen sama pensil 15rb | ukt semester 4,5jt | fotokopi modul 23rb | sepatu sekolah 160rb
anak: pampers 68rb | susu formula bayi 145rb | mainan mobil2an 30rb | boneka buat adek 55rb | popok sama tisu basah 82rb | stroler bekas 400rb
hiburan: nonton bioskop 80rb | top up diamond ml 50rb | tiket masuk pantai 30rb | sewa lapangan futsal 120rb | umpan mancing 15rb | berenang di waterboom 90rb | karaoke bareng temen 135rb | netflix 65rb
pakaian: kaos polos 45rb | sendal jepit 14rb | jilbab segi empat 35rb | celana jeans 185rb | tas selempang 99rb | cincin emas 2 gram 2,4jt | daster 3 biji 100rb
sosial: kondangan 100rb | infak masjid jumat 20rb | kado ultah temen 75rb | amplop sunatan tetangga 50rb | zakat fitrah 180rb | patungan kurban 3jt | takziah bu rt 50rb | arisan pkk 100rb
nafkah: kirim ibu di kampung 500rb | transfer buat bapak 300k | jatah bulanan mertua 400rb | kiriman adik di jogja 600rb | ngasih emak 200rb
kosong: transfer 150rb | lain-lain 20rb | tarik tunai 500rb | buat si budi 75rb | kemarin itu 40rb
+gaji: gajian 5jt | gaji bulan desember masuk 3.750.000 | upah harian nukang 150rb | honor ngajar 600rb | uang lembur 350rb
+bonus: thr 2,5jt | bonus akhir tahun 1jt | dapet angpao 200rb
+usaha: laku dagangan 425rb | hasil jual gorengan 180rb | orderan jahitan lunas 250rb | panen cabe dijual 1,8jt | untung jual emas 700rb
+investasi: dividen saham 120rb | bunga deposito 85rb
`,
};
const NAMA = { makan: 'Makan & Minum', belanja: 'Belanja Harian', transport: 'Transportasi', tagihan: 'Tagihan & Utilitas', rumah: 'Rumah Tangga', kesehatan: 'Kesehatan',
  pendidikan: 'Pendidikan', anak: 'Anak', hiburan: 'Hiburan', pakaian: 'Pakaian', sosial: 'Sosial & Donasi', nafkah: 'Nafkah & Orang Tua',
  gaji: 'Gaji', bonus: 'Bonus', usaha: 'Usaha', investasi: 'Investasi', kosong: '' };
const uraikan = isi => isi.trim().split('\n').flatMap(b => {
  const [, masuk, kunci, daftar] = b.match(/^(\+?)(\w+): (.+)$/);
  if (!(kunci in NAMA)) throw Error('Kategori uji tidak dikenal: ' + kunci);
  return daftar.split(' | ').map(kalimat => ({ kalimat: kalimat.trim(), harap: NAMA[kunci], masuk: !!masuk }));
});

/** Kode aplikasi yang asli, dijalankan dengan buku baru tiruan (kategori & dompet bawaan dari db.js). */
function aplikasi(berkas) {
  const db = baca(path.join(AKAR, 'web/assets/db.js')), TIPE = { MASUK: 'Pemasukan', KELUAR: 'Pengeluaran', TRANSFER: 'Transfer' };
  const ambil = n => vm.runInNewContext(db.match(new RegExp('const ' + n + ' = (\\[[\\s\\S]*?\\n  \\]);'))[1], { TIPE, JENIS: { DOMPET: 'Dompet' } });
  const c = vm.createContext({ TIPE, BAHASA: 'id', F: null, JENIS: { DOMPET: 'Dompet', UTANG: 'Utang' }, namaT: n => n, $: () => null, console,
    keTanggal: s => new Date(s + 'T00:00:00'), hariIni: () => '2027-01-02',
    S: { data: { kategori: ambil('KATEGORI_AWAL').map(([nama, tipe]) => ({ nama, tipe })) } } });
  c.dompetBiasa = c.dompetTransfer = () => ambil('DOMPET_AWAL').map(([nama]) => ({ nama, jenis: 'Dompet' }));
  const kode = baca(berkas), awal = kode.indexOf('// ---------- Input cepat ----------'), akhir = kode.indexOf('/** Tombol "⚡ Sering dicatat"');
  if (awal < 0 || akhir < awal) throw Error('Bagian ketik cepat tidak ditemukan di ' + berkas);
  vm.runInContext(kode.slice(awal, akhir) + ';this.KATA = KATA_KATEGORI;', c);
  return c;
}

const c = aplikasi(arg('--kode') || path.join(AKAR, 'web/assets/app-form.js'));
let gagal = 0;
for (const [nama, isi] of Object.entries(KALIMAT)) {
  const daftar = uraikan(isi), meleset = [];
  for (const { kalimat, harap, masuk } of daftar) {
    const h = c.bacaKetikCepat(kalimat, masuk ? c.TIPE.MASUK : undefined);
    if (h.kategori !== harap || !h.jumlah) meleset.push(`"${kalimat}" jadi ${h.kategori || '(kosong)'}, harusnya ${harap || '(kosong)'}`);
  }
  console.log(`${nama}: ${daftar.length - meleset.length} dari ${daftar.length} kalimat benar`);
  meleset.forEach(x => console.log('  ' + x));
  gagal += meleset.length;
}
// Daftar aplikasi dan bot harus sama persis, dan polanya harus bisa dibaca browser lama.
if (!arg('--kode')) {
  const rapi = k => JSON.stringify(k.map(([pola, petunjuk]) => [pola.source, petunjuk]), null, 1).split('\n');
  const b = vm.createContext({ console });
  vm.runInContext(baca(path.join(AKAR, 'bot/Kode.gs')) + ';this.KATA = KATA_KATEGORI; this.cocok = cocokKategori_;', b);
  const web = rapi(c.KATA), bot = rapi(b.KATA), beda = web.findIndex((x, i) => x !== bot[i]);
  if (beda >= 0 || web.length !== bot.length) { gagal++; console.log('Daftar di bot/Kode.gs tidak sama dengan app-form.js, mulai dari: ' + String(web[beda]).slice(0, 120)); }
  else console.log('Daftar aplikasi dan bot sama: ' + c.KATA.length + ' kelompok');
  // Lookbehind membuat seluruh aplikasi gagal dibuka di Safari sebelum 16.4.
  if (web.some(x => /\(\?<[=!]/.test(x))) { gagal++; console.log('Pola memakai lookbehind, tidak didukung Safari lama'); }
  // Kalimat yang sama lewat pencocokan di bot (tanda hubung dan & sudah dibuang di sana).
  const kategori = c.S.data.kategori.filter(k => k.tipe === c.TIPE.KELUAR), semua = Object.values(KALIMAT).flatMap(uraikan).filter(x => !x.masuk);
  const salah = semua.filter(x => { const k = b.cocok(kategori, '', x.kalimat.replace(/\b(beli|bayar|buat|ke|di)\b/g, ' ').replace(/[\d.,]+ ?(rb|ribu|jt|k)?\b/g, ' ')); return (k ? k.nama : '') !== x.harap; });
  console.log(`bot: ${semua.length - salah.length} dari ${semua.length} kalimat sama hasilnya`);
  salah.forEach(x => console.log('  (catatan) "' + x.kalimat + '"'));
}
console.log(gagal ? gagal + ' masalah' : 'Uji kamus lulus');
process.exit(gagal ? 1 : 0);
