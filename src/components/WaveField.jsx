import { useEffect, useRef } from 'react';

// Ribbons of thin lines: where each sits (share of the screen height), how tall it swings and how fast it drifts.
const RIBBONS = [
  { at: 0.16, swing: 0.085, length: 1.15, speed: 0.11, spread: 7, from: '--color-success', to: '--color-primary' },
  { at: 0.52, swing: 0.12, length: 0.85, speed: -0.08, spread: 10, from: '--color-primary', to: '--color-blue' },
  { at: 0.82, swing: 0.1, length: 1.3, speed: 0.14, spread: 9, from: '--color-blue', to: '--color-primary' },
];

// The same "random" every time, so the stars do not jump when the window changes size.
const noise = (n) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Flowing waves behind the whole page: ribbons of light, twinkling points and data packets riding the lines.
 * One canvas only, drawn smaller and slower on phones so scrolling stays light.
 */
export default function WaveField({ lite = false, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lines = lite ? 6 : 12;
    const step = lite ? 22 : 14;
    const pause = 1000 / (lite ? 24 : 40);
    const stars = Array.from({ length: lite ? 22 : 60 }, (_, i) => ({ x: noise(i + 1), y: noise(i + 101), r: 0.6 + noise(i + 201) * 1.3, beat: 600 + noise(i + 301) * 1400 }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let colors = {};
    let colorAt = -1000;

    const readColors = () => {
      const style = getComputedStyle(document.documentElement);
      colors = Object.fromEntries(['--color-success', '--color-primary', '--color-blue', '--color-primary-text'].map((name) => [name, style.getPropertyValue(name).trim() || '#22d3ee']));
    };

    // Height of one line of a ribbon at a point across the screen.
    const waveY = (ribbon, line, x, time) => {
      const t = (x / width) * Math.PI * 2 * ribbon.length;
      const drift = time * ribbon.speed;
      const offset = line - lines / 2;
      // The lines fan out and pinch together again, which gives the ribbon its twist.
      const twist = Math.sin(t * 0.55 + drift * 0.7) * ribbon.spread;
      return height * ribbon.at
        + Math.sin(t + drift + line * 0.05) * height * ribbon.swing
        + Math.sin(t * 2.1 - drift * 1.3) * height * ribbon.swing * 0.25
        + offset * twist * (lite ? 1.5 : 1);
    };

    const draw = (now) => {
      if (now - colorAt > 700) {
        readColors();
        colorAt = now;
      }
      const time = calm ? 0 : now / 1000;
      ctx.clearRect(0, 0, width, height);

      RIBBONS.forEach((ribbon, r) => {
        const paint = ctx.createLinearGradient(0, 0, width, 0);
        paint.addColorStop(0, colors[ribbon.from]);
        paint.addColorStop(0.55, colors[ribbon.to]);
        paint.addColorStop(1, colors[ribbon.from]);
        ctx.strokeStyle = paint;
        ctx.lineWidth = 1;
        for (let i = 0; i < lines; i += 1) {
          ctx.globalAlpha = 0.16 + (1 - Math.abs(i - lines / 2) / (lines / 2)) * 0.38;
          ctx.beginPath();
          for (let x = -step; x <= width + step; x += step) {
            ctx[x < 0 ? 'moveTo' : 'lineTo'](x, waveY(ribbon, i, x, time));
          }
          ctx.stroke();
        }

        if (calm) return;
        // Data packets: a bright head with a short tail running along one line of the ribbon.
        const packets = lite ? 1 : 3;
        for (let p = 0; p < packets; p += 1) {
          const line = Math.floor(noise(r * 10 + p + 7) * lines);
          const way = Math.sign(ribbon.speed);
          const run = (time * (0.05 + noise(r * 10 + p) * 0.06) + noise(r * 10 + p + 3)) % 1;
          const head = (way > 0 ? run : 1 - run) * (width + 200) - 100;
          ctx.strokeStyle = colors['--color-primary-text'];
          ctx.lineWidth = 2;
          for (let k = 0; k < 8; k += 1) {
            const a = head - way * k * 9;
            const b = head - way * (k + 1) * 9;
            ctx.globalAlpha = 0.8 * (1 - k / 8);
            ctx.beginPath();
            ctx.moveTo(a, waveY(ribbon, line, a, time));
            ctx.lineTo(b, waveY(ribbon, line, b, time));
            ctx.stroke();
          }
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = colors['--color-primary-text'];
          ctx.fillRect(head - 2, waveY(ribbon, line, head, time) - 2, 4, 4);
        }
      });

      ctx.fillStyle = colors['--color-primary-text'];
      stars.forEach((s) => {
        ctx.globalAlpha = 0.25 + (calm ? 0.2 : (Math.sin(now / s.beat + s.x * 20) + 1) * 0.28);
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (now - last < pause) return;
      last = now;
      draw(now);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      // A phone's address bar sliding away changes the height constantly: only redo the canvas for real changes.
      if (box.width === width && Math.abs(box.height - height) < 120) return;
      width = box.width;
      height = box.height;
      const ratio = lite ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    resize();
    window.addEventListener('resize', resize);
    if (!calm) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [lite]);

  return <canvas ref={ref} aria-hidden="true" data-waves className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
