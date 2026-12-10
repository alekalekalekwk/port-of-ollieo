'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export const PEMBUKA_SELESAI = 'pembuka:selesai';

// Dipanggil Hero: jalanin animasi masuk setelah layar pembuka minggir.
export function setelahPembuka(cb: () => void) {
  const state = document.documentElement.dataset.pembuka;
  if (state === 'skip' || state === 'selesai') {
    cb();
    return () => {};
  }
  window.addEventListener(PEMBUKA_SELESAI, cb, { once: true });
  return () => window.removeEventListener(PEMBUKA_SELESAI, cb);
}

const FRASA = ['Eh, ada tamu.', 'Bentar, gua rapihin dulu.'];

export default function Pembuka() {
  const root = useRef<HTMLDivElement>(null);
  const teks = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      if (html.dataset.pembuka === 'skip') return;

      const tulis = (s: string) => {
        if (teks.current) teks.current.textContent = s;
      };

      const selesai = () => {
        if (html.dataset.pembuka === 'selesai') return;
        html.dataset.pembuka = 'selesai';
        try {
          sessionStorage.setItem('pembuka', '1');
        } catch {}
        window.dispatchEvent(new Event(PEMBUKA_SELESAI));
      };

      const tl = gsap.timeline();
      let t = 0.35;

      FRASA.forEach((frasa, n) => {
        for (let i = 1; i <= frasa.length; i++) {
          const s = frasa.slice(0, i);
          tl.call(tulis, [s], t);
          const huruf = frasa[i - 1];
          // jeda kayak orang ngetik beneran: lebih lama abis koma dan spasi
          t += huruf === ',' ? 0.22 : huruf === ' ' ? 0.08 : 0.04 + Math.random() * 0.04;
        }
        t += 0.6;
        if (n < FRASA.length - 1) {
          for (let i = frasa.length - 1; i >= 0; i--) {
            tl.call(tulis, [frasa.slice(0, i)], t);
            t += 0.018;
          }
          t += 0.18;
        }
      });

      tl.addLabel('keluar', t)
        .to('.pembuka-pill', { scale: 0.92, duration: 0.12, ease: 'power2.in' }, 'keluar')
        .to('.pembuka-pill', { yPercent: -40, autoAlpha: 0, duration: 0.35, ease: 'power3.in' }, 'keluar+=0.12')
        .call(selesai, [], 'keluar+=0.3')
        .to(root.current, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 'keluar+=0.3')
        .set(root.current, { display: 'none' });

      // Klik, tombol, atau scroll langsung lewatin pembukanya
      const lewati = () => {
        if (tl.time() < tl.labels.keluar) tl.seek('keluar');
      };
      const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
      events.forEach((e) => window.addEventListener(e, lewati, { passive: true }));

      return () => {
        events.forEach((e) => window.removeEventListener(e, lewati));
      };
    },
    { scope: root },
  );

  return (
    <div className="pembuka" ref={root} aria-hidden="true">
      <p className="pembuka-pill">
        <span ref={teks} />
        <i className="pembuka-caret" />
      </p>
    </div>
  );
}
