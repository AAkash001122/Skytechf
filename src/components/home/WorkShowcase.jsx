import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { projects, workedAs } from '../../config/projects';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';
import Button from '../Button';

/** The founder's earlier work: a list on one side, the selected project on the other. */
export default function WorkShowcase() {
  const [slug, setSlug] = useState(projects[0].slug);
  const project = projects.find((p) => p.slug === slug);

  return (
    <Section id="work">
      <SectionHeading
        eyebrow="Founder’s experience"
        title="Hands-on experience behind SkyTech"
        text="Before starting SkyTech, our founder Akash Singh built or worked on these products: some solo, some in a team and some as part of a job."
      />
      <Reveal className="mt-12">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {projects.map((p) => {
              const on = p.slug === slug;
              return (
                <li key={p.slug} className="shrink-0 lg:shrink">
                  <button type="button" aria-pressed={on} onClick={() => setSlug(p.slug)} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${on ? 'border-primary/70 bg-primary/10 shadow-[0_0_28px_-12px_var(--color-primary)]' : 'border-line bg-surface/60 hover:border-primary/40'}`}>
                    <span className="min-w-0 flex-1">
                      <span className="block whitespace-nowrap font-semibold">{p.name}</span>
                      <span className="hidden text-xs text-muted lg:block">{p.category}</span>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" className={`hidden shrink-0 transition-transform lg:block ${on ? 'translate-x-1 text-primary' : 'text-muted'}`} />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="tech-card card-bright overflow-hidden rounded-3xl border border-ink/10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article key={project.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="grid gap-5 p-5 sm:grid-cols-[1.1fr_1fr] sm:p-6">
                <img src={project.image} alt={`${project.name} screenshot`} loading="lazy" width="1200" height="750" className="aspect-[16/10] w-full self-start rounded-2xl border border-line object-cover object-top" />
                <div className="flex flex-col">
                  <p className="w-fit rounded-full border border-success/40 bg-success/10 px-3 py-1 text-xs font-semibold text-success">{workedAs[project.workedAs] ?? 'Founder’s experience'}</p>
                  <h3 className="mt-3 text-2xl font-bold">{project.name}</h3>
                  <p className="mt-2 text-sm text-muted">{project.summary}</p>
                  {project.tech.length > 0 && (
                    <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-1.5">
                      {project.tech.map((t) => <li key={t} className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">{t}</li>)}
                    </ul>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-4 pt-5 text-sm font-semibold">
                    <Link to={`/portfolio#${project.slug}`} className="inline-flex items-center gap-1 text-primary-text">Details <ArrowRight size={14} aria-hidden="true" /></Link>
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink">Open website <ArrowUpRight size={14} aria-hidden="true" /></a>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
      <div className="mt-8">
        <Button to="/portfolio" variant="secondary">See the full experience <ArrowRight size={16} aria-hidden="true" /></Button>
      </div>
    </Section>
  );
}
