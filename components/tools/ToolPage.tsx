import Link from 'next/link';

/** Shared frame for a tool page: night-sky heading with breadcrumb and intro, then the tool itself. */
export default function ToolPage({ title, intro, children, wide = false }: {
    title: string;
    intro: React.ReactNode;
    children: React.ReactNode;
    wide?: boolean;
}) {
    const width = wide ? 'max-w-6xl' : 'max-w-3xl';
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
        </main>
    );
}
