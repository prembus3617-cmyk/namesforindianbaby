import Link from 'next/link';
import { browsePath } from '@/lib/exploreUrls';
import { SITE_NAME } from '@/lib/site';
import { RASHIS } from '@/lib/vedicAstrology';

const linkClass = 'text-stone-600 hover:text-amber-800 hover:underline';

/** Site-wide footer: browse links, every rashi, and a short note on how the astrology is worked out. */
export default function SiteFooter() {
    return (
        <footer className="mt-16 border-t border-stone-200 bg-[#FAF7F2]">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_2fr]">
                <div>
                    <p className="font-serif text-lg text-stone-900">{SITE_NAME}</p>
                    <p className="mt-2 max-w-xs leading-relaxed text-stone-600">
                        Indian baby names with meanings, origins, rashi (moon sign) and nakshatra (birth star).
                    </p>
                </div>

                <nav aria-label="Browse names">
                    <p className="mb-2 font-semibold text-stone-800">Browse</p>
                    <ul className="space-y-1.5">
                        <li><Link href="/names" className={linkClass}>All names</Link></li>
                        <li><Link href="/names/boy" className={linkClass}>Boy names</Link></li>
                        <li><Link href="/names/girl" className={linkClass}>Girl names</Link></li>
                        <li><Link href="/names/unisex" className={linkClass}>Unisex names</Link></li>
                        <li><Link href="/#a-z" className={linkClass}>Names A–Z</Link></li>
                    </ul>
                </nav>

                <nav aria-label="Names by rashi">
                    <p className="mb-2 font-semibold text-stone-800">Names by rashi</p>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                        {RASHIS.map((r) => (
                            <li key={r.key}>
                                <Link href={browsePath({ rashi: r.key })!} className={linkClass}>
                                    {r.key} <span className="text-stone-400">({r.english})</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <div className="border-t border-stone-200">
                <div className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-stone-500">
                    <p>
                        Rashi and nakshatra are matched from each name&apos;s first syllable using the traditional naming chart,
                        not from a birth chart. For a naming ceremony, confirm with your family priest or astrologer.
                    </p>
                    <p className="mt-2">© {new Date().getFullYear()} {SITE_NAME}</p>
                </div>
            </div>
        </footer>
    );
}
