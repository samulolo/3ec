// Silhueta de cidade em traço fino (SVG gerado, original). Usa currentColor.
// Os prédios são gerados de forma determinística para o desenho ser sempre igual.

function rand(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const W = 1600;
const H = 360;

function buildings() {
  const r = rand(7);
  const out = [];
  let x = 0;
  while (x < W) {
    const w = 40 + Math.floor(r() * 70);
    const h = 80 + Math.floor(r() * 240);
    out.push({ x, w, h, roof: r() });
    x += w + 6 + Math.floor(r() * 10);
  }
  return out;
}

const BUILDINGS = buildings();

export default function CitySkyline({ className = "" }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="city-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.55" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id="city-mask">
          <rect width={W} height={H} fill="url(#city-fade)" />
        </mask>
      </defs>
      <g mask="url(#city-mask)" stroke="currentColor" strokeWidth="1">
        {BUILDINGS.map((b, i) => {
          const top = H - b.h;
          const cols = Math.max(2, Math.floor(b.w / 18));
          const rows = Math.floor(b.h / 22);
          return (
            <g key={i}>
              <rect x={b.x} y={top} width={b.w} height={b.h} />
              {b.roof > 0.7 && <line x1={b.x + b.w / 2} y1={top} x2={b.x + b.w / 2} y2={top - 30} />}
              {b.roof > 0.45 && b.roof <= 0.7 && <rect x={b.x + b.w * 0.25} y={top - 12} width={b.w * 0.5} height={12} />}
              {/* janelas */}
              {Array.from({ length: rows }, (_, ry) =>
                Array.from({ length: cols }, (_, cx) => {
                  const ww = (b.w - 8) / cols - 4;
                  return (
                    <rect
                      key={`${ry}-${cx}`}
                      x={b.x + 6 + cx * ((b.w - 8) / cols)}
                      y={top + 10 + ry * 22}
                      width={Math.max(ww, 3)}
                      height={10}
                      strokeOpacity="0.5"
                    />
                  );
                })
              )}
            </g>
          );
        })}
        <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} />
      </g>
    </svg>
  );
}
