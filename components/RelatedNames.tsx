import Link from 'next/link';
import { nameHref } from '@/lib/exploreUrls';
import { GENDER_DOT } from '@/lib/genderStyle';
import type { NameRecord } from '@/lib/nameRecord';
import { getNameIndex, type NameIndexEntry } from '@/lib/names';

const LIMIT = 6;

/**
 * Three short lists under a name: names like it, names that pair well for a brother or sister, and other names with
 * the same nakshatra. Picked from the cached index, most popular first.
 */
export default async function RelatedNames({ data }: { data: NameRecord }) {
    const all = await getNameIndex();
    const self = all.find((n) => n.slug === data.slug);
    if (!self) return null;
    const others = all.filter((n) => n.slug !== data.slug);

    // Names the record lists as similar first, then names of the same gender from the same region (a Tamil name
    // suggests Tamil names), preferring the same first letter and theme, before any name with the same feel
    const byName = new Map(others.map((n) => [n.name.toLowerCase(), n]));
    const listed = (data.similar ?? []).map((s) => byName.get(s.toLowerCase())).filter((n): n is NameIndexEntry => !!n);
    const sameGender = others.filter((n) => n.gender === self.gender);
    const sameRegion = self.region ? sameGender.filter((n) => n.region === self.region) : [];
    const similar = unique([
        ...listed,
        ...sameRegion.filter((n) => n.letter === self.letter && n.theme === self.theme),
        ...sameRegion.filter((n) => n.letter === self.letter),
        ...sameRegion.filter((n) => n.theme === self.theme),
        ...sameGender.filter((n) => n.theme === self.theme && n.letter === self.letter),
        ...sameGender.filter((n) => n.theme === self.theme),
    ]).slice(0, LIMIT);

    // A brother or sister: the other gender (both for a unisex name), same feel
    const siblingGenders = self.gender === 'Boy' ? ['Girl'] : self.gender === 'Girl' ? ['Boy'] : ['Boy', 'Girl'];
    const inSimilar = new Set(similar.map((n) => n.slug));
    const siblings = unique([
        ...others.filter((n) => siblingGenders.includes(n.gender) && n.theme === self.theme && n.region === self.region),
        ...others.filter((n) => siblingGenders.includes(n.gender) && n.theme === self.theme),
    ]).filter((n) => !inSimilar.has(n.slug)).slice(0, LIMIT);

    // Each name shows in one list only: the star list skips names already suggested above
    const shown = new Set([...similar, ...siblings].map((n) => n.slug));
    const sameStar = self.nakshatra ? others.filter((n) => n.nakshatra === self.nakshatra && !shown.has(n.slug)).slice(0, LIMIT) : [];

    const lists = [
        { title: 'Similar names', names: similar },
        { title: 'Sibling name ideas', names: siblings },
        { title: self.nakshatra ? `More ${self.nakshatra} names` : '', names: sameStar },
    ].filter((l) => l.names.length > 0);
    if (lists.length === 0) return null;

    return (
        <section aria-label="Related names" className="grid gap-8 md:grid-cols-3">
            {lists.map((l) => (
                <div key={l.title} className="min-w-0">
                    <h2 className="font-display text-2xl text-ink">{l.title}</h2>
                    <ul className="mt-3 divide-y divide-mist overflow-hidden rounded-2xl border border-mist bg-white">
                        {l.names.map((n) => (
                            <li key={n.slug}>
                                <Link href={nameHref(n.slug)} className="block px-4 py-3 hover:bg-marigold-50">
                                    <span className="flex items-center gap-2">
                                        <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${GENDER_DOT[n.gender] ?? 'bg-ink-faint'}`} />
                                        <span className="font-display text-xl text-ink">{n.name}</span>
                                        <span className="sr-only">, {n.gender}</span>
                                    </span>
                                    <span className="block truncate text-sm text-ink-soft">{n.meaning}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    );
}

function unique(list: NameIndexEntry[]): NameIndexEntry[] {
    const seen = new Set<string>();
    return list.filter((n) => (seen.has(n.slug) ? false : (seen.add(n.slug), true)));
}
