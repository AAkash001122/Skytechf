import { useEffect, useRef, useState } from 'react';
import { usePalette } from '../theme/PaletteContext';

const CLICKABLE = 'a, button, label, select, summary, [role="button"], [role="radio"], [role="tab"]';
const TEXT_FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"]), textarea, [contenteditable="true"]';

/** The mouse cursor chosen in the admin panel, drawn on a canvas above the page. Mouse devices only. */
export default function CustomCursor() {
  const { cursor, preview, cursorName } = usePalette();
  const style = preview ?? cursor;
  const [mouse, setMouse] = useState(() => window.matchMedia('(pointer: fine)').matches);
  const ref = useRef(null);
  const active = mouse && style !== 'default';

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)');
    const onChange = (e) => setMouse(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    root.dataset.cursor = style;

    const pointer = { x: 0, y: 0, seen: false, hover: false, text: false, down: false };
    const follow = { x: 0, y: 0, size: 0 };
    let trail = [];
    let sparks = [];
    let angle = 0;
    let frame = 0;
    let movedAt = 0;
    let color = '#22d3ee';
    let colorAt = -1000;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };

    const circle = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    };

    const spark = (x, y, speed, size) => {
      const way = Math.random() * Math.PI * 2;
      sparks.push({ x, y, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed, size, life: 1 });
    };

    // Arrow, name badge and sparks of the signature cursor.
    const signature = (now) => {
      sparks = sparks.filter((s) => s.life > 0);
      sparks.forEach((s) => {
        Object.assign(s, { x: s.x + s.vx, y: s.y + s.vy, life: s.life - 0.03 });
        ctx.globalAlpha = Math.max(0, s.life);
        circle(s.x, s.y, s.size * s.life);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (pointer.text) return;

      const clock = calm ? 0 : now;
      const letters = [...cursorName];
      ctx.font = '700 14px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      const widths = letters.map((c) => ctx.measureText(c).width + 0.8);
      const width = widths.reduce((a, b) => a + b, 0) + 38;
      const height = 30;
      const x = follow.x + 18 + width > window.innerWidth ? follow.x - width - 8 : follow.x + 18;
      const y = follow.y + 22 + height > window.innerHeight ? follow.y - height - 10 : follow.y + 22;
      const badge = () => {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, height / 2);
      };

      ctx.save();
      ctx.shadowBlur = 16 + Math.sin(clock / 300) * 6;
      ctx.fillStyle = 'rgba(7, 11, 24, 0.9)';
      badge();
      ctx.fill();
      ctx.lineWidth = pointer.hover ? 2.2 : 1.4;
      ctx.stroke();
      // A band of light sweeping across the badge.
      ctx.shadowBlur = 0;
      ctx.clip();
      const at = x - 40 + ((clock / 1600) % 1) * (width + 80);
      const shine = ctx.createLinearGradient(at - 24, y, at + 24, y + height);
      shine.addColorStop(0, 'rgba(255,255,255,0)');
      shine.addColorStop(0.5, 'rgba(255,255,255,0.28)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine;
      ctx.fillRect(x, y, width, height);
      ctx.restore();

      ctx.fillStyle = color;
      circle(x + 14, y + height / 2, 3 + Math.sin(clock / 220));
      ctx.fill();
      let left = x + 24;
      letters.forEach((letter, i) => {
        const wave = Math.sin(clock / 190 - i * 0.65);
        ctx.fillStyle = wave > 0.55 ? color : '#ffffff';
        ctx.shadowBlur = wave > 0.55 ? 10 : 0;
        ctx.fillText(letter, left, y + height / 2 + 1 + wave * 2);
        left += widths[i];
      });

      // The arrow itself, on top.
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      const scale = pointer.down ? 0.85 : pointer.hover ? 1.2 : 1;
      ctx.scale(scale, scale);
      ctx.beginPath();
      [[0, 0], [0, 19], [5, 14.5], [9, 22], [12.5, 20], [8.8, 13], [15, 12.5]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.shadowBlur = 14;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    };

    const draw = (now) => {
      frame = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!pointer.seen) return;
      // Follows the theme colour, including after the admin changes it.
      if (now - colorAt > 500) {
        color = getComputedStyle(root).getPropertyValue('--color-primary').trim() || color;
        colorAt = now;
      }
      const ease = calm ? 1 : 0.2;
      const size = (pointer.hover ? 1.6 : 1) * (pointer.down ? 0.75 : 1);
      follow.x += (pointer.x - follow.x) * ease;
      follow.y += (pointer.y - follow.y) * ease;
      follow.size += (size - follow.size) * ease;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 1;

      if (style === 'name') {
        signature(now);
      } else if (style === 'ring' && !pointer.text) {
        circle(pointer.x, pointer.y, 4);
        ctx.fill();
        circle(follow.x, follow.y, 17 * follow.size);
        ctx.stroke();
        if (pointer.hover) {
          ctx.globalAlpha = 0.14;
          ctx.fill();
        }
      } else if (style === 'glow') {
        const r = 130 * follow.size;
        const gradient = ctx.createRadialGradient(follow.x, follow.y, 0, follow.x, follow.y, r);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, /^#[0-9a-f]{6}$/i.test(color) ? `${color}00` : 'transparent');
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = gradient;
        circle(follow.x, follow.y, r);
        ctx.fill();
      } else if (style === 'comet') {
        trail.unshift({ x: pointer.x, y: pointer.y });
        trail.length = Math.min(trail.length, calm ? 1 : 22);
        // Each point drifts towards the one ahead, which gives the tail its flow.
        for (let i = 1; i < trail.length; i += 1) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * 0.35;
          trail[i].y += (trail[i - 1].y - trail[i].y) * 0.35;
        }
        trail.forEach((point, i) => {
          const left = 1 - i / trail.length;
          ctx.globalAlpha = left * 0.75;
          circle(point.x, point.y, 6 * left * follow.size);
          ctx.fill();
        });
      } else if (style === 'target' && !pointer.text) {
        if (!calm) angle += pointer.hover ? 0.05 : 0.02;
        const half = 15 * follow.size;
        const arm = 7;
        circle(pointer.x, pointer.y, 2.5);
        ctx.fill();
        ctx.save();
        ctx.translate(follow.x, follow.y);
        ctx.rotate(pointer.hover ? Math.PI / 4 + angle : angle);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx * half, sy * (half - arm));
          ctx.lineTo(sx * half, sy * half);
          ctx.lineTo(sx * (half - arm), sy * half);
          ctx.stroke();
        });
        ctx.restore();
      }
      // Rest once the mouse has been still for a while.
      if (now - movedAt < (style === 'name' ? 8000 : 2500) || sparks.length) wake();
    };

    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!pointer.seen) Object.assign(follow, { x: e.clientX, y: e.clientY, size: 1 });
      Object.assign(pointer, { x: e.clientX, y: e.clientY, seen: true });
      if (style === 'name' && !calm && sparks.length < 40 && Math.random() < 0.35) spark(e.clientX, e.clientY, 0.6, 2.2);
      pointer.hover = Boolean(e.target.closest?.(CLICKABLE));
      pointer.text = Boolean(e.target.closest?.(TEXT_FIELD));
      movedAt = performance.now();
      wake();
    };
    const press = (down) => () => {
      pointer.down = down;
      movedAt = performance.now();
      wake();
    };
    const hold = press(true);
    const onDown = (e) => {
      if (style === 'name' && !calm && e.pointerType !== 'touch') for (let i = 0; i < 18; i += 1) spark(e.clientX, e.clientY, 1.5 + Math.random() * 2.5, 3);
      hold();
    };
    const onUp = press(false);
    const onOut = (e) => {
      if (e.relatedTarget && e.relatedTarget.tagName !== 'IFRAME') return;
      pointer.seen = false;
      trail = [];
      wake();
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('mouseout', onOut);
    return () => {
      cancelAnimationFrame(frame);
      delete root.dataset.cursor;
      window.removeEventListener('resize', resize);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onOut);
    };
  }, [active, style, cursorName]);

  if (!active) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2147483000] h-screen w-screen" />;
}
