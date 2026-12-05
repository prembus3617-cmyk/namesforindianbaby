import Link from 'next/link';
import type { FamilyVoteResults } from '@/app/vote/actions';
import { nameHref } from '@/lib/exploreUrls';
import { scriptLang } from '@/lib/nameScript';

/** The family's votes: each name with who liked it and who didn't (most liked first), then everyone's notes. */
export default function FamilyVoteResultsView({ results }: { results: FamilyVoteResults }) {
    if (results.voters.length === 0) {
        return <p className="rounded-2xl border border-dashed border-mist bg-white p-6 text-center text-ink-soft">No votes yet. Results appear here as the family votes.</p>;
    }
    const top = results.names[0];
    return (
        <div>
            <p className="text-ink-soft">
                {results.voters.length} {results.voters.length === 1 ? 'person has' : 'people have'} voted: {results.voters.join(', ')}.
                {top.likedBy.length > top.dislikedBy.length && <> The family favourite so far is <strong className="text-ink">{top.name}</strong>.</>}
            </p>
            <ol className="mt-4 divide-y divide-mist overflow-hidden rounded-2xl border border-mist bg-white">
                {results.names.map((n, i) => (
                    <li key={n.slug} className="flex flex-wrap items-start gap-x-4 gap-y-2 p-4">
                        <span aria-hidden className="w-6 pt-1 font-display text-xl text-marigold-700">{i + 1}</span>
                        <span className="min-w-0 flex-1">
                            <Link href={nameHref(n.slug)} className="font-display text-2xl leading-tight text-ink hover:text-marigold-700">{n.name}</Link>
                            {n.script && <span {...scriptLang(n.script)} className="ml-2 text-lg text-marigold-700">{n.script}</span>}
                            <span className="block text-sm text-ink-soft">{n.meaning}</span>
                            {(n.likedBy.length > 0 || n.dislikedBy.length > 0) && (
                                <span className="mt-1 block text-sm text-ink-faint">
                                    {n.likedBy.length > 0 && <>Liked by {n.likedBy.join(', ')}. </>}
                                    {n.dislikedBy.length > 0 && <>Not for {n.dislikedBy.join(', ')}.</>}
                                </span>
                            )}
                        </span>
                        <span className="flex shrink-0 gap-2 text-sm font-bold">
                            <span className="rounded-full bg-[#e7f6ec] px-3 py-1 text-[#187a41]"><span aria-hidden>👍</span> {n.likedBy.length}<span className="sr-only"> likes</span></span>
                            <span className="rounded-full bg-kumkum-50 px-3 py-1 text-kumkum-700"><span aria-hidden>👎</span> {n.dislikedBy.length}<span className="sr-only"> dislikes</span></span>
                        </span>
                    </li>
                ))}
            </ol>
            {results.comments.length > 0 && (
                <div className="mt-6">
                    <h3 className="font-display text-xl text-ink">What the family said</h3>
                    <ul className="mt-2 space-y-2">
                        {results.comments.map((c) => (
                            <li key={c.voter} className="rounded-xl bg-marigold-50 px-4 py-3 text-ink">
                                <span className="font-bold">{c.voter}:</span> {c.comment}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
