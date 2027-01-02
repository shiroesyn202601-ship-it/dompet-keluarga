// Huruf tambahan untuk tulisan di konten gambar dan closing. Dimuat setelah halaman tampil, supaya studio tidak menunggu puluhan berkas huruf. Dipakai susun.js (SUSUN.HURUF).
// Menambah huruf: satu baris di DAFTAR. [nama, kelompok, jenis cadangan, tebal biasa, tebal, punya huruf miring asli]. Namanya harus sama dengan nama di Google Fonts.
const HURUF_LUAR = (() => {
  const DAFTAR = {
    poppins: ['Poppins', 'Serbaguna', 'sans-serif', 500, 800], montserrat: ['Montserrat', 'Serbaguna', 'sans-serif', 500, 800], raleway: ['Raleway', 'Serbaguna', 'sans-serif', 500, 800], quicksand: ['Quicksand', 'Serbaguna', 'sans-serif', 500, 700], grotesk: ['Space Grotesk', 'Serbaguna', 'sans-serif', 500, 700], fredoka: ['Fredoka', 'Serbaguna', 'sans-serif', 500, 700],
    poster: ['Anton', 'Judul tebal', 'sans-serif', 400, 400], bebas: ['Bebas Neue', 'Judul tebal', 'sans-serif', 400, 400], oswald: ['Oswald', 'Judul tebal', 'sans-serif', 500, 700], archivo: ['Archivo Black', 'Judul tebal', 'sans-serif', 400, 400], righteous: ['Righteous', 'Judul tebal', 'sans-serif', 400, 400],
    gemuk: ['Lilita One', 'Lucu dan komik', 'sans-serif', 400, 400], komik: ['Bangers', 'Lucu dan komik', 'sans-serif', 400, 400], luckiest: ['Luckiest Guy', 'Lucu dan komik', 'sans-serif', 400, 400], titan: ['Titan One', 'Lucu dan komik', 'sans-serif', 400, 400],
    mewah: ['Playfair Display', 'Klasik dan elegan', 'serif', 500, 800, 1], dmserif: ['DM Serif Display', 'Klasik dan elegan', 'serif', 400, 400, 1], abril: ['Abril Fatface', 'Klasik dan elegan', 'serif', 400, 400], merriweather: ['Merriweather', 'Klasik dan elegan', 'serif', 400, 700],
    sambung: ['Pacifico', 'Tulisan tangan', 'cursive', 400, 400], lobster: ['Lobster', 'Tulisan tangan', 'cursive', 400, 400], dancing: ['Dancing Script', 'Tulisan tangan', 'cursive', 500, 700], caveat: ['Caveat', 'Tulisan tangan', 'cursive', 500, 700], satisfy: ['Satisfy', 'Tulisan tangan', 'cursive', 400, 400], greatvibes: ['Great Vibes', 'Tulisan tangan', 'cursive', 400, 400], spidol: ['Permanent Marker', 'Tulisan tangan', 'cursive', 400, 400], shadows: ['Shadows Into Light', 'Tulisan tangan', 'cursive', 400, 400], amatic: ['Amatic SC', 'Tulisan tangan', 'cursive', 400, 700],
    elite: ['Special Elite', 'Mesin ketik dan piksel', 'monospace', 400, 400], piksel: ['Press Start 2P', 'Mesin ketik dan piksel', 'monospace', 400, 400],
  };
  const tebalnya = x => [...new Set([x[3], x[4]])];
  const alamat = 'https://fonts.googleapis.com/css2?' + Object.values(DAFTAR).map(x => { const t = tebalnya(x), n = 'family=' + x[0].replace(/ /g, '+'); return x[5] ? `${n}:ital,wght@${t.map(w => '0,' + w).join(';')};1,${x[3]}` : t[0] === 400 && t.length === 1 ? n : `${n}:wght@${t.join(';')}`; }).join('&') + '&display=swap';
  const lembar = new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = alamat; l.onload = l.onerror = ok; document.head.appendChild(l); });
  const janji = new Map(), termuat = new Set();
  /** Memuat satu huruf. Huruf bawaan studio sudah dimuat sejak awal, jadi langsung selesai. Yang gagal dicoba lagi kalau diminta lagi. */
  const satu = id => { const x = DAFTAR[id]; if (!x || termuat.has(id)) return Promise.resolve(); if (!janji.has(id)) janji.set(id, lembar.then(() => Promise.all([...tebalnya(x), ...(x[5] ? ['italic ' + x[3]] : [])].map(w => document.fonts.load(`${w} 40px "${x[0]}"`, 'Aa')))).then(q => { if (q.every(z => z.length)) termuat.add(id); else janji.delete(id); }, () => { janji.delete(id); })); return janji.get(id); };
  /** Menunggu huruf-huruf ini siap, paling lama `maks` milidetik supaya internet yang lambat tidak menahan pekerjaan. */
  const muat = (ids, maks = 4000) => Promise.race([Promise.all([...new Set(ids)].map(satu)), new Promise(ok => setTimeout(ok, maks))]);
  /** Huruf tambahan yang dipakai di isi konten (slide, closing, atau daftar konten). */
  const dipakai = isi => [...new Set([...JSON.stringify(isi || '').matchAll(/"huruf":"([^"]+)"/g)].map(m => DAFTAR[m[1]] ? m[1] : Object.keys(DAFTAR).find(k => DAFTAR[k][0].toLowerCase() === m[1].toLowerCase())))].filter(Boolean); /* kode atau namanya */
  return { HURUF: Object.fromEntries(Object.entries(DAFTAR).map(([id, x]) => [id, [x[0], `"${x[0]}", ${x[2]}`, x[3], x[4], x[1]]])), muat, dipakai, siap: id => !DAFTAR[id] || termuat.has(id), semua: () => muat(Object.keys(DAFTAR), 60000) };
})();
