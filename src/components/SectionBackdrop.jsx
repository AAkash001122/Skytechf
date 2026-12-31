/** One soft, still glow per section: the page already has a single moving layer (the waves). */
export default function SectionBackdrop({ variant }) {
  const side = variant === 'nodes' || variant === 'grid' ? '15%' : '82%';
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{ background: `radial-gradient(55% 45% at ${side} 20%, color-mix(in srgb, var(--color-blue) 11%, transparent), transparent 75%)` }}
    />
  );
}
