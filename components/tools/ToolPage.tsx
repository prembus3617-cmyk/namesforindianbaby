import Link from 'next/link';
import { TOOLS } from '@/lib/tools';
import ToolIcon from './ToolIcon';

/**
 * Shared frame for a tool page: night-sky heading with breadcrumb and intro, then the tool itself, then links to the
 * other tools so a finished tool isn't a dead end.
 */
export default function ToolPage({ title, intro, children, wide = false }: {
    title: string;
    intro: React.ReactNode;
    children: React.ReactNode;
    wide?: boolean;
}) {
    const width = wide ? 'max-w-6xl' : 'max-w-3xl';
    const others = TOOLS.filter((t) => t.title !== title);
    return (
        <main className="flex-1">
            <div className="starfield text-white">
                <div className={`mx-auto ${width} px-4 pb-12 pt-8`}>
                    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-night-300">
                        <Link href="/" className="hover:text-marigold-300">Home</Link> /{' '}
                        <Link href="/tools" className="hover:text-marigold-300">Tools</Link> /{' '}
                        <span className="text-night-100">{title}</span>
                    </nav>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
                    <p className="mt-2 max-w-xl text-night-100/80">{intro}</p>
                </div>
            </div>
            <div className={`mx-auto ${width} px-4 py-10`}>{children}</div>
            <aside aria-labelledby="more-tools" className="border-t border-mist bg-white/60">
                <div className="mx-auto max-w-6xl px-4 py-10">
                    <h2 id="more-tools" className="font-display text-2xl text-ink">More ways to find a name</h2>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {others.map((t) => (
                            <li key={t.href}>
                                <Link href={t.href} className="flex h-full items-start gap-3 rounded-2xl border border-mist bg-white p-4 hover:border-marigold-400">
                                    <ToolIcon name={t.icon} />
                                    <span>
                                        <span className="block font-bold leading-snug text-ink">{t.title}</span>
                                        <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{t.description}</span>
                                        <span className="block text-sm text-marigold-700">{t.cta}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>
        </main>
    );
}
