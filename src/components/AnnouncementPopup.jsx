import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { styleOf } from '../config/announcements';
import useLite from '../hooks/useLite';
import logo from '../assets/Skyteck.png';

const API_URL = import.meta.env.VITE_API_URL ?? '';
const SEEN = 'skytech-announcement-seen';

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

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const style = styleOf(item.style);
  const close = useRef(null);
  const card = useRef(null);
  const gradient = `linear-gradient(135deg, ${style.from}, ${style.to})`;
  const kicker = style.id === 'general' ? 'SkyTech news' : style.name;

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // The card leans a little towards the mouse.
  const tilt = (e) => {
    if (reduce || lite || !card.current) return;
    const box = card.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    card.current.style.transform = `perspective(1400px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
  };
  const level = () => { if (card.current) card.current.style.transform = ''; };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
      <motion.div className="absolute inset-0 bg-[#030714]/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(45% 45% at 50% 50%, ${style.from}33, transparent 70%)` }} />
      </motion.div>

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        initial={{ opacity: 0, scale: 0.92, y: 36 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        className="theme-dark relative w-full max-w-md md:max-w-3xl"
      >
        <div ref={card} onPointerMove={tilt} onPointerLeave={level} className="rounded-[1.75rem] p-px transition-transform duration-200" style={{ background: `linear-gradient(140deg, ${style.from}, rgba(255,255,255,0.18) 35%, rgba(255,255,255,0.06) 65%, ${style.to})`, boxShadow: `0 50px 120px -40px ${style.from}99` }}>
          <div className="relative overflow-hidden rounded-[calc(1.75rem-1px)] bg-[#0b132a]">
            <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/30 p-2 text-white transition-all hover:rotate-90 hover:border-white/70">
              <X size={16} aria-hidden="true" />
            </button>

            <div className="grid max-h-[88vh] overflow-y-auto md:grid-cols-[0.85fr_1.15fr]">
              {/* The medal: the occasion's symbol inside two turning rings, over the logo. */}
              <div className="relative flex flex-col items-center justify-center gap-5 px-6 py-7 md:py-10 [@media(max-height:700px)]:py-4" style={{ background: `radial-gradient(90% 70% at 50% 35%, ${style.from}40, transparent 75%), linear-gradient(165deg, ${style.to}38, #0b132a 75%)` }}>
                <motion.div className="relative flex size-36 items-center justify-center md:size-44 [@media(max-height:700px)]:size-28" initial={reduce ? false : { rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 110, damping: 15, delay: 0.15 }}>
                  <span aria-hidden="true" className="medal-halo absolute inset-0 rounded-full" />
                  <span aria-hidden="true" className="absolute inset-3 rounded-full border border-white/15" />
                  <span aria-hidden="true" className="flex size-[68%] items-center justify-center rounded-full border-2 border-white/80 bg-[#0a101e] text-5xl md:text-6xl" style={{ boxShadow: `0 0 50px -8px ${style.from}, inset 0 0 30px ${style.from}55` }}>{style.icon}</span>
                </motion.div>
                <img src={logo} alt="SkyTech" width="642" height="264" className="h-12 w-auto rounded-xl [@media(max-height:700px)]:h-9" />
              </div>

              <motion.div className="flex flex-col justify-center px-6 pb-6 pt-5 text-center sm:px-9 md:py-10 md:text-left" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}>
                <motion.p variants={rise} className="flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] md:justify-start" style={{ color: style.from }}>
                  <span aria-hidden="true" className="h-px w-8" style={{ background: style.from }} />
                  {kicker}
                </motion.p>
                <motion.h2 variants={rise} className="mt-3 text-balance text-3xl font-bold leading-tight text-white sm:text-4xl">{item.title}</motion.h2>
                <motion.p variants={rise} className="mt-3 whitespace-pre-line text-base leading-7 text-ink/80">{item.message}</motion.p>

                <motion.div variants={rise} className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center md:justify-start">
                  {item.buttonUrl && (
                    <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5" style={{ background: gradient, boxShadow: `0 16px 32px -14px ${style.from}`, textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>
                      {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  <button type="button" onClick={onClose} className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-ink/85 transition-colors hover:border-white/60 hover:bg-white/5">Continue to website</button>
                </motion.div>

                <motion.p variants={rise} className="mt-6 border-t border-white/10 pt-4 text-xs text-muted">
                  With warm wishes, <span className="text-serif text-base">Team SkyTech</span>
                </motion.p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {!reduce && style.id !== 'general' && <Confetti colors={[style.from, style.to, '#FDE68A', '#FFFFFF']} count={lite ? 16 : 36} />}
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
