import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects } from '../../config/projects';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';
import Button from '../Button';

const domain = (url) => new URL(url).hostname.replace(/^www\./, '');

/** Every project on the Home page; the full story of each is on Our Work. */
export default function WorkShowcase() {
  return (
    <Section id="work">
      <SectionHeading eyebrow="Our Work" title="Live products we have built" text="Open any of them: these are real websites running today." />
      <div className="mt-12 grid justify-center gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.08} className="h-full">
            <article className="tech-card group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-[0_24px_60px_-30px_var(--color-primary)]">
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} (new tab)`} className="relative block overflow-hidden">
                <img src={p.image} alt={`${p.name} website`} loading="lazy" width="800" height="500" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 font-mono text-[11px] text-white backdrop-blur">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-success" /> {domain(p.liveUrl)}
                </span>
              </a>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs uppercase tracking-widest text-accent-text">{p.category}</p>
                <h3 className="mt-1.5 text-xl font-semibold">{p.name}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{p.summary}</p>
                <div className="mt-4 flex items-center justify-between gap-3 text-sm font-semibold">
                  <Link to={`/portfolio#${p.slug}`} className="text-muted transition-colors hover:text-primary-text">Details</Link>
                  <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary-text">
                    Visit site <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <div className="mt-8">
        <Button to="/portfolio" variant="secondary">See all project details <ArrowRight size={16} aria-hidden="true" /></Button>
      </div>
    </Section>
  );
}
