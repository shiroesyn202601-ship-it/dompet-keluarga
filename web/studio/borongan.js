/**
 * Buat banyak (studio.html#banyak): satu topik → banyak ide → JSON tiap ide → masuk ke Buat konten.
 * Kumpulan ide tersimpan di browser ini (IndexedDB 'dk_studio_banyak'), terpisah dari konten.
 * Satu kumpulan: { id, topik, bentuk, detik, n, resep, dibuat, ide: [{ id, judul, isi, json, galat, karya }] }. JSON-nya sama dengan yang diterima "Konten baru → Dari JSON".
 * s: sambungan dari studio.js (lihat BORONGAN({...}) di sana).
 */
const BORONGAN = s => {
  const { $, $$, aman, I, opsi, kabar, dialog, yakin, unduh, slug, kapan } = s, BENTUK = { video: 'Video', gambar: 'Gambar' }, JUMLAH = [5, 10, 15, 20, 30], idBaru = () => crypto.randomUUID();
  let db = null, semua = null, kini = '', bentuk = 'video', topik = '', jumlah = 10, saring = '', mencari = false, pilih = new Set(), antre = [], tulis = null, total = 0, berhenti = null, stop = false;

  // ---------- Simpanan ----------
  const toko = (cara, isi) => new Promise((ok, gagal) => { if (!db) return ok(cara === 'getAll' ? [] : undefined); const t = db.transaction('kumpulan', cara === 'getAll' ? 'readonly' : 'readwrite').objectStore('kumpulan'), r = isi === undefined ? t[cara]() : t[cara](isi); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
  async function muat() {
    if (semua) return; db = await new Promise(ok => { const r = indexedDB.open('dk_studio_banyak', 1); r.onupgradeneeded = () => r.result.createObjectStore('kumpulan', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
    semua = (await toko('getAll')).sort((a, b) => b.dibuat - a.dibuat); if (semua[0]) { kini = semua[0].id; bentuk = semua[0].bentuk; }
  }
  const simpan = k => toko('put', JSON.parse(JSON.stringify(k))).catch(() => kabar('Ide gagal disimpan di browser ini')), aktif = () => semua.find(k => k.id === kini), cari = id => { const k = aktif(); return k && k.ide.find(x => x.id === id); };

  // ---------- Keadaan satu ide ----------
  const keadaan = x => (tulis === x.id ? 'tulis' : antre.some(z => z.x.id === x.id) ? 'antre' : x.galat ? 'gagal' : x.json ? (x.karya && s.ada(x.karya) ? 'masuk' : 'siap') : 'belum');
  const NAMA = { belum: 'Belum dibuat', antre: 'Menunggu', tulis: 'Sedang ditulis', gagal: 'Gagal', siap: 'JSON siap', masuk: 'Sudah di Buat konten' }, SARING = [['', 'Semua'], ['belum', 'Belum dibuat'], ['siap', 'JSON siap'], ['masuk', 'Sudah masuk']];
  const cocok = x => { const k = keadaan(x); return !saring || k === saring || (saring === 'belum' && ['gagal', 'antre', 'tulis'].includes(k)); }, sibuk = x => ['antre', 'tulis'].includes(keadaan(x)), dipilih = () => { const k = aktif(); return k ? k.ide.filter(x => pilih.has(x.id)) : []; };
  const adaPekerjaan = () => !!tulis || antre.length > 0, maju = () => `${Math.min(total, total - antre.length)} dari ${total}`;

  // ---------- Tampilan ----------
  function isiBaris(x, no) {
    const k = keadaan(x), kunci = sibuk(x) ? 'disabled' : '';
    return `<td><input type="checkbox" data-bo-pilih="${x.id}" aria-label="Pilih ${aman(x.judul)}" ${pilih.has(x.id) ? 'checked' : ''}></td><td class="muted">${no}</td>
      <td class="bo-ide"><input class="isian" data-bo-ubah="judul" value="${aman(x.judul)}" aria-label="Judul ide ${no}" maxlength="160" ${kunci}><textarea class="isian" data-bo-ubah="isi" rows="1" aria-label="Isi ide ${no}" ${kunci}>${aman(x.isi)}</textarea></td>
      <td><span class="bo-status ${k}">${k === 'tulis' ? '<i class="pusar"></i>' : ''}${NAMA[k]}</span>${k === 'gagal' ? `<small class="galat">${aman(x.galat)}</small>` : ''}</td>
      <td><div class="bo-aksi">${k === 'belum' || k === 'gagal' ? `<button class="btn kecil-btn" data-bo="tulis">${I.bintang}${k === 'gagal' ? 'Coba lagi' : 'Buat JSON'}</button>` : k === 'siap' ? `<button class="btn kecil-btn utama" data-bo="masuk">Masukkan</button>` : k === 'masuk' ? `<button class="btn kecil-btn" data-bo="buka">Buka</button>` : ''}${x.json && !sibuk(x) ? '<button class="btn kecil-btn" data-bo="json">Lihat JSON</button>' : ''}${sibuk(x) ? '' : `<button class="btn kecil-btn" data-bo="prompt" title="Lihat dan ubah prompt, atau pakai AI lain">Prompt</button><button class="ikon" data-bo="buang" title="Hapus ide" aria-label="Hapus ide ${no}">${I.hapus}</button>`}</div></td>`;
  }
  function isiAlat() {
    const q = dipilih(), belum = q.filter(x => !x.json && !sibuk(x)).length, siap = q.filter(x => keadaan(x) === 'siap').length, json = q.filter(x => x.json).length;
    return adaPekerjaan() ? `<b role="status"><i class="pusar"></i>Menulis JSON ${maju()}</b><button class="btn kecil-btn" data-bo="berhenti">Berhenti</button>`
      : `<b>${q.length ? `${q.length} ide dipilih` : 'Pilih ide dulu'}</b><button class="btn kecil-btn ${belum ? 'utama' : ''}" data-bo="tulisBanyak" ${belum ? '' : 'disabled'}>${I.bintang}Buat JSON${belum ? ` (${belum})` : ''}</button><button class="btn kecil-btn ${!belum && siap ? 'utama' : ''}" data-bo="masukBanyak" ${siap ? '' : 'disabled'}>${I.tambah}Masukkan ke Buat konten${siap ? ` (${siap})` : ''}</button><button class="btn kecil-btn" data-bo="salin" ${json ? '' : 'disabled'}>${I.salin}Salin JSON</button><button class="btn kecil-btn" data-bo="unduh" ${json ? '' : 'disabled'}>${I.unduh}Unduh JSON</button><button class="ikon" data-bo="buangBanyak" title="Hapus yang dipilih" aria-label="Hapus yang dipilih" ${q.length ? '' : 'disabled'}>${I.hapus}</button>`;
  }
  const hitungSaring = () => SARING.map(([k, n]) => { const lama = saring; saring = k; const m = aktif().ide.filter(cocok).length; saring = lama; return `<button data-bo="saring" data-k="${k}" aria-pressed="${k === saring}">${n} ${m}</button>`; }).join('');
  function hasil() {
    const k = aktif(); if (!k) return `<div class="hampa"><h2>Belum ada ide</h2><p class="muted">Tulis topiknya di atas, lalu tekan Buat ide. Sudah punya daftar ide sendiri? Tekan Masukkan ide sendiri.</p></div>`;
    const video = k.bentuk === 'video', q = k.ide.map((x, i) => [x, i + 1]).filter(([x]) => cocok(x));
    return `<div class="bo-judul"><div><h2>${aman(k.topik)}</h2><small class="muted">${BENTUK[k.bentuk]}, ${k.ide.length} ide, ${kapan(k.dibuat)}</small></div>
        ${video ? `<label>Panjang<select class="isian kecil-isi" data-bo-atur="detik">${opsi([['20', '20 detik'], ['30', '30 detik'], ['45', '45 detik']], String(k.detik))}</select></label>` : `<label>Jumlah slide<select class="isian kecil-isi" data-bo-atur="n">${opsi(s.JUMLAH_SLIDE, String(k.n))}</select></label>`}
        <label>Alur<select class="isian kecil-isi" data-bo-atur="resep">${opsi([['', 'Dipilih AI'], ...s.resep()], k.resep)}</select></label></div>
      <div class="bo-alat" id="bo-alat">${isiAlat()}</div>
      <div class="bo-saring"><div class="pilih" id="bo-saring">${hitungSaring()}</div><button class="btn kecil-btn" data-bo="tambah" ${mencari ? 'disabled' : ''}>${mencari ? '<i class="pusar"></i>Mencari ide…' : I.tambah + 'Tambah ide'}</button></div>
      ${q.length ? `<table class="bo-tabel"><thead><tr><th><input type="checkbox" id="bo-semua" aria-label="Pilih semua" ${q.every(([x]) => pilih.has(x.id)) ? 'checked' : ''}></th><th>No</th><th>Ide</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${q.map(([x, no]) => `<tr data-ide="${x.id}">${isiBaris(x, no)}</tr>`).join('')}</tbody></table>` : '<p class="muted">Tidak ada ide di sini.</p>'}`;
  }
  async function gambar() {
    await muat(); if (s.layar() !== 'banyak') return; const y = $('#bo') ? $('.isi').scrollTop : 0;
    $('#layar').innerHTML = s.kerangka('daftar', `<div id="bo"><div class="kepala"><div class="bo-kepala"><button class="ikon" data-ke="daftar" title="Kembali ke daftar konten" aria-label="Kembali ke daftar konten">${I.kembali}</button><div><small>Satu topik jadi banyak ide, lalu tiap ide jadi JSON siap pakai</small><h1>Buat banyak</h1></div></div><button class="btn" data-bo="panduan">Panduan AI</button></div>
      <form class="bo-form" id="bo-form"><div class="pilih">${Object.entries(BENTUK).map(([k, n]) => `<button type="button" data-bo="bentuk" data-k="${k}" aria-pressed="${k === bentuk}">${n}</button>`).join('')}</div>
        <label class="kolom">Topik<textarea class="isian" id="bo-topik" rows="2" maxlength="500" placeholder="Misalnya: pertengkaran kecil soal uang di rumah tangga muda">${aman(topik)}</textarea></label>
        <div class="barisan"><label class="bo-jumlah">Jumlah ide<select class="isian kecil-isi" id="bo-jumlah">${opsi(JUMLAH.map(n => [String(n), String(n)]), String(jumlah))}</select></label><button class="btn utama" ${mencari ? 'disabled' : ''}>${mencari ? '<i class="pusar"></i>Mencari ide…' : I.bintang + 'Buat ide'}</button><button type="button" class="btn" data-bo="sendiri">Masukkan ide sendiri</button>
        ${semua.length ? `<span class="bo-riwayat"><select class="isian kecil-isi" id="bo-riwayat" aria-label="Riwayat topik">${semua.map(k => `<option value="${k.id}" ${k.id === kini ? 'selected' : ''}>${aman(k.topik.slice(0, 60))} (${BENTUK[k.bentuk].toLowerCase()}, ${k.ide.length})</option>`).join('')}</select><button type="button" class="ikon" data-bo="buangTopik" title="Hapus topik ini dari riwayat" aria-label="Hapus topik ini dari riwayat">${I.hapus}</button></span>` : ''}</div><p class="galat" id="bo-pesan" role="alert"></p></form>
      <div id="bo-hasil">${hasil()}</div></div>`); $('.isi').scrollTop = y; pasang();
  }
  /** Hanya bagian yang berubah yang digambar ulang, supaya ketikan di ide lain tidak terputus saat antrean berjalan. */
  function segar(...ids) {
    const t = $('#tombol-banyak'); if (t) t.lastChild.textContent = labelTombol(); if (s.layar() !== 'banyak' || !$('#bo')) return; const k = aktif(); if (!k || !$('#bo-alat')) return;
    ids.forEach(id => { const b = $(`tr[data-ide="${id}"]`), i = k.ide.findIndex(x => x.id === id); if (b && i >= 0) b.innerHTML = isiBaris(k.ide[i], i + 1); }); $('#bo-alat').innerHTML = isiAlat(); $('#bo-saring').innerHTML = hitungSaring();
    const c = $('#bo-semua'), q = $$('[data-bo-pilih]'); if (c) c.checked = q.length > 0 && q.every(z => z.checked);
  }
  const segarHasil = () => { if (s.layar() === 'banyak' && $('#bo-hasil')) $('#bo-hasil').innerHTML = hasil(); }, labelTombol = () => (adaPekerjaan() ? `Menulis JSON ${maju()}` : 'Buat banyak');

  // ---------- Ide ----------
  const tambahIde = (k, q) => { const ada = new Set(k.ide.map(x => x.judul.toLowerCase().trim())), baru = q.map(x => ({ id: idBaru(), judul: String(x.judul || '').trim(), isi: String(x.isi || '').trim(), json: null, galat: '', karya: '' })).filter(x => x.judul && !ada.has(x.judul.toLowerCase()) && ada.add(x.judul.toLowerCase())); k.ide.push(...baru); baru.forEach(x => pilih.add(x.id)); return baru.length; };
  const kumpulanBaru = t => { const k = { id: idBaru(), topik: t, bentuk, detik: 30, n: 5, resep: '', dibuat: Date.now(), ide: [] }; pilih.clear(); saring = ''; return k; }, pakai = k => { semua.unshift(k); kini = k.id; };
  /** k: kumpulan yang ditambah; kosong berarti topik baru. */
  async function cariIde(k) {
    const t = k ? k.topik : topik.trim(); if (!t) { $('#bo-pesan').textContent = 'Tulis topiknya dulu.'; return $('#bo-topik').focus(); } if (mencari) return;
    mencari = true; let galat = ''; await gambar(); try { const b = k ? k.bentuk : bentuk, h = await s.cariIde(b, t, jumlah, k ? k.ide.map(x => x.judul) : []); if (!h.length) throw Error('AI tidak memberi ide. Ubah topiknya, lalu coba lagi.'); const z = k || { ...kumpulanBaru(t), bentuk: b }; if (k) pilih.clear(); const n = tambahIde(z, h.slice(0, jumlah)); if (!k) pakai(z); await simpan(z); kabar(n ? `${n} ide ditambahkan` : 'Ide yang didapat sudah ada semua. Coba lagi.'); } catch (e) { galat = e.message; }
    mencari = false; await gambar(); if (galat) { if ($('#bo-pesan')) $('#bo-pesan').textContent = galat; else kabar(galat); }
  }
  /** Satu ide per baris "judul | isi", atau JSON [{ judul, isi }] (deskripsi juga dikenali). */
  function baca(teks) {
    const t = teks.trim(); if (!t) throw Error('Tempel idenya dulu.'); if (!/^[[{`]/.test(t)) return t.split('\n').map(b => b.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, '').split('|')).map(([a, ...b]) => ({ judul: a, isi: b.join('|') })).filter(x => x.judul.trim());
    const j = JSONSLIDE.urai(t), q = Array.isArray(j) ? j : j.topik || j.ide || [j]; return (Array.isArray(q) ? q : []).filter(x => x && typeof x === 'object' && x.judul).map(x => ({ judul: x.judul, isi: x.isi || x.deskripsi || '' }));
  }
  const dialogSendiri = () => dialog(`<h1 id="jb">Masukkan ide sendiri</h1><p class="muted">Satu ide per baris. Beri tanda | kalau ada penjelasannya.</p><label class="kolom">Daftar ide untuk ${BENTUK[bentuk].toLowerCase()}<textarea class="isian" id="bo-tempel" rows="10" placeholder="Gaji habis di tanggal 10 | Raka kaget lihat saldo, padahal cuma jajan kopi"></textarea></label>`, 'Masukkan', async () => {
    const q = baca($('#bo-tempel').value); if (!q.length) throw Error('Tidak ada ide yang terbaca.'); const k = kumpulanBaru(topik.trim() || 'Ide sendiri'), n = tambahIde(k, q); pakai(k); await simpan(k); await gambar(); kabar(`${n} ide dimasukkan`);
  });

  // ---------- JSON ----------
  /** Cerita yang sudah ditulis di kumpulan yang sama ikut disebut, supaya leluconnya tidak berulang. */
  const promptUntuk = (k, x) => s.perintah(k, `${x.judul}\n${x.isi}`.trim(), k.ide.filter(z => z !== x && z.json).map(z => `${z.json.judul || z.judul}${z.json.cerita ? ': ' + z.json.cerita : ''}`.slice(0, 120)));
  const terima = (k, x, j) => { x.json = j; x.galat = ''; x.karya = ''; return simpan(k); };
  /** Menunggu yang bisa dihentikan. */
  const tunggu = ms => new Promise(ok => { const t = setTimeout(ok, ms); berhenti = () => { clearTimeout(t); ok(); }; });
  async function kerjakan(q) {
    const jalan = adaPekerjaan(); if (!jalan) { total = 0; stop = false; } q = q.filter(z => !sibuk(z.x)); if (!q.length) return; antre.push(...q); total += q.length; q.forEach(z => { z.x.galat = ''; }); segar(...q.map(z => z.x.id)); if (jalan) return;
    let jadi = 0, gagal = 0, henti = ''; while (antre.length && !henti) {
      const z = antre.shift(), { k, x } = z; tulis = x.id; segar(x.id);
      try { for (let coba = 0; ; coba++) try { const j = await s.tulis(k.bentuk, promptUntuk(k, x)); if (k.ide.includes(x)) { await terima(k, x, j); jadi++; } break; } catch (e) { if (coba > 1 || !/sedang sibuk/i.test(e.message) || stop) throw e; await tunggu(30000); if (stop) throw e; } }
      catch (e) { gagal++; x.galat = e.message; await simpan(k); if (/jatah gratis|kunci AI|sesi login|terhubung ke bot|bukan admin/i.test(e.message)) henti = e.message; } // kendala ini akan mengenai ide berikutnya juga
      berhenti = null; tulis = null; if (henti) antre = []; segar(x.id);
    } segar(); segarHasilKalauDiam(); kabar(henti ? `Berhenti: ${henti}` : `${jadi} JSON selesai ditulis${gagal ? `, ${gagal} gagal` : ''}`);
  }
  const segarHasilKalauDiam = () => { const f = document.activeElement; if (!(f && f.closest && f.closest('#bo-hasil') && /INPUT|TEXTAREA/.test(f.tagName) && f.type !== 'checkbox')) segarHasil(); };
  function hentikan() { stop = true; const q = antre.map(z => z.x.id); antre = []; total -= q.length; if (berhenti) berhenti(); segar(...q); kabar('Berhenti setelah yang sedang ditulis selesai'); }
  const teksJson = q => { const j = q.filter(x => x.json).map(x => x.json); return JSON.stringify(j.length === 1 ? j[0] : j, null, 2); };
  function lihatJson(k, x) {
    dialog(`<h1 id="jb">JSON ${aman(x.judul)}</h1><textarea class="isian" id="bo-json" rows="18" spellcheck="false" aria-label="Isi JSON">${aman(teksJson([x]))}</textarea><div class="barisan"><button type="button" class="btn kecil-btn" id="bo-salin">${I.salin}Salin</button><button type="button" class="btn kecil-btn" id="bo-unduh">${I.unduh}Unduh</button></div>`, 'Simpan', async () => { const j = s.periksa(k.bentuk, $('#bo-json').value), karya = x.karya; if (JSON.stringify(j) === JSON.stringify(x.json)) return; await terima(k, x, j); segar(x.id); kabar(karya && s.ada(karya) ? 'JSON disimpan. Konten yang sudah masuk tidak ikut berubah.' : 'JSON disimpan'); },
      d => { const t = d.querySelector('#bo-json'); setTimeout(() => { t.setSelectionRange(0, 0); t.scrollTop = 0; }); d.querySelector('#bo-salin').onclick = async () => { await navigator.clipboard.writeText(t.value); $('#b-status').className = ''; $('#b-status').textContent = 'JSON disalin.'; }; d.querySelector('#bo-unduh').onclick = () => unduh(new Blob([t.value], { type: 'application/json' }), slug(x.judul) + '.json'); });
  }
  const lihatPrompt = (k, x) => s.dialogPrompt({ perintah: promptUntuk(k, x), tombol: 'Simpan JSON', kirim: async (p, lapor) => { lapor('Gemini sedang menulis…'); await terima(k, x, await s.tulis(k.bentuk, p)); segar(x.id); }, tempel: async t => { const j = JSONSLIDE.urai(t); await terima(k, x, s.rapikan(k.bentuk, Array.isArray(j) ? j[0] : j)); segar(x.id); } });
  /** Memasukkan JSON ke Buat konten. Hasilnya konten baru, tanpa yang gagal. */
  async function masukkan(k, q) { const jadi = []; for (const x of q) try { const z = await s.masukkan(k.bentuk, x.json); x.karya = z.id; jadi.push(z); } catch (e) { x.galat = e.message; } await simpan(k); return jadi; }

  // ---------- Klik dan ketikan ----------
  const ATURAN = {
    bentuk: (d) => { bentuk = d.k; $$('#bo-form [data-bo=bentuk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === bentuk)); }, panduan: () => s.panduan(), sendiri: dialogSendiri, tambah: () => cariIde(aktif()), berhenti: hentikan, saring: d => { saring = d.k; segarHasil(); },
    tulis: (d, x) => kerjakan([{ k: aktif(), x }]), tulisBanyak: () => { const k = aktif(); return kerjakan(dipilih().filter(x => !x.json).map(x => ({ k, x }))); }, json: (d, x) => lihatJson(aktif(), x), prompt: (d, x) => lihatPrompt(aktif(), x), buka: (d, x) => s.buka(x.karya),
    masuk: async (d, x) => { const [z] = await masukkan(aktif(), [x]); segar(x.id); kabar(z ? 'Masuk ke Buat konten' : 'JSON-nya belum bisa dipakai'); },
    masukBanyak: async () => { const q = dipilih().filter(x => keadaan(x) === 'siap'), jadi = await masukkan(aktif(), q); segar(...q.map(x => x.id)); if (jadi.length) s.selesai(jadi); if (jadi.length < q.length) kabar(`${jadi.length} masuk, ${q.length - jadi.length} belum bisa dipakai`); },
    salin: async () => { const q = dipilih(); await navigator.clipboard.writeText(teksJson(q)); kabar(`${q.filter(x => x.json).length} JSON disalin`); }, unduh: () => unduh(new Blob([teksJson(dipilih())], { type: 'application/json' }), slug(aktif().topik) + '.json'),
    buang: (d, x) => hapusIde([x]), buangBanyak: () => hapusIde(dipilih().filter(x => !sibuk(x))),
    buangTopik: () => { const k = aktif(); if (k.ide.some(sibuk)) return kabar('Tunggu sampai JSON-nya selesai ditulis'); return yakin('Hapus topik ini?', `"${k.topik.slice(0, 80)}" beserta ${k.ide.length} ide dan JSON-nya dihapus. Konten yang sudah masuk ke Buat konten tetap ada.`, 'Hapus', async () => { await toko('delete', k.id); semua = semua.filter(z => z !== k); kini = semua[0] ? semua[0].id : ''; pilih.clear(); saring = ''; await gambar(); }); },
  };
  function hapusIde(q) { if (!q.length) return; const k = aktif(), kerja = async () => { k.ide = k.ide.filter(x => !q.includes(x)); q.forEach(x => pilih.delete(x.id)); await simpan(k); segarHasil(); }; return q.some(x => x.json) || q.length > 1 ? yakin(`Hapus ${q.length > 1 ? q.length + ' ide' : 'ide ini'}?`, 'JSON yang sudah ditulis ikut terhapus. Konten yang sudah masuk ke Buat konten tetap ada.', 'Hapus', kerja) : kerja(); }
  function pasang() {
    const a = $('#bo'); $('#bo-form').onsubmit = e => { e.preventDefault(); cariIde(); };
    a.addEventListener('click', e => { const b = e.target.closest('[data-bo]'); if (!b || b.disabled) return; const t = b.closest('tr'), x = t && cari(t.dataset.ide); Promise.resolve(ATURAN[b.dataset.bo](b.dataset, x)).catch(z => kabar(z.message)); });
    a.addEventListener('input', e => { const x = e.target; if (x.id === 'bo-topik') { topik = x.value; $('#bo-pesan').textContent = ''; } if (x.dataset.boUbah) { const k = aktif(), z = cari(x.closest('tr').dataset.ide); z[x.dataset.boUbah] = x.value; clearTimeout(pasang.t); pasang.t = setTimeout(() => simpan(k), 400); } });
    a.addEventListener('change', e => {
      const x = e.target, d = x.dataset; if (x.id === 'bo-jumlah') jumlah = +x.value; if (x.id === 'bo-riwayat') { kini = x.value; saring = ''; pilih.clear(); return gambar(); } if (d.boAtur) { const k = aktif(); k[d.boAtur] = d.boAtur === 'resep' ? x.value : +x.value; return simpan(k); }
      if (d.boPilih) { if (x.checked) pilih.add(d.boPilih); else pilih.delete(d.boPilih); return segar(); } if (x.id === 'bo-semua') { $$('[data-bo-pilih]').forEach(c => { c.checked = x.checked; if (x.checked) pilih.add(c.dataset.boPilih); else pilih.delete(c.dataset.boPilih); }); return segar(); }
    });
  }
  addEventListener('beforeunload', e => { if (adaPekerjaan()) e.preventDefault(); });
  return { gambar, labelTombol };
};
