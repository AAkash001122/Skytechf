/** Brand logo from simple-icons on a tile tinted with the brand colour. */
export default function BrandIcon({ platform, size = 22, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl p-3 text-white shadow-lg ${className}`}
      style={{ background: `linear-gradient(135deg, ${platform.color}, color-mix(in srgb, ${platform.color} 55%, #000))`, boxShadow: `0 12px 30px -12px ${platform.color}` }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d={platform.icon.path} />
      </svg>
    </span>
  );
}
