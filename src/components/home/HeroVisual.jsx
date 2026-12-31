import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Lock } from 'lucide-react';
import { projects } from '../../config/projects';
import TechIcon from '../TechIcon';

const slides = projects.filter((p) => p.liveUrl && p.image);
const domain = (url) => new URL(url).hostname.replace(/^www\./, '');

// Technologies from our own stack, floating around the window like modules plugged into it.
const modules = [
  { slug: 'react', name: 'React', place: '-left-10 top-20', delay: '0s' },
  { slug: 'nodejs', name: 'Node.js', place: '-right-8 top-40', delay: '-2s' },
  { slug: 'mongodb', name: 'MongoDB', place: '-left-12 bottom-32', delay: '-4s' },
];

/** Real client websites, one after another, so a visitor sees the actual work straight away. */
export default function HeroVisual() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const project = slides[index];

  useEffect(() => {
    if (reduce || paused) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 4200);
    return () => clearTimeout(timer);
  }, [index, paused, reduce]);

  return (
    <div
      className="relative mx-auto w-full max-w-xl py-2 lg:max-w-none"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {modules.map((m) => (
        <span key={m.slug} style={{ animationDelay: m.delay }} className={`float-y glass pointer-events-none absolute z-10 hidden items-center gap-2 rounded-xl border border-primary/40 px-3 py-2 text-xs font-semibold shadow-[0_0_28px_-8px_var(--color-primary)] xl:flex ${m.place}`}>
          <span className="text-primary"><TechIcon slug={m.slug} size={16} /></span>
          {m.name}
        </span>
      ))}
      <div className="hud-frame">
        <div className="glass overflow-hidden rounded-[calc(1.5rem-1px)] shadow-2xl shadow-primary/25">
          <div className="flex items-center gap-2 border-b border-ink/10 px-4 py-3">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-ink/25" />
            <p className="ml-3 flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-bg/70 px-3 py-1 text-xs text-muted">
              <Lock size={11} aria-hidden="true" className="shrink-0 text-success" />
              <span className="truncate">{domain(project.liveUrl)}</span>
            </p>
          </div>

          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name} (new tab)`} className="relative block aspect-[8/5] overflow-hidden bg-surface">
            <AnimatePresence initial={false}>
              <motion.img
                key={project.slug}
                src={project.image}
                alt={`${project.name} website`}
                width="1200"
                height="750"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-top"
                initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
              />
            </AnimatePresence>
          </a>

          <div className="flex items-center justify-between gap-3 border-t border-ink/10 px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold">{project.name}</p>
              <p className="truncate text-xs text-muted">{project.category}</p>
            </div>
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/50 bg-primary/10 px-4 py-2 text-xs font-semibold transition-colors hover:bg-primary/20">
              Visit live site <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-3 flex justify-center">
        {slides.map((p, i) => (
          <button key={p.slug} type="button" onClick={() => setIndex(i)} aria-label={`Show ${p.name}`} aria-pressed={i === index} className="group p-1.5">
            <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-7 bg-primary' : 'w-1.5 bg-ink/25 group-hover:bg-ink/50'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
