import Reveal from './Reveal';
import CircuitDivider from './CircuitDivider';
import SectionBackdrop from './SectionBackdrop';

export function Container({ className = '', children }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function SectionHeading({ eyebrow, title, text, className = '' }) {
  return (
    <Reveal className={`relative max-w-2xl ${className}`}>
      <span aria-hidden="true" className={`heading-glow top-1/2 -translate-y-1/2 ${className.includes('text-center') ? 'left-1/2 -translate-x-1/2' : '-left-10'}`} />
      {eyebrow && (
        <p className={`mb-4 flex ${className.includes('text-center') ? 'justify-center' : ''}`}>
          <span className="hud-tag">
            <i aria-hidden="true" />
            {eyebrow}
            <b aria-hidden="true" />
          </span>
        </p>
      )}
      <h2 className="text-balance text-3xl font-bold sm:text-4xl md:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-lg text-muted">{text}</p>}
    </Reveal>
  );
}

/** `bg` adds an animated IT-themed backdrop (see SectionBackdrop for the variants). */
export default function Section({ id, className = '', bg, children }) {
  return (
    <section id={id} className={`py-20 sm:py-28 ${bg ? 'relative isolate overflow-hidden' : ''} ${className}`}>
      {bg && <SectionBackdrop variant={bg} />}
      {bg && <CircuitDivider />}
      <Container className={bg ? 'relative' : ''}>{children}</Container>
    </section>
  );
}
