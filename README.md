# port-of-ollieo

Portofolio pribadi dengan gaya zine riso.

Dibangun pakai Next.js, Tailwind, GSAP, Lenis, dan Matter.js.

## Jalanin lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Ngisi konten

Semua teks (nama, email, project, tools) ada di `src/data/site.ts`.

- Foto: taruh di `public/foto.jpg`, lalu isi `photo: '/foto.jpg'`
- Screenshot project: taruh di `public/arsip/`, lalu isi `img` di tiap project

## Bunga di section Kebun

Bentuk buket 3D-nya (posisi dan arah permukaan tiap titik, pas mekar dan pas kuncup) dihitung pakai Python tanpa library tambahan di `scripts/bunga.py`, hasilnya `public/kebun/bunga.bin`. Browser nggambar-nya jadi karakter ASCII di canvas. Kalau bentuk atau warnanya diubah, jalanin ulang:

```bash
npm run bunga
```

## Build

```bash
npm run build
```

Deploy paling gampang lewat Vercel: import repo ini, semua setting default.
