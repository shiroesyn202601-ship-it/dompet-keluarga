/**
 * Rapor bulanan → video MP4 1080×1920 (9:16) untuk Status WhatsApp, Story, dan Reels. Dimuat saat tombol Bagikan di rapor diketuk.
 *
 * Slide-nya tidak digambar dua kali: tampilan asli (slideKilas + styles.css) ditata di bingkai tersembunyi 405×720, letak tiap kotak,
 * tulisan, dan gambarnya dibaca sekali, lalu dilukis ke kanvas per bingkai dengan gerak yang sama seperti di layar (kl-* di styles.css).
 * Jadi kalau slide rapor diubah, videonya ikut berubah. Semuanya dikerjakan di HP pengguna, tidak ada yang dikirim ke server.
 */
const VIDEO_RAPOR = (() => {
  const LB = 405, TG = 720, FPS = 30, LAMA = 4, LAMA_AKHIR = 5, SAPU = .5; // detik per slide, slide terakhir, dan perpindahannya
  const jepit = v => Math.max(0, Math.min(1, v));
  /** cubic-bezier CSS → fungsi 0–1. */
  const lengkung = (x1, y1, x2, y2) => x => {
    if (x <= 0 || x >= 1) return jepit(x);
    const b = (p, q, t) => 3 * p * t * (1 - t) ** 2 + 3 * q * t * t * (1 - t) + t ** 3;
    let a = 0, z = 1, t = x;
    for (let i = 0; i < 22; i++) { if (b(x1, x2, t) < x) a = t; else z = t; t = (a + z) / 2; }
    return b(y1, y2, t);
  };
  const NAIK = lengkung(.2, .9, .2, 1), ISI = lengkung(.6, 0, .2, 1), TITIK = lengkung(.3, 1.5, .5, 1), ILUS = lengkung(.2, 1.2, .3, 1), JARUM = lengkung(.5, 0, .2, 1), SAPUAN = lengkung(.7, 0, .2, 1);

  /** Bagian yang bergerak → { mulai, lama, e: lengkungnya, atur(g, p, kotak) }; p = 0 (awal) sampai 1 (diam). Sama dengan "Gerak" di styles.css. */
  const urutan = (e, pilih) => [...e.parentElement.querySelectorAll(pilih)].indexOf(e);
  const naik = mulai => ({ mulai, lama: .7, e: NAIK, atur(g, p, k) { g.translate(0, k.h * .4 * (1 - p)); g.globalAlpha *= jepit(p); } });
  const tumbuh = (mulai, lama) => ({ mulai, lama, e: ISI, atur(g, p, k) { g.beginPath(); g.rect(k.x - 1, k.y + k.h * (1 - p), k.w + 2, k.h * p + 1); g.clip(); } });
  const dariPusat = (mulai, lama, e, awal, pudar, px) => ({ mulai, lama, e, atur(g, p, k) {
    const s = Math.max(.001, awal + (1 - awal) * p), x = k.x + k.w * px, y = k.y + k.h * px;
    g.translate(x, y); g.scale(s, s); g.translate(-x, -y); if (pudar) g.globalAlpha *= jepit(p);
  } });
  const GERAK = [
    ['.kl-raksasa span', e => naik(.15 + urutan(e, 'span') * .1)],
    ['.kl-huruf', () => naik(.2)],
    ['.kl-dua.sisa', e => { const tinggi = e.closest('.kl-isi').getBoundingClientRect().height; return { mulai: .3, lama: 1.1, e: ISI, atur(g, p) { g.translate(0, tinggi * (1 - p)); g.globalAlpha *= jepit(p * 2 - 1); } }; }],
    ['.kl-isi', () => tumbuh(.3, 1.1)],
    ['.kl-batang > div', e => tumbuh(e.classList.contains('kini') ? .65 : .3, .8)],
    ['.kl-peta > div', e => dariPusat(.25 + urutan(e, ':scope > div') * .11, .45, NAIK, .6, true, 0)],
    ['.kl-kalender i', e => dariPusat(.3 + [...e.closest('.kl-kalender').querySelectorAll('i')].indexOf(e) * .022, .4, TITIK, 0, false, .5)],
    ['.kl-ilus', () => ({ mulai: .35, lama: .7, e: ILUS, tetap: true /* saat diam pun miring −8° */, atur(g, p, k) { const x = k.x + k.w / 2, y = k.y + k.h / 2; g.translate(x, y + k.h * .6 * (1 - p)); g.rotate((20 - 28 * p) * Math.PI / 180); g.translate(-x, -y); } })],
    ['.kl-skala i', e => { const x = e.getBoundingClientRect().left - e.parentElement.getBoundingClientRect().left; return { mulai: .5, lama: .9, e: JARUM, atur(g, p) { g.translate(-x * (1 - p), 0); } }; }],
  ];

  /** Tampilan asli slide di bingkai tersembunyi, tanpa animasi. Ukuran layarnya tetap, jadi videonya sama di HP mana pun. */
  async function tataSlide(slide) {
    const bingkai = document.createElement('iframe');
    bingkai.setAttribute('aria-hidden', 'true'); bingkai.tabIndex = -1;
    bingkai.style.cssText = `position:fixed;left:-9999px;top:0;width:${LB}px;height:${TG}px;border:0;visibility:hidden`;
    document.body.appendChild(bingkai);
    try {
      const d = bingkai.contentDocument;
      d.open(); d.write('<!DOCTYPE html><html><head></head><body></body></html>'); d.close();
      d.documentElement.lang = document.documentElement.lang;
      const gaya = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => new Promise(ok => {
        const s = d.createElement('link'); s.rel = 'stylesheet'; s.href = l.href; s.onload = s.onerror = ok; setTimeout(ok, 6000); d.head.appendChild(s);
      }));
      const s = d.createElement('style');
      s.textContent = `.kilas { --u: ${LB / 100}px !important; } .kilas-slide { visibility: visible !important; } .kilas-slide, .kilas-slide * { animation: none !important; transition: none !important; } .kl-ilus { transform: none !important; }
        .kl-tautan { display: grid; place-items: center; height: 54px; margin-top: 22px; border-radius: 27px; background: var(--hitam); color: #fff; font-size: 17px; font-weight: 800; }`;
      d.head.appendChild(s);
      d.body.innerHTML = `<div class="kilas"><div class="kilas-panggung">${slide.map(x => `<section class="kilas-slide" data-suasana="${x.s}">${x.h}</section>`).join('')}</div></div>`;
      const aksi = d.querySelector('.kilas-aksi');
      if (aksi) aksi.outerHTML = `<div class="kl-tautan">${TAUTAN_PROMO}</div>`; // tombol diganti alamat aplikasi
      await Promise.all(gaya);
      await Promise.all([500, 600, 700, 800].flatMap(t => [d, document].map(x => x.fonts.load(`${t} 20px "Plus Jakarta Sans"`).catch(() => {}))));
      await d.fonts.ready;
      const hasil = [];
      for (const e of d.querySelectorAll('.kilas-slide')) hasil.push(await bacaSlide(e));
      return hasil;
    } finally { bingkai.remove(); }
  }

  /** Satu slide → { latar, unsur: [{ jenis, x, y, w, h, …, gerak }], diam: detik saat semuanya sudah berhenti }. */
  async function bacaSlide(slide) {
    const w = slide.ownerDocument.defaultView, unsur = [], gambar = [], gerakDari = new Map();
    // Di layar berkerapatan pecahan (mis. 2,75×) slide-nya bisa bergeser sepersekian piksel, jadi semua letak dihitung dari sudut slide.
    const asal = slide.getBoundingClientRect();
    if (Math.abs(asal.width - LB) > 2) throw Error('ukuran slide ' + asal.width);
    const kotak = r => ({ x: r.left - asal.left, y: r.top - asal.top, w: r.width, h: r.height });
    const gerakUntuk = e => {
      for (let x = e; x && x !== slide; x = x.parentElement) for (const [pilih, buat] of GERAK) if (x.matches(pilih)) {
        if (!gerakDari.has(x)) gerakDari.set(x, { ...buat(x), kotak: kotak(x.getBoundingClientRect()) });
        return gerakDari.get(x);
      }
      return null;
    };
    const jalan = (e, batas) => {
      const g = w.getComputedStyle(e);
      if (g.display === 'none') return;
      const k = kotak(e.getBoundingClientRect()), gerak = gerakUntuk(e);
      if (e.matches('svg')) {
        const salin = e.cloneNode(true); salin.querySelectorAll('.ilus-ubin').forEach(x => x.remove());
        salin.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); salin.setAttribute('width', Math.ceil(k.w * 3)); salin.setAttribute('height', Math.ceil(k.h * 3));
        const img = new Image(), u = { jenis: 'gambar', ...k, img, gerak };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(salin));
        unsur.push(u); gambar.push(img.decode().catch(() => { u.jenis = ''; }));
        return;
      }
      if (e !== slide && g.backgroundColor !== 'rgba(0, 0, 0, 0)') unsur.push({ jenis: 'kotak', ...k, warna: g.backgroundColor, sudut: g.borderTopLeftRadius.endsWith('%') ? k.w / 2 : Math.min(parseFloat(g.borderTopLeftRadius) || 0, k.h / 2), gerak });
      const atas = parseFloat(g.borderTopWidth) || 0;
      if (atas && g.borderTopStyle !== 'none') {
        if (parseFloat(g.borderLeftWidth)) unsur.push({ jenis: 'segitiga', ...k, h: atas, warna: g.borderTopColor, gerak }); // jarum penggaris nilai
        else unsur.push({ jenis: 'kotak', ...k, h: atas, warna: g.borderTopColor, sudut: 0, gerak });
      }
      const potong = g.overflow === 'hidden' ? Math.min(batas, k.y + k.h + 1) : batas;
      for (const n of e.childNodes) {
        if (n.nodeType === 1) jalan(n, potong);
        else if (n.nodeType === 3 && n.data.trim()) tulisan(n, g, potong, gerak);
      }
    };
    /** Tulisan dibaca per baris, seperti yang sudah ditata browser. Baris di bawah `batas` terpotong (−webkit-line-clamp). */
    const tulisan = (n, g, batas, gerak) => {
      const r = slide.ownerDocument.createRange(), huruf = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(n.data)].map(x => x.segment) : Array.from(n.data);
      const baris = [];
      let i = 0;
      for (const h of huruf) {
        r.setStart(n, i); r.setEnd(n, i += h.length);
        const c = r.getClientRects()[0], k = c && kotak(c);
        if (!k || !k.w) continue;
        let b = baris[baris.length - 1];
        if (!b || Math.abs(b.y - k.y) > k.h / 2) baris.push(b = { x: k.x, y: k.y, h: k.h, isi: '', letak: [] });
        b.isi += /\s/.test(h) ? ' ' : h; b.letak.push([h, k.x]);
      }
      const tampil = baris.filter(b => b.y + b.h * .7 < batas);
      if (tampil.length < baris.length && tampil.length) { const b = tampil[tampil.length - 1]; b.isi = b.isi.trimEnd() + '…'; }
      tampil.forEach(b => unsur.push({ jenis: 'teks', x: b.x, y: b.y, h: b.h, isi: b.isi.trimEnd(), letak: b.letak, warna: g.color, font: `${g.fontWeight} ${g.fontSize} "Plus Jakarta Sans", system-ui, sans-serif`, jarak: g.letterSpacing === 'normal' ? '0px' : g.letterSpacing, gerak }));
    };
    jalan(slide, 1e9);
    await Promise.all(gambar);
    return { latar: w.getComputedStyle(slide).backgroundColor, unsur, diam: Math.max(0, ...[...gerakDari.values()].map(x => x.mulai + x.lama)) };
  }

  function lukisUnsur(g, u) {
    g.fillStyle = u.warna || '#000';
    if (u.jenis === 'gambar') g.drawImage(u.img, u.x, u.y, u.w, u.h);
    else if (u.jenis === 'segitiga') { g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(u.x + u.w, u.y); g.lineTo(u.x + u.w / 2, u.y + u.h); g.fill(); }
    else if (u.jenis === 'kotak') { g.beginPath(); if (u.sudut && g.roundRect) g.roundRect(u.x, u.y, u.w, u.h, u.sudut); else if (u.sudut >= u.w / 2 - .5) g.arc(u.x + u.w / 2, u.y + u.h / 2, u.w / 2, 0, 7); else g.rect(u.x, u.y, u.w, u.h); g.fill(); }
    else if (u.jenis === 'teks') {
      g.font = u.font;
      if (u.dasar === undefined) { const m = g.measureText('x'); u.dasar = u.y + (m.fontBoundingBoxAscent || u.h * .8); }
      if ('letterSpacing' in g) { g.letterSpacing = u.jarak; g.fillText(u.isi, u.x, u.dasar); g.letterSpacing = '0px'; }
      else if (u.jarak === '0px') g.fillText(u.isi, u.x, u.dasar);
      else u.letak.forEach(([h, x]) => g.fillText(h, x, u.dasar)); // Safari lama belum punya letterSpacing
    }
  }
  /** Melukis slide pada detik t sejak slide itu tampil (satuan 405×720). */
  function lukisSlide(g, s, t, pertama) {
    g.fillStyle = s.latar; g.fillRect(0, 0, LB, TG);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (pertama) kopMerek(g, LB * .06, 48, 15, '#111412');
    for (const u of s.unsur) {
      const k = u.gerak, p = k ? k.e(jepit((t - k.mulai) / k.lama)) : 1;
      if (p === 1 && !(k && k.tetap)) { lukisUnsur(g, u); continue; }
      g.save(); k.atur(g, p, k.kotak); lukisUnsur(g, u); g.restore();
    }
  }

  const didukung = () => !!(window.VideoEncoder && window.VideoFrame);
  /** Semua setelan yang diakui HP ini, dari yang terbaik. Diakui belum tentu jalan, jadi `buat` mencoba berurutan. */
  async function cariSetelan() {
    const hasil = [];
    for (const [width, height, bitrate] of [[1080, 1920, 5e6], [720, 1280, 3e6]]) for (const codec of height > 1280 ? ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'] : ['avc1.64001f', 'avc1.42e01f'])
      for (const hardwareAcceleration of ['no-preference', 'prefer-software']) {
        const s = { codec, width, height, bitrate, framerate: FPS, hardwareAcceleration };
        if ((await VideoEncoder.isConfigSupported(s).catch(() => ({}))).supported) hasil.push(s);
      }
    return hasil;
  }

  /**
   * slide: hasil slideKilas; kanvas: tempat melukis sekaligus pratinjau; lapor(0–1); batal() → true = berhenti (hasilnya null).
   * → Blob MP4
   */
  async function buat(slide, kanvas, lapor, batal) {
    const daftar = didukung() ? await cariSetelan() : [];
    if (!daftar.length) throw Error(T('Browser ini belum bisa membuat video'));
    const isi = await tataSlide(slide);
    // Pembuat video bawaan sebagian HP macet atau menolak ukuran besar: lanjut ke setelan berikutnya, sampai 720×1280.
    const kecil = daftar.find(s => s.height < 1920), coba = [...new Set([daftar[0], daftar.find(s => s.hardwareAcceleration === 'prefer-software'), kecil, daftar[daftar.length - 1]])].filter(Boolean);
    let sebab;
    for (const setelan of coba) {
      if (batal()) return null;
      try { return await rekam(isi, setelan, kanvas, lapor, batal); } catch (e) { sebab = e; console.warn('Video rapor', setelan.codec, setelan.width, e); }
    }
    throw sebab;
  }

  const BATAS_MACET = 8000; // ms tanpa kemajuan sama sekali
  async function rekam(isi, setelan, kanvas, lapor, batal) {
    kanvas.width = setelan.width; kanvas.height = setelan.height;
    const g = kanvas.getContext('2d', { alpha: false }), besar = setelan.width / LB;
    const jadi = document.createElement('canvas'); jadi.width = setelan.width; jadi.height = setelan.height; // slide sebelumnya dalam keadaan diam
    const gj = jadi.getContext('2d', { alpha: false });
    const tujuan = new Mp4Muxer.ArrayBufferTarget(), m = new Mp4Muxer.Muxer({ target: tujuan, fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: { codec: 'avc', width: setelan.width, height: setelan.height, frameRate: FPS } });
    let tahan = null, galat = null, keluar = performance.now();
    const macet = () => { if (!galat && performance.now() - keluar > BATAS_MACET) galat = Error('pembuat video macet'); };
    const ve = new VideoEncoder({ output: (c, i) => { keluar = performance.now(); try { m.addVideoChunk(c, i); } catch (e) { galat = galat || e; } }, error: e => { galat = e; } });
    ve.configure(setelan);
    const panjang = isi.map((s, i) => Math.round((i === isi.length - 1 ? LAMA_AKHIR : LAMA) * FPS)), semua = panjang.reduce((a, x) => a + x, 0);
    let n = 0, napas = performance.now();
    try {
      for (let i = 0; i < isi.length; i++) {
        const diam = Math.ceil(Math.max(isi[i].diam, i ? SAPU : 0) * FPS) + 1;
        for (let f = 0; f < panjang[i]; f++, n++) {
          const t = f / FPS;
          if (f <= diam) { // setelah semuanya berhenti, kanvasnya tidak perlu dilukis lagi
            g.setTransform(1, 0, 0, 1, 0, 0);
            const sapu = i && t < SAPU ? SAPUAN(t / SAPU) : 1;
            if (sapu < 1) g.drawImage(jadi, 0, 0);
            g.save(); g.scale(besar, besar);
            if (sapu < 1) { g.beginPath(); g.rect(LB * (1 - sapu), 0, LB, TG); g.clip(); }
            lukisSlide(g, isi[i], f === diam ? 1e3 : t, !i); g.restore();
          }
          const bingkai = new VideoFrame(f > diam ? tahan : kanvas, { timestamp: Math.round(n * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
          if (f === diam) { if (tahan) tahan.close(); tahan = bingkai.clone(); } // gambar yang diam dipakai ulang, jauh lebih ringan di HP
          ve.encode(bingkai, { keyFrame: n % (FPS * 2) === 0 }); bingkai.close();
          while (ve.encodeQueueSize > 6 && !galat) { await new Promise(ok => setTimeout(ok, 4)); macet(); }
          if (performance.now() - napas > 60) { lapor(n / semua); await new Promise(ok => setTimeout(ok)); napas = performance.now(); }
          if (galat) throw galat;
          if (batal()) return null;
        }
        gj.drawImage(kanvas, 0, 0);
      }
      let usai = false;
      keluar = performance.now();
      ve.flush().then(() => { usai = true; }, e => { galat = galat || e; });
      while (!usai && !galat) { await new Promise(ok => setTimeout(ok, 20)); macet(); }
      if (galat) throw galat;
      m.finalize(); lapor(1);
      return new Blob([tujuan.buffer], { type: 'video/mp4' });
    } finally { if (tahan) tahan.close(); if (ve.state !== 'closed') ve.close(); }
  }
  return { didukung, buat };
})();
