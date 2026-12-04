import type { Metadata } from 'next';
import Link from 'next/link';
import ToolIcon from '@/components/tools/ToolIcon';
import { TOOLS } from '@/lib/tools';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta('/tools', 'Baby name tools', 'Free tools for choosing an Indian baby name: match names with your partner, blend parents’ names, find name ideas by theme and check domain availability.'),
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
                    <p className="mt-2 max-w-xl text-night-100/80">Ways to find a name together, beyond browsing the list.</p>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-10">
                <ul className="grid gap-4 sm:grid-cols-2 sm:[&>li:first-child]:col-span-2">
                    {TOOLS.map((t) => (
                        <li key={t.href}>
                            <Link href={t.href} className="group flex h-full items-start gap-4 rounded-2xl border border-mist bg-white p-6 hover:border-marigold-400 hover:bg-marigold-50/40">
                                <ToolIcon name={t.icon} size="lg" />
                                <span className="flex h-full flex-col">
                                    <span className="block font-display text-2xl leading-tight text-ink">{t.title}</span>
                                    <span className="mt-1 block flex-1 text-ink-soft">{t.description}</span>
                                    <span className="mt-4 inline-block self-start rounded-full bg-marigold-400 px-4 py-1.5 font-bold text-night-950 group-hover:bg-marigold-300">{t.cta}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
