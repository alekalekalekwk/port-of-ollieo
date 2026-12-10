# port-of-ollieo

Portofolio pribadi dengan gaya zine riso.

Dibangun pakai Astro, GSAP, Lenis, dan Matter.js.

## Jalanin lokal

```bash
npm install
npm run dev
```

Buka http://localhost:4321.

## Ngisi konten

Semua teks (nama, email, project, tools) ada di `src/data/site.js`.

- Foto: taruh di `public/foto.png`, lalu isi `photo: '/foto.png'`
- Screenshot project: taruh di `public/arsip/`, lalu isi `img` di tiap project

## Build

```bash
npm run build
```

Hasilnya ada di folder `dist/`.
