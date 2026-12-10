import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Smooth scroll, dibikin ringan biar ga kerasa "berat" */
if (!reduceMotion) {
  const lenis = new Lenis({ lerp: 0.14 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -24 });
    });
  });
}

/* Jam lokal */
const clock = document.querySelector('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
  const tick = () => (clock.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 15000);
}

/* Hero: satu momen pembuka. Nama naik, barang-barang "dijatuhin" ke meja. */
const objects = gsap.utils.toArray('.obj');

if (!reduceMotion) {
  gsap
    .timeline({ defaults: { ease: 'expo.out' } })
    // dua tinta dicetak gantian: biru dulu, pink nyusul dan mendarat agak meleset
    .from('.ink-blue', { yPercent: 100, duration: 1.2 })
    .from('.ink-pink', { yPercent: 100, x: -60, duration: 1.4 }, 0.12)
    .from('.photo', { y: 80, autoAlpha: 0, duration: 1.1 }, 0.25)
    // stiker ditempel: agak gede dulu, terus "nempel" ke kertas
    .from(
      objects,
      {
        y: -40,
        scale: 1.35,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'back.out(2)',
        stagger: { each: 0.07, from: 'random' },
      },
      0.55,
    )
    .from('.hero-meta, .hero-hint', { autoAlpha: 0, duration: 0.8 }, 1.1);
}

/* Barang di meja bisa digeser dan dilempar */
let topZ = 10;
Draggable.create(objects, {
  type: 'x,y',
  bounds: '.hero',
  inertia: !reduceMotion,
  edgeResistance: 0.85,
  onPress() {
    this.target.style.zIndex = ++topZ;
    this.target.classList.add('is-held');
    if (!reduceMotion) gsap.to(this.target, { scale: 1.06, duration: 0.25, ease: 'power3.out' });
  },
  onRelease() {
    this.target.classList.remove('is-held');
    if (!reduceMotion) gsap.to(this.target, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.6)' });
  },
});

/* Stabilo nyoret sekali pas kalimatnya kebaca */
const stabilo = document.querySelector('.stabilo');
if (stabilo) {
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      stabilo.classList.add('is-on');
      io.disconnect();
    },
    { threshold: 0.6 },
  );
  io.observe(stabilo);
}

/* Arsip: kertas berserakan, makin di-scroll makin rapi */
const mm = gsap.matchMedia();
mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
  const cards = gsap.utils.toArray('.card');
  const scatter = [
    { x: 140, y: 160, rotation: -14 },
    { x: -60, y: 260, rotation: 11 },
    { x: 180, y: 120, rotation: 9 },
    { x: -150, y: 220, rotation: -10 },
  ];
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.arsip-grid', start: 'top 92%', end: 'top 30%', scrub: 0.8 },
  });
  cards.forEach((card, i) => {
    tl.from(card, { ...scatter[i % scatter.length], ease: 'power2.out' }, 0);
  });
});

/* Laci: alat-alat jatuh pakai physics pas lacinya kelihatan */
const laci = document.querySelector('[data-laci]');
if (laci && !reduceMotion) {
  const io = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const { default: Matter } = await import('matter-js');
      startDrawer(Matter, laci);
    },
    { threshold: 0.3 },
  );
  io.observe(laci);
}

function startDrawer(Matter, box) {
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;
  const tiles = [...box.querySelectorAll('.tile')];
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
    const y = -h - i * 36;
    return Bodies.rectangle(x, y, w, h, {
      chamfer: { radius: 2 },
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
    mouse.element.removeEventListener('wheel', mouse.mousewheel);
    mouse.element.removeEventListener('touchmove', mouse.mousemove);
    mouse.element.removeEventListener('touchstart', mouse.mousedown);
    mouse.element.removeEventListener('touchend', mouse.mouseup);
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, render: { visible: false } } });
    Composite.add(engine.world, grab);
  }

  gsap.ticker.add(() => {
    Engine.update(engine, 1000 / 60);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const { w, h } = sizes[i];
      tiles[i].style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
    }
  });

  new ResizeObserver(() => {
    W = box.clientWidth;
    H = box.clientHeight;
    Body.setPosition(floor, { x: W / 2, y: H + T / 2 });
    Body.setPosition(right, { x: W + T / 2, y: 0 });
    bodies.forEach((b) => {
      if (b.position.x > W) Body.setPosition(b, { x: W - 40, y: b.position.y });
    });
  }).observe(box);
}
