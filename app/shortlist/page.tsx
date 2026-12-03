import type { Metadata } from 'next';
import Link from 'next/link';
import ShortlistView from '@/components/ShortlistView';

export const metadata: Metadata = {
    title: 'Your shortlist',
    description: 'The baby names you have saved.',
    // Every visitor's list is different and lives in their own browser, so there's nothing here to index
    robots: { index: false, follow: true },
    alternates: { canonical: '/shortlist' },
};

export default function ShortlistPage() {
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">Shortlist</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">Your shortlist</h1>
                    <p className="mt-2 max-w-xl text-night-100/80">Names you saved while browsing. They stay in this browser on this device.</p>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-10">
                <ShortlistView />
            </div>
        </main>
    );
}
