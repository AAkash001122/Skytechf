import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Check, Cloud, Code2, Database, PenTool, Rocket, ShieldCheck } from 'lucide-react';

const codeLines = [
  [['text-primary-text', 'const '], ['text-ink', 'product = '], ['text-primary-text', 'await '], ['text-ink', 'skytech.'], ['text-accent-text', 'build'], ['text-ink', '({']],
  [['text-muted', '  design: '], ['text-accent-text', "'approved'"], ['text-ink', ',']],
  [['text-muted', '  tests: '], ['text-accent-text', "'passing'"], ['text-ink', ',']],
  [['text-muted', '  launch: '], ['text-accent-text', "'on time'"], ['text-ink', ',']],
  [['text-ink', '});']],
];

const bars = [0.5, 0.8, 0.6, 1, 0.7, 0.9, 0.55, 0.85, 0.65, 0.95];

function Chip({ className, delay, children }) {
  return (
    <div className={`float-y glass absolute flex items-center gap-2 rounded-full border border-ink/15 px-3.5 py-2 text-xs font-semibold shadow-xl shadow-bg/40 ${className}`} style={{ animationDelay: delay }}>
      {children}
    </div>
  );
}

const stages = [
  { label: 'Design', icon: PenTool, log: 'wireframes approved' },
  { label: 'Code', icon: Code2, log: 'compiling components' },
  { label: 'Test', icon: ShieldCheck, log: 'running test suite' },
  { label: 'Deploy', icon: Rocket, log: 'release is live' },
];

/** The delivery pipeline, lighting up one stage after another. */
function Pipeline() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(reduce ? stages.length - 1 : 0);
  useEffect(() => {
    if (reduce) return undefined;
    const timer = setInterval(() => setActive((i) => (i + 1) % stages.length), 1500);
    return () => clearInterval(timer);
  }, [reduce]);
  return (
    <div className="border-t border-ink/10 px-5 py-4">
      <div className="relative flex justify-between">
        <span className="absolute left-4 right-4 top-4 h-px bg-line" />
        <span className="absolute left-4 top-4 h-px bg-primary transition-all duration-700" style={{ width: `calc((100% - 2rem) * ${active / (stages.length - 1)})` }} />
        {stages.map(({ label, icon: Icon }, i) => (
          <span key={label} className="relative flex flex-col items-center gap-1.5">
            <span className={`flex size-8 items-center justify-center rounded-lg border bg-surface transition-all duration-500 ${i <= active ? 'border-primary text-primary' : 'border-line text-muted'} ${i === active ? 'scale-110 shadow-[0_0_18px_-2px_var(--color-primary)]' : ''}`}>
              <Icon size={14} />
            </span>
            <span className={`font-mono text-[10px] uppercase tracking-wider ${i <= active ? 'text-ink' : 'text-muted'}`}>{label}</span>
          </span>
        ))}
      </div>
      <p className="mt-3 truncate rounded-lg bg-bg/70 px-3 py-1.5 font-mono text-[11px] text-muted">
        <span className="text-success">›</span> {stages[active].log}<span className="caret ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-success/80" />
      </p>
    </div>
  );
}

/** Decorative "product UI" that types, pulses and tilts toward the cursor. */
export default function HeroVisual() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 18 });

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => { px.set(0); py.set(0); };

  return (
    <div
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto w-full max-w-md py-6 [perspective:1100px] lg:max-w-none"
    >
      <motion.div style={reduce ? undefined : { rotateX, rotateY }} className="relative [transform-style:preserve-3d]">
        <div className="hud-frame">
        <div className="glass overflow-hidden rounded-[calc(1.5rem-1px)] shadow-2xl shadow-primary/25">
          <div className="flex items-center gap-2 border-b border-ink/10 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <span className="ml-3 border-b-2 border-primary pb-0.5 font-mono text-xs text-ink">launch.js</span>
            <span className="ml-2 font-mono text-xs text-muted">api.js</span>
            <span className="ml-auto flex items-center gap-2 text-muted"><Database size={13} /><Cloud size={13} /></span>
          </div>
          <pre className="overflow-hidden px-5 py-3 font-mono text-[13px] leading-6">
            {codeLines.map((line, i) => (
              <div key={i} className="type-line whitespace-pre" style={{ animationDelay: `${0.6 + i * 0.7}s` }}>
                {line.map(([cls, text], j) => <span key={j} className={cls}>{text}</span>)}
                {i === codeLines.length - 1 && <span className="caret ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-accent" />}
              </div>
            ))}
          </pre>
          <Pipeline />
          <div className="border-t border-ink/10 px-5 pb-4 pt-3">
            <div className="mb-2 flex items-center justify-between text-xs text-muted">
              <span>Build activity</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Live</span>
            </div>
            <div className="flex h-10 items-end gap-1.5">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="bar-pulse flex-1 rounded-t bg-gradient-to-t from-primary to-blue"
                  style={{ height: `${h * 100}%`, animationDelay: `${i * 0.22}s`, animationDuration: `${2 + (i % 4) * 0.4}s` }}
                />
              ))}
            </div>
          </div>
        </div>
        </div>

        <Chip className="-right-2 top-1 sm:-right-6" delay="0s">
          <Check size={14} aria-hidden="true" className="text-success" /> Tests passing
        </Chip>
        <Chip className="-left-3 bottom-2 sm:-left-8" delay="-3s">
          <Rocket size={14} aria-hidden="true" className="text-primary" /> Deployed to production
        </Chip>
      </motion.div>
    </div>
  );
}
