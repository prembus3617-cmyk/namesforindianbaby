import { NAKSHATRAS, RASHIS } from '@/lib/vedicAstrology';

const C = 200; // centre of the 400×400 drawing
const polar = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Decorative sky chart for the home hero: the 12 rashis as sectors and the 27 nakshatras as stars around them,
 * each nakshatra's four padas drawn as small ticks. Purely visual, so it is hidden from screen readers.
 */
export default function NakshatraWheel({ className = '' }: { className?: string }) {
    const nakStep = 360 / NAKSHATRAS.length;
    const rashiStep = 360 / RASHIS.length;

    return (
        <svg viewBox="0 0 400 400" aria-hidden focusable="false" className={className}>
            {/* rings */}
            <circle cx={C} cy={C} r={186} fill="none" stroke="var(--color-night-300)" strokeOpacity={0.35} strokeWidth={1} />
            <circle cx={C} cy={C} r={150} fill="none" stroke="var(--color-night-300)" strokeOpacity={0.35} strokeWidth={1} />
            <circle cx={C} cy={C} r={96} fill="none" stroke="var(--color-night-300)" strokeOpacity={0.35} strokeWidth={1} />
            <circle cx={C} cy={C} r={60} fill="var(--color-night-950)" stroke="var(--color-marigold-400)" strokeOpacity={0.5} strokeWidth={1} />

            {/* rashi sector lines and symbols */}
            {RASHIS.map((r, i) => {
                const [x1, y1] = polar(96, i * rashiStep);
                const [x2, y2] = polar(150, i * rashiStep);
                const [sx, sy] = polar(123, i * rashiStep + rashiStep / 2);
                return (
                    <g key={r.key}>
                        <line x1={round(x1)} y1={round(y1)} x2={round(x2)} y2={round(y2)} stroke="var(--color-night-300)" strokeOpacity={0.35} strokeWidth={1} />
                        <text x={round(sx)} y={round(sy)} textAnchor="middle" dominantBaseline="central" fontSize={17} fill="var(--color-night-300)">
                            {r.symbol}
                        </text>
                    </g>
                );
            })}

            {/* pada ticks: 108 of them, 4 per nakshatra */}
            {Array.from({ length: NAKSHATRAS.length * 4 }, (_, i) => {
                const deg = (i * nakStep) / 4;
                const [x1, y1] = polar(150, deg);
                const [x2, y2] = polar(i % 4 === 0 ? 162 : 156, deg);
                return <line key={i} x1={round(x1)} y1={round(y1)} x2={round(x2)} y2={round(y2)} stroke="var(--color-night-300)" strokeOpacity={i % 4 === 0 ? 0.7 : 0.35} strokeWidth={1} />;
            })}

            {/* nakshatra stars */}
            {NAKSHATRAS.map((n, i) => {
                const [x, y] = polar(174, i * nakStep + nakStep / 2);
                const bright = i % 9 === 0;
                return (
                    <circle key={n.key} cx={round(x)} cy={round(y)} r={bright ? 3.6 : 2.2} fill={bright ? 'var(--color-marigold-300)' : '#fff'} fillOpacity={bright ? 1 : 0.8} />
                );
            })}

            {/* centre: "naam" (name) in Devanagari */}
            <text x={C} y={C + 4} textAnchor="middle" dominantBaseline="central" fontSize={40} fill="var(--color-marigold-300)" style={{ fontFamily: 'var(--font-mukta)', fontWeight: 700 }}>
                नाम
            </text>
        </svg>
    );
}
