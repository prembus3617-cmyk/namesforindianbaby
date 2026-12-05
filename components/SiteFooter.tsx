import Link from 'next/link';
import { browsePath } from '@/lib/exploreUrls';
import { SITE_NAME } from '@/lib/site';
import { TOOLS } from '@/lib/tools';
import { RASHIS } from '@/lib/vedicAstrology';

const linkClass = 'text-night-100/80 hover:text-marigold-300';

/** Site-wide footer: browse links, every rashi, and a short note on how the astrology is worked out. */
export default function SiteFooter() {
    return (
        <footer className="mt-16 bg-night-950 text-night-100">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-[0.95rem] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_2fr]">
                <div>
                    <p className="flex items-center gap-2.5 font-display text-xl text-white">
                        <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#3a3a3c] to-[#1d1d1f] pt-1 text-lg text-marigold-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]">न</span>
                        {SITE_NAME}
                    </p>
                    <p className="mt-3 max-w-xs leading-relaxed text-night-100/70">
                        Indian baby names with meanings, origins, rashi (moon sign) and nakshatra (birth star).
                    </p>
                </div>

                <nav aria-label="Browse names">
                    <p className="mb-3 font-bold text-white">Browse</p>
                    <ul className="space-y-1.5">
                        <li><Link href="/names" className={linkClass}>All names</Link></li>
                        <li><Link href="/names/boy" className={linkClass}>Boy names</Link></li>
                        <li><Link href="/names/girl" className={linkClass}>Girl names</Link></li>
                        <li><Link href="/names/unisex" className={linkClass}>Unisex names</Link></li>
                        <li><Link href="/#a-z" className={linkClass}>Names A–Z</Link></li>
                        <li><Link href="/rashi" className={linkClass}>Rashi starting letters chart</Link></li>
                        <li><Link href="/heritage" className={linkClass}>Naming traditions by region</Link></li>
                        <li><Link href="/lists" className={linkClass}>Baby name lists</Link></li>
                    </ul>
                    <p className="mb-3 mt-6 font-bold text-white">Tools</p>
                    <ul className="space-y-1.5">
                        {TOOLS.map((t) => (
                            <li key={t.href}><Link href={t.href} className={linkClass}>{t.title}</Link></li>
                        ))}
                    </ul>
                </nav>

                <nav aria-label="Names by rashi">
                    <p className="mb-3 font-bold text-white">Names by rashi</p>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                        {RASHIS.map((r) => (
                            <li key={r.key}>
                                <Link href={browsePath({ rashi: r.key })!} className={linkClass}>
                                    {r.key} <span className="text-night-300/70">({r.english})</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto max-w-6xl px-4 py-6 text-sm leading-relaxed text-night-300">
                    <p className="max-w-3xl">
                        Rashi and nakshatra are matched from each name&apos;s first syllable using the traditional naming chart,
                        not from a birth chart. For a naming ceremony, confirm with your family priest or astrologer.
                    </p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
                        <Link href="/about" className={linkClass}>About</Link>
                        <Link href="/contact" className={linkClass}>Contact</Link>
                        <Link href="/privacy-policy" className={linkClass}>Privacy policy</Link>
                        <Link href="/terms" className={linkClass}>Terms of use</Link>
                        <Link href="/disclaimer" className={linkClass}>Disclaimer</Link>
                    </p>
                </div>
            </div>
        </footer>
    );
}
