import Link from 'next/link';
import type { ReactNode } from 'react';

/** Layout for the plain information pages (About, Contact, Privacy policy, Disclaimer): night header, readable column. */
export default function InfoPage({ title, intro, updated, children }: {
    title: string;
    intro?: ReactNode;
    /** Shown under the heading, e.g. "4 December 2026" */
    updated?: string;
    children: ReactNode;
}) {
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className="mx-auto max-w-3xl px-4 pb-12 pt-8">
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> / <span className="text-night-100">{title}</span>
                    </nav>
                    <h1 className="text-gold-gradient font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
                    {intro && <p className="mt-3 max-w-2xl text-lg text-night-100/85">{intro}</p>}
                    {updated && <p className="mt-3 text-sm text-night-300">Last updated: {updated}</p>}
                </div>
            </div>
            <article className="mx-auto max-w-3xl px-4 py-10">
                <div className="rounded-[28px] bg-white p-6 shadow-[var(--shadow-card)] sm:p-10 [&_a]:font-semibold [&_a]:text-marigold-700 [&_a]:underline [&_a:hover]:text-marigold-800 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-[-0.03em] [&_h2]:text-ink [&_h2:first-child]:mt-0 [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-ink-soft [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ink-soft">
                    {children}
                </div>
            </article>
        </main>
    );
}
