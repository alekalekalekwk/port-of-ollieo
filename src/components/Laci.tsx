'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { tools } from '@/data/site';

export default function Laci() {
  const box = useRef<HTMLDivElement>(null);

  // Alat-alat jatuh pakai physics pas lacinya kelihatan
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const Matter = (await import('matter-js')).default;
        if (!cancelled) cleanup = startDrawer(Matter, el);
      },
      { threshold: 0.3 },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <section id="laci" className="laci" aria-labelledby="laci-title">
      <div className="section-head">
        <h2 id="laci-title" className="pixel-title">
          Laci
        </h2>
        <p className="hand-note">alat yang gua pakai dan buat apa. lempar aja kalau penasaran.</p>
      </div>

      <div className="laci-box" ref={box}>
        <ul className="tiles">
          {tools.map(([name, use]) => (
            <li key={name} className="tile">
              <strong>{name}</strong> <span>{use}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function startDrawer(Matter: typeof import('matter-js'), box: HTMLDivElement) {
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;
  const tiles = [...box.querySelectorAll<HTMLElement>('.tile')];
  const sizes = tiles.map((t) => ({ w: t.offsetWidth, h: t.offsetHeight }));

  box.classList.add('is-physics');
  let W = box.clientWidth;
  let H = box.clientHeight;

  const engine = Engine.create();
  engine.gravity.y = 1.2;

  const T = 200;
  const floor = Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true });
  const left = Bodies.rectangle(-T / 2, 0, T, H * 6, { isStatic: true });
  const right = Bodies.rectangle(W + T / 2, 0, T, H * 6, { isStatic: true });

  const bodies = tiles.map((_, i) => {
    const { w, h } = sizes[i];
    const x = gsap.utils.random(w / 2 + 8, Math.max(w / 2 + 8, W - w / 2 - 8));
    return Bodies.rectangle(x, -h - i * 36, w, h, {
      chamfer: { radius: Math.min(h / 2, 20) },
      restitution: 0.2,
      friction: 0.5,
      frictionAir: 0.012,
      angle: gsap.utils.random(-0.5, 0.5),
    });
  });

  Composite.add(engine.world, [floor, left, right, ...bodies]);

  // Mouse cuma di perangkat yang pakai pointer halus. Di HP, scroll lebih penting.
  if (window.matchMedia('(pointer: fine)').matches) {
    const mouse = Mouse.create(box);
    const m = mouse as unknown as Record<string, EventListener>;
    box.removeEventListener('wheel', m.mousewheel);
    box.removeEventListener('touchmove', m.mousemove);
    box.removeEventListener('touchstart', m.mousedown);
    box.removeEventListener('touchend', m.mouseup);
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18 } });
    Composite.add(engine.world, grab);
  }

  const tick = () => {
    Engine.update(engine, 1000 / 60);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const { w, h } = sizes[i];
      tiles[i].style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
    }
  };
  gsap.ticker.add(tick);

  const ro = new ResizeObserver(() => {
    W = box.clientWidth;
    H = box.clientHeight;
    Body.setPosition(floor, { x: W / 2, y: H + T / 2 });
    Body.setPosition(right, { x: W + T / 2, y: 0 });
    bodies.forEach((b) => {
      if (b.position.x > W) Body.setPosition(b, { x: W - 40, y: b.position.y });
    });
  });
  ro.observe(box);

  return () => {
    gsap.ticker.remove(tick);
    ro.disconnect();
    Engine.clear(engine);
  };
}
