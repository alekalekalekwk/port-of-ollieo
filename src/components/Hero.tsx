'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';
import { site } from '@/data/site';
import { setelahPembuka } from '@/components/Pembuka';

gsap.registerPlugin(Draggable, InertiaPlugin, useGSAP);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const stickers = gsap.utils.toArray<HTMLElement>('.sticker');

      let lepasPembuka = () => {};
      if (!reduce) {
        // ditahan dulu sampai layar pembuka minggir
        const masuk = gsap
          .timeline({ paused: true, defaults: { ease: 'expo.out' } })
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
        lepasPembuka = setelahPembuka(() => masuk.play());
      }

      // Kotak seleksi ngikutin kursor dan ngebalik warna di bawahnya. Cuma buat mouse.
      const mm = gsap.matchMedia();
      mm.add('(hover: hover) and (pointer: fine)', () => {
        const hero = root.current;
        const kotak = hero?.querySelector<HTMLElement>('.seleksi');
        if (!hero || !kotak) return;
        const dur = reduce ? 0 : 0.45;
        const keX = gsap.quickTo(kotak, 'x', { duration: dur, ease: 'power3.out' });
        const keY = gsap.quickTo(kotak, 'y', { duration: dur, ease: 'power3.out' });
        let tampil = false;

        const gerak = (e: PointerEvent) => {
          const r = hero.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          if (!tampil) {
            // muncul langsung di posisi kursor, bukan meluncur dari pojok
            gsap.set(kotak, { x, y });
            gsap.to(kotak, { autoAlpha: 1, scale: 1, duration: reduce ? 0 : 0.3, ease: 'back.out(2)' });
            tampil = true;
          }
          keX(x);
          keY(y);
        };
        const keluar = () => {
          tampil = false;
          gsap.to(kotak, { autoAlpha: 0, scale: 0.6, duration: reduce ? 0 : 0.25, ease: 'power2.in' });
        };

        hero.addEventListener('pointermove', gerak);
        hero.addEventListener('pointerleave', keluar);
        return () => {
          hero.removeEventListener('pointermove', gerak);
          hero.removeEventListener('pointerleave', keluar);
        };
      });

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

      return () => lepasPembuka();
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
            {site.role} di {site.city}. Lagi sibuk nambahin fitur Sigi.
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
            <li>fitur baru Sigi</li>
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

      <div className="seleksi" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <p className="hero-hint" aria-hidden="true">
        stikernya bisa digeser
      </p>
    </section>
  );
}
