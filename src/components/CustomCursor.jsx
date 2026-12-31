import { useEffect, useRef, useState } from 'react';
import { usePalette } from '../theme/PaletteContext';

const CLICKABLE = 'a, button, label, select, summary, [role="button"], [role="radio"], [role="tab"]';
const TEXT_FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"]), textarea, [contenteditable="true"]';

/** The mouse cursor chosen in the admin panel, drawn on a canvas above the page. Mouse devices only. */
export default function CustomCursor() {
  const { cursor, preview, cursorName, cursorTag } = usePalette();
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

    const pointer = { x: 0, y: 0, seen: false, hover: false, text: false, down: false, target: null };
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

    const hexagon = (x, y, r, turn) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = turn + (i * Math.PI) / 3;
        ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
    };

    const spark = (x, y, speed, size) => {
      const way = Math.random() * Math.PI * 2;
      sparks.push({ x, y, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed, size, life: 1, bit: Math.random() < 0.5 ? '0' : '1' });
    };

    // The signature cursor: a compact HUD tag (core, name, live telemetry) that follows a crosshair arrow,
    // locks on to whatever can be clicked and drops a little code rain.
    const lockBox = { x: 0, y: 0, w: 0, h: 0, on: 0 };
    const signature = (now) => {
      const clock = calm ? 0 : now;
      const mono = (size, weight = 700) => `${weight} ${size}px Consolas, Menlo, monospace`;
      const green = '#4ade80';
      sparks = sparks.filter((s) => s.life > 0);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 8;
      sparks.forEach((s) => {
        if (s.ring) {
          s.life -= 0.04;
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          hexagon(s.x, s.y, (1 - s.life) * 34 + 6, 0);
          ctx.stroke();
          return;
        }
        Object.assign(s, { x: s.x + s.vx, y: s.y + s.vy, life: s.life - (s.text ? 0.016 : 0.025) });
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.4));
        ctx.font = mono(s.text ? 10 : 8 + s.size * 2);
        ctx.fillStyle = s.text ? green : color;
        ctx.fillText(s.text ?? s.bit, s.x, s.y);
      });
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';

      // Target lock: four corner brackets close in around the button or link under the mouse.
      const rect = pointer.target?.isConnected ? pointer.target.getBoundingClientRect() : null;
      const lockable = rect && rect.width < 460 && rect.height < 160;
      if (lockable) {
        const goal = { x: rect.left - 5, y: rect.top - 5, w: rect.width + 10, h: rect.height + 10 };
        if (lockBox.on < 0.05) Object.assign(lockBox, { x: goal.x - 14, y: goal.y - 14, w: goal.w + 28, h: goal.h + 28 });
        const ease = calm ? 1 : 0.28;
        ['x', 'y', 'w', 'h'].forEach((k) => { lockBox[k] += (goal[k] - lockBox[k]) * ease; });
      }
      lockBox.on += ((lockable ? 1 : 0) - lockBox.on) * (calm ? 1 : 0.22);
      if (lockBox.on > 0.05) {
        const { x, y, w, h } = lockBox;
        const arm = Math.min(10, h / 3);
        ctx.globalAlpha = lockBox.on;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = color;
        [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]].forEach(([cx, cy, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx + dx * arm, cy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + dy * arm);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      if (pointer.text) return;

      const letters = [...cursorName.toUpperCase()];
      const state = pointer.down ? 'EXEC' : pointer.hover ? 'LINK' : 'READY';
      const coords = `${String(Math.round(pointer.x)).padStart(4, '0')}:${String(Math.round(pointer.y)).padStart(4, '0')}`;
      ctx.font = mono(9.5);
      const nameWidth = ctx.measureText(`${[...cursorName.toUpperCase()].slice(1).join('')}_`).width;
      ctx.font = mono(7, 400);
      const width = Math.ceil(Math.max(nameWidth + 16, ctx.measureText(cursorTag || 'READY 0000:0000').width)) + 30;
      const height = 24;
      const x = follow.x + 15 + width <= window.innerWidth ? follow.x + 15 : follow.x - width - 7;
      const y = follow.y + 21 + height <= window.innerHeight ? follow.y + 21 : follow.y - height - 8;
      // A panel with two cut corners.
      const panel = () => {
        const cut = 6;
        ctx.beginPath();
        [[x + cut, y], [x + width, y], [x + width, y + height - cut], [x + width - cut, y + height], [x, y + height], [x, y + cut]]
          .forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
      };

      // Data link from the arrow to the panel, with a packet running along it.
      const linkX = x > pointer.x ? x + 4 : x + width - 4;
      const linkY = y > pointer.y ? y : y + height;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(pointer.x + 6, pointer.y + 12);
      ctx.lineTo(linkX, linkY);
      ctx.stroke();
      ctx.globalAlpha = 1;
      const run = (clock % 900) / 900;
      ctx.fillStyle = green;
      circle(pointer.x + 6 + (linkX - pointer.x - 6) * run, pointer.y + 12 + (linkY - pointer.y - 12) * run, 1.6);
      ctx.fill();

      ctx.save();
      panel();
      ctx.fillStyle = 'rgba(2, 6, 18, 0.85)';
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      // Scan line sweeping down the panel.
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = color;
      ctx.fillRect(x, y + ((clock % 1600) / 1600) * height, width, 3);
      // Loading bar along the bottom.
      ctx.globalAlpha = 0.95;
      ctx.fillRect(x, y + height - 1.5, width * (pointer.hover ? 1 : (clock % 2200) / 2200), 1.5);
      ctx.restore();

      // Core: a spinning hexagon around the first letter.
      const coreX = x + 12;
      const nameY = y + 8;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      hexagon(coreX, nameY + 0.5, 8, clock / 900);
      ctx.stroke();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = color;
      hexagon(coreX, nameY + 0.5, 5.6 + Math.sin(clock / 240) * 0.7, -clock / 600);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.font = mono(10);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(letters[0] ?? '>', coreX, nameY + 0.5);
      ctx.textAlign = 'left';

      // The name is "decrypted": random symbols settle into letters from left to right.
      const solved = calm ? letters.length : Math.floor((clock % 6000) / 90);
      const noise = '01<>{}[]/#$%&*+=';
      ctx.font = mono(9.5);
      let left = x + 22; // right after the core, so the two read as one word
      letters.slice(1).forEach((letter, i) => {
        const done = i < solved || letter === ' ';
        ctx.fillStyle = done ? '#ffffff' : green;
        ctx.fillText(done ? letter : noise[Math.floor(clock / 60 + i * 7) % noise.length], left, y + 8);
        left += ctx.measureText(letter).width;
      });
      if (Math.floor(clock / 450) % 2 === 0) {
        ctx.fillStyle = color;
        ctx.fillRect(left + 1, y + 11.5, 4, 1.2);
      }

      // Second line: the admin's own text, or the live state and position when that is left empty.
      ctx.font = mono(7, 400);
      if (cursorTag) {
        ctx.fillStyle = pointer.hover ? color : green;
        ctx.fillText(cursorTag, x + 24, y + 17.5);
      } else {
        ctx.fillStyle = state === 'READY' ? green : color;
        ctx.fillText(state, x + 24, y + 17.5);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.95)';
        ctx.fillText(coords, x + 24 + ctx.measureText(`${state} `).width, y + 17.5);
      }

      // Live signal bars, like a connected device.
      for (let i = 0; i < 4; i += 1) {
        const level = 2 + ((Math.sin(clock / 170 + i * 1.7) + 1) / 2) * 5;
        ctx.fillStyle = i === 3 ? color : green;
        ctx.fillRect(x + width - 17 + i * 3, y + 11 - level, 2, level);
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.45;
      panel();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([26, 60]);
      ctx.lineDashOffset = -clock / 11;
      ctx.lineWidth = 1.5;
      panel();
      ctx.stroke();
      ctx.setLineDash([]);

      // Crosshair ticks, rotating ring and the arrow, on top.
      const cx = pointer.x + 3;
      const cy = pointer.y + 6;
      const r = pointer.hover ? 12 : 9.5;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.65;
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = clock / 40;
      circle(cx, cy, r);
      ctx.stroke();
      ctx.setLineDash([]);
      [[0, -1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * (r + 1), cy + dy * (r + 1));
        ctx.lineTo(cx + dx * (r + 5), cy + dy * (r + 5));
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      const scale = (pointer.down ? 0.85 : pointer.hover ? 1.15 : 1) * 0.74;
      ctx.scale(scale, scale);
      ctx.beginPath();
      [[0, 0], [0, 19], [5, 14.5], [9, 22], [12.5, 20], [8.8, 13], [15, 12.5]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.shadowColor = color;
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
      if (style === 'name' && !calm && sparks.length < 14 && Math.random() < 0.2) sparks.push({ x: e.clientX - 8 + Math.random() * 16, y: e.clientY + 4, vx: 0, vy: 0.8 + Math.random(), size: 0.6, life: 0.55, bit: '01{}<>;/='[Math.floor(Math.random() * 9)] });
      pointer.target = e.target.closest?.(CLICKABLE) ?? null;
      pointer.hover = Boolean(pointer.target);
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
      if (style === 'name' && !calm && e.pointerType !== 'touch') for (let i = 0; i < 8; i += 1) spark(e.clientX, e.clientY, 1 + Math.random() * 1.8, 1.4);
      if (style === 'name' && !calm && e.pointerType !== 'touch') sparks.push({ x: e.clientX, y: e.clientY - 18, vx: 0, vy: -0.9, size: 0, life: 1, text: '✓ ok' });
      if (style === 'name' && !calm && e.pointerType !== 'touch') sparks.push({ ring: true, x: e.clientX, y: e.clientY, life: 1 });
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
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('mouseout', onOut);
    return () => {
      cancelAnimationFrame(frame);
      delete root.dataset.cursor;
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onOut);
    };
  }, [active, style, cursorName, cursorTag]);

  if (!active) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2147483000] h-screen w-screen" />;
}
