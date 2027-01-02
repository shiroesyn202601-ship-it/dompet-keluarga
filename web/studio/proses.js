/**
 * Log proses studio konten: apa saja yang sedang dikerjakan, sudah berapa lama, dan apa hasil tiap langkahnya, supaya yang menunggu tahu kerjanya masih jalan.
 * Dipakai saat Gemini menulis, suara dibuat, dan konten dirender atau diunduh. Isinya kejadian yang benar-benar terjadi, tidak ada langkah karangan.
 *   const log = PROSES.mulai({ judul, rinci, kelompok, gemini, kunci }); log.langkah('Gemini sedang menulis…', 'hasil langkah sebelumnya'); log.maju(.4); log.selesai() / log.gagal(pesan) / log.batal()
 * kelompok: tulis, ide, banyak, suara, render, unduh. gemini: langkahnya menunggu jawaban AI. kunci: pekerjaan yang lamanya sebanding, untuk perkiraan "biasanya sekitar".
 * simpan: kalau gagal atau terputus tanpa sempat dilihat, dicatat di browser ini sampai ditutup (lihat "Yang gagal"). bahan: isian untuk mencobanya lagi.
 * Tampil di elemen mana pun yang punya data-proses: nomor satu pekerjaan, nama kelompok (hanya yang sedang jalan), atau "semua".
 */
const PROSES = (() => {
  const SIMPAN = 'dk_studio_lama', SISA = 8, aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let semua = [], nomor = 0, dengar = () => {}, detak = 0;
  const jalan = (...k) => semua.some(x => x.st === 'jalan' && (!k.length || k.includes(x.kelompok)));
  /** "Gemini sedang menulis ceritanya…" → "Menulis ceritanya", jadi tetap benar sesudah langkahnya selesai. */
  const rapi = s => String(s).replace(/Gemini sedang (\p{L})/u, (_, h) => h.toUpperCase()).replace(/…\s*$/, ''), jam = ms => { const d = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; }, lama = ms => { const d = Math.round(ms / 1000); return d < 60 ? `${d} detik` : `${Math.floor(d / 60)} menit${d % 60 ? ` ${d % 60} detik` : ''}`; };

  // ---------- Perkiraan dari pekerjaan sebelumnya di browser ini ----------
  const catatan = () => { try { const x = JSON.parse(localStorage.getItem(SIMPAN)); if (x && typeof x === 'object') return x; } catch (e) { /* mode privat atau rusak */ } return {}; }, riwayat = k => { const q = k && catatan()[k]; return Array.isArray(q) ? q.filter(n => n > 0) : []; };
  const ingat = (k, ms) => { if (!k) return; const x = catatan(); x[k] = [...riwayat(k), ms].slice(-7); try { localStorage.setItem(SIMPAN, JSON.stringify(x)); } catch (e) { /* mode privat */ } };
  const perkiraan = k => { const q = riwayat(k).sort((a, b) => a - b); return !q.length ? '' : q.length === 1 ? `Sebelumnya selesai dalam ${lama(q[0])}.` : `Biasanya sekitar ${lama(q[q.length >> 1])}.`; };

  // ---------- Yang gagal ----------
  // Pesan sekejap mudah terlewat, dan halaman yang dimuat ulang mematikan pekerjaannya tanpa kabar. Jadi pekerjaannya dititipkan dulu sejak dimulai, dan baru dihapus setelah selesai.
  const GAGAL = 'dk_studio_gagal', SISA_GAGAL = 6, TAB = Math.random().toString(36).slice(2) + Date.now().toString(36); let cadang = [];
  const titipan = () => { try { const q = JSON.parse(localStorage.getItem(GAGAL) || '[]'); return Array.isArray(q) ? q.filter(x => x && x.id && x.judul) : []; } catch (e) { return cadang; /* mode privat */ } };
  const titip = q => { const g = q.filter(x => x.st !== 'jalan'); cadang = q.filter(x => x.st === 'jalan' || g.indexOf(x) >= g.length - SISA_GAGAL); try { localStorage.setItem(GAGAL, JSON.stringify(cadang)); } catch (e) { /* mode privat atau penuh */ } };
  const ubahTitipan = (id, isi) => titip(titipan().map(x => (x.id === id ? { ...x, ...isi } : x))), lupakan = id => { titip(titipan().filter(x => x.id !== id)); dengar(); };
  const gagal = () => titipan().filter(x => x.st !== 'jalan').reverse();
  // Selama halaman ini terbuka kuncinya dipegang, jadi tab lain tahu pekerjaannya masih hidup
  const kunciTab = t => 'dk-studio-' + t, adaKunci = !!navigator.locks; if (adaKunci) navigator.locks.request(kunciTab(TAB), () => new Promise(() => {})).catch(() => {});
  /** Dipanggil sekali saat halaman dibuka: pekerjaan dari halaman yang sudah tidak ada berarti terputus. */
  async function cekTerputus() {
    const hidup = new Set([kunciTab(TAB)]); if (adaKunci) try { (await navigator.locks.query()).held.forEach(x => hidup.add(x.name)); } catch (e) { return; }
    const q = titipan(); if (!q.some(x => x.st === 'jalan' && !hidup.has(kunciTab(x.tab)))) return; titip(q.map(x => (x.st === 'jalan' && !hidup.has(kunciTab(x.tab)) ? { ...x, st: 'putus', pesan: 'Halaman studio ditutup atau dimuat ulang sebelum pekerjaannya selesai.' } : x))); dengar();
  }
  addEventListener('storage', e => { if (e.key === GAGAL) dengar(); });
  // Saat halaman ditinggalkan, browser memutus permintaannya dan itu terbaca seperti koneksi mati. Ditulisnya ditunda: kalau halamannya jadi tertutup, yang tercatat "terputus".
  let pergi = false; addEventListener('beforeunload', () => { pergi = true; });

  // ---------- Mencatat ----------
  function mulai({ judul, rinci = '', kelompok = '', gemini = false, kunci = '', simpan = false, bahan = null }) {
    const id = simpan ? `${TAB}-${nomor + 1}` : ''; if (id) titip([...titipan().filter(x => x.st === 'jalan' || x.judul !== judul || x.rinci !== rinci) /* yang dicoba lagi tidak perlu dicatat dua kali */, { id, tab: TAB, judul, rinci, bahan, mulai: Date.now(), langkah: '', st: 'jalan', pesan: '' }]);
    const x = { no: ++nomor, judul, rinci, kelompok, gemini, kira: perkiraan(kunci), mulai: Date.now(), akhir: 0, st: 'jalan', p: null, baris: [], versi: 0 }, akhir = () => x.baris[x.baris.length - 1], beres = () => x.st !== 'jalan'; semua.push(x);
    const tutup = (st, hasil) => { const b = akhir(); if (!b) return; if (!b.akhir) { b.akhir = Date.now(); b.st = st; } if (hasil) b.hasil = hasil; }, kabari = () => { x.versi++; gambar(); dengar(); };
    const usai = st => { x.st = st; x.akhir = Date.now(); const sudah = semua.filter(z => z.st !== 'jalan'); semua = semua.filter(z => z.st === 'jalan' || sudah.indexOf(z) >= sudah.length - SISA); kabari(); };
    kabari(); return {
      no: x.no,
      /** teks kosong: langkah yang sekarang tidak berhasil dipakai, dan berikutnya dicoba cara lain. */
      langkah(teks, hasil) { if (beres()) return; if (!teks) tutup('selesai', 'Belum pas, jadi dicoba dengan cara lain'); else { tutup('selesai', typeof hasil === 'string' ? hasil : ''); x.baris.push({ teks: rapi(teks), mulai: Date.now(), akhir: 0, st: 'jalan', hasil: '' }); if (id) ubahTitipan(id, { langkah: rapi(teks) }); } kabari(); },
      maju(p) { x.p = Math.min(1, Math.max(0, p)); },
      selesai(hasil) { if (beres()) return; if (id) lupakan(id); tutup('selesai', hasil); ingat(kunci, Date.now() - x.mulai); usai('selesai'); },
      /** dilihat: pesannya sudah tampil di depan pengguna, jadi tidak perlu dicatat. */
      gagal(pesan, dilihat) { if (beres()) return; if (id) { if (dilihat) lupakan(id); else { const isi = { st: 'gagal', pesan: String(pesan || ''), akhir: Date.now() }; if (pergi) setTimeout(() => { ubahTitipan(id, isi); dengar(); }, 4000); else ubahTitipan(id, isi); } } if (!akhir()) x.baris.push({ teks: 'Memulai', mulai: x.mulai, akhir: 0, st: 'jalan', hasil: '' }); tutup('gagal', pesan); usai('gagal'); },
      batal() { if (id) lupakan(id); semua = semua.filter(z => z !== x); x.st = 'batal'; gambar(); dengar(); },
    };
  }

  // ---------- Menampilkan ----------
  const pilih = v => (v === 'semua' ? [...semua].reverse().sort((a, b) => (b.st === 'jalan') - (a.st === 'jalan')) : semua.filter(x => String(x.no) === v || (x.kelompok === v && x.st === 'jalan')));
  const TANDA = { jalan: '<i class="pusar"></i>', selesai: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4 10-10"/></svg>', gagal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>' }, KATA = { jalan: 'Berjalan', selesai: 'Selesai', gagal: 'Gagal' };
  const sabar = (x, b) => { const d = Date.now() - b.mulai; return !x.gemini || b.st !== 'jalan' || d < 2e4 ? '' : d < 75e3 ? 'Masih menunggu jawaban Gemini' : 'Gemini sedang lama menjawab. Halamannya jangan ditutup dulu.'; };
  const isiBaris = (x, b) => `<li data-st="${b.st}"><time>${jam(b.mulai - x.mulai)}</time><span class="pr-tanda" role="img" aria-label="${KATA[b.st]}">${TANDA[b.st]}</span><div><p>${aman(b.teks)}</p>${b.hasil ? `<small>${aman(b.hasil)}</small>` : ''}${b.st === 'jalan' ? '<small data-pr-sabar></small>' : ''}</div><small class="pr-lama" ${b.st === 'jalan' ? 'data-pr-lama' : ''}>${b.akhir && b.akhir - b.mulai >= 1000 ? lama(b.akhir - b.mulai) : ''}</small></li>`;
  const isi = x => `<section class="proses" data-st="${x.st}" data-pr="${x.no}"><header><div><h2>${aman(x.judul)}</h2>${x.rinci ? `<p class="muted">${aman(x.rinci)}</p>` : ''}</div><time data-pr-jam title="Sudah berjalan">${jam((x.akhir || Date.now()) - x.mulai)}</time></header><div class="maju" data-pr-maju hidden><i></i></div><ol role="log" aria-label="Proses ${aman(x.judul)}">${x.baris.map(b => isiBaris(x, b)).join('')}</ol>${x.st === 'jalan' && x.kira ? `<p class="muted pr-kira">${x.kira}</p>` : ''}</section>`;
  /** Daftarnya hanya digambar ulang kalau ada langkah baru. Selebihnya cukup jamnya yang berjalan, jadi gulirannya tidak loncat. */
  function gambar() {
    document.querySelectorAll('[data-proses]').forEach(el => {
      const q = pilih(el.dataset.proses), kunci = q.map(x => x.no + ':' + x.versi).join() || '-';
      if (el.prKunci !== kunci) {
        const gulir = new Map([...el.querySelectorAll('section')].map(s => { const o = s.querySelector('ol'); return [s.dataset.pr, o.scrollTop + o.clientHeight >= o.scrollHeight - 30 ? null : o.scrollTop]; })); el.prKunci = kunci; el.innerHTML = q.map(isi).join('') || (el.dataset.proses === 'semua' ? '<p class="muted">Tidak ada yang sedang berjalan.</p>' : '');
        el.querySelectorAll('section').forEach(s => { const o = s.querySelector('ol'), y = gulir.get(s.dataset.pr); o.scrollTop = y ?? o.scrollHeight; });
      }
      q.forEach(x => { const s = el.querySelector(`[data-pr="${x.no}"]`), b = x.baris[x.baris.length - 1], m = s.querySelector('[data-pr-maju]'); m.hidden = x.p === null || x.st !== 'jalan'; if (!m.hidden) m.firstChild.style.width = 100 * x.p + '%'; if (x.st !== 'jalan') return; s.querySelector('[data-pr-jam]').textContent = jam(Date.now() - x.mulai); const l = s.querySelector('[data-pr-lama]'); if (!l) return; const d = Date.now() - b.mulai, t = sabar(x, b), c = s.querySelector('[data-pr-sabar]'); l.textContent = d >= 1000 ? lama(d) : ''; if (c.textContent !== t) c.textContent = t; });
    });
    if (!jalan()) { clearInterval(detak); detak = 0; } else if (!detak) detak = setInterval(gambar, 500);
  }
  /** Ringkasan satu baris untuk bilah bawah: yang tidak punya tempat sendiri di bilah. */
  const ringkas = () => { const q = semua.filter(x => x.st === 'jalan' && ['tulis', 'ide', 'banyak'].includes(x.kelompok)), x = q[q.length - 1]; if (!x) return ''; const b = x.baris[x.baris.length - 1]; return `${x.judul}${b ? ` · ${b.teks}` : ''}${q.length > 1 ? ` (dan ${q.length - 1} lainnya)` : ''}`; };
  return { mulai, gambar, jalan, ringkas, gagal, lupakan, cekTerputus, dengar: f => { dengar = f; } };
})();
