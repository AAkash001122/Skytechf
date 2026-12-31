/** The line between two sections, drawn like a circuit: data runs along the traces into a small chip. */
export default function CircuitDivider() {
  const trace = 'M0 12H150L162 4H250L262 12H344';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex -translate-y-px justify-center overflow-hidden">
      <svg viewBox="0 0 800 24" className="h-6 w-full max-w-4xl shrink-0" fill="none">
        {[undefined, 'translate(800 0) scale(-1 1)'].map((flip) => (
          <g key={flip ?? 'left'} transform={flip}>
            <path d={trace} className="stroke-primary/25" />
            <path d={trace} className="dash-flow stroke-primary/80" />
            <circle cx="150" cy="12" r="2.5" className="fill-primary" />
          </g>
        ))}
        <rect x="380" y="2" width="40" height="20" rx="5" className="fill-surface stroke-primary/70" />
        {[388, 396, 404, 412].map((x) => <path key={x} d={`M${x} 0V2M${x} 22V24`} className="stroke-primary/70" />)}
        <path d="M344 12H380M420 12H456" className="stroke-primary/50" />
        <circle cx="400" cy="12" r="3.5" className="node-pulse fill-success" style={{ transformOrigin: '400px 12px' }} />
      </svg>
    </div>
  );
}
