import useLite from '../hooks/useLite';
import { CircuitBackdrop } from './welcome/WelcomeIntro';

/** Site-wide background: slow glow orbs and faint flowing circuit lines. Still gradients on phones. */
export default function AmbientBackground() {
  const lite = useLite();
  if (lite) {
    return <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ background: 'radial-gradient(80% 45% at 15% 20%, color-mix(in srgb, var(--color-blue) 12%, transparent), transparent), radial-gradient(70% 40% at 90% 70%, color-mix(in srgb, var(--color-primary) 7%, transparent), transparent)' }} />;
  }
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="orb-a absolute -left-[15%] top-[10%] h-[60vmax] w-[60vmax] rounded-full will-change-transform"
        style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--color-blue) 14%, transparent), transparent)' }}
      />
      <div
        className="orb-b absolute -right-[20%] top-[45%] h-[55vmax] w-[55vmax] rounded-full will-change-transform"
        style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--color-primary) 8%, transparent), transparent)' }}
      />
      <CircuitBackdrop className="opacity-[0.12]" />
    </div>
  );
}
