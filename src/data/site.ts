// Semua isi situs ada di sini. Ganti teksnya, layout ngikutin.

export type Ink = 'blue' | 'pink' | 'green' | 'orange' | 'yellow';

// id anchor buat tiap project, dipakai Arsip dan Rapor
export const projectId = (title: string) => `project-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export const site = {
  name: 'Prabu Alexandria',
  role: 'Developer web dan game',
  city: 'Bogor',
  year: 2026,
  email: 'halo@namalu.dev',
  status: 'Lagi buka buat project dan magang',
  // Taruh foto (PNG/JPG) di public/foto.jpg lalu isi '/foto.jpg'
  photo: '',
  links: [
    { label: 'GitHub', href: 'https://github.com/alekalekalekwk' },
    { label: 'Instagram', href: 'https://instagram.com/' },
  ],
};

export const about = {
  text: 'Gua suka bikin hal yang kepake beneran: aplikasi buat sekolah, dashboard kecil, sampai dunia game di Roblox. Kebanyakan berawal dari masalah sepele di sekitar gua, terus kebablasan jadi project.',
  highlight: 'Gua bikin web dan game yang kerasa dibuat manusia, bukan dicetak dari template.',
  skills: [
    { label: 'Web app', ink: 'yellow' },
    { label: 'Game Roblox', ink: 'green' },
    { label: 'Model 3D', ink: 'pink' },
    { label: 'Desain UI', ink: 'blue' },
  ] as { label: string; ink: Ink }[],
};

// img = screenshot di public/arsip/, kosongin kalau belum ada
export const projects: {
  title: string;
  year: number;
  kind: string;
  blurb: string;
  tags: string[];
  img: string;
  href: string;
  ink: Ink;
}[] = [
  {
    title: 'AsistenSPMB',
    year: 2026,
    kind: 'Web',
    blurb: 'Tempat calon siswa nanya alur pendaftaran SPMB tanpa harus antre di ruang TU.',
    tags: ['Sekolah', 'Chat'],
    img: '',
    href: 'https://github.com/alekalekalekwk',
    ink: 'blue',
  },
  {
    title: 'SchoolCanteen',
    year: 2026,
    kind: 'Web',
    blurb: 'Pesan makanan kantin dari kelas, ambil pas istirahat. Antrean jadi lebih pendek.',
    tags: ['Sekolah', 'Pemesanan'],
    img: '',
    href: 'https://github.com/alekalekalekwk',
    ink: 'yellow',
  },
  {
    title: 'PlantPulse',
    year: 2026,
    kind: 'Web',
    blurb: 'Dashboard suhu dan kelembapan tanaman, biar tahu kapan harus nyiram.',
    tags: ['Dashboard', 'Sensor'],
    img: '',
    href: 'https://github.com/alekalekalekwk',
    ink: 'green',
  },
  {
    title: 'Dunia Roblox',
    year: 2026,
    kind: 'Game',
    blurb: 'Map dan mekanik game yang gua rakit sendiri di Roblox Studio, aset dari Blender.',
    tags: ['Game', 'Luau', 'Blender'],
    img: '',
    href: 'https://github.com/alekalekalekwk',
    ink: 'pink',
  },
];

// Rapor: tiap bidang skill, alatnya, apa yang udah bisa dibikin, dan project buktinya.
// "bukti" harus sama persis dengan judul di projects, atau 'Situs ini'.
export const rapor: {
  tahun: number;
  rows: { bidang: string; ink: Ink; alat: string[]; capaian: string; bukti: string[] }[];
  catatan: string;
  stempel: string;
} = {
  tahun: 2026,
  rows: [
    {
      bidang: 'Web app',
      ink: 'yellow',
      alat: ['Laravel', 'PHP', 'SQL', 'JavaScript', 'Tailwind'],
      capaian: 'Bisa bikin aplikasi web dari database sampai tampilan: login, pemesanan, chat, dan dashboard.',
      bukti: ['AsistenSPMB', 'SchoolCanteen', 'PlantPulse'],
    },
    {
      bidang: 'Game Roblox',
      ink: 'green',
      alat: ['Roblox Studio', 'Luau'],
      capaian: 'Bisa ngerakit map dan nulis mekanik game sendiri, dari aturan main sampai interaksi objek.',
      bukti: ['Dunia Roblox'],
    },
    {
      bidang: 'Model 3D',
      ink: 'pink',
      alat: ['Blender'],
      capaian: 'Bisa bikin karakter dan aset game sendiri, terus dipasang langsung di Roblox.',
      bukti: ['Dunia Roblox'],
    },
    {
      bidang: 'Desain UI',
      ink: 'blue',
      alat: ['Figma', 'CSS', 'Next.js'],
      capaian: 'Bisa nyusun tampilan dari coretan sampai jadi situs yang hidup, termasuk animasinya.',
      bukti: ['Situs ini'],
    },
  ],
  catatan: 'Rajin bikin project sendiri dari masalah kecil di sekitarnya. Pertahankan, tapi jangan lupa tidur.',
  stempel: 'Naik kelas',
};
