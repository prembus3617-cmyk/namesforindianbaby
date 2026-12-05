import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import FamilyVoteBallot from '@/components/FamilyVoteBallot';
import { getFamilyVoteResults } from '@/app/vote/actions';
import { OG_BASE, pageImage } from '@/lib/site';

// Votes change all the time, so this page is always built fresh
export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

const TITLE = 'Help us choose our baby’s name';
const DESCRIPTION = 'Tap 👍 or 👎 on the names we’re thinking about. No sign-up needed.';

export async function generateMetadata(): Promise<Metadata> {
    // Each family's vote is private to whoever has the link, so it stays out of search engines
    return {
        title: TITLE,
        description: DESCRIPTION,
        robots: { index: false, follow: false },
        openGraph: { ...OG_BASE, type: 'website', title: TITLE, description: DESCRIPTION, images: pageImage(TITLE, DESCRIPTION) },
    };
}

/** The page a relative opens from the WhatsApp link: vote on the family's shortlist and see how others voted. */
export default async function FamilyVotePage({ params }: { params: Params }) {
    const { id } = await params;
    const results = await getFamilyVoteResults(id);
    if (!results) notFound();
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-3xl px-4 pb-12 pt-8">
                    <p className="text-sm font-bold uppercase tracking-[0.14em] text-marigold-300">Family vote</p>
                    <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{TITLE}</h1>
                    <p className="mt-3 max-w-xl text-night-100/85">
                        We&apos;ve shortlisted {results.names.length} names. Tap 👍 on the ones you like and 👎 on the ones you don&apos;t,
                        add a note if you like, and send your votes. You can change them later.
                    </p>
                </div>
            </div>
            <div className="mx-auto max-w-3xl px-4 py-10">
                <FamilyVoteBallot initial={results} />
                <p className="mt-12 text-center text-sm text-ink-faint">
                    Made with <Link href="/" className="font-medium text-marigold-700 underline-offset-4 hover:underline">Names for Indian Baby</Link>, Indian baby names with meanings, rashi and nakshatra.
                </p>
            </div>
        </main>
    );
}
