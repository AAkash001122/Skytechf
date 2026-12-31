import { ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal';
import Button from './Button';
import { workedAs } from '../config/projects';

function Visual({ project }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={`${project.name} screenshot`}
        loading="lazy"
        width="800"
        height="500"
        className="aspect-[16/10] w-full rounded-2xl border border-line object-cover"
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={project.name}
      className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-6 text-center"
    >
      <span className="font-display text-2xl font-semibold">{project.name}</span>
      <span className="text-sm text-muted">{project.category}</span>
    </div>
  );
}

export default function ProjectCase({ project, index }) {
  const flip = index % 2 === 1;
  return (
    <Reveal>
      <article id={project.slug} className="scroll-mt-24 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className={flip ? 'lg:order-2' : ''}><Visual project={project} /></div>
        <div className="space-y-5">
          <div>
            <p className="mb-2 w-fit rounded-full border border-success/40 bg-success/10 px-3 py-1 text-xs font-semibold text-success">{workedAs[project.workedAs] ?? 'Founder’s experience'}</p>
            <p className="text-sm text-muted">{project.category}</p>
            <h3 className="mt-1 text-3xl font-bold">{project.name}</h3>
            <p className="mt-2 text-muted">{project.summary}</p>
          </div>
          {project.features?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-widest text-accent-text">Product features</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                {project.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          )}
          {project.tech?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-widest text-accent-text">Tech used</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3 py-1 text-sm text-accent-text">{t}</li>
                ))}
              </ul>
            </div>
          )}
          {project.liveUrl && (
            <Button href={project.liveUrl} variant="secondary" aria-label={`Open website: ${project.name} (opens in a new tab)`}>
              Open website <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
      </article>
    </Reveal>
  );
}
