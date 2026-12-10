"""Bikin buket bunga 3D buat section Kebun, nanti digambar pakai karakter ASCII di browser.

Jalanin: python3 scripts/bunga.py
Hasil:   public/kebun/bunga.bin

Sumbu: y ke atas. Buketnya: kertas pembungkus yang kebuka di bawah, batang
yang nongol diiket pita, daun, bunga tinggi, bunga kecil putih, dan tiga
jenis bunga utama (mawar, tulip, aster).
Tiap titik punya posisi + arah permukaan (normal) pas mekar dan pas kuncup.
Normal dipakai browser buat nentuin terang-gelap, jadi karakter yang dipilih
ikut berubah pas buketnya muter.

Format file (little-endian):
  uint32 N (semua titik), uint32 M (titik yang gerak pas buka-tutup, ditaruh paling depan)
  int16  N x 3  posisi mekar, lalu M x 3 posisi kuncup, dikali 1000
  int8   N x 3  normal mekar, lalu M x 3 normal kuncup, dikali 127
  uint8  N x 3  warna, grup, kapan muncul pas buket dirangkai (0-255)
Warna: 0 pink, 1 oranye, 2 kuning, 3 biru, 4 hijau, 5 kertas, 6 oranye tua, 7 pink tua
Grup:  0 kertas, 1 pita, 2 daun, 3 batang, 4 kelopak, 5 putik
"""

import math
import os
import random
import struct

random.seed(11)

PINK, ORANYE, KUNING, BIRU, HIJAU, KERTAS, ORANYE_TUA, PINK_TUA = range(8)
G_KERTAS, G_PITA, G_DAUN, G_BATANG, G_KELOPAK, G_PUTIK = range(6)
points = []


# ---------- vektor ----------
def add(*vs):
    return tuple(sum(c) for c in zip(*vs))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def mul(v, k):
    return tuple(c * k for c in v)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def norm(v):
    d = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / d for c in v)


def surface_normal(f, u, v, h=1e-3):
    """Normal permukaan f(u, v) lewat beda hingga."""
    du = sub(f(u + h, v), f(u - h, v))
    dv = sub(f(u, v + h), f(u, v - h))
    return norm(cross(du, dv))


class Frame:
    """Ngubah koordinat lokal bunga (y = arah hadap bunga) ke koordinat buket."""

    def __init__(self, origin, up, twist=0.0, scale=1.0):
        up = norm(up)
        helper = (0.0, 0.0, 1.0) if abs(up[2]) < 0.9 else (1.0, 0.0, 0.0)
        right = norm(cross(helper, up))
        fwd = cross(up, right)
        c, s = math.cos(twist), math.sin(twist)
        self.right = add(mul(right, c), mul(fwd, s))
        self.fwd = add(mul(fwd, c), mul(right, -s))
        self.up, self.origin, self.scale = up, origin, scale

    def dir(self, v):
        return add(mul(self.right, v[0]), mul(self.up, v[1]), mul(self.fwd, v[2]))

    def pos(self, v):
        return add(self.origin, mul(self.dir(v), self.scale))


# kapan titik muncul pas buket dirangkai (0 = paling awal, 1 = paling akhir).
# None = dihitung belakangan dari posisinya
APPEAR = [None]


def put(p_open, n_open, p_bud, n_bud, color, group):
    points.append((p_open, p_bud, n_open, n_bud, color, group, APPEAR[0]))


# ---------- kelopak ----------
def petal(phi, tilt, length, width, cup, base_r):
    """Permukaan satu kelopak di koordinat lokal. u: pangkal ke ujung, v: kiri ke kanan."""
    d = (math.sin(tilt) * math.cos(phi), math.cos(tilt), math.sin(tilt) * math.sin(phi))
    across = (-math.sin(phi), 0.0, math.cos(phi))
    inward = cross(across, d)
    base = (base_r * math.cos(phi), 0.0, base_r * math.sin(phi))

    def f(u, v):
        half = width * math.sin(math.pi * min(max(u, 0.0), 1.0)) ** 0.6 * (1 - 0.35 * u)
        curl = cup * v * v * half + 0.25 * length * u * u * math.sin(tilt)
        return add(base, mul(d, u * length), mul(across, v * half), mul(inward, curl))

    return f


def petal_ring(frame, count, density, length, width, tilt_open, tilt_bud, cup, colors, base_r=0.01, offset=0.0, bud_shrink=0.85):
    for k in range(count):
        phi = offset + k * math.tau / count + random.uniform(-0.08, 0.08)
        f_open = petal(phi, tilt_open, length, width, cup, base_r)
        f_bud = petal(phi, tilt_bud, length * bud_shrink, width * 0.85, cup * 1.2, base_r * 0.6)
        n = max(20, int(density * length * width * 2300))
        for _ in range(n):
            u = math.sqrt(random.random())
            v = random.uniform(-1, 1)
            color = colors[0] if u > 0.35 or len(colors) == 1 else colors[1]
            put(
                frame.pos(f_open(u, v)), frame.dir(surface_normal(f_open, u, v)),
                frame.pos(f_bud(u, v)), frame.dir(surface_normal(f_bud, u, v)),
                color, G_KELOPAK,
            )


def dome(frame, radius, height, count, color, y=0.0):
    """Putik bunga: kubah kecil di tengah."""
    for _ in range(count):
        a = random.uniform(0, math.tau)
        r = radius * math.sqrt(random.random())
        h = height * (1 - (r / radius) ** 2)
        p = (r * math.cos(a), y + h, r * math.sin(a))
        n = norm((2 * h / radius * (r / radius) * math.cos(a), 1.0, 2 * h / radius * (r / radius) * math.sin(a)))
        put(frame.pos(p), frame.dir(n), frame.pos(p), frame.dir(n), color, G_PUTIK)


def mawar(frame):
    # kelopak muter kayak spiral, dalam rapat, luar makin membuka
    for row in range(6):
        petal_ring(
            frame, count=3 + row, density=1.0,
            length=0.07 + 0.022 * row, width=0.05 + 0.012 * row,
            tilt_open=math.radians(8 + row * 13), tilt_bud=math.radians(4 + row * 3),
            cup=0.9, colors=[PINK, PINK_TUA] if row > 1 else [PINK_TUA],
            base_r=0.006 * row, offset=row * 0.9,
        )


def tulip(frame):
    petal_ring(frame, 3, 1.0, 0.2, 0.085, math.radians(30), math.radians(7), 1.0, [ORANYE, ORANYE_TUA], offset=0.0)
    petal_ring(frame, 3, 1.0, 0.18, 0.08, math.radians(22), math.radians(5), 1.0, [ORANYE, ORANYE_TUA], offset=math.pi / 3)


def aster(frame, color):
    petal_ring(frame, 14, 1.6, 0.17, 0.032, math.radians(80), math.radians(22), 0.15, [color], base_r=0.045, bud_shrink=0.7)
    dome(frame, 0.05, 0.03, 340, ORANYE_TUA, y=0.01)


# ---------- susunan buket ----------
TOP = (0.0, 0.18, 0.0)
heads = [((0.0, 0.8, 0.0), (0, 1, 0), 'mawar', 1.25)]
for k in range(6):
    a = k * math.tau / 6 + 0.3
    heads.append(((0.36 * math.cos(a), 0.64, 0.36 * math.sin(a)), (math.cos(a) * 0.8, 1, math.sin(a) * 0.8), ('tulip', 'aster', 'mawar')[k % 3], 1.0))
for k in range(7):
    a = k * math.tau / 7 + 0.75
    heads.append(((0.6 * math.cos(a), 0.36, 0.6 * math.sin(a)), (math.cos(a) * 1.8, 1, math.sin(a) * 1.8), ('aster', 'tulip', 'aster', 'mawar')[k % 4], 0.85))

aster_colors = [KUNING, BIRU]
for i, (origin, up, kind, scale) in enumerate(heads):
    # bunga mekar satu-satu: yang tengah duluan, lalu ke luar
    APPEAR[0] = 0.56 + 0.3 * i / (len(heads) - 1)
    frame = Frame(origin, up, twist=random.uniform(0, math.tau), scale=scale * 1.6)
    if kind == 'mawar':
        mawar(frame)
    elif kind == 'tulip':
        tulip(frame)
    else:
        aster(frame, aster_colors[i % 2])


# ---------- daun: nyembul di sela bunga ----------
def daun(origin, phi, length, width, lift):
    out = (math.cos(phi), 0.0, math.sin(phi))
    across = (-math.sin(phi), 0.0, math.cos(phi))

    def f(u, v):
        half = width * max(0.0, math.sin(math.pi * u)) ** 0.8
        return add(origin, mul(out, u * length), (0.0, lift * u - 0.25 * length * u * u, 0.0), mul(across, v * half), (0.0, 0.3 * v * v * half, 0.0))

    for _ in range(int(length * width * 14000)):
        u, v = random.random(), random.uniform(-1, 1)
        n = surface_normal(f, u, v)
        put(f(u, v), n, f(u, v), n, HIJAU, G_DAUN)


for k in range(11):
    a = k * math.tau / 11 + 0.1
    daun((0.42 * math.cos(a), 0.2, 0.42 * math.sin(a)), a + random.uniform(-0.25, 0.25), random.uniform(0.34, 0.48), 0.11, 0.24)

# ---------- bunga tinggi: tangkai dengan kuncup kecil berjejer, nyembul di belakang ----------
def sphere(center, radius, count, color, group, bud_center=None, bud_scale=0.6):
    for _ in range(count):
        n = norm((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1)))
        po = add(center, mul(n, radius))
        bc = bud_center or center
        pb = add(bc, mul(n, radius * bud_scale))
        put(po, n, pb, n, color, group)


for k, (a, h, color) in enumerate(((2.2, 1.12, BIRU), (3.6, 1.05, PINK_TUA), (5.0, 1.1, BIRU), (0.9, 1.02, KUNING))):
    base = (0.2 * math.cos(a), 0.45, 0.2 * math.sin(a))
    tip = (0.5 * math.cos(a), h, 0.5 * math.sin(a))
    for _ in range(160):
        t = random.random()
        APPEAR[0] = 0.84 + 0.06 * t + 0.02 * k
        p = add(mul(base, 1 - t), mul(tip, t))
        n = norm((math.cos(a + random.uniform(-1.5, 1.5)), 0.0, math.sin(a + random.uniform(-1.5, 1.5))))
        put(p, n, p, n, HIJAU, G_BATANG)
    for b in range(24):
        t = 0.35 + 0.65 * b / 23
        on = add(mul(base, 1 - t), mul(tip, t))
        ang = b * 2.4
        r = 0.045 * (1.15 - t)
        c = add(on, (r * math.cos(ang), 0.0, r * math.sin(ang)))
        APPEAR[0] = 0.86 + 0.07 * t + 0.02 * k
        sphere(c, 0.024 * (1.2 - 0.5 * t), 26, color, G_KELOPAK, bud_center=on, bud_scale=0.5)

# ---------- bunga kecil putih nyebar di sela-sela ----------
for _ in range(45):
    a = random.uniform(0, math.tau)
    rr = random.uniform(0.15, 0.85)
    center = (rr * math.cos(a), 0.36 + 0.5 * (1 - rr / 0.9) + random.uniform(0, 0.12), rr * math.sin(a))
    APPEAR[0] = random.uniform(0.92, 0.99)
    for _ in range(6):
        c = add(center, (random.gauss(0, 0.03), random.gauss(0, 0.02), random.gauss(0, 0.03)))
        sphere(c, 0.013, 10, KERTAS, G_PUTIK, bud_scale=0.4)

APPEAR[0] = None

# ---------- kertas pembungkus: selongsong terbuka di bawah, pinggiran bergelombang ----------
WAIST_Y, WAIST_R = -0.5, 0.12
RIM_Y, RIM_R = 0.2, 0.62


def kertas(theta, h):
    h = max(0.0, h)
    wave = math.sin(7 * theta) * h ** 3
    r = WAIST_R + (RIM_R - WAIST_R) * h ** 1.3 * (1 + 0.1 * wave)
    y = WAIST_Y + (RIM_Y - WAIST_Y) * h + 0.06 * math.cos(7 * theta) * h ** 4
    return (r * math.cos(theta), y, r * math.sin(theta))


for _ in range(13000):
    theta = random.uniform(0, math.tau)
    h = random.random() ** 0.8
    p = kertas(theta, h)
    n = surface_normal(kertas, theta, h)
    # pastikan normal ngadep keluar
    if n[0] * p[0] + n[2] * p[2] < 0:
        n = mul(n, -1)
    put(p, n, p, n, KERTAS, G_KERTAS)

# ---------- batang: ngumpul di pinggang, nongol di bawah pembungkus ----------
STEM_BOTTOM = -1.25
for k in range(22):
    a = random.uniform(0, math.tau)
    rr = math.sqrt(random.random()) * 0.08
    off = (rr * math.cos(a), rr * math.sin(a))
    end_len = random.uniform(-0.06, 0.06)
    r_stem = random.uniform(0.01, 0.015)
    for _ in range(230):
        t = random.random()
        y = WAIST_Y + 0.08 - t * (WAIST_Y + 0.08 - STEM_BOTTOM - end_len)
        spread = 1 + 0.6 * t  # makin ke bawah makin mekar dikit
        cx, cz = off[0] * spread, off[1] * spread
        th = random.uniform(0, math.tau)
        n = (math.cos(th), 0.0, math.sin(th))
        p = (cx + r_stem * n[0], y, cz + r_stem * n[2])
        put(p, n, p, n, HIJAU, G_BATANG)

# ---------- pita: iketan di pinggang + simpul + ujung menjuntai ----------
TIE_Y = WAIST_Y - 0.06
for _ in range(1400):
    th = random.uniform(0, math.tau)
    y = TIE_Y + random.uniform(-0.045, 0.045)
    n = (math.cos(th), 0.0, math.sin(th))
    put((0.125 * n[0], y, 0.125 * n[2]), n, (0.125 * n[0], y, 0.125 * n[2]), n, PINK, G_PITA)

KNOT = (0.0, TIE_Y, 0.14)
for side in (-1, 1):
    # dua lengkungan simpul
    for _ in range(900):
        u = random.uniform(0, math.tau)
        v = random.uniform(-1, 1)
        x = side * (0.11 + 0.1 * math.cos(u))
        y = TIE_Y + 0.06 * math.sin(u) + 0.02 * side * math.cos(u)
        z = KNOT[2] + 0.025 * v + 0.03 * (1 - math.cos(u))
        n = norm((0.15 * side, 0.3 * math.sin(u), 1.0))
        put((x, y, z), n, (x, y, z), n, PINK, G_PITA)
    # ujung pita turun ke bawah
    for _ in range(700):
        u, v = random.random(), random.uniform(-1, 1)
        x = side * (0.02 + 0.13 * u) + 0.03 * v
        y = TIE_Y - 0.02 - 0.42 * u
        z = KNOT[2] + 0.02 + 0.04 * math.sin(u * 3)
        n = norm((0.2 * side, -0.1, 1.0))
        put((x, y, z), n, (x, y, z), n, PINK_TUA if abs(v) > 0.75 else PINK, G_PITA)
sphere(KNOT, 0.035, 260, PINK_TUA, G_PITA, bud_scale=1.0)

out = os.path.join(os.path.dirname(__file__), '..', 'public', 'kebun', 'bunga.bin')
os.makedirs(os.path.dirname(out), exist_ok=True)
n = len(points)


def appear_from_position(pt):
    """Urutan ngerangkai: batang tumbuh dari bawah, kertas ngelilit, pita, daun."""
    (x, y, z), _, _, _, _, group, _ = pt
    sweep = ((math.atan2(z, x) + math.pi / 2) % math.tau) / math.tau  # mulai dari belakang, muter
    if group == G_BATANG:
        return 0.2 * (y - STEM_BOTTOM) / (WAIST_Y + 0.1 - STEM_BOTTOM)
    if group == G_KERTAS:
        return 0.18 + 0.22 * sweep + 0.03 * (y - WAIST_Y) / (RIM_Y - WAIST_Y)
    if group == G_PITA:
        return 0.4 + 0.06 * sweep if z < 0.13 else 0.47 + 0.07 * random.random()
    if group == G_DAUN:
        return 0.5 + 0.08 * sweep
    return 0.9


points = [pt[:6] + (pt[6] if pt[6] is not None else appear_from_position(pt),) for pt in points]


def i16(c):
    return max(-32768, min(32767, round(c * 1000)))


def i8(c):
    return max(-127, min(127, round(c * 127)))


# titik yang gerak (posisi kuncup beda) ditaruh duluan, biar data kuncup cuma disimpan buat mereka
moving = [pt for pt in points if pt[0] != pt[1] or pt[2] != pt[3]]
still = [pt for pt in points if not (pt[0] != pt[1] or pt[2] != pt[3])]
ordered = moving + still
m = len(moving)

with open(out, 'wb') as f:
    f.write(struct.pack('<II', n, m))
    for po, *_ in ordered:
        f.write(struct.pack('<3h', *(i16(c) for c in po)))
    for _, pb, *_ in moving:
        f.write(struct.pack('<3h', *(i16(c) for c in pb)))
    for _, _, no, *_ in ordered:
        f.write(struct.pack('<3b', *(i8(c) for c in no)))
    for _, _, _, nb, *_ in moving:
        f.write(struct.pack('<3b', *(i8(c) for c in nb)))
    for *_, color, group, appear in ordered:
        f.write(struct.pack('<3B', color, group, round(min(1.0, max(0.0, appear)) * 255)))

print(f'{n} titik ditulis ke {os.path.normpath(out)} ({os.path.getsize(out) // 1024} KB)')
