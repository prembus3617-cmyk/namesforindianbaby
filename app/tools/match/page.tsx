import type { Metadata } from 'next';
import Link from 'next/link';
import MatchGame from '@/components/tools/MatchGame';
import ToolPage from '@/components/tools/ToolPage';
import { DECK_SIZE, buildDeck, isMatchGender, isSeed, newSeed, parseLikes } from '@/lib/matchDeck';
import { getAllNamesLite } from '@/lib/names';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta('/tools/match', 'Baby Name Match: swipe names with your partner', 'Each of you swipes through the same Indian baby names on your own phone. Send your picks to your partner and see the names you both love.'),
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const START = [
    { g: 'girl', label: 'Swipe girl names' },
    { g: 'boy', label: 'Swipe boy names' },
    { g: 'any', label: 'Swipe all names' },
] as const;

export default async function MatchPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const g = one(sp.g);
    const s = one(sp.s);

    // No game yet: choose which names to swipe through
    if (!isMatchGender(g) || !isSeed(s)) {
        const seed = newSeed();
        return (
            <ToolPage title="Baby Name Match" intro="Each of you swipes through the same names on your own phone. Send your picks to your partner, and the site shows the names you both love.">
                <ol className="list-decimal space-y-3 pl-5 text-ink-soft marker:font-bold marker:text-marigold-700">
                    <li><span className="font-bold text-ink">You swipe first.</span> Say yes or no to {DECK_SIZE} names.</li>
                    <li><span className="font-bold text-ink">Send your picks</span> to your partner on WhatsApp. The site won&apos;t show them your picks until they&apos;ve swiped too.</li>
                    <li><span className="font-bold text-ink">Your partner swipes the same names</span> and you both see your matches.</li>
                </ol>
                <h2 className="mt-8 font-display text-2xl text-ink">Which names?</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                    {START.map((o) => (
                        <Link
                            key={o.g}
                            href={`/tools/match?g=${o.g}&s=${seed}`}
                            className="rounded-xl bg-marigold-400 px-5 py-3 font-bold text-night-950 hover:bg-marigold-300"
                        >
                            {o.label}
                        </Link>
                    ))}
                </div>
            </ToolPage>
        );
    }

    const deck = buildDeck(await getAllNamesLite(), g, s);
    const partnerLikes = parseLikes(one(sp.p), deck.length);

    return (
        <ToolPage
            title="Baby Name Match"
            intro={partnerLikes
                ? 'Your partner has already swiped these names. Swipe them too and see which ones you both love.'
                : 'Swipe right on names you love and left on the rest. Then send your picks to your partner.'}
        >
            <MatchGame key={`${g}-${s}-${one(sp.p) ?? ''}`} deck={deck} gender={g} seed={s} partnerLikes={partnerLikes} />
        </ToolPage>
    );
}
