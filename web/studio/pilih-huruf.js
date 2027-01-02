// Daftar pilihan huruf yang sama untuk semua editor. Editor gambar dan closing (editor.js) memakai isinya di popnya sendiri; editor video memakai tombol dan kotak di berkas ini.
const PILIH_HURUF = (() => {
  const H = SUSUN.HURUF, aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nama = id => (H[id] || H.biasa)[0], KELOMPOK = [...new Set(Object.values(H).map(x => x[4]))], urut = KELOMPOK.flatMap(n => Object.keys(H).filter(i => H[i][4] === n));
  const isi = (kini, cari = '') => { const q = cari.trim().toLowerCase(), ada = urut.filter(i => `${H[i][0]} ${H[i][4]}`.toLowerCase().includes(q)); return KELOMPOK.map(n => { const x = ada.filter(i => H[i][4] === n); return x.length ? `<h3>${n}</h3>${x.map(i => `<button type="button" role="option" id="eh-${i}" tabindex="-1" data-huruf="${i}" aria-selected="${i === kini}" style="font-family:${aman(H[i][1])}">${aman(H[i][0])}</button>`).join('')}` : ''; }).join('') || '<p class="muted">Tidak ada huruf dengan nama itu.</p>'; };
  const kotakCari = kini => `<input class="isian" id="e-cari-huruf" type="search" placeholder="Cari huruf" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="e-daftar-huruf" aria-label="Cari huruf"><div class="e-daftar-huruf" id="e-daftar-huruf" role="listbox" aria-label="Huruf">${isi(kini)}</div>`;
  /** Tombol pembuka daftar. untuk: tanda yang dikenali sumber(), misalnya "teks:0.1". */
  const tombol = (untuk, kini, label) => `<button type="button" class="isian kecil-isi tombol-huruf" data-huruf-untuk="${aman(untuk)}" aria-haspopup="listbox" aria-label="${aman(label)}: ${aman(nama(kini))}" title="${aman(label)}. Panah atas dan bawah langsung mengganti" style="font-family:${aman((H[kini] || H.biasa)[1])}">${aman(nama(kini))}</button>`;

  // ---------- Kotak daftar untuk editor video ----------
  // Aturannya sama dengan editor gambar: panah langsung mengganti, Enter atau klik di luar memakai, Escape mengembalikan. Satu kali membuka daftar = satu langkah urung.
  let sumber = null, sesi = null, kotak = null; const cariTombol = k => [...document.querySelectorAll('[data-huruf-untuk]')].find(b => b.dataset.hurufUntuk === k);
  function mulai(k) { selesai(); const t = sumber(k), h = t.kini(); sesi = { k, t, semula: h, kini: h }; t.mulai(); }
  function pakai(id) {
    const z = sesi; if (!z) return; z.kini = id; z.t.ganti(id); if (kotak) { kotak.querySelectorAll('[data-huruf]').forEach(b => b.setAttribute('aria-selected', b.dataset.huruf === id)); const b = kotak.querySelector('#eh-' + id); if (b) b.scrollIntoView({ block: 'nearest' }); kotak.querySelector('input').setAttribute('aria-activedescendant', 'eh-' + id); }
    if (!HURUF_LUAR.siap(id)) HURUF_LUAR.muat([id], 15000).then(() => { if (z.kini === id && !z.batal) z.t.segar(); });
  }
  function selesai(batal, fokus) { const z = sesi; if (!z) return; sesi = null; if (kotak) { kotak.remove(); kotak = null; } if (batal) { z.batal = true; if (z.kini !== z.semula) z.t.ganti(z.semula); } z.t.selesai(!batal && (z.kini !== z.semula || !!z.semua)); const b = fokus && cariTombol(z.k); if (b) b.focus({ preventScroll: true }); }
  function buka(k) {
    mulai(k); kotak = document.createElement('div'); kotak.className = 'e-pop kotak-huruf'; kotak.dataset.pop = 'huruf'; kotak.innerHTML = kotakCari(sesi.kini) + (sesi.t.semua ? '<button type="button" class="btn kecil-btn" data-huruf-semua>Pakai di semua tulisan</button>' : ''); document.body.append(kotak);
    const b = cariTombol(k), r = b.getBoundingClientRect(), w = kotak.offsetWidth, h = kotak.offsetHeight; kotak.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px'; kotak.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - h - 8)) + 'px';
    const p = kotak.querySelector('[aria-selected=true]'); if (p) p.scrollIntoView({ block: 'center' }); if (!HP.aktif()) kotak.querySelector('input').focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', e => { if (kotak && !e.target.closest('.kotak-huruf') && !e.target.closest('[data-huruf-untuk]')) selesai(); }, true);
  document.addEventListener('input', e => { if (kotak && kotak.contains(e.target)) { e.stopPropagation(); kotak.querySelector('#e-daftar-huruf').innerHTML = isi(sesi.kini, e.target.value); } }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-huruf-untuk]'); if (b) { const k = b.dataset.hurufUntuk, sama = kotak && sesi.k === k; if (sama) return selesai(false, true); return buka(k); }
    if (!kotak || !kotak.contains(e.target)) return; e.stopPropagation(); const h = e.target.closest('[data-huruf]'); if (h) { pakai(h.dataset.huruf); return selesai(false, true); } if (e.target.closest('[data-huruf-semua]')) { sesi.semua = true; sesi.t.semua(sesi.kini); selesai(false, true); }
  }, true);
  document.addEventListener('keydown', e => {
    const b = e.target.closest && e.target.closest('[data-huruf-untuk]'), d = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[e.key]; if (!(kotak && (b || kotak.contains(e.target))) && !(b && d)) return;
    if (!d && !['Enter', 'Escape'].includes(e.key)) return; if (e.key === 'Enter' && e.target.closest('[data-huruf-semua]')) return; e.preventDefault(); e.stopImmediatePropagation();
    if (!d) return selesai(e.key === 'Escape', true); const tertutup = !kotak; if (tertutup) mulai(b.dataset.hurufUntuk); const q = tertutup ? urut : [...kotak.querySelectorAll('[data-huruf]')].map(x => x.dataset.huruf), i = q.indexOf(sesi.kini), n = q[i < 0 ? 0 : Math.max(0, Math.min(q.length - 1, i + d))]; if (n) pakai(n); if (tertutup) selesai(false, true);
  }, true);
  return { nama, urut, isi, kotakCari, tombol, /** f(untuk) → { kini(), mulai(), ganti(id), segar(), selesai(berubah), semua?(id) } */ pasang: f => { sumber = f; } };
})();
