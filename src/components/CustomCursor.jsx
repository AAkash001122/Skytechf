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

    // The signature cursor: a small terminal window that follows the arrow, with code rain behind it.
    const signature = (now) => {
      const clock = calm ? 0 : now;
      const mono = (size, weight = 700) => `${weight} ${size}px Consolas, Menlo, monospace`;
      sparks = sparks.filter((s) => s.life > 0);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 8;
      sparks.forEach((s) => {
        Object.assign(s, { x: s.x + s.vx, y: s.y + s.vy, life: s.life - (s.text ? 0.016 : 0.025) });
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.4));
        ctx.font = mono(s.text ? 13 : 8 + s.size * 2);
        ctx.fillStyle = s.text ? '#4ade80' : color;
        ctx.fillText(s.text ?? s.bit, s.x, s.y);
      });
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
      if (pointer.text) return;

      const letters = [...cursorName];
      const user = (cursorName.split(' ')[0] || 'dev').toLowerCase();
      ctx.font = mono(15);
      const width = Math.max(188, ctx.measureText(`> ${cursorName}_`).width + 30);
      const height = 66;
      const x = follow.x + 28 + width <= window.innerWidth ? follow.x + 28 : follow.x - width - 16;
      const y = follow.y + 28 + height <= window.innerHeight ? follow.y + 28 : follow.y - height - 16;
      const frameBox = () => {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, 7);
      };

      ctx.save();
      frameBox();
      ctx.fillStyle = 'rgba(3, 7, 18, 0.93)';
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      // Title bar with window buttons.
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.fillRect(x, y, width, 18);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((dot, i) => {
        ctx.fillStyle = dot;
        circle(x + 10 + i * 9, y + 9, 2.8);
        ctx.fill();
      });
      ctx.font = mono(9, 400);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${user}@skytech: ~`, x + 40, y + 9.5);
      // Scan line.
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(x, y + 18 + ((clock / 26) % (height - 18)), width, 2);
      ctx.globalAlpha = 1;

      // The name is "decrypted": random symbols settle into letters from left to right.
      const cycle = clock % 6000;
      const solved = calm ? letters.length : Math.floor(cycle / 90);
      const noise = '01<>{}[]/#$%&*+=';
      let left = x + 11;
      ctx.font = mono(15);
      ctx.fillStyle = color;
      ctx.fillText('>', left, y + 33);
      left += ctx.measureText('> ').width;
      letters.forEach((letter, i) => {
        const done = i < solved || letter === ' ';
        const shown = done ? letter : noise[Math.floor(clock / 60 + i * 7) % noise.length];
        ctx.fillStyle = done ? '#ffffff' : '#4ade80';
        ctx.fillText(shown, left, y + 33);
        left += ctx.measureText(letter).width;
      });
      if (Math.floor(clock / 450) % 2 === 0) {
        ctx.fillStyle = color;
        ctx.fillRect(left + 2, y + 39, 8, 2);
      }

      // A command running underneath, and the live pointer position.
      const commands = ['npm run build', 'git push origin', 'docker up -d', 'ssh deploy@sky'];
      const turn = Math.floor(clock / 2200) % commands.length;
      const progress = (clock % 2200) / 2200;
      ctx.font = mono(9, 400);
      ctx.fillStyle = '#4ade80';
      ctx.fillText(pointer.hover ? '$ click() ready' : `$ ${commands[turn]} ${progress > 0.7 ? '✓' : '.'.repeat(1 + (Math.floor(clock / 200) % 3))}`, x + 11, y + 51);
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(pointer.x)},${Math.round(pointer.y)}`, x + width - 9, y + 51);
      ctx.textAlign = 'left';
      ctx.fillStyle = color;
      ctx.fillRect(x, y + height - 3, width * (pointer.hover ? 1 : progress), 3);
      ctx.restore();

      // Border with a bright stretch travelling around it.
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.45;
      frameBox();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.setLineDash([36, 74]);
      ctx.lineDashOffset = -clock / 12;
      frameBox();
      ctx.stroke();

      // Rotating reticle and the arrow, on top.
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
      ctx.fillStyle = color;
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
      if (style === 'name' && !calm && sparks.length < 46 && Math.random() < 0.45) sparks.push({ x: e.clientX - 14 + Math.random() * 28, y: e.clientY + 6, vx: 0, vy: 1 + Math.random() * 1.6, size: 1.6, life: 0.85, bit: '01{}<>;/='[Math.floor(Math.random() * 9)] });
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
      if (style === 'name' && !calm && e.pointerType !== 'touch') sparks.push({ x: e.clientX, y: e.clientY - 18, vx: 0, vy: -0.9, size: 0, life: 1, text: '✓ deployed' });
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
