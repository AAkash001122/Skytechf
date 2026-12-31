import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { styleOf } from '../config/announcements';
import useLite from '../hooks/useLite';
import logo from '../assets/Skyteck.png';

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
        {start && !done && <span className="caret ml-0.5 inline-block h-[1em] w-1.5 translate-y-0.5 bg-ink/70" />}
        <span className="invisible">{chars.slice(shown).join('')}</span>
      </span>
    </>
  );
}

/** A single burst of confetti from the top of the card. */
function Confetti({ colors, count }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const spread = ((i * 37) % 100) / 100 - 0.5;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-[30%] rounded-[2px]"
            style={{ width: 5 + (i % 3) * 2, height: 9 + (i % 4) * 2, background: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
            animate={{ x: `${spread * 92}vw`, y: ['0vh', `${-14 - (i % 7) * 3}vh`, `${55 + (i % 5) * 8}vh`], opacity: [0, 1, 0], rotate: (i % 2 ? 1 : -1) * (240 + (i % 6) * 90) }}
            transition={{ duration: 2.6 + (i % 5) * 0.25, delay: 0.25 + (i % 8) * 0.04, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const style = styleOf(item.style);
  const [titleDone, setTitleDone] = useState(false);
  const close = useRef(null);
  const gradient = `linear-gradient(135deg, ${style.from}, ${style.to})`;

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-[#02040c]/80 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(50% 45% at 50% 45%, ${style.from}40, transparent 70%)` }} />
      </motion.div>

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        initial={{ opacity: 0, scale: 0.88, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: 'spring', stiffness: 210, damping: 22 }}
        className="theme-dark relative w-full max-w-[28rem] overflow-hidden rounded-[2rem] border border-white/15 bg-[#0b1122] text-center"
        style={{ boxShadow: `0 40px 110px -30px ${style.from}, 0 30px 60px -30px #000` }}
      >
        <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="absolute right-3.5 top-3.5 z-10 rounded-full bg-black/30 p-2 text-white backdrop-blur transition-all hover:rotate-90 hover:bg-black/55">
          <X size={17} aria-hidden="true" />
        </button>

        <div className="max-h-[88vh] overflow-y-auto">
          {/* Festive banner: colour, light rays and the occasion's symbol. */}
          <div aria-hidden="true" className="relative h-44 overflow-hidden sm:h-48 [@media(max-height:720px)]:h-36" style={{ background: gradient }}>
            <motion.div
              className="absolute left-1/2 top-1/2 size-[34rem] -ml-[17rem] -mt-[17rem] opacity-25"
              style={{ background: 'repeating-conic-gradient(#fff 0deg 7deg, transparent 7deg 20deg)', maskImage: 'radial-gradient(closest-side, #000 15%, transparent 75%)', WebkitMaskImage: 'radial-gradient(closest-side, #000 15%, transparent 75%)' }}
              animate={reduce || lite ? undefined : { rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            />
            {[[10, 22], [22, 66], [80, 62], [86, 30], [33, 16], [68, 14]].map(([x, y], i) => (
              <motion.span key={i} className="absolute text-xl text-white" style={{ left: `${x}%`, top: `${y}%` }} animate={reduce ? undefined : { y: [0, -8, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.4 + (i % 3) * 0.6, delay: i * 0.25, repeat: Infinity, ease: 'easeInOut' }}>
                {style.bits[i % style.bits.length]}
              </motion.span>
            ))}
            <span className="absolute left-1/2 top-1/2 flex size-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/20 shadow-[0_0_0_14px_rgba(255,255,255,0.12),0_20px_45px_-12px_rgba(0,0,0,0.5)] backdrop-blur">
              <motion.span className="text-6xl drop-shadow-[0_8px_12px_rgba(0,0,0,0.35)]" initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12, delay: 0.2 }}>
                {style.icon}
              </motion.span>
            </span>
          </div>

          <div className="relative px-6 pb-7 pt-5 sm:px-9">
            <img src={logo} alt="SkyTech" width="642" height="264" className="mx-auto h-10 w-auto rounded-lg" />
            {style.id !== 'general' && (
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color: style.from }}>{style.name}</p>
            )}
            <h2 className="mt-2 text-balance text-3xl font-bold leading-tight sm:text-4xl"><Typed text={item.title} start speed={45} onDone={() => setTitleDone(true)} /></h2>
            <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-14 rounded-full" style={{ background: gradient }} />
            <p className="mx-auto mt-4 max-w-sm whitespace-pre-line text-base leading-7 text-ink/85"><Typed text={item.message} start={titleDone} speed={22} /></p>

            <div className="mt-6 flex flex-col gap-2.5">
              {item.buttonUrl && (
                <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5" style={{ background: gradient, boxShadow: `0 16px 34px -14px ${style.from}`, textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}>
                  {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              <button type="button" onClick={onClose} className="rounded-full px-7 py-2.5 text-sm font-semibold text-muted transition-colors hover:text-ink">Continue to website</button>
            </div>

            <p className="mt-3 border-t border-white/10 pt-4 text-xs text-muted">With warm wishes, <span className="font-semibold text-ink">Team SkyTech</span></p>
          </div>
        </div>
      </motion.div>

      {!reduce && <Confetti colors={[style.from, style.to, '#FDE68A', '#FFFFFF']} count={lite ? 22 : 56} />}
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
