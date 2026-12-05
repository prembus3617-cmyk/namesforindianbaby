import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import NameGrid from '@/components/NameGrid';
import { nameHref } from '@/lib/exploreUrls';
import { NAME_LISTS, getList, namesForList, pairsForList } from '@/lib/lists';
import type { NameRecord } from '@/lib/nameRecord';
import { getNameBySlug, getNameIndex, type NameIndexEntry } from '@/lib/names';
import { SITE_URL, pageMeta } from '@/lib/site';

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
    return NAME_LISTS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<'/lists/[slug]'>): Promise<Metadata> {
    const list = getList((await params).slug);
    if (!list) return {};
    return pageMeta(`/lists/${list.slug}`, list.title, list.description);
}

const GROUPS = [
    { gender: 'Boy', title: 'Boy names' },
    { gender: 'Girl', title: 'Girl names' },
    { gender: 'Unisex', title: 'Names for a boy or a girl' },
] as const;

async function records(entries: NameIndexEntry[]): Promise<NameRecord[]> {
    return (await Promise.all(entries.map((n) => getNameBySlug(n.slug)))).filter((r): r is NameRecord => !!r);
}

export default async function ListPage({ params }: PageProps<'/lists/[slug]'>) {
    const list = getList((await params).slug);
    if (!list) notFound();
    const index = await getNameIndex();
    const pairs = pairsForList(list, index);
    const entries = list.pairs ? [] : namesForList(list, index);
    const names = await records(entries);
    // Split by gender when the list mixes them; a single-gender list stays one grid
    const groups = GROUPS.map((g) => ({ ...g, names: names.filter((n) => n.gender === g.gender) })).filter((g) => g.names.length > 0);
    const related = list.related.map(getList).filter((l) => !!l);

    const itemList = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: list.title,
        description: list.description,
        itemListElement: (list.pairs ? pairs.flatMap((p) => [p.a, p.b]) : entries).map((n, i) => ({
            '@type': 'ListItem', position: i + 1, name: n.name, url: `${SITE_URL}${nameHref(n.slug)}`,
        })),
    };

    return (
        <main className="flex-1">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, '\\u003c') }} />
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> /{' '}
                        <Link href="/lists" className="hover:text-marigold-300">Name lists</Link> /{' '}
                        <span className="text-night-100">{list.title}</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">{list.title}</h1>
                    <div className="mt-4 max-w-3xl space-y-3 text-lg leading-relaxed text-night-100/85">
                        {list.intro.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 py-12">
                {list.pairs ? (
                    <ul className="grid gap-4 sm:grid-cols-2">
                        {pairs.map((p) => (
                            <li key={p.a.slug + p.b.slug} className="rounded-2xl border border-mist bg-white p-5">
                                <p className="flex flex-wrap items-baseline gap-x-3 font-display text-3xl text-ink">
                                    <Link href={nameHref(p.a.slug)} className="hover:text-marigold-700">{p.a.name}</Link>
                                    <span aria-hidden className="text-xl text-marigold-600">&amp;</span>
                                    <span className="sr-only">and</span>
                                    <Link href={nameHref(p.b.slug)} className="hover:text-marigold-700">{p.b.name}</Link>
                                </p>
                                <p className="mt-1 font-medium text-ink-soft">{p.why}</p>
                                <dl className="mt-3 space-y-1 text-sm text-ink-soft">
                                    {[p.a, p.b].map((n) => (
                                        <div key={n.slug} className="flex gap-2">
                                            <dt className="font-bold text-ink">{n.name}:</dt>
                                            <dd>{n.meaning}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="space-y-12">
                        {groups.map((g) => (
                            <section key={g.gender} aria-labelledby={`g-${g.gender}`}>
                                {groups.length > 1 && <h2 id={`g-${g.gender}`} className="mb-5 font-display text-3xl text-ink">{g.title}</h2>}
                                <NameGrid names={g.names} />
                            </section>
                        ))}
                    </div>
                )}

                {related.length > 0 && (
                    <aside aria-labelledby="more-lists" className="mt-16">
                        <h2 id="more-lists" className="font-display text-2xl text-ink">More name lists</h2>
                        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                            {related.map((l) => (
                                <li key={l.slug}>
                                    <Link href={`/lists/${l.slug}`} className="block h-full rounded-2xl border border-mist bg-white p-4 hover:border-marigold-400">
                                        <span className="block font-bold text-ink">{l.title}</span>
                                        <span className="mt-1 block text-sm text-ink-soft">{l.description}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-5"><Link href="/lists" className="font-medium text-marigold-700 underline-offset-4 hover:underline">All name lists →</Link></p>
                    </aside>
                )}
            </div>
        </main>
    );
}
