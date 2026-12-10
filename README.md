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

Titik-titik bunganya dihitung pakai Python (tanpa library tambahan) di `scripts/bunga.py`, hasilnya `public/kebun/bunga.json`. Kalau bentuk atau warnanya diubah, jalanin ulang:

```bash
npm run bunga
```

## Build

```bash
npm run build
```

Deploy paling gampang lewat Vercel: import repo ini, semua setting default.
