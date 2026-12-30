// Dompet Keluarga · Buku Usaha: membuat buku, Beranda usaha, penjualan, belanja, biaya, pesanan, nota, QRIS, pelanggan,
// kasbon, tutup kas, dan laporan untung rugi. Rancangan layar: docs/desain/buku-usaha.html; lapisan data: db.js → Buku Usaha.
// Bagian dari aplikasi (dimuat berurutan di index.html; semua berbagi lingkup global).
//
// Jenis buku (Keluarga / Usaha) dipilih sekali saat buku dibuat dan tidak bisa diganti.

// ---------- Jenis usaha: hanya isian awal (istilah, kategori, isian, tahapan), semuanya bisa diubah ----------
// Disimpan dalam bahasa Indonesia seperti kategori lain; tampilannya diterjemahkan lewat namaT (KAMUS_NAMA).

const BIAYA_UMUM = [['Gaji karyawan', '👷'], ['Listrik & air', '💡'], ['Sewa tempat', '🏠'], ['Ongkir & bensin', '🛵']];
// Jenis pesanan ditulis ringkas: [ikon, nama, langsung selesai?, isian]. Isian dipisah "|"; tanda di ujung nama:
// * wajib · ~ teks panjang · # nomor · @ tanggal · ! tidak tampil di nota · ":" diikuti pilihan (lihat bacaIsian).
const PIL = { rasa: 'Rasa:Cokelat,Vanila,Keju,Red velvet', provider: 'Provider*:Telkomsel,Indosat,XL,Tri,Axis,Smartfren', kurir: 'Kurir:JNE,J&T,SiCepat,AnterAja,Kurir toko' };
const ANTAR = ['🛵', 'Pesan antar', false, 'Alamat kirim*~|Nomor telepon#'];
const JENIS_USAHA = {
  kue: { ikon: '🎂', label: T('Toko kue'), stok: ['Bahan kue', '🥚'], alat: ['Kemasan', '🛍️'], nama: 'Pre-order', waktu: 'Diambil', tahap: ['Dibuat', 'Siap diambil', 'Selesai'],
    jenis: [['🎂', 'Kue ulang tahun', false, `Nama di kue|Umur#|${PIL.rasa}|Ukuran:16 cm,20 cm,24 cm`], ['💐', 'Kue Hari Ibu', false, `Nama ibu*|Kata mutiara~|${PIL.rasa}|Nama pengirim`],
      ['🎓', 'Kue wisuda', false, 'Nama & gelar*|Tanggal wisuda@|Ucapan~'], ['🍪', 'Kue kering', true, 'Jenis kue*:Nastar,Kastengel,Putri salju|Isi toples:250 g,500 g']],
    siap: [['💍', 'Kue pernikahan', false, `Nama pasangan*|Tanggal acara@|Tulisan di kue~|${PIL.rasa}`], ['👶', 'Kue syukuran bayi', false, 'Nama bayi*|Tanggal lahir@|Nama orang tua'], ANTAR] },
  bengkel: { ikon: '🔧', label: T('Bengkel'), stok: ['Sparepart & oli', '🛢️'], alat: ['Alat bengkel', '🔧'], nama: 'Servis', waktu: 'Selesai', tahap: ['Antre', 'Dikerjakan', 'Siap diambil', 'Selesai'],
    jenis: [['🔧', 'Servis kendaraan', false, 'Plat nomor*|Kilometer#|Keluhan~|Catatan montir~!'], ['🛢️', 'Ganti oli', true, 'Plat nomor*|Kilometer#|Jenis oli:Matic,Bebek,Sport'], ['🛞', 'Tambal ban', true, 'Posisi ban:Depan,Belakang']],
    siap: [['⚙️', 'Turun mesin', false, 'Plat nomor*|Kerusakan~|Perkiraan selesai@|Catatan montir~!'], ['🔋', 'Ganti aki', true, 'Plat nomor*|Merek aki']] },
  warung: { ikon: '🏪', label: T('Warung & toko'), stok: ['Belanja stok', '📦'], alat: ['Kemasan', '🛍️'], nama: 'Pre-order', waktu: 'Diambil', tahap: ['Disiapkan', 'Siap diambil', 'Selesai'],
    jenis: [['📋', 'Pre-order', false, '']], siap: [ANTAR, ['🍱', 'Pesanan acara', false, 'Nama acara|Tanggal acara@|Jumlah porsi#|Permintaan khusus~']] },
  pulsa: { ikon: '📱', label: T('Pulsa & tagihan'), stok: ['Isi saldo deposit', '💳'], alat: ['Biaya admin', '🧾'], nama: 'Pesanan', waktu: 'Selesai', tahap: ['Diproses', 'Selesai'],
    jenis: [['📱', 'Pulsa', true, `Nomor telepon*#|${PIL.provider}|Nominal pulsa*:5.000,10.000,20.000,50.000,100.000`], ['🌐', 'Paket data', true, `Nomor telepon*#|${PIL.provider}|Paket`],
      ['💡', 'Token listrik', true, 'Nomor meter*#|Atas nama|Nomor token~'], ['💳', 'Isi e-wallet', true, 'Nomor akun*#|E-wallet*:GoPay,OVO,DANA,ShopeePay|Nominal:20.000,50.000,100.000']],
    siap: [['🚰', 'Tagihan air', true, 'Nomor pelanggan*#|Atas nama|Bulan tagihan'], ['🎮', 'Voucher game', true, 'Nama game*|ID pemain#|Nominal'], ['📺', 'TV & internet', true, 'Nomor pelanggan*#|Atas nama|Bulan tagihan']] },
  online: { ikon: '🛒', label: T('Jualan online'), stok: ['Belanja stok', '📦'], alat: ['Biaya marketplace', '📱'], nama: 'Pesanan', waktu: 'Dikirim', tahap: ['Dikemas', 'Dikirim', 'Selesai'],
    jenis: [['📦', 'Pesanan online', false, `Alamat kirim~|${PIL.kurir}|Nomor resi`]], siap: [['👕', 'Pesanan khusus', false, `Ukuran|Warna|Tulisan atau gambar~|Alamat kirim~|${PIL.kurir}|Nomor resi`]] },
  jasa: { ikon: '✂️', label: T('Jasa'), stok: ['Bahan', '🧵'], alat: ['Alat kerja', '🧰'], nama: 'Pesanan', waktu: 'Selesai', tahap: ['Masuk', 'Dikerjakan', 'Siap diambil', 'Selesai'],
    jenis: [['📋', 'Pesanan jasa', false, 'Permintaan khusus~|Ukuran|Warna']], siap: [['🧵', 'Jahit baju', false, 'Ukuran*|Warna|Model~'], ['🧺', 'Laundry', false, 'Berat (kg)#|Layanan:Cuci kering,Cuci setrika,Setrika saja'],
      ['💇', 'Potong rambut', true, 'Layanan'], ['🔑', 'Sewa barang', false, 'Barang yang disewa*|Tanggal pinjam@|Tanggal kembali@']] },
  lain: { ikon: '➕', label: T('Lainnya||jenis usaha'), stok: ['Belanja stok', '📦'], alat: ['Perlengkapan', '🧰'], nama: 'Pesanan', waktu: 'Selesai', tahap: ['Masuk', 'Dikerjakan', 'Selesai'],
    jenis: [['📋', 'Pesanan', false, '']], siap: [ANTAR, ['🔑', 'Sewa barang', false, 'Barang yang disewa*|Tanggal pinjam@|Tanggal kembali@']] },
};
const BENTUK_TANDA = { '~': 'panjang', '#': 'nomor', '@': 'tanggal' };
function bacaIsian(teks) {
  return teks.split('|').filter(Boolean).map((x, i) => {
    const [depan, pil] = x.split(':'), nama = depan.replace(/[*~#@!]+$/, ''), tanda = depan.slice(nama.length);
    return { id: 'i' + (i + 1), nama, bentuk: pil ? 'pilihan' : BENTUK_TANDA[[...tanda].find(t => BENTUK_TANDA[t])] || 'teks', pil: pil ? pil.split(',') : [], wajib: tanda.includes('*'), nota: !tanda.includes('!') };
  });
}
const jenisDariContoh = ([ikon, nama, langsung, isian], id) => ({ id, ikon, nama, langsung, isian: bacaIsian(isian) });
const TEMPAT_UANG_USAHA = [['Laci kas', '💵'], ['Rekening usaha', '🏦'], ['Saldo QRIS', '📱']];

Object.assign(IKON, {
  jual: '<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/>',
  troli: '<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l2.6 12h11L21 7H6"/>',
  nota: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  orang: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 5a3 3 0 0 1 0 6M19 15a6 6 0 0 1 3 6"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18v2M18 18h2v2h-2z"/>',
  pesanan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8.5 12.5l2.5 2.5 4.5-5"/>',
  rumah: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  riwayat: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  buku: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
  geserNaik: '<path d="m6 15 6-6 6 6"/>',
  geserTurun: '<path d="m6 9 6 6 6-6"/>',
});

// ---------- Bantuan ----------

const U = () => S.data.usaha;
const cfgPesanan = () => U().pesanan;
const sebutan = () => namaT(cfgPesanan().nama);
const sebutanWaktu = () => namaT(cfgPesanan().waktu);
const daftarJenis = () => cfgPesanan().jenis;
/** Jenis pesanan yang bisa dicatat: yang bertahap hanya kalau fitur pesanan dinyalakan. */
const jenisAktif = () => daftarJenis().filter(j => j.langsung || U().fitur.pesanan);
/** Jenis sebuah pesanan seperti saat dicatat; null untuk nota rincian biasa. Yang sudah dihapus dari pengaturan disusun ulang dari catatannya. */
function jenisPesanan(p) {
  if (!p.catat) return p.jenis === 'Nota' ? null : daftarJenis().find(j => j.id === 'j1') || { id: 'j1', nama: cfgPesanan().nama, ikon: '📋', langsung: false, isian: cfgPesanan().isian };
  const c = p.catat, kini = daftarJenis().find(j => j.id === c.j);
  return { id: c.j, nama: c.n || (kini || cfgPesanan()).nama, ikon: c.k || '📋', langsung: p.jenis === 'Nota',
    isian: kini ? kini.isian : Object.keys(c.f || {}).map(id => ({ id, nama: c.f[id][0], bentuk: c.f[id][1], pil: [], wajib: false, nota: !!c.f[id][2] })) };
}
/** Isian yang terisi: [{ id, nama, isi (siap tampil), mentah, bentuk, nota }]. Nama seperti saat dicatat; tampil di nota mengikuti pengaturan sekarang. */
function isianPesanan(p) {
  const j = jenisPesanan(p), def = j ? j.isian : [], f = (p.catat && p.catat.f) || {};
  const ids = def.map(x => x.id).filter(id => p.isian[id]).concat(Object.keys(p.isian).filter(id => !def.some(x => x.id === id)));
  return ids.map(id => {
    const d = def.find(x => x.id === id), lama = cfgPesanan().isian.find(x => x.id === id), c = f[id];
    const nama = c ? c[0] : (!p.catat && lama) || d ? ((!p.catat && lama) || d).nama : '';
    return { id, nama: namaT(nama), mentah: p.isian[id], bentuk: d ? d.bentuk : c ? c[1] : 'teks', nota: d ? d.nota !== false : c ? !!c[2] : true };
  }).filter(x => x.nama).map(x => Object.assign(x, { isi: x.bentuk === 'tanggal' && /^\d{4}-\d{2}-\d{2}$/.test(x.mentah) ? tanggalPendek(x.mentah) : x.bentuk === 'pilihan' ? namaT(x.mentah) : x.mentah }));
}
/** Dua isian pertama dalam satu baris, untuk daftar. */
const ringkasIsian = p => isianPesanan(p).slice(0, 2).map(x => x.isi.replace(/\s+/g, ' ').slice(0, 60)).join(' · ');
/** Yang disimpan bersama pesanan: jenis & nama isiannya saat ini. */
const catatJenis = j => ({ j: j.id, n: j.nama, k: j.ikon, f: Object.fromEntries(j.isian.map(x => [x.id, [x.nama, x.bentuk || 'teks', x.nota === false ? 0 : 1]])) });
const namaTahap = id => { const t = cfgPesanan().tahap.find(x => x.id === id); return t ? namaT(t.nama) : ''; };
const pesananTerbuka = () => U().pesananDaftar.filter(p => p.tahap !== TAHAP_AKHIR).sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));
let PETA_PESANAN = null; // { usaha, peta }: dipakai tiap baris Riwayat, jadi tidak dicari satu per satu
function cariPesanan(id) {
  if (!PETA_PESANAN || PETA_PESANAN.usaha !== U()) PETA_PESANAN = { usaha: U(), peta: new Map(U().pesananDaftar.map(p => [p.id, p])) };
  return PETA_PESANAN.peta.get(id);
}
const samaNama = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const jumlahRincian = a => a.reduce((n, x) => n + (Number(x.h) || 0), 0);
const isiPesanan = p => p.rincian[0].n + (p.rincian.length > 1 ? ' ' + T('+{n} lainnya', { n: p.rincian.length - 1 }) : '');
const sisaPesanan = p => p.total - p.masuk - p.kasbon;
const jamTampil = j => (BAHASA === 'en' ? j : j.replace(':', '.'));
const waktuPesanan = p => tanggalRingkas(p.tanggal) + (p.jam ? ', ' + T('jam {jam}', { jam: jamTampil(p.jam) }) : '');
const inisial = nama => esc((String(nama).trim().split(/\s+/).pop() || '?').charAt(0).toUpperCase());
const uangUsaha = () => dompetBiasa().reduce((a, w) => a + w.saldo, 0);
const pelangganDari = nama => U().pelanggan.find(p => samaNama(p.nama, nama));
const kasbonDari = nama => daftarUtang().find(w => samaNama(w.nama, nama));
const kategoriStok = () => { const s = S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && U().stok.includes(k.nama)); return s.length ? s : S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && k.nama === 'Lainnya'); };
const kategoriBiaya = () => S.data.kategori.filter(k => k.tipe === TIPE.KELUAR && !U().stok.includes(k.nama) && k.nama !== KATEGORI_USAHA.SELISIH);
const laciKas = () => S.data.dompet.find(w => w.nama === U().cara.tunai && w.jenis === JENIS.DOMPET);
const pesananDariTrx = id => { const m = /^(po-[0-9a-f-]{36})-/.exec(String(id)); return m ? m[1] : ''; };

function tanggalRingkas(s) {
  const n = selisihHari(s);
  if (n === 0) return T('Hari ini');
  if (n === 1) return T('Besok');
  return keTanggal(s).toLocaleDateString(LOKAL, { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Nomor WhatsApp untuk tautan wa.me: 0812… / +62812… / 62812… → 62812…; '' kalau tidak wajar. */
function nomorWa(wa) {
  let n = String(wa || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n.length >= 9 && n.length <= 15 ? n : '';
}
const tautanWa = (wa, teks) => 'https://wa.me/' + nomorWa(wa) + (teks ? '?text=' + encodeURIComponent(teks) : '');

/** Pilihan cara bayar: tempat uang yang dipetakan (Tunai, QRIS, Transfer) + tempat uang tambahan buatan pengguna. */
function caraBayar() {
  const c = U().cara, ada = n => dompetBiasa().some(w => w.nama === n);
  const utama = [[T('Tunai'), c.tunai], [T('QRIS'), c.qris], [T('Transfer||cara bayar'), c.transfer]].filter(x => ada(x[1]));
  const lain = dompetBiasa().filter(w => !utama.some(x => x[1] === w.nama)).map(w => [namaT(w.nama), w.nama]);
  return utama.concat(lain);
}
const labelCara = dompet => { const x = caraBayar().find(c => c[1] === dompet); return x ? x[0] : namaT(dompet); };

/** 'jual' | 'belanja' | 'biaya' | 'pribadi' | 'lain': warna kalender, saringan Riwayat, dan ikonnya. */
function jenisTrxUsaha(t) {
  if (t.tipe === TIPE.MASUK) return t.kategori === KATEGORI_USAHA.JUAL ? 'jual' : 'lain';
  if (t.tipe === TIPE.KELUAR) return U().stok.includes(t.kategori) ? 'belanja' : 'biaya';
  return t.dompet === DOMPET_USAHA.PRIBADI || t.dompetTujuan === DOMPET_USAHA.PRIBADI ? 'pribadi' : 'lain';
}
const LABEL_JENIS_TRX = () => ({ jual: T('Penjualan'), belanja: T('Belanja stok'), biaya: T('Biaya||usaha'), pribadi: T('Pribadi') });

/** Judul, ikon, dan keterangan transaksi di buku Usaha (dipanggil infoTrx di app.js). */
function infoTrxUsaha(t) {
  const orang = adalahUtang(t.dompet) && !Object.values(DOMPET_USAHA).includes(t.dompet);
  const gabung = (...a) => a.filter(Boolean).join(' · ');
  if (t.tipe === TIPE.MASUK) {
    const jual = t.kategori === KATEGORI_USAHA.JUAL, p = jual && cariPesanan(pesananDariTrx(t.id)), j = p && p.catat && p.jenis === 'Nota' && jenisPesanan(p);
    if (j) return { judul: namaT(j.nama), ikon: j.ikon, kelas: orang ? '' : 'masuk', tanda: orang ? '' : '+', sub: gabung(ringkasIsian(p), p.pelanggan, orang ? T('Kasbon') : labelCara(t.dompet)) };
    return { judul: namaT(t.kategori), ikon: orang ? '🧾' : ikonKategori(t.kategori, t.tipe), kelas: orang ? '' : 'masuk', tanda: orang ? '' : '+',
      sub: gabung(t.catatan, orang ? T('Kasbon {nama}', { nama: t.dompet }) : t.dompet === DOMPET_USAHA.DP ? T('dari DP') : jual ? labelCara(t.dompet) : namaT(t.dompet)) };
  }
  if (t.tipe === TIPE.KELUAR) {
    return { judul: namaT(t.kategori), ikon: ikonKategori(t.kategori, t.tipe), kelas: 'keluar', tanda: '−',
      sub: gabung(t.catatan, orang ? T('belum dibayar ke {nama}', { nama: t.dompet }) : namaT(t.dompet)) };
  }
  const keOrang = adalahUtang(t.dompetTujuan);
  const x = t.dompetTujuan === DOMPET_USAHA.PRIBADI ? [T('Ambil untuk pribadi'), '👛', 'keluar', '−', t.dompet]
    : t.dompet === DOMPET_USAHA.PRIBADI ? [T('Tambah modal'), '💰', 'masuk', '+', t.dompetTujuan]
    : t.dompet === DOMPET_USAHA.DP ? [T('DP pesanan'), '📋', 'masuk', '+', t.dompetTujuan]
    : orang ? [T('Kasbon dibayar {nama}', { nama: t.dompet }), '🧾', 'masuk', '+', t.dompetTujuan]
    : keOrang ? [T('Bayar ke {nama}', { nama: t.dompetTujuan }), '🚚', 'keluar', '−', t.dompet] : null;
  if (x) return { judul: x[0], ikon: x[1], kelas: x[2], tanda: x[3], sub: gabung(t.catatan, namaT(x[4])) };
  return { judul: T('Pindah uang'), ikon: '🔁', kelas: 'transfer', tanda: '', sub: gabung(`${namaT(t.dompet)} → ${namaT(t.dompetTujuan)}`, t.catatan) };
}

// ---------- Potongan tampilan ----------

const panah = () => `<span class="panah">${svg('maju')}</span>`;
/** Baris daftar. ikon & judul & sub sudah berupa HTML aman; aksi: atribut data-aksi lengkap, kosong = bukan tombol. */
function barisU(ikon, judul, sub, kanan, aksi) {
  const tag = aksi ? 'button' : 'div';
  return `<${tag} ${aksi ? 'type="button" ' + aksi : ''} class="baris"><span class="ikon-bulat">${ikon}</span><span class="isi"><b>${judul}</b>${sub ? `<small>${sub}</small>` : ''}</span>${kanan || ''}</${tag}>`;
}
const angkaKanan = (nilai, ket, kelas = '') => `<span class="kanan-u"><b class="nominal ${kelas}">${nilai}</b>${ket ? `<small>${ket}</small>` : ''}</span>`;
const kepalaU = (judul, kembali, kanan = '') => `<div class="kepala ${kembali ? 'kepala-kembali' : ''}">
  ${kembali ? `<button type="button" class="tombol-ikon" data-aksi="u-tab" data-tab="${kembali}" aria-label="${T('Kembali')}">${svg('kembali')}</button>` : ''}
  <h1>${judul}</h1>${kanan ? `<div class="kepala-kanan">${kanan}</div>` : ''}</div>`;
const tombolIkonU = (ikon, label, aksi) => `<button type="button" class="tombol-ikon" ${aksi} aria-label="${label}">${svg(ikon)}</button>`;
const saklarU = (aksi, judul, ket, nyala) => `<button type="button" class="baris" ${aksi} role="switch" aria-checked="${!!nyala}">
  <span class="isi"><b>${judul}</b>${ket ? `<small>${ket}</small>` : ''}</span><span class="saklar ${nyala ? 'nyala' : ''}" aria-hidden="true"></span></button>`;
const duaSisi = (kiri, kanan, kelas = '') => `<div class="dua-sisi ${kelas}"><span>${kiri}</span><b>${kanan}</b></div>`;

// Form Buku Usaha: isian di F (F.form = nama form). Kolom bertanda data-u="kunci" / "kunci.0.n" langsung masuk ke F saat
// diketik; tombol pilihan (data-aksi="u-set") mengubah F lalu menggambar ulang.
const chipsU = (k, pilihan, nilai) => `<div class="chips chips-lipat">${pilihan.map(([v, l]) =>
  `<button type="button" class="chip ${v === nilai ? 'aktif' : ''}" data-aksi="u-set" data-k="${k}" data-v="${esc(v)}" aria-pressed="${v === nilai}">${l}</button>`).join('')}</div>`;
const isianU = (k, label, nilai, opsi = {}) => `<div class="grup-form"><label class="label" for="u-${k.replace(/\./g, '-')}">${label}</label>
  <input class="field ${opsi.rp ? 'input-rp' : ''}" id="u-${k.replace(/\./g, '-')}" data-u="${k}" ${opsi.rp ? 'inputmode="numeric"' : ''} ${opsi.attr || ''} autocomplete="off"
    maxlength="${opsi.maks || 200}" placeholder="${opsi.contoh || ''}" value="${esc(opsi.rp ? formatAngka(nilai) : nilai)}"></div>`;
/** Satu isian khusus sesuai bentuknya; nilainya di F.isian[id]. */
function isianKhususU(x) {
  const k = 'isian.' + x.id, nilai = F.isian[x.id] || '', id = 'u-isian-' + x.id;
  const label = esc(namaT(x.nama)) + (x.wajib ? ` <span class="tanda-wajib" title="${T('Wajib diisi')}">*</span>` : '');
  if (x.bentuk === 'panjang') return `<div class="grup-form"><label class="label" for="${id}">${label}</label><textarea class="field" id="${id}" data-u="${k}" rows="3" maxlength="500">${esc(nilai)}</textarea></div>`;
  if (x.bentuk !== 'pilihan') return isianU(k, label, nilai, { maks: 120, attr: x.bentuk === 'tanggal' ? 'type="date"' : x.bentuk === 'nomor' ? 'inputmode="tel"' : '' });
  const lain = (F.lain && F.lain[x.id]) || (nilai && !x.pil.includes(nilai));
  const chip = (v, l, aktif) => `<button type="button" class="chip ${aktif ? 'aktif' : ''}" data-aksi="u-pil" data-id="${esc(x.id)}" data-v="${esc(v)}" aria-pressed="${!!aktif}">${l}</button>`;
  return `<div class="grup-form" role="group" aria-label="${esc(namaT(x.nama))}"><span class="label" id="${id}-judul">${label}</span><div class="chips chips-lipat">${x.pil.map(p => chip(p, esc(namaT(p)), !lain && p === nilai)).join('')}${chip('', T('Lainnya||pilihan'), lain)}</div>
    ${lain ? `<input class="field" id="${id}" data-u="${k}" maxlength="120" autocomplete="off" aria-label="${esc(namaT(x.nama))}" placeholder="${T('Ketik sendiri')}" value="${esc(nilai)}">` : ''}</div>`;
}
const jenisForm = () => F.jenis;
/** true kalau semua isian wajib terisi; kalau tidak, yang kosong ditunjukkan. */
function isianLengkap() {
  const x = jenisForm().isian.find(y => y.wajib && !String(F.isian[y.id] || '').trim());
  if (!x) return true;
  toast(T('Isi "{nama}" dulu.', { nama: namaT(x.nama) }), true);
  const el = document.getElementById('u-isian-' + x.id) || document.getElementById('u-isian-' + x.id + '-judul');
  if (el) { el.scrollIntoView({ block: 'center' }); if (el.focus && el.matches('input, textarea')) el.focus(); }
  return false;
}
/** Pilihan jenis di atas form. Di form penjualan ada "Biasa" (cukup nominal, tanpa isian). */
function chipJenisU(aktif, jual) {
  const a = jenisAktif();
  if (jual ? !a.some(j => j.langsung) : a.length < 2) return '';
  const chip = (v, l) => `<button type="button" class="chip ${aktif === v ? 'aktif' : ''}" data-aksi="u-jenis" data-v="${esc(v)}" aria-pressed="${aktif === v}">${l}</button>`;
  return `<div class="chips chips-jenis" role="group" aria-label="${T('Jenis pesanan')}">${a.map(j => chip(j.id, ilus(j.ikon) + ' ' + esc(namaT(j.nama)))).join('')}${jual ? chip('', '🛍️ ' + T('Biasa')) : ''}</div>`;
}
/** Pesanan terakhir pelanggan ini untuk jenis yang sama, untuk "Isi seperti pesanan terakhir". */
const pesananTerakhir = () => (F.nama.trim() ? riwayatPelanggan(F.nama).find(p => { const j = jenisPesanan(p); return j && j.id === jenisForm().id && Object.keys(p.isian).length; }) : null);
const isiLagiU = () => (!F.id && pesananTerakhir() ? `<button type="button" class="tombol-teks isi-lagi" data-aksi="u-isi-lagi">${T('↻ Isi seperti pesanan terakhir {nama}', { nama: esc(F.nama.trim()) })}</button>` : '');
const namaPelangganU = (label, rinci) => isianU('nama', label, F.nama, { maks: 40, attr: 'list="u-daftar-plg"' }) + datalistPelanggan() + (rinci ? `<div id="isi-lagi">${isiLagiU()}</div>` : '');
const jumlahU = (k, nilai, label) => `<label class="input-jumlah"><span>Rp</span><input class="input-rp" id="u-${k}" data-u="${k}" inputmode="numeric" autocomplete="off" placeholder="0"
  aria-label="${label}" value="${formatAngka(nilai)}"></label>`;
const kakiU = (...tombol) => `<div class="aksi-form">${tombol.join('')}</div>`;
const tombolU = (label, aksi, kelas = 'btn-utama') => `<button type="button" class="btn ${kelas}" ${aksi}>${label}</button>`;
const tempatUangU = (k, nilai) => chipsU(k, dompetBiasa().map(w => [w.nama, ilus(w.ikon) + ' ' + esc(namaT(w.nama))]), nilai);

/** Hari ini · Kemarin · tanggal lain. */
function tanggalU() {
  const k = new Date(); k.setDate(k.getDate() - 1);
  const kemarin = tanggalIso(k), lain = F.tanggalLain || ![hariIni(), kemarin].includes(F.tanggal);
  const chip = (v, l, aktif) => `<button type="button" class="chip ${aktif ? 'aktif' : ''}" data-aksi="u-tanggal" data-v="${v}" aria-pressed="${aktif}">${l}</button>`;
  return `<div class="grup-form"><span class="label">${T('Tanggal')}</span><div class="chips">${chip(hariIni(), T('Hari ini'), !lain && F.tanggal === hariIni())}${chip(kemarin, T('Kemarin'), !lain && F.tanggal === kemarin)}${chip('lain', T('Pilih tanggal'), lain)}</div>
    ${lain ? `<input class="field" type="date" data-u="tanggal" aria-label="${T('Tanggal')}" value="${esc(F.tanggal)}">` : ''}</div>`;
}

let FORM_U = null; // { nama form: () => html }, diisi di bawah
function bukaFormU(judul, isian) {
  F = isian;
  bukaSheet(judul, '<div id="form-usaha"></div>');
  gambarFormU();
}
function gambarFormU() {
  const el = $('#form-usaha');
  if (el && F && F.form) el.innerHTML = FORM_U[F.form]();
  geserChipJenis();
}
/** Jenis yang dipilih selalu terlihat walaupun baris chip-nya panjang. */
function geserChipJenis() {
  const baris = $('#form-usaha .chips-jenis'), aktif = baris && baris.querySelector('.aktif');
  if (aktif) baris.scrollLeft = aktif.offsetLeft - baris.offsetLeft - (baris.clientWidth - aktif.offsetWidth) / 2;
}
/** Dompet awal: yang terakhir dipakai di HP ini untuk form yang sama, kalau masih ada. */
function dompetAwalU(form) {
  const simpan = bacaHp('dk_usaha_' + form + '_' + S.data.spreadsheetId), ada = dompetBiasa();
  return (ada.find(w => w.nama === simpan) || ada[0] || { nama: '' }).nama;
}
const ingatDompetU = (form, nama) => tulisHp('dk_usaha_' + form + '_' + S.data.spreadsheetId, nama);

// ---------- Mode buku: warna, menu bawah, halaman yang ada ----------

const INDUK_USAHA = { 'jenis-ubah': 'pesanan-atur', pesanan: 'beranda', 'pesanan-rinci': 'pesanan', 'pesanan-atur': 'lainnya', kasbon: 'beranda', 'kasbon-rinci': 'kasbon', 'pelanggan-rinci': 'pelanggan', qris: 'lainnya', kas: 'beranda', dompet: 'lainnya' };
const TAB_KHUSUS_USAHA = ['pesanan', 'pesanan-rinci', 'pesanan-atur', 'jenis-ubah', 'kasbon', 'kasbon-rinci', 'pelanggan', 'pelanggan-rinci', 'qris', 'kas'];
let modeMenu = ''; // susunan menu bawah yang sedang terpasang; '' = menu buku Keluarga

/** Dipanggil render() sebelum menggambar halaman. */
function siapkanModeBuku() {
  const usaha = bukuUsaha();
  document.body.classList.toggle('buku-usaha', usaha);
  if (usaha && !VIEW_USAHA[S.tab]) S.tab = 'beranda';
  if (!usaha && TAB_KHUSUS_USAHA.includes(S.tab)) S.tab = 'beranda';
  const mode = usaha ? JSON.stringify([U().fitur, cfgPesanan().nama]) : '';
  if (mode === modeMenu) return;
  modeMenu = mode;
  if (usaha) pasangMenuUsaha();
  else terapkanUrutanMenu();
}

function pasangMenuUsaha() {
  const geser = $('#nav-geser');
  if (!geser) return;
  daftarMenu(); // tombol menu Keluarga disimpan dulu sebelum diganti
  const lebar = [...geser.querySelectorAll('.nav-hal > .hanya-lebar')];
  const f = U().fitur;
  const semua = [['beranda', 'rumah', T('Beranda')], ['riwayat', 'riwayat', T('Riwayat')], ['pelanggan', 'orang', T('Pelanggan')], ['laporan', 'laporan', T('Laporan')],
    f.pesanan && ['pesanan', 'pesanan', esc(sebutan())], f.kasbon && ['kasbon', 'tangan', T('Kasbon')], ['qris', 'qr', T('QRIS')], ['lainnya', 'gear', T('Pengaturan')]].filter(Boolean);
  const hal = bagiMenu(semua).map(isi => {
    const el = document.createElement('div');
    el.className = 'nav-hal isi-' + isi.length;
    const tombol = isi.map(([tab, ikon, label]) => `<button type="button" data-aksi="tab" data-tab="${tab}" ${tab === 'lainnya' ? 'class="nav-bawah"' : ''}>${svg(ikon)}${label}</button>`);
    const kiri = Math.ceil(isi.length / 2);
    el.innerHTML = tombol.slice(0, kiri).join('') + '<span class="nav-celah" aria-hidden="true"></span>' + tombol.slice(kiri).join('');
    return el;
  });
  geser.replaceChildren(...hal);
  hal[hal.length - 1].append(...lebar);
  delete geser.dataset.tab;
}

// ---------- Beranda ----------

function viewBerandaUsaha() {
  const d = S.data, u = U(), trx = d.transaksi;
  const masuk = total(trx, TIPE.MASUK), keluar = total(trx, TIPE.KELUAR), untung = masuk - keluar;
  const kini = S.bulan === periodeSekarang();
  const bulan = keTanggal(S.bulan).toLocaleDateString(LOKAL, { month: 'long' });
  const pintasan = [['jual', T('Jual'), 'data-aksi="u-jual"'], ['troli', T('Belanja stok'), 'data-aksi="u-belanja"'], ['nota', T('Biaya||usaha'), 'data-aksi="u-biaya"'],
    u.fitur.kasbon && ['tangan', T('Kasbon'), 'data-aksi="u-tab" data-tab="kasbon"'], u.fitur.pesanan && ['pesanan', esc(sebutan()), 'data-aksi="u-tab" data-tab="pesanan"']].filter(Boolean);
  return `
    <div class="kepala">
      <div class="sapa">
        <span class="avatar-bungkus"><button type="button" class="avatar-tombol" data-aksi="ganti-avatar" aria-label="${T('Ganti avatar')}">${htmlAvatar(d.user)}</button></span>
        <div style="min-width:0"><small>${T('Buku usaha')}</small><h1 class="nama-usaha">${esc(u.nama)}</h1></div>
      </div>
      <div class="kepala-kanan">${pemilihBulan(true)}${tombolIkonU('gear', T('Pengaturan'), 'data-aksi="tab" data-tab="lainnya"')}</div>
    </div>

    <section class="kartu kartu-saldo">
      <div class="atas-saldo">
        <small>${untung < 0 ? T('Rugi {bulan}', { bulan: esc(bulan) }) : T('Untung {bulan}', { bulan: esc(bulan) })}</small>
        <button type="button" class="chip-buku-saldo" data-aksi="buku" aria-label="${T('Ganti buku')}">${svg('buku')}<span>${T('Ganti buku')}</span></button>
      </div>
      <div class="baris-saldo"><div class="besar" data-gulir="untung-usaha" data-nilai="${Math.abs(untung)}">${rpBesar(Math.abs(untung))}</div></div>
      <button type="button" class="ringkas" data-aksi="tab" data-tab="laporan" aria-label="${T('Laporan untung rugi')}">
        <div><span class="panah-bulat masuk" aria-hidden="true">↓</span><span><small>${T('Penjualan')}</small><b>${rp(masuk)}</b></span></div>
        <div><span class="panah-bulat keluar" aria-hidden="true">↑</span><span><small>${T('Belanja & biaya')}</small><b>${rp(keluar)}</b></span></div>
      </button>
      <div class="pil-saldo">
        <button type="button" data-aksi="u-tab" data-tab="dompet">${T('Uang usaha {jumlah}', { jumlah: rp(uangUsaha()) })}</button>
        <button type="button" data-aksi="u-tab" data-tab="qris">${svg('qr')} ${T('QRIS')}</button>
      </div>
    </section>

    <div class="aksi-cepat aksi-usaha" style="--n:${pintasan.length}">${pintasan.map(([ikon, label, aksi]) => `<button type="button" ${aksi}><span class="kotak">${svg(ikon)}</span>${label}</button>`).join('')}</div>

    ${kini ? kartuHariIniUsaha() : ''}
    ${kartuTindakanUsaha()}
    <h2 class="judul-bagian">${T('Catatan terakhir')} ${trx.length ? `<button type="button" data-aksi="tab" data-tab="riwayat">${T('Lihat semua')}</button>` : ''}</h2>
    <section class="kartu" style="padding:4px 18px">${trx.length ? trx.slice(0, 5).map(itemTrx).join('') : kosong('🛍️', T('Belum ada catatan. Ketuk Jual untuk mencatat penjualan pertama.'))}</section>`;
}

const kasHariIni = () => U().tutupKas.find(k => k.tanggal === hariIni());
const teksSelisih = n => (n ? (n < 0 ? T('Kurang {jumlah}', { jumlah: rp(-n) }) : T('Lebih {jumlah}', { jumlah: rp(n) })) : T('Cocok'));

function kartuHariIniUsaha() {
  const jual = S.data.transaksi.filter(t => t.tanggal === hariIni() && jenisTrxUsaha(t) === 'jual');
  const jumlah = total(jual, TIPE.MASUK), per = {};
  jual.forEach(t => {
    const k = t.dompet === DOMPET_USAHA.DP ? T('DP') : adalahUtang(t.dompet) ? T('Kasbon') : labelCara(t.dompet);
    per[k] = (per[k] || 0) + t.jumlah;
  });
  const kas = kasHariIni(), ingat = U().ingatKas && new Date().getHours() >= 20;
  return `<section class="kartu">
    <h3>${T('Penjualan hari ini')}</h3>
    <div class="angka-besar">${rp(jumlah)}</div>
    <p class="ket-u">${[T('{n} penjualan', { n: jual.length }), ...Object.keys(per).map(k => esc(k) + ' ' + rpPendek(per[k]))].join(' · ')}${U().jualKemarin ? `<br>${T('Kemarin {jumlah}', { jumlah: rp(U().jualKemarin) })}` : ''}</p>
    ${!laciKas() ? '' : kas ? `<button type="button" class="tombol-teks" style="padding-left:0" data-aksi="u-tab" data-tab="kas">${T('Kas sudah ditutup')} · ${teksSelisih(kas.selisih)}</button>`
      : `<button type="button" class="${ingat ? 'btn btn-utama' : 'tombol-tambah'}" style="width:100%;margin-top:12px" data-aksi="u-tutup-kas">${T('Tutup kas hari ini')}</button>`}
  </section>`;
}

/** Pesanan, kasbon, utang pemasok, dan biaya rutin yang perlu diurus. */
function kartuTindakanUsaha() {
  const u = U(), baris = [];
  const buka = u.fitur.pesanan ? pesananTerbuka() : [];
  if (buka.length) {
    const telat = selisihHari(buka[0].tanggal) < 0;
    baris.push(barisU('📋', T('{n} {pesanan} belum selesai', { n: buka.length, pesanan: esc(sebutan().toLowerCase()) }),
      `<span class="${telat ? 'terlambat' : ''}">${telat ? T('Terlambat') : T('Terdekat')}: ${esc(waktuPesanan(buka[0]))} · ${esc(buka[0].pelanggan)}</span>`, panah(), 'data-aksi="u-tab" data-tab="pesanan"'));
  }
  if (u.fitur.kasbon) {
    daftarUtang().filter(w => w.saldo && w.tenggat && selisihHari(w.tenggat) <= 7).sort((a, b) => a.tenggat.localeCompare(b.tenggat)).slice(0, 5).forEach(w => {
      baris.push(barisU(ilus(w.ikon), w.saldo > 0 ? T('Kasbon {nama}', { nama: esc(w.nama) }) : T('Bayar ke {nama}', { nama: esc(w.nama) }),
        `<span class="${selisihHari(w.tenggat) <= 0 ? 'terlambat' : ''}">${esc(labelJatuhTempo(w.tenggat))}</span>`, angkaKanan(rp(Math.abs(w.saldo))), `data-aksi="u-orang" data-nama="${esc(w.nama)}"`));
    });
  }
  const dibayar = tertunda().map(t => t.dariRutin).filter(Boolean);
  daftarRutin().filter(r => selisihHari(r.berikutnya) <= 7 && !dibayar.includes(r.id)).forEach(r => {
    baris.push(barisU(ilus(ikonRutin(r)), esc(namaT(r.nama)), `<span class="${selisihHari(r.berikutnya) < 0 ? 'terlambat' : ''}">${esc(labelJatuhTempo(r.berikutnya))}</span>`, angkaKanan(rp(r.jumlah)), `data-aksi="bayar-rutin" data-id="${esc(r.id)}"`));
  });
  return baris.length ? `<h2 class="judul-bagian">${T('Perlu ditindak')}</h2><section class="kartu" style="padding:4px 16px">${baris.join('')}</section>` : '';
}

// ---------- Tombol ＋ ----------

function bukaCatatUsaha() {
  if (terkunciBayar()) return bukaFormBayar();
  const stok = kategoriStok()[0], deposit = U().jenis === 'pulsa' && stok;
  bukaSheet(T('Catat apa?'), `
    <div class="ubin-jenis">${jenisAktif().map(j => `<button type="button" data-aksi="u-jenis" data-v="${esc(j.id)}"><span>${ilus(j.ikon)}</span><b>${esc(namaT(j.nama))}</b><small>${j.langsung ? T('Langsung selesai') : esc(sebutan())}</small></button>`).join('')}
      ${daftarJenis().length < MAKS_JENIS ? `<button type="button" data-aksi="u-jenis-baru"><span>${ilus('➕')}</span><b>${T('Jenis baru')}</b></button>` : ''}</div>
    ${barisU('🛍️', T('Penjualan biasa'), T('Cukup nominal, tanpa isian'), panah(), 'data-aksi="u-jual" data-biasa="1"')}
    ${barisU('📦', deposit ? esc(namaT(stok.nama)) : T('Belanja stok'), deposit ? T('Modal untuk menjual pulsa dan tagihan') : T('Barang atau bahan untuk dijual lagi'), panah(), 'data-aksi="u-belanja"')}
    ${barisU('🧾', T('Biaya usaha'), T('Listrik, gaji, sewa, ongkir'), panah(), 'data-aksi="u-biaya"')}
    ${barisU('👛', T('Ambil untuk pribadi'), T('Uang usaha dipakai untuk keluarga'), panah(), 'data-aksi="u-ambil"')}
    ${barisU('💰', T('Tambah modal'), T('Uang pribadi masuk ke usaha'), panah(), 'data-aksi="u-modal"')}
    ${barisU('🔁', T('Pindah uang'), T('Mis. dari laci kas ke rekening'), panah(), 'data-aksi="cepat-transfer"')}`);
}

/** Menyimpan transaksi biasa dari form usaha; tanpa sinyal masuk antrean seperti di buku Keluarga. */
function simpanTrxU(el, t, pesan, setelah) {
  const form = F, data = Object.assign({ catatan: '', dompetTujuan: '', kategori: '', idBaru: form.idBaru || (form.idBaru = crypto.randomUUID()) }, t);
  if (S.offline || !navigator.onLine) { simpanTertunda(data); if (setelah) setelah(); return; }
  kirim(el, 'simpanTransaksi', [data], pesan, e => e.jaringan && simpanTertunda(data)).then(ok => { if (ok && setelah) setelah(); });
}

FORM_U = {};

// ---------- Penjualan ----------

function bukaJual(cara, awal) {
  if (terkunciBayar()) return bukaFormBayar();
  const ada = caraBayar();
  bukaFormU(T('Penjualan'), Object.assign({ form: 'jual', mode: 'nominal', jumlah: 0, cara: cara || (ada[0] || [])[1] || '', nama: '', wa: '', tenggat: '', catatan: '', tanggal: hariIni(),
    rincian: [{ n: '', h: 0, j: 0 }] }, awal));
  if (F.mode === 'nominal') setTimeout(() => $('#u-jumlah') && $('#u-jumlah').focus(), 250);
}

const datalistPelanggan = () => `<datalist id="u-daftar-plg">${U().pelanggan.map(p => `<option value="${esc(p.nama)}">`).join('')}</datalist>`;
const pilihCaraU = (kasbon = U().fitur.kasbon) => `<span class="label">${T('Dibayar dengan')}</span>${chipsU('cara', caraBayar().map(([l, v]) => [v, esc(l)]).concat(kasbon ? [['kasbon', T('Kasbon')]] : []), F.cara)}`;
const janjiBayarU = () => isianU('tenggat', T('Janji bayar tanggal (opsional)'), F.tenggat, { attr: 'type="date"' });

FORM_U.jual = () => `${chipJenisU('', true)}
  <div class="segmen">${[['nominal', T('Nominal')], ['rincian', T('Rincian')]].map(([v, l]) => `<button type="button" class="${F.mode === v ? 'aktif' : ''}" data-aksi="u-set" data-k="mode" data-v="${v}">${l}</button>`).join('')}</div>
  ${F.mode === 'nominal' ? jumlahU('jumlah', F.jumlah, T('Nominal penjualan'))
    : `<p class="info-kecil" style="text-align:left;margin:0 0 10px">${T('Barang dan jasa dalam satu nota, tinggal diketik.')}</p>${rincianU()}<div class="kotak-info" id="total-rincian">${totalRincianU()}</div>`}
  ${pilihCaraU()}
  ${F.cara === 'kasbon' || F.mode === 'rincian' ? isianU('nama', F.cara === 'kasbon' ? T('Nama pelanggan') : T('Nama pelanggan (opsional)'), F.nama, { maks: 40, attr: 'list="u-daftar-plg"' }) + datalistPelanggan() : ''}
  ${F.cara === 'kasbon' ? janjiBayarU() + `<p class="kotak-info">${T('Dihitung sebagai penjualan sekarang. Uangnya masuk kas setelah dibayar.')}</p>` : ''}
  ${F.mode === 'nominal' ? isianU('catatan', T('Catatan (opsional)'), F.catatan, { contoh: T('mis. pesanan arisan') }) : ''}
  ${tanggalU()}
  ${F.mode === 'nominal' ? kakiU(tombolU(T('Simpan & lagi'), 'data-aksi="u-simpan-jual" data-lagi="1"', 'btn-kedua'), tombolU(T('Simpan'), 'data-aksi="u-simpan-jual"'))
    : kakiU(tombolU(T('Simpan & buat nota'), 'data-aksi="u-simpan-nota"'))}`;

// Jenis yang langsung selesai (mis. pulsa): isian + harga jual, sekali simpan, tanpa tahapan & DP.
function bukaLangsung(j, awal) {
  if (terkunciBayar()) return bukaFormBayar();
  bukaFormU(T('Penjualan'), Object.assign({ form: 'langsung', jenis: j, isian: {}, nama: '', wa: '', jumlah: 0, cara: (caraBayar()[0] || [])[1] || '', tenggat: '', tanggal: hariIni() }, awal));
}
/** Penjualan berisian yang ditolak saat dikirim dari antrean offline: form dibuka lagi dengan isi yang sama. */
function ulangLangsung(x) {
  const c = x.catat, j = daftarJenis().find(y => y.id === c.j) || jenisPesanan({ catat: c, jenis: 'Nota', isian: x.isian });
  bukaLangsung(j, { isian: Object.assign({}, x.isian), nama: x.pelanggan, jumlah: jumlahRincian(x.rincian), cara: x.kasbon ? 'kasbon' : x.dompet, tenggat: x.tenggat, tanggal: x.tanggal, idNota: x.idBaru });
}
FORM_U.langsung = () => `${chipJenisU(F.jenis.id, true)}
  ${F.jenis.isian.map(isianKhususU).join('')}
  ${namaPelangganU(F.cara === 'kasbon' ? T('Nama pelanggan') : T('Nama pelanggan (opsional)'), true)}
  <span class="label">${T('Harga jual')}</span>${jumlahU('jumlah', F.jumlah, T('Harga jual'))}
  ${pilihCaraU()}
  ${F.cara === 'kasbon' ? janjiBayarU() : ''}
  ${tanggalU()}
  ${kakiU(tombolU(T('Simpan & lagi'), 'data-aksi="u-simpan-langsung" data-lagi="1"', 'btn-kedua'), tombolU(T('Simpan'), 'data-aksi="u-simpan-langsung"'))}`;

FORM_U.ubahIsian = () => `${F.jenis.isian.map(isianKhususU).join('')}${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-isian"'))}`;

/** Baris barang & jasa yang diketik, dipakai nota penjualan dan pesanan (F.rincian). */
function rincianU() {
  return `<div class="rincian-u">${F.rincian.map((x, i) => `<div class="satu-rincian">
      <label><small>${x.j ? T('Jasa') : T('Barang')}</small><input class="field" data-u="rincian.${i}.n" maxlength="60" autocomplete="off" placeholder="${x.j ? T('mis. ongkos pasang') : T('Nama barang')}" value="${esc(x.n)}"></label>
      <label><small>${T('Harga')}</small><input class="field input-rp" data-u="rincian.${i}.h" inputmode="numeric" autocomplete="off" placeholder="0" value="${formatAngka(x.h)}"></label>
      <button type="button" data-aksi="u-hapus-rincian" data-i="${i}" aria-label="${T('Hapus baris')}" ${F.rincian.length < 2 ? 'disabled' : ''}>${svg('tutup')}</button></div>`).join('')}</div>
    <div class="dua-kolom" style="margin:10px 0 14px"><button type="button" class="tombol-tambah" data-aksi="u-tambah-rincian" data-j="0">${T('＋ Barang')}</button><button type="button" class="tombol-tambah" data-aksi="u-tambah-rincian" data-j="1">${T('＋ Jasa / ongkir')}</button></div>`;
}
function totalRincianU() {
  const t = jumlahRincian(F.rincian);
  if (F.form !== 'pesanan') return duaSisi(T('Total'), rp(t));
  const masuk = F.id ? F.masuk : Number(F.dp) || 0;
  return duaSisi(T('Total'), rp(t)) + (masuk > t ? `<b class="terlambat">${T('DP melebihi total')}</b>` : duaSisi(T('Sisa bayar'), rp(t - masuk)));
}
/** Rincian yang terisi; null (dengan pesan) kalau ada baris yang belum lengkap. */
function rincianSiap() {
  const a = F.rincian.map(x => ({ n: String(x.n).trim(), h: Number(x.h) || 0, j: x.j })).filter(x => x.n || x.h);
  if (a.length && a.every(x => x.n && x.h)) return a;
  toast(T('Lengkapi nama dan harga tiap rincian.'), true);
  return null;
}

// ---------- Belanja stok, biaya, pribadi, modal ----------

function bukaBelanja(awal) {
  if (terkunciBayar()) return bukaFormBayar();
  bukaFormU(T('Belanja stok'), Object.assign({ form: 'belanja', jumlah: 0, nama: '', kategori: (kategoriStok()[0] || {}).nama || 'Lainnya', cara: dompetAwalU('belanja'), tenggat: '', tanggal: hariIni() }, awal));
}
FORM_U.belanja = () => `
  ${jumlahU('jumlah', F.jumlah, T('Nominal belanja'))}
  <button type="button" class="tombol-tambah" style="margin:-6px 0 16px" data-aksi="cepat-struk">${T('📷 Foto nota belanja')}</button>
  ${isianU('nama', F.cara === 'utang' ? T('Beli dari') : T('Beli dari (opsional)'), F.nama, { maks: 40, contoh: T('mis. Agen Jaya'), attr: 'list="u-daftar-pemasok"' })}
  <datalist id="u-daftar-pemasok">${daftarUtang().filter(w => !pelangganDari(w.nama)).map(w => `<option value="${esc(w.nama)}">`).join('')}</datalist>
  ${kategoriStok().length > 1 ? `<span class="label">${T('Kategori')}</span>${chipsU('kategori', kategoriStok().map(k => [k.nama, ilus(k.ikon) + ' ' + esc(namaT(k.nama))]), F.kategori)}` : ''}
  <span class="label">${T('Dibayar dari')}</span>${chipsU('cara', dompetBiasa().map(w => [w.nama, ilus(w.ikon) + ' ' + esc(namaT(w.nama))]).concat(U().fitur.kasbon ? [['utang', T('Belum dibayar')]] : []), F.cara)}
  ${F.cara === 'utang' ? isianU('tenggat', T('Jatuh tempo (opsional)'), F.tenggat, { attr: 'type="date"' }) + `<p class="kotak-info">${T('Masuk ke Kasbon → Pemasok sampai dibayar.')}</p>` : ''}
  ${tanggalU()}${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-belanja"'))}`;

function bukaBiaya() {
  if (terkunciBayar()) return bukaFormBayar();
  bukaFormU(T('Biaya usaha'), { form: 'biaya', jumlah: 0, kategori: '', cara: dompetAwalU('biaya'), catatan: '', ulang: false, tanggal: hariIni() });
  setTimeout(() => $('#u-jumlah') && $('#u-jumlah').focus(), 250);
}
FORM_U.biaya = () => `
  ${jumlahU('jumlah', F.jumlah, T('Nominal biaya'))}
  <span class="label">${T('Untuk apa')}</span>${chipsU('kategori', kategoriBiaya().map(k => [k.nama, ilus(k.ikon) + ' ' + esc(namaT(k.nama))]), F.kategori)}
  <span class="label">${T('Dibayar dari')}</span>${tempatUangU('cara', F.cara)}
  ${isianU('catatan', T('Catatan (opsional)'), F.catatan)}
  ${tanggalU()}
  ${saklarU('data-aksi="u-saklar" data-k="ulang"', T('Ulangi tiap bulan'), T('Diingatkan menjelang tanggalnya'), F.ulang)}
  ${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-biaya"'))}`;

/** Buku Keluarga milik akun ini yang masih ada, untuk "Catat juga di buku Keluarga". */
const bukuKeluarga = () => (S.data.buku || []).filter(b => b.jenis !== JENIS_BUKU.USAHA && !/(^| - )deleted$/i.test(b.nama));

function bukaAmbil() {
  if (terkunciBayar()) return bukaFormBayar();
  const kel = bukuKeluarga();
  bukaFormU(T('Ambil untuk pribadi'), { form: 'ambil', jumlah: 0, cara: dompetAwalU('ambil'), ke: !!kel.length, buku: kel.length ? kel[0].id : '', dompetKel: null, tujuan: '', tanggal: hariIni() });
  if (kel.length) muatDompetKeluarga();
}
async function muatDompetKeluarga() {
  const form = F, buku = F.buku;
  form.dompetKel = null;
  gambarFormU();
  try {
    const x = await api('isiBukuLain', buku);
    if (F !== form || form.buku !== buku) return;
    form.dompetKel = x.usaha ? [] : x.dompet;
    form.tujuan = (form.dompetKel[0] || {}).nama || '';
  } catch (e) {
    if (F !== form) return;
    form.dompetKel = [];
    form.galatKel = true;
  }
  gambarFormU();
}
FORM_U.ambil = () => {
  const kel = bukuKeluarga(), b = kel.find(x => x.id === F.buku), pos = U().posisi[S.bulan] || { ambil: 0 };
  const untung = total(S.data.transaksi, TIPE.MASUK) - total(S.data.transaksi, TIPE.KELUAR);
  return `
  ${jumlahU('jumlah', F.jumlah, T('Nominal yang diambil'))}
  <span class="label">${T('Diambil dari')}</span>${tempatUangU('cara', F.cara)}
  ${kel.length ? saklarU('data-aksi="u-saklar" data-k="ke"', T('Catat juga di buku {nama}', { nama: esc(namaT(b ? b.nama : '')) }), T('Sebagai pemasukan kategori Usaha'), F.ke) : ''}
  ${F.ke && kel.length ? `${kel.length > 1 ? `<span class="label">${T('Buku')}</span>${chipsU('buku', kel.map(x => [x.id, '📒 ' + esc(namaT(x.nama))]), F.buku)}` : ''}
    <span class="label">${T('Masuk ke dompet')}</span>${F.dompetKel === null ? `<p class="info-kecil" style="text-align:left">${T('Memuat dompet…')}</p>`
      : F.dompetKel.length ? chipsU('tujuan', F.dompetKel.map(w => [w.nama, ilus(w.ikon) + ' ' + esc(namaT(w.nama))]), F.tujuan)
      : `<p class="info-kecil" style="text-align:left">${T('Buku itu tidak bisa dibuka sekarang. Matikan pilihan di atas untuk tetap mencatat di buku usaha.')}</p>`}` : ''}
  ${tanggalU()}
  <p class="kotak-info">${untung > 0 ? T('Bulan ini sudah diambil <b>{ambil}</b> dari untung <b>{untung}</b>.', { ambil: rp(pos.ambil), untung: rp(untung) }) : T('Bulan ini belum ada untung. Yang sudah diambil <b>{ambil}</b>.', { ambil: rp(pos.ambil) })} ${T('Tidak mengurangi untung.')}</p>
  ${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-ambil"'))}`;
};

FORM_U.modal = () => `
  ${jumlahU('jumlah', F.jumlah, T('Nominal modal'))}
  <span class="label">${T('Masuk ke')}</span>${tempatUangU('cara', F.cara)}
  ${isianU('catatan', T('Catatan (opsional)'), F.catatan)}
  ${tanggalU()}
  <p class="kotak-info">${T('Modal menambah uang usaha, tetapi tidak dihitung sebagai penjualan atau untung.')}</p>
  ${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-modal"'))}`;

// ---------- Pesanan ----------

const pesananTampil = () => U().pesananDaftar.filter(p => p.jenis !== 'Nota' || p.catat);
function viewPesanan() {
  const buka = pesananTerbuka(), tahap = cfgPesanan().tahap, uang = k => buka.reduce((a, p) => a + p[k], 0);
  const jenis = daftarJenis(), bertahap = buka.length || jenis.some(j => !j.langsung);
  return kepalaU(esc(sebutan()), 'beranda', tombolIkonU('gear', T('Atur pesanan'), 'data-aksi="u-atur-pesanan"') + tombolIkonU('plus', T('Tambah {pesanan}', { pesanan: esc(sebutan()) }), 'data-aksi="u-pesanan-baru"')) + `
    ${bertahap ? `<section class="kartu"><p class="ket-u">${T('{n} belum selesai', { n: buka.length })}</p><div class="angka-besar">${rp(uang('total'))}</div>
      <p class="ket-u">${T('DP masuk {dp} · sisa {sisa}', { dp: rp(uang('masuk')), sisa: rp(uang('total') - uang('masuk')) })}</p></section>` : ''}
    <input class="cari" id="cari-pes" type="search" value="${esc(S.cariPes || '')}" aria-label="${T('Cari nama atau isi pesanan')}" placeholder="${T('Cari nama atau isi pesanan')}">
    ${jenis.length > 1 ? `<div class="chips">${[{ id: '', nama: '' }].concat(jenis).map(j => `<button type="button" class="chip ${(S.jenisPesanan || '') === j.id ? 'aktif' : ''}" data-aksi="u-saring-jenis" data-v="${esc(j.id)}" aria-pressed="${(S.jenisPesanan || '') === j.id}">${j.id ? ilus(j.ikon) + ' ' + esc(namaT(j.nama)) : T('Semua')}</button>`).join('')}</div>` : ''}
    <div id="hasil-pes">${daftarPesananHtml()}</div>
    <button type="button" class="tombol-tambah" data-aksi="u-pesanan-baru">＋ ${T('Tambah {pesanan}', { pesanan: esc(sebutan()) })}</button>`;
}
const rapiCari = s => String(s).toLowerCase().replace(/[\s-]/g, '');
/** Tanpa pencarian: per tahap. Saat mencari: semua tahap sekaligus, terbaru dulu. */
function daftarPesananHtml() {
  const tahap = cfgPesanan().tahap, q = rapiCari(S.cariPes || ''), saring = daftarJenis().some(j => j.id === S.jenisPesanan) ? S.jenisPesanan : '';
  const semua = pesananTampil().filter(p => !saring || (jenisPesanan(p) || {}).id === saring);
  const adaTahap = semua.some(p => p.tahap !== TAHAP_AKHIR) || daftarJenis().some(j => !j.langsung && (!saring || j.id === saring));
  const pilih = !adaTahap ? TAHAP_AKHIR : tahap.some(t => t.id === S.tahapPesanan) ? S.tahapPesanan : tahap[0].id;
  const akhir = q || pilih === TAHAP_AKHIR;
  const tgl = p => (akhir ? p.selesai || p.tanggal : p.tanggal);
  const cocok = p => [p.pelanggan, isiPesanan(p), ...isianPesanan(p).map(x => x.isi), (pelangganDari(p.pelanggan) || {}).wa || ''].some(t => rapiCari(t).includes(q));
  const daftar = semua.filter(p => (q ? cocok(p) : p.tahap === pilih)).sort((a, b) => (akhir ? tgl(b).localeCompare(tgl(a)) || b.dibuat.localeCompare(a.dibuat) : (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam))).slice(0, 200);
  const hari = [...new Set(daftar.map(tgl))];
  return `${q || !adaTahap ? '' : `<div class="chips chips-lipat">${tahap.map(t => `<button type="button" class="chip ${t.id === pilih ? 'aktif' : ''}" data-aksi="u-pilih-tahap" data-v="${esc(t.id)}" aria-pressed="${t.id === pilih}">${esc(namaT(t.nama))} (${semua.filter(p => p.tahap === t.id).length})</button>`).join('')}</div>`}
    ${hari.map(h => `<div class="grup-tanggal"><span class="${!akhir && selisihHari(h) < 0 ? 'terlambat' : ''}">${akhir ? esc(tanggalRingkas(h)) : esc(sebutanWaktu()) + ' ' + esc(tanggalRingkas(h).toLowerCase())}</span></div>
      <section class="kartu" style="padding:4px 16px">${daftar.filter(p => tgl(p) === h).map(p => itemPesanan(p, q)).join('')}</section>`).join('') || `<section class="kartu">${kosong('📋', q ? T('Tidak ditemukan.') : semua.length ? T('Belum ada di tahap ini.') : T('Belum ada pesanan. Ketuk ＋ untuk mencatat yang pertama.'))}</section>`}`;
}

const statusBayar = p => (p.kasbon ? T('kasbon {jumlah}', { jumlah: rp(p.kasbon) }) : !sisaPesanan(p) ? T('Lunas') : p.masuk ? T('sisa {jumlah}', { jumlah: rp(sisaPesanan(p)) }) : T('Belum bayar'));
function itemPesanan(p, denganTahap) {
  const j = jenisPesanan(p), isi = ringkasIsian(p), nama = p.pelanggan || (j ? namaT(j.nama) : T('Tanpa nama'));
  const judul = isiPesanan(p) !== nama ? isiPesanan(p) : '';
  return `<button type="button" class="baris" data-aksi="u-pesanan" data-id="${esc(p.id)}"><span class="ikon-bulat">${ilus(j ? j.ikon : '🧾')}</span>
    <span class="isi"><b>${esc(nama)}</b>${judul ? `<small>${esc(judul)}</small>` : ''}${isi || p.jam ? `<small>${[isi && esc(isi), p.jam && esc(T('jam {jam}', { jam: jamTampil(p.jam) }))].filter(Boolean).join(' · ')}</small>` : ''}</span>
    ${angkaKanan(rp(p.total), denganTahap ? esc(namaTahap(p.tahap)) : esc(statusBayar(p)))}</button>`;
}

/** Tabel rincian barang/jasa + total. */
const tabelRincian = (rincian, bawah) => `<table class="tabel-u"><tbody>${rincian.map(x => `<tr><th scope="row">${esc(x.n)}${x.j ? ` <span class="lencana-jasa">${T('Jasa')}</span>` : ''}</th><td>${rp(x.h)}</td></tr>`).join('')}${bawah.map(([l, v, k]) => `<tr class="${k || ''}"><th scope="row">${l}</th><td>${rp(v)}</td></tr>`).join('')}</tbody></table>`;

function viewPesananRinci() {
  const p = cariPesanan(S.pesananId);
  if (!p) return kepalaU(esc(sebutan()), 'pesanan') + `<section class="kartu">${kosong('🔍', T('Pesanan ini sudah dihapus.'))}</section>`;
  const tahap = cfgPesanan().tahap, ke = tahap.findIndex(t => t.id === p.tahap), nota = p.jenis === 'Nota', selesai = p.tahap === TAHAP_AKHIR, sisa = sisaPesanan(p);
  const berikut = tahap[ke + 1];
  const isian = isianPesanan(p), jenis = jenisPesanan(p);
  const asal = S.asalPesanan || 'pesanan';
  return kepalaU(esc(p.pelanggan || (jenis ? namaT(jenis.nama) : T('Nota'))), asal, pelangganDari(p.pelanggan) && asal !== 'pelanggan-rinci' ? tombolIkonU('orang', T('Data pelanggan'), `data-aksi="u-pelanggan" data-nama="${esc(p.pelanggan)}"`) : '') + `
    <section class="kartu">${jenis ? `<p class="ket-u jenis-u">${ilus(jenis.ikon)} ${esc(namaT(jenis.nama))}</p>` : ''}<b class="judul-u">${esc(isiPesanan(p))}</b>
      <p class="ket-u">${nota ? T('Nota') + ' · ' + esc(tanggalPendek(p.tanggal)) : esc(sebutanWaktu()) + ' ' + esc(keTanggal(p.tanggal).toLocaleDateString(LOKAL, { weekday: 'long', day: 'numeric', month: 'long' })) + (p.jam ? ', ' + esc(T('jam {jam}', { jam: jamTampil(p.jam) })) : '')}</p>
      ${nota ? '' : `<ol class="langkah-u" style="--n:${tahap.length}">${tahap.map((t, i) => `<li class="${i <= ke ? 'sudah' : ''}" ${i === ke ? 'aria-current="step"' : ''}>${esc(namaT(t.nama))}</li>`).join('')}</ol>`}
      ${isian.length ? `<dl class="isian-u">${isian.map(x => `<dt>${esc(x.nama)}</dt><dd>${esc(x.isi)}${['nomor', 'panjang'].includes(x.bentuk) ? ` <button type="button" class="tombol-teks salin-u" data-aksi="u-salin" data-v="${esc(x.mentah)}" data-nama="${esc(x.nama)}">${T('Salin')}</button>` : ''}</dd>`).join('')}</dl>` : ''}
    </section>
    <section class="kartu"><h3>${T('Rincian')}</h3>
      ${tabelRincian(p.rincian, [[T('Total'), p.total, 'jml'], [T('Sudah dibayar'), p.masuk], ...(p.kasbon ? [[T('Jadi kasbon'), p.kasbon]] : []), ...(sisa ? [[T('Sisa bayar'), sisa, 'jml']] : [])])}
    </section>
    ${selesai ? `<p class="kotak-info">${T('Sudah selesai dan tercatat sebagai penjualan {jumlah}.', { jumlah: rp(p.total) })}</p>`
      : `<button type="button" class="btn btn-utama penuh-u" data-aksi="u-tahap" data-id="${esc(p.id)}" data-tahap="${esc(berikut.id)}">${berikut.id !== TAHAP_AKHIR ? T('Ubah ke "{tahap}"', { tahap: esc(namaT(berikut.nama)) }) : sisa ? T('Terima {jumlah} & selesaikan', { jumlah: rp(sisa) }) : T('Selesaikan')}</button>`}
    <button type="button" class="btn btn-kedua penuh-u" data-aksi="u-kirim-nota" data-id="${esc(p.id)}">${sisa && U().qris ? T('Kirim nota & QRIS') : T('Kirim nota')}</button>
    ${!selesai && sisa ? `<button type="button" class="tombol-tambah" data-aksi="u-bayar-pesanan" data-id="${esc(p.id)}">${T('＋ Catat pembayaran')}</button>` : ''}
    <div class="aksi-teks">
      ${!selesai && ke > 0 ? `<button type="button" class="tombol-teks" data-aksi="u-tahap" data-id="${esc(p.id)}" data-tahap="${esc(tahap[ke - 1].id)}">${T('Mundur ke "{tahap}"', { tahap: esc(namaT(tahap[ke - 1].nama)) })}</button>` : ''}
      ${!selesai ? `<button type="button" class="tombol-teks" data-aksi="u-ubah-pesanan" data-id="${esc(p.id)}">${T('Ubah')}</button>` : ''}
      ${selesai && jenis && jenis.isian.length ? `<button type="button" class="tombol-teks" data-aksi="u-ubah-isian" data-id="${esc(p.id)}">${T('Ubah isian')}</button>` : ''}
      ${selesai && !nota ? `<button type="button" class="tombol-teks" data-aksi="u-batal-selesai" data-id="${esc(p.id)}">${T('Batalkan selesai')}</button>` : ''}
      <button type="button" class="tombol-teks bahaya" data-aksi="u-hapus-pesanan" data-id="${esc(p.id)}">${T('Hapus')}</button>
    </div>`;
}

/** Nama barang pertama ikut nama jenisnya, kecuali jenis umum yang namanya sama dengan sebutan pesanan. */
const barangAwal = j => (j.nama === cfgPesanan().nama || /^Pesanan/.test(j.nama) ? '' : namaT(j.nama));

/** p: pesanan yang diubah; plg: pelanggan yang sudah dikenal (isian pertamanya, mis. plat nomor, ikut terisi). */
function bukaFormPesanan(p, plg, jenis) {
  if (!p && terkunciBayar()) return bukaFormBayar();
  const j = p ? jenisPesanan(p) : jenis || jenisAktif().find(x => !x.langsung);
  if (!j) return bukaLangsung(jenisAktif()[0], { nama: plg ? plg.nama : '' });
  const isian = Object.assign({}, p && p.isian);
  const pertama = j.isian[0];
  if (plg && pertama) { const lama = riwayatPelanggan(plg.nama).find(x => (jenisPesanan(x) || {}).id === j.id && x.isian[pertama.id]); if (lama) isian[pertama.id] = lama.isian[pertama.id]; }
  bukaFormU(p ? T('Ubah {pesanan}', { pesanan: sebutan() }) : T('{pesanan} baru', { pesanan: sebutan() }), {
    form: 'pesanan', jenis: j, id: p ? p.id : '', idBaru: 'po-' + crypto.randomUUID(), nama: p ? p.pelanggan : plg ? plg.nama : '', wa: ((p ? pelangganDari(p.pelanggan) : plg) || { wa: '' }).wa,
    isian, rincian: p ? p.rincian.map(x => Object.assign({}, x)) : [{ n: barangAwal(j), h: 0, j: 0 }], tanggal: p ? p.tanggal : hariIni(), jam: p ? p.jam : '', dp: 0, masuk: p ? p.masuk : 0, cara: dompetAwalU('dp'),
  });
}
FORM_U.pesanan = () => `${F.id ? '' : chipJenisU(F.jenis.id)}
  ${F.jenis.isian.map(isianKhususU).join('')}
  ${namaPelangganU(T('Nama pelanggan'), true)}
  ${isianU('wa', T('Nomor WhatsApp (opsional)'), F.wa, { maks: 20, attr: 'inputmode="tel"', contoh: '0812…' })}
  <span class="label">${T('Rincian')}</span>${rincianU()}
  <div class="dua-kolom">${isianU('tanggal', T('{waktu} tanggal', { waktu: esc(sebutanWaktu()) }), F.tanggal, { attr: 'type="date"' })}${isianU('jam', T('Jam (opsional)'), F.jam, { attr: 'type="time"' })}</div>
  ${F.id ? '' : isianU('dp', T('DP (boleh 0)'), F.dp, { rp: true })}
  <div class="kotak-info" id="total-rincian">${totalRincianU()}</div>
  ${F.id ? '' : `<span class="label">${T('DP masuk ke')}</span>${tempatUangU('cara', F.cara)}
  <p class="info-kecil" style="text-align:left">${T('DP menambah uang usaha, tetapi baru dihitung sebagai penjualan saat pesanan selesai.')}</p>`}
  ${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-pesanan"'))}`;

FORM_U.selesai = () => { const p = cariPesanan(F.id); return `
  <div class="kotak-info">${duaSisi(T('Total'), rp(p.total))}${duaSisi(T('Sudah dibayar'), rp(p.masuk))}${duaSisi(T('Sisa bayar'), rp(sisaPesanan(p)))}</div>
  ${pilihCaraU()}
  ${F.cara === 'kasbon' ? janjiBayarU() + `<p class="kotak-info">${T('Sisanya masuk ke kasbon {nama} sampai dibayar.', { nama: esc(p.pelanggan) })}</p>` : ''}
  ${kakiU(tombolU(T('Selesaikan'), 'data-aksi="u-simpan-selesai"'))}`; };

FORM_U.bayarPesanan = () => `
  ${jumlahU('jumlah', F.jumlah, T('Jumlah pembayaran'))}
  <p class="info-kecil" style="text-align:left;margin:-8px 0 14px">${T('Sisa bayar')} ${rp(F.sisa)}</p>
  ${pilihCaraU(false)}${tanggalU()}${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-bayar"'))}`;

// Atur pesanan: sebutan, jenis pesanan beserta isiannya, dan tahapan (2–5). Diubah di salinan S.aturPesanan, disimpan
// sekaligus. Salinan yang belum disimpan tidak hilang walaupun pindah halaman.
const MAKS_JENIS = 12, MAKS_ISIAN_JENIS = 10, MAKS_PILIHAN_ISIAN = 20; // sama dengan batas di db.js
const BENTUK_ISIAN = { teks: [T('Teks pendek'), T('Nama, warna, tulisan singkat')], panjang: [T('Teks panjang'), T('Kata mutiara, ucapan, alamat')], nomor: [T('Nomor||isian'), T('Nomor telepon, nomor meter, umur')],
  tanggal: [T('Tanggal'), T('Tanggal lahir, tanggal acara')], pilihan: [T('Pilihan'), T('Tinggal ketuk, mis. provider atau rasa')] };
const IKON_JENIS = ['📋', '🎂', '💐', '🎓', '🍪', '💍', '👶', '🍱', '🛵', '🔧', '🛢️', '🛞', '⚙️', '🔋', '🚗', '📱', '🌐', '💡', '💳', '🚰', '🎮', '📺', '📦', '👕', '🧵', '🧺', '💇', '🔑', '🎁', '🖨️', '🐟', '🌱'];

function drafAtur() {
  if (!S.aturPesanan || S.aturBuku !== S.data.spreadsheetId) { S.aturPesanan = JSON.parse(JSON.stringify(cfgPesanan())); S.aturAsal = JSON.stringify(S.aturPesanan); S.aturBuku = S.data.spreadsheetId; }
  return S.aturPesanan;
}
const drafBerubah = () => !!S.aturPesanan && S.aturBuku === S.data.spreadsheetId && JSON.stringify(S.aturPesanan) !== S.aturAsal;
const jenisDraf = () => drafAtur().jenis.find(j => j.id === S.jenisId);
const idAcak = awalan => awalan + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const ketJenis = j => [j.langsung ? T('Langsung selesai') : T('Bertahap'), j.isian.map(x => esc(namaT(x.nama))).join(', ') || T('tanpa isian')].join(' · ');
const simpanAturU = () => `${drafBerubah() ? `<p class="kotak-info">${T('Ada perubahan yang belum disimpan.')}</p>` : ''}<button type="button" class="btn btn-utama penuh-u" data-aksi="u-simpan-atur">${T('Simpan')}</button>
  ${drafBerubah() ? `<div class="aksi-teks"><button type="button" class="tombol-teks" data-aksi="u-buang-atur">${T('Batalkan perubahan')}</button></div>` : ''}`;

function viewAturPesanan() {
  const c = drafAtur();
  return kepalaU(T('Atur pesanan'), INDUK_USAHA['pesanan-atur']) + `
    <h2 class="judul-bagian">${T('Jenis pesanan')}</h2>
    <section class="kartu" style="padding:4px 16px">${c.jenis.map(j => barisU(ilus(j.ikon), esc(namaT(j.nama)) || T('Tanpa nama'), ketJenis(j), panah(), `data-aksi="u-jenis-ubah" data-id="${esc(j.id)}"`)).join('')}</section>
    ${c.jenis.length < MAKS_JENIS ? `<button type="button" class="tombol-tambah" style="margin-bottom:14px" data-aksi="u-jenis-baru">${T('＋ Tambah jenis')}</button>` : ''}
    <section class="kartu"><h3>${T('Tahapan')}</h3>${c.tahap.map((x, i) => `<div class="satu-atur"><input class="field" data-atur="tahap.${i}" maxlength="30" value="${esc(namaT(x.nama))}" aria-label="${T('Tahap {n}', { n: i + 1 })}">
      <button type="button" data-aksi="u-atur-hapus" data-i="${i}" aria-label="${T('Hapus {nama}', { nama: esc(namaT(x.nama)) })}" ${x.id !== TAHAP_AKHIR && c.tahap.length > 2 ? '' : 'disabled'}>${svg('tutup')}</button></div>`).join('')}
      ${c.tahap.length < 5 ? `<button type="button" class="tombol-tambah" data-aksi="u-atur-tambah">${T('＋ Tambah tahap')}</button>` : ''}
      <p class="info-kecil" style="text-align:left">${T('Di tahap terakhir, pesanan dihitung sebagai penjualan.')}</p></section>
    <section class="kartu"><div class="grup-form"><label class="label" for="atur-nama">${T('Sebutan pesanan')}</label><input class="field" id="atur-nama" data-atur="nama" maxlength="20" value="${esc(namaT(c.nama))}"></div>
      <div class="grup-form" style="margin:0"><label class="label" for="atur-waktu">${T('Sebutan waktunya')}</label><input class="field" id="atur-waktu" data-atur="waktu" maxlength="20" value="${esc(namaT(c.waktu))}">
        <p class="info-kecil" style="text-align:left">${T('Contoh: Diambil, Selesai, atau Dikirim.')}</p></div></section>
    ${simpanAturU()}`;
}

function viewUbahJenis() {
  const j = jenisDraf(), c = drafAtur();
  if (!j) return kepalaU(T('Ubah jenis'), 'pesanan-atur') + `<section class="kartu">${kosong('🔍', T('Tidak ditemukan.'))}</section>`;
  const n = j.isian.length;
  return kepalaU(T('Ubah jenis'), 'pesanan-atur') + `
    <section class="kartu"><label class="label" for="atur-jenis">${T('Nama jenis')}</label>
      <div class="ikon-nama"><button type="button" class="ikon-bulat" data-aksi="u-ikon-jenis" aria-label="${T('Ganti ikon')}">${ilus(j.ikon)}</button><input class="field" id="atur-jenis" data-atur="jenis" maxlength="30" placeholder="${T('mis. Kue Hari Ibu')}" value="${esc(namaT(j.nama))}"></div>
      ${saklarU('data-aksi="u-jenis-langsung"', T('Langsung selesai'), j.langsung ? T('Tanpa tahapan dan DP, sekali simpan') : T('Mati: pakai tahapan {tahap}', { tahap: c.tahap.map(t => esc(namaT(t.nama))).join(' → ') }), j.langsung)}</section>
    <h2 class="judul-bagian">${T('Isian')} <small class="ket-u">${T('{n} dari {maks}', { n, maks: MAKS_ISIAN_JENIS })}</small></h2>
    <section class="kartu" style="padding:4px 12px 4px 16px">${j.isian.map((x, i) => `<div class="baris-isian"><button type="button" class="baris" data-aksi="u-isian-ubah" data-id="${esc(x.id)}"><span class="isi"><b>${esc(namaT(x.nama)) || T('Tanpa nama')}${x.wajib ? ' <span class="tanda-wajib">*</span>' : ''}</b><small>${BENTUK_ISIAN[x.bentuk][0]}${x.nota ? '' : ' · ' + T('tidak tampil di nota')}</small></span></button>
      <button type="button" data-aksi="u-isian-geser" data-i="${i}" data-d="-1" aria-label="${T('Naikkan {nama}', { nama: esc(namaT(x.nama)) })}" ${i ? '' : 'disabled'}>${svg('geserNaik')}</button><button type="button" data-aksi="u-isian-geser" data-i="${i}" data-d="1" aria-label="${T('Turunkan {nama}', { nama: esc(namaT(x.nama)) })}" ${i < n - 1 ? '' : 'disabled'}>${svg('geserTurun')}</button></div>`).join('') || `<p class="ket-u" style="padding:14px 0">${T('Belum ada. Cukup nama, rincian, dan waktu.')}</p>`}</section>
    ${n < MAKS_ISIAN_JENIS ? `<button type="button" class="tombol-tambah" data-aksi="u-isian-tambah">${T('＋ Tambah isian')}</button>` : ''}
    <p class="info-kecil" style="text-align:left;margin:12px 2px 16px">${T('Isian bertanda * wajib diisi. Catatan lama tidak berubah walaupun isiannya diganti.')}</p>
    ${simpanAturU()}
    ${c.jenis.length > 1 ? `<div class="aksi-teks"><button type="button" class="tombol-teks bahaya" data-aksi="u-jenis-hapus">${T('Hapus jenis ini')}</button></div>` : ''}`;
}

/** Lembar satu isian; F.x langsung menunjuk isian di salinan pengaturan. */
FORM_U.isian = () => { const x = F.x; return `
  <div class="grup-form"><label class="label" for="atur-isian">${T('Nama isian')}</label><input class="field" id="atur-isian" data-atur-isian="nama" maxlength="30" autocomplete="off" placeholder="${T('mis. Nama ibu')}" value="${esc(namaT(x.nama))}"></div>
  <span class="label">${T('Bentuk isian')}</span><div class="chips chips-lipat">${Object.keys(BENTUK_ISIAN).map(k => `<button type="button" class="chip ${x.bentuk === k ? 'aktif' : ''}" data-aksi="u-isian-bentuk" data-v="${k}" aria-pressed="${x.bentuk === k}">${BENTUK_ISIAN[k][0]}</button>`).join('')}</div>
  <p class="info-kecil" style="text-align:left;margin:-6px 0 14px">${BENTUK_ISIAN[x.bentuk][1]}</p>
  ${x.bentuk === 'pilihan' ? `<span class="label">${T('Daftar pilihan')}</span>${x.pil.map((p, i) => `<div class="satu-atur"><input class="field" data-atur-isian="pil.${i}" maxlength="40" autocomplete="off" aria-label="${T('Pilihan {n}', { n: i + 1 })}" value="${esc(namaT(p))}"><button type="button" data-aksi="u-pil-hapus" data-i="${i}" aria-label="${T('Hapus {nama}', { nama: esc(namaT(p)) })}">${svg('tutup')}</button></div>`).join('')}
    ${x.pil.length < MAKS_PILIHAN_ISIAN ? `<button type="button" class="tombol-tambah" data-aksi="u-pil-tambah">${T('＋ Tambah pilihan')}</button>` : ''}<p class="info-kecil" style="text-align:left">${T('"Lainnya" selalu tersedia untuk diketik sendiri.')}</p>` : ''}
  ${saklarU('data-aksi="u-isian-saklar" data-k="wajib"', T('Wajib diisi'), T('Diingatkan kalau masih kosong'), x.wajib)}
  ${saklarU('data-aksi="u-isian-saklar" data-k="nota"', T('Tampil di nota'), T('Matikan untuk catatan internal'), x.nota)}
  ${kakiU(tombolU(T('Hapus'), 'data-aksi="u-isian-hapus"', 'btn-hapus'), tombolU(T('Selesai||tombol'), 'data-aksi="u-isian-selesai"'))}`; };

function bukaJenisBaru() {
  const u = JENIS_USAHA[U().jenis] || JENIS_USAHA.lain, ada = drafAtur().jenis;
  S.contohJenis = u.jenis.concat(u.siap).filter(x => !ada.some(j => samaNama(j.nama, x[1])));
  bukaSheet(T('Tambah jenis'), `<p class="ket-u" style="margin-bottom:6px">${T('Pakai contoh yang isiannya sudah siap, atau mulai dari kosong.')}</p>
    ${S.contohJenis.map((x, i) => barisU(ilus(x[0]), esc(namaT(x[1])), bacaIsian(x[3]).map(y => esc(namaT(y.nama))).join(', ') || T('tanpa isian'), panah(), `data-aksi="u-jenis-contoh" data-i="${i}"`)).join('')}
    ${barisU('✏️', T('Buat sendiri'), T('Mulai dari kosong'), panah(), 'data-aksi="u-jenis-contoh" data-i="-1"')}`);
}

// ---------- Nota (gambar) & kirim lewat WhatsApp ----------

let NOTA = null; // { blob, file, nama, url, teks, wa } gambar yang siap dikirim

/** Isi nota dari pesanan. tagih: 'sisa' | 'dp'. */
function isiNotaPesanan(p, tagih) {
  const sisa = sisaPesanan(p), dp = tagih === 'dp' && !p.masuk && sisa ? Math.round(p.total / 2 / 1000) * 1000 || p.total : 0, bayar = dp || sisa;
  const baris = isianPesanan(p).filter(x => x.nota).map(x => [x.nama, x.isi]);
  const nota = p.jenis === 'Nota';
  baris.push(nota ? [T('Tanggal'), tanggalPendek(p.tanggal)] : [sebutanWaktu(), waktuPesanan(p)]);
  const bawah = [];
  if (bayar) {
    if (p.masuk || dp) bawah.push([T('Total'), p.total]);
    if (p.masuk) bawah.push([T('Sudah dibayar'), -p.masuk]);
  }
  if (p.kasbon) bawah.push([T('Total'), p.total], ...(p.masuk ? [[T('Sudah dibayar'), -p.masuk]] : []));
  const status = p.tahap === TAHAP_AKHIR ? T('sudah selesai') : p.tahap === cfgPesanan().tahap[0].id ? T('sudah kami catat, {waktu} {tanggal}', { waktu: sebutanWaktu().toLowerCase(), tanggal: waktuPesanan(p) }) : T('sekarang {tahap}', { tahap: namaTahap(p.tahap).toLowerCase() });
  const labelBayar = dp ? T('DP yang perlu dibayar') : p.masuk ? T('Sisa bayar') : T('Total bayar');
  return {
    judul: (nota ? T('Nota') : T('Nota {pesanan}', { pesanan: sebutan() })) + (p.pelanggan ? ' · ' + p.pelanggan : ''), baris, rincian: p.rincian, bawah, bayar, lunas: !bayar && !p.kasbon,
    akhir: bayar ? [labelBayar, bayar] : p.kasbon ? [T('Kasbon'), p.kasbon] : [T('Total'), p.total], wa: (pelangganDari(p.pelanggan) || {}).wa || '', namaFile: 'nota-' + (p.pelanggan || 'penjualan'),
    pesan: nota ? T('Halo {nama}, ini nota dari {usaha}. Total {jumlah}. Terima kasih 🙏', { nama: p.pelanggan || T('Kak'), usaha: U().nama, jumlah: rp(p.total) })
      : T('Halo {nama}, {pesanan} di {usaha} ({isi}) {status}.', { nama: p.pelanggan, pesanan: sebutan().toLowerCase(), usaha: U().nama, isi: isiPesanan(p), status })
        + (bayar ? ' ' + labelBayar + ' ' + rp(bayar) + '.' : '') + ' ' + T('Terima kasih 🙏'),
  };
}

/** Isi nota dari penjualan nominal (tanpa rincian). */
function isiNotaTrx(t) {
  const kasbon = adalahUtang(t.dompet);
  return { judul: T('Nota'), baris: [[T('Tanggal'), tanggalPendek(t.tanggal)]], rincian: [{ n: t.catatan || T('Penjualan'), h: t.jumlah, j: 0 }], bawah: [], bayar: 0, lunas: !kasbon,
    akhir: kasbon ? [T('Kasbon {nama}', { nama: t.dompet }), t.jumlah] : [T('Total') + ' · ' + labelCara(t.dompet), t.jumlah], wa: kasbon ? (pelangganDari(t.dompet) || {}).wa || '' : '', namaFile: 'nota-penjualan',
    pesan: T('Halo {nama}, ini nota dari {usaha}. Total {jumlah}. Terima kasih 🙏', { nama: kasbon ? t.dompet : T('Kak'), usaha: U().nama, jumlah: rp(t.jumlah) }) };
}

const muatGambar = url => new Promise((ok, gagal) => { const g = new Image(); g.onload = () => ok(g); g.onerror = () => gagal(new Error(T('Gambar tidak bisa dibuka. Coba foto lain (format JPG/PNG).'))); g.src = url; });

/** Menggambar nota ke kanvas selebar 720 px (tinggi mengikuti isi), dengan QRIS di bawahnya kalau diminta. */
async function gambarNota(n, denganQris) {
  if (document.fonts && document.fonts.load) await Promise.all([600, 800].map(b => document.fonts.load(FONT_MEREK(24, b)))).catch(() => {});
  const qris = denganQris && n.bayar && U().qris ? await muatGambar(U().qris) : null;
  const W = 720, M = 48, isi = W - M * 2, c = document.createElement('canvas'), g = c.getContext('2d'), langkah = [];
  let y = 56;
  const gelap = '#0c111d', redup = '#667085';
  const pecah = (teks, lebar) => { // baris baru di spasi; kata yang terlalu panjang dipotong
    const hasil = []; let kini = '';
    String(teks).split('\n').forEach((satu, i) => { if (i && kini) { hasil.push(kini); kini = ''; } satu.split(/\s+/).filter(Boolean).forEach(kata => {
      while (g.measureText(kata).width > lebar) {
        let k = kata.length; while (k > 1 && g.measureText(kata.slice(0, k)).width > lebar) k--;
        if (kini) { hasil.push(kini); kini = ''; }
        hasil.push(kata.slice(0, k)); kata = kata.slice(k);
      }
      const coba = kini ? kini + ' ' + kata : kata;
      if (g.measureText(coba).width > lebar && kini) { hasil.push(kini); kini = kata; } else kini = coba;
    }); });
    return hasil.concat(kini ? [kini] : []);
  };
  const tulis = (teks, x, yy, font, warna, rata) => langkah.push(() => { g.font = font; g.fillStyle = warna; g.textAlign = rata; g.fillText(teks, x, yy); });
  const tengah = (teks, ukuran, tebal, warna) => { const f = FONT_MEREK(ukuran, tebal); g.font = f; pecah(teks, isi).forEach(b => { tulis(b, W / 2, y, f, warna, 'center'); y += Math.round(ukuran * 1.4); }); };
  const dua = (kiri, kanan, ukuran, tebal, warna) => {
    const f = FONT_MEREK(ukuran, tebal); g.font = f;
    const lk = Math.min(g.measureText(kanan).width, isi * 0.6), kn = pecah(kanan, isi * 0.6), kr = pecah(kiri, isi - lk - 24);
    for (let i = 0; i < Math.max(kn.length, kr.length); i++) {
      if (kr[i]) tulis(kr[i], M, y, f, warna, 'left');
      if (kn[i]) tulis(kn[i], W - M, y, f, warna, 'right');
      y += Math.round(ukuran * 1.45);
    }
  };
  const garis = () => { const yy = y - 12; langkah.push(() => { g.strokeStyle = '#c9ced8'; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(M, yy); g.lineTo(W - M, yy); g.stroke(); g.setLineDash([]); }); y += 26; };
  tengah(U().nama, 36, 800, gelap); tengah(n.judul, 23, 600, redup); garis();
  if (n.baris.length) { n.baris.forEach(b => dua(b[0], b[1], 23, 600, redup)); garis(); }
  const jasa = n.rincian.filter(x => x.j), barang = n.rincian.filter(x => !x.j), pisah = jasa.length && barang.length;
  [[T('Barang'), barang], [T('Jasa & ongkir'), jasa]].forEach(([l, a]) => { if (!a.length) return; if (pisah) dua(l, '', 21, 800, redup); a.forEach(x => dua(x.n, formatAngka(x.h), 26, 600, gelap)); });
  garis();
  n.bawah.forEach(b => dua(b[0], rp(b[1]), 25, 600, gelap));
  dua(n.akhir[0], rp(n.akhir[1]), 31, 800, gelap);
  if (n.lunas) { y += 14; const yy = y; langkah.push(() => { g.strokeStyle = '#079455'; g.lineWidth = 4; g.strokeRect(W / 2 - 85, yy - 34, 170, 50); }); tulis(T('LUNAS'), W / 2, y, FONT_MEREK(28, 800), '#079455', 'center'); y += 44; }
  if (qris) {
    garis(); tengah(T('Bayar lewat QRIS'), 27, 800, gelap);
    const s = Math.min(440 / qris.naturalWidth, 620 / qris.naturalHeight), w = qris.naturalWidth * s, h = qris.naturalHeight * s, yy = y - 14;
    langkah.push(() => g.drawImage(qris, (W - w) / 2, yy, w, h));
    y += h + 26; tengah(T('Pindai, lalu isi nominal {jumlah}', { jumlah: rp(n.bayar) }), 24, 600, redup);
  }
  y += 8; tengah(T('Terima kasih'), 22, 600, redup);
  c.width = W; c.height = Math.ceil(y + 14);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'alphabetic';
  langkah.forEach(f => f());
  return c;
}

/** Lembar "Kirim nota": pratinjau gambar yang persis akan dikirim. sumber: { id: pesanan } atau { trx }. */
function bukaKirimNota(sumber) {
  bukaFormU(T('Kirim nota'), Object.assign({ form: 'nota', tagih: 'sisa', qris: U().sertakanQris }, sumber));
  siapkanNota();
}
const isiNotaForm = () => (F.trx ? isiNotaTrx(F.trx) : isiNotaPesanan(cariPesanan(F.id), F.tagih));
FORM_U.nota = () => {
  const n = isiNotaForm(), p = F.id && cariPesanan(F.id);
  return `
  ${p && n.bayar && !p.masuk && p.tahap !== TAHAP_AKHIR ? `<div class="segmen">${[['sisa', T('Tagih penuh')], ['dp', T('Tagih DP 50%')]].map(([v, l]) => `<button type="button" class="${F.tagih === v ? 'aktif' : ''}" data-aksi="u-set" data-k="tagih" data-v="${v}">${l}</button>`).join('')}</div>` : ''}
  ${n.bayar ? (U().qris ? saklarU('data-aksi="u-saklar" data-k="qris"', T('Sertakan QRIS'), T('Jadi satu gambar dengan nota'), F.qris)
    : `<button type="button" class="tombol-tambah" style="margin-bottom:12px" data-aksi="u-tab" data-tab="qris">${T('Unggah gambar QRIS dulu')}</button>`) : ''}
  <div class="pratinjau-nota" id="pratinjau-nota">${NOTA && NOTA.form === F ? `<img src="${NOTA.url}" alt="${T('Pratinjau nota')}">` : '<span class="spinner"></span>'}</div>
  <span class="label">${T('Pesan yang ikut terkirim')}</span><p class="kotak-info">${esc(n.pesan)}</p>
  ${kakiU(tombolU(T('⬇️ Simpan gambar'), 'data-aksi="u-nota-simpan"', 'btn-kedua'), tombolU(T('Kirim nota'), 'data-aksi="u-nota-kirim"'))}
  ${nomorWa(n.wa) ? `<a class="tombol-teks tengah-u" href="${tautanWa(n.wa, n.pesan)}" target="_blank" rel="noopener">${T('Kirim pesan saja ke {nomor}', { nomor: esc(n.wa) })}</a>` : ''}`;
};
async function siapkanNota() {
  const form = F, n = isiNotaForm(), kunci = form.kunciNota = {};
  try {
    const c = await gambarNota(n, form.qris);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    if (F !== form || form.kunciNota !== kunci) return;
    if (NOTA) URL.revokeObjectURL(NOTA.url);
    const nama = n.namaFile.replace(/[^\p{L}\p{N}-]+/gu, '-').toLowerCase() + '.png';
    NOTA = { form, blob, nama, file: new File([blob], nama, { type: 'image/png' }), url: URL.createObjectURL(blob), teks: n.pesan, wa: n.wa };
    const el = $('#pratinjau-nota');
    if (el) el.innerHTML = `<img src="${NOTA.url}" alt="${T('Pratinjau nota')}">`;
  } catch (e) {
    if (F === form) toast(T('Gambar tidak bisa dibuat: {galat}', { galat: pesanError(e) }), true);
  }
}

// ---------- QRIS ----------

function viewQris() {
  const u = U(), unggah = (label, kelas) => `<button type="button" class="${kelas}" data-aksi="u-qris-unggah">${label}</button>`;
  if (!u.qris) return kepalaU(T('QRIS usaha'), 'lainnya') + `
    <p class="ket-u" style="margin:-8px 0 14px">${T('Simpan sekali, lalu QRIS ikut terkirim bersama nota.')}</p>
    ${unggah(`${svg('qr')}<b>${T('Pilih gambar QRIS')}</b><small>${T('Dari galeri atau foto stiker QRIS di tempat usaha')}</small>`, 'unggah-u')}
    <section class="kartu" style="margin-top:14px"><h3>${T('Belum punya QRIS?')}</h3><p class="ket-u">${T('Daftar lewat aplikasi bank atau e-wallet yang Anda pakai, lalu simpan gambarnya ke HP.')}</p></section>`;
  return kepalaU(T('QRIS usaha'), 'lainnya') + `
    <section class="kartu qris-u"><b class="judul-u">${esc(u.nama)}</b><img src="${esc(u.qris)}" alt="${T('Gambar QRIS')}"><small>${T('Bayar pakai aplikasi bank atau e-wallet apa saja')}</small></section>
    <button type="button" class="btn btn-utama penuh-u" data-aksi="u-qris-tunjuk">${T('Tunjukkan ke pembeli')}</button>
    <button type="button" class="btn btn-kedua penuh-u" data-aksi="u-qris-bagikan">${T('Bagikan gambar QRIS')}</button>
    <section class="kartu" style="padding:4px 16px">${saklarU('data-aksi="u-atur-saklar" data-k="sertakanQris"', T('Sertakan di nota'), T('Bisa diubah lagi saat mengirim'), u.sertakanQris)}</section>
    <div class="dua-kolom">${unggah(T('Ganti gambar'), 'btn btn-kedua')}<button type="button" class="btn btn-kedua bahaya-u" data-aksi="u-qris-hapus">${T('Hapus')}</button></div>`;
}

/** Diperkecil sampai muat di spreadsheet (≤ 130.000 karakter), dengan garis QR tetap tajam. */
async function kecilkanQris(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await muatGambar(url), w = img.naturalWidth, h = img.naturalHeight;
    for (const [sisi, mutu] of [[900, 0.9], [800, 0.85], [700, 0.8], [600, 0.75], [520, 0.7]]) {
      const k = Math.min(1, sisi / Math.max(w, h)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      const hasil = c.toDataURL('image/jpeg', mutu);
      if (hasil.length <= 130000) return hasil;
    }
  } finally { URL.revokeObjectURL(url); }
  throw new Error(T('Gambar QRIS tidak valid atau terlalu besar.'));
}

async function kirimBerkas(file, blob, nama, teks, wa) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: teks }); } catch (e) { /* dibatalkan pengguna */ }
    return;
  }
  // Komputer / browser tanpa menu berbagi file: gambar diunduh, lalu WhatsApp dibuka dengan pesannya.
  await kirimGambar(blob, nama, '', '', true);
  if (teks) window.open(tautanWa(wa, teks), '_blank', 'noopener');
}

// ---------- Pelanggan ----------

const riwayatPelanggan = nama => U().pesananDaftar.filter(p => samaNama(p.pelanggan, nama)).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuat.localeCompare(a.dibuat));

function viewPelanggan() {
  const pertama = daftarJenis()[0].isian[0];
  return kepalaU(T('Pelanggan'), '', tombolIkonU('plus', T('Tambah pelanggan'), 'data-aksi="u-plg-baru"')) + `
    <input class="cari" id="cari-plg" type="search" value="${esc(S.cariPlg || '')}" aria-label="${T('Cari pelanggan')}" placeholder="${esc(pertama ? T('Cari nama, nomor WA, {isian}', { isian: namaT(pertama.nama).toLowerCase() }) : T('Cari nama atau nomor WA'))}">
    <div id="hasil-plg">${daftarPelangganHtml()}</div>`;
}
function daftarPelangganHtml() {
  const rapi = rapiCari, q = rapi(S.cariPlg || '');
  const semua = U().pelanggan.map(p => ({ p, r: riwayatPelanggan(p.nama), k: kasbonDari(p.nama) }))
    .filter(x => !q || [x.p.nama, x.p.wa, ...x.r.flatMap(y => Object.values(y.isian))].some(t => rapi(t).includes(q)))
    .sort((a, b) => ((b.r[0] || {}).tanggal || '').localeCompare((a.r[0] || {}).tanggal || '') || a.p.nama.localeCompare(b.p.nama));
  if (!semua.length) return `<section class="kartu">${kosong('👥', q ? T('Tidak ditemukan.') : T('Belum ada pelanggan. Tersimpan otomatis dari pesanan dan kasbon.'))}</section>`;
  return `<section class="kartu" style="padding:4px 16px">${semua.map(({ p, r, k }) => {
    const isi = r.map(y => (isianPesanan(y)[0] || {}).isi).find(Boolean);
    return `<button type="button" class="baris" data-aksi="u-pelanggan" data-nama="${esc(p.nama)}"><span class="ikon-bulat huruf">${inisial(p.nama)}</span>
      <span class="isi"><b>${esc(p.nama)}</b><small>${[isi && esc(isi.slice(0, 40)), r.length ? T('{n} pesanan', { n: r.length }) : p.wa ? esc(p.wa) : T('Belum ada pesanan')].filter(Boolean).join(' · ')}</small></span>
      ${k && k.saldo > 0 ? angkaKanan(rp(k.saldo), T('kasbon||kecil')) : panah()}</button>`;
  }).join('')}</section>`;
}

function viewPelangganRinci() {
  const p = pelangganDari(S.pelangganNama || '');
  if (!p) return kepalaU(T('Pelanggan'), 'pelanggan') + `<section class="kartu">${kosong('🔍', T('Tidak ditemukan.'))}</section>`;
  const r = riwayatPelanggan(p.nama), k = kasbonDari(p.nama);
  return kepalaU(esc(p.nama), 'pelanggan', tombolIkonU('pensil', T('Ubah pelanggan'), `data-aksi="u-plg-ubah" data-nama="${esc(p.nama)}"`)) + `
    <section class="kartu"><p class="ket-u">${esc(p.wa || T('Nomor WhatsApp belum diisi'))}</p>
      <div class="dua-kolom" style="margin:10px 0 14px"><div><p class="ket-u">${T('Total pesanan')}</p><b class="judul-u">${rp(r.reduce((a, x) => a + x.total, 0))}</b></div><div><p class="ket-u">${T('Jumlah')}</p><b class="judul-u">${T('{n} kali', { n: r.length })}</b></div></div>
      <div class="dua-kolom">${nomorWa(p.wa) ? `<a class="btn btn-kedua" href="${tautanWa(p.wa)}" target="_blank" rel="noopener">WhatsApp</a>` : `<button type="button" class="btn btn-kedua" data-aksi="u-plg-ubah" data-nama="${esc(p.nama)}">${T('Isi nomor WA')}</button>`}
        ${U().fitur.pesanan ? `<button type="button" class="btn btn-utama" data-aksi="u-pesanan-baru" data-nama="${esc(p.nama)}">${T('{pesanan} baru', { pesanan: esc(sebutan()) })}</button>` : ''}</div></section>
    ${k && k.saldo ? `<section class="kartu" style="padding:4px 16px">${barisU('🧾', k.saldo > 0 ? T('Kasbon belum dibayar') : T('Usaha berutang ke orang ini'), k.tenggat ? esc(labelJatuhTempo(k.tenggat)) : '', angkaKanan(rp(Math.abs(k.saldo))), `data-aksi="u-orang" data-nama="${esc(k.nama)}"`)}</section>` : ''}
    <h2 class="judul-bagian">${T('Riwayat')}</h2>
    <section class="kartu" style="padding:4px 16px">${r.map(x => `<button type="button" class="baris" data-aksi="u-pesanan" data-id="${esc(x.id)}" data-asal="pelanggan-rinci"><span class="isi"><b>${esc(isiPesanan(x))}</b>
      <small>${esc(tanggalPendek(x.tanggal))} · ${x.jenis === 'Nota' ? T('Nota') : esc(namaTahap(x.tahap))}</small>${isianPesanan(x).map(y => `<small>${esc(y.nama)}: ${esc(y.isi)}</small>`).join('')}</span>${angkaKanan(rp(x.total))}</button>`).join('') || kosong('📋', T('Belum ada pesanan.'))}</section>`;
}
FORM_U.pelanggan = () => `
  ${isianU('nama', T('Nama pelanggan'), F.nama, { maks: 40 })}${isianU('wa', T('Nomor WhatsApp (opsional)'), F.wa, { maks: 20, attr: 'inputmode="tel"', contoh: '0812…' })}
  ${kakiU(...(F.namaLama ? [tombolU(T('Hapus'), 'data-aksi="u-plg-hapus"', 'btn-hapus')] : []), tombolU(T('Simpan'), 'data-aksi="u-plg-simpan"'))}`;

// ---------- Kasbon ----------

function viewKasbon() {
  const pemasok = S.sisiKasbon === 'pemasok';
  const daftar = daftarUtang().filter(w => (pemasok ? w.saldo < 0 : w.saldo > 0)).sort((a, b) => (a.tenggat || '9').localeCompare(b.tenggat || '9') || Math.abs(b.saldo) - Math.abs(a.saldo));
  return kepalaU(T('Kasbon'), 'beranda', tombolIkonU('plus', T('Tambah kasbon'), pemasok ? 'data-aksi="u-belanja" data-cara="utang"' : 'data-aksi="u-jual" data-cara="kasbon"')) + `
    <div class="segmen">${[['', T('Pelanggan')], ['pemasok', T('Pemasok')]].map(([v, l]) => `<button type="button" class="${(S.sisiKasbon || '') === v ? 'aktif' : ''}" data-aksi="u-sisi-kasbon" data-v="${v}">${l}</button>`).join('')}</div>
    <section class="kartu"><p class="ket-u">${pemasok ? T('Belum dibayar ke pemasok') : T('Belum dibayar pelanggan')}</p><div class="angka-besar">${rp(daftar.reduce((a, w) => a + Math.abs(w.saldo), 0))}</div>
      <p class="ket-u">${pemasok ? T('{n} pemasok', { n: daftar.length }) : T('{n} orang', { n: daftar.length })}</p></section>
    <section class="kartu" style="padding:4px 16px">${daftar.map(w => `<button type="button" class="baris" data-aksi="u-orang" data-nama="${esc(w.nama)}"><span class="ikon-bulat huruf">${pemasok ? '🚚' : inisial(w.nama)}</span>
      <span class="isi"><b>${esc(w.nama)}</b><small class="${w.tenggat && selisihHari(w.tenggat) <= 0 ? 'terlambat' : ''}">${w.tenggat ? esc(labelJatuhTempo(w.tenggat)) : T('Tanpa tanggal')}</small></span>${angkaKanan(rp(Math.abs(w.saldo)))}</button>`).join('')
      || kosong('🧾', pemasok ? T('Tidak ada utang ke pemasok.') : T('Tidak ada kasbon pelanggan.'))}</section>`;
}

let TRX_ORANG = null; // { data, transaksi }: semua transaksi untuk riwayat kasbon, dibaca ulang tiap data berubah
function muatTrxOrang() {
  if (TRX_ORANG && TRX_ORANG.data === S.data) return TRX_ORANG.transaksi;
  const data = S.data;
  TRX_ORANG = { data, transaksi: null };
  api('cariTransaksi', '', '').then(t => { TRX_ORANG = { data, transaksi: t }; }, () => { TRX_ORANG = { data, transaksi: data.transaksi }; })
    .then(() => { if (S.tab === 'kasbon-rinci' && S.data === data && $('#sheet').hidden) render(); });
  return null;
}
const pesanIngatkan = w => (w.tenggat ? T('Halo {nama}, mengingatkan kasbon di {usaha} sisa {jumlah}, jatuh tempo {tanggal}. Terima kasih 🙏', { nama: w.nama, usaha: U().nama, jumlah: rp(w.saldo), tanggal: tanggalPendek(w.tenggat) })
  : T('Halo {nama}, mengingatkan kasbon di {usaha} sisa {jumlah}. Terima kasih 🙏', { nama: w.nama, usaha: U().nama, jumlah: rp(w.saldo) }));

function viewKasbonRinci() {
  const w = kasbonDari(S.orangKasbon || '');
  if (!w) return kepalaU(T('Kasbon'), 'kasbon') + `<section class="kartu">${kosong('🔍', T('Tidak ditemukan.'))}</section>`;
  const plg = pelangganDari(w.nama), semua = muatTrxOrang(), piutang = w.saldo > 0;
  const daftar = semua && semua.filter(t => t.dompet === w.nama || t.dompetTujuan === w.nama).slice(0, 100);
  return kepalaU(esc(w.nama), 'kasbon') + `
    <section class="kartu"><p class="ket-u">${w.saldo < 0 ? T('Belum dibayar ke pemasok') : T('Sisa kasbon')}</p><div class="angka-besar">${w.saldo ? rp(Math.abs(w.saldo)) : T('✅ Lunas')}</div>
      ${w.saldo ? `<p class="ket-u ${w.tenggat && selisihHari(w.tenggat) <= 0 ? 'terlambat' : ''}">${w.tenggat ? esc(labelJatuhTempo(w.tenggat)) : T('Tanpa tanggal')}</p>
      <div class="dua-kolom" style="margin-top:14px">${piutang ? `<a class="btn btn-kedua" href="${tautanWa(plg && plg.wa, pesanIngatkan(w))}" target="_blank" rel="noopener">${T('Ingatkan')}</a>` : `<button type="button" class="btn btn-kedua" data-aksi="edit-dompet" data-nama="${esc(w.nama)}">${T('Ubah')}</button>`}
        <button type="button" class="btn btn-utama" data-aksi="u-lunasi" data-nama="${esc(w.nama)}">${piutang ? T('Terima bayar') : T('Bayar')}</button></div>` : ''}</section>
    ${piutang ? `<section class="kartu"><h3>${T('Pesan pengingat')}</h3><p class="ket-u">${esc(pesanIngatkan(w))}</p></section>` : ''}
    <h2 class="judul-bagian">${T('Riwayat')}</h2>
    ${daftar ? `<section class="kartu" style="padding:4px 16px">${daftar.map(t => {
      const bayar = t.tipe === TIPE.TRANSFER, tempat = t.dompet === w.nama ? t.dompetTujuan : t.dompet;
      return barisU(bayar ? '💵' : t.tipe === TIPE.MASUK ? '🛍️' : '📦', bayar ? T('Pembayaran') : t.tipe === TIPE.MASUK ? T('Kasbon belanja') : esc(namaT(t.kategori)),
        [esc(tanggalPendek(t.tanggal)), bayar && esc(namaT(tempat)), !bayar && esc(t.catatan)].filter(Boolean).join(' · '), angkaKanan((bayar ? '−' : '') + rp(t.jumlah), '', bayar ? 'masuk' : ''), `data-aksi="edit-trx" data-id="${esc(t.id)}"`);
    }).join('') || kosong('🧾', T('Belum ada catatan.'))}</section>` : KERANGKA_DAFTAR}`;
}
FORM_U.lunasi = () => `
  ${jumlahU('jumlah', F.jumlah, T('Jumlah pembayaran'))}
  <p class="info-kecil" style="text-align:left;margin:-8px 0 14px">${T('Sisa kasbon')} ${rp(F.sisa)}</p>
  ${F.piutang ? pilihCaraU(false) : `<span class="label">${T('Dibayar dari')}</span>${tempatUangU('cara', F.cara)}`}
  ${tanggalU()}${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-lunasi"'))}`;

// ---------- Tutup kas ----------

const PECAHAN = [100000, 50000, 20000, 10000, 5000, 2000, 1000];
const uangDihitung = () => (F.mode === 'lembar' ? PECAHAN.reduce((a, p) => a + p * (Number(F.lembar[p]) || 0), Number(F.koin) || 0) : Number(F.jumlah) || 0);
const sudahDihitung = () => (F.mode === 'lembar' ? Object.values(F.lembar).some(Boolean) || !!F.koin : F.jumlahDiisi);

function bukaTutupKas() {
  if (!laciKas()) return toast(T('Tempat uang tunai tidak ditemukan.'), true);
  if (S.offline || !navigator.onLine) return toast(T('Tutup kas butuh sinyal, supaya catatan terbaru ikut dihitung.'), true);
  bukaFormU(T('Tutup kas hari ini'), { form: 'kas', idBaru: crypto.randomUUID(), mode: 'lembar', lembar: {}, koin: 0, jumlah: 0, jumlahDiisi: false, alasan: '' });
}
FORM_U.kas = () => {
  const w = laciKas(), hari = S.bulan === periodeSekarang() ? S.data.transaksi.filter(t => t.tanggal === hariIni() && (t.dompet === w.nama || t.dompetTujuan === w.nama)) : [];
  const jual = hari.filter(t => jenisTrxUsaha(t) === 'jual').reduce((a, t) => a + t.jumlah, 0);
  const masuk = hari.filter(t => t.dompetTujuan === w.nama || (t.tipe === TIPE.MASUK && jenisTrxUsaha(t) !== 'jual')).reduce((a, t) => a + t.jumlah, 0);
  const keluar = hari.filter(t => t.tipe !== TIPE.MASUK && t.dompet === w.nama).reduce((a, t) => a + t.jumlah, 0);
  const baris = (l, v, k = '') => `<tr class="${k}"><th scope="row">${l}</th><td>${rp(v)}</td></tr>`;
  return `
  <table class="tabel-u"><tbody>${hari.length ? baris(T('{nama} tadi pagi', { nama: esc(namaT(w.nama)) }), w.saldo - jual - masuk + keluar) + baris(T('Penjualan tunai'), jual) + (masuk ? baris(T('Tunai masuk lainnya'), masuk) : '') + baris(T('Keluar tunai'), -keluar) : ''}${baris(T('Seharusnya ada'), w.saldo, 'jml')}</tbody></table>
  <div class="segmen" style="margin:14px 0">${[['lembar', T('Hitung lembar')], ['jumlah', T('Ketik jumlah')]].map(([v, l]) => `<button type="button" class="${F.mode === v ? 'aktif' : ''}" data-aksi="u-set" data-k="mode" data-v="${v}">${l}</button>`).join('')}</div>
  ${F.mode === 'lembar' ? `<div class="lembaran">${PECAHAN.map(p => `<label><span>${formatAngka(p)}</span><input class="field input-rp" data-u="lembar.${p}" inputmode="numeric" placeholder="0" aria-label="${T('Jumlah lembar {uang}', { uang: formatAngka(p) })}" value="${F.lembar[p] || ''}"></label>`).join('')}
    <label><span>${T('Koin (Rp)')}</span><input class="field input-rp" data-u="koin" inputmode="numeric" placeholder="0" value="${formatAngka(F.koin)}"></label></div>` : jumlahU('jumlah', F.jumlah, T('Uang di laci'))}
  <div id="hasil-kas">${hasilKasU()}</div>
  ${kakiU(tombolU(T('Tutup kas'), 'data-aksi="u-simpan-kas"'))}`;
};
function hasilKasU() {
  const d = uangDihitung() - laciKas().saldo;
  if (!sudahDihitung()) return `<p class="info-kecil" style="text-align:left">${T('Hitung uang di laci, selisihnya langsung terlihat.')}</p>`;
  return `<div class="kotak-info">${duaSisi(T('Uang di laci'), rp(uangDihitung()))}${duaSisi(d ? (d < 0 ? T('Kurang||kas') : T('Lebih||kas')) : T('Cocok dengan catatan'), d ? rp(Math.abs(d)) : '✓', d ? 'terlambat' : 'cocok-u')}</div>
    ${d ? `<span class="label">${T('Kenapa selisih?')}</span>${chipsU('alasan', [['Salah kembalian', T('Salah kembalian')], ['Lupa dicatat', T('Lupa dicatat')], ['Tidak tahu', T('Tidak tahu')]], F.alasan)}
      <p class="info-kecil" style="text-align:left">${F.alasan === 'Lupa dicatat' ? T('Kalau ingat, tutup lembar ini dan catat dulu yang terlupa supaya laporan lebih tepat.') + ' ' : ''}${T('Saldo laci disesuaikan. Selisihnya tercatat sebagai Selisih kas di laporan untung rugi.')}</p>` : ''}`;
}

function viewKas() {
  const u = U(), kini = kasHariIni(), orang = k => T('oleh {nama}', { nama: esc(k.oleh === S.data.user ? T('Anda') : namaPendek(k.oleh)) });
  const alasan = k => (k.alasan ? esc({ 'Salah kembalian': T('Salah kembalian'), 'Lupa dicatat': T('Lupa dicatat'), 'Tidak tahu': T('Tidak tahu') }[k.alasan] || k.alasan) + ' · ' : '');
  return kepalaU(T('Riwayat tutup kas'), 'beranda') + `
    <section class="kartu"><p class="ket-u">${T('Hari ini')}</p><b class="judul-u">${kini ? teksSelisih(kini.selisih) : T('Belum ditutup')}</b>
      ${kini ? `<p class="ket-u">${alasan(kini)}${orang(kini)}</p>` : ''}
      <button type="button" class="btn ${kini ? 'btn-kedua' : 'btn-utama'} penuh-u" style="margin:12px 0 0" data-aksi="u-tutup-kas">${kini ? T('Hitung ulang') : T('Tutup kas sekarang')}</button></section>
    <section class="kartu" style="padding:4px 16px">${u.tutupKas.slice(0, 60).map(k => barisU(k.selisih ? '⚠️' : '✅', esc(keTanggal(k.tanggal).toLocaleDateString(LOKAL, { weekday: 'long', day: 'numeric', month: 'short' })), alasan(k) + orang(k), angkaKanan(teksSelisih(k.selisih), '', k.selisih ? 'minus' : 'masuk'))).join('') || kosong('🧮', T('Belum pernah tutup kas.'))}</section>
    <section class="kartu" style="padding:4px 16px">${saklarU('data-aksi="u-atur-saklar" data-k="ingatKas"', T('Ingatkan tiap hari'), T('Tombolnya menonjol di Beranda mulai jam 20.00, kalau kas belum ditutup'), u.ingatKas)}</section>`;
}

// ---------- Riwayat (daftar & kalender) ----------

function viewRiwayatUsaha() {
  const f = S.filter, sumber = sumberRiwayat(), q = S.cari.toLowerCase(), saring = S.saringUsaha || '', label = LABEL_JENIS_TRX();
  const kalender = S.modeRiwayat === 'kalender' && f.rentang === 'periode' && !S.pilih;
  const trx = (sumber || []).filter(t => (!f.kategori || t.kategori === f.kategori) && (!f.dompet || t.dompet === f.dompet || t.dompetTujuan === f.dompet) && (!f.oleh || t.oleh === f.oleh)
    && (!q || [t.kategori, t.catatan, t.dompet, t.dompetTujuan, String(t.jumlah)].join(' ').toLowerCase().includes(q) || Object.values((cariPesanan(pesananDariTrx(t.id)) || { isian: {} }).isian).some(v => rapiCari(v).includes(rapiCari(q)))));
  const tampil = trx.filter(t => !saring || jenisTrxUsaha(t) === saring);
  S.trxTampil = tampil.slice(0, S.batasRiwayat);
  const menyaring = q || f.rentang !== 'periode' || f.kategori || f.dompet || f.oleh;
  const jumlahFilter = (f.rentang !== 'periode' ? 1 : 0) + ['kategori', 'dompet', 'oleh'].filter(k => f[k]).length;
  const jenis = Object.assign({ '': T('Semua') }, label, kalender && U().fitur.pesanan ? { pesanan: sebutan() } : {});
  const chips = `<div class="chips chips-lipat">${Object.keys(jenis).map(j => `<button type="button" class="chip ${saring === j ? 'aktif' : ''}" data-aksi="u-saring" data-v="${j}" aria-pressed="${saring === j}">${j ? titikU(j) : ''}${esc(jenis[j])}</button>`).join('')}</div>`;
  return `
    <div class="kepala"><h1>${T('Riwayat')}</h1><div class="kepala-kanan">${f.rentang === 'periode' ? pemilihBulan(true) : `<button type="button" class="chip aktif" data-aksi="hapus-filter" data-k="rentang" aria-label="${T('Kembali ke periode ini')}">📅 ${esc(labelRentang())} ✕</button>`}
      <button type="button" class="tombol-ikon ${jumlahFilter ? 'aktif' : ''}" data-aksi="buka-filter" aria-label="${T('Filter')}">⚙︎</button></div></div>
    ${f.rentang === 'periode' ? `<div class="segmen">${[['daftar', T('Daftar')], ['kalender', T('Kalender')]].map(([v, l]) => `<button type="button" class="${kalender === (v === 'kalender') ? 'aktif' : ''}" data-aksi="u-mode-riwayat" data-v="${v}">${l}</button>`).join('')}</div>` : ''}
    ${kalender ? '' : `<input class="cari" id="cari" type="search" placeholder="${T('Cari catatan, kategori, nominal…')}" value="${esc(S.cari)}">`}
    ${chips}
    <div id="hasil-riwayat">${sumber === null ? KERANGKA_DAFTAR : kalender ? kalenderUsaha(trx, saring) : daftarRiwayatUsaha(tampil, menyaring || saring)}</div>
    ${barPilih()}`;
}

const TAMPIL_JUAL = 3; // penjualan per hari yang langsung terlihat; sisanya diringkas supaya belanja & biaya tidak tenggelam
function daftarRiwayatUsaha(trx, semua) {
  const grup = {}, bukaHari = S.hariDibuka || {};
  trx.slice(0, S.batasRiwayat).forEach(t => (grup[t.tanggal] = grup[t.tanggal] || []).push(t));
  return (Object.keys(grup).sort().reverse().map(tgl => {
    const daftar = grup[tgl], jual = daftar.filter(t => jenisTrxUsaha(t) === 'jual');
    const lipat = !semua && !S.pilih && !bukaHari[tgl] && jual.length > TAMPIL_JUAL + 1 ? jual.slice(TAMPIL_JUAL) : [];
    return `<div class="grup-tanggal"><span>${esc(labelTanggal(tgl))}</span><span>${jual.length ? T('Jual {jumlah}', { jumlah: rp(total(jual, TIPE.MASUK)) }) : ''}</span></div>
      <section class="kartu" style="padding:4px 16px">${daftar.filter(t => !lipat.includes(t)).map(itemTrx).join('')}
      ${lipat.length ? `<button type="button" class="baris baris-lipat" data-aksi="u-buka-hari" data-tgl="${tgl}"><span>${T('{n} penjualan lainnya', { n: lipat.length })}</span><span>+${rp(total(lipat, TIPE.MASUK))}</span></button>` : ''}</section>`;
  }).join('') || `<section class="kartu">${kosong('🔍', T('Tidak ada catatan yang cocok.'))}</section>`)
    + (trx.length > S.batasRiwayat ? `<button type="button" class="tombol-tambah" data-aksi="riwayat-lagi">${T('Tampilkan lebih banyak ({n} lagi)', { n: trx.length - S.batasRiwayat })}</button>` : '');
}

const titikU = j => `<i class="titik-u j-${j}" aria-hidden="true"></i>`;
function kalenderUsaha(trx, saring) {
  const r = SERVER.rentangPeriode(S.bulan, S.data.mulaiPeriode || 1), hari = [], label = Object.assign(LABEL_JENIS_TRX(), { pesanan: sebutan() });
  for (let d = keTanggal(r.awal); tanggalIso(d) <= r.akhir; d.setDate(d.getDate() + 1)) hari.push(tanggalIso(d));
  const pes = U().fitur.pesanan ? U().pesananDaftar.filter(p => p.jenis !== 'Nota') : [];
  const isi = tgl => trx.filter(t => t.tanggal === tgl && (!saring || jenisTrxUsaha(t) === saring));
  const pesHari = tgl => (saring && saring !== 'pesanan' ? [] : pes.filter(p => p.tanggal === tgl));
  const ada = {};
  hari.forEach(tgl => { ada[tgl] = [...new Set(isi(tgl).map(jenisTrxUsaha).filter(j => j !== 'lain').concat(pesHari(tgl).length ? ['pesanan'] : []))]; });
  const urut = Object.keys(label);
  const pilih = hari.includes(S.hariKalender) ? S.hariKalender : hari.includes(hariIni()) ? hariIni() : hari[0];
  const daftar = isi(pilih), daftarPes = pesHari(pilih);
  return `<section class="kartu kalender-riwayat">
      <div class="kal-hari">${NAMA_HARI_PENDEK.map(h => `<span>${h}</span>`).join('')}</div>
      <div class="kal-grid">${'<span></span>'.repeat((keTanggal(hari[0]).getDay() + 6) % 7)}${hari.map(tgl => { const j = urut.filter(x => ada[tgl].includes(x)); return `<button type="button" class="hari-kal ${tgl === pilih ? 'pilih' : ''} ${tgl === hariIni() ? 'ini' : ''}" data-aksi="pilih-hari-kal" data-tgl="${tgl}"
        aria-label="${esc(labelTanggal(tgl))}: ${esc(j.map(x => label[x]).join(', ') || T('kosong'))}"><span>${+tgl.slice(8)}</span><span class="titik-titik">${j.map(titikU).join('')}</span></button>`; }).join('')}</div>
    </section>
    <div class="grup-tanggal"><span>${esc(labelTanggal(pilih))}</span></div>
    <section class="kartu" style="padding:4px 16px">${daftar.map(itemTrx).join('')}${daftarPes.map(p => `<button type="button" class="baris" data-aksi="u-pesanan" data-id="${esc(p.id)}" data-asal="riwayat"><span class="ikon-bulat">📋</span>
      <span class="isi"><b>${esc(p.pelanggan)}</b><small>${esc(sebutan())} · ${esc(isiPesanan(p))} · ${esc(namaTahap(p.tahap))}</small></span>${angkaKanan(rp(p.total), p.jam ? esc(jamTampil(p.jam)) : '')}</button>`).join('')}
      ${daftar.length || daftarPes.length ? '' : kosong('🗓️', T('Tidak ada catatan di tanggal ini.'))}</section>`;
}

// ---------- Laporan untung rugi ----------

function untungPeriode(b) {
  const x = S.data.bulanan[b] || { masuk: 0, keluar: 0, kategori: {}, kategoriMasuk: {} };
  const stok = Object.keys(x.kategori).filter(k => U().stok.includes(k)).reduce((a, k) => a + x.kategori[k], 0);
  const jual = x.kategoriMasuk[KATEGORI_USAHA.JUAL] || 0;
  return { jual, lain: Object.keys(x.kategoriMasuk).filter(k => k !== KATEGORI_USAHA.JUAL).map(k => [k, x.kategoriMasuk[k]]), stok, kotor: jual - stok,
    biaya: Object.keys(x.kategori).filter(k => !U().stok.includes(k)).map(k => [k, x.kategori[k]]).sort((a, b2) => b2[1] - a[1]), untung: x.masuk - x.keluar };
}

function viewLaporanUsaha() {
  const x = untungPeriode(S.bulan), baris = (l, v, k = '') => `<tr class="${k}"><th scope="row">${l}</th><td>${rp(v)}</td></tr>`;
  const per100 = x.jual ? Math.round(x.untung / x.jual * 100) * 1000 : 0;
  return `
    <div class="kepala"><h1>${T('Laporan')}</h1>${pemilihBulan()}</div>
    <p class="judul-cetak">${T('Laporan untung rugi {bulan}', { bulan: esc(namaBulan(S.bulan)) })} · ${esc(U().nama)} · ${T('dicetak {tanggal}', { tanggal: esc(tanggalPendek(hariIni())) })}</p>
    <section class="kartu"><h3>${T('Untung rugi')}</h3><table class="tabel-u"><tbody>
      ${baris(T('Penjualan'), x.jual)}${baris(T('Belanja stok'), -x.stok)}${baris(T('Untung kotor'), x.kotor, 'jml')}
      ${x.lain.map(([k, v]) => baris(k === 'Lainnya' ? T('Pemasukan lain') : esc(namaT(k)), v, 'anak')).join('')}${x.biaya.map(([k, v]) => baris(esc(namaT(k)), -v, 'anak')).join('')}
      ${baris(x.untung < 0 ? T('Rugi bersih') : T('Untung bersih'), x.untung, 'jml akhir')}</tbody></table>
      ${per100 > 0 ? `<p class="ket-u" style="margin-top:8px">${T('Dari tiap Rp100.000 penjualan, untungnya sekitar {jumlah}.', { jumlah: rp(per100) })}</p>` : ''}</section>
    ${grafikUsaha()}
    ${kartuPosisiUsaha(x.untung)}
    <div class="aksi-laporan"><button type="button" class="tombol-tambah" data-aksi="cetak-laporan">${T('🖨️ Cetak / simpan PDF')}</button></div>`;
}

function geserPeriode(b, n) { const d = keTanggal(b); d.setMonth(d.getMonth() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

/** Batang berpasangan penjualan & untung bersih, 6 periode sampai yang sedang dilihat; tabelnya untuk angka persis. */
function grafikUsaha() {
  const bulan = [-5, -4, -3, -2, -1, 0].map(n => geserPeriode(S.bulan, n)), data = bulan.map(untungPeriode);
  if (!data.some(x => x.jual || x.untung)) return '';
  const maks = Math.max(1, ...data.map(x => Math.max(x.jual, x.untung))), min = Math.min(0, ...data.map(x => x.untung));
  const T0 = 14, B0 = 138, y = v => T0 + (maks - v) / (maks - min) * (B0 - T0);
  const pendek = b => keTanggal(b).toLocaleDateString(LOKAL, { month: 'short' });
  const batang = (x, v, warna, ket) => v ? `<rect x="${x}" y="${Math.min(y(v), y(0)).toFixed(1)}" width="15" height="${Math.max(1.5, Math.abs(y(v) - y(0))).toFixed(1)}" rx="3" fill="var(${warna})"><title>${ket}</title></rect>` : '';
  return `<section class="kartu"><h3>${T('6 bulan terakhir')}</h3>
    <div class="legenda-u"><span><i style="background:var(--seri-1)"></i>${T('Penjualan')}</span><span><i style="background:var(--seri-2)"></i>${T('Untung bersih')}</span></div>
    <svg class="grafik-u" viewBox="0 0 320 162" role="img" aria-label="${T('Penjualan dan untung bersih 6 bulan terakhir')}">
      ${[maks, maks / 2, 0].concat(min < 0 ? [min] : []).map(v => `<line x1="38" x2="320" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line)"/><text x="0" y="${(y(v) + 4).toFixed(1)}">${v ? rpPendek(Math.round(v)) : 0}</text>`).join('')}
      ${data.map((x, i) => { const kiri = 45 + i * 46; return batang(kiri, x.jual, '--seri-1', `${pendek(bulan[i])}: ${T('Penjualan')} ${rp(x.jual)}`) + batang(kiri + 17, x.untung, '--seri-2', `${pendek(bulan[i])}: ${T('Untung bersih')} ${rp(x.untung)}`) + `<text x="${kiri + 16}" y="158" text-anchor="middle">${pendek(bulan[i])}</text>`; }).join('')}</svg>
    <details class="tabel-data"><summary>${T('Lihat sebagai tabel')}</summary><table><thead><tr><th>${T('Bulan')}</th><th>${T('Penjualan')}</th><th>${T('Untung bersih')}</th></tr></thead><tbody>${data.map((x, i) => `<tr><td>${pendek(bulan[i])}</td><td>${rp(x.jual)}</td><td>${rp(x.untung)}</td></tr>`).join('')}</tbody></table></details></section>`;
}

/** Dari untung ke uang di kas: selisihnya selalu habis dijelaskan (lihat posisiUsaha_ di db.js). */
function kartuPosisiUsaha(untung) {
  const p = U().posisi[S.bulan];
  if (!p) return '';
  const a = p.awal, z = p.akhir;
  const baris = [[T('Uang usaha di awal'), a.kas, ''], [untung < 0 ? T('Rugi bersih') : T('Untung bersih'), untung, ''], [T('Diambil untuk pribadi'), -p.ambil], [T('Tambahan modal'), p.modal],
    [z.piutang > a.piutang ? T('Kasbon pelanggan bertambah') : T('Kasbon pelanggan dibayar'), a.piutang - z.piutang], [z.utang > a.utang ? T('Belanja belum dibayar') : T('Utang pemasok dibayar'), z.utang - a.utang],
    [z.dp > a.dp ? T('DP pesanan belum selesai') : T('DP jadi penjualan'), z.dp - a.dp]].filter((x, i) => i < 2 || x[1]);
  return `<section class="kartu"><h3>${T('Kenapa uang di kas beda dengan untung?')}</h3><table class="tabel-u"><tbody>${baris.map(x => `<tr><th scope="row">${x[0]}</th><td>${rp(x[1])}</td></tr>`).join('')}
    <tr class="jml"><th scope="row">${S.bulan === periodeSekarang() ? T('Uang usaha sekarang') : T('Uang usaha di akhir')}</th><td>${rp(z.kas)}</td></tr></tbody></table></section>`;
}

// ---------- Tempat uang & Pengaturan ----------

function viewTempatUang() {
  return kepalaU(T('Tempat uang'), 'lainnya') + `
    <section class="kartu"><p class="ket-u">${T('Uang usaha')}</p><div class="angka-besar">${rp(uangUsaha())}</div></section>
    <section class="kartu" style="padding:4px 16px">${dompetBiasa().map(w => barisU(ilus(w.ikon), esc(namaT(w.nama)), w.nama === U().cara.tunai ? T('Dihitung saat tutup kas') : '', angkaKanan(rp(w.saldo), '', w.saldo < 0 ? 'minus' : ''), `data-aksi="edit-dompet" data-nama="${esc(w.nama)}"`)).join('')}</section>
    <button type="button" class="tombol-tambah" data-aksi="tambah-dompet">${T('＋ Tambah tempat uang')}</button>
    <button type="button" class="tombol-tambah" style="margin-top:10px" data-aksi="cepat-transfer">${T('🔁 Pindah uang')}</button>`;
}

/** Bagian "Usaha" & "Fitur yang dipakai" di halaman Pengaturan (dipanggil viewLainnya). */
function bagianPengaturanUsaha(baris) {
  const u = U(), rutin = daftarRutin(), c = cfgPesanan();
  return `
    <h2 class="judul-bagian">${T('Usaha||judul')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${baris('u-profil', (JENIS_USAHA[u.jenis] || JENIS_USAHA.lain).ikon, T('Profil usaha'), esc(u.nama) + ' · ' + T('tampil di nota'))}
      ${baris('u-tab', svg('qr'), T('QRIS usaha'), u.qris ? T('Gambar sudah diunggah') : T('Belum ada gambar'), 'data-tab="qris"')}
      ${baris('u-tab', '💵', T('Tempat uang'), dompetBiasa().map(w => esc(namaT(w.nama))).join(', '), 'data-tab="dompet"')}
      ${u.fitur.pesanan || c.jenis.some(j => j.langsung) ? baris('u-atur-pesanan', '📋', T('Atur pesanan'), esc(sebutan()) + ' · ' + T('{n} jenis', { n: c.jenis.length })) : ''}
      ${laciKas() ? baris('u-tab', '🧮', T('Tutup kas'), T('Riwayat dan pengingat'), 'data-tab="kas"') : ''}
      ${baris('kelola-kategori', '🏷️', T('Kategori belanja & biaya'), T('Tambah, ubah nama, atau hapus kategori'))}
      ${baris('kelola-rutin', '🔁', T('Biaya rutin'), rutin.length ? T('{n} rutin · berikutnya {nama}, {tanggal}', { n: rutin.length, nama: esc(rutin[0].nama), tanggal: esc(tanggalPendek(rutin[0].berikutnya)) }) : T('Gaji, sewa, listrik'))}
      ${baris('buku', '📒', T('Ganti buku'), (S.data.buku || []).map(b => esc(namaT(b.nama))).join(', '))}
    </section>
    <h2 class="judul-bagian">${T('Fitur yang dipakai')}</h2>
    <section class="kartu" style="padding:4px 16px">
      ${saklarU('data-aksi="u-atur-saklar" data-k="fitur.kasbon"', '🧾 ' + T('Kasbon'), T('Pelanggan dan pemasok'), u.fitur.kasbon)}
      ${saklarU('data-aksi="u-atur-saklar" data-k="fitur.pesanan"', '📋 ' + esc(sebutan()), T('Pesanan dengan tahapan dan DP'), u.fitur.pesanan)}
    </section>`;
}
FORM_U.profil = () => `${isianU('nama', T('Nama usaha'), F.nama, { maks: 40 })}<p class="info-kecil" style="text-align:left">${T('Nama ini tampil di Beranda dan nota.')}</p>${kakiU(tombolU(T('Simpan'), 'data-aksi="u-simpan-profil"'))}`;

const VIEW_USAHA = {
  beranda: viewBerandaUsaha, riwayat: viewRiwayatUsaha, laporan: viewLaporanUsaha, lainnya: () => viewLainnya(), dompet: viewTempatUang,
  pesanan: viewPesanan, 'pesanan-rinci': viewPesananRinci, 'pesanan-atur': viewAturPesanan, 'jenis-ubah': viewUbahJenis, pelanggan: viewPelanggan, 'pelanggan-rinci': viewPelangganRinci,
  kasbon: viewKasbon, 'kasbon-rinci': viewKasbonRinci, qris: viewQris, kas: viewKas,
};

// ---------- Membuat buku baru: pilih jenis → usaha apa → uang usaha ----------
// Langkah yang sama dipakai lembar "Buku baru" dan layar pengguna baru (BB.setup). Pilihan Keluarga di layar pengguna
// baru diteruskan ke viewSetup yang sudah ada.

let BB = null; // { langkah, jenis, usaha, nama, saldo: {}, lain: [], email, setup }
const bbAwal = setup => ({ setup, langkah: 'jenis', jenis: '', usaha: '', nama: '', saldo: {}, lain: [], email: '' });

function bukaBukuBaru() {
  BB = bbAwal(false);
  bukaSheet(T('Buku baru'), '<div id="buku-baru"></div>');
  gambarBukuBaru();
}
function gambarBukuBaru() {
  if (!BB) return;
  if (BB.setup) { renderSetup(); return window.scrollTo(0, 0); }
  const el = $('#buku-baru');
  if (!el) return;
  $('#sheet-judul').textContent = { jenis: T('Buku baru'), keluarga: T('Buku keluarga'), usaha: T('Tentang usaha'), modal: T('Uang usaha sekarang') }[BB.langkah];
  el.innerHTML = htmlBukuBaru();
  const panel = document.querySelector('.sheet-panel');
  if (panel) panel.scrollTop = 0;
}

const kartuJenis = (v, ikon, judul, sub, isi) => `<button type="button" class="kartu-jenis ${BB.jenis === v ? 'aktif' : ''}" data-aksi="bb-jenis" data-v="${v}" data-jenis="${v}" aria-pressed="${BB.jenis === v}">
  <span class="atas"><span class="ikon-bulat">${ikon}</span><span><b>${judul}</b><small>${sub}</small></span></span><ul>${isi.map(x => `<li>${x}</li>`).join('')}</ul></button>`;

function htmlBukuBaru() {
  if (BB.langkah === 'jenis') return `
    <p class="ket-u" style="margin-bottom:12px">${BB.setup ? T('Mau mencatat keuangan apa?') : T('Buku ini untuk mencatat apa?')}</p>
    ${kartuJenis(JENIS_BUKU.KELUARGA, '👨‍👩‍👧', T('Keuangan keluarga'), T('Uang rumah tangga atau pribadi'), [T('Pemasukan, pengeluaran, dan anggaran'), T('Tagihan rutin dan tabungan')])}
    ${kartuJenis(JENIS_BUKU.USAHA, '🏪', T('Catatan usaha'), T('Toko, bengkel, jualan online, atau jasa'), [T('Penjualan, belanja stok, dan untung'), T('Pesanan pelanggan, kasbon, dan nota')])}
    <button type="button" class="btn btn-utama penuh-u" data-aksi="bb-lanjut" ${BB.jenis ? '' : 'disabled'}>${T('Lanjut')}</button>
    <p class="info-kecil">${T('Jenis buku tidak bisa diganti setelah buku dibuat.')}${BB.setup ? ' ' + T('Anda bisa punya keduanya: buku lain dibuat dari Pengaturan → Buku keuangan.') : ''}</p>`;
  const kembali = `<button type="button" class="tombol-teks" style="padding-left:0" data-aksi="bb-kembali">‹ ${T('Kembali')}</button>`;
  if (BB.langkah === 'keluarga') return `${kembali}
    <div class="grup-form"><label class="label" for="b-nama">${T('Nama buku')}</label>${chipTemplat(TEMPLAT_BUKU.map(n => ['📒', n]), 'templat-buku')}
      <input class="field" id="b-nama" maxlength="40" placeholder="${T('mis. Pribadi atau Orang Tua')}"></div>
    ${kakiU(tombolU(T('Buat buku'), 'data-aksi="buat-buku"'))}`;
  const u = JENIS_USAHA[BB.usaha];
  if (BB.langkah === 'usaha') return `${kembali}
    <span class="label">${T('Usaha apa?')}</span>
    <div class="grid-pilih kisi-usaha">${Object.keys(JENIS_USAHA).map(k => `<button type="button" class="pilihan ${k === BB.usaha ? 'aktif' : ''}" data-aksi="bb-usaha" data-v="${k}" aria-pressed="${k === BB.usaha}"><span>${JENIS_USAHA[k].ikon}</span>${JENIS_USAHA[k].label}</button>`).join('')}</div>
    <div class="grup-form"><label class="label" for="bb-nama">${T('Nama usaha')}</label><input class="field" id="bb-nama" data-bb="nama" maxlength="40" autocomplete="off" placeholder="${T('mis. Dapur Kue Sari')}" value="${esc(BB.nama)}"></div>
    ${u ? `<span class="label">${T('Jenis pesanan yang disiapkan')}</span>
      <section class="kartu" style="padding:4px 16px">${u.jenis.map(x => barisU(ilus(x[0]), esc(namaT(x[1])), ketJenis(jenisDariContoh(x, '')))).join('')}</section>
      <span class="label">${T('Kategori yang disiapkan')}</span><div class="chips chips-lipat">${[u.stok, u.alat].concat(BIAYA_UMUM).map(([n, i]) => `<span class="chip">${i} ${esc(namaT(n))}</span>`).join('')}</div>
      <p class="info-kecil" style="text-align:left">${T('Semuanya bisa diubah nanti.')}</p>` : ''}
    <button type="button" class="btn btn-utama penuh-u" data-aksi="bb-lanjut" ${u ? '' : 'disabled'}>${T('Lanjut')}</button>`;
  return `${kembali}
    <p class="ket-u" style="margin-bottom:12px">${T('Isi uang yang khusus dipakai untuk usaha. Boleh dikira-kira dulu. Dicatat sebagai modal awal, bukan penjualan.')}</p>
    <section class="kartu" style="padding:4px 16px">${tempatUangBB().map(([n, i]) => `<label class="baris baris-input"><span class="ikon-bulat">${ilus(i)}</span><span class="isi"><b>${esc(namaT(n))}</b></span>
      <input class="field input-rp" data-bb-saldo="${esc(n)}" inputmode="numeric" placeholder="0" aria-label="${esc(namaT(n))}" value="${formatAngka(BB.saldo[n])}"></label>`).join('')}</section>
    <div class="salin" style="margin-bottom:16px"><input class="field" id="bb-lain" maxlength="40" placeholder="${T('Tempat uang lain, mis. BCA')}"><button type="button" class="btn btn-hapus" data-aksi="bb-tambah">${T('Tambah')}</button></div>
    <div class="grup-form"><label class="label" for="bb-email">${T('Catat bersama karyawan atau rekan? (opsional)')}</label><input class="field" id="bb-email" data-bb="email" type="email" inputmode="email" placeholder="${T('nama@gmail.com')}" value="${esc(BB.email)}"></div>
    <button type="button" class="btn btn-utama penuh-u" data-aksi="bb-buat">${T('Buat buku')}</button>`;
}
const tempatUangBB = () => TEMPAT_UANG_USAHA.concat(BB.lain.map(n => [n, (typeof ILUSTRASI !== 'undefined' && ILUSTRASI.tebakMerek(n)) || '👛']));

/** Layar pengguna baru sebelum memilih "Keuangan keluarga" (dipanggil viewSetup). */
function viewSetupJenis() {
  if (!BB || !BB.setup) BB = bbAwal(true);
  const awal = BB.langkah === 'jenis';
  return `<div class="kepala"><div><small>${T('Selamat datang,')}</small><h1>${esc(namaPendek(S.data.user))} 👋</h1></div></div>
    ${awal ? tombolCekUndangan() : ''}
    <div id="buku-baru">${htmlBukuBaru()}</div>
    ${awal ? `<p class="info-kecil">${T('Sudah punya spreadsheet Dompet Keluarga sendiri?')}</p>
      <div style="text-align:center"><button type="button" class="tombol-teks" data-aksi="pilih-db">${T('Pilih dari Google Drive')}</button></div>
      <button type="button" class="tombol-tambah" data-aksi="keluar">${DEMO.aktif() ? T('Akhiri mode coba') : T('Keluar dari {email}', { email: esc(S.data.user) })}</button>` : ''}`;
}

function buatUsahaBaru() {
  const u = JENIS_USAHA[BB.usaha], email = BB.email.trim(), setup = BB.setup;
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast(T('Format email tidak valid.'), true);
  const beri = (awalan, daftar) => daftar.map((nama, i) => ({ id: awalan + (i + 1), nama }));
  const tahap = beri('t', u.tahap.slice(0, -1)).concat([{ id: TAHAP_AKHIR, nama: u.tahap[u.tahap.length - 1] }]);
  const nama = BB.nama.trim();
  gantiBuku('buatBukuUsaha', [{
    nama, jenis: BB.usaha, email, stok: [u.stok], biaya: [u.alat].concat(BIAYA_UMUM), cara: { tunai: TEMPAT_UANG_USAHA[0][0], transfer: TEMPAT_UANG_USAHA[1][0], qris: TEMPAT_UANG_USAHA[2][0] },
    pesanan: { nama: u.nama, waktu: u.waktu, isian: [], jenis: u.jenis.map((x, i) => jenisDariContoh(x, 'j' + (i + 1))), tahap }, dompet: tempatUangBB().map(([n, ikon]) => ({ nama: n, ikon, saldoAwal: BB.saldo[n] || 0 })),
  }], T('Buku {nama} dibuat ✔ Ketuk Jual untuk mencatat penjualan pertama.', { nama })).then(() => { if (S.data && S.data.jenisBuku === JENIS_BUKU.USAHA) BB = null; else if (setup) gambarBukuBaru(); });
}

// ---------- Aksi ----------

/** Setelah menyimpan: tetap di halaman yang dibuka, atau pindah ke `tab`. */
const pindahTabU = tab => { S.tab = tab; render(); window.scrollTo(0, 0); };
/** Mengubah pengaturan usaha tanpa menutup halaman; saklar langsung berubah lalu disamakan dengan spreadsheet. */
async function aturUsahaCepat(el, patch, pesan) {
  el.disabled = true;
  loading(true);
  try { await api('aturUsaha', patch); await muat(); if (pesan) toast(pesan); return true; } catch (e) {
    if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true);
    return false;
  } finally { el.disabled = false; loading(false); }
}
function isiKeF(jalur, nilai) {
  const k = jalur.split('.');
  let o = F;
  k.slice(0, -1).forEach(x => { o = o[x]; });
  o[k[k.length - 1]] = nilai;
}
/** Isian milik jenis ini saja (sisa isian jenis lain tidak ikut tersimpan). */
const isianDari = j => Object.fromEntries(j.isian.map(x => [x.id, String(F.isian[x.id] || '').trim()]));
/** Pesanan lama yang diubah: nama isian yang sudah tidak ada di pengaturan tetap tersimpan. */
function gabungCatat(p, j) {
  const c = catatJenis(j);
  isianPesanan(p).forEach(x => { if (!c.f[x.id]) c.f[x.id] = [(p.catat && p.catat.f[x.id] && p.catat.f[x.id][0]) || x.nama, x.bentuk, x.nota ? 1 : 0]; });
  return c;
}
const wajibJumlah = () => (F.jumlah > 0 ? true : (toast(T('Isi jumlahnya dulu.'), true), false));
const wajibNama = () => (String(F.nama).trim() ? true : (toast(T('Isi nama pelanggannya dulu.'), true), false));

const AKSI_LAMA = { tambah: AKSI['tambah-trx'], edit: AKSI['edit-trx'], duplikat: null };
Object.assign(AKSI, {
  'tambah-trx': (el, e) => (bukuUsaha() ? bukaCatatUsaha() : AKSI_LAMA.tambah(el, e)),
  'edit-trx': (el, e) => {
    const id = bukuUsaha() && !S.pilih && pesananDariTrx(el.dataset.id);
    if (id && !cariPesanan(id) && navigator.onLine && !S.offline) { // pesanan lama yang tidak ikut dimuat
      loading(true);
      return api('ambilPesanan', id).then(p => { U().pesananDaftar.push(p); PETA_PESANAN = null; AKSI['edit-trx'](el, e); }, () => AKSI_LAMA.edit(el, e)).finally(() => loading(false));
    }
    if (id && cariPesanan(id)) { S.pesananId = id; S.asalPesanan = VIEW_USAHA[S.tab] && S.tab !== 'pesanan-rinci' ? S.tab : 'pesanan'; return bukaHalaman('pesanan-rinci'); }
    return AKSI_LAMA.edit(el, e);
  },
  // Halaman
  'u-tab': el => { S.asalPesanan = ''; bukaHalaman(el.dataset.tab); },
  'u-pesanan': el => { S.pesananId = el.dataset.id; S.asalPesanan = el.dataset.asal || 'pesanan'; bukaHalaman('pesanan-rinci'); },
  'u-pelanggan': el => { S.pelangganNama = el.dataset.nama; bukaHalaman('pelanggan-rinci'); },
  'u-orang': el => { S.orangKasbon = el.dataset.nama; bukaHalaman('kasbon-rinci'); },
  'u-pilih-tahap': el => { S.tahapPesanan = el.dataset.v; render(); },
  'u-sisi-kasbon': el => { S.sisiKasbon = el.dataset.v; render(); },
  'u-saring': el => { S.saringUsaha = el.dataset.v; render(); },
  'u-buka-hari': el => { S.hariDibuka = Object.assign({}, S.hariDibuka, { [el.dataset.tgl]: true }); render(); },
  'u-mode-riwayat': el => { S.modeRiwayat = el.dataset.v; if (S.saringUsaha === 'pesanan') S.saringUsaha = ''; tulisHp('dk_mode_riwayat', S.modeRiwayat); render(); },
  // Isian form
  'u-set': el => {
    const k = el.dataset.k, v = el.dataset.v;
    if (F[k] === v && k !== 'alasan') return;
    F[k] = v;
    if (F.form === 'kas' && k === 'alasan') { $('#hasil-kas').innerHTML = hasilKasU(); return; }
    if (k === 'buku') return muatDompetKeluarga();
    gambarFormU();
    if (F.form === 'nota') siapkanNota();
  },
  'u-saklar': el => { F[el.dataset.k] = !F[el.dataset.k]; gambarFormU(); if (F.form === 'nota') siapkanNota(); },
  'u-tanggal': el => { F.tanggalLain = el.dataset.v === 'lain'; if (!F.tanggalLain) F.tanggal = el.dataset.v; gambarFormU(); },
  'u-tambah-rincian': el => {
    F.rincian.push({ n: '', h: 0, j: Number(el.dataset.j) });
    gambarFormU();
    const i = document.querySelector(`[data-u="rincian.${F.rincian.length - 1}.n"]`);
    if (i) i.focus();
  },
  'u-hapus-rincian': el => { F.rincian.splice(Number(el.dataset.i), 1); gambarFormU(); },
  // Mencatat
  'u-jual': el => {
    const a = jenisAktif();
    // Usaha yang semua jenisnya langsung selesai (mis. pulsa): tombol Jual langsung ke form berisian.
    if (!el.dataset.biasa && !el.dataset.cara && a.length && a.every(j => j.langsung)) return bukaLangsung(a[0]);
    bukaJual(el.dataset.cara);
  },
  'u-jenis': el => {
    const j = jenisAktif().find(x => x.id === el.dataset.v), bawa = F && ['langsung', 'pesanan', 'jual'].includes(F.form) && !$('#sheet').hidden ? { nama: F.nama } : { nama: '' };
    if (F && F.jenis && j && F.jenis.id === j.id && !$('#sheet').hidden) return;
    if (!j) return bukaJual('', bawa);
    if (j.langsung) return bukaLangsung(j, bawa);
    bukaFormPesanan(null, null, j);
    if (bawa.nama && F.form === 'pesanan') { F.nama = bawa.nama; F.wa = (pelangganDari(bawa.nama) || { wa: '' }).wa; gambarFormU(); }
  },
  'u-pil': el => {
    const id = el.dataset.id, v = el.dataset.v;
    F.lain = Object.assign({}, F.lain, { [id]: !v });
    F.isian[id] = v && F.isian[id] === v ? '' : v; // ketuk lagi = batal memilih
    gambarFormU();
    const i = !v && document.getElementById('u-isian-' + id);
    if (i) i.focus();
  },
  'u-isi-lagi': () => {
    const p = pesananTerakhir();
    if (!p) return;
    F.jenis.isian.forEach(x => { if (p.isian[x.id]) F.isian[x.id] = p.isian[x.id]; });
    if (F.form === 'langsung' && !F.jumlah) F.jumlah = p.total;
    gambarFormU();
  },
  'u-simpan-langsung': el => {
    if (!isianLengkap() || !wajibJumlah()) return;
    const kasbon = F.cara === 'kasbon', j = F.jenis, cara = F.cara, tanggal = F.tanggal, jumlah = F.jumlah;
    if (kasbon && !wajibNama()) return;
    if (!cara) return toast(T('Pilih uangnya masuk ke mana.'), true);
    F.idNota = F.idNota || 'po-' + crypto.randomUUID();
    const lagi = el.dataset.lagi, pesanan = { jenis: 'Nota', idBaru: F.idNota, pelanggan: F.nama, tanggal, isian: isianDari(j), catat: catatJenis(j), rincian: [{ n: namaT(j.nama), h: jumlah, j: 0 }], dompet: cara, kasbon, tenggat: F.tenggat };
    const formLagi = () => bukaLangsung(j, { cara: kasbon ? undefined : cara, tanggal });
    const tunda = () => { simpanTertunda({ idBaru: pesanan.idBaru, tipe: TIPE.MASUK, jumlah, kategori: KATEGORI_USAHA.JUAL, dompet: kasbon ? F.nama.trim() : cara, tanggal, catatan: namaT(j.nama), pesanan }); if (lagi) formLagi(); return true; };
    if (S.offline || !navigator.onLine) return tunda();
    kirim(el, 'simpanPesanan', [pesanan], id => {
      toast(T('{nama} {jumlah} tersimpan ✔', { nama: namaT(j.nama), jumlah: rp(jumlah) }));
      if (lagi) return formLagi();
      if (cariPesanan(id)) { S.pesananId = id; S.asalPesanan = S.tab === 'pesanan' || S.tab === 'riwayat' ? S.tab : 'beranda'; pindahTabU('pesanan-rinci'); }
    }, e => e.jaringan && tunda());
  },
  'u-ubah-isian': el => { const p = cariPesanan(el.dataset.id); bukaFormU(T('Ubah isian'), { form: 'ubahIsian', id: p.id, jenis: jenisPesanan(p), isian: Object.assign({}, p.isian) }); },
  'u-simpan-isian': el => { if (isianLengkap()) kirim(el, 'ubahIsianPesanan', [F.id, F.isian, gabungCatat(cariPesanan(F.id), F.jenis)], T('Tersimpan ✔')); },
  'u-salin': async el => {
    try { await navigator.clipboard.writeText(el.dataset.v); toast(T('{nama} disalin ✔', { nama: el.dataset.nama })); } catch (e) { toast(T('Tidak bisa menyalin. Tekan lama teksnya untuk menyalin.'), true); }
  },
  'u-saring-jenis': el => { S.jenisPesanan = el.dataset.v; render(); },
  'u-belanja': el => bukaBelanja(el.dataset.cara ? { cara: el.dataset.cara } : null),
  'u-biaya': () => bukaBiaya(),
  'u-ambil': () => bukaAmbil(),
  'u-modal': () => { if (terkunciBayar()) return bukaFormBayar(); bukaFormU(T('Tambah modal'), { form: 'modal', jumlah: 0, cara: dompetAwalU('modal'), catatan: '', tanggal: hariIni() }); },
  'u-simpan-jual': el => {
    if (!wajibJumlah()) return;
    const kasbon = F.cara === 'kasbon', nama = F.nama.trim();
    if (kasbon && !wajibNama()) return;
    if (!F.cara) return toast(T('Pilih uangnya masuk ke mana.'), true);
    const t = { tipe: TIPE.MASUK, jumlah: F.jumlah, kategori: KATEGORI_USAHA.JUAL, dompet: kasbon ? nama : F.cara, tanggal: F.tanggal, catatan: F.catatan };
    if (kasbon) t.orang = { tenggat: F.tenggat };
    const cara = F.cara, lagi = el.dataset.lagi;
    simpanTrxU(el, t, () => toast(T('Penjualan {jumlah} tersimpan ✔', { jumlah: rp(t.jumlah) })), lagi ? () => bukaJual(cara) : null);
  },
  'u-simpan-nota': el => {
    const rincian = rincianSiap();
    if (!rincian) return;
    if (F.cara === 'kasbon' && !wajibNama()) return;
    F.idNota = F.idNota || 'po-' + crypto.randomUUID();
    kirim(el, 'simpanPesanan', [{ jenis: 'Nota', idBaru: F.idNota, pelanggan: F.nama, tanggal: F.tanggal, rincian, dompet: F.cara, kasbon: F.cara === 'kasbon', tenggat: F.tenggat }], id => {
      toast(T('Penjualan {jumlah} tersimpan ✔', { jumlah: rp(jumlahRincian(rincian)) }));
      if (cariPesanan(id)) bukaKirimNota({ id });
    });
  },
  'u-simpan-belanja': el => {
    if (!wajibJumlah()) return;
    const utang = F.cara === 'utang', nama = F.nama.trim();
    if (utang && !nama) return toast(T('Isi beli dari siapa dulu.'), true);
    if (!utang) ingatDompetU('belanja', F.cara);
    const t = { tipe: TIPE.KELUAR, jumlah: F.jumlah, kategori: F.kategori, dompet: utang ? nama : F.cara, tanggal: F.tanggal, catatan: nama };
    if (utang) t.orang = { tenggat: F.tenggat, pemasok: true };
    simpanTrxU(el, t, T('Belanja stok tersimpan ✔'));
  },
  'u-simpan-biaya': el => {
    if (!wajibJumlah()) return;
    if (!F.kategori) return toast(T('Pilih untuk apa dulu.'), true);
    ingatDompetU('biaya', F.cara);
    simpanTrxU(el, { tipe: TIPE.KELUAR, jumlah: F.jumlah, kategori: F.kategori, dompet: F.cara, tanggal: F.tanggal, catatan: F.catatan, ulang: F.ulang ? 'Bulanan' : '' }, T('Biaya tersimpan ✔'));
  },
  'u-simpan-ambil': el => {
    if (!wajibJumlah()) return;
    ingatDompetU('ambil', F.cara);
    if (!F.ke) return simpanTrxU(el, { tipe: TIPE.TRANSFER, jumlah: F.jumlah, dompet: F.cara, dompetTujuan: DOMPET_USAHA.PRIBADI, tanggal: F.tanggal }, T('Tersimpan ✔'));
    if (!F.tujuan) return toast(F.dompetKel === null ? T('Dompet buku Keluarga masih dimuat. Coba sebentar lagi.') : T('Buku itu tidak bisa dibuka sekarang. Matikan pilihan di atas untuk tetap mencatat di buku usaha.'), true);
    F.idBaru = F.idBaru || crypto.randomUUID();
    kirim(el, 'catatPribadi', [{ idBaru: F.idBaru, jumlah: F.jumlah, dompet: F.cara, tanggal: F.tanggal, ke: { buku: F.buku, dompet: F.tujuan } }], T('Tercatat di dua buku ✔'));
  },
  'u-simpan-modal': el => {
    if (!wajibJumlah()) return;
    ingatDompetU('modal', F.cara);
    simpanTrxU(el, { tipe: TIPE.TRANSFER, jumlah: F.jumlah, dompet: DOMPET_USAHA.PRIBADI, dompetTujuan: F.cara, tanggal: F.tanggal, catatan: F.catatan }, T('Modal tersimpan ✔'));
  },
  // Pesanan
  'u-pesanan-baru': el => bukaFormPesanan(null, el.dataset.nama ? pelangganDari(el.dataset.nama) : null, S.tab === 'pesanan' ? jenisAktif().find(j => j.id === S.jenisPesanan && !j.langsung) : null),
  'u-ubah-pesanan': el => bukaFormPesanan(cariPesanan(el.dataset.id)),
  'u-simpan-pesanan': el => {
    if (!isianLengkap() || !wajibNama()) return;
    const rincian = rincianSiap();
    if (!rincian) return;
    if (!F.tanggal) return toast(T('Isi tanggalnya dulu.'), true);
    if ((F.id ? F.masuk : F.dp) > jumlahRincian(rincian)) return toast(T('DP melebihi total'), true);
    if (!F.id && F.dp) ingatDompetU('dp', F.cara);
    const id = F.id;
    kirim(el, 'simpanPesanan', [{ id, idBaru: F.idBaru, pelanggan: F.nama, wa: F.wa, tanggal: F.tanggal, jam: F.jam, isian: id ? F.isian : isianDari(F.jenis), catat: id ? gabungCatat(cariPesanan(id), F.jenis) : catatJenis(F.jenis), rincian, dp: F.dp, dompet: F.cara }], hasil => {
      toast(T('Tersimpan ✔'));
      S.pesananId = hasil;
      if (!id) { S.asalPesanan = 'pesanan'; S.tahapPesanan = ''; pindahTabU('pesanan-rinci'); }
    });
  },
  'u-tahap': async el => {
    const p = cariPesanan(el.dataset.id), tahap = el.dataset.tahap;
    if (!p) return;
    if (tahap === TAHAP_AKHIR && sisaPesanan(p) > 0) return bukaFormU(T('Selesaikan {pesanan}', { pesanan: sebutan() }), { form: 'selesai', id: p.id, cara: (caraBayar()[0] || [])[1] || '', tenggat: '' });
    if (await kirim(el, 'tahapPesanan', [p.id, tahap], T('Sekarang: {tahap}', { tahap: namaTahap(tahap) }))) S.tahapPesanan = tahap;
  },
  'u-simpan-selesai': async el => {
    const kasbon = F.cara === 'kasbon';
    if (await kirim(el, 'tahapPesanan', [F.id, TAHAP_AKHIR, kasbon ? { kasbon: true, tenggat: F.tenggat } : { dompet: F.cara }], T('Selesai dan tercatat sebagai penjualan ✔'))) S.tahapPesanan = TAHAP_AKHIR;
  },
  'u-bayar-pesanan': el => { const p = cariPesanan(el.dataset.id), s = sisaPesanan(p); bukaFormU(T('Catat pembayaran'), { form: 'bayarPesanan', id: p.id, sisa: s, jumlah: s, cara: (caraBayar()[0] || [])[1] || '', tanggal: hariIni() }); },
  'u-simpan-bayar': el => {
    if (!wajibJumlah()) return;
    if (F.jumlah > F.sisa) return toast(T('Melebihi sisa bayar ({jumlah}).', { jumlah: rp(F.sisa) }), true);
    kirim(el, 'bayarPesanan', [F.id, { jumlah: F.jumlah, dompet: F.cara, tanggal: F.tanggal }], T('Pembayaran tercatat ✔'));
  },
  'u-batal-selesai': async el => {
    if (!await tanya(T('Batalkan selesai? Penjualannya dihapus dari laporan dan pelunasannya perlu dicatat lagi. DP tetap tersimpan.'), T('Batalkan selesai'))) return;
    kirim(el, 'bukaLagiPesanan', [el.dataset.id], T('Pesanan dibuka lagi'));
  },
  'u-hapus-pesanan': async el => {
    const p = cariPesanan(el.dataset.id);
    const pesan = !p.masuk && !p.kasbon ? T('Hapus {pesanan} {nama}?', { pesanan: sebutan().toLowerCase(), nama: p.pelanggan })
      : T('Hapus {pesanan} {nama}? Uang {jumlah} yang tercatat dari sini ikut dihapus dari catatan.', { pesanan: p.jenis === 'Nota' ? T('nota||kecil') : sebutan().toLowerCase(), nama: p.pelanggan, jumlah: rp(p.masuk + p.kasbon) });
    if (!await tanya(pesan, T('Hapus'))) return;
    const asal = S.asalPesanan || 'pesanan';
    if (await kirim(el, 'hapusPesanan', [p.id], T('Dihapus'))) pindahTabU(asal);
  },
  'u-atur-pesanan': () => { if (!drafBerubah()) S.aturPesanan = null; INDUK_USAHA['pesanan-atur'] = S.tab === 'pesanan' ? 'pesanan' : 'lainnya'; bukaHalaman('pesanan-atur'); },
  'u-atur-tambah': () => {
    const a = drafAtur().tahap;
    a.splice(a.length - 1, 0, { id: idAcak('t'), nama: '' });
    render();
    const i = document.querySelector(`[data-atur="tahap.${a.length - 2}"]`);
    if (i) i.focus();
  },
  'u-atur-hapus': el => { drafAtur().tahap.splice(Number(el.dataset.i), 1); render(); },
  'u-buang-atur': () => { S.aturPesanan = null; if (S.tab === 'jenis-ubah' && !jenisDraf()) S.tab = 'pesanan-atur'; render(); },
  'u-simpan-atur': async el => {
    const c = drafAtur(), kosongNama = c.jenis.find(j => !j.nama.trim() || j.isian.some(x => !x.nama.trim()));
    if (kosongNama || !c.nama.trim() || !c.waktu.trim() || c.tahap.some(x => !x.nama.trim())) return toast(T('Ada nama yang masih kosong.'), true);
    c.jenis.forEach(j => j.isian.forEach(x => { x.pil = x.pil.map(p => p.trim()).filter(Boolean); }));
    const tanpaPilihan = c.jenis.flatMap(j => j.isian).find(x => x.bentuk === 'pilihan' && !x.pil.length);
    if (tanpaPilihan) return toast(T('Isi daftar pilihan "{nama}" dulu.', { nama: namaT(tanpaPilihan.nama) }), true);
    if (await aturUsahaCepat(el, { pesanan: c }, T('Tersimpan ✔'))) { S.aturPesanan = null; pindahTabU(S.tab === 'jenis-ubah' ? 'pesanan-atur' : INDUK_USAHA['pesanan-atur']); }
  },
  'u-jenis-baru': () => { if (!drafBerubah()) S.aturPesanan = null; bukaJenisBaru(); },
  'u-jenis-contoh': el => {
    const x = S.contohJenis[Number(el.dataset.i)], u = U().jenis === 'pulsa', id = idAcak('j');
    drafAtur().jenis.push(x ? jenisDariContoh(x, id) : { id, ikon: '📋', nama: '', langsung: u, isian: [] });
    S.jenisId = id;
    bukaHalaman('jenis-ubah');
  },
  'u-jenis-ubah': el => { S.jenisId = el.dataset.id; bukaHalaman('jenis-ubah'); },
  'u-jenis-langsung': () => { const j = jenisDraf(); j.langsung = !j.langsung; render(); },
  'u-jenis-hapus': async () => {
    const j = jenisDraf();
    if (!await tanya(T('Hapus jenis "{nama}"? Pesanan yang sudah dicatat tetap ada.', { nama: namaT(j.nama) || T('Tanpa nama') }), T('Hapus'))) return;
    const c = drafAtur();
    c.jenis = c.jenis.filter(x => x !== j);
    pindahTabU('pesanan-atur');
  },
  'u-ikon-jenis': () => bukaSheet(T('Ganti ikon'), `<div class="grid-ikon">${IKON_JENIS.map(i => `<button type="button" class="${jenisDraf().ikon === i ? 'aktif' : ''}" data-aksi="u-ikon-pilih" data-v="${i}" aria-label="${i}">${ilus(i)}</button>`).join('')}</div>`),
  'u-ikon-pilih': el => { jenisDraf().ikon = el.dataset.v; tutupSheet(); render(); },
  'u-isian-tambah': () => { const x = { id: idAcak('i'), nama: '', bentuk: 'teks', pil: [], wajib: false, nota: true }; jenisDraf().isian.push(x); bukaFormU(T('Tambah isian'), { form: 'isian', x }); setTimeout(() => $('#atur-isian') && $('#atur-isian').focus(), 250); },
  'u-isian-ubah': el => bukaFormU(T('Ubah isian'), { form: 'isian', x: jenisDraf().isian.find(x => x.id === el.dataset.id) }),
  'u-isian-geser': el => { const a = jenisDraf().isian, i = Number(el.dataset.i); a.splice(i + Number(el.dataset.d), 0, a.splice(i, 1)[0]); render(); },
  'u-isian-bentuk': el => { F.x.bentuk = el.dataset.v; if (F.x.bentuk === 'pilihan' && !F.x.pil.length) F.x.pil = ['', '']; gambarFormU(); },
  'u-isian-saklar': el => { F.x[el.dataset.k] = !F.x[el.dataset.k]; gambarFormU(); },
  'u-pil-tambah': () => { F.x.pil.push(''); gambarFormU(); const a = document.querySelectorAll('[data-atur-isian^="pil."]'); a[a.length - 1].focus(); },
  'u-pil-hapus': el => { F.x.pil.splice(Number(el.dataset.i), 1); gambarFormU(); },
  'u-isian-hapus': () => { const j = jenisDraf(), x = F.x; j.isian = j.isian.filter(y => y !== x); tutupSheet(); render(); },
  'u-isian-selesai': () => { if (!F.x.nama.trim()) return toast(T('Isi nama isiannya dulu.'), true); tutupSheet(); render(); },
  // Nota & QRIS
  'u-kirim-nota': el => bukaKirimNota({ id: el.dataset.id }),
  'u-nota-trx': () => { const t = trxDetail; if (t) bukaKirimNota({ trx: t }); },
  'u-nota-kirim': () => { if (!NOTA || NOTA.form !== F) return toast(T('Gambar nota masih disiapkan.')); kirimBerkas(NOTA.file, NOTA.blob, NOTA.nama, NOTA.teks, NOTA.wa); },
  'u-nota-simpan': () => { if (!NOTA || NOTA.form !== F) return toast(T('Gambar nota masih disiapkan.')); kirimGambar(NOTA.blob, NOTA.nama, '', '', true); },
  'u-qris-unggah': () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = 'image/*';
    i.onchange = async () => {
      if (!i.files[0]) return;
      loading(true);
      try { await api('simpanQris', await kecilkanQris(i.files[0])); await muat(); toast(T('QRIS tersimpan ✔')); } catch (e) { if (!(e instanceof GOOGLE.PerluMasuk)) toast(pesanError(e), true); } finally { loading(false); }
    };
    i.click();
  },
  'u-qris-hapus': async el => { if (await tanya(T('Hapus gambar QRIS?'), T('Hapus'))) kirim(el, 'simpanQris', [''], T('QRIS dihapus')); },
  'u-qris-tunjuk': () => bukaSheet(U().nama, `<div class="qris-u besar"><img src="${esc(U().qris)}" alt="${T('Gambar QRIS')}"><small>${T('Bayar pakai aplikasi bank atau e-wallet apa saja')}</small></div>`),
  'u-qris-bagikan': async () => { const blob = await (await fetch(U().qris)).blob(); kirimBerkas(new File([blob], 'qris.jpg', { type: blob.type }), blob, 'qris.jpg', ''); },
  // Pelanggan & kasbon
  'u-plg-baru': () => bukaFormU(T('Tambah pelanggan'), { form: 'pelanggan', namaLama: '', nama: '', wa: '' }),
  'u-plg-ubah': el => { const p = pelangganDari(el.dataset.nama); if (p) bukaFormU(T('Ubah pelanggan'), { form: 'pelanggan', namaLama: p.nama, nama: p.nama, wa: p.wa }); },
  'u-plg-simpan': async el => {
    if (!wajibNama()) return;
    const nama = F.nama.trim(), lama = F.namaLama;
    if (await kirim(el, 'simpanPelanggan', [{ namaLama: lama, nama, wa: F.wa }], T('Tersimpan ✔')) && lama) { S.pelangganNama = nama; render(); }
  },
  'u-plg-hapus': async el => {
    const nama = F.namaLama, k = kasbonDari(nama);
    if (k && k.saldo) return toast(T('Kasbonnya belum lunas, jadi belum bisa dihapus.'), true);
    if (!await tanya(T('Hapus {nama} dari daftar pelanggan? Pesanan dan transaksinya tetap ada.', { nama }), T('Hapus'))) return;
    if (await kirim(el, 'hapusPelanggan', [nama], T('Dihapus'))) pindahTabU('pelanggan');
  },
  'u-lunasi': el => {
    if (terkunciBayar()) return bukaFormBayar();
    const w = kasbonDari(el.dataset.nama), piutang = w.saldo > 0, sisa = Math.abs(w.saldo);
    bukaFormU(piutang ? T('Terima dari {nama}', { nama: w.nama }) : T('Bayar ke {nama}', { nama: w.nama }), { form: 'lunasi', nama: w.nama, piutang, sisa, jumlah: sisa, cara: piutang ? (caraBayar()[0] || [])[1] || '' : dompetAwalU('belanja'), tanggal: hariIni() });
  },
  'u-simpan-lunasi': el => {
    if (!wajibJumlah()) return;
    if (F.jumlah > F.sisa) return toast(T('Melebihi sisa bayar ({jumlah}).', { jumlah: rp(F.sisa) }), true);
    simpanTrxU(el, { tipe: TIPE.TRANSFER, jumlah: F.jumlah, dompet: F.piutang ? F.nama : F.cara, dompetTujuan: F.piutang ? F.cara : F.nama, tanggal: F.tanggal }, T('Pembayaran tercatat ✔'));
  },
  // Tutup kas & pengaturan
  'u-tutup-kas': () => bukaTutupKas(),
  'u-simpan-kas': async el => {
    if (!sudahDihitung()) return toast(T('Hitung uang di laci dulu.'), true);
    const form = F, selisih = uangDihitung() - laciKas().saldo;
    if (selisih && !F.alasan) return toast(T('Pilih alasan selisihnya dulu.'), true);
    const ok = await kirim(el, 'tutupKas', [{ idBaru: F.idBaru, tanggal: hariIni(), hitung: uangDihitung(), seharusnya: laciKas().saldo, alasan: F.alasan }], n => toast(T('Kas ditutup ✔') + ' ' + teksSelisih(n)),
      e => { if (!e.kasBerubah) return false; toast(e.message, true); muat().then(() => { if (F === form) gambarFormU(); }); return true; });
    if (ok) pindahTabU('kas');
  },
  'u-profil': () => bukaFormU(T('Profil usaha'), { form: 'profil', nama: U().nama }),
  'u-simpan-profil': el => { if (!F.nama.trim()) return toast(T('Isi nama usahanya dulu.'), true); kirim(el, 'aturUsaha', [{ nama: F.nama.trim() }], T('Tersimpan ✔')); },
  'u-atur-saklar': el => { const k = el.dataset.k.split('.'); aturUsahaCepat(el, k[1] ? { fitur: { [k[1]]: !U().fitur[k[1]] } } : { [k[0]]: !U()[k[0]] }); },
  // Membuat buku
  'buku-baru': () => bukaBukuBaru(),
  'bb-jenis': el => { BB.jenis = el.dataset.v; gambarBukuBaru(); },
  'bb-usaha': el => { BB.usaha = el.dataset.v; gambarBukuBaru(); },
  'bb-kembali': () => { BB.langkah = BB.langkah === 'modal' ? 'usaha' : 'jenis'; gambarBukuBaru(); },
  'bb-tambah': () => {
    const n = $('#bb-lain').value.trim();
    if (!n) return;
    if (tempatUangBB().some(x => samaNama(x[0], n))) return toast(T('"{nama}" sudah ada.', { nama: n }), true);
    BB.lain.push(n);
    gambarBukuBaru();
  },
  'bb-lanjut': () => {
    if (BB.langkah === 'usaha') {
      const nama = BB.nama.trim();
      if (!nama) return toast(T('Isi nama usahanya dulu.'), true);
      if (((S.data && S.data.buku) || []).some(b => samaNama(b.nama, nama))) return toast(T('Buku "{nama}" sudah ada.', { nama }), true);
      BB.langkah = 'modal';
    } else if (BB.jenis === JENIS_BUKU.USAHA) BB.langkah = 'usaha';
    else if (BB.setup) S.setup.keluarga = true;
    else BB.langkah = 'keluarga';
    gambarBukuBaru();
  },
  'bb-buat': () => buatUsahaBaru(),
  'setup-ganti-jenis': () => { S.setup.keluarga = false; gambarBukuBaru(); },
});
['u-nota-kirim', 'u-nota-simpan', 'u-qris-bagikan', 'u-qris-unggah', 'u-salin'].forEach(a => AKSI_TANPA_SEGARKAN.add(a)); // menu berbagi & pemilih file butuh ketukan langsung

document.addEventListener('input', e => {
  const el = e.target, q = el.dataset;
  if (el.id === 'cari-plg') { S.cariPlg = el.value; $('#hasil-plg').innerHTML = daftarPelangganHtml(); return; }
  if (q.bb && BB) { BB[q.bb] = el.value; return; }
  if (q.bbSaldo && BB) { BB.saldo[q.bbSaldo] = angka(el.value); return; }
  if (el.id === 'cari-pes') { S.cariPes = el.value; $('#hasil-pes').innerHTML = daftarPesananHtml(); return; }
  if (q.aturIsian && F && F.x) {
    const [k, i] = q.aturIsian.split('.');
    if (i && el.value !== namaT(F.x.pil[i])) F.x.pil[i] = el.value;
    if (!i && el.value !== namaT(F.x[k])) F.x[k] = el.value;
    return;
  }
  if (q.atur === 'jenis') { const j = jenisDraf(); if (j && el.value !== namaT(j.nama)) j.nama = el.value; return; }
  if (q.atur && S.aturPesanan) {
    const [k, i] = q.atur.split('.'), o = i ? S.aturPesanan[k][i] : S.aturPesanan, sifat = i ? 'nama' : k;
    if (el.value !== namaT(o[sifat])) o[sifat] = el.value; // nama bawaan yang tidak diubah tetap tersimpan dalam bahasa Indonesia
    return;
  }
  if (!q.u || !F || !F.form) return;
  isiKeF(q.u, el.classList.contains('input-rp') ? angka(el.value) : el.value);
  if (F.form === 'kas') { if (q.u === 'jumlah') F.jumlahDiisi = el.value !== ''; $('#hasil-kas').innerHTML = hasilKasU(); return; }
  if ($('#total-rincian')) $('#total-rincian').innerHTML = totalRincianU();
  if (q.u === 'nama' && $('#isi-lagi')) $('#isi-lagi').innerHTML = isiLagiU();
  if (F.form === 'pesanan' && q.u === 'nama') { const p = pelangganDari(el.value); if (p && p.wa) { F.wa = p.wa; $('#u-wa').value = p.wa; } }
});
