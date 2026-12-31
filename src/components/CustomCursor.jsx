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

    // The signature cursor: a light trail and precision reticle around a sleek arrow, with a glass name plate
    // (microchip badge, name, the admin's own line). It locks on to whatever can be clicked.
    const lockBox = { x: 0, y: 0, w: 0, h: 0, on: 0 };
    let wake3d = [];
    const rounded = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };
    // A ring of light that runs around whatever it strokes (plain colour where conic gradients are missing).
    const sheen = (x, y, turn) => {
      if (!ctx.createConicGradient) return color;
      const g = ctx.createConicGradient(turn, x, y);
      [[0, color], [0.18, '#ffffff'], [0.34, color], [0.55, '#3b82f6'], [0.7, 'rgba(59,130,246,0.15)'], [0.88, 'rgba(59,130,246,0.15)'], [1, color]].forEach(([at, c]) => g.addColorStop(at, c));
      return g;
    };

    const signature = (now) => {
      const clock = calm ? 0 : now;
      const green = '#4ade80';
      ctx.shadowBlur = 0;
      ctx.lineCap = 'round';

      // Light trail behind the pointer.
      if (!calm) {
        wake3d.unshift({ x: pointer.x, y: pointer.y });
        wake3d.length = Math.min(wake3d.length, 14);
        for (let i = 1; i < wake3d.length; i += 1) {
          wake3d[i].x += (wake3d[i - 1].x - wake3d[i].x) * 0.45;
          wake3d[i].y += (wake3d[i - 1].y - wake3d[i].y) * 0.45;
          const left = 1 - i / wake3d.length;
          ctx.globalAlpha = left * 0.6;
          ctx.strokeStyle = color;
          ctx.lineWidth = 0.5 + left * 3;
          ctx.beginPath();
          ctx.moveTo(wake3d[i - 1].x, wake3d[i - 1].y);
          ctx.lineTo(wake3d[i].x, wake3d[i].y);
          ctx.stroke();
        }
      }

      // Click: a shock ring with circuit traces shooting out of it.
      sparks = sparks.filter((k) => k.life > 0);
      sparks.forEach((k) => {
        k.life -= 0.035;
        const out = 1 - k.life;
        ctx.globalAlpha = Math.max(0, k.life);
        ctx.strokeStyle = color;
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        circle(k.x, k.y, 8 + out * 30);
        ctx.stroke();
        for (let i = 0; i < 6; i += 1) {
          const a = (i * Math.PI) / 3 + Math.PI / 6;
          const near = 10 + out * 22;
          const far = near + 9;
          const ex = k.x + Math.cos(a) * far;
          const ey = k.y + Math.sin(a) * far;
          ctx.beginPath();
          ctx.moveTo(k.x + Math.cos(a) * near, k.y + Math.sin(a) * near);
          ctx.lineTo(ex, ey);
          ctx.lineTo(ex + (Math.cos(a) > 0 ? 6 : -6), ey);
          ctx.stroke();
          circle(ex + (Math.cos(a) > 0 ? 6 : -6), ey, 1.6);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;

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
        const arm = Math.min(12, h / 3);
        ctx.globalAlpha = lockBox.on;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]].forEach(([cx, cy, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx + dx * arm, cy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + dy * arm);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      if (pointer.text) return;

      // Reticle: two arcs turning against each other, with four compass dots.
      const r = (pointer.hover ? 21 : 15) * (pointer.down ? 0.75 : 1);
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      [0, Math.PI].forEach((start) => {
        ctx.beginPath();
        ctx.arc(follow.x, follow.y, r, start + clock / 520, start + clock / 520 + Math.PI * 0.55);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([2, 5]);
      ctx.lineDashOffset = clock / 60;
      circle(follow.x, follow.y, r + 5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = pointer.hover ? 0.16 : 0;
      ctx.fillStyle = color;
      circle(follow.x, follow.y, r);
      ctx.fill();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i += 1) {
        const a = -clock / 900 + (i * Math.PI) / 2;
        ctx.fillStyle = i === 0 ? green : '#ffffff';
        circle(follow.x + Math.cos(a) * (r + 5), follow.y + Math.sin(a) * (r + 5), 1.4);
        ctx.fill();
      }

      // Name plate.
      const letters = [...cursorName.toUpperCase()];
      const rest = letters.slice(1);
      const state = pointer.down ? 'RUN' : pointer.hover ? 'SELECT' : 'ONLINE';
      const second = cursorTag || `${state}  ${Math.round(pointer.x)} : ${Math.round(pointer.y)}`;
      const nameFont = '800 12.5px "Segoe UI", system-ui, sans-serif';
      const lineFont = '600 8px Consolas, Menlo, monospace';
      const gap = 1.6;
      ctx.font = nameFont;
      const nameWidth = rest.reduce((sum, c) => sum + ctx.measureText(c).width + gap, 0);
      ctx.font = lineFont;
      const width = Math.ceil(Math.max(nameWidth, ctx.measureText(second).width)) + 52;
      const height = 34;
      const x = follow.x + 20 + width <= window.innerWidth ? follow.x + 20 : follow.x - width - 14;
      const y = follow.y + 22 + height <= window.innerHeight ? follow.y + 22 : follow.y - height - 16;

      const glass = ctx.createLinearGradient(x, y, x + width, y + height);
      glass.addColorStop(0, 'rgba(10, 18, 40, 0.95)');
      glass.addColorStop(1, 'rgba(2, 6, 18, 0.92)');
      ctx.save();
      rounded(x, y, width, height, 10);
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;
      ctx.fillStyle = glass;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      // A glint of light passing over the glass.
      const glintAt = x - 40 + ((clock % 2800) / 2800) * (width + 80);
      const glint = ctx.createLinearGradient(glintAt - 18, 0, glintAt + 18, 0);
      glint.addColorStop(0, 'rgba(255,255,255,0)');
      glint.addColorStop(0.5, 'rgba(255,255,255,0.14)');
      glint.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glint;
      ctx.fillRect(x, y, width, height);
      ctx.restore();
      rounded(x + 0.5, y + 0.5, width - 1, height - 1, 10);
      ctx.strokeStyle = sheen(x + width / 2, y + height / 2, clock / 420);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Microchip badge holding the first letter, pins and all.
      const chip = { x: x + 9, y: y + 7, s: 20 };
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.85;
      [5, 10, 15].forEach((o) => {
        [[chip.x + o, chip.y, 0, -3], [chip.x + o, chip.y + chip.s, 0, 3], [chip.x, chip.y + o, -3, 0], [chip.x + chip.s, chip.y + o, 3, 0]].forEach(([px, py, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + dx, py + dy);
          ctx.stroke();
        });
      });
      ctx.globalAlpha = 1;
      const core = ctx.createLinearGradient(chip.x, chip.y, chip.x + chip.s, chip.y + chip.s);
      core.addColorStop(0, color);
      core.addColorStop(1, '#2563eb');
      rounded(chip.x, chip.y, chip.s, chip.s, 5);
      ctx.fillStyle = core;
      ctx.fill();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = nameFont;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(letters[0] ?? '>', chip.x + chip.s / 2, chip.y + chip.s / 2 + 0.5);
      ctx.textAlign = 'left';

      // The rest of the name, with a band of colour flowing through the letters.
      const flow = ctx.createLinearGradient(x + 34, 0, x + 34 + nameWidth, 0);
      const peak = (clock % 2400) / 2400;
      flow.addColorStop(0, '#ffffff');
      flow.addColorStop(Math.max(0.01, Math.min(0.99, peak)), color);
      flow.addColorStop(1, '#ffffff');
      ctx.fillStyle = flow;
      let at = x + 35;
      rest.forEach((c) => {
        ctx.fillText(c, at, y + 12.5);
        at += ctx.measureText(c).width + gap;
      });
      ctx.font = lineFont;
      ctx.fillStyle = pointer.hover ? color : green;
      ctx.fillText(second, x + 35, y + 25);
      ctx.fillStyle = green;
      ctx.globalAlpha = 0.55 + Math.sin(clock / 260) * 0.45;
      circle(x + width - 9, y + 9, 2.2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // A signature stroke that writes itself under the plate, again and again.
      const written = calm ? 1 : Math.min(1, (clock % 3600) / 1500);
      const ink = ctx.createLinearGradient(x, 0, x + width, 0);
      ink.addColorStop(0, 'rgba(255,255,255,0)');
      ink.addColorStop(0.5, color);
      ink.addColorStop(1, '#ffffff');
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 40 * written; i += 1) {
        const t = i / 40;
        const px = x + 8 + (width - 16) * t;
        const py = y + height + 5 + Math.sin(t * Math.PI * 3) * 2.6 * (1 - t * 0.6);
        ctx[i ? 'lineTo' : 'moveTo'](px, py);
      }
      ctx.stroke();

      // Two satellites circling the reticle, each with a short tail.
      for (let k = 0; k < 2; k += 1) {
        const lead = clock / 380 + k * Math.PI;
        for (let i = 0; i < 6; i += 1) {
          ctx.globalAlpha = 1 - i / 6;
          ctx.fillStyle = k ? green : color;
          circle(follow.x + Math.cos(lead - i * 0.13) * (r + 10), follow.y + Math.sin(lead - i * 0.13) * (r + 10), 2 - i * 0.25);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // The arrow, on top of everything.
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      const scale = (pointer.down ? 0.85 : pointer.hover ? 1.12 : 1) * 0.92;
      ctx.scale(scale, scale);
      ctx.beginPath();
      [[0, 0], [0, 20], [5.2, 15], [15, 14]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      const metal = ctx.createLinearGradient(0, 0, 10, 18);
      metal.addColorStop(0, '#ffffff');
      metal.addColorStop(0.45, color);
      metal.addColorStop(1, '#1d4ed8');
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = metal;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1.3;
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
      if (style === 'name' && !calm && e.pointerType !== 'touch') sparks.push({ x: e.clientX, y: e.clientY, life: 1 });
      hold();
    };
    const onUp = press(false);
    const onOut = (e) => {
      if (e.relatedTarget && e.relatedTarget.tagName !== 'IFRAME') return;
      pointer.seen = false;
      trail = [];
      wake3d = [];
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
