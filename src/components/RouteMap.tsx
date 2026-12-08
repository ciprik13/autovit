import { tokens } from "@/lib/tokens";

export type RouteMapLabels = { usa: string; europe: string; korea: string; china: string; home: string };

/**
 * A schematic, not a map: the four markets sit roughly where they are (west and east of Moldova)
 * and their routes converge, getting lighter, on Chișinău, the one lit point.
 * Decorative: the country list next to it says the same thing in words.
 */
export function RouteMap({ labels }: { labels: RouteMapLabels }) {
  const origins = [
    { x: 34, y: 58, label: labels.usa, d: "M34 58 C 84 150, 150 152, 202 152", side: "w" },
    { x: 124, y: 104, label: labels.europe, d: "M124 104 Q 160 150, 202 152", side: "w" },
    { x: 300, y: 104, label: labels.china, d: "M300 104 Q 262 150, 218 152", side: "e" },
    { x: 386, y: 58, label: labels.korea, d: "M386 58 C 336 150, 270 152, 218 152", side: "e" },
  ] as const;
  return (
    <svg viewBox="0 0 420 210" className="w-full max-w-[420px]" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="route-w" gradientUnits="userSpaceOnUse" x1="34" y1="0" x2="202" y2="0">
          <stop offset="0" stopColor={tokens.steel} />
          <stop offset="1" stopColor={tokens.headlight} />
        </linearGradient>
        <linearGradient id="route-e" gradientUnits="userSpaceOnUse" x1="386" y1="0" x2="218" y2="0">
          <stop offset="0" stopColor={tokens.steel} />
          <stop offset="1" stopColor={tokens.headlight} />
        </linearGradient>
        <radialGradient id="route-glow">
          <stop offset="0" stopColor={tokens.headlight} stopOpacity="0.45" />
          <stop offset="1" stopColor={tokens.headlight} stopOpacity="0" />
        </radialGradient>
      </defs>
      {origins.map((o) => (
        <g key={o.label}>
          <path d={o.d} fill="none" stroke={`url(#route-${o.side})`} strokeWidth="1.25" strokeLinecap="round" />
          <circle cx={o.x} cy={o.y} r="3.5" fill={tokens.silver} />
          <text x={o.x} y={o.y - 14} textAnchor="middle" fill={tokens.silver} fontSize="13" className="font-body">
            {o.label}
          </text>
        </g>
      ))}
      <circle cx="210" cy="152" r="40" fill="url(#route-glow)" />
      <circle cx="210" cy="152" r="11" fill="none" stroke={tokens.headlight} strokeOpacity="0.5" />
      <circle cx="210" cy="152" r="5.5" fill={tokens.headlight} />
      <text x="210" y="190" textAnchor="middle" fill={tokens.white} fontSize="14" fontWeight="600" className="font-heading">
        {labels.home}
      </text>
    </svg>
  );
}
