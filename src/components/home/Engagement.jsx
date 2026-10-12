import { useState } from 'react';
import { ArrowRight, Check, Flag, Timer, Users } from 'lucide-react';
import { site } from '../../config/site';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';
import Button from '../Button';
import SpotlightCard from '../SpotlightCard';
import EngagementVisual from './EngagementVisual';

const icons = { milestones: Flag, clock: Timer, team: Users };

/** Pick a model: hovering, focusing or clicking a card makes it the active one (neon border, primary CTA). */
export default function Engagement() {
  const recommended = Math.max(0, site.engagement.findIndex((m) => m.highlight));
  const [active, setActive] = useState(recommended);

  return (
    <Section className="border-y border-line bg-surface/30" bg="grid">
      <SectionHeading
        eyebrow="Engagement models"
        title="Work with us the way that suits you"
        text="Pick the model that fits your project. We will recommend one after a short call."
      />
      <div className="mt-12 grid gap-5 lg:grid-cols-3" role="radiogroup" aria-label="Engagement model">
        {site.engagement.map((m, i) => {
          const selected = active === i;
          const Icon = icons[m.visual] ?? Flag;
          return (
            <Reveal key={m.title} delay={i * 0.07} className="h-full">
              <SpotlightCard
                className={`h-full rounded-3xl border p-7 transition-[border-color,box-shadow,background-color] duration-300 ${
                  selected
                    ? 'border-primary/70 bg-surface shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-primary)_40%,transparent),0_24px_60px_-24px_color-mix(in_srgb,var(--color-primary)_55%,transparent)]'
                    : 'border-line bg-surface/80 hover:border-accent/50'
                }`}
              >
                <div
                  role="radio"
                  aria-checked={selected}
                  tabIndex={0}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setActive(i); }
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setActive((i + 1) % site.engagement.length); }
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setActive((i - 1 + site.engagement.length) % site.engagement.length); }
                  }}
                  className="flex h-full flex-col rounded-2xl outline-offset-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-widest text-success/80">MODEL 0{i + 1}</span>
                    {m.highlight ? (
                      <span className="rounded-full border border-primary/50 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">Popular</span>
                    ) : (
                      <span className={`flex size-8 items-center justify-center rounded-lg border transition-colors ${selected ? 'border-primary/50 bg-primary/10 text-primary' : 'border-line text-muted'}`}>
                        <Icon size={16} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="mt-5"><EngagementVisual type={m.visual} /></div>
                  <h3 className="text-2xl font-semibold">{m.title}</h3>
                  <p className="mt-3 text-muted">{m.text}</p>
                  <ul className="mt-6 flex-1 space-y-3">
                    {m.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-sm">
                        <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />{p}
                      </li>
                    ))}
                  </ul>
                  <Button to="/contact" variant={selected ? 'primary' : 'secondary'} className="mt-8" aria-label={`Get a quote for ${m.title}`}>
                    Get a quote <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                </div>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
