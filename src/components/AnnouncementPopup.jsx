import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { styleOf } from '../config/announcements';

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

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const style = styleOf(item.style);
  const [titleDone, setTitleDone] = useState(false);
  const close = useRef(null);

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 22 }, (_, i) => (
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
        initial={{ opacity: 0, scale: 0.8, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="theme-dark relative w-full max-w-md rounded-3xl p-[1.5px]"
        style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})`, boxShadow: `0 30px 90px -20px ${style.from}` }}
      >
        <div className="relative max-h-[86vh] overflow-y-auto rounded-[calc(1.5rem-1.5px)] bg-[#070B18] text-center">
          <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-red-400/80" />
            <span className="size-2.5 rounded-full bg-amber-300/80" />
            <span className="size-2.5 rounded-full bg-green-400/80" />
            <span className="ml-2 font-mono text-[11px] text-muted">skytech@broadcast:~$ announce</span>
            <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="ml-auto rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="relative px-6 pb-7 pt-6 sm:px-8">
            <motion.span aria-hidden="true" className="mx-auto flex size-20 items-center justify-center rounded-3xl border border-white/15 text-4xl" style={{ background: `linear-gradient(135deg, ${style.from}33, ${style.to}33)` }} animate={reduce ? undefined : { y: [0, -8, 0], rotate: [-4, 4, -4] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
              {style.icon}
            </motion.span>
            <h2 className="mt-5 text-balance text-2xl font-bold sm:text-3xl"><Typed text={item.title} start speed={45} onDone={() => setTitleDone(true)} /></h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink/80 sm:text-base"><Typed text={item.message} start={titleDone} speed={22} /></p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {item.buttonUrl && (
                <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white" style={{ background: `linear-gradient(135deg, ${style.from}, ${style.to})` }}>
                  {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              <button type="button" onClick={onClose} className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold hover:bg-white/10">Close</button>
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
