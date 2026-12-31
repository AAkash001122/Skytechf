import useLite from '../hooks/useLite';
import WaveField from './WaveField';

/** Site-wide background: flowing waves over drifting aurora light. Phones get a lighter version of the waves. */
export default function AmbientBackground() {
  const lite = useLite();
  if (lite) {
    return (
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh]" style={{ background: 'radial-gradient(80% 45% at 15% 20%, color-mix(in srgb, var(--color-blue) 12%, transparent), transparent), radial-gradient(70% 40% at 90% 70%, color-mix(in srgb, var(--color-primary) 7%, transparent), transparent)' }}>
        <WaveField lite className="opacity-70" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <i className="aurora" />
      <i className="aurora aurora-two" />
      <i className="aurora aurora-three" />
      <WaveField />
    </div>
  );
}
