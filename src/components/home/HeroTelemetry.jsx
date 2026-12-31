import TechIcon from '../TechIcon';
import { site } from '../../config/site';
import { Container } from '../Section';

const tech = site.techGroups.flatMap((g) => g.items);

// Every number here is counted from the site's own content.
const stats = [
  { value: site.services.length, label: 'services we offer' },
  { value: site.process.length, label: 'steps from idea to launch' },
  { value: tech.length, label: 'technologies we use' },
];

/** Facts strip and a running ticker of our technologies, along the bottom of the hero. */
export default function HeroTelemetry() {
  return (
    <div className="relative border-y border-line bg-bg/60 backdrop-blur">
      <Container className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:gap-8">
        <dl className="flex shrink-0 justify-between gap-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[11px] uppercase tracking-wider text-muted">{s.label}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-primary">{String(s.value).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
        <div className="ticker relative min-w-0 flex-1 overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}>
          <div className="marquee flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex">
                {tech.map((t) => (
                  <li key={t.slug} className="pr-3">
                    <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/70 px-4 py-2 text-xs font-medium">
                      <span className="text-primary"><TechIcon slug={t.slug} size={14} /></span>
                      {t.name}
                    </span>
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
