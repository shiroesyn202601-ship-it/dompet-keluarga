"""Musik dan efek suara untuk halaman studio di admin, dari mesin yang sama dengan video lama (../suara.py).
Pakai: python buat-bunyi.py [baru]. Dengan 'baru' hanya yang belum ada berkasnya yang dibuat. Hasilnya web/studio/bunyi/*.webm. Musik berupa putaran yang bisa diulang tanpa terdengar sambungannya."""
import io, json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
SINI = os.path.dirname(os.path.abspath(__file__)); KE = os.path.join(SINI, '..', '..', '..', 'web', 'studio', 'bunyi'); SR = 48000
mesin = open(os.path.join(SINI, '..', 'suara.py'), encoding='utf8').read().split('pudar = np.minimum')[0]
def jalan(dur, tema, bunyi):
    sys.argv = ['suara.py', str(dur), tema, '-']; lama = sys.stdin; sys.stdin = io.StringIO(json.dumps(bunyi)); r = {}
    try: exec(compile(mesin, 'suara.py', 'exec'), r)
    finally: sys.stdin = lama
    return r['musik'], r['efek']
def simpan(nama, x, mutu):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); sf.write(w, x, SR, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-c:a', 'libopus', '-b:a', mutu, '-map_metadata', '-1', '-fflags', '+bitexact', os.path.join(KE, nama + '.webm')], check=True)
KETUK = {'berita': 126, 'sidang': 104, 'horor': 60, 'kuis': 132, 'alam': 92, 'bola': 136, 'pasangan': 84, 'ibu': 96, 'grup': 112, 'rapor': 118, 'putus': 72, 'game': 144, 'cuaca': 108, 'mundur': 106, 'laci': 126, 'museum': 76}
PUTAR = {'horor': 24, 'laci': 24, 'alam': 48}  # ketukan sampai polanya kembali ke awal; lainnya 16
BARU = 'baru' in sys.argv; r0 = {}; sys.argv = ['suara.py', '1', 'grup', '-']; sys.stdin, _asli = io.StringIO('[]'), sys.stdin; exec(compile(mesin, 'suara.py', 'exec'), r0); sys.stdin = _asli
for t, z in r0['TEMA3'].items(): KETUK[t] = z[0]; PUTAR[t] = 4 * z[3]
perlu = lambda n: not (BARU and os.path.exists(os.path.join(KE, n + '.webm')))
os.makedirs(KE, exist_ok=True); daftar = {}
for tema, bpm in KETUK.items():
    if not perlu('musik-' + tema): continue
    n = PUTAR.get(tema, 16); d = n * 60 / bpm; L, k = round(d * SR), int(.05 * SR); m, _ = jalan(2 * d + 3, tema, [])
    x = m[L:2 * L].copy(); h = np.linspace(0, 1, k); x[:k] = x[:k] * h + m[2 * L:2 * L + k] * (1 - h)  # sambungan dibaurkan
    x = np.concatenate([x[-4800:], x, x[:4800]])  # cadangan 0,1 detik di dua ujung untuk pemampat; dipotong lagi di studio.js
    x *= .115 / np.sqrt((x ** 2).mean()); simpan('musik-' + tema, x, '56k'); daftar[tema] = L
for b in sorted({'pop', 'tik', 'ting', 'wus', 'ganti', 'cap', 'koin', 'menang', 'kaset', 'guntur', 'lonceng', 'ketuk', 'getar', 'jreng', 'sorak', 'peluit', 'jangkrik', 'benar', 'salah', 'detak', 'klik', 'tendang', *r0['KHUSUS']}):
    if not perlu('efek-' + b): continue
    _, e = jalan(3, 'pasangan', [[0, b]]); a = np.flatnonzero(np.abs(e) > 1e-4)[-1] + 1; x = e[:a] / 4; simpan('efek-' + b, x, '64k')  # /4: ruang supaya tidak terpotong; dikembalikan di studio.js
print(json.dumps({t: [KETUK[t], PUTAR.get(t, 16)] for t in KETUK}))
