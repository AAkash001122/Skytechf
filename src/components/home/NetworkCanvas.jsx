import { useEffect, useRef } from 'react';

/** A live network: drifting nodes, links with data packets, and links to the mouse. Pauses when off screen. */
export default function NetworkCanvas({ className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -999, y: -999 };
    let nodes = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let color = '#22d3ee';
    let colorAt = -1000;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(70, Math.round((width * height) / 17000));
      nodes = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28 }));
      if (calm) draw(0);
    };

    const line = (a, b, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };

    function draw(now) {
      if (now - colorAt > 500) {
        color = getComputedStyle(canvas).getPropertyValue('--color-primary').trim() || color;
        colorAt = now;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1;
      nodes.forEach((n, i) => {
        if (!calm) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d > 130) continue;
          line(n, m, (1 - d / 130) * 0.28);
          if (!calm && (i * 7 + j) % 11 === 0) {
            const t = (now / 1600 + i * 0.13) % 1;
            ctx.globalAlpha = 0.9 * (1 - d / 130);
            ctx.fillRect(n.x + (m.x - n.x) * t - 1.5, n.y + (m.y - n.y) * t - 1.5, 3, 3);
          }
        }
        const reach = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (reach < 180) line(n, mouse, (1 - reach / 180) * 0.6);
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(n.x, n.y, i % 9 === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    const loop = (now) => {
      frame = 0;
      draw(now);
      if (visible && !calm) frame = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => Object.assign(mouse, { x: -999, y: -999 });

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const screen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    screen.observe(canvas);
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      screen.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
