import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Database, MonitorSmartphone, ServerCog } from 'lucide-react';
import TechIcon from '../TechIcon';

// What a product is made of, in the client's words, for the four things people ask for most.
const solutions = [
  { id: 'store', name: 'Online store', layers: ['Product pages, cart and checkout', 'Orders, payments and stock', 'Products and customers, stored safely'] },
  { id: 'saas', name: 'SaaS product', layers: ['Dashboards your users sign in to', 'Plans, billing and user roles', 'Each customer’s data kept separate'] },
  { id: 'crm', name: 'CRM / ERP', layers: ['Screens your team uses every day', 'Leads, approvals and reports', 'One record of your whole business'] },
  { id: 'app', name: 'Web app', layers: ['Works on phone and computer', 'Secure sign-in and automation', 'Fast, backed-up database'] },
];
const tiers = [
  { label: 'What your customers see', icon: MonitorSmartphone, tech: ['react', 'nextjs', 'tailwind'] },
  { label: 'How it works', icon: ServerCog, tech: ['nodejs', 'express', 'python'] },
  { label: 'Where data lives', icon: Database, tech: ['mongodb', 'postgresql', 'docker'] },
];

/** An interactive blueprint: pick a product and see the three layers it is built from. */
export default function HeroVisual() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const solution = solutions[index];

  useEffect(() => {
    if (reduce || paused) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % solutions.length), 4500);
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
      <div className="hud-frame">
        <div className="glass relative overflow-hidden rounded-[calc(1.5rem-1px)] p-4 shadow-2xl shadow-primary/25 sm:p-5">
          <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-25" />
          <p className="relative text-sm font-semibold">What do you want to build?</p>
          <div role="group" aria-label="Choose a product" className="relative mt-3 flex flex-wrap gap-2">
            {solutions.map((s, i) => (
              <button key={s.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${i === index ? 'border-primary bg-primary text-bg shadow-[0_0_20px_-4px_var(--color-primary)]' : 'border-line hover:border-primary/60'}`}>
                {s.name}
              </button>
            ))}
          </div>

          <ol className="relative mt-4">
            {tiers.map((tier, i) => (
              <li key={tier.label}>
                {i > 0 && (
                  <span aria-hidden="true" className="flex h-5 justify-center gap-10">
                    {[0, 1, 2].map((k) => <span key={k} className="data-flow block h-px w-5 translate-y-2.5 rotate-90" style={{ animationDelay: `${k * -0.4}s` }} />)}
                  </span>
                )}
                <div className="rounded-2xl border border-primary/30 bg-bg/70 p-3.5 shadow-[0_18px_30px_-22px_var(--color-primary)]" style={{ marginInline: `${(2 - i) * 0.6}rem` }}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary/10 text-primary">
                      <tier.icon size={19} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-widest text-muted">{tier.label}</span>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={solution.id} className="block text-sm font-medium" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22, delay: i * 0.06 }}>
                          {solution.layers[i]}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <span aria-hidden="true" className="hidden shrink-0 gap-1.5 text-muted sm:flex">
                      {tier.tech.map((slug) => <TechIcon key={slug} slug={slug} size={14} />)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <Link to="/contact" className="btn-shine relative mt-4 flex items-center justify-center gap-2 rounded-xl border border-primary/50 bg-primary/10 py-3 text-sm font-semibold transition-colors hover:bg-primary/20">
            Get a quote for your {solution.name.replace('Online store', 'online store').replace('Web app', 'web app')} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
