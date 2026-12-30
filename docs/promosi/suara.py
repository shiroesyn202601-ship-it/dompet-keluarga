"""Musik latar & efek suara buatan sendiri (bebas hak cipta) untuk video promosi.
Pakai: python suara.py <durasi detik> <nomor nada> <keluaran.wav> < bunyi.json   (bunyi: [[detik, nama], ...])"""
import json, sys, wave
import numpy as np
SR = 48000
dur, pola, keluar = float(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
bunyi, N = json.load(sys.stdin), int(dur * SR)
rng = np.random.default_rng(7 + pola)
musik, efek = np.zeros(N), np.zeros(N)
def w(d): return np.arange(int(d * SR)) / SR
def taruh(ke, t, x, v=1.0):
    i = int(t * SR)
    if i < N: x = x[:N - i]; ke[i:i + len(x)] += x * v
def nada(m): return 440 * 2 ** ((m - 69) / 12)
def kick(): t = w(.28); return np.sin(2 * np.pi * (48 * t + 5.5 * (1 - np.exp(-t * 28)))) * np.exp(-t * 13)
def derau(d, turun): t = w(d); x = rng.standard_normal(len(t)); return np.diff(x, prepend=0) * np.exp(-t * turun) * .5
def tepuk(): x = derau(.2, 22); x[:int(.012 * SR)] *= .4; return x + np.sin(2 * np.pi * 190 * w(.2)) * np.exp(-w(.2) * 30) * .5
def petik(m, d=.5): t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k for k in (1, 2, 3, 4)) * np.minimum(t * 400, 1)
def bas(m, d): t = w(d); return np.tanh(1.8 * np.sin(2 * np.pi * nada(m) * t)) * np.exp(-t * 3.5) * np.minimum(t * 200, 1)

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
for t, nm in bunyi:
    if nm == 'pop': d = w(.12); x = np.sin(2 * np.pi * (420 * d + 2600 * d * d)) * np.exp(-d * 32); v = .55
    elif nm == 'tik': x = derau(.03, 160); v = .5
    elif nm == 'ting': d = w(.7); x = (np.sin(2 * np.pi * 1318 * d) + .6 * np.sin(2 * np.pi * 1976 * d)) * np.exp(-d * 7); v = .28
    elif nm in ('wus', 'ganti'): d = w(.3); x = np.convolve(rng.standard_normal(len(d)), np.ones(9) / 9, 'same') * np.sin(np.pi * d / .3) ** 2; v = .35 if nm == 'wus' else .2
    elif nm == 'cap': d = w(.35); x = np.sin(2 * np.pi * 75 * d) * np.exp(-d * 14) + derau(.35, 40) * .5; v = 1
    else: d = w(.6); x = np.sin(2 * np.pi * (42 * d + 3 * (1 - np.exp(-d * 20)))) * np.exp(-d * 6); v = .7
    taruh(efek, t, x, v)
pudar = np.minimum(1, (dur - np.arange(N) / SR) / .8)
x = np.tanh((musik * .5 + efek * .6) * 1.1) * pudar
x *= .8 / np.abs(x).max()
with wave.open(keluar, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.repeat(x[:, None], 2, 1) * 32767).astype('<i2').tobytes())
