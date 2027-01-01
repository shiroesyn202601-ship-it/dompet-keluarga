/**
 * Sidebar halaman admin, dipakai bersama oleh admin.html dan studio.html supaya tampilannya selalu sama saat berpindah menu.
 * SAMPING.html({ aktif, email, sheet, menunggu, masukan, bawah, diAdmin }): di admin.html menu admin berupa tombol, di studio.html berupa tautan ke admin.html#layar.
 */
const SAMPING = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = d => '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const IKON = {
    pengajuan: ik('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'),
    masukan: ik('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
    pengaturan: ik('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    konten: ik('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
    galeri: ik('<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><path d="m15 14 6 3.6-6 3.6z"/>'),
    sosmed: ik('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    pustaka: ik('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><circle cx="17.25" cy="6.75" r="3.75"/><path d="M6.75 13.5 10.5 21H3z"/><path d="M14 14v7M17.25 16v3M20.5 13.5V21"/>'),
    closing: ik('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h6M7 12.500h4"/><rect x="13" y="14" width="5" height="3" rx="1.500"/>'),
    folder: ik('<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>'),
    panah: '<svg class="ik panah" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    kunci: ik('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>'),
    tabel: ik('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>'),
    akun: ik('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    web: ik('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    hp: ik('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
    matahari: ik('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    bulan: ik('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  };
  const gelap = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  /** Menu Konten berbentuk pohon; ingat kalau pengguna menutupnya, supaya tetap sama saat berpindah halaman. */
  const POHON_TUTUP = 'dk_admin_pohon_tutup', tutup = () => { try { return localStorage.getItem(POHON_TUTUP) === '1'; } catch (e) { return false; } };
  document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('.pohon-menu > summary'); if (s) try { localStorage.setItem(POHON_TUTUP, s.parentNode.open ? '1' : '0'); } catch (x) { /* mode privat */ } });
  /** Isi terakhir dari admin.html (email, spreadsheet, angka notifikasi), supaya studio.html menampilkan sidebar yang sama. */
  const KUNCI = 'dk_admin_samping';
  const simpan = x => { try { if (x) localStorage.setItem(KUNCI, JSON.stringify(x)); else localStorage.removeItem(KUNCI); } catch (e) { /* mode privat */ } };
  const baca = email => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { /* mode privat */ }
    return s.email && s.email.toLowerCase() === String(email || '').toLowerCase() ? s : { email: email || '' }; // milik akun lain tidak dipakai
  };
  function tema() { const g = gelap(), n = g ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'; return `<button type="button" class="ikon-btn tombol-tema" data-aksi="tema" title="${n}" aria-label="${n}">${g ? IKON.matahari : IKON.bulan}</button>`; }
  const pilihTampilan = web => `<div class="baris-tampilan"><div class="pilih-mode" role="group" aria-label="Tampilan">
      <button type="button" class="${web ? 'aktif' : ''}" data-aksi="mode" data-mode="web" aria-pressed="${web}">${IKON.web}<span class="teks">Web</span></button>
      <button type="button" class="${web ? '' : 'aktif'}" data-aksi="mode" data-mode="mobile" aria-pressed="${!web}">${IKON.hp}<span class="teks">Mobile</span></button></div>${tema()}</div>`;
  function html({ aktif, email = '', sheet = '', menunggu = 0, masukan = 0, diAdmin }) {
    const isi = (k, nama, angka) => `${IKON[k]}<span class="teks">${nama}</span>${angka ? `<span class="lencana">${angka}</span>` : ''}`, kelas = k => `class="nav-item ${aktif === k ? 'aktif' : ''}"${aktif === k ? ' aria-current="page"' : ''}`;
    const admin = (k, nama, angka) => (diAdmin ? `<button ${kelas(k)} data-aksi="ke" data-layar="${k}">${isi(k, nama, angka)}</button>` : `<a class="nav-item" href="admin.html#${k}">${isi(k, nama, angka)}</a>`);
    const studio = (k, nama) => (diAdmin ? `<a class="nav-item" href="studio.html${k === 'konten' ? '' : '#' + k}">${isi(k, nama)}</a>` : `<button ${kelas(k)} data-ke="${k === 'konten' ? 'daftar' : k}">${isi(k, nama)}</button>`);
    return `<div class="merek"><img src="ikon/logo.svg" alt=""><div><b>Admin Lisensi</b><small>Dompet Keluarga</small></div></div>
      ${admin('pengajuan', 'Pengajuan', menunggu)}${admin('masukan', 'Masukan', masukan)}${admin('pengaturan', 'Pengaturan penjualan')}
      <details class="pohon-menu" ${tutup() ? '' : 'open'}><summary class="nav-item" title="Konten">${IKON.folder}<span class="teks">Konten</span>${IKON.panah}</summary><div class="cabang">${studio('konten', 'Buat konten')}${studio('closing', 'Closing')}${studio('galeri', 'Galeri konten')}${studio('pustaka', 'Pustaka')}${studio('sosmed', 'Akun sosmed')}${studio('kunci', 'Kunci AI')}</div></details>
      ${window.SITUS_ADMIN ? `<a class="nav-item" href="index.html">${IKON.hp}<span class="teks">Aplikasi keuangan</span></a>` : ''}
      ${sheet ? `<a class="nav-item" href="${esc(sheet)}" target="_blank" rel="noopener">${IKON.tabel}<span class="teks">Spreadsheet</span></a>` : ''}
      <div class="bawah">${pilihTampilan(true)}
        <div class="kartu-akun"><span class="avatar">${esc((email[0] || '?').toUpperCase())}</span><span class="isi"><b title="${esc(email)}">${esc(email)}</b><small>Admin</small></span>
          <button class="ikon-btn" data-aksi="akun" title="Akun" aria-label="Akun">${IKON.akun}</button></div></div>`;
  }
  return { html, simpan, baca, tema };
})();
