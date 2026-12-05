'use client';

import Link from 'next/link';
import { Users } from 'lucide-react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { createFamilyVote, getFamilyVoteResults, type FamilyVoteResults } from '@/app/vote/actions';
import { SITE_URL } from '@/lib/site';
import { useStoredValue } from '@/lib/useStoredValue';
import FamilyVoteResultsView from './FamilyVoteResults';
import { whatsAppHref } from './WhatsAppShare';

/** The family vote this browser started: its id and the names it was started with. */
interface StoredVote { id: string; slugs: string[] }

function parse(raw: string | null): StoredVote | null {
    try {
        const v = raw ? JSON.parse(raw) : null;
        return v && typeof v.id === 'string' && Array.isArray(v.slugs) ? v : null;
    } catch {
        return null;
    }
}

/**
 * On the shortlist page: start a family vote on the saved names, share the link on WhatsApp, and see the votes.
 * The vote's id is remembered in this browser, so the parent can come back to the results.
 */
export default function FamilyVotePanel({ slugs }: { slugs: string[] }) {
    const [raw, setRaw] = useStoredValue('nfib-family-vote');
    const stored = useMemo(() => parse(raw), [raw]);
    const [results, setResults] = useState<FamilyVoteResults | null>(null);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [pending, startTransition] = useTransition();

    // Load the latest votes whenever the page opens (and after a new vote is started)
    useEffect(() => {
        if (!stored) return;
        let live = true;
        getFamilyVoteResults(stored.id)
            .then((r) => {
                if (!live) return;
                if (r) setResults(r);
                else setRaw(null); // the vote has expired or was removed
            })
            .catch(() => { /* offline: try again next visit */ });
        return () => { live = false; };
    }, [stored, setRaw]);

    function start() {
        setError('');
        startTransition(async () => {
            const res = await createFamilyVote(slugs);
            if (!res.ok) return setError(res.error);
            setResults(null);
            setRaw(JSON.stringify({ id: res.id, slugs }));
        });
    }

    const link = stored ? `${SITE_URL}/vote/${stored.id}` : '';
    const invite = `Help us choose our baby's name! Tap 👍 or 👎 on the names we like: ${link}`;
    const changed = stored ? stored.slugs.length !== slugs.length || stored.slugs.some((s) => !slugs.includes(s)) : false;

    async function copy() {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError('Couldn’t copy. Select the link and copy it instead.');
        }
    }

    if (!stored) {
        return (
            <section aria-labelledby="family-vote" className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-marigold-100 bg-marigold-50 p-5">
                <Users aria-hidden className="h-8 w-8 shrink-0 text-marigold-700" />
                <div className="min-w-0 flex-1">
                    <h2 id="family-vote" className="font-display text-2xl text-ink">Ask your family to vote</h2>
                    <p className="text-ink-soft">
                        Get a link to send on WhatsApp. Grandparents and relatives tap 👍 or 👎 on each name, with no sign-up,
                        and you see everyone&apos;s votes here.
                    </p>
                    {error && <p role="alert" className="mt-2 text-kumkum-700">{error}</p>}
                </div>
                <button
                    type="button"
                    onClick={start}
                    disabled={pending || slugs.length < 2}
                    className="rounded-xl bg-marigold-400 px-5 py-3 font-bold text-night-950 hover:bg-marigold-300 disabled:opacity-60"
                >
                    {pending ? 'Creating link…' : slugs.length < 2 ? 'Save 2 names to start' : 'Create voting link'}
                </button>
            </section>
        );
    }

    return (
        <section aria-labelledby="family-vote" className="mb-10 rounded-2xl border border-mist bg-white p-5 sm:p-6">
            <h2 id="family-vote" className="font-display text-3xl text-ink">Family vote</h2>
            <p className="mt-1 text-ink-soft">Send this link to the family. Anyone with it can vote.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Voting link" className="min-w-0 flex-1 rounded-xl border border-mist bg-night-50 px-3 py-2.5 text-sm text-ink" />
                <button type="button" onClick={copy} className="rounded-xl border border-mist px-4 py-2.5 font-medium text-ink hover:border-marigold-400">
                    {copied ? 'Copied' : 'Copy link'}
                </button>
                <a
                    href={whatsAppHref(invite)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-[#1f8f4e] px-4 py-2.5 font-bold text-white hover:bg-[#187a41]"
                >
                    Send on WhatsApp
                </a>
                <Link href={`/vote/${stored.id}`} className="rounded-xl px-4 py-2.5 font-medium text-marigold-700 hover:bg-marigold-50">
                    Vote yourself
                </Link>
            </div>
            {changed && (
                <p className="mt-4 rounded-xl bg-marigold-50 p-3 text-sm text-marigold-900">
                    Your shortlist has changed since you started this vote.{' '}
                    <button type="button" onClick={start} disabled={pending} className="font-bold underline underline-offset-4">
                        {pending ? 'Creating…' : 'Start a new vote with your current list'}
                    </button>{' '}
                    (you&apos;ll get a new link).
                </p>
            )}
            {error && <p role="alert" className="mt-3 text-kumkum-700">{error}</p>}
            <div className="mt-6">
                {results ? <FamilyVoteResultsView results={results} /> : <p className="text-ink-faint">Loading votes…</p>}
            </div>
        </section>
    );
}
