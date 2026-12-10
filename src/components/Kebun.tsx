'use client';

import { useEffect, useRef } from 'react';

// Data titik dibikin sama scripts/bunga.py, ditaruh di public/kebun/bunga.json
type Dot = {
  wx: number; // posisi dunia
  wy: number;
  tx: number; // posisi akhir di layar
  ty: number;
  sx: number; // posisi awal sebelum mekar
  sy: number;
  ox: number; // geseran karena kursor
  oy: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  group: number;
  phase: number;
  speed: number;
  delay: number;
  sprite: HTMLCanvasElement;
};

const GROUP_DELAY = [0, 0.35, 0.65, 1.0, 1.4, 0.5, 1.1]; // tanah, batang, daun, kelopak, inti, lingkaran, debu
// kelopak dan inti numpuk banyak, jadi diredupin biar ga jadi putih semua
const GROUP_ALPHA = [0.85, 0.9, 0.85, 0.7, 0.55, 0.95, 0.95];
const BLOOM = 1.8;
const WORLD_CY = 0.22;

export default function Kebun() {
  const stage = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = stage.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sprites = new Map<string, HTMLCanvasElement>();
    let dots: Dot[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;
    let scale = 1;
    let raf = 0;
    let visible = false;
    let started = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    // sprite cahaya per warna, dibikin sekali lalu dipakai ulang
    const spriteFor = (hue: number, light: number) => {
      const h = Math.round(hue / 6) * 6;
      const l = Math.round(light / 6) * 6;
      const key = `${h}-${l}`;
      let s = sprites.get(key);
      if (!s) {
        s = document.createElement('canvas');
        s.width = s.height = 32;
        const g = s.getContext('2d')!;
        const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, `hsla(${h}, 95%, ${Math.min(l + 18, 97)}%, 1)`);
        grad.addColorStop(0.22, `hsla(${h}, 92%, ${l}%, 0.55)`);
        grad.addColorStop(1, `hsla(${h}, 90%, ${l}%, 0)`);
        g.fillStyle = grad;
        g.fillRect(0, 0, 32, 32);
        sprites.set(key, s);
      }
      return s;
    };

    const layout = () => {
      const rect = wrap.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = Math.min(W / 2.1, H / 2.4);
      for (const d of dots) {
        d.tx = W / 2 + d.wx * scale;
        d.ty = H / 2 - (d.wy - WORLD_CY) * scale;
      }
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const since = started ? t - started : 99;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const radius = Math.max(70, scale * 0.28);
      const dotScale = Math.max(0.75, scale / 380);

      for (const d of dots) {
        // mekar: titik terbang dari posisi acak ke tempatnya
        let p = reduce ? 1 : Math.min(1, Math.max(0, (since - d.delay) / BLOOM));
        p = 1 - Math.pow(1 - p, 3);

        // bunga goyang pelan, makin tinggi makin kerasa
        const sway =
          reduce || d.group === 0 || d.group === 5 || d.group === 6
            ? 0
            : Math.sin(t * 0.7) * 0.014 * Math.max(0, d.wy + 0.8) * scale;

        let x = d.sx + (d.tx - d.sx) * p + sway;
        let y = d.sy + (d.ty - d.sy) * p;

        // kursor ngedorong titik, terus balik pelan kayak per
        if (!reduce) {
          if (pointer.active) {
            const dx = x + d.ox - pointer.x;
            const dy = y + d.oy - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 0.1) {
              const f = (1 - dist / radius) * 2.4;
              d.vx += (dx / dist) * f;
              d.vy += (dy / dist) * f;
            }
          }
          d.vx += -d.ox * 0.045;
          d.vy += -d.oy * 0.045;
          d.vx *= 0.86;
          d.vy *= 0.86;
          d.ox += d.vx;
          d.oy += d.vy;
          x += d.ox;
          y += d.oy;
        }

        const twinkle = reduce ? 1 : 0.62 + 0.38 * Math.sin(t * d.speed + d.phase);
        ctx.globalAlpha = d.alpha * twinkle * (0.25 + 0.75 * p);
        const s = d.size * dotScale;
        ctx.drawImage(d.sprite, x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    };

    let loaded = false;
    const load = async () => {
      if (loaded) return;
      loaded = true;
      const res = await fetch('/kebun/bunga.json');
      const data: { count: number; points: number[] } = await res.json();
      const v = data.points;
      dots = [];
      const scatter: { a: number; r: number }[] = [];
      for (let i = 0; i < v.length; i += 6) {
        const group = v[i + 5];
        const light = v[i + 4];
        scatter.push({ a: Math.random() * Math.PI * 2, r: 0.6 + Math.random() * 0.9 });
        dots.push({
          wx: v[i] / 1000,
          wy: v[i + 1] / 1000,
          tx: 0,
          ty: 0,
          sx: 0,
          sy: 0,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          size: (v[i + 2] / 10) * 6.5,
          alpha: Math.min(1, 0.35 + light / 110) * GROUP_ALPHA[group],
          group,
          phase: Math.random() * Math.PI * 2,
          speed: group === 6 || group === 5 ? 1.5 + Math.random() * 2.5 : 0.6 + Math.random() * 1.2,
          delay: GROUP_DELAY[group] + Math.random() * 0.6,
          sprite: spriteFor(v[i + 3], light),
        });
      }
      layout();
      // posisi awal: berserakan di sekitar panggung, baru kumpul pas mekar
      dots.forEach((d, i) => {
        const { a, r } = scatter[i];
        d.sx = W / 2 + Math.cos(a) * r * W * 0.6;
        d.sy = H / 2 + Math.sin(a) * r * H * 0.6;
      });
      started = performance.now() / 1000;
      if (visible) start();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          load();
          if (dots.length) start();
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      layout();
      if (reduce && dots.length) draw(performance.now());
    });
    ro.observe(wrap);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerup', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerup', onLeave);
    };
  }, []);

  return (
    <section id="kebun" className="kebun" aria-labelledby="kebun-title">
      <div className="section-head">
        <h2 id="kebun-title" className="pixel-title">
          Kebun
        </h2>
        <p className="hand-note">
          bunga ini ribuan titik yang posisinya dihitung pakai Python. gerakin kursor lu di atasnya.
        </p>
      </div>
      <div className="kebun-stage" ref={stage}>
        <canvas ref={canvasRef} role="img" aria-label="Bunga lotus biru yang tersusun dari ribuan titik cahaya" />
      </div>
    </section>
  );
}
