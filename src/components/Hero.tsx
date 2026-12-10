'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';
import { site } from '@/data/site';

gsap.registerPlugin(Draggable, InertiaPlugin, useGSAP);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const stickers = gsap.utils.toArray<HTMLElement>('.sticker');

      if (!reduce) {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          // dua tinta dicetak gantian: biru dulu, pink nyusul dan mendarat agak meleset
          .from('.ink-blue', { yPercent: 100, duration: 1.2 })
          .from('.ink-pink', { yPercent: 100, x: -60, duration: 1.4 }, 0.12)
          .from('.hero-frame', { scale: 0.96, autoAlpha: 0, duration: 0.9 }, 0)
          // stiker ditempel: agak gede dulu, terus nempel ke kertas
          .from(
            stickers,
            {
              y: -40,
              scale: 1.35,
              autoAlpha: 0,
              duration: 0.8,
              ease: 'back.out(2)',
              stagger: { each: 0.07, from: 'random' },
            },
            0.5,
          )
          .from('.hero-copy > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.7);
      }

      // Stiker bisa digeser dan dilempar
      let topZ = 10;
      Draggable.create(stickers, {
        type: 'x,y',
        bounds: root.current,
        inertia: !reduce,
        edgeResistance: 0.85,
        onPress() {
          const el = this.target as HTMLElement;
          el.style.zIndex = String(++topZ);
          el.classList.add('is-held');
          if (!reduce) gsap.to(el, { scale: 1.06, duration: 0.25, ease: 'power3.out' });
        },
        onRelease() {
          const el = this.target as HTMLElement;
          el.classList.remove('is-held');
          if (!reduce) gsap.to(el, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
        },
      });
    },
    { scope: root },
  );

  return (
    <section id="beranda" className="hero" ref={root}>
      <div className="hero-center">
        <div className="hero-frame">
          <p className="hero-hi">
            halo, nama gua
            <svg viewBox="0 0 120 12" aria-hidden="true">
              <path d="M2 8 C 30 2, 60 12, 118 4" />
            </svg>
          </p>
          <h1 className="hero-name" aria-label={site.name}>
            {['ink-blue', 'ink-pink'].map((tone) => (
              <span key={tone} className={`ink ${tone}`} aria-hidden="true">
                {site.name.split(' ').map((word) => (
                  <span key={word} className="ink-word">
                    {word}
                  </span>
                ))}
              </span>
            ))}
          </h1>
        </div>

        <div className="hero-copy">
          <p className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            {site.status}
          </p>
          <p className="hero-line">
            {site.role} di {site.city}. Bikin aplikasi buat sekolah, dashboard kecil, sampai dunia game.
          </p>
          <a className="btn" href="#kontak">
            Ajak ngobrol
          </a>
        </div>
      </div>

      <div className="stickers" aria-hidden="true">
        <div className="sticker label" data-ink="green" style={{ left: '12%', top: '20%', rotate: '-8deg' }}>
          suka bikin game
        </div>
        <div className="sticker label" data-ink="yellow" style={{ left: '72%', top: '17%', rotate: '6deg' }}>
          rapihin detail
        </div>
        <div className="sticker face" style={{ left: '6%', top: '52%', rotate: '-6deg' }}>
          {site.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.photo} alt="" />
          ) : (
            <span>foto</span>
          )}
        </div>
        <div className="sticker note" style={{ left: '78%', top: '48%', rotate: '5deg' }}>
          <p>ide minggu ini:</p>
          <ul>
            <li>fitur baru SPMB</li>
            <li>bos level 2</li>
            <li>beresin portofolio</li>
          </ul>
        </div>
        <div className="sticker burst" style={{ left: '13%', top: '74%', rotate: '10deg' }}>
          <span>masih dikerjain</span>
        </div>
        <div className="sticker ticket" style={{ left: '66%', top: '80%', rotate: '-5deg' }}>
          <span>karakter_final_v4.blend</span>
          <span>612 tris</span>
        </div>
      </div>

      <p className="hero-hint" aria-hidden="true">
        stikernya bisa digeser
      </p>
    </section>
  );
}
