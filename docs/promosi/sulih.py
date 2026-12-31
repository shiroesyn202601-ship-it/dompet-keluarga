"""Sulih suara AI untuk video bercerita (cerita.js), memakai Gemini TTS. Wajib menyebut suaranya buatan AI.
Pakai: python sulih.py <folder wav> <sulih-data.js> [id cerita ...] < naskah.json. Tanpa id berarti semua cerita.
Kalimat yang tidak berubah tidak dibuat ulang. Kunci API dibaca dari berkas GEMINI_BERKAS_KUNCI, jangan pernah ditaruh di repo ini.
Jatah gratis Gemini hanya 10 permintaan per hari per model, jadi banyak kalimat digabung dalam satu permintaan (paling banyak dua suara) lalu dipotong lagi per kalimat;
potongannya dicocokkan dengan naskah memakai faster-whisper. SULIH_BATAS=<n> membatasi jumlah permintaan sekali jalan. SULIH_CADANGAN=gemini-3.8-flash-lite-tts memakai model ringan untuk kalimat yang tidak kebagian. SULIH_UTAMA=1 membuat ulang kalimat yang baru ada versi model ringannya."""
import base64, difflib, hashlib, io, json, os, re, subprocess, sys, time, urllib.error, urllib.request
import numpy as np, soundfile as sf
MODEL, CADANGAN = 'gemini-3.8-flash-tts', os.environ.get('SULIH_CADANGAN')
class Habis(Exception): pass
ALAMAT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
folder, data, *pilih = sys.argv[1:]
naskah = json.loads(sys.stdin.buffer.read().decode('utf8')); os.makedirs(folder, exist_ok=True)
lama = json.loads('{' + re.search(r'\{(.*)\}', open(data, encoding='utf8').read(), re.S)[1] + '}') if os.path.exists(data) else {}
def minta(model, paket):
    """paket: daftar kalimat naskah, paling banyak dua suara. Hasilnya satu rekaman berurutan."""
    kunci = open(os.environ['GEMINI_BERKAS_KUNCI'], encoding='utf-8-sig').read().strip(); suara = sorted({n['suara'][0] for n in paket})
    giliran = [{'type': 'text', 'text': n['ucap'] + ' <long pause>', 'annotations': [{'type': 'speech_metadata', 'style': n['suara'][1], **({'speaker': n['suara'][0]} if len(suara) > 1 else {})}]} for n in paket]
    isi = {'model': model, 'input': [{'type': 'user_input', 'content': giliran}], 'response_format': {'type': 'audio'},
           'generation_config': {'speech_config': {'speakers': [{'speaker': v, 'voice': v} for v in suara]} if len(suara) > 1 else [{'voice': suara[0]}]}}
    for coba in range(4):
        try:
            r = urllib.request.Request(ALAMAT, json.dumps(isi).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': kunci})
            j = json.load(urllib.request.urlopen(r, timeout=240))
            return base64.b64decode([c['data'] for s in j['steps'] if s['type'] == 'model_output' for c in s['content'] if c['type'] == 'audio'][-1])
        except urllib.error.HTTPError as e:
            pesan = e.read().decode('utf8', 'replace')[:500]
            if e.code == 429 and 'per day' in pesan: raise Habis(pesan)
            if e.code not in (429, 500, 503) or coba == 3: raise RuntimeError(f'Gemini menolak ({e.code}): {pesan}')
            time.sleep(12 * (coba + 1))
def tanda(n, model=MODEL): return hashlib.sha1(json.dumps([model, n['ucap'], n['suara'][:2]], ensure_ascii=False).encode()).hexdigest()[:12]
def jalur(n, model=MODEL): return os.path.join(folder, tanda(n, model) + '.wav')
def ada(n): return next((m for m in (MODEL, 'gemini-3.8-flash-lite-tts') if os.path.exists(jalur(n, m))), None)
def paketkan(kurang, isi=12):
    """Kalimat bersuara sama dikumpulkan, lalu dua suara digabung selama muat."""
    per = {}
    for n in kurang: per.setdefault(n['suara'][0], []).append(n)
    ikat = sorted((q[i:i + isi] for q in per.values() for i in range(0, len(q), isi)), key=len, reverse=True); hasil = []
    while ikat:
        q = ikat.pop(0); k = next((i for i, z in enumerate(ikat) if len(q) + len(z) <= isi and z[0]['suara'][0] != q[0]['suara'][0]), None)
        hasil.append(q + (ikat.pop(k) if k is not None else []))
    return hasil
def huruf(t):
    for a, b in (('28', 'duapuluhdelapan'), ('25', 'duapuluhlima'), ('20', 'duapuluh'), ('12', 'duabelas'), ('2076', 'duaributujuhpuluhenam'), ('1', 'satu'), ('2', 'dua'), ('3', 'tiga'), ('5', 'lima')): t = t.replace(a, b)
    return re.sub('[^a-z]', '', t.lower())
def potong(x, paket, dengar):
    """Rekaman dibelah di setiap jeda, lalu belahannya dirangkai lagi menjadi kalimat yang paling mirip naskah. Batas kalimat diutamakan di jeda yang panjang, supaya kata pertama tidak menempel ke kalimat sebelumnya."""
    H = 480; r = np.array([np.sqrt((x[i:i + H] ** 2).mean()) for i in range(0, len(x), H)]); ambang = .03 * np.percentile(r, 95); s = np.flatnonzero(r > ambang)
    belah = []; a = s[0]
    for p, q in zip(s, s[1:]):
        if q - p > 25: belah.append((a, p + 1)); a = q
    belah.append((a, s[-1] + 1)); belah = [q for q in belah if q[1] - q[0] > 6]; B, N = len(belah), len(paket)
    batas = lambda i, j: x[max(0, belah[i][0] - 4) * H:(belah[j][1] + 8) * H]
    teks = {}
    def mirip(i, j, k):
        if (i, j) not in teks: teks[i, j] = huruf(dengar(batas(i, j)))
        return difflib.SequenceMatcher(None, teks[i, j], huruf(paket[k]['ucap']), False).ratio()
    if B < N: return [(n, None, 0) for n in paket]
    nilai = {(0, 0): (0, [])}
    for k in range(N):
        for j in range(k + 1, B - (N - k - 1) + 1):
            pilihan = [(nilai[k, i][0] + mirip(i, j - 1, k) + (min(belah[i][0] - belah[i - 1][1], 90) / 150 if i else 0), nilai[k, i][1] + [(i, j - 1)]) for i in range(max(k, j - 4), j) if (k, i) in nilai]
            if pilihan: nilai[k + 1, j] = max(pilihan, key=lambda q: q[0])
    if (N, B) not in nilai: return [(n, None, 0) for n in paket]
    return [(n, batas(*q), mirip(*q, k)) for k, (n, q) in enumerate(zip(paket, nilai[N, B][1]))]
def garapPaket(paket, model, dengar):
    nama = os.path.join(folder, 'paket-' + hashlib.sha1(json.dumps([model] + [tanda(n) for n in paket]).encode()).hexdigest()[:12] + '.wav')
    if not os.path.exists(nama):
        b = minta(model, paket)
        with open(nama, 'wb') as f: f.write(b)
    x, sr = sf.read(nama); x = x if x.ndim == 1 else x.mean(1); x = np.interp(np.arange(0, len(x), sr / 48000), np.arange(len(x)), x)
    for n, q, m in potong(x, paket, dengar):
        print(n['kunci'], n['suara'][0], '' if model == MODEL else '(model ringan)', 'cocok %.2f' % m, 'dipakai' if m >= .7 else 'DITOLAK', flush=True)
        if m < .7: continue
        e = np.abs(q) > .05 * np.abs(q).max(); sf.write(jalur(n, model), np.tanh(q * .14 / np.sqrt((q[e] ** 2).mean()) * 1.1), 48000)
def rapi(n):
    """Rekaman asli dari Gemini dipotong jeda panjangnya dan dipercepat (angka ketiga di pemeran.js, biasanya 1.12) untuk irama video pendek."""
    laju = n['suara'][2] if len(n['suara']) > 2 else 1.12; asal = tanda(n, ada(n)); nama = f'{asal}-r{round(laju * 100)}'; ke = os.path.join(folder, nama + '.wav')
    if not os.path.exists(ke):
        x, _ = sf.read(os.path.join(folder, asal + '.wav')); H = 480
        r = np.array([np.sqrt((x[i:i + H] ** 2).mean()) for i in range(0, len(x), H)]); suara = np.flatnonzero(r > .0126)
        awal, akhir = max(0, suara[0] - 3), min(len(r), suara[-1] + 8); potong = []; kini = awal
        for a, b in zip(suara, suara[1:]):  # jeda lebih dari 0,3 detik dipendekkan jadi 0,24 detik
            if b - a > 30: potong.append(x[kini * H:(a + 12) * H]); kini = b - 12
        potong.append(x[kini * H:akhir * H]); y = potong[0]; k = np.linspace(0, 1, 240)
        for q in potong[1:]: y = np.concatenate([y[:-240], y[-240:] * (1 - k) + q[:240] * k, q[240:]])
        sf.write(ke + '.tmp.wav', y, 48000)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ke + '.tmp.wav', '-af', f'atempo={laju}', '-ar', '48000', ke], check=True); os.remove(ke + '.tmp.wav')
    return nama
garap = [n for n in naskah if not pilih or n['kunci'].split('-')[0] in pilih]
kurang = list({tanda(n): n for n in garap if (not os.path.exists(jalur(n)) if os.environ.get('SULIH_UTAMA') else not ada(n))}.values())
if kurang:
    from faster_whisper import WhisperModel
    mesin = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
    dengar = lambda y: ' '.join(z.text for z in mesin.transcribe(np.interp(np.arange(0, len(y), 3), np.arange(len(y)), y).astype('float32'), language='id', beam_size=1)[0])
    model = os.environ.get('SULIH_MODEL', MODEL)
    for paket in paketkan(kurang)[:int(os.environ.get('SULIH_BATAS', 99))]:
        try: garapPaket(paket, model, dengar)
        except Habis:
            if not CADANGAN or model == CADANGAN: print('Jatah hari ini habis; jalankan lagi besok.'); break
            model = CADANGAN; break
    if model == CADANGAN:
        for paket in paketkan([n for n in kurang if not ada(n)]):
            try: garapPaket(paket, model, dengar)
            except Habis: print('Jatah kedua model habis; jalankan lagi besok.'); break
belum = {n['kunci'].split('-')[0] for n in garap if not ada(n)}
if belum: print('Belum lengkap:', ', '.join(sorted(belum)), '|', len({tanda(n) for n in garap if not ada(n)}), 'kalimat')
if pilih and belum: sys.exit(3)
garap = [n for n in garap if n['kunci'].split('-')[0] not in belum]  # cerita yang belum lengkap tetap memakai suara lama, supaya tidak campur
hasil = {}
for n in naskah:
    if n not in garap:
        if n['kunci'] in lama: hasil[n['kunci']] = lama[n['kunci']]
        continue
    nama = rapi(n); x, _ = sf.read(os.path.join(folder, nama + '.wav'))
    r = np.array([np.sqrt((x[i:i + 1600] ** 2).mean()) for i in range(0, len(x), 1600)]); r = np.convolve(np.pad(r, 1, 'edge'), [.2, .6, .2], 'valid')
    hasil[n['kunci']] = {'d': round(len(x) / 48000, 3), 'a': ''.join(str(int(q)) for q in np.clip(r / np.percentile(r, 92) * 9, 0, 9)), 'b': nama}
with open(data, 'w', encoding='utf8', newline='\n') as f:
    f.write('// Dibuat sulih.py: panjang kalimat dan gerak bibir per bingkai (0-9).\nwindow.SULIH = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in hasil.items()) + '\n};\n')
