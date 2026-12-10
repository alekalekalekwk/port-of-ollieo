'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { projectId, projects, rapor, site } from '@/data/site';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const inkOf = (title: string) => projects.find((p) => p.title === title)?.ink ?? 'orange';
const hrefOf = (title: string) =>
  projects.some((p) => p.title === title) ? `#${projectId(title)}` : '#beranda';

export default function Rapor() {
  const root = useRef<HTMLElement>(null);

  // Rapornya "diisi" pas kelihatan: garis tabel kegambar, tulisan tangan muncul,
  // bukti ditempel, tanda tangan, terakhir stempel dicap.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const sheet = root.current!.querySelector('.rapor-sheet')!;
        const sign = root.current!.querySelector<SVGPathElement>('.rapor-sign path')!;
        const len = sign.getTotalLength();

        const tl = gsap.timeline({
          scrollTrigger: { trigger: sheet, start: 'top 72%', once: true },
          defaults: { ease: 'power2.out' },
        });

        tl.from(sheet, { y: 80, rotation: -4, duration: 0.9, ease: 'power3.out' })
          .from('.rapor-rule', { scaleX: 0, transformOrigin: 'left center', duration: 0.5 }, '-=0.4')
          // garis bawah tiap baris kegambar dari kiri
          .from('.rapor-table tr', { '--line': '0%', duration: 0.5, stagger: 0.08 }, '<0.1')
          .from(
            '.hand',
            {
              clipPath: 'inset(0 100% 0 0)',
              duration: (i, el: HTMLElement) => Math.min(1.1, 0.25 + el.textContent!.length * 0.012),
              ease: 'none',
              stagger: 0.12,
            },
            '-=0.2',
          )
          .from('.bukti-chip', { scale: 0, rotation: -12, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.06 }, '-=0.8')
          .fromTo(
            sign,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.9, ease: 'power1.inOut' },
          )
          .from('.rapor-stamp', { scale: 2.6, opacity: 0, rotation: -40, duration: 0.35, ease: 'power4.in' })
          .to(sheet, { y: 4, duration: 0.06, yoyo: true, repeat: 1, ease: 'power1.inOut' });
      });
    },
    { scope: root },
  );

  return (
    <section id="rapor" className="rapor" ref={root} aria-labelledby="rapor-title">
      <article className="rapor-sheet">
        <header className="rapor-head">
          <div>
            <h2 id="rapor-title" className="pixel-title">
              Rapor
            </h2>
            <p className="rapor-sub">Laporan hasil belajar sendiri, tanpa nilai angka</p>
          </div>
          <dl className="rapor-id">
            <div>
              <dt>Nama</dt>
              <dd className="hand">{site.name}</dd>
            </div>
            <div>
              <dt>Kota</dt>
              <dd className="hand">{site.city}</dd>
            </div>
            <div>
              <dt>Tahun</dt>
              <dd className="hand">{rapor.tahun}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd className="hand">{site.status}</dd>
            </div>
          </dl>
        </header>

        <span className="rapor-rule rapor-rule--thick" aria-hidden="true" />

        <table className="rapor-table">
          <thead>
            <tr>
              <th scope="col">No</th>
              <th scope="col">Bidang</th>
              <th scope="col">Alat yang dipakai</th>
              <th scope="col">Capaian</th>
              <th scope="col">Bukti</th>
            </tr>
          </thead>
          <tbody>
            {rapor.rows.map((row, i) => (
              <tr key={row.bidang} data-ink={row.ink}>
                <td className="rapor-no">{i + 1}</td>
                <th scope="row" className="rapor-bidang">
                  <span className="swatch" aria-hidden="true" />
                  {row.bidang}
                </th>
                <td data-label="Alat">
                  <ul className="alat">
                    {row.alat.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </td>
                <td data-label="Capaian">
                  <p className="hand capaian">{row.capaian}</p>
                </td>
                <td data-label="Bukti">
                  <ul className="bukti">
                    {row.bukti.map((b) => (
                      <li key={b}>
                        <a className="bukti-chip" data-ink={inkOf(b)} href={hrefOf(b)}>
                          {b}
                        </a>
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <footer className="rapor-foot">
          <div className="rapor-catatan">
            <p className="rapor-label">Catatan wali kelas</p>
            <p className="hand">{rapor.catatan}</p>
          </div>
          <div className="rapor-ttd">
            <p className="rapor-label">Tanda tangan</p>
            <svg className="rapor-sign" viewBox="0 0 220 70" aria-hidden="true">
              <path d="M8 48c14-30 26-38 30-30s-10 34-4 36 22-40 30-38-6 30 2 32 14-22 22-22 2 18 10 18 20-26 30-24-4 20 6 20 30-10 44-18 24-4 34-10" />
            </svg>
            <p className="rapor-ttd-name">{site.name}</p>
          </div>
          <div className="rapor-stamp" aria-label={`Stempel: ${rapor.stempel} ${rapor.tahun}`}>
            <span>{rapor.stempel}</span>
            <small>{rapor.tahun}</small>
          </div>
        </footer>
      </article>
    </section>
  );
}
