"""Sulih suara AI untuk video bercerita (cerita.js), memakai Supertonic 3 (lisensi OpenRAIL-M: boleh komersial, wajib menyebut suaranya buatan AI).
Pakai: python sulih.py <folder wav> <sulih-data.js> < naskah.json. Kalimat yang tidak berubah tidak dibuat ulang."""
import hashlib, json, os, sys
import numpy as np, soundfile as sf
folder, data = sys.argv[1:3]
naskah = json.loads(sys.stdin.buffer.read().decode('utf8')); os.makedirs(folder, exist_ok=True)
tts = None; hasil = {}
for n in naskah:
    suara, laju, geser = n['suara']
    tanda = hashlib.sha1(json.dumps([n['ucap'], n['suara']], ensure_ascii=False).encode()).hexdigest()[:12]
    berkas = os.path.join(folder, tanda + '.wav')
    if not os.path.exists(berkas):
        if tts is None:
            from supertonic import TTS
            tts = TTS(auto_download=True)
        x, _ = tts.synthesize(n['ucap'], voice_style=tts.get_voice_style(voice_name=suara), lang='id', total_steps=12, speed=laju / geser, silence_duration=.18)
        x = np.asarray(x, float).squeeze(); sr = tts.sample_rate
        if geser != 1: x = np.interp(np.arange(0, len(x), geser), np.arange(len(x)), x)  # nada lebih tinggi untuk benda kartun
        x = np.interp(np.arange(0, len(x), sr / 48000), np.arange(len(x)), x)
        keras = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max()); x = x[max(0, keras[0] - 960):keras[-1] + 2400]
        e = np.abs(x) > .05 * np.abs(x).max(); x = np.tanh(x * .14 / np.sqrt((x[e] ** 2).mean()) * 1.1)
        sf.write(berkas, x, 48000)
        print(n['kunci'], round(len(x) / 48000, 2), 'dtk', flush=True)
    x, _ = sf.read(berkas)
    r = np.array([np.sqrt((x[i:i + 1600] ** 2).mean()) for i in range(0, len(x), 1600)]); r = np.convolve(np.pad(r, 1, 'edge'), [.2, .6, .2], 'valid')
    hasil[n['kunci']] = {'d': round(len(x) / 48000, 3), 'a': ''.join(str(int(q)) for q in np.clip(r / np.percentile(r, 92) * 9, 0, 9)), 'b': tanda}
with open(data, 'w', encoding='utf8', newline='\n') as f:
    f.write('// Dibuat sulih.py: panjang kalimat dan gerak bibir per bingkai (0-9).\nwindow.SULIH = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in hasil.items()) + '\n};\n')
