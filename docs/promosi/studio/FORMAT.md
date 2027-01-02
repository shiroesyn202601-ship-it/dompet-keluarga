# JSON cerita untuk video

Cara termudah: halaman admin, menu **Buat konten**, lalu tempel JSON-nya (`web/studio.html`). Mesin gambar, pemeriksa, dan pustakanya sama dengan perintah di bawah, semuanya di `web/studio/`.

```
node periksa.js ../../../web/studio/contoh.json         # periksa dan isi yang kosong
node buat.js ../../../web/studio/contoh.json --lembar   # lembar contoh bingkai saja
node buat.js ../../../web/studio/contoh.json --bisu     # video tanpa suara tokoh, untuk mengoreksi gambar
node buat.js ../../../web/studio/contoh.json            # video lengkap
node uji.js && node uji-gambar.js && node uji-suara.js && node uji-bot.js && node uji-halaman.js && node uji-galeri-umum.js   # uji
```

Hasilnya masuk ke `hasil/<id>/`: videonya, `lembar.jpg`, `sampul.jpg`, `teks.txt`, `rencana.json` (semua kolom sudah terisi), dan `generate.json` (gambar dan suara yang belum ada).

Semua gambar digambar kode, tanpa biaya. Gemini hanya dipakai untuk suara, dengan kunci gratis. Suara yang sudah pernah dibuat disimpan dan dipakai lagi.

## Yang wajib

- Minimal satu adegan, dan tiap adegan berisi dialog, objek, atau `teks_layar`.
- `teks_layar[].huruf` mengganti huruf satu tulisan, dan `gaya.huruf` mengganti huruf teks dialog di seluruh video. Isinya kode atau nama huruf yang ada di daftar studio, misalnya `"poster"` atau `"Bebas Neue"` (daftarnya di `web/studio/susun.js` dan `huruf.js`). Kosongkan untuk huruf bawaan video.
- Tiap dialog punya `siapa` dan `ucap`.
- Tokoh baru yang bicara dijelaskan di `pemeran`: `jenis` (`orang`, `hewan`, `benda_hidup`) dan sebaiknya `ciri`.

Selain itu boleh kosong. Lihat `contoh/bolong.json` untuk isian paling sedikit dan `contoh/ditolak.json` untuk yang ditolak.

## Kalau kosong

| Kolom | Diisi dengan |
|---|---|
| `judul`, `id` | Kalimat pertama `cerita`, lalu judulnya |
| `latar` | Latar adegan sebelumnya. Adegan pertama: warna polos |
| `emosi` | Ditebak dari `intonasi`. Kalau tidak ketemu: `biasa` |
| `suara` | Suara tokoh itu di video sebelumnya, ditebak dari namanya, atau suara yang belum dipakai |
| `x`, `y`, `sudut`, `hadap` | Dibagi rata, menghadap depan |
| `durasi` | Mengikuti panjang dialog |
| `kecepatan` | 1 (biasa). Dari 0.5 sampai 3; seluruh adegan ikut memadat, dan detik lain di adegan itu ditulis sebelum dipercepat |
| `transisi_keluar` | `sapu-atas` |

## Kalau isinya belum dikenal

| Isian | Yang terjadi |
|---|---|
| Objek atau latar baru | Masuk daftar yang harus digambar; video belum bisa dibuat sampai gambarnya ada |
| Nama objek mirip yang sudah ada, tanpa `ciri` | Ditolak, karena kemungkinan salah ketik |
| Benda biasa yang bicara | Dibuatkan versi hidup |
| Emosi baru | Tokoh dari pustaka memakai emosi terdekat yang gambarnya ada, dan dicatat di daftar isian otomatis. Emosi yang tidak dikenal atau tokoh baru masuk daftar yang harus digambar; video belum bisa dibuat sampai gambarnya ada |
| Transisi, gerak, musik, atau bunyi baru | Dipakai pengganti, dan pilihannya ditampilkan |
| Kolom tidak dikenal | Diabaikan dan dicatat |

## Benda yang dipegang

Isi `"dipegang": "dinda"` di objeknya. Benda mengikuti tangan tokoh itu, jadi `x` dan `y` tidak perlu diisi.

Suara dari luar layar (`"di_luar_layar": true`) boleh diberi `"dari": "lemari-baju"`; benda itu ikut bergetar saat suaranya terdengar.

## Library

`web/studio/katalog.json` mencatat objek dan latar yang sudah bisa digambar. Gaya gambarnya ada tiga dan dipilih di halaman Pustaka (pilihannya disimpan di browser itu): **Datar** (bawaan: warna rata, latar disederhanakan), **Rinci** (bahan, kilap, bayangan, dan latar lengkap), dan **Tahi Lalat** (komik strip: garis tepi tebal, wajah sederhana, latar paling sederhana). Nama, sudut, ekspresi, dan gerakannya sama di semua gaya, jadi JSON cerita tidak perlu diubah. Daftarnya di `gaya.js`. Datar dan Tahi Lalat memakai gambar yang sama dari `gaya-datar/`; garis tepi dan latar sederhananya dibuat `pena.js`, dan wajah komiknya di `gaya-tahilalat/muka.js`. Gambar contoh di pemilihnya dibuat ulang dengan `node docs/promosi/studio/contoh-gaya.js`. Uji satu gaya dengan `GAYA=tahilalat` di depan perintahnya. Ekspresinya bersama di `ekspresi.js`. Kalau menambah tokoh, benda, atau ekspresi, tambahkan di kedua gaya; latar di berkas `latar-*.js` (semuanya di `web/studio/`). Latar tiap tokoh dan hubungannya (rumah, tempat kerja, tempat nongkrong) punya `waktu` siang, sore, dan malam. Orang dan sweater punya sudut depan, serong, samping, dan belakang. Orang punya 30 emosi, hewan dan benda yang bisa bicara 15 (daftarnya di `periksa.js`: `EMOSI_ORANG` khusus orang). Gerakan dasar ada di `gerak.js`, gerakan khusus orang di `gerak-orang.js`; gerakan membawa ekspresinya sendiri selama emosinya `biasa`. Benda lama baru punya sudut depan. Hadap kiri dicerminkan dari hadap kanan.

Objek baru ditambahkan sebagai fungsi di berkas `benda-*.js` yang cocok (alat gambarnya di `benda-alat.js`), lalu dicatat di `web/studio/katalog.json`. Setelah itu semua cerita bisa memakainya.
