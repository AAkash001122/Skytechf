import { useState } from 'react';
import { Plus } from 'lucide-react';
import { site } from '../../config/site';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';

/** Single-open accordion. Height animates via grid rows; closed panels are inert so they are skipped by keyboard and screen readers. */
export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <Section className="border-t border-line bg-surface/30" bg="network">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="FAQ" title="Questions we hear often" text="Cannot find your answer? Message us and we will reply within one working day." />
        <ul className="space-y-3">
          {site.faqs.map((f, i) => {
            const open = openIndex === i;
            return (
              <li key={f.q}>
                <Reveal delay={i * 0.05}>
                  <div
                    className={`group relative overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow] duration-300 ${
                      open
                        ? 'border-primary/50 bg-surface shadow-[0_18px_44px_-26px_color-mix(in_srgb,var(--color-primary)_60%,transparent)]'
                        : 'border-line bg-surface/60 hover:border-accent/50 hover:bg-surface'
                    }`}
                  >
                    <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-0.5 bg-linear-to-b from-primary to-success transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
                    <h3>
                      <button
                        type="button"
                        id={`faq-btn-${i}`}
                        aria-expanded={open}
                        aria-controls={`faq-panel-${i}`}
                        onClick={() => setOpenIndex(open ? -1 : i)}
                        className="flex w-full items-center gap-4 px-5 py-5 text-left text-lg font-semibold sm:px-6"
                      >
                        <span aria-hidden="true" className={`font-mono text-xs tracking-widest transition-colors ${open ? 'text-success' : 'text-muted'}`}>{String(i + 1).padStart(2, '0')}</span>
                        <span className="flex-1">{f.q}</span>
                        <span
                          aria-hidden="true"
                          className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${open ? 'rotate-45 border-primary/60 bg-primary/15 text-primary' : 'border-line text-muted group-hover:border-accent group-hover:text-ink'}`}
                        >
                          <Plus size={16} />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-btn-${i}`}
                      inert={!open}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-6 pl-[3.75rem] pt-3 text-muted sm:px-6 sm:pb-6 sm:pl-[4.25rem]">{f.a}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
