import { ArrowUpRight } from 'lucide-react';
import { projects } from '../../config/projects';
import { site } from '../../config/site';
import { Container } from '../Section';

const live = projects.filter((p) => p.liveUrl);
const domain = (url) => new URL(url).hostname.replace(/^www\./, '');

// Every number here is counted from the site's own content.
const stats = [
  { value: live.length, label: 'live websites built' },
  { value: site.services.length, label: 'services' },
  { value: site.process.length, label: 'step delivery process' },
];

/** Facts strip and a running ticker of the live websites, along the bottom of the hero. */
export default function HeroTelemetry() {
  return (
    <div className="relative border-y border-line bg-bg/60 backdrop-blur">
      <Container className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:gap-8">
        <dl className="flex shrink-0 justify-between gap-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{s.label}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-primary">{String(s.value).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
        <div className="ticker relative min-w-0 flex-1 overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}>
          <div className="marquee flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex">
                {live.map((p) => (
                  <li key={p.slug} className="pr-3">
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined} className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/70 px-4 py-2 font-mono text-xs transition-colors hover:border-accent hover:text-primary">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
                      {domain(p.liveUrl)}
                      <ArrowUpRight size={12} aria-hidden="true" className="opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
