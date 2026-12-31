"""Musik latar & efek suara buatan sendiri (bebas hak cipta) untuk video promosi.
Pakai: python suara.py <durasi detik> <nomor nada | nama tema> <keluaran.wav> < bunyi.json
bunyi: [[detik, nama], ...] atau {"bunyi": [...], "vokal": [[detik, berkas wav 48 kHz], ...]}; musik mengecil sendiri di bawah suara orang."""
import json, os, sys, wave
import numpy as np
SR = 48000
dur, tema, keluar = float(sys.argv[1]), sys.argv[2], sys.argv[3]
pola = int(tema) if tema.isdigit() else sum(map(ord, tema)) % 97
masuk, N = json.load(sys.stdin), int(dur * SR)
bunyi, vokal = (masuk['bunyi'], masuk['vokal']) if isinstance(masuk, dict) else (masuk, [])
rng = np.random.default_rng(7 + pola)
musik, efek = np.zeros(N), np.zeros(N)
def w(d): return np.arange(int(d * SR)) / SR
def taruh(ke, t, x, v=1.0):
    i = int(t * SR)
    if i < len(ke): x = x[:len(ke) - i]; ke[i:i + len(x)] += x * v
def nada(m): return 440 * 2 ** ((m - 69) / 12)
def kick(): t = w(.28); return np.sin(2 * np.pi * (48 * t + 5.5 * (1 - np.exp(-t * 28)))) * np.exp(-t * 13)
def derau(d, turun): t = w(d); x = rng.standard_normal(len(t)); return np.diff(x, prepend=0) * np.exp(-t * turun) * .5
def tepuk(): x = derau(.2, 22); x[:int(.012 * SR)] *= .4; return x + np.sin(2 * np.pi * 190 * w(.2)) * np.exp(-w(.2) * 30) * .5
def petik(m, d=.5): t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k for k in (1, 2, 3, 4)) * np.minimum(t * 400, 1)
def bas(m, d): t = w(d); return np.tanh(1.8 * np.sin(2 * np.pi * nada(m) * t)) * np.exp(-t * 3.5) * np.minimum(t * 200, 1)

def gesek(m, d, serang=.02):  # alat gesek tiruan
    t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * t + .004 * k * np.sin(2 * np.pi * 5.5 * t) * f / 50) / k ** 1.35 for k in range(1, 8)) * np.minimum(t / serang, 1) * np.minimum((d - t) / min(.08, d / 3), 1) * .5
def marimba(m, d=.45): t = w(d); f = nada(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 30)) * np.exp(-t * 9) * np.minimum(t * 600, 1)
def lonceng(m, d=2.2): t = w(d); f = nada(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * r * 1.3) for r, a in ((1, 1), (2.76, .5), (5.4, .25))) * .6
def tom(f=90): t = w(.35); return np.sin(2 * np.pi * (f * t + f * .03 * (1 - np.exp(-t * 25)))) * np.exp(-t * 10)
def hat(v=90): return derau(.05, v)
def lembut(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def pad(akor, d): return sum(gesek(m, d, .5) for m in akor) / len(akor)

def kotak8(m, d, lebar=.5): t = w(d); return np.where((t * nada(m)) % 1 < lebar, 1., -1.) * np.minimum((d - t) * 60, 1) * np.exp(-t * 3) * .5
def piano(m, d=1.8): t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.6 + k * .9)) / k ** 1.4 for k in range(1, 7)) * np.minimum(t * 300, 1) * .7
def balik(x): return x[::-1]

# Tema tambahan: [ketukan/menit, akor, fungsi per ketukan (k ke-, detik, akor, panjang ketukan)]
def _grup(k, t, a, b):
    if k % 2 == 0: taruh(musik, t, kick(), .6)
    else: taruh(musik, t, derau(.12, 40), .3)
    taruh(musik, t, bas(a[0] - 12, b * .6), .3); [taruh(musik, t + b * h, marimba(a[i] + 12, .3), .2) for h, i in ((.5, 2), (.75, 3))]
    if k % 8 == 6: taruh(musik, t, marimba(a[3] + 24), .16)
def _rapor(k, t, a, b):
    taruh(musik, t, petik(a[0] if k % 2 == 0 else a[1], .35), .4)
    if k % 2: [taruh(musik, t, petik(m + 12, .2), .13) for m in a[1:]]
    m = [76, 79, 84, 79, 77, 81, 79, 0, 76, 79, 84, 86, 84, 79, 76, 0][k % 16]
    if m: taruh(musik, t, marimba(m, .4), .24)
    if k % 4 == 3: taruh(musik, t + b / 2, hat(60), .16)
def _putus(k, t, a, b):
    if k % 4 == 0: taruh(musik, t, pad([m + 12 for m in a[1:]], b * 4.2), .26); taruh(musik, t, piano(a[0] - 0, 2.6), .4)
    taruh(musik, t, piano(a[(k * 2 + 1) % 4] + 12), .2); taruh(musik, t + b / 2, piano(a[(k + 2) % 4] + 12), .14)
    if k % 8 in (2, 3, 6): taruh(musik, t, gesek([81, 0, 79, 77][k % 4] or 79, b * .95, .12), .13)
def _game(k, t, a, b):
    for h in range(4): taruh(musik, t + h * b / 4, kotak8(a[[0, 2, 1, 3][h]] + 12, b / 4, .25), .13)
    taruh(musik, t, kotak8(a[0] - 12, b * .45), .24); taruh(musik, t + b / 2, kotak8(a[0], b * .4), .18)
    taruh(musik, t + (b / 2 if k % 2 else 0), derau(.06, 60), .3)
    m = [81, 84, 88, 84, 86, 83, 79, 83][k % 8]; taruh(musik, t, kotak8(m, b * .8, .5), .12)
def _cuaca(k, t, a, b):
    for h in ((0, .66) if k % 2 == 0 else (.33, 1)): [taruh(musik, t + h * b, petik(m + 12, .35), .1) for m in a[1:]]
    taruh(musik, t, bas(a[0] - 12 if k % 2 == 0 else a[1] - 12, b * .8), .3); taruh(musik, t, hat(70), .14); taruh(musik, t + b * .66, hat(90), .1)
    if k % 4 in (1, 2): taruh(musik, t + b * .33, lonceng(a[3] + 24, 1), .07)
def _mundur(k, t, a, b):
    if k % 2 == 0: taruh(musik, t, kick(), .8); taruh(musik, t, bas(a[0] - 12, b * 1.6), .32)
    else: taruh(musik, t, tepuk(), .3)
    x = balik(petik(a[k % 4] + 12, b)); taruh(musik, t, x, .24); taruh(musik, t + b * .5, balik(derau(b * .5, 12)), .12)
    taruh(musik, t + b * .5, petik(a[(k + 2) % 4] + 24, .3), .08)
def _laci(k, t, a, b):
    if k % 3 == 0: taruh(musik, t, petik(a[0], 1), .4)
    else: [taruh(musik, t, petik(m + 12, .4), .13) for m in a[1:]]
    m = [76, 0, 74, 72, 0, 71, 69, 0, 0, 71, 72, 74][k % 12]
    if m: taruh(musik, t, gesek(m, b * 1.2, .06), .16)
def _museum(k, t, a, b):
    if k % 4 == 0: taruh(musik, t, pad([m + 12 for m in a], b * 4.3), .34)
    taruh(musik, t, piano(a[(k * 3) % 4] + 24, 1.5), .13)
    if k % 4 == 2: taruh(musik, t + b / 2, lonceng(a[2] + 24, 2), .07)
    if k % 2 == 0: taruh(musik, t, petik(a[0], .8), .24)
MINOR = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]]
CERIA = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]
SENDU = [[45, 52, 57, 60], [50, 57, 62, 65], [40, 52, 56, 59], [45, 52, 57, 60]]
JAZZ = [[50, 57, 60, 65], [43, 53, 59, 62], [48, 55, 59, 64], [45, 55, 57, 60]]
TEMA2 = {'grup': (112, CERIA, _grup), 'rapor': (118, CERIA, _rapor), 'putus': (72, SENDU, _putus), 'game': (144, MINOR, _game), 'cuaca': (108, JAZZ, _cuaca), 'mundur': (106, MINOR, _mundur), 'laci': (126, SENDU, _laci), 'museum': (76, JAZZ, _museum)}

def musik_tema():
    if tema in TEMA2:
        B, A, f = TEMA2[tema]; b = 60 / B; panjang = 3 if tema == 'laci' else 4
        for k in range(int(dur / b) + 1): f(k, k * b, A[(k // panjang) % 4], b)
        return
    B = {'berita': 126, 'sidang': 104, 'horor': 60, 'kuis': 132, 'alam': 92, 'bola': 136, 'pasangan': 84, 'ibu': 96}[tema]; b = 60 / B; n = int(dur / b) + 1
    A = {'berita': [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]], 'sidang': [[48, 55, 60, 63], [43, 50, 55, 59], [44, 51, 56, 60], [43, 50, 55, 59]],
         'kuis': [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], 'alam': [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]],
         'bola': [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]], 'pasangan': [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]],
         'ibu': [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]]}.get(tema)
    if tema == 'horor':
        t = np.arange(N) / SR; taruh(musik, 0, sum(np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * .11 * t * (i + 1))) for i, f in enumerate((55, 58.3, 82.5))) * .16 * (1 + .4 * np.sin(2 * np.pi * .2 * t)))
        taruh(musik, 0, lembut(rng.standard_normal(N), 60) * (.5 + .5 * np.sin(2 * np.pi * .13 * t)) * .5)
        for k in range(n):
            taruh(musik, k * b, tom(48), .7); taruh(musik, k * b + .24, tom(44), .45)
            if k % 2 == 0: taruh(musik, k * b + .5, lonceng([81, 80, 77, 76, 81, 75][k // 2 % 6]), .11)
        return
    for k in range(n):
        t, a, q = k * b, A[(k // 4) % 4], k % 4
        if tema == 'berita':
            for h in range(4): taruh(musik, t + h * b / 4, gesek([a[1], a[2], a[1], a[3]][h] + 12, b / 5, .006), .17 if h else .26)
            if q == 0: taruh(musik, t, gesek(a[0] - 12, b * 3.6), .34); taruh(musik, t, tom(70), .9)
            if q == 3: taruh(musik, t + b / 2, tom(95), .5); taruh(musik, t + b * .75, tom(80), .6)
            taruh(musik, t, marimba(a[3] + 24, .2), .06)
        elif tema == 'sidang':
            taruh(musik, t, petik(a[0] - 0 if q % 2 == 0 else a[1] - 12, .3), .42)
            if q % 2: [taruh(musik, t, petik(m + 12, .16), .13) for m in a[1:]]
            if k % 8 in (5, 6, 7): taruh(musik, t + b / 2, marimba([75, 74, 72][k % 8 - 5]), .24)
            if k % 8 == 1: taruh(musik, t + b / 2, marimba(79), .18)
        elif tema == 'kuis':
            if q % 2 == 0: taruh(musik, t, kick(), .8)
            else: taruh(musik, t, tepuk(), .34)
            taruh(musik, t, bas(a[0] - 12, b * .8), .3); taruh(musik, t + b / 2, hat(), .16)
            for h in range(4): taruh(musik, t + h * b / 4, marimba(a[(k + h * 3) % 4] + 24), .17)
        elif tema == 'alam':
            if q == 0: taruh(musik, t, pad(a, b * 4.2), .3)
            for h in (0, .5): taruh(musik, t + h * b, petik(a[(k * 3 + int(h * 2)) % 4] + 12, .8), .17); taruh(musik, t + h * b, lembut(derau(.08, 40), 3), .16)
            if q in (0, 2): taruh(musik, t, tom(82), .35)
            if q == 3: taruh(musik, t + b / 2, tom(120), .22)
            if k % 6 == 3:
                for z in range(3): d = w(.09); taruh(musik, t + z * .13, np.sin(2 * np.pi * (2700 * d + 5200 * d * d * (1 if z % 2 else -1))) * np.sin(np.pi * d / .09), .045)
        elif tema == 'bola':
            taruh(musik, t, kick(), .75); taruh(musik, t, bas(a[0] - 12, b * .7), .28)
            for h in range(4): taruh(musik, t + h * b / 4, hat(70), [.2, .1, .16, .12][h])
            for h in ((0, .75) if q % 2 == 0 else (.5,)): taruh(musik, t + h * b, tepuk(), .3)
            for h in ((.25, .75) if q == 3 else (.5,)): taruh(musik, t + h * b, tom(150), .35)
            if q == 0: taruh(musik, t, gesek(a[2] + 12, b * .8), .15); taruh(musik, t + b * 1.5, gesek(a[3] + 12, b * 1.2), .15)
        elif tema == 'pasangan':
            if q == 0: [taruh(musik, t + i * .025, petik(m + 12, 1.6), .16) for i, m in enumerate(a)]
            if q == 2: [taruh(musik, t + b / 2 + i * .02, petik(m + 12, .9), .1) for i, m in enumerate(a[1:])]
            if q in (0, 2): taruh(musik, t, kick(), .6)
            if q in (1, 3): taruh(musik, t, lembut(tepuk(), 4), .34)
            taruh(musik, t + b * .56, hat(), .1)
            if q == 0: taruh(musik, t, bas(a[0] - 12, b * 2), .3)
        else:
            for h in (0, .5): taruh(musik, t + h * b, petik(a[(k * 2 + int(h * 2)) % 4] + 12, 1), .22)
            if q == 0: taruh(musik, t, petik(a[0], 1.4), .3); taruh(musik, t, pad([m + 12 for m in a[1:]], b * 4.2), .16)
            if q == 2: taruh(musik, t, marimba(a[3] + 24, .7), .13)
            if q in (1, 3): taruh(musik, t, lembut(derau(.08, 45), 3), .14)
    if tema == 'bola':  # gemuruh penonton
        t = np.arange(N) / SR; taruh(musik, 0, lembut(rng.standard_normal(N), 45) * (1 + .4 * np.sin(2 * np.pi * .3 * t)) * .7)

if tema.isdigit():
    bpm = [104, 98, 100, 108, 102][pola]; b = 60 / bpm
    AKOR = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 65]]  # Am7 Fmaj7 Cmaj7 G7
    AKOR = AKOR[pola % 4:] + AKOR[:pola % 4]
    n = int(dur / b) + 1
    for k in range(n):
        t, a = k * b, AKOR[(k // 4) % 4]
        if k % 4 in (0, 2): taruh(musik, t, kick(), .95)
        if k % 4 == 2: taruh(musik, t + b * .5, kick(), .6)
        if k % 4 in (1, 3): taruh(musik, t, tepuk(), .42)
        for h in (0, .5): taruh(musik, t + b * (h + (.06 if h else 0)), derau(.05, 90), .16 if h else .1)
        if k % 2 == 0: taruh(musik, t, bas(a[0] - 24 if a[0] > 50 else a[0] - 12, b * 1.4), .34)
        for j, h in enumerate((0, .5)): taruh(musik, t + b * h, petik(a[(k * 2 + j + pola) % 4] + 12), .15)
else: musik_tema()
def getar(): d = w(.42); return np.sign(np.sin(2 * np.pi * 155 * d)) * (.6 + .4 * np.sin(2 * np.pi * 24 * d)) * np.minimum(1, (.42 - d) * 40)
def jreng(): return sum(gesek(m, 1.1, .01) * np.exp(-w(1.1) * 2.2) for m in (38, 50, 53, 56, 59, 62))
def sorak(): d = w(1.9); return lembut(rng.standard_normal(len(d)), 14) * np.sin(np.pi * d / 1.9) ** .6 * (1 + .3 * np.sin(2 * np.pi * 7 * d)) * 2.4
def peluit(): d = w(.55); return np.sin(2 * np.pi * 2750 * d + 9 * np.sin(2 * np.pi * 34 * d)) * np.minimum(1, (.55 - d) * 20) * np.minimum(1, d * 60)
def jangkrik():
    d = w(.8); return np.sin(2 * np.pi * 4300 * d) * (np.sin(2 * np.pi * 30 * d) > 0) * (np.sin(2 * np.pi * 2.5 * d) > 0)
def benar(): x = np.zeros(int(.8 * SR)); [taruh(x, i * .09, marimba(m, .5)) for i, m in enumerate((79, 84, 88))]; return x
def salah(): d = w(.45); return (np.sign(np.sin(2 * np.pi * 117 * d)) + np.sign(np.sin(2 * np.pi * 123 * d))) * np.minimum(1, (.45 - d) * 20)
def koin(): x = np.zeros(int(.5 * SR)); taruh(x, 0, kotak8(83, .08)); taruh(x, .08, kotak8(88, .4)); return x
def menang(): x = np.zeros(int(1.1 * SR)); [taruh(x, i * .11, kotak8(m, .5 if i == 5 else .1)) for i, m in enumerate((72, 76, 79, 84, 79, 84))]; return x
def kaset(): d = w(.55); return np.sin(2 * np.pi * (900 * d + 1500 * d * d + 25 * np.sin(2 * np.pi * 13 * d) / 13)) * np.sin(np.pi * d / .55) + lembut(rng.standard_normal(len(d)), 5) * np.sin(np.pi * d / .55)
def guntur(): d = w(1.5); return lembut(rng.standard_normal(len(d)), 160) * np.exp(-d * 2.6) * (1 + .6 * np.sin(2 * np.pi * 9 * d)) * 9 + derau(1.5, 18) * .5
def bel(): x = np.zeros(int(1.4 * SR)); [taruh(x, i * .22, lonceng(m, 1)) for i, m in enumerate((84, 79, 81))]; return x
KHUSUS = {'koin': (koin, .35), 'menang': (menang, .35), 'kaset': (kaset, .3), 'guntur': (guntur, .7), 'lonceng': (bel, .35), 'ketuk': (lambda: tom(150) + derau(.35, 70) * 1.4, .9), 'getar': (getar, .16), 'jreng': (jreng, .3), 'sorak': (sorak, .6), 'peluit': (peluit, .16), 'jangkrik': (jangkrik, .07), 'benar': (benar, .5),
          'salah': (salah, .12), 'detak': (lambda: marimba(84, .15) + derau(.15, 120), .4), 'klik': (lambda: derau(.06, 90) * 2 + tom(60)[:int(.06 * SR)], .8), 'tendang': (lambda: tom(75) + derau(.35, 50), .9)}
for t, nm in bunyi:
    if nm in KHUSUS: f, v = KHUSUS[nm]; x = f()
    elif nm == 'pop': d = w(.12); x = np.sin(2 * np.pi * (420 * d + 2600 * d * d)) * np.exp(-d * 32); v = .55
    elif nm == 'tik': x = derau(.03, 160); v = .5
    elif nm == 'ting': d = w(.7); x = (np.sin(2 * np.pi * 1318 * d) + .6 * np.sin(2 * np.pi * 1976 * d)) * np.exp(-d * 7); v = .28
    elif nm in ('wus', 'ganti'): d = w(.3); x = np.convolve(rng.standard_normal(len(d)), np.ones(9) / 9, 'same') * np.sin(np.pi * d / .3) ** 2; v = .35 if nm == 'wus' else .2
    elif nm == 'cap': d = w(.35); x = np.sin(2 * np.pi * 75 * d) * np.exp(-d * 14) + derau(.35, 40) * .5; v = 1
    else: d = w(.6); x = np.sin(2 * np.pi * (42 * d + 3 * (1 - np.exp(-d * 20)))) * np.exp(-d * 6); v = .7
    taruh(efek, t, x, v)
pudar = np.minimum(1, (dur - np.arange(N) / SR) / .8)
if vokal:
    suara, tahan = np.zeros(N), np.zeros(N)
    for t, berkas in vokal:
        with wave.open(berkas) as f: v = np.frombuffer(f.readframes(f.getnframes()), '<i2') / 32768
        taruh(suara, t, v); tahan[max(0, int((t - .12) * SR)):int((t + .1) * SR) + len(v)] = 1
    n = int(.16 * SR); tahan = np.convolve(np.pad(tahan, n, 'edge')[::48], np.ones(n // 48) / (n // 48), 'same')
    tahan = np.interp(np.arange(N) + n, np.arange(len(tahan)) * 48, tahan)
    musik *= .115 / np.sqrt((musik ** 2).mean())
    musik *= float(os.environ.get('MUSIK_KUAT', 1))
    x = np.tanh(suara * 1.15 + musik * (1 - .68 * tahan) + efek * .42 * (1 - .35 * tahan)) * pudar
else: x = np.tanh((musik * float(os.environ.get('MUSIK_KUAT', 1)) * .5 + efek * .6) * 1.1) * pudar
x *= .8 / np.abs(x).max()
with wave.open(keluar, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.repeat(x[:, None], 2, 1) * 32767).astype('<i2').tobytes())
