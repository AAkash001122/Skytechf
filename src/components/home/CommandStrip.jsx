import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Container } from '../Section';

/** A thin terminal line between sections: the command types itself when it scrolls into view. */
export default function CommandStrip({ command, result }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const count = reduce ? command.length : typed;
  const done = count >= command.length;

  useEffect(() => {
    if (!inView || done) return undefined;
    const timer = setTimeout(() => setTyped((n) => n + 1), 38);
    return () => clearTimeout(timer);
  }, [inView, typed, done]);

  return (
    <div ref={ref} aria-hidden="true" className="theme-dark relative overflow-hidden border-y border-line bg-[#050914] py-2.5 font-mono text-xs">
      <span className="section-rule" />
      <Container className="flex items-center gap-3">
        <span className="text-success">skytech:~$</span>
        <span className="min-w-0 truncate text-ink">
          {command.slice(0, count)}
          {!done && <span className="caret ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-success" />}
        </span>
        <span className={`ml-auto shrink-0 items-center gap-3 transition-opacity duration-500 ${done ? 'opacity-100' : 'opacity-0'} flex`}>
          <span className="hidden text-muted sm:inline">{result}</span>
          <span className="rounded border border-success/40 bg-success/10 px-1.5 text-success">OK</span>
        </span>
      </Container>
    </div>
  );
}
