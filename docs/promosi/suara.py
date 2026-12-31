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

# Tema dari pola: akor per birama (nada MIDI), lalu pola per setengah ketukan ('.' diam). Angka di pola nada menunjuk nada akor: 0-3, lalu 4-7 satu oktaf di atasnya.
def suling(m, d): t = w(d); f = nada(m); return (np.sin(2 * np.pi * f * t + .25 * np.sin(2 * np.pi * 5 * t) * np.minimum(t * 3, 1)) + .18 * np.sin(4 * np.pi * f * t)) * np.minimum(t * 18, 1) * np.minimum((d - t) * 14, 1) * .7
def rodes(m, d=1.4): t = w(d); f = nada(m); return np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 5) * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 2.4) * np.minimum(t * 300, 1) * .8
def organ(m, d): t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 4, 6)) * np.minimum(t * 90, 1) * np.minimum((d - t) * 60, 1) * .4
def saron(m, d=1.6): t = w(d); f = nada(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * v) for r, a, v in ((1, 1, 2.4), (2.71, .45, 5), (5.2, .2, 11))) * np.minimum(t * 900, 1) * .8
def listrik(m, d): t = w(d); f = nada(m); return np.tanh(5 * sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 1.5, 2, 3))) * np.minimum(t * 200, 1) * np.minimum((d - t) * 40, 1) * .4
def kuningan(m, d): t = w(d); f = nada(m); return sum(np.sin(2 * np.pi * f * k * t) / k * np.minimum(t * 40 / k, 1) for k in range(1, 9)) * np.minimum((d - t) * 25, 1) * .4
def gendang(f=170, naik=1.6): t = w(.24); return np.sin(2 * np.pi * f * (t + (naik - 1) * t * t * 2)) * np.exp(-t * 14)
def gong(f=62, d=3): t = w(d); return sum(np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * (.9 + r * .3)) for r in (1, 1.48, 2.03, 2.74)) * np.minimum(t * 60, 1) * .5
ALAT = {'petik': (petik, .8), 'piano': (piano, 1.8), 'marimba': (marimba, .5), 'lonceng': (lonceng, 1.6), 'rodes': (rodes, 1.4), 'saron': (saron, 1.6), 'suling': (suling, 0), 'gesek': (lambda m, d: gesek(m, d, .05), 0), 'organ': (organ, 0), 'listrik': (listrik, 0), 'kuningan': (kuningan, 0), 'kotak8': (kotak8, 0), 'bas': (bas, 0)}
PUKUL = {'k': lambda: kick(), 's': lambda: tepuk() * .5, 'h': lambda: hat(80) * .3, 'H': lambda: derau(.16, 26) * .28, 't': lambda: tom(110) * .6, 'T': lambda: tom(64) * .9, 'g': lambda: gendang(170) * .6, 'G': lambda: gendang(92, 1.1) * .8, 'r': lambda: derau(.03, 150) * .5, 'j': lambda: derau(.1, 45) * .22, 'O': lambda: gong(), 'c': lambda: tom(300) * .3}
def _pola(bpm, akor, panjang=4, pukul=(), ayun=0, alas=0, **lapis):
    """lapis: nama = (alat, pola, oktaf, keras, panjang nada dalam setengah ketukan). Pola 'A' berarti satu akor penuh."""
    def f(k, t, a, b):
        for h in (0, 1):
            s = k * 2 + h; z = t + h * b / 2 + (ayun * b if h else 0)
            for p in pukul:
                if p[s % len(p)] != '.': taruh(musik, z, PUKUL[p[s % len(p)]](), .8)
            for alat, p, okt, keras, lama in lapis.values():
                c = p[s % len(p)]; buat, tetap = ALAT[alat]; d = tetap or lama * b / 2 * .96
                if c == 'A': [taruh(musik, z + i * .012, buat(m + 12 * okt, d), keras * .55) for i, m in enumerate(a[1:])]
                elif c != '.': n = int(c); taruh(musik, z, buat(a[n % 4] + 12 * (okt + n // 4), d), keras)
        if alas and k % panjang == 0: taruh(musik, t, pad([m + 12 for m in a], b * panjang * 1.04), alas)
    return (bpm, akor, f, panjang)
def _ak(s):
    """'C Am F G7' menjadi daftar nada akor, bas di sekitar 40-52."""
    X = {'C': 48, 'C#': 49, 'D': 50, 'Eb': 51, 'E': 40, 'F': 41, 'F#': 42, 'G': 43, 'Ab': 44, 'A': 45, 'Bb': 46, 'B': 47}; J = {'': (7, 12, 16), 'm': (7, 12, 15), '7': (7, 10, 16), 'm7': (7, 10, 15), 'M7': (7, 11, 16), 'd': (6, 12, 15), '9': (10, 14, 16), 's': (7, 12, 17)}; h = []
    for x in s.split(): n = 2 if x[1:2] in ('#', 'b') else 1; r = X[x[:n]]; h.append([r] + [r + q for q in J[x[n:]]])
    return h
PELOG = [[50, 57, 62, 63], [50, 55, 62, 67], [45, 57, 62, 67], [50, 57, 63, 69]]
TEMA3 = {
    'santai': _pola(82, _ak('FM7 Em7 Dm7 CM7'), pukul=('k...s...', '.h.h.h.h'), ayun=.06, a=('rodes', 'A..A....', 1, .3, 2), b=('bas', '0..0..2.', 0, .3, 2), c=('petik', '....5.4...6.5...', 1, .12, 1)),
    'ceria': _pola(124, _ak('C G Am F'), pukul=('k.s.k.s.', 'jjjjjjjj'), a=('petik', '.A.A.A.A', 1, .22, 1), b=('bas', '0.2.0.2.', 0, .3, 1), c=('marimba', '4.565.4.6.7.6...', 1, .24, 1)),
    'sedih': _pola(66, _ak('Am F C G'), alas=.16, a=('piano', '0.2.3.2.', 1, .26, 2), c=('gesek', '6...5...4.......', 0, .12, 4)),
    'tegang': _pola(112, _ak('Am Am F E7'), pukul=('T..T..T.', 'rrrrrrrr'), alas=.1, a=('gesek', '01010101', 0, .2, 1), c=('piano', '4.......7.......', 1, .16, 2)),
    'romantis': _pola(70, _ak('CM7 Am7 Dm7 G7'), 3, alas=.14, a=('piano', '0.2.3.', 1, .24, 2), c=('gesek', '6...5.7.....', 0, .15, 3)),
    'lofi': _pola(76, _ak('Dm7 G7 CM7 Am7'), pukul=('k..k.s..', 'h.h.h.h.'), ayun=.1, a=('rodes', 'A....A..', 0, .32, 3), b=('bas', '0...0.2.', 0, .32, 2), c=('rodes', '......7...6.5...', 1, .13, 2)),
    'dangdut': _pola(116, _ak('Am Dm E7 Am'), pukul=('G..gG.gg', 'c.c.c.c.', 'j.j.j.jj'), b=('bas', '0..0.2.0', 0, .32, 1), c=('suling', '4.545.6.7.654...', 1, .22, 1), a=('petik', '..A...A.', 1, .16, 1)),
    'keroncong': _pola(94, _ak('C F G7 C'), pukul=('..j...j.',), a=('petik', '.A.A.A.A', 2, .14, 1), b=('petik', '0...2...', -1, .4, 3), d=('petik', '01230123', 1, .13, 1), c=('gesek', '6..75...4.......', 0, .13, 3)),
    'gamelan': _pola(88, PELOG, pukul=('O...............', 'G..gG...'), a=('saron', '2.3.1.2.', 1, .3, 2), c=('saron', '23122312', 2, .1, 1)),
    'rock': _pola(138, _ak('E G A C'), pukul=('k.s.kks.', 'H.H.H.H.'), a=('listrik', '0000.000', 0, .22, 1), b=('bas', '00000000', 0, .26, 1), c=('listrik', '5...4...6.5.4...', 1, .1, 2)),
    'jazz': _pola(126, _ak('Dm7 G7 CM7 A7'), pukul=('H.HhH.Hh',), ayun=.09, a=('piano', '..A...A.', 1, .22, 1), b=('petik', '0.1.2.1.', -1, .5, 2), c=('rodes', '4.6.5...7.65....', 1, .17, 1)),
    'reggae': _pola(78, _ak('G D Em C'), pukul=('....k...', 'h.hhh.hh', '....s...'), a=('organ', '..A...A.', 1, .2, 1), b=('bas', '0.0.2.0.', 0, .4, 1), c=('marimba', '6.5.....4.5.....', 1, .18, 1)),
    'piano': _pola(80, _ak('C Em F G'), a=('piano', '0.2.3.2.', 0, .32, 2), c=('piano', '6...7.6.5.......', 1, .24, 2)),
    'akustik': _pola(100, _ak('G D Em C'), pukul=('....c...',), a=('petik', '0A.A0A.A', 1, .24, 1), c=('petik', '........6.5.4...', 1, .16, 1)),
    'bossa': _pola(118, _ak('Dm7 G7 CM7 CM7'), pukul=('c..c..c.', 'rrrrrrrr'), a=('petik', '.A..A.A.', 1, .22, 1), b=('bas', '0..20..2', 0, .28, 1), c=('suling', '6...5.4.....5...', 0, .15, 3)),
    'disko': _pola(120, _ak('Am F G Em'), pukul=('k.k.k.k.', '.H.H.H.H', '..s...s.'), b=('bas', '04040404', 0, .3, 1), a=('gesek', 'A.......', 1, .16, 4), c=('kotak8', '..5.6.5...7.6...', 1, .09, 1)),
    'epik': _pola(92, _ak('Dm Bb F C'), pukul=('T..TT..T',), alas=.2, a=('gesek', '01230123', 0, .2, 1), c=('kuningan', '4...5...6.......', 0, .2, 4)),
    'misteri': _pola(84, _ak('Cm Ab Cm G7'), pukul=('r...r...',), alas=.1, a=('petik', '0.1.3.1.', 1, .26, 1), c=('lonceng', '......6.....5...', 1, .13, 2)),
    'petualang': _pola(128, _ak('G C G D'), pukul=('T.tTT.t.', 'jjjjjjjj'), a=('gesek', '0.00.0.0', 1, .16, 1), b=('bas', '0...2...', 0, .3, 2), c=('kuningan', '4.5.6...6.7.6...', 1, .15, 2)),
    'pagi': _pola(98, _ak('D G D A'), alas=.1, a=('petik', '01230123', 1, .18, 1), c=('suling', '6.7.....6.5.....', 1, .15, 2), d=('lonceng', '7...............', 1, .08, 2)),
    'malam': _pola(64, _ak('Em7 Am7 Dm7 G7'), alas=.16, pukul=('r.......',), a=('rodes', '0.1.2.3.', 1, .22, 2), c=('rodes', '......7.........', 1, .14, 2)),
    'ramadan': _pola(96, _ak('Dm Gm Dm A7'), pukul=('G..g..g.', '..j...jj'), alas=.08, a=('petik', '0.2.3.2.', 1, .24, 1), c=('suling', '4.545.6.5.4.....', 1, .18, 1)),
    'lebaran': _pola(122, _ak('F Bb C7 F'), pukul=('G.gGG.gg', 'T...T...', 'jjjjjjjj'), a=('petik', '.A.A.A.A', 1, .18, 1), b=('bas', '0...2...', 0, .3, 2), c=('marimba', '4.4.5.6.6.5.4...', 2, .2, 1)),
    'kerja': _pola(110, _ak('C F Am G'), pukul=('k...k...', '..c...c.', 'rrrrrrrr'), a=('petik', '0.2.3.2.', 1, .22, 1), b=('bas', '0.....0.', 0, .28, 2), c=('marimba', '....6.......5.4.', 1, .18, 1)),
    'belanja': _pola(128, _ak('F Dm Gm C7'), pukul=('k.s.k.s.', '.h.h.h.h'), ayun=.05, a=('organ', '..A...A.', 1, .16, 1), b=('bas', '0.1.2.1.', 0, .3, 1), c=('lonceng', '4.6.7.6.5.......', 1, .15, 1)),
    'masak': _pola(134, _ak('G Em C D7'), pukul=('k...s...', 'c.cc.cc.'), ayun=.07, a=('petik', '..A...A.', 1, .2, 1), b=('petik', '0...2...', -1, .5, 2), c=('marimba', '65456.5.7.6.5...', 1, .2, 1)),
    'jalan': _pola(114, _ak('A E F#m D'), pukul=('k...s..k', 'h.h.h.h.'), a=('petik', 'A.AA.AA.', 1, .2, 1), b=('bas', '0.0.0.0.', 0, .26, 1), c=('suling', '....6.5.4.......', 1, .16, 2)),
    'anak': _pola(120, _ak('C C F G'), pukul=('c...c...', '..j...j.'), a=('marimba', '0.2.3.2.', 1, .26, 1), c=('lonceng', '4.4.6.6.7.7.6...', 1, .14, 1)),
    'detektif': _pola(104, _ak('Em Em Am B7'), pukul=('r.rrr.rr', '....c...'), ayun=.09, b=('petik', '0.1.2.1.', -1, .55, 2), a=('rodes', '......A.', 0, .22, 1), c=('kuningan', '........4.54....', 1, .1, 1)),
    'koboi': _pola(116, _ak('Am C G Em'), pukul=('T.r.t.r.', 'r.rrr.rr'), a=('petik', '0.A.2.A.', 1, .24, 1), c=('suling', '4..6....5..4....', 2, .13, 3)),
    'juara': _pola(100, _ak('C F C G'), pukul=('T.......T...T.T.', '..s...ss'), alas=.12, a=('kuningan', '4.445...6.......', 0, .22, 1), c=('kuningan', '6.667...7.......', 0, .16, 1), b=('bas', '0...0...', 0, .3, 3)),
    'tidur': _pola(60, _ak('F Bb F C'), 3, alas=.08, a=('lonceng', '0.2.3.', 1, .16, 1), c=('lonceng', '6...5.4.....', 1, .14, 2)),
}
TEMA2.update(TEMA3)

def musik_tema():
    if tema in TEMA2:
        B, A, f, *sisa = TEMA2[tema]; b = 60 / B; panjang = sisa[0] if sisa else 3 if tema == 'laci' else 4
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
# Efek tambahan
def _rangkai(d, isi): x = np.zeros(int(d * SR)); [taruh(x, t, y, v) for t, y, v in isi]; return x
def _nada(d, f, turun=0): t = w(d); return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f(t), t.shape)) / SR) * np.exp(-t * turun) * np.minimum(t * 200, 1) * np.minimum((d - t) * 60, 1)
def _desis(d, halus_, bentuknya): t = w(d); x = lembut(rng.standard_normal(len(t)), halus_) * halus_ ** .5; return x * bentuknya(t)
def _dengung(d, f): t = w(d); return sum(np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f(t), t.shape)) / SR * k) / k for k in range(1, 9)) * .4
def dering(): t = w(1.5); return (np.sin(2 * np.pi * 1050 * t) + np.sin(2 * np.pi * 1320 * t)) * (np.sin(2 * np.pi * 20 * t) > 0) * (np.mod(t, .75) < .5) * np.minimum((1.5 - t) * 30, 1)
def pecah(): return _rangkai(1.1, [(0, derau(.25, 18), 1.6)] + [(rng.uniform(0, .5), _nada(.3, lambda t, f=rng.uniform(2200, 6500): f, 16), .35) for _ in range(22)])
def ledakan(): d = w(2); return lembut(rng.standard_normal(len(d)), 90) * 9 * np.exp(-d * 2.4) + np.sin(2 * np.pi * (38 * d + 6 * (1 - np.exp(-d * 12)))) * np.exp(-d * 2.8) + derau(2, 14)
def hujan(): x = _desis(2.2, 3, lambda t: .3 * np.minimum(t * 3, 1) * np.minimum((2.2 - t) * 2, 1)); [taruh(x, rng.uniform(.1, 2), derau(.03, 130), rng.uniform(.3, .9)) for _ in range(110)]; return x
def api(): x = _desis(1.8, 50, lambda t: .3 * np.minimum(t * 4, 1) * np.minimum((1.8 - t) * 3, 1)); [taruh(x, rng.uniform(.05, 1.7), derau(.025, 170), rng.uniform(.6, 2)) for _ in range(38)]; return x
def tetes(f=900): t = w(.16); return np.sin(2 * np.pi * (f * t + f * 4 * t * t)) * np.exp(-t * 26)
def tuang(): return _rangkai(1.8, [(i * .045 + rng.uniform(0, .03), tetes(420 + i * 16 + rng.uniform(-80, 80)), .6) for i in range(36)])
def ketik(): return _rangkai(1.2, [(t, derau(.04, 110) + tom(260)[:int(.04 * SR)] * .3, v) for t, v in ((0, 1), (.13, .8), (.22, 1), (.38, .7), (.47, 1), (.58, .8), (.74, .9), (.83, .7), (.98, 1.3))])
def langkah(n=4, j=.42): return _rangkai(n * j, [(i * j, tom(95 if i % 2 else 82) * .8 + derau(.35, 60) * .5, 1) for i in range(n)])
def hitung(): return _rangkai(1.1, [(i * .085, _desis(.07, 3, lambda t: np.exp(-t * 45)), 1) for i in range(12)])
def sihir(): return _rangkai(1.8, [(i * .06, lonceng(m, 1), .5) for i, m in enumerate((84, 86, 88, 91, 93, 96, 98, 100, 103, 105, 108))])
def harpa(): return _rangkai(1.9, [(i * .055, petik(m, 1), .6) for i, m in enumerate((60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88))])
def terompet(): return _rangkai(2, [(i * .36, kuningan(m, .34 if i < 3 else .9) * (1 + .3 * np.sin(2 * np.pi * 6 * w(.34 if i < 3 else .9))), 1) for i, m in enumerate((62, 61, 60, 59))])
def fanfare(): return _rangkai(1.7, [(t, kuningan(m, d) + kuningan(m - 5, d) * .7, 1) for t, m, d in ((0, 67, .13), (.15, 67, .13), (.3, 67, .13), (.45, 72, .4), (.86, 70, .16), (1.03, 74, .6))])
def drum(): return _rangkai(1.6, [(t, derau(.1, 34), .3 + t * .45) for t in np.arange(0, 1.3, .045)] + [(1.33, derau(.27, 9) + kick()[:int(.27 * SR)], 1)])
def kereta(): t = w(1.6); return sum(np.sin(2 * np.pi * f * t) for f in (311, 370, 415, 494)) * (np.mod(t, .8) < .62) * np.minimum(t * 30, 1) * np.minimum((1.6 - t) * 20, 1) + _desis(1.6, 12, lambda t: .2)
def burung(): return _rangkai(1.3, [(t, _nada(.09, lambda z, a=a: a + 9000 * z * (1 if i % 2 else -1)), .8) for i, (t, a) in enumerate(((0, 3100), (.12, 3600), (.24, 3000), (.62, 3400), (.74, 3900), (.86, 3200), (.98, 3700)))])
def kodok(): return _rangkai(1, [(t, _dengung(.26, lambda z: 118 + 40 * z) * (np.sin(2 * np.pi * 46 * w(.26)) > -.2) * np.sin(np.pi * w(.26) / .26), 1) for t in (0, .42)])
def robot(): return _rangkai(1, [(i * .11, kotak8(m, .1), 1) for i, m in enumerate((72, 79, 67, 84, 74, 81, 69, 88))])
def pintu(): t = w(1.1); return _dengung(1.1, lambda z: 210 + 170 * z + 45 * np.sin(2 * np.pi * 3.2 * z)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * (30 * t + 14 * t * t)))) * np.sin(np.pi * t / 1.1)
def kasir(): return _rangkai(1.2, [(0, derau(.08, 60) + tom(180)[:int(.08 * SR)], 1), (.12, derau(.1, 50), 1), (.24, lonceng(98, .95), .9), (.26, lonceng(103, .9), .5)])
KHUSUS.update({
    'dering': (dering, .14), 'notifikasi': (lambda: _rangkai(.8, [(0, marimba(88, .4), 1), (.13, marimba(93, .6), 1)]), .5), 'ketik': (ketik, .8), 'kamera': (lambda: _rangkai(.35, [(0, derau(.05, 80), 1.6), (.09, derau(.09, 50), 1.1)]), .7),
    'rem': (lambda: _nada(.9, lambda t: 1900 + 260 * np.sin(2 * np.pi * 7 * t) - 300 * t) * .5 + _desis(.9, 2, lambda t: .3 * np.sin(np.pi * t / .9)), .4), 'klakson': (lambda: _rangkai(.8, [(t, _dengung(d, lambda z: 392) + _dengung(d, lambda z: 494), 1) for t, d in ((0, .18), (.28, .45))]), .28),
    'motor': (lambda: _dengung(1.7, lambda t: 62 + 70 * np.sin(np.pi * np.minimum(t, 1.7) / 1.7) ** 2) * np.sin(np.pi * w(1.7) / 1.7) ** .4 + _desis(1.7, 20, lambda t: .3), .42), 'kereta': (kereta, .16), 'hujan': (hujan, .6), 'angin': (lambda: _desis(2.2, 34, lambda t: np.sin(np.pi * t / 2.2) * (1 + .5 * np.sin(2 * np.pi * 1.3 * t))), .5),
    'ombak': (lambda: _desis(2.6, 7, lambda t: np.sin(np.pi * np.minimum(t / 2.6, 1)) ** 2.2), .5), 'api': (api, .6), 'tetes': (lambda: _rangkai(.9, [(0, tetes(), 1), (.34, tetes(1100), .8), (.62, tetes(820), 1)]), .55), 'tuang': (tuang, .5), 'gelembung': (lambda: _rangkai(1.1, [(i * .11 + (i % 3) * .02, tetes(300 + (i * 137) % 380), .9) for i in range(9)]), .5),
    'pintu': (pintu, .3), 'bel': (lambda: _rangkai(1.7, [(0, lonceng(76, 1.6), 1), (.42, lonceng(72, 1.25), 1)]), .5), 'sirene': (lambda: _dengung(2, lambda t: 760 + 260 * np.sin(2 * np.pi * 1.1 * t - 1.57)) * np.minimum((2 - w(2)) * 6, 1), .2), 'alarm': (lambda: _rangkai(1.4, [(i * .35 + j * .09, kotak8(95, .06), 1) for i in range(4) for j in range(3)]), .3),
    'ledakan': (ledakan, .7), 'pecah': (pecah, .55), 'jatuh': (lambda: _nada(.9, lambda t: 1500 * np.exp(-t * 1.9)), .35), 'naik': (lambda: _nada(.7, lambda t: 380 * np.exp(t * 2)), .35), 'pegas': (lambda: _nada(.8, lambda t: 190 + 90 * np.sin(2 * np.pi * 13 * t) * np.exp(-t * 3) + 90 * t, 3.5), .6),
    'drum': (drum, .7), 'badumtss': (lambda: _rangkai(1.3, [(0, tom(130), 1), (.17, tom(90), 1), (.42, derau(.85, 6) + kick()[:int(.28 * SR)].mean(), 1)]), .75), 'gong': (lambda: gong(66, 2.6), .7), 'harpa': (harpa, .4), 'terompet': (terompet, .4), 'fanfare': (fanfare, .35),
    'burung': (burung, .2), 'kodok': (kodok, .5), 'lebah': (lambda: _dengung(1.4, lambda t: 215 + 26 * np.sin(2 * np.pi * 2.4 * t)) * np.sin(np.pi * w(1.4) / 1.4), .3), 'langkah': (langkah, .7), 'lari': (lambda: langkah(7, .17), .7),
    'sobek': (lambda: _desis(.5, 2, lambda t: (.5 + .5 * np.sin(2 * np.pi * 42 * t)) * np.sin(np.pi * t / .5) ** .5), .5), 'ritsleting': (lambda: _desis(.45, 2, lambda t: (np.sin(2 * np.pi * (60 * t + 90 * t * t)) > 0) * np.minimum(t * 20, 1)), .4), 'kasir': (kasir, .6), 'hitung-uang': (hitung, .55),
    'laser': (lambda: _dengung(.35, lambda t: 2400 * np.exp(-t * 9) + 120) * np.exp(-w(.35) * 5), .3), 'robot': (robot, .3), 'sihir': (sihir, .4), 'jantung': (lambda: _rangkai(1.7, [(t, tom(f) * 1.2, 1) for t, f in ((0, 52), (.22, 44), (.85, 52), (1.07, 44))]), .9), 'kring': (lambda: _rangkai(1, [(i * .045, lonceng(100, .5), .5) for i in range(5)] + [(.42 + i * .045, lonceng(100, .5), .5) for i in range(5)]), .5),
})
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
