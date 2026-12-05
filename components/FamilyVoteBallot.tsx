'use client';

import { useMemo, useState, useTransition } from 'react';
import { castFamilyVote, type FamilyVoteResults } from '@/app/vote/actions';
import { scriptLang } from '@/lib/nameScript';
import { SITE_URL } from '@/lib/site';
import { useStoredValue } from '@/lib/useStoredValue';
import FamilyVoteResultsView from './FamilyVoteResults';
import { whatsAppHref } from './WhatsAppShare';

type Choice = 'up' | 'down';

/** A relative's ballot: their name, 👍 or 👎 on each name, an optional note, then the family's results. */
export default function FamilyVoteBallot({ initial }: { initial: FamilyVoteResults }) {
    const [results, setResults] = useState(initial);
    // The relative's name is remembered in this browser, so they can come back and change their votes
    const [savedVoter, setSavedVoter] = useStoredValue('nfib-voter-name');
    const [voter, setVoter] = useState<string | null>(null);
    const name = voter ?? savedVoter ?? '';
    const [choices, setChoices] = useState<Record<string, Choice> | null>(null);
    const [comment, setComment] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [pending, startTransition] = useTransition();

    // Names in A–Z order on the ballot, so the current favourite doesn't sway anyone
    const ballotNames = useMemo(() => [...results.names].sort((a, b) => a.name.localeCompare(b.name)), [results.names]);

    // Someone coming back sees their earlier votes, until they change them
    const key = name.trim().toLowerCase();
    const earlier = useMemo(() => {
        const out: Record<string, Choice> = {};
        for (const n of results.names) {
            if (n.likedBy.some((v) => v.toLowerCase() === key)) out[n.slug] = 'up';
            else if (n.dislikedBy.some((v) => v.toLowerCase() === key)) out[n.slug] = 'down';
        }
        return out;
    }, [results.names, key]);
    const earlierComment = results.comments.find((c) => c.voter.toLowerCase() === key)?.comment ?? '';
    const current = choices ?? earlier;
    const note = comment ?? earlierComment;
    const votedBefore = key !== '' && results.voters.some((v) => v.toLowerCase() === key);

    function choose(slug: string, c: Choice) {
        // Tapping the same thumb again clears the vote for that name
        const next = { ...current };
        if (next[slug] === c) delete next[slug];
        else next[slug] = c;
        setChoices(next);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        const likes = Object.keys(current).filter((s) => current[s] === 'up');
        const dislikes = Object.keys(current).filter((s) => current[s] === 'down');
        startTransition(async () => {
            const res = await castFamilyVote(results.id, { voter: name, likes, dislikes, comment: note });
            if (!res.ok) return setError(res.error);
            setSavedVoter(name.trim());
            setResults(res.results);
            setChoices(null);
            setComment(null);
            setSent(true);
            setShowResults(true);
        });
    }

    const link = `${SITE_URL}/vote/${results.id}`;
    const invite = `Help us choose our baby's name! Tap 👍 or 👎 on the names we like: ${link}`;

    return (
        <>
            <form onSubmit={submit} className="rounded-2xl border border-mist bg-white p-5 sm:p-6">
                <label className="block">
                    <span className="mb-1 block font-bold text-ink">Your name</span>
                    <input
                        value={name}
                        onChange={(e) => setVoter(e.target.value)}
                        maxLength={40}
                        required
                        autoComplete="given-name"
                        placeholder="e.g. Dadi, Mausi, Rahul"
                        className="w-full rounded-xl border border-mist px-3 py-2.5 text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300"
                    />
                    {votedBefore && <span className="mt-1 block text-sm text-ink-faint">You&apos;ve voted before. Sending again replaces your earlier votes.</span>}
                </label>

                <ul className="mt-5 space-y-3">
                    {ballotNames.map((n) => {
                        const c = current[n.slug];
                        return (
                            <li key={n.slug} className="flex flex-wrap items-center gap-3 rounded-2xl border border-mist p-4">
                                <span className="min-w-0 flex-1">
                                    <span className="font-display text-2xl leading-tight text-ink">{n.name}</span>
                                    {n.script && <span {...scriptLang(n.script)} className="ml-2 text-lg text-marigold-700">{n.script}</span>}
                                    <span className="block text-sm text-ink-soft">{n.meaning}</span>
                                </span>
                                <span className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => choose(n.slug, 'up')}
                                        aria-pressed={c === 'up'}
                                        aria-label={`I like ${n.name}`}
                                        className={`h-12 w-14 rounded-xl border text-2xl ${c === 'up' ? 'border-[#1f8f4e] bg-[#e7f6ec]' : 'border-mist hover:border-[#1f8f4e]'}`}
                                    >
                                        👍
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => choose(n.slug, 'down')}
                                        aria-pressed={c === 'down'}
                                        aria-label={`I don't like ${n.name}`}
                                        className={`h-12 w-14 rounded-xl border text-2xl ${c === 'down' ? 'border-kumkum-500 bg-kumkum-50' : 'border-mist hover:border-kumkum-500'}`}
                                    >
                                        👎
                                    </button>
                                </span>
                            </li>
                        );
                    })}
                </ul>

                <label className="mt-5 block">
                    <span className="mb-1 block font-bold text-ink">A note for the parents <span className="font-normal text-ink-faint">(optional)</span></span>
                    <textarea
                        value={note}
                        onChange={(e) => setComment(e.target.value)}
                        maxLength={300}
                        rows={2}
                        placeholder="e.g. Aadhya is very auspicious, and it suits her nakshatra"
                        className="w-full rounded-xl border border-mist px-3 py-2.5 text-ink focus:border-marigold-400 focus:outline-none focus:ring-2 focus:ring-marigold-300"
                    />
                </label>

                {error && <p role="alert" className="mt-4 rounded-xl bg-kumkum-50 p-3 text-kumkum-700">{error}</p>}
                {sent && !error && <p role="status" className="mt-4 rounded-xl bg-[#e7f6ec] p-3 text-[#187a41]">Thank you! Your votes are in. See how the family voted below.</p>}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={pending} className="rounded-xl bg-marigold-400 px-6 py-3 font-bold text-night-950 hover:bg-marigold-300 disabled:opacity-60">
                        {pending ? 'Sending…' : votedBefore ? 'Update my votes' : 'Send my votes'}
                    </button>
                    {!showResults && (
                        <button type="button" onClick={() => setShowResults(true)} className="rounded-xl px-4 py-3 font-medium text-ink-soft hover:bg-night-50">
                            See results so far
                        </button>
                    )}
                </div>
            </form>

            {showResults && (
                <section aria-labelledby="family-results" className="mt-10">
                    <h2 id="family-results" className="mb-3 font-display text-3xl text-ink">How the family voted</h2>
                    <FamilyVoteResultsView results={results} />
                    <a
                        href={whatsAppHref(invite)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-4 py-2 font-bold text-white hover:bg-[#187a41]"
                    >
                        Invite more family on WhatsApp
                    </a>
                </section>
            )}
        </>
    );
}
