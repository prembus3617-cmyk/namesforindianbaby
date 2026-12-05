/**
 * Share images (Open Graph) drawn with next/og: the picture WhatsApp, Facebook, X and others show for a link.
 * Black and gold like the site. Rendered on the server only.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE_NAME } from '../site';

export const OG_SIZE = { width: 1200, height: 630 } as const;

const GOLD = '#e9c27a';
const GOLD_SOFT = '#f3e3c3';
const MUTED = '#a1a1a6';

/** Fonts load once per server instance. */
let fontsPromise: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[]> | null = null;
function loadFonts() {
    const file = (f: string) => readFile(path.join(process.cwd(), 'assets', 'fonts', f));
    fontsPromise ??= Promise.all([
        file('inter-latin-400-normal.woff'),
        file('inter-latin-700-normal.woff'),
        file('mukta-devanagari-700-normal.woff'),
    ]).then(([inter400, inter700, mukta700]) => [
        { name: 'Inter', data: inter400, weight: 400, style: 'normal' },
        { name: 'Inter', data: inter700, weight: 700, style: 'normal' },
        { name: 'Mukta', data: mukta700, weight: 700, style: 'normal' },
    ]);
    return fontsPromise;
}

/** Shrink long text so it stays on the card. */
const fit = (text: string, sizes: [number, number][]) => sizes.find(([max]) => text.length <= max)?.[1] ?? sizes.at(-1)![1];
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

function Frame({ children }: { children: React.ReactNode }) {
    return (
        <div
            style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                padding: '56px 72px',
                color: 'white',
                fontFamily: 'Inter, Mukta',
                backgroundColor: '#000',
                backgroundImage: 'radial-gradient(circle at 85% 15%, rgba(233,194,122,0.28), rgba(0,0,0,0) 45%), radial-gradient(circle at 10% 110%, rgba(233,194,122,0.14), rgba(0,0,0,0) 40%)',
            }}
        >
            {/* Brand: the site's न mark and name */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 64,
                        height: 64,
                        borderRadius: 16,
                        backgroundImage: 'linear-gradient(135deg, #3a3a3c, #000)',
                        border: '1px solid rgba(255,255,255,0.18)',
                        color: GOLD,
                        fontFamily: 'Mukta',
                        fontWeight: 700,
                        fontSize: 40,
                        paddingTop: 6,
                    }}
                >
                    न
                </div>
                <div style={{ marginLeft: 20, fontSize: 32, fontWeight: 700 }}>{SITE_NAME}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center' }}>{children}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 26, color: MUTED }}>
                <div>Meanings · Rashi · Nakshatra</div>
                <div style={{ color: GOLD }}>namesforindianbaby.com</div>
            </div>
        </div>
    );
}

export interface NameCardData {
    name: string;
    meaning: string;
    gender: string;
    origin: string;
    rashi?: string | null;
    nakshatra?: string | null;
}

/**
 * The card for one name: name, meaning, and the rashi and nakshatra. The name's own script is left out: the image
 * renderer (Satori) can't join Indian letters into conjuncts, so आदित्य would come out broken.
 */
export async function nameCardImage(n: NameCardData) {
    const meaning = clip(n.meaning, 110);
    const facts = [n.rashi && `${n.rashi} rashi`, n.nakshatra && `${n.nakshatra} nakshatra`].filter(Boolean) as string[];
    return new ImageResponse(
        (
            <Frame>
                <div style={{ display: 'flex', fontSize: 30, color: MUTED }}>{`${n.gender} name · ${n.origin}`}</div>
                <div style={{ display: 'flex', marginTop: 4, fontSize: fit(n.name, [[9, 150], [14, 120], [20, 92]]), fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
                    {n.name}
                </div>
                <div style={{ display: 'flex', marginTop: 18, fontSize: fit(meaning, [[50, 46], [80, 40], [200, 34]]), color: GOLD_SOFT, lineHeight: 1.3, maxWidth: 1000 }}>
                    {meaning}
                </div>
                {facts.length > 0 && (
                    <div style={{ display: 'flex', marginTop: 30 }}>
                        {facts.map((f) => (
                            <div
                                key={f}
                                style={{ display: 'flex', marginRight: 16, padding: '10px 24px', borderRadius: 999, border: `2px solid ${GOLD}`, color: GOLD, fontSize: 28 }}
                            >
                                {f}
                            </div>
                        ))}
                    </div>
                )}
            </Frame>
        ),
        { ...OG_SIZE, fonts: await loadFonts(), headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } },
    );
}

/** The card for any other page: its title and a line about it. */
export async function pageCardImage(title: string, description?: string) {
    const t = clip(title, 80);
    const d = description ? clip(description, 150) : '';
    return new ImageResponse(
        (
            <Frame>
                <div style={{ display: 'flex', fontSize: fit(t, [[24, 84], [44, 68], [80, 54]]), fontWeight: 700, lineHeight: 1.1, letterSpacing: -2, maxWidth: 1050 }}>{t}</div>
                {d && <div style={{ display: 'flex', marginTop: 24, fontSize: 34, color: GOLD_SOFT, lineHeight: 1.35, maxWidth: 1000 }}>{d}</div>}
            </Frame>
        ),
        { ...OG_SIZE, fonts: await loadFonts(), headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } },
    );
}
