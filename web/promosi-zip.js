// Pembungkus ZIP untuk promosi.html dan promosi-2.html.
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
/** ZIP tanpa pemampatan (MP4 dan JPG sudah padat). berkas: [[jalur, Blob]] */
async function zip(berkas) {
  const isi = [], daftar = [], kini = new Date(), jam = kini.getHours() << 11 | kini.getMinutes() << 5 | kini.getSeconds() >> 1, tgl = (kini.getFullYear() - 1980) << 9 | (kini.getMonth() + 1) << 5 | kini.getDate(); let letak = 0, panjang = 0;
  const kepala = (ukuran, isian) => { const v = new DataView(new ArrayBuffer(ukuran)); let p = 0; isian.forEach(([b, n]) => { if (b === 2) v.setUint16(p, n, true); else v.setUint32(p, n, true); p += b; }); return v.buffer; };
  for (const [jalur, blob] of berkas) {
    const nama = new TextEncoder().encode(jalur), d = new Uint8Array(await blob.arrayBuffer()); let c = -1; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const umum = [[2, 20], [2, 0x800], [2, 0], [2, jam], [2, tgl], [4, c], [4, d.length], [4, d.length], [2, nama.length], [2, 0]]; // 0x800: nama berkas UTF-8
    isi.push(kepala(30, [[4, 0x04034b50], ...umum]), nama, blob); daftar.push(kepala(46, [[4, 0x02014b50], [2, 20], ...umum, [2, 0], [2, 0], [2, 0], [4, 0], [4, letak]]), nama); letak += 30 + nama.length + d.length; panjang += 46 + nama.length;
  }
  return new Blob([...isi, ...daftar, kepala(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, berkas.length], [2, berkas.length], [4, panjang], [4, letak], [2, 0]])], { type: 'application/zip' });
}
