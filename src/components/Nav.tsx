'use client';

import { useEffect, useState } from 'react';
import { site } from '@/data/site';

const tabs = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'arsip', label: 'Arsip' },
  { id: 'rapor', label: 'Rapor' },
  { id: 'kebun', label: 'Kebun' },
];

export default function Nav() {
  const [active, setActive] = useState('beranda');

  // Tab nyala ngikutin section yang lagi dibaca
  useEffect(() => {
    const sections = tabs
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => el !== null);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const initials = site.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="nav">
      <a className="nav-mark" href="#beranda" aria-label={`${site.name}, ke atas`}>
        {initials}
      </a>
      <nav className="nav-tabs" aria-label="Navigasi utama">
        {tabs.map((t) => (
          <a key={t.id} href={`#${t.id}`} aria-current={active === t.id ? 'true' : undefined}>
            {t.label}
          </a>
        ))}
      </nav>
      <a className="nav-cta" href="#kontak">
        Kontak
      </a>
    </header>
  );
}
