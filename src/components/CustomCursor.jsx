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
      sparks.push({ x, y, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed, size, life: 1, bit: Math.random() < 0.5 ? '0' : '1' });
    };

    // The signature cursor: binary particles, a circuit link, and the name typed into a HUD panel like a code tag.
    const signature = (now) => {
      const clock = calm ? 0 : now;
      sparks = sparks.filter((s) => s.life > 0);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 8;
      sparks.forEach((s) => {
        Object.assign(s, { x: s.x + s.vx, y: s.y + s.vy, life: s.life - 0.025 });
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.font = `700 ${8 + s.size * 2}px Consolas, Menlo, monospace`;
        ctx.fillText(s.bit, s.x, s.y);
      });
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
      if (pointer.text) return;

      ctx.font = '700 14px Consolas, Menlo, monospace';
      const full = ctx.measureText(`<${cursorName} />`).width;
      const width = full + 30;
      const height = 36;
      const cut = 9;
      const right = follow.x + 30 + width <= window.innerWidth;
      const x = right ? follow.x + 30 : follow.x - width - 18;
      const y = follow.y + 30 + height <= window.innerHeight ? follow.y + 30 : follow.y - height - 18;

      // Circuit line from the arrow to the panel, with a pulse of data running along it.
      const link = [[pointer.x + 8, pointer.y + 14], [pointer.x + (right ? 18 : -10), y + height / 2], [right ? x : x + width, y + height / 2]];
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      link.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
      ctx.globalAlpha = 1;
      const part = ((clock / 700) % 1) * 2;
      const from = link[Math.floor(part)];
      const to = link[Math.floor(part) + 1];
      circle(from[0] + (to[0] - from[0]) * (part % 1), from[1] + (to[1] - from[1]) * (part % 1), 2.4);
      ctx.fill();
      circle(link[2][0], link[2][1], 2.6);
      ctx.fill();

      // Panel with cut corners.
      const panel = () => {
        ctx.beginPath();
        [[x + cut, y], [x + width, y], [x + width, y + height - cut], [x + width - cut, y + height], [x, y + height], [x, y + cut]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
      };
      ctx.save();
      panel();
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(5, 9, 20, 0.92)';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      // Scan line moving down the panel.
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, y + ((clock / 22) % height), width, 2);
      // Loading bar along the bottom.
      ctx.globalAlpha = 0.9;
      ctx.fillRect(x, y + height - 2, width * (pointer.hover ? 1 : (clock / 2400) % 1), 2);
      ctx.restore();

      // Faint border, then a bright stretch that travels around it.
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.4;
      panel();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([28, 46]);
      ctx.lineDashOffset = -clock / 14;
      ctx.lineWidth = 2;
      panel();
      ctx.stroke();
      ctx.setLineDash([]);

      // The name types itself, stays, then starts again.
      const letters = [...cursorName];
      const step = Math.floor(clock / 110) % (letters.length + 34);
      const shown = calm ? letters.length : Math.min(letters.length, step);
      const typed = letters.slice(0, shown).join('');
      let left = x + 15;
      const write = (text, fill) => {
        ctx.fillStyle = fill;
        ctx.fillText(text, left, y + height / 2);
        left += ctx.measureText(text).width;
      };
      write('<', color);
      write(typed, '#ffffff');
      if (!calm && Math.floor(clock / 400) % 2 === 0) ctx.fillRect(left + 1, y + height / 2 - 8, 2, 16);
      write(' />', color);

      // Rotating dashed reticle and the arrow itself, on top.
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 7]);
      ctx.lineDashOffset = clock / 45;
      ctx.globalAlpha = 0.75;
      circle(pointer.x + 4, pointer.y + 8, pointer.hover ? 21 : 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      const scale = pointer.down ? 0.85 : pointer.hover ? 1.15 : 1;
      ctx.scale(scale, scale);
      ctx.beginPath();
      [[0, 0], [0, 19], [5, 14.5], [9, 22], [12.5, 20], [8.8, 13], [15, 12.5]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;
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
