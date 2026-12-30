/** A brand's logo path, or its letters when there is no logo. */
export function BrandGlyph({ icon, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {icon.path ? <path d={icon.path} /> : <text x="12" y="13" textAnchor="middle" dominantBaseline="middle" fontSize={icon.text.length > 1 ? 14 : 22} fontWeight="800">{icon.text}</text>}
    </svg>
  );
}

/** Brand logo on a tile tinted with the brand colour. */
export default function BrandIcon({ platform, size = 22, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl p-3 text-white shadow-lg ${className}`}
      style={{ background: `linear-gradient(135deg, ${platform.color}, color-mix(in srgb, ${platform.color} 55%, #000))`, boxShadow: `0 12px 30px -12px ${platform.color}` }}
    >
      <BrandGlyph icon={platform.icon} size={size} />
    </span>
  );
}
