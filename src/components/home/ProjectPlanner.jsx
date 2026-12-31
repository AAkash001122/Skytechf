import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { budgetRanges, projectTypes, whatsappLink } from '../../config/site';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';

const timelines = ['As soon as possible', 'In 1–2 months', 'In 3 months or later', 'Just exploring'];
const questions = [
  { key: 'projectType', label: 'What do you need?', options: projectTypes },
  { key: 'budget', label: 'Your budget', options: budgetRanges },
  { key: 'timeline', label: 'When do you want to start?', options: timelines },
];

/** Three taps and the visitor has a ready-to-send enquiry, on WhatsApp or in the contact form. */
export default function ProjectPlanner() {
  const [answers, setAnswers] = useState({});
  const done = questions.filter((q) => answers[q.key]).length;
  const message = [
    'Hi SkyTech, I would like to discuss a project.',
    answers.projectType && `Need: ${answers.projectType}`,
    answers.budget && `Budget: ${answers.budget}`,
    answers.timeline && `Start: ${answers.timeline}`,
  ].filter(Boolean).join('\n');

  return (
    <Section id="plan" className="bright-bg">
      <SectionHeading eyebrow="Plan your project" title="Tell us what you need in three taps" text="No long forms. Choose your answers and send them to us; we reply within one working day." className="mx-auto text-center" />
      <Reveal className="mt-12">
        <div className="hud-frame">
          <div className="grid gap-8 rounded-[calc(1.5rem-1px)] bg-surface p-5 sm:p-8 lg:grid-cols-[1.5fr_1fr]">
            <div className="space-y-7">
              {questions.map((q, i) => (
                <fieldset key={q.key}>
                  <legend className="mb-3 flex items-center gap-3 font-semibold">
                    <span aria-hidden="true" className={`flex size-7 items-center justify-center rounded-lg border text-xs font-bold ${answers[q.key] ? 'border-success bg-success/15 text-success' : 'border-primary/50 text-primary'}`}>
                      {answers[q.key] ? <Check size={14} strokeWidth={3} /> : i + 1}
                    </span>
                    {q.label}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {q.options.map((option) => {
                      const on = answers[q.key] === option;
                      return (
                        <button key={option} type="button" aria-pressed={on} onClick={() => setAnswers((a) => ({ ...a, [q.key]: on ? undefined : option }))} className={`rounded-full border px-4 py-2 text-sm transition-all ${on ? 'border-primary bg-primary font-semibold text-bg shadow-[0_0_22px_-6px_var(--color-primary)]' : 'border-line hover:-translate-y-0.5 hover:border-primary/60'}`}>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="flex flex-col rounded-2xl border border-line bg-bg/60 p-5">
              <div className="flex items-center justify-between text-sm">
                <h3 className="font-semibold">Your enquiry</h3>
                <span className="text-muted">{done} of {questions.length}</span>
              </div>
              <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-linear-to-r from-primary to-blue transition-all duration-500" style={{ width: `${(done / questions.length) * 100}%` }} />
              </div>
              <p aria-live="polite" className="mt-4 flex-1 whitespace-pre-line text-sm leading-6 text-ink/85">{message}</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-bg transition-transform hover:-translate-y-0.5">
                  <MessageCircle size={17} aria-hidden="true" /> Send on WhatsApp
                </a>
                <Link to="/contact" state={{ projectType: answers.projectType, budget: answers.budget }} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold transition-colors hover:border-primary/60">
                  Use the contact form <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
