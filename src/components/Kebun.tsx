'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Bentuk buketnya dihitung scripts/bunga.py -> public/kebun/bunga.bin
// Di sini titik-titiknya diputer, diproyeksiin ke grid karakter, terus tiap sel
// milih karakter dari seberapa terang permukaannya (makin terang makin padat).
// Pas di-scroll, buketnya dirangkai: batang, kertas, pita, daun, terus bunga mekar satu-satu.

const RAMP = ' .,:-=+*%#@';
const SCRAMBLE = '01<>/\\{}[]#%&*+';
const STAR_CHARS = '.+*';
// urutan sama kayak di bunga.py: pink, oranye, kuning, biru, hijau, kertas, oranye tua, pink tua
const PALETTE: [number, number, number][] = [
  [255, 79, 163],
  [255, 108, 47],
  [255, 212, 0],
  [96, 140, 255],
  [47, 208, 122],
  [243, 242, 236],
  [255, 138, 61],
  [214, 52, 140],
];
const SHADES = 4;
const LIGHT = (() => {
  const l = [-0.4, 0.4, 0.82];
  const d = Math.hypot(...l);
  return l.map((c) => c / d);
})();
const CAM = 3.4;
const CENTER_Y = -0.05;
const HEIGHT = 2.5;

type Data = {
  n: number;
  open: Int16Array;
  bud: Int16Array;
  nOpen: Int8Array;
  nBud: Int8Array;
  color: Uint8Array;
  appear: Float32Array;
};

async function load(): Promise<Data> {
  const buf = await (await fetch('/kebun/bunga.bin')).arrayBuffer();
  const view = new DataView(buf);
  const n = view.getUint32(0, true);
  const m = view.getUint32(4, true);
  let at = 8;
  const open = new Int16Array(buf.slice(at, (at += n * 6)));
  const budMoving = new Int16Array(buf.slice(at, (at += m * 6)));
  const nOpen = new Int8Array(buf, at, n * 3);
  at += n * 3;
  const nBudMoving = new Int8Array(buf, at, m * 3);
  at += m * 3;
  const meta = new Uint8Array(buf, at, n * 3);

  // titik yang ga gerak posisi kuncupnya sama dengan posisi mekar
  const bud = open.slice();
  bud.set(budMoving);
  const nBud = nOpen.slice();
  nBud.set(nBudMoving);
  const color = new Uint8Array(n);
  const appear = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    color[i] = meta[i * 3];
    appear[i] = meta[i * 3 + 2] / 255;
  }
  return { n, open, bud, nOpen, nBud, color, appear };
}

export default function Kebun() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);
  const toggleRef = useRef<() => void>(() => {});

  useEffect(() => {
    const wrap = stage.current;
    if (!wrap) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const init = async () => {
      const data = await load();
      if (disposed) return;

      const canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Buket bunga 3D dari karakter ASCII warna-warni, bisa diputar');
      wrap.prepend(canvas);
      const ctx = canvas.getContext('2d')!;

      // warna per tingkat terang, disiapin sekali
      const styles = PALETTE.flatMap(([r, g, b]) =>
        Array.from({ length: SHADES }, (_, s) => {
          const k = 0.4 + (0.6 * (s + 1)) / SHADES;
          return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
        }),
      );

      // ---------- ukuran grid ----------
      let W = 0;
      let H = 0;
      let cols = 0;
      let rows = 0;
      let cellW = 0;
      let cellH = 0;
      let font = '';
      let zbuf = new Float32Array(0);
      let lumBuf = new Float32Array(0);
      let colBuf = new Uint8Array(0);
      let introBuf = new Uint8Array(0);
      let stars: { c: number; r: number; p: number; s: number }[] = [];

      const resize = () => {
        W = wrap.clientWidth;
        H = wrap.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // grid rapet biar detail, tapi di layar kecil jangan sampai kebaca titik doang
        const size = Math.max(7, Math.min(11, Math.round(H / 74)));
        cellH = size;
        cellW = size * 0.62;
        cols = Math.floor(W / cellW);
        rows = Math.floor(H / cellH);
        font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        zbuf = new Float32Array(cols * rows);
        lumBuf = new Float32Array(cols * rows);
        colBuf = new Uint8Array(cols * rows);
        introBuf = new Uint8Array(cols * rows);
        stars = Array.from({ length: Math.round((cols * rows) / 90) }, () => ({
          c: Math.floor(Math.random() * cols),
          r: Math.floor(Math.random() * rows),
          p: Math.random() * Math.PI * 2,
          s: 0.6 + Math.random() * 1.8,
        }));
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);

      // ---------- status ----------
      const view = { yaw: 0.4, pitch: 0.2, vel: 0 };
      const anim = { bloom: 1 };
      // progress ngerangkai: target dari scroll, p ngejar pelan biar ga patah-patah
      const build = { target: reduce ? 1 : 0, p: reduce ? 1 : 0 };
      const mouse = { c: -999, r: -999, on: false };
      const buckets: number[][] = styles.map(() => []);
      const bucketChars: string[][] = styles.map(() => []);

      const draw = (t: number) => {
        const { n, open, bud, nOpen, nBud, color, appear } = data;
        zbuf.fill(0);
        introBuf.fill(0);
        const P = build.p;
        // selama dirangkai buketnya ikut muter sama scroll
        const yaw = view.yaw - (1 - P) * 2.4;
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        const cp = Math.cos(view.pitch);
        const sp = Math.sin(view.pitch);
        const K = Math.min((rows * cellH * 0.9) / HEIGHT, (cols * cellW * 0.92) / 2.1) * CAM;
        const cx = W / 2;
        const cyScreen = H / 2;

        for (let i = 0; i < n; i++) {
          const since = P - appear[i];
          if (since < 0) continue;
          // tiap bunga mekar dari kuncup begitu gilirannya lewat
          const local = Math.min(1, since / 0.08);
          const b = Math.min(anim.bloom, 1 - (1 - local) ** 3);
          const ib = 1 - b;
          const j = i * 3;
          const x = (open[j] * b + bud[j] * ib) / 1000;
          const y = (open[j + 1] * b + bud[j + 1] * ib) / 1000;
          const z = (open[j + 2] * b + bud[j + 2] * ib) / 1000;

          // muter di sumbu y, lalu miring di sumbu x
          const x1 = x * cy + z * sy;
          const z1 = -x * sy + z * cy;
          const y2 = (y - CENTER_Y) * cp - z1 * sp;
          const z2 = (y - CENTER_Y) * sp + z1 * cp;
          const ooz = 1 / (CAM - z2);
          const c = Math.floor((cx + x1 * ooz * K) / cellW);
          const r = Math.floor((cyScreen - y2 * ooz * K) / cellH);
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
          const idx = r * cols + c;
          if (ooz <= zbuf[idx]) continue;

          const nx = (nOpen[j] * b + nBud[j] * ib) / 127;
          const ny = (nOpen[j + 1] * b + nBud[j + 1] * ib) / 127;
          const nz = (nOpen[j + 2] * b + nBud[j + 2] * ib) / 127;
          const nx1 = nx * cy + nz * sy;
          const nz1 = -nx * sy + nz * cy;
          const ny2 = ny * cp - nz1 * sp;
          const nz2 = ny * sp + nz1 * cp;
          // kelopak tipis kelihatan dari dua sisi, jadi normal dibalik kalau membelakangi kamera
          const flip = nz2 < 0 ? -1 : 1;
          // half-lambert: sisi yang agak membelakangi cahaya tetap kebaca, ga langsung gelap
          const d = (nx1 * LIGHT[0] + ny2 * LIGHT[1] + nz2 * LIGHT[2]) * flip;
          const lum = 0.3 + 0.7 * (d * 0.5 + 0.5) ** 1.5;

          zbuf[idx] = ooz;
          lumBuf[idx] = lum;
          colBuf[idx] = color[i];
          introBuf[idx] = since < 0.02 && P < 1 ? 1 : 0;
        }

        ctx.clearRect(0, 0, W, H);
        ctx.font = font;
        ctx.textBaseline = 'top';
        for (let s = 0; s < buckets.length; s++) {
          buckets[s].length = 0;
          bucketChars[s].length = 0;
        }

        const rad = 9;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            if (zbuf[idx] === 0) continue;
            const lum = lumBuf[idx];
            let ch = RAMP[1 + Math.min(RAMP.length - 2, Math.floor(lum * (RAMP.length - 1)))];
            let shade = Math.min(SHADES - 1, Math.floor(lum * SHADES * 1.15));
            const dc = (c - mouse.c) * 0.62;
            const dr = r - mouse.r;
            const near = mouse.on && dc * dc + dr * dr < rad * rad;
            // pinggiran yang lagi muncul dan area di bawah kursor pakai karakter acak
            if (introBuf[idx] || (near && Math.random() < 0.55)) {
              ch = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
              shade = SHADES - 1;
            }
            const s = colBuf[idx] * SHADES + shade;
            buckets[s].push(idx);
            bucketChars[s].push(ch);
          }
        }

        for (let s = 0; s < buckets.length; s++) {
          const list = buckets[s];
          if (!list.length) continue;
          ctx.fillStyle = styles[s];
          const chars = bucketChars[s];
          for (let k = 0; k < list.length; k++) {
            const idx = list[k];
            ctx.fillText(chars[k], (idx % cols) * cellW, Math.floor(idx / cols) * cellH);
          }
        }

        // bintang di belakang buket
        for (const st of stars) {
          if (zbuf[st.r * cols + st.c] !== 0) continue;
          const tw = reduce ? 0.6 : 0.5 + 0.5 * Math.sin(t * st.s + st.p);
          if (tw < 0.25) continue;
          ctx.fillStyle = `rgba(243,242,236,${(tw * 0.7).toFixed(2)})`;
          ctx.fillText(STAR_CHARS[Math.min(2, Math.floor(tw * 3))], st.c * cellW, st.r * cellH);
        }
      };

      // ---------- interaksi ----------
      let drag: { x: number; y: number; moved: number } | null = null;
      let isOpen = true;
      const toggle = () => {
        isOpen = !isOpen;
        setOpen(isOpen);
        gsap.to(anim, {
          bloom: isOpen ? 1 : 0,
          duration: reduce ? 0 : 1.5,
          ease: isOpen ? 'elastic.out(1, 0.6)' : 'power3.inOut',
        });
      };
      toggleRef.current = toggle;

      const onDown = (e: PointerEvent) => {
        drag = { x: e.clientX, y: e.clientY, moved: 0 };
        view.vel = 0;
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') {
          const rect = canvas.getBoundingClientRect();
          mouse.c = (e.clientX - rect.left) / cellW;
          mouse.r = (e.clientY - rect.top) / cellH;
          mouse.on = finePointer && !reduce;
        }
        if (!drag) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        drag.x = e.clientX;
        drag.y = e.clientY;
        view.yaw += dx * 0.009;
        view.vel = reduce ? 0 : dx * 0.009;
        view.pitch = Math.max(-0.15, Math.min(0.75, view.pitch + dy * 0.004));
      };
      const onUp = () => {
        if (drag && drag.moved < 6) toggle();
        drag = null;
      };
      const onEnd = () => {
        drag = null;
        mouse.on = false;
      };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onEnd);
      canvas.addEventListener('pointerleave', () => (mouse.on = false));

      // ---------- loop, cuma jalan pas kelihatan ----------
      let raf = 0;
      let last = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        build.p += (build.target - build.p) * Math.min(1, dt * 5);
        if (Math.abs(build.target - build.p) < 0.0005) build.p = build.target;
        if (!drag && !reduce) {
          // sisa lemparan pelan-pelan habis; muter sendiri baru mulai pas buketnya udah jadi
          view.vel *= Math.pow(0.05, dt);
          const auto = Math.abs(view.vel) < 0.002 ? 0.25 * dt * Math.max(0, (build.p - 0.9) / 0.1) : 0;
          view.yaw += view.vel + auto;
        }
        draw(now / 1000);
        raf = requestAnimationFrame(loop);
      };

      // scroll masuk = buket dirangkai, scroll balik ke atas = kebongkar lagi
      const st = reduce
        ? null
        : ScrollTrigger.create({
            trigger: wrap,
            start: 'top 85%',
            end: 'center 55%',
            onUpdate: (self) => {
              build.target = self.progress;
            },
          });
      if (st) build.target = build.p = st.progress;

      const io = new IntersectionObserver(
        ([entry]) => {
          cancelAnimationFrame(raf);
          if (!entry.isIntersecting) return;
          last = performance.now();
          raf = requestAnimationFrame(loop);
        },
        { rootMargin: '100px 0px' },
      );
      io.observe(wrap);
      setReady(true);

      cleanup = () => {
        io.disconnect();
        ro.disconnect();
        st?.kill();
        cancelAnimationFrame(raf);
        gsap.killTweensOf(anim);
        window.removeEventListener('pointerup', onUp);
        canvas.remove();
      };
    };

    // data baru diambil pas section-nya udah deket
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        init();
      },
      { rootMargin: '600px 0px' },
    );
    near.observe(wrap);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <section id="kebun" className="kebun" aria-labelledby="kebun-title">
      <div className="section-head">
        <h2 id="kebun-title" className="pixel-title">
          Kebun
        </h2>
        <p className="hand-note">
          buket bunga 3D dari karakter ASCII, bentuknya dihitung pakai Python. scroll pelan buat ngerangkainya,
          abis itu geser buat muter, klik buat nutup atau buka.
        </p>
      </div>
      <div className="kebun-stage" ref={stage}>
        <button type="button" className="kebun-toggle" onClick={() => toggleRef.current()} disabled={!ready}>
          {open ? 'Tutup bunganya' : 'Buka bunganya'}
        </button>
      </div>
    </section>
  );
}
