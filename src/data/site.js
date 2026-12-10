// Semua isi situs ada di sini. Ganti teksnya, layout ngikutin.

export const site = {
  name: 'Nama Lu',
  role: 'Developer web dan game',
  city: 'Jakarta',
  email: 'halo@namalu.dev',
  // Taruh foto cutout (PNG transparan) di public/foto.png lalu isi '/foto.png'
  photo: '',
  links: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'Instagram', href: 'https://instagram.com/' },
  ],
};

// tilt = kemiringan kertas di meja (derajat)
// img  = screenshot di public/arsip/, kosongin kalau belum ada
export const projects = [
  {
    title: 'AsistenSPMB',
    year: 2026,
    kind: 'Web',
    blurb: 'Tempat calon siswa nanya alur pendaftaran SPMB tanpa harus antre di ruang TU.',
    img: '',
    tilt: -2.5,
  },
  {
    title: 'SchoolCanteen',
    year: 2026,
    kind: 'Web',
    blurb: 'Pesan makanan kantin dari kelas, ambil pas istirahat. Antrean jadi lebih pendek.',
    img: '',
    tilt: 1.8,
  },
  {
    title: 'PlantPulse',
    year: 2026,
    kind: 'Web',
    blurb: 'Dashboard suhu dan kelembapan tanaman, biar tahu kapan harus nyiram.',
    img: '',
    tilt: 1.2,
  },
  {
    title: 'Dunia Roblox',
    year: 2026,
    kind: 'Game',
    blurb: 'Map dan mekanik game yang gua rakit sendiri di Roblox Studio, aset dari Blender.',
    img: '',
    tilt: -1.6,
  },
];

export const tools = [
  ['Laravel', '3 project'],
  ['Blender', 'karakter game'],
  ['Astro', 'situs ini'],
  ['Roblox Studio', 'dunia game'],
  ['Luau', 'mekanik game'],
  ['Figma', 'coret-coret UI'],
  ['Git', 'nyimpen kode'],
  ['PHP', 'backend'],
  ['CSS', 'tata letak'],
  ['JavaScript', 'interaksi'],
  ['SQL', 'basis data'],
  ['Vite', 'build'],
];
