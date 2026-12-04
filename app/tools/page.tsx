import type { Metadata } from 'next';
import Link from 'next/link';
import ToolCard from '@/components/tools/ToolCard';
import { TOOLS } from '@/lib/tools';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta('/tools', 'Baby name tools', 'Free tools for choosing an Indian baby name: find the birth nakshatra and its lucky syllable, match names with your partner, blend parents’ names, find name ideas by theme and check domain availability.'),
};

export default function ToolsPage() {
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-6xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">Tools</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">Baby name tools</h1>
                    <p className="mt-2 max-w-xl text-night-100/80">Free tools that do the work for you: find the birth star, match names with your partner, blend your own names and more. Here’s what each one does.</p>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-10">
                <ul className="grid gap-4 sm:grid-cols-2 sm:[&>li:first-child]:col-span-2">
                    {TOOLS.map((t) => (
                        <li key={t.href}>
                            <ToolCard tool={t} headingLevel="h2" />
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
