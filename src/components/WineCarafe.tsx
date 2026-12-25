/** Mezza larghezza interna della caraffa, riga per riga: collo, spalla, pancia. */
const HALF_WIDTHS = Array.from({ length: 60 }, (_, y) => {
  if (y < 3) return 9 - y;
  if (y < 16) return 6;
  if (y < 32) return 6 + Math.round(12 * Math.sin(((y - 16) / 16) * (Math.PI / 2)));
  if (y < 54) return 18;
  return 18 - Math.round(((y - 53) / 6) ** 2 * 4);
});
const CENTER = 22;
/** La riga dell'obiettivo sta sulla spalla: sopra, il vino trabocca nel collo. */
const FULL_AT = 18;
const BOTTOM = HALF_WIDTHS.length;

/**
 * L'obiettivo della manche, in vino: la caraffa si riempie a ogni presa e
 * quando arriva alla riga la manche e' vinta. Il numero sta gia' scritto sopra.
 */
export function WineCarafe({ progress, done }: { progress: number; done: boolean }) {
  const level = progress <= 0 ? BOTTOM + 2 : BOTTOM - (BOTTOM - FULL_AT) * Math.min(100, Math.max(0, progress)) / 100;
  return (
    <svg className="wine-carafe" data-done={done || undefined} viewBox="0 0 44 63" shapeRendering="crispEdges" aria-hidden>
      <defs>
        <clipPath id="carafe-inside">
          {HALF_WIDTHS.map((half, y) => <rect key={y} x={CENTER - half} y={y} width={half * 2} height={1.05} />)}
        </clipPath>
      </defs>
      {HALF_WIDTHS.map((half, y) => <rect key={y} x={CENTER - half - 2} y={y} width={half * 2 + 4} height={1.05} fill="#17100c" />)}
      <rect x={CENTER - 16} y={BOTTOM} width={32} height={2} fill="#17100c" />
      <g clipPath="url(#carafe-inside)">
        <rect width="44" height="60" fill="#3d4a47" />
        <g className="wine-level" style={{ transform: `translateY(${level}px)` }}>
          <g className="wine-wave">
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 6 - 12} y={i % 2 ? -1 : 0} width="6" height="70" className="wine-body" />)}
            {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 6 - 12} y={i % 2 ? -1 : 0} width="6" height="1.5" className="wine-foam" />)}
          </g>
        </g>
        <rect x={CENTER - 14} y={34} width={2} height={15} fill="#fff" opacity=".28" />
        <rect x={CENTER - 11} y={30} width={2} height={5} fill="#fff" opacity=".28" />
      </g>
      <path d={`M${CENTER - 10} ${FULL_AT}h20`} stroke="#ffe08a" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}
