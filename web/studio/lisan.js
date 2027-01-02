// Naskah untuk mesin suara. Takarir di layar memakai kalimat aslinya; yang dikirim ke mesin suara boleh beda tanda bacanya supaya terdengar seperti orang mengobrol.
// Aturannya dipilih dari pengukuran rekaman Gemini: koma secukupnya (koma sebelum "yang" membuat kalimatnya patah), jeda sesudah pokok kalimat, koma sapaan dipertahankan
// ("tiap hari Bu" terdengar "haribu"), dan penekanan ditulis di arahan gaya. Huruf besar tidak dipakai: kadang dibalas tawa yang tidak ada di naskah.
const LISAN = (() => {
  const SAPAAN = /^(bu|ibu|pak|bapak|bang|abang|mbak|mas|kak|dik|nak|nek|kek|mang|mamang|say|bro|sis|dinda|raka|nina|bimo|jono|sri|udin|maya|kiki)$/i, PARTIKEL = /^(ya|yuk|dong|deh|sih|kok|lho|loh|kan|nih|tuh|lagi|saja|aja|doang|kali|juga|pun|belum|bukan)$/i;
  const LEMAH = /^(aku|saya|kamu|kita|kami|dia|mereka|ini|itu|yang|di|ke|dari|dan|atau|buat|untuk|sama|dengan|pada|apa|ada|mau|bisa|boleh|sudah|udah|akan|lagi|masih|baru|kok|memang|jadi|terus|nggak|gak|ga|tidak|segini|begitu|begini|dulu|sini|situ|sana|enak|nanti|tadi)$/i;
  const TANYA = /\b(apa|siapa|mana|kapan|kenapa|mengapa|berapa|gimana|bagaimana|ngapain)\b/i, SAMBUNG = 'tapi|tetapi|padahal|soalnya|karena|makanya|supaya|biar|sampai|asal';
  const PREDIKAT = 'sudah|udah|jadi|baru|tiap|cuma|malah|tinggal|masih|belum|memang|kan|nggak|gak|ga|lagi|buat', HIDUP = /^(ngeledek|bangga|marah|senang|kaget|panik|licik|tergiur|melongo|lega)$/;
  const ANGKA = 'se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|belas|puluh|ratus|seribu|ribu';
  const kata = s => String(s || '').match(/[\p{L}\p{N}-]+/gu) || [], sama = (a, b) => { const x = kata(a).map(w => w.toLowerCase()), y = new Set(kata(b).map(w => w.toLowerCase())); return x.length && x.filter(w => y.has(w)).length / Math.max(x.length, y.size) >= .6; };
  /** Kalimat dipecah per tanda baca penutup, tanda bacanya ikut. */
  const pecah = s => s.match(/[^.!?…]+[.!?…]*\s*/g) || [s];
  /** Kata terpenting satu kalimat: nominal, kata tanya, orang yang dituju, lalu kata isi paling belakang, karena bahasa Indonesia menaruh yang penting di ujung. */
  function inti(k) {
    const ambil = r => (k.match(r) || [])[0] || ''; let w = kata(k); if (w.length < 2) return '';
    const pasti = ambil(/Dompet Keluarga/i) || ambil(/\b\p{L}+ kali lipat\b/iu) || ambil(/\btiap \p{L}+/iu) || ambil(new RegExp(`\\b(?:(?:${ANGKA}) )+(?:ribu|juta)\\b`, 'i')); if (pasti) return pasti;
    if (/\?/.test(k)) { const t = ambil(TANYA) || (k.match(/\bkok (pas|malah|bisa|cuma)\b/i) || [])[1]; if (t) return t; }
    const orang = k.match(/\b(aku|saya|kamu|ibu|bapak|abang) yang \p{L}+[^\p{L}]*(?:ya|lho|kok)?[^\p{L}]*$/iu) || k.match(/\b(?:punya|bukan|kerjaan) (\p{L}+)[.!?…]*$/iu); if (orang) return orang[1];
    while (w.length > 1 && (SAPAAN.test(w.at(-1)) || PARTIKEL.test(w.at(-1)))) { if (/^(sudah|belum|lagi)$/i.test(w.at(-1)) && !/\?/.test(k) && !/,\s*\p{L}+[.!?…]*$/u.test(k)) return w.at(-1); w = w.slice(0, -1); }
    if (w.length < 2) return ''; if (/^(sudah|sini|situ|segini|segitu)$/i.test(w.at(-1))) return w.at(-1); for (let i = w.length - 1; i > 0; i--) if (!LEMAH.test(w[i]) && !PARTIKEL.test(w[i]) && w[i].length > 2) return w[i]; return '';
  }
  /** Kata yang ditekan: dicari di kalimat terakhir; kalau kalimat terakhirnya terlalu pendek ("Titik!"), di kalimat sebelumnya. */
  const tekanan = s => { const q = pecah(s).map(x => x.trim()).filter(x => kata(x).length); for (const k of q.slice(-2).reverse()) { const t = inti(k); if (t) return t; } return ''; };
  /** Tanya ya/tidak: nadanya naik di ujung. Pertanyaan dengan kata tanya dibiarkan, karena memang tidak naik. */
  const naik = s => { const k = (pecah(s).map(x => x.trim()).filter(Boolean).at(-1) || ''); return /\?/.test(k) && !TANYA.test(k) && !/\bkok\b/i.test(k); };
  /** Kalimat takarir → tanda baca untuk diucapkan. Katanya tidak pernah berubah. */
  function otomatis(ucap, emosi) {
    let s = String(ucap || '').trim().replace(/\s*[–—]\s*| -- /g, ', ').replace(/\.{3,}/g, '…').replace(/([!?])\1+/g, '$1').replace(/,+\s*([.!?…])/g, '$1');
    s = s.replace(/^(Dompet Keluarga)[.,:]/i, '$1!'); // merek disebut mantap, lalu berhenti sebentar
    s = pecah(s).map(k => {
      k = k.replace(/^(Oh|Eh|Hmm|Ehem|Waduh|Nah)\.(\s|$)/i, '$1…$2'); if (!/\?/.test(k)) /* pertanyaan diucapkan tanpa putus */ k = k.replace(new RegExp(`^(\\p{Lu}\\p{L}{2,}nya) (?=(?:${PREDIKAT})\\b \\p{L})`, 'u'), '$1… '); k = k.replace(/^(Yang \p{L}+) (?!yang\b)(\p{L}+nya)(?=[.!])/u, '$1, $2');
      k = k.replace(new RegExp(`([^,.!?…]+?) (${SAMBUNG}) (?=\\p{L}+ \\p{L})`, 'giu'), (m, a, b, di, utuh) => (kata(a).length >= 3 && !(/^sampai$/i.test(b) && (/\b(?:sudah|udah|baru|belum|cuma|nggak|gak|ga|tidak)$/i.test(a) || /^(?:mana|kapan|berapa|sini|situ|sana)\b/i.test(utuh.slice(di + m.length)))) /* "sudah sampai mana" satu napas */ ? `${a}, ${b} ` : m)); return k.replace(/^((?:biar|kalau|kalo|pas|waktu) [^,.!?…]{4,}?) ((?:nggak|gak|ga|enggak|bukan) cuma)\b/iu, '$1, $2');
    }).join('');
    if (HIDUP.test(emosi || '') && kata(s).length > 1) s = s.replace(/\.$/, '!'); return s.replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  }
  /**
   * { ucap, arahan } untuk mesin suara. baca: cara baca yang ditulis sendiri; kata di antara *bintang* ditekan. Dipakai hanya selama katanya masih cocok dengan kalimatnya, jadi cara baca lama tidak ikut saat kalimatnya diganti.
   */
  function untuk(ucap, { emosi, baca } = {}) {
    const sendiri = cocok(ucap, baca), s = sendiri ? String(baca).trim() : otomatis(ucap, emosi), bintang = sendiri ? [...s.matchAll(/\*([^*]+)\*/g)].map(m => m[1].trim()) : [], bersih = s.replace(/\*/g, ''), t = bintang.length ? bintang : [tekanan(bersih)].filter(Boolean);
    return { ucap: bersih, arahan: [t.length && `stressing ${t.slice(0, 3).map(x => `"${x}"`).join(' and ')}`, naik(bersih) && 'ending with a clearly rising question tone'].filter(Boolean).join(', ') };
  }
  const cocok = (ucap, baca) => !!String(baca || '').trim() && sama(String(baca).replace(/\*/g, ''), ucap);
  return { otomatis, tekanan, naik, untuk, cocok };
})();
if (typeof module !== 'undefined') module.exports = LISAN;
