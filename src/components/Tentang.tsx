'use client';

import { useEffect, useRef } from 'react';
import { about, site } from '@/data/site';

export default function Tentang() {
  const mark = useRef<HTMLElement>(null);

  // Stabilo nyoret sekali pas kalimatnya kebaca
  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add('is-on');
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="tentang" className="about" aria-labelledby="tentang-title">
      <h2 id="tentang-title" className="pixel-title">
        Tentang
      </h2>

      <div className="about-grid">
        <figure className="polaroid">
          <span className="tape" aria-hidden="true" />
          <div className="polaroid-photo">
            {site.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.photo} alt={`Foto ${site.name}`} />
            ) : (
              <span>foto lu di sini</span>
            )}
          </div>
          <figcaption>gua, kurang tidur</figcaption>
        </figure>

        <div className="about-text">
          <p className="about-lead">
            <mark ref={mark} className="stabilo">
              {about.highlight}
            </mark>
          </p>
          <p className="about-hand">{about.text}</p>
        </div>
      </div>

      <ul className="chips" aria-label="Yang gua kerjain">
        {about.skills.map((s) => (
          <li key={s.label} className="chip" data-ink={s.ink}>
            {s.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
