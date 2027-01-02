// Menjaga semua berkas studio dari versi yang sama. Browser bisa memakai sebagian berkas lama dari cache bersama berkas yang baru, lalu tampilannya kacau.
// Di situs: nomor versi berkas ini (?v=, dipasang saat deploy) dicocokkan dengan versi.txt. Di komputer sendiri (tanpa ?v=): tiap berkas dicek ulang ke server.
(() => {
  const v = new URL(document.currentScript.src).searchParams.get('v');
  /** Memuat ulang satu kali saja untuk tiap pembaruan, supaya tidak berputar terus. */
  const ulang = tanda => { try { if (sessionStorage.getItem('dk_segar') === tanda) return; sessionStorage.setItem('dk_segar', tanda); } catch (e) { return; } location.reload(); };
  const situs = async () => { const kini = (await (await fetch('versi.txt', { cache: 'no-store' })).text()).trim(); if (!/^[\d.]+$/.test(kini) || kini === v) return; await fetch(location.pathname, { cache: 'reload' }); ulang(kini); };
  const sendiri = async () => {
    const q = [...document.querySelectorAll('script[src], link[rel=stylesheet]')].map(x => x.src || x.href).filter(x => x.startsWith(location.origin)), tanggal = async (x, cache) => (await fetch(x, { cache, priority: 'low' })).headers.get('Last-Modified'), beda = [];
    await new Promise(ok => setTimeout(ok, 1200)); /* studio mengambil datanya dulu. Dua berkas sekaligus saja, supaya permintaan studio tidak mengantre */
    await Promise.all([0, 1].map(async () => { for (let x; (x = q.shift());) { const lama = await tanggal(x, 'force-cache'), baru = await tanggal(x, 'no-cache'); if (lama !== baru) beda.push(x + baru); } })); if (beda.length) ulang(beda.sort().join());
  };
  addEventListener('load', () => (v ? situs() : sendiri()).catch(() => { /* sedang tanpa internet */ }));
})();
