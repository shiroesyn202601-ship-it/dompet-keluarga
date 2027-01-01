/**
 * Studio di HP: navigasi bawah dan gerakan jari. Tata letaknya di hp.css; mesin dan isinya tetap studio.js, editor.js, dan garis-waktu.js.
 *   - Halaman biasa: menu sidebar pindah ke bawah.
 *   - Editor video: garis waktu, bahan, dan pengaturan bergantian (html[data-hp]); menekan yang sedang terbuka menutupnya, supaya pratinjaunya besar.
 *   - Editor gambar: dua jari untuk memperbesar dan menggeser lembar.
 *   - Dipakai kalau layarnya sempit, atau kalau tampilan Mobile dipilih (pilihan yang sama dengan admin.html). Di layar lebar isinya jadi satu kolom di tengah.
 */
const HP = (() => {
  const KUNCI = 'dk_admin_tampilan', sempit = matchMedia('(max-width: 1099px)'), gaya = document.getElementById('gaya-hp'); let mobile = false; try { mobile = localStorage.getItem(KUNCI) === 'mobile'; } catch (e) { /* mode privat */ }
  const aktif = () => sempit.matches || mobile, pasangGaya = () => { gaya.media = mobile ? 'all' : sempit.media; document.documentElement.classList.toggle('hp-di-pc', mobile && !sempit.matches); }; pasangGaya(); sempit.addEventListener('change', pasangGaya);
  const akar = document.documentElement, layar = document.getElementById('layar'), nav = document.createElement('nav'), ik = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; nav.id = 'hp-nav'; nav.setAttribute('aria-label', 'Menu'); document.getElementById('bilah').after(nav); akar.dataset.hp = 'garis';
  /** Isinya diambil dari sidebar, jadi menu baru di sana otomatis ada di sini. Nama yang panjang dipendekkan. */
  const PENDEK = { daftar: 'Konten', galeri: 'Galeri', sosmed: 'Sosmed' };
  const PANEL = [['garis', 'Garis waktu', '<path d="M3 6h11M3 12h18M8 18h13"/><path d="M17 4v4"/>'], ['bahan', 'Bahan', '<circle cx="7.500" cy="7.500" r="4"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.500"/><path d="M17 3.500l4 7h-8zM7.500 14v7M4 17.500h7"/>'], ['sifat', 'Atur', '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>']];
  function gambar() {
    if (layar.querySelector('.kerja.cc')) nav.innerHTML = PANEL.map(([k, n, d]) => `<button type="button" data-hp-panel="${k}" aria-pressed="${akar.dataset.hp === k}">${ik(d)}${n}</button>`).join('');
    else nav.innerHTML = [...layar.querySelectorAll('.samping .cabang [data-ke]')].map(x => `<button type="button" data-ke="${x.dataset.ke}" ${x.classList.contains('aktif') ? 'aria-current="page"' : ''}>${x.querySelector('svg').outerHTML}${PENDEK[x.dataset.ke] || x.textContent.trim()}</button>`).join('') + `<a href="admin.html">${ik('<path d="M19 12H6M11 6l-6 6 6 6"/>')}Admin</a>` + (sempit.matches ? '' : `<button type="button" data-aksi="mode" data-mode="web">${ik('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>')}Web</button>`);
  }
  /** Ukuran pratinjau ikut berubah; studio.js mengukur ulang saat resize. */
  const bukaPanel = k => { akar.dataset.hp = k; gambar(); dispatchEvent(new Event('resize')); };
  /** Tombol Web / Mobile: tampilannya berganti di tempat, halamannya tidak pindah. */
  const atur = m => { mobile = m === 'mobile'; try { localStorage.setItem(KUNCI, m); } catch (e) { /* mode privat */ } pasangGaya(); gambar(); dispatchEvent(new Event('resize')); };
  sempit.addEventListener('change', gambar); new MutationObserver(gambar).observe(layar, { childList: true }); gambar();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hp-panel]'); if (b) return bukaPanel(akar.dataset.hp === b.dataset.hpPanel ? '' : b.dataset.hpPanel); if (!layar.querySelector('.kerja.cc')) return;
    if (e.target.closest('#trek :is([data-g-transisi], [data-g-musik])')) bukaPanel('bahan'); else if (e.target.closest('#halangan [data-tab]')) bukaPanel('sifat');
  });

  // ---------- Jari di lembar gambar ----------
  const jari = new Map(); let cubit = null; const lembar = e => e.pointerType === 'touch' && e.target.closest && e.target.closest('#e-gulung');
  const ukur = () => { const [a, b] = [...jari.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
  addEventListener('pointerdown', e => {
    if (!lembar(e)) return; if (e.isPrimary) jari.clear(); jari.set(e.pointerId, [e.clientX, e.clientY]); if (jari.size < 2) return;
    e.stopImmediatePropagation(); if (jari.size === 2) { dispatchEvent(new PointerEvent('pointercancel')); cubit = ukur(); } // geseran jari pertama diakhiri dulu
  }, true);
  addEventListener('pointermove', e => {
    if (!jari.has(e.pointerId)) return; jari.set(e.pointerId, [e.clientX, e.clientY]); if (!cubit) return; e.stopImmediatePropagation(); if (jari.size !== 2) return;
    const p = document.getElementById('e-gulung'), n = ukur(); if (!p) return; p.scrollLeft -= n.x - cubit.x; p.scrollTop -= n.y - cubit.y;
    p.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, ctrlKey: true, clientX: n.x, clientY: n.y, deltaY: -400 * Math.log(n.d / cubit.d) })); cubit = n;
  }, true);
  const lepas = e => { if (jari.delete(e.pointerId) && !jari.size) cubit = null; };
  addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
  return { aktif, atur };
})();
