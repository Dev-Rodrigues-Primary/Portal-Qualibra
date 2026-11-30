import React, { useEffect, useRef } from 'react';

export function AmbientCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let width = 0;
    let height = 0;
    let frame = null;
    let previousTime = 0;
    let particles = [];

    const mouse = {
      x: -10000,
      y: -10000
    };

    const colors = [
      '#d97706',
      '#dc2626',
      '#9333ea',
      '#2563eb',
      '#0891b2',
      '#16a34a'
    ];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(
        72,
        Math.max(18, Math.floor(width * height / 23000))
      );

      particles = Array.from(
        { length: count },
        (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: 1 + Math.random() * 1.9,
          color: colors[i % colors.length]
        })
      );
    };

    const pointerMove = event => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    const pointerLeave = () => {
      mouse.x = -10000;
      mouse.y = -10000;
    };

    const render = time => {
      frame = null;

      if (document.hidden || reducedMotion.matches) {
        return;
      }

      const delta = previousTime
        ? Math.min((time - previousTime) / 16.67, 2)
        : 1;

      previousTime = time;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distance = Math.hypot(dx, dy);

        if (distance > 0.01 && distance < 145) {
          const force = (1 - distance / 145) * 0.22;

          p.vx += dx / distance * force;
          p.vy += dy / distance * force;
        }

        p.vx *= 0.99;
        p.vy *= 0.99;

        p.vx += (Math.random() - 0.5) * 0.028;
        p.vy += (Math.random() - 0.5) * 0.028;

        p.vx = Math.max(-1.6, Math.min(1.6, p.vx));
        p.vy = Math.max(-1.6, Math.min(1.6, p.vy));

        p.x += p.vx * delta;
        p.y += p.vy * delta;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.globalAlpha = 0.28;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);

          if (distance < 110) {
            ctx.globalAlpha = (1 - distance / 110) * 0.11;
            ctx.strokeStyle = a.color;
            ctx.lineWidth = 0.7;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(render);
    };

    const synchronize = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }

      previousTime = 0;

      if (document.hidden || reducedMotion.matches) {
        ctx.clearRect(0, 0, width, height);
      } else {
        frame = requestAnimationFrame(render);
      }
    };

    resize();
    synchronize();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', pointerMove, {
      passive: true
    });
    window.addEventListener('blur', pointerLeave);

    document.documentElement.addEventListener(
      'pointerleave',
      pointerLeave
    );

    document.addEventListener(
      'visibilitychange',
      synchronize
    );

    reducedMotion.addEventListener('change', synchronize);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);

      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', pointerMove);
      window.removeEventListener('blur', pointerLeave);

      document.documentElement.removeEventListener(
        'pointerleave',
        pointerLeave
      );

      document.removeEventListener(
        'visibilitychange',
        synchronize
      );

      reducedMotion.removeEventListener(
        'change',
        synchronize
      );
    };
  }, []);

  return (
    <canvas
      id="bg-canvas"
      ref={canvasRef}
      className="qp-canvas fixed inset-0 pointer-events-none z-0 no-print"
      aria-hidden="true"
    />
  );
}