import type { Metadata } from 'next';
import Link from 'next/link';
import NameGrid from '@/components/NameGrid';
import IdeaForm from '@/components/tools/IdeaForm';
import ToolPage from '@/components/tools/ToolPage';
import { IDEA_THEMES, THEME_PATTERNS, isIdeaTheme, ownWordPattern, type IdeaThemeKey } from '@/lib/ideaThemes';
import type { NameRecord } from '@/lib/nameRecord';
import { getAllNamesLite, getNameBySlug } from '@/lib/names';
import { pageMeta } from '@/lib/site';
import { NAKSHATRA_KEYS, normalizeNakshatra } from '@/lib/vedicAstrology';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);
const one = (v: string | string[] | undefined) => list(v)[0];

const MAX_RESULTS = 36;

function readParams(sp: Record<string, string | string[] | undefined>) {
    const themes = list(sp.t).filter(isIdeaTheme) as IdeaThemeKey[];
    const gender = ['Boy', 'Girl'].find((g) => g === one(sp.gender)) ?? null;
    const nakshatra = normalizeNakshatra(one(sp.nakshatra)) ?? null;
    const word = (one(sp.word) ?? '').slice(0, 30);
    return { themes, gender, nakshatra, word };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
    const p = readParams(await searchParams);
    const searched = p.themes.length > 0 || !!p.word;
    return {
        ...pageMeta('/tools/ideas', 'Name Idea Finder: Indian baby names by theme', 'Find Indian baby names from the epics, gods and goddesses, nature, light, virtues and music, and narrow them by nakshatra.'),
        // Every combination of choices is its own address; keep only the plain tool page in search results
        robots: searched ? { index: false, follow: true } : undefined,
    };
}

export default async function IdeasPage({ searchParams }: { searchParams: SearchParams }) {
    const { themes, gender, nakshatra, word } = readParams(await searchParams);
    const own = ownWordPattern(word);
    const searched = themes.length > 0 || !!own;

    let results: NameRecord[] = [];
    let total = 0;
    if (searched) {
        const scored = (await getAllNamesLite())
            .filter((n) => (!gender || n.gender === gender || n.gender === 'Unisex') && (!nakshatra || n.nakshatra === nakshatra))
            .map((n) => {
                const hits = themes.filter((t) => THEME_PATTERNS[t].test(n.meaning)).length + (own?.test(n.meaning) ? 2 : 0);
                return { n, hits };
            })
            .filter((x) => x.hits > 0)
            // Most themes matched first; among equals, the list is already most popular first
            .sort((a, b) => b.hits - a.hits);
        total = scored.length;
        results = (await Promise.all(scored.slice(0, MAX_RESULTS).map((x) => getNameBySlug(x.n.slug)))).filter((r): r is NameRecord => !!r);
    }

    const chip = 'block rounded-full border border-mist bg-white px-4 py-2 text-ink-soft peer-checked:border-night-900 peer-checked:bg-night-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-marigold-400';
    const field = 'w-full rounded-xl border border-mist bg-white px-3 py-2.5 text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300';

    return (
        <ToolPage
            wide
            title="Name Idea Finder"
            intro="Tap the themes you love and names with matching meanings appear below. Narrow them to your baby's nakshatra if you know it."
        >
            <IdeaForm className="rounded-2xl border border-mist bg-white p-5 sm:p-6" results={searched ? (
                <section aria-labelledby="idea-results" className="mt-10">
                    <h2 id="idea-results" className="font-display text-3xl text-ink">
                        {total === 0 ? 'No names match yet' : `${total} ${total === 1 ? 'name matches' : 'names match'}`}
                    </h2>
                    <p className="mt-1 text-ink-soft">
                        {total === 0
                            ? 'Try more themes, a different word, or any nakshatra.'
                            : total > MAX_RESULTS
                                ? `Showing the best ${MAX_RESULTS}: names that match more of your themes come first.`
                                : 'Names that match more of your themes come first.'}
                    </p>
                    {results.length > 0 && (
                        <div className="mt-6">
                            <NameGrid names={results} />
                        </div>
                    )}
                </section>
            ) : null}>
                <fieldset>
                    <legend className="font-bold text-ink">Themes</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {IDEA_THEMES.map((t) => (
                            <label key={t.key} title={t.hint} className="cursor-pointer">
                                <input type="checkbox" name="t" value={t.key} defaultChecked={themes.includes(t.key)} aria-label={`${t.label}: ${t.hint}`} className="peer sr-only" />
                                <span className={chip}>{t.label}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <label className="block">
                        <span className="mb-1 block font-medium text-ink-soft">Your own word <span className="text-ink-faint">(optional)</span></span>
                        <input type="search" name="word" defaultValue={word} maxLength={30} placeholder="e.g. river, lotus, warrior" className={field} />
                    </label>
                    <label className="block">
                        <span className="mb-1 block font-medium text-ink-soft">Gender</span>
                        <select name="gender" defaultValue={gender ?? ''} className={field}>
                            <option value="">Boy or girl</option>
                            <option value="Boy">Boy</option>
                            <option value="Girl">Girl</option>
                        </select>
                    </label>
                    <label className="block">
                        <span className="mb-1 block font-medium text-ink-soft">Nakshatra <span className="text-ink-faint">(optional)</span></span>
                        <select name="nakshatra" defaultValue={nakshatra ?? ''} className={field}>
                            <option value="">Any nakshatra</option>
                            {NAKSHATRA_KEYS.map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </label>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button type="submit" className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300">Find names</button>
                    {searched && <Link href="/tools/ideas" data-reset className="font-medium text-ink-soft underline">Start over</Link>}
                </div>
            </IdeaForm>
        </ToolPage>
    );
}
