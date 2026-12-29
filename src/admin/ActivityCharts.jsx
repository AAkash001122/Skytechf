import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';

/** Number that counts up to its new value. */
export function CountUp({ value, format = String }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return undefined;
    }
    const controls = animate(shown, value, { duration: 0.9, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [value, reduce]); // `shown` is only the starting point, so it is left out on purpose
  return format(shown);
}

/** Smooth area chart with a hover read-out. */
export function AreaChart({ data, label }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 220;
  const pad = 12;
  const max = Math.max(3, ...data.map((d) => d.count));
  const x = (i) => pad + (i * (W - pad * 2)) / Math.max(1, data.length - 1);
  const y = (v) => H - pad - (v / max) * (H - pad * 3);
  const line = data.map((d, i) => {
    if (!i) return `M ${x(0)} ${y(d.count)}`;
    const mid = (x(i - 1) + x(i)) / 2;
    return `C ${mid} ${y(data[i - 1].count)}, ${mid} ${y(d.count)}, ${x(i)} ${y(d.count)}`;
  }).join(' ');
  const key = data.map((d) => d.count).join();
  const point = hover === null ? null : data[hover];
  const every = Math.ceil(data.length / 7);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Visitors over time" className="h-auto w-full" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="va-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.45 }} />
            <stop offset="1" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => <line key={t} x1={pad} x2={W - pad} y1={y(max * t)} y2={y(max * t)} style={{ stroke: 'var(--color-line)' }} strokeDasharray="3 6" />)}
        <motion.path key={`a${key}`} d={`${line} L ${x(data.length - 1)} ${H - pad} L ${x(0)} ${H - pad} Z`} fill="url(#va-fill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} />
        <motion.path key={`l${key}`} d={line} fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--color-primary)' }} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'easeInOut' }} />
        {point && <line x1={x(hover)} x2={x(hover)} y1={pad} y2={H - pad} style={{ stroke: 'var(--color-primary)' }} strokeOpacity="0.4" />}
        {point && <circle cx={x(hover)} cy={y(point.count)} r="6" style={{ fill: 'var(--color-primary)', stroke: 'var(--color-surface)' }} strokeWidth="3" />}
        {data.map((d, i) => <rect key={d.label} x={x(i) - (W / data.length) / 2} y="0" width={W / data.length} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />)}
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-muted">
        {data.filter((_, i) => i % every === 0).map((d) => <span key={d.label}>{label(d.label)}</span>)}
      </div>
      {point && (
        <div className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-1.5 text-xs shadow-xl" style={{ left: `${Math.min(92, Math.max(8, (x(hover) / W) * 100))}%` }}>
          <span className="text-muted">{label(point.label)}</span> <strong>{point.count}</strong> visitors
        </div>
      )}
    </div>
  );
}

/** 24 bars showing the busiest hours. */
export function HourBars({ hours }) {
  const max = Math.max(1, ...hours);
  return (
    <>
      <div className="flex h-28 items-end gap-1">
        {hours.map((v, h) => (
          <motion.span
            key={h}
            title={`${h}:00 - ${v} visits`}
            className="flex-1 rounded-t bg-primary"
            style={{ opacity: v ? 0.35 + 0.65 * (v / max) : 0.15 }}
            initial={{ height: 0 }}
            animate={{ height: `${Math.max(4, (v / max) * 100)}%` }}
            transition={{ delay: h * 0.02, type: 'spring', stiffness: 120, damping: 16 }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted"><span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>11 pm</span></div>
    </>
  );
}
