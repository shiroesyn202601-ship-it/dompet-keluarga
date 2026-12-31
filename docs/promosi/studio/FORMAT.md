# JSON cerita untuk video

```
node periksa.js contoh/lengkap.json         # periksa dan isi yang kosong
node buat.js contoh/lengkap.json --lembar   # lembar contoh bingkai saja
node buat.js contoh/lengkap.json --bisu     # video tanpa suara tokoh, untuk mengoreksi gambar
node buat.js contoh/lengkap.json            # video lengkap
node uji.js && node uji-gambar.js           # uji
```

Hasilnya masuk ke `hasil/<id>/`: videonya, `lembar.jpg`, `sampul.jpg`, `teks.txt`, `rencana.json` (semua kolom sudah terisi), dan `generate.json` (gambar dan suara yang belum ada).

Semua gambar digambar kode, tanpa biaya. Gemini hanya dipakai untuk suara, dengan kunci gratis. Suara yang sudah pernah dibuat disimpan dan dipakai lagi.

## Yang wajib

- Minimal satu adegan, dan tiap adegan berisi dialog, objek, atau `teks_layar`.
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
| `transisi_keluar` | `sapu-atas` |

## Kalau isinya belum dikenal

| Isian | Yang terjadi |
|---|---|
| Objek atau latar baru | Masuk daftar yang harus digambar; video belum bisa dibuat sampai gambarnya ada |
| Nama objek mirip yang sudah ada, tanpa `ciri` | Ditolak, karena kemungkinan salah ketik |
| Benda biasa yang bicara | Dibuatkan versi hidup |
| Emosi baru | Masuk daftar yang harus digambar; video belum bisa dibuat sampai gambarnya ada |
| Transisi, gerak, musik, atau bunyi baru | Dipakai pengganti, dan pilihannya ditampilkan |
| Kolom tidak dikenal | Diabaikan dan dicatat |

## Benda yang dipegang

Isi `"dipegang": "dinda"` di objeknya. Benda mengikuti tangan tokoh itu, jadi `x` dan `y` tidak perlu diisi.

Suara dari luar layar (`"di_luar_layar": true`) boleh diberi `"dari": "lemari-baju"`; benda itu ikut bergetar saat suaranya terdengar.

## Library

`katalog.json` mencatat objek dan latar yang sudah bisa digambar; gambarnya ada di `stok.js`. Orang dan sweater punya sudut depan, serong, samping, dan belakang dengan 15 emosi. Benda lama baru punya sudut depan. Hadap kiri dicerminkan dari hadap kanan.

Objek baru ditambahkan sebagai fungsi di `stok.js`, lalu dicatat di `katalog.json`. Setelah itu semua cerita bisa memakainya.
