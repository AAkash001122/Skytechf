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

const BOOT = ['establishing secure channel', 'verifying signature', 'decrypting message'];

/** Terminal lines that finish one by one before the message types. */
function Boot({ step, color }) {
  return (
    <ul aria-hidden="true" className="space-y-0.5 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-left font-mono text-[11px] leading-5 text-muted">
      {BOOT.map((line, i) => (
        <li key={line} className={`flex justify-between gap-3 transition-opacity ${i <= step ? 'opacity-100' : 'opacity-0'}`}>
          <span className="truncate"><span style={{ color }}>&gt;</span> {line}</span>
          <span className={i < step ? 'text-success' : 'animate-pulse'}>{i < step ? '[ OK ]' : '[ .. ]'}</span>
        </li>
      ))}
    </ul>
  );
}

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const style = styleOf(item.style);
  const [titleDone, setTitleDone] = useState(false);
  const [boot, setBoot] = useState(0);
  const step = reduce ? BOOT.length : boot;
  const ready = step >= BOOT.length;
  const close = useRef(null);
  const packet = String(item._id ?? 'preview').slice(-6).toUpperCase();
  const stamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '.');

  useEffect(() => {
    if (ready) return undefined;
    const timer = setTimeout(() => setBoot((n) => n + 1), 420);
    return () => clearTimeout(timer);
  }, [boot, ready]);

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-[#02050d]/85" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        {!lite && <BinaryRain animate={!reduce} density={0.55} blueRatio={0.45} className="opacity-35" />}
        <div className="grid-fade absolute inset-0 opacity-25" />
      </motion.div>
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: lite ? 7 : 18 }, (_, i) => (
            <motion.span key={i} className="absolute -top-8" style={{ left: `${(i * 37) % 100}%`, fontSize: 12 + (i % 4) * 5, color: i % 2 ? style.from : style.to }} initial={{ y: 0, opacity: 0 }} animate={{ y: '105vh', rotate: 360, opacity: [0, 1, 1, 0] }} transition={{ duration: 5 + (i % 5), delay: (i % 7) * 0.45, repeat: Infinity, ease: 'linear' }}>
              {style.bits[i % style.bits.length]}
            </motion.span>
          ))}
        </div>
      )}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        initial={{ opacity: 0, scaleY: 0.02, scaleX: 0.7 }}
        animate={{ opacity: 1, scaleY: 1, scaleX: 1 }}
        exit={{ opacity: 0, scaleY: 0.02, scaleX: 0.7 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="theme-dark relative w-full max-w-lg"
      >
        {/* Target-lock corners around the window. */}
        {['-left-2.5 -top-2.5 border-l-2 border-t-2', '-right-2.5 -top-2.5 border-r-2 border-t-2', '-bottom-2.5 -left-2.5 border-b-2 border-l-2', '-bottom-2.5 -right-2.5 border-b-2 border-r-2'].map((corner) => (
          <motion.span key={corner} aria-hidden="true" className={`absolute size-7 ${corner}`} style={{ borderColor: style.from }} animate={reduce ? undefined : { opacity: [1, 0.35, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
        ))}
        <div className="rounded-2xl p-[1.5px]" style={{ background: `conic-gradient(from var(--hud-angle), ${style.from}, #0f172a 25%, ${style.to} 50%, #0f172a 75%, ${style.from})`, animation: reduce ? undefined : 'hud-turn 4s linear infinite', boxShadow: `0 0 70px -12px ${style.from}` }}>
          <div className="relative max-h-[84vh] overflow-y-auto rounded-[calc(1rem-1.5px)] bg-[#050914] text-center">
            <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0 opacity-30" />
            <div aria-hidden="true" className="scan-line pointer-events-none absolute inset-x-0 top-0 h-10 motion-reduce:hidden" style={{ background: `linear-gradient(transparent, ${style.from}22, transparent)` }} />
            <div className="relative flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-2">
              <span className="size-2 animate-pulse rounded-full bg-success shadow-[0_0_8px_var(--color-success)]" />
              <span className="truncate font-mono text-[11px] text-muted">skytech@broadcast:~$ ./announce --live</span>
              <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="ml-auto rounded-lg border border-white/10 p-1.5 text-muted hover:border-red-400/60 hover:bg-red-500/15 hover:text-ink">
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="relative px-5 pb-5 pt-4 sm:px-7">
              <Boot step={step} color={style.from} />

              <span aria-hidden="true" className="relative mx-auto mt-5 flex size-28 items-center justify-center">
                <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}>
                  <circle cx="50" cy="50" r="48" fill="none" stroke={style.from} strokeWidth="0.8" strokeDasharray="2 6" />
                  <circle cx="50" cy="50" r="41" fill="none" stroke={style.to} strokeWidth="1.6" strokeDasharray="60 30 10 30" />
                </motion.svg>
                <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
                  <polygon points="50,16 79,33 79,67 50,84 21,67 21,33" fill={`${style.from}22`} stroke={style.from} strokeWidth="1.4" />
                </motion.svg>
                <motion.span className="relative text-4xl" animate={reduce ? undefined : { scale: [1, 1.14, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>{style.icon}</motion.span>
              </span>

              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.35em]" style={{ color: style.from }}>// {style.name} //</p>
              <h2 className="glitch mt-2 min-h-[2.5rem] text-balance text-2xl font-bold sm:text-3xl"><Typed text={item.title} start={ready} speed={45} onDone={() => setTitleDone(true)} /></h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink/80 sm:text-base"><Typed text={item.message} start={titleDone} speed={22} /></p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {item.buttonUrl && (
                  <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center gap-2 rounded-lg px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider text-white" style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})`, boxShadow: `0 0 24px -6px ${style.from}` }}>
                    {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                <button type="button" onClick={onClose} className="rounded-lg border border-white/20 px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider hover:bg-white/10">Close</button>
              </div>
            </div>

            <div aria-hidden="true" className="relative border-t border-white/10 px-4 py-2">
              <span className="absolute left-0 top-0 h-px transition-all duration-500" style={{ width: `${(step / BOOT.length) * 100}%`, background: `linear-gradient(90deg, ${style.from}, ${style.to})` }} />
              <p className="flex justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                <span>PKT #{packet}</span>
                <span className="text-success">{ready ? 'Received' : 'Receiving'}</span>
                <span>{stamp}</span>
              </p>
            </div>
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
