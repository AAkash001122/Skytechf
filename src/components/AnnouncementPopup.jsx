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

/** Circuit board drawn behind the logo, with light running along the traces. */
function Circuit({ color }) {
  const paths = ['M0 34H70L88 52H128', 'M0 96H52L66 110H112', 'M24 200V150L52 122H104', 'M400 30H338L320 48H276', 'M400 108H356L340 92H290', 'M372 200V160L344 132H298', 'M140 0V18L158 36', 'M262 0V20L244 38'];
  const pads = [[128, 52], [112, 110], [104, 122], [276, 48], [290, 92], [298, 132], [158, 36], [244, 38]];
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
      {paths.map((d, i) => (
        <g key={d}>
          <path d={d} stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.2" />
          <path d={d} stroke={i % 2 ? color : '#ffffff'} strokeWidth="1.4" className="dash-flow" style={{ animationDuration: `${1.2 + (i % 4) * 0.3}s` }} />
        </g>
      ))}
      {pads.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="3.5" fill="#070b18" stroke={color} strokeWidth="1.4" />
          <circle cx={x} cy={y} r="1.2" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

/** Fireworks that keep opening in the banner. */
function Fireworks({ colors }) {
  return [[13, 30], [87, 36], [70, 80]].map(([x, y], b) => (
    <span aria-hidden="true" key={b} className="pointer-events-none absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <motion.span key={i} className="absolute size-1.5 rounded-full" style={{ background: colors[(i + b) % colors.length], boxShadow: `0 0 8px ${colors[(i + b) % colors.length]}` }} initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(angle) * 34, y: Math.sin(angle) * 34, opacity: [0, 1, 0], scale: [1, 1, 0.2] }} transition={{ duration: 1.3, delay: 0.6 + b * 0.55, repeat: Infinity, repeatDelay: 1.8, ease: 'easeOut' }} />
        );
      })}
    </span>
  ));
}

function Card({ item, onClose }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const style = styleOf(item.style);
  const [titleDone, setTitleDone] = useState(false);
  const close = useRef(null);
  const gradient = `linear-gradient(135deg, ${style.from}, ${style.to})`;
  const ring = `conic-gradient(from var(--hud-angle), ${style.from}, #ffffff 9%, ${style.from} 18%, #1e293b 34%, ${style.to} 55%, #1e293b 78%, ${style.from})`;
  const turning = reduce || lite ? undefined : 'hud-turn 4.5s linear infinite';

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <motion.div className="absolute inset-0 bg-[#02040c]/85 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <div className="absolute inset-0" style={{ background: `radial-gradient(48% 48% at 50% 48%, ${style.from}45, transparent 70%)` }} />
        <div className="grid-fade absolute inset-0 opacity-20" />
        {!reduce && !lite && (
          <motion.div className="absolute left-1/2 top-1/2 -ml-[45rem] -mt-[45rem] size-[90rem] opacity-[0.13]" style={{ background: `repeating-conic-gradient(${style.from} 0deg 6deg, transparent 6deg 18deg)`, maskImage: 'radial-gradient(closest-side, #000 20%, transparent 80%)', WebkitMaskImage: 'radial-gradient(closest-side, #000 20%, transparent 80%)' }} animate={{ rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: 'linear' }} />
        )}
      </motion.div>

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        initial={{ opacity: 0, scale: 0.85, y: 50, rotateX: reduce ? 0 : 14 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }}
        transition={{ type: 'spring', stiffness: 190, damping: 21 }}
        style={{ transformPerspective: 1100 }}
        className="theme-dark relative w-full max-w-[29rem]"
      >
        {['-left-2.5 -top-2.5 rounded-tl-2xl border-l-2 border-t-2', '-right-2.5 -top-2.5 rounded-tr-2xl border-r-2 border-t-2', '-bottom-2.5 -left-2.5 rounded-bl-2xl border-b-2 border-l-2', '-bottom-2.5 -right-2.5 rounded-br-2xl border-b-2 border-r-2'].map((corner) => (
          <span key={corner} aria-hidden="true" className={`pointer-events-none absolute size-10 ${corner}`} style={{ borderColor: style.from }} />
        ))}
        <div className="rounded-[1.9rem] p-[1.5px]" style={{ background: ring, animation: turning, boxShadow: `0 45px 120px -35px ${style.from}` }}>
          <div className="relative overflow-hidden rounded-[calc(1.9rem-1.5px)] bg-[#070b18] text-center">
            <button ref={close} type="button" onClick={onClose} aria-label="Close announcement" className="absolute right-3.5 top-3.5 z-10 rounded-full border border-white/25 bg-black/40 p-2 text-white transition-all hover:rotate-90 hover:border-white/70">
              <X size={16} aria-hidden="true" />
            </button>

            <div className="max-h-[86vh] overflow-y-auto">
              <div className="relative flex h-52 items-center justify-center [@media(max-height:720px)]:h-40" style={{ background: `radial-gradient(75% 90% at 50% 45%, ${style.from}66, transparent 70%), linear-gradient(180deg, ${style.to}55, #070b18)` }}>
                <span aria-hidden="true" className="absolute inset-0"><Circuit color={style.from} /></span>
                {!reduce && !lite && <Fireworks colors={[style.from, style.to, '#FDE68A']} />}
                {[[14, 26], [86, 62], [24, 74], [74, 18]].map(([x, y], i) => (
                  <motion.span aria-hidden="true" key={i} className="absolute text-lg text-white" style={{ left: `${x}%`, top: `${y}%` }} animate={reduce ? undefined : { y: [0, -9, 0], opacity: [0.35, 1, 0.35], scale: [0.85, 1.15, 0.85] }} transition={{ duration: 2.2 + (i % 3) * 0.5, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}>
                    {style.bits[i % style.bits.length]}
                  </motion.span>
                ))}

                {/* The logo, framed like a lit badge, with the occasion's symbol pinned to it. */}
                <motion.div className="relative" initial={reduce ? false : { scale: 0.4, opacity: 0, rotateY: -90 }} animate={{ scale: 1, opacity: 1, rotateY: 0 }} transition={{ type: 'spring', stiffness: 130, damping: 14, delay: 0.15 }}>
                  <span aria-hidden="true" className="node-pulse absolute -inset-3 rounded-[1.6rem] border" style={{ borderColor: `${style.from}99` }} />
                  <div className="relative rounded-[1.35rem] p-[2px]" style={{ background: ring, animation: turning, boxShadow: `0 0 55px -6px ${style.from}, 0 18px 40px -14px #000` }}>
                    <span className="relative block overflow-hidden rounded-[calc(1.35rem-2px)] bg-[#0a0f1f] px-3 py-2">
                      <img src={logo} alt="SkyTech" width="642" height="264" className="h-20 w-auto [@media(max-height:720px)]:h-16" />
                      {!reduce && <motion.span aria-hidden="true" className="absolute inset-y-0 w-10 -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent" initial={{ left: '-30%' }} animate={{ left: '130%' }} transition={{ duration: 0.9, delay: 0.9, repeat: Infinity, repeatDelay: 2.8 }} />}
                    </span>
                  </div>
                  <span aria-hidden="true" className="absolute -bottom-5 -right-5 flex size-12 items-center justify-center rounded-full border-2 border-[#070b18] text-2xl" style={{ background: gradient, boxShadow: `0 8px 22px -6px ${style.from}` }}>{style.icon}</span>
                </motion.div>
              </div>

              <div className="relative px-6 pb-6 pt-4 sm:px-9">
                <p className="flex items-center justify-center gap-3 text-[11px] font-bold uppercase tracking-[0.35em]" style={{ color: style.from }}>
                  <span aria-hidden="true" className="h-px w-10" style={{ background: `linear-gradient(90deg, transparent, ${style.from})` }} />
                  {style.id === 'general' ? 'SkyTech news' : style.name}
                  <span aria-hidden="true" className="h-px w-10" style={{ background: `linear-gradient(90deg, ${style.from}, transparent)` }} />
                </p>
                <h2 className="mt-3 text-balance bg-clip-text pb-1 text-3xl font-extrabold leading-tight text-transparent sm:text-[2.5rem]" style={{ backgroundImage: `linear-gradient(175deg, #ffffff 45%, ${style.from})` }}><Typed text={item.title} start speed={45} onDone={() => setTitleDone(true)} /></h2>
                <p className="mx-auto mt-2 max-w-sm whitespace-pre-line text-base leading-7 text-ink/85"><Typed text={item.message} start={titleDone} speed={22} /></p>

                <div className="mt-5 flex flex-col gap-2">
                  {item.buttonUrl && (
                    <a href={item.buttonUrl} {...(item.buttonUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })} onClick={onClose} className="btn-shine inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 px-7 py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-white transition-transform hover:-translate-y-0.5" style={{ background: gradient, boxShadow: `0 18px 36px -14px ${style.from}, inset 0 1px 0 #ffffff66`, textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>
                      {item.buttonLabel || 'Know more'} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  <button type="button" onClick={onClose} className="rounded-2xl px-7 py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-white/5 hover:text-ink">Continue to website</button>
                </div>

                <div className="mt-3 border-t border-white/10 pt-3">
                  <p className="text-xs text-muted">With warm wishes,</p>
                  <p className="font-serif text-xl font-semibold italic text-ink">Team SkyTech</p>
                  <svg aria-hidden="true" viewBox="0 0 160 14" className="mx-auto h-3.5 w-36" fill="none">
                    <motion.path d="M4 9C36 2 62 13 92 7S134 3 156 6" stroke={style.from} strokeWidth="2" strokeLinecap="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 1.1, ease: 'easeInOut' }} />
                  </svg>
                </div>
              </div>
            </div>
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
