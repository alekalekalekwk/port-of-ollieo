'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { projectId, projects } from '@/data/site';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Arsip() {
  const root = useRef<HTMLElement>(null);

  // Folder datang miring dan agak berantakan, lurus pas nempel di tumpukan
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const folders = gsap.utils.toArray<HTMLElement>('.folder');
        const tilt = [-5, 4, -3, 5];
        folders.forEach((folder, i) => {
          if (i === 0) return;
          gsap.from(folder, {
            rotation: tilt[i % tilt.length],
            x: i % 2 ? 60 : -60,
            ease: 'power2.out',
            scrollTrigger: { trigger: folder, start: 'top bottom', end: 'top 35%', scrub: 0.8 },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="arsip" className="arsip" ref={root} aria-labelledby="arsip-title">
      <div className="section-head">
        <h2 id="arsip-title" className="pixel-title">
          Arsip
        </h2>
        <p className="hand-note">project yang udah jalan, paling baru di atas</p>
      </div>

      <ol className="folders">
        {projects.map((p, i) => (
          <li
            key={p.title}
            id={projectId(p.title)}
            className="folder"
            data-ink={p.ink}
            style={{ '--i': i } as React.CSSProperties}
          >
            <span className="folder-tab">Project {String(i + 1).padStart(2, '0')}</span>
            <article className="folder-body">
              <div className="folder-text">
                <p className="folder-meta">
                  {p.kind}, {p.year}
                </p>
                <h3>{p.title}</h3>
                <p className="folder-blurb">{p.blurb}</p>
                <ul className="folder-tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <a className="folder-link" href={p.href} target="_blank" rel="noopener noreferrer">
                  Lihat project di GitHub
                </a>
              </div>
              <div className="folder-shot">
                <span className="tape" aria-hidden="true" />
                {p.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.img} alt={`Tampilan ${p.title}`} loading="lazy" />
                ) : (
                  <span>screenshot {p.title}</span>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
