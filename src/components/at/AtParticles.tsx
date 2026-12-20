import { useEffect, useRef } from 'react';

/**
 * A large living 3D particle sculpture that follows the visitor through the page.
 * It morphs into a new form per section, reacts to the pointer (repel + tilt),
 * bursts on click and scatters with scroll speed. Reduced-motion: a still frame.
 */
const SECTIONS = ['at-top', 'work', 'showreel', 'about', 'expertise', 'contact'];
const N = 1600;

type P = [number, number, number];

function sphere(): P[] {
  return Array.from({ length: N }, (_, i) => {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996;
    return [Math.cos(t) * r, y, Math.sin(t) * r];
  });
}
function aperture(): P[] {
  return Array.from({ length: N }, (_, i) => {
    const blade = i % 7, t = (i / N) * Math.PI * 2 * 7, rr = 0.45 + ((i * 37) % 100) / 180;
    const a = t + blade * 0.9;
    return [Math.cos(a) * rr, Math.sin(a) * rr, (blade - 3) * 0.04];
  });
}
function filmHelix(): P[] {
  return Array.from({ length: N }, (_, i) => {
    const t = (i / N) * Math.PI * 6, side = i % 2 ? 1 : -1, w = 0.28 * side;
    return [Math.cos(t) * (0.7 + w * 0.3), (i / N) * 2.2 - 1.1, Math.sin(t) * (0.7 + w * 0.3)];
  });
}
function torus(): P[] {
  return Array.from({ length: N }, (_, i) => {
    const u = (i / N) * Math.PI * 2 * 40, v = (i / N) * Math.PI * 2;
    return [(0.75 + 0.28 * Math.cos(u)) * Math.cos(v), 0.28 * Math.sin(u), (0.75 + 0.28 * Math.cos(u)) * Math.sin(v)];
  });
}
function cube(): P[] {
  const s = Math.ceil(Math.cbrt(N));
  return Array.from({ length: N }, (_, i) => [((i % s) / (s - 1)) * 1.4 - 0.7, ((Math.floor(i / s) % s) / (s - 1)) * 1.4 - 0.7, (Math.floor(i / (s * s)) / (s - 1)) * 1.4 - 0.7]);
}
function word(): P[] {
  const c = document.createElement('canvas'); c.width = 260; c.height = 140;
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.font = 'bold 120px Georgia, serif'; x.textBaseline = 'middle'; x.fillText('at.', 20, 72);
  const d = x.getImageData(0, 0, 260, 140).data, pts: P[] = [];
  for (let yy = 0; yy < 140; yy += 2) for (let xx = 0; xx < 260; xx += 2) if (d[(yy * 260 + xx) * 4 + 3] > 128) pts.push([(xx - 130) / 110, (yy - 70) / 110, 0]);
  return Array.from({ length: N }, (_, i) => { const p = pts[(i * 7919) % pts.length]; return [p[0], p[1], (((i * 13) % 20) - 10) / 120]; });
}

export function AtParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!; const ctx = canvas.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shapes = [sphere(), aperture(), filmHelix(), word(), cube(), torus()];
    const pos = shapes[0].map((p) => [...p] as P), vel = pos.map(() => [0, 0, 0] as P);
    let target = 0, w = 0, h = 0, dpr = 1, raf = 0, rotY = 0, rotX = 0.3, tiltX = 0, tiltY = 0;
    let mx = -9999, my = -9999, lastScroll = window.scrollY, burst = 0;

    const resize = () => { dpr = Math.min(window.devicePixelRatio, 2); w = window.innerWidth; h = window.innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) target = Math.max(0, SECTIONS.indexOf(e.target.id)); }), { rootMargin: '-45% 0px -45% 0px' });
    SECTIONS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; tiltY = (e.clientX / w - 0.5) * 1.2; tiltX = (e.clientY / h - 0.5) * 0.8; };
    const onDown = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; burst = 1; };
    window.addEventListener('resize', resize); window.addEventListener('pointermove', onMove); window.addEventListener('pointerdown', onDown);

    const frame = () => {
      const mobile = w < 768, scale = Math.min(w, h) * (mobile ? 0.36 : 0.3);
      const cx = mobile ? w * 0.5 : w * 0.72, cy = h * 0.5;
      const sv = Math.min(Math.abs(window.scrollY - lastScroll) / 40, 3); lastScroll = window.scrollY;
      rotY += 0.003 + sv * 0.01; rotX += (tiltX + 0.25 - rotX) * 0.04;
      const ry = rotY + tiltY, cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rotX), sX = Math.sin(rotX);
      const goal = shapes[target];
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const p = pos[i], v = vel[i], g = goal[i];
        for (let k = 0; k < 3; k++) { v[k] += (g[k] - p[k]) * 0.012 + (Math.random() - 0.5) * 0.002 * (1 + sv * 4); v[k] *= 0.88; p[k] += v[k]; }
        let x = p[0] * cY - p[2] * sY, z = p[0] * sY + p[2] * cY; const y = p[1] * cX - z * sX; z = p[1] * sX + z * cX;
        const persp = 2.4 / (2.4 + z), sx = cx + x * scale * persp, sy = cy + y * scale * persp;
        const dx = sx - mx, dy = sy - my, d2 = dx * dx + dy * dy, R = 120 + burst * 260;
        if (d2 < R * R) { const f = (1 - Math.sqrt(d2) / R) * (0.02 + burst * 0.12); v[0] += (dx / scale) * f * cY; v[1] += (dy / scale) * f; }
        const depth = (1 - z) * 0.5, near = d2 < 160 * 160;
        ctx.fillStyle = near || i % 9 === 0 ? `rgba(212,68,116,${0.5 + depth * 0.5})` : `rgba(255,255,255,${0.15 + depth * 0.55})`;
        const s = (near ? 2.4 : 1.4) * persp; ctx.fillRect(sx, sy, s, s);
      }
      burst *= 0.9;
      if (!reduced) raf = requestAnimationFrame(frame);
    };
    if (reduced) { for (let i = 0; i < N; i++) pos[i] = [...shapes[0][i]] as P; }
    frame();
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onDown); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] opacity-80 mix-blend-screen max-md:opacity-50" />;
}
