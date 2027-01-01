"""Musik video rapor bulanan & kilas balik setahun (web/assets/video-rapor.js): house-pop hangat, buatan sendiri, bebas hak cipta.
120 ketukan per menit, jadi slide 4 detik = tepat 2 birama dan tiap pergantian slide jatuh di ketukan pertama. Satu putaran = 8 birama (16 detik).
Pakai: python musik-kilas.py [contoh.wav]. Hasilnya web/studio/bunyi/musik-kilas.webm."""
import os, subprocess, sys
import numpy as np
SINI = os.path.dirname(os.path.abspath(__file__)); KE = os.path.join(SINI, '..', '..', '..', 'web', 'studio', 'bunyi', 'musik-kilas.webm')
SR, B = 48000, .5; L = int(32 * B * SR); N = 2 * L + SR  # dua putaran, yang kedua diambil supaya gaung di sambungannya utuh
rng = np.random.default_rng(12)
w = lambda d: np.arange(int(d * SR)) / SR
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def taruh(ke, ketuk, x, v):
    for p in (0, 32, 64):
        i = int((ketuk + p) * B * SR)
        if i < N: y = x[:N - i]; ke[i:i + len(y)] += y * v
def saring(x, bawah, atas):  # tapis lembut lewat FFT
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / atas) ** 4) * (q ** 2 / (q ** 2 + bawah ** 2)), len(x))
def tutup(t, d, a=.004, r=.04): return np.minimum(t / a, 1) * np.clip((d - t) / r, 0, 1)
def rodes(m, d):  # piano listrik: nada bulat dengan denting di awal
    t = w(d + .15); q = f(m); return np.sin(2 * np.pi * q * t + (1.1 * np.exp(-t * 5) + .15) * np.sin(2 * np.pi * q * t) + .22 * np.exp(-t * 22) * np.sin(2 * np.pi * 14 * q * t)) * np.exp(-t * 1.6) * tutup(t, d + .15, r=.14)
def bas(m, d):
    t = w(d); q = f(m); return sum(np.sin(2 * np.pi * q * k * t) * np.exp(-t * 3 * (k - 1)) / k ** 1.3 for k in range(1, 7)) * np.exp(-t * 1.2) * tutup(t, d, r=.03)
def petik(m, d=.5):
    t = w(d); q = f(m); return (np.sin(2 * np.pi * q * t) + .35 * np.sin(4 * np.pi * q * t) * np.exp(-t * 12) + .25 * np.sin(8 * np.pi * q * t) * np.exp(-t * 22)) * np.exp(-t * 8) * tutup(t, d)
def alas(m, d):  # dawai lembut, beberapa suara yang sedikit sumbang
    t = w(d); return sum(np.sin(2 * np.pi * f(m + s) * k * t + k * 2 * s) / k ** 2 for s in (-.06, 0, .07) for k in (1, 2, 3)) / 3 * tutup(t, d, .25, .3)
def kick(): t = w(.3); return np.sin(2 * np.pi * (50 * t + 4 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11) * np.minimum(t * 1500, 1) * np.clip((.3 - t) * 30, 0, 1)
def tepuk():
    t = w(.25); return saring(rng.standard_normal(len(t)) * (sum(np.exp(-np.maximum(t - a, 0) * 190) * (t >= a) for a in (0, .011, .022)) * .6 + np.exp(-np.maximum(t - .03, 0) * 24) * (t >= .03)) * np.clip((.25 - t) * 30, 0, 1), 900, 5200)
def desis(turun): t = w(.16); return saring(rng.standard_normal(len(t)) * np.exp(-t * turun) * np.clip((.16 - t) * 40, 0, 1), 6500, 13000)
drum, dasar, warna = np.zeros(N), np.zeros(N), np.zeros(N)
AKOR = [(41, (57, 60, 64, 67)), (43, (59, 62, 64, 67)), (40, (55, 59, 62, 67)), (45, (55, 60, 64, 71)), (41, (57, 60, 64, 67)), (43, (59, 62, 65, 69)), (36, (55, 59, 62, 64)), (36, (55, 60, 62, 64))]  # Fmaj9 G6 Em7 Am9 | Fmaj9 G9 Cmaj9 C
LAGU = [[(0, 76), (.75, 79), (1.5, 81), (3, 79)], [(.5, 76), (1.5, 74), (2.5, 76)], [(0, 74), (.75, 76), (1.5, 79), (3, 76)], [(.5, 74), (1.5, 72)],
        [(0, 76), (.75, 79), (1.5, 81), (2.5, 84), (3, 81)], [(.5, 79), (1.5, 81), (2.5, 79)], [(0, 76), (.75, 74), (1.5, 72), (3, 74)], [(.5, 76), (1.5, 79), (3, 79), (3.5, 81)]]
for i, (b, akor) in enumerate(AKOR):
    o = i * 4
    for k in range(4):
        taruh(drum, o + k, kick(), .5); taruh(drum, o + k + .5, desis(28), .42)
        for s in (0, .27, .5, .77): taruh(drum, o + k + s, desis(95), .1 if s in (0, .5) else .15)
        if k % 2: taruh(drum, o + k, tepuk(), .6)
    for k, m, d in ((0, 0, .7), (.77, 0, .2), (1.5, 12, .35), (2, 0, .45), (2.77, 7, .2), (3.5, 12, .35)): taruh(dasar, o + k, bas(b + m, d * B), .5)
    for k, d in ((0, .6), (.77, .35), (1.5, 1), (2.77, .9)):
        for j, m in enumerate(akor): taruh(warna, o + k + j * .008, rodes(m, d * B), .12)
    for m in akor: taruh(warna, o, alas(m + 12, 4 * B), .035)
    for k, m in LAGU[i]:
        for g, v in ((0, .3), (.75, .1), (1.5, .05)): taruh(warna, o + k + g, petik(m), v)  # gema tiga perempat ketuk
for s in (30, 30.5, 31, 31.27, 31.5, 31.77): taruh(drum, s, tepuk(), .1 + .05 * (s - 30))  # ancang-ancang kembali ke awal
fase = np.arange(N) / SR % B; pompa = 1 - .55 * np.exp(-fase * 11) * np.minimum(fase * 250, 1)  # musik merunduk sesaat di tiap dentum
t = w(1.1); gaung = saring(rng.standard_normal(len(t)) * np.exp(-t * 5.5), 250, 5000); gaung /= np.sqrt((gaung ** 2).sum()); n = N + len(gaung)
warna = warna + .2 * np.fft.irfft(np.fft.rfft(warna, n) * np.fft.rfft(gaung, n), n)[:N]
warna = saring(warna, 180, 12000); warna += 1.1 * saring(warna, 1400, 12000)  # nada atas diangkat supaya jelas di speaker HP
x = np.tanh((drum + dasar * pompa * .42 + warna * pompa * 1.5) * .85)
x = np.concatenate([x[2 * L - 4800:2 * L], x[L:2 * L], x[L:L + 4800]])  # cadangan 0,1 detik di dua ujung, dipotong lagi saat dipakai
x *= .115 / np.sqrt((x ** 2).mean())
def simpan(ke, x, *mutu): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *mutu, '-map_metadata', '-1', '-fflags', '+bitexact', ke], input=x.astype('<f4').tobytes(), check=True)
if len(sys.argv) > 1: simpan(sys.argv[1], np.tile(x[4800:-4800], 2) * 1.5)
simpan(KE, x, '-c:a', 'libopus', '-b:a', '80k')
q = np.abs(np.fft.rfft(x)) ** 2; h = np.fft.rfftfreq(len(x), 1 / SR); print('puncak/rata', round(np.abs(x).max() / .115, 1), {f'{a}-{b}': round(q[(h >= a) & (h < b)].sum() / q.sum(), 3) for a, b in ((0, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 24000))}, 'sambungan', abs(x[4800 + L - 1] - x[4800]))
