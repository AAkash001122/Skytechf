import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { site } from '../../config/site';
import useLite from '../../hooks/useLite';
import { Container } from '../Section';
import Button from '../Button';
import MedalStage from '../MedalStage';
import HeroTelemetry from './HeroTelemetry';
import NetworkCanvas from './NetworkCanvas';

const promises = ['Weekly progress demos', 'You own the code', 'Support after launch'];
const outcomes = ['grow your business.', 'scale your startup.', 'automate your work.', 'win more customers.'];

/** The end of the headline, changing every few seconds. */
function Outcome() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduce) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % outcomes.length), 3200);
    return () => clearInterval(timer);
  }, [reduce]);
  return (
    <span className="block min-h-[1.15em]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={index} className="text-serif inline-block" initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -22, filter: 'blur(8px)' }} transition={{ duration: 0.4 }}>
          {outcomes[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function Hero() {
  const lite = useLite();
  return (
    <section className="relative isolate overflow-hidden pt-10 lg:pt-12">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="cyber-floor pointer-events-none absolute inset-x-0 bottom-0 h-72" />
      {!lite && <NetworkCanvas className="opacity-70" />}

      <Container className="relative grid items-center gap-10 pb-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09 } } }}>
          <motion.p variants={item} className="glass inline-flex items-center gap-2.5 rounded-full border border-success/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-ink/80">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            {site.status}
          </motion.p>

          <motion.h1 variants={item} className="mt-5 text-[clamp(2.1rem,4.4vw,3.6rem)] font-bold leading-[1.1]">
            <span className="sr-only">{site.tagline}</span>
            <span aria-hidden="true">
              We build web and software to help you
              <Outcome />
            </span>
          </motion.h1>

          <motion.p variants={item} className="mt-4 max-w-xl text-base text-muted sm:text-lg">{site.valueProp}</motion.p>

          <motion.div variants={item} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button to="/contact" className="px-7 py-3.5 text-base">
              Start Your Project <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button to="/portfolio" variant="secondary" className="px-7 py-3.5 text-base">Founder’s experience</Button>
          </motion.div>

          <motion.ul variants={item} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/85">
            {promises.map((text) => (
              <li key={text} className="flex items-center gap-2">
                <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-success/15 text-success"><Check size={12} strokeWidth={3} /></span>
                {text}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease: 'easeOut' }} className="min-w-0">
          <MedalStage />
          <p className="mt-2 text-center text-2xl font-bold sm:text-3xl">Your idea, <em className="text-serif">without limits.</em></p>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted">Design, development and support for your product, in one place.</p>
        </motion.div>
      </Container>

      <HeroTelemetry />
    </section>
  );
}
