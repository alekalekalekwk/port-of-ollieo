"""Bikin titik-titik bunga lotus buat section Kebun.

Jalanin: python3 scripts/bunga.py
Hasil:   public/kebun/bunga.json

Koordinat pakai sumbu y ke atas, kira-kira x di -1..1 dan y di -1..1.5.
Tiap titik disimpan sebagai 6 angka bulat:
  x*1000, y*1000, ukuran*10, hue, terang (0-100), grup
Grup: 0 tanah, 1 batang, 2 daun, 3 kelopak, 4 inti, 5 lingkaran, 6 debu
"""

import json
import math
import os
import random

random.seed(7)

TANAH, BATANG, DAUN, KELOPAK, INTI, LINGKARAN, DEBU = range(7)
points = []

# pusat bunga
CX, CY = 0.0, 0.55


def add(x, y, size, hue, light, group):
    points.append([round(x * 1000), round(y * 1000), round(size * 10), round(hue), round(light), group])


def rotate(x, y, angle):
    c, s = math.cos(angle), math.sin(angle)
    return x * c - y * s, x * s + y * c


def leaf_shape(length, width, angle, ox, oy, count, hue, light, group, squash=1.0, edge_ratio=0.45, vein=True):
    """Bentuk daun/kelopak: lebar mengikuti sin, ujungnya runcing."""
    for i in range(count):
        t = random.random()
        half = width * math.sin(math.pi * t) ** 0.75 * (1 - 0.25 * t)
        if random.random() < edge_ratio:
            s = random.choice((-1, 1)) * (1 - abs(random.gauss(0, 0.04)))  # tepi, biar ada garis terang
            bright = light + 12
        elif vein and random.random() < 0.18:
            s = random.gauss(0, 0.03)  # tulang daun
            bright = light + 8
        else:
            s = random.uniform(-1, 1)
            bright = light - 6 + 10 * (1 - abs(s))
        lx = s * half
        ly = t * length * squash
        x, y = rotate(lx, ly, angle)
        size = random.uniform(0.6, 1.6) if bright < light + 10 else random.uniform(1.0, 2.2)
        add(ox + x, oy + y, size, hue + random.uniform(-10, 10), min(bright, 92), group)


# tanah: gundukan berpasir, makin padat di permukaan
for i in range(1300):
    x = random.uniform(-1.15, 1.15)
    top = -0.82 + 0.07 * math.cos(x * 1.6) + 0.015 * math.sin(x * 9)
    depth = abs(random.gauss(0, 0.07))
    y = top - depth
    add(x, y, random.uniform(0.5, 1.5), 225 + random.uniform(-15, 15), 70 - depth * 300, TANAH)

# batang: kurva halus dari tanah ke bunga
for i in range(520):
    t = random.random()
    y = -0.78 + t * (CY - 0.02 + 0.78)
    x = 0.04 * math.sin(t * math.pi * 1.2) + random.gauss(0, 0.011)
    add(x, y, random.uniform(0.7, 1.7), 215 + random.uniform(-8, 8), 62 + random.uniform(-8, 10), BATANG)

# daun: dua kiri, satu kanan
leaf_shape(0.34, 0.13, math.radians(62), 0.03, -0.30, 520, 218, 60, DAUN)
leaf_shape(0.30, 0.12, math.radians(-58), 0.035, -0.12, 460, 222, 60, DAUN)
leaf_shape(0.26, 0.10, math.radians(75), 0.02, -0.55, 380, 215, 56, DAUN)

# kelopak belakang: lebih besar, lebih redup, ungu
for k in range(7):
    a = math.radians(-72 + k * 24)
    leaf_shape(0.48, 0.19, a, CX, CY - 0.02, 360, 236, 54, KELOPAK, edge_ratio=0.3, vein=False)

# kelopak tengah
for k in range(6):
    a = math.radians(-55 + k * 22)
    leaf_shape(0.42, 0.18, a, CX, CY - 0.01, 340, 226, 56, KELOPAK, edge_ratio=0.3, vein=False)

# kelopak depan: dipendekin biar kesannya mangkuk
for k in range(5):
    a = math.radians(-80 + k * 40)
    leaf_shape(0.36, 0.2, a, CX, CY - 0.05, 320, 218, 58, KELOPAK, squash=0.72, edge_ratio=0.3, vein=False)

# inti: cahaya hangat pink-putih
for i in range(240):
    r = abs(random.gauss(0, 0.045))
    a = random.uniform(0, math.tau)
    x = CX + r * math.cos(a)
    y = CY + 0.08 + r * math.sin(a) * 0.8
    add(x, y, random.uniform(0.7, 1.8), 305 + random.uniform(-20, 15), 80 - r * 250, INTI)

# lingkaran: pola bunga kehidupan di belakang bunga
R = 0.42
centers = [(CX, CY)] + [(CX + R * math.cos(math.radians(30 + 60 * k)), CY + R * math.sin(math.radians(30 + 60 * k))) for k in range(6)]
for cx, cy in centers:
    for i in range(170):
        a = random.uniform(0, math.tau)
        rr = R + random.gauss(0, 0.004)
        add(cx + rr * math.cos(a), cy + rr * math.sin(a), random.uniform(0.5, 1.2), 232, 58, LINGKARAN)
for i in range(420):
    a = random.uniform(0, math.tau)
    rr = 2 * R + random.gauss(0, 0.005)
    add(CX + rr * math.cos(a), CY + rr * math.sin(a), random.uniform(0.5, 1.3), 236, 55, LINGKARAN)

# debu: bintik acak di dalam lingkaran luar
for i in range(520):
    a = random.uniform(0, math.tau)
    rr = 2 * R * math.sqrt(random.random())
    add(CX + rr * math.cos(a), CY + rr * math.sin(a), random.uniform(0.3, 1.0), random.uniform(220, 300), random.uniform(40, 80), DEBU)

# disaring biar ringan digambar di browser (sekitar 7.000 titik)
KEEP = 0.62
points = [p for p in points if random.random() < KEEP]

out = os.path.join(os.path.dirname(__file__), '..', 'public', 'kebun', 'bunga.json')
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w') as f:
    json.dump({'count': len(points), 'fields': ['x', 'y', 'size', 'hue', 'light', 'group'], 'points': [v for p in points for v in p]}, f, separators=(',', ':'))

print(f'{len(points)} titik ditulis ke {os.path.normpath(out)}')
