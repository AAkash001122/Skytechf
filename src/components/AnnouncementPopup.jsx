import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { styleOf } from '../config/announcements';
import useLite from '../hooks/useLite';
import BinaryRain from './welcome/BinaryRain';

const API_URL = import.meta.env.VITE_API_URL ?? '';
const SEEN = 'skytech-announcement-seen';

/** Text that types itself. Screen readers get the whole sentence at once. */
function Typed({ text, start, speed = 28, onDone }) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const chars = [...text];
  const shown = reduce ? chars.length : count;
  const done = shown >= chars.length;

  useEffect(() => {
    if (!start || done) return undefined;
    const timer = setTimeout(() => setCount((c) => c + 1), speed);
    return () => clearTimeout(timer);
  }, [start, count, done, speed]);

  useEffect(() => {
    if (start && done) onDone?.();
  }, [start, done, onDone]);

  return (
    <>
      <span className="sr-only">{text}</span>
      {/* The invisible rest keeps the box from growing while it types. */}
      <span aria-hidden="true">
        {chars.slice(0, shown).join('')}
        {start && !done && <span className="caret ml-0.5 inline-block h-[1em] w-1.5 translate-y-0.5 bg-success" />}
        <span className="invisible">{chars.slice(shown).join('')}</span>
      </span>
    </>
  );
}

const BOOT = ['secure channel', 'signature', 'decrypt'];
const BURSTS = [[14, 22], [84, 18], [10, 74], [88, 70]];

/** A few one-off firework bursts around the window (computers only). */
function Bursts({ from, to }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BURSTS.map(([x, y], b) => (
        <span key={b} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
          {Array.from({ length: 14 }, (_, i) => {
            const angle = (i / 14) * Math.PI * 2;
            const reach = 60 + (i % 3) * 22;
            return (
              <motion.span key={i} className="absolute size-1.5 rounded-full" style={{ background: i % 2 ? from : to, boxShadow: `0 0 8px ${i % 2 ? from : to}` }} initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, opacity: [0, 1, 0], scale: [1, 1, 0.3] }} transition={{ duration: 1.4, delay: 0.5 + b * 0.45, repeat: Infinity, repeatDelay: 2.2, ease: 'easeOut' }} />
            );
          })}
        </span>
      ))}
    </div>
  );
}

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const style = styleOf(item.style);
  const [titleDone, setTitleDone] = useState(false);
  const [boot, setBoot] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const step = reduce ? BOOT.length : boot;
  const ready = step >= BOOT.length;
  const close = useRef(null);
  const packet = String(item._id ?? 'preview').slice(-6).toUpperCase();
  const stamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '.');

  useEffect(() => {
    if (ready) return undefined;
    const timer = setTimeout(() => setBoot((n) => n + 1), 360);
    return () => clearTimeout(timer);
  }, [boot, ready]);

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // The window leans slightly towards the mouse.
  const lean = (e) => {
    if (lite || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -5, y: ((e.clientX - r.left) / r.width - 0.5) * 6 });
  };

  const gradient = `linear-gradient(135deg, ${style.from}, ${style.to})`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-[#01030a]/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        {!lite && <BinaryRain animate={!reduce} density={0.3} blueRatio={0.6} className="opacity-20" />}
        <div className="grid-fade absolute inset-0 opacity-20" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(45% 40% at 50% 50%, ${style.from}30, transparent 70%)` }} />
      </motion.div>
      {!reduce && !lite && <Bursts from={style.from} to={style.to} />}
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: lite ? 6 : 12 }, (_, i) => (
            <motion.span key={i} className="absolute -top-8" style={{ left: `${(i * 41) % 100}%`, fontSize: 12 + (i % 3) * 5, color: i % 2 ? style.from : style.to }} initial={{ y: 0, opacity: 0 }} animate={{ y: '105vh', rotate: 360, opacity: [0, 0.8, 0.8, 0] }} transition={{ duration: 7 + (i % 5), delay: (i % 6) * 0.6, repeat: Infinity, ease: 'linear' }}>
              {style.bits[i % style.bits.length]}
            </motion.span>
          ))}
        </div>
      )}

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        initial={{ opacity: 0, scale: 0.86, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: tilt.x, rotateY: tilt.y }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        onPointerMove={lean}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        style={{ transformPerspective: 1100 }}
        className="theme-dark relative w-full max-w-[30rem]"
      >
        {['-left-3 -top-3 border-l-2 border-t-2 rounded-tl-xl', '-right-3 -top-3 border-r-2 border-t-2 rounded-tr-xl', '-bottom-3 -left-3 border-b-2 border-l-2 rounded-bl-xl', '-bottom-3 -right-3 border-b-2 border-r-2 rounded-br-xl'].map((corner) => (
          <span key={corner} aria-hidden="true" className={`pointer-events-none absolute size-9 ${corner}`} style={{ borderColor: `${style.from}cc` }} />
        ))}
        <div className="rounded-3xl p-px" style={{ background: `conic-gradient(from var(--hud-angle), ${style.from}, #ffffff55 8%, #1e293b 24%, ${style.to} 50%, #1e293b 76%, ${style.from})`, animation: reduce || lite ? undefined : 'hud-turn 5s linear infinite', boxShadow: `0 40px 120px -30px ${style.from}, 0 0 0 6px #ffffff08` }}>
          <div className="relative max-h-[86vh] overflow-y-auto rounded-[calc(1.5rem-1px)] text-center" style={{ background: 'linear-gradient(165deg, #101a33 0%, #070b18 45%, #04060d 100%)' }}>
            <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0 opacity-25" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #ffffffcc, transparent)' }} />
            {!reduce && <motion.span aria-hidden="true" className="pointer-events-none absolute -inset-y-10 w-24 -skew-x-12 bg-linear-to-r from-transparent via-white/10 to-transparent" initial={{ left: '-30%' }} animate={{ left: '130%' }} transition={{ duration: 1.1, delay: 0.5, repeat: Infinity, repeatDelay: 5 }} />}

            <div className="relative flex items-center gap-2.5 border-b border-white/10 px-5 py-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-ink">SkyTech</span>
              <span className="h-3 w-px bg-white/20" />
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                <span className="size-1.5 animate-pulse rounded-full bg-success shadow-[0_0_8px_var(--color-success)]" /> Live broadcast
              </span>
              <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="ml-auto rounded-full border border-white/15 p-1.5 text-muted transition-all hover:rotate-90 hover:border-white/50 hover:text-ink">
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="relative px-6 pb-6 pt-6 sm:px-9">
              <span aria-hidden="true" className="relative mx-auto flex size-32 items-center justify-center">
                <span className="absolute inset-2 rounded-full" style={{ background: `radial-gradient(closest-side, ${style.from}55, transparent)` }} />
                <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
                  <circle cx="50" cy="50" r="48" fill="none" stroke={style.from} strokeWidth="0.6" strokeDasharray="1 4" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke={style.to} strokeWidth="1.2" strokeDasharray="70 24 6 24" strokeLinecap="round" />
                  <circle cx="50" cy="2" r="2" fill="#fff" />
                </motion.svg>
                <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}>
                  <polygon points="50,17 78.6,33.5 78.6,66.5 50,83 21.4,66.5 21.4,33.5" fill="#0b1224" stroke={style.from} strokeWidth="1.4" />
                  <polygon points="50,23 73.4,36.5 73.4,63.5 50,77 26.6,63.5 26.6,36.5" fill="none" stroke={style.to} strokeWidth="0.6" opacity="0.7" />
                </motion.svg>
                <motion.span className="relative text-5xl drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]" animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}>{style.icon}</motion.span>
              </span>

              <p className="mt-4 flex items-center justify-center gap-3 font-mono text-[10px] uppercase tracking-[0.4em]" style={{ color: style.from }}>
                <span aria-hidden="true" className="h-px w-8" style={{ background: `linear-gradient(90deg, transparent, ${style.from})` }} />
                {style.name}
                <span aria-hidden="true" className="h-px w-8" style={{ background: `linear-gradient(90deg, ${style.from}, transparent)` }} />
              </p>
              <h2 className="mt-3 min-h-[2.5rem] text-balance text-3xl font-bold leading-tight sm:text-4xl" style={{ textShadow: `0 0 34px ${style.from}88` }}><Typed text={item.title} start={ready} speed={45} onDone={() => setTitleDone(true)} /></h2>
              <p className="mx-auto mt-3 max-w-sm whitespace-pre-line text-sm leading-6 text-ink/80 sm:text-base"><Typed text={item.message} start={titleDone} speed={22} /></p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {item.buttonUrl && (
                  <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5" style={{ background: gradient, boxShadow: `0 14px 34px -12px ${style.from}, inset 0 1px 0 #ffffff55` }}>
                    {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                <button type="button" onClick={onClose} className="rounded-full border border-white/20 bg-white/5 px-7 py-3 text-sm font-semibold transition-all hover:border-white/50 hover:bg-white/10">Close</button>
              </div>

              <dl aria-hidden="true" className="mt-6 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-black/40 py-2 font-mono text-[10px] uppercase tracking-widest">
                {[['packet', `#${packet}`], ['status', ready ? 'received' : BOOT[step]], ['date', stamp]].map(([label, value]) => (
                  <div key={label} className="min-w-0 px-2">
                    <dt className="text-muted">{label}</dt>
                    <dd className={`truncate ${label === 'status' ? 'text-success' : 'text-ink'}`}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <span aria-hidden="true" className="relative block h-0.5 transition-all duration-500" style={{ width: `${(step / BOOT.length) * 100}%`, background: gradient }} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** The popup for one announcement; `item` null hides it. */
export function Announcement({ item, onClose }) {
  return <AnimatePresence>{item && <Card key={item._id ?? 'preview'} item={item} onClose={onClose} />}</AnimatePresence>;
}

/** Website side: fetches the active announcement and opens it after its delay, once per visit after it is closed. */
export default function AnnouncementPopup({ ready }) {
  const [item, setItem] = useState(null);
  const [open, setOpen] = useState(false);
  const stamp = item ? `${item._id}:${item.updatedAt}` : '';

  useEffect(() => {
    fetch(`${API_URL}/api/settings/announcement`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setItem(d?.item ?? null))
      .catch(() => {}); // no server: no popup
  }, []);

  // The countdown starts only when the welcome screen is out of the way.
  useEffect(() => {
    if (!ready || !item) return undefined;
    try {
      if (sessionStorage.getItem(SEEN) === stamp) return undefined;
    } catch { /* storage blocked */ }
    const timer = setTimeout(() => setOpen(true), item.delaySeconds * 1000);
    return () => clearTimeout(timer);
  }, [ready, item, stamp]);

  const close = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN, stamp);
    } catch { /* storage blocked */ }
    setOpen(false);
  }, [stamp]);

  return <Announcement item={open ? item : null} onClose={close} />;
}
