import React, { useEffect, useRef } from 'react';

const SPACING = 48;
const BASE_R = 1.2;
const REPEL_RADIUS = 100;
const REPEL_STRENGTH = 5;
const OFF = -9999;

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pointer = { x: OFF, y: OFF };
    let particles = [];
    let animId;
    let w = 0;
    let h = 0;

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = [];
      for (let x = 0; x <= w + SPACING; x += SPACING) {
        for (let y = 0; y <= h + SPACING; y += SPACING) {
          particles.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        }
      }
    };

    const setPointer = (x, y) => { pointer.x = x; pointer.y = y; };
    const onMouse = (e) => setPointer(e.clientX, e.clientY);
    const onTouch = (e) => { const t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); };
    const clear = () => setPointer(OFF, OFF);

    window.addEventListener('mousemove', onMouse);
    window.addEventListener('mouseleave', clear);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', clear);
    window.addEventListener('resize', init);
    init();

    const tick = () => {
      const light = document.body.classList.contains('light');
      const rgb = light ? '37, 99, 235' : '96, 165, 250';
      const base = light ? 0.16 : 0.14;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < REPEL_RADIUS && dist > 0) {
          const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
        p.vx += (p.hx - p.x) * 0.04;
        p.vy += (p.hy - p.y) * 0.04;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const away = Math.hypot(p.x - p.hx, p.y - p.hy);
        const alpha = base + Math.min(away / 40, 1) * 0.3;
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, BASE_R + Math.min(away / 30, 1.5), 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('mouseleave', clear);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', clear);
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: -1 }}
    />
  );
};

export default ParticleBackground;
