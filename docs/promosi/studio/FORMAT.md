# JSON cerita untuk video

```
node periksa.js contoh/lengkap.json   # periksa, isi yang kosong, buat daftar generate
node uji.js                           # uji pemeriksa, tanpa jaringan
```

Hasilnya masuk ke `hasil/<id>/`: `rencana.json` (semua kolom sudah terisi) dan `generate.json` (gambar dan suara yang belum ada, lengkap dengan perintah gambarnya). Pemeriksa ini tidak memanggil Gemini.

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
| Objek atau latar baru | Masuk daftar generate |
| Nama objek mirip yang sudah ada, tanpa `ciri` | Ditolak, karena kemungkinan salah ketik |
| Benda biasa yang bicara | Dibuatkan versi hidup |
| Emosi baru | Masuk daftar generate |
| Transisi, gerak, musik, atau bunyi baru | Dipakai pengganti, dan pilihannya ditampilkan |
| Kolom tidak dikenal | Diabaikan dan dicatat |

## Library

`katalog.json` mencatat objek dan latar. Yang bertanda `"sumber": "kode"` digambar oleh kode dan baru punya sudut depan. Gambar dari Gemini disimpan di `library/<objek>/<sudut>-<emosi>[-buka].png`; `-buka` berarti mulutnya terbuka saat bicara. Hadap kiri cukup dicerminkan dari hadap kanan.

Satu gambar dari Gemini berisi sampai 6 panel. Panel sisa diisi emosi lain, supaya library cepat lengkap tanpa menambah biaya.
