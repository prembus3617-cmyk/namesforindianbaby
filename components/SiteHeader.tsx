import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';

const NAV = [
    { href: '/names?gender=Boy', label: 'Boy names' },
    { href: '/names?gender=Girl', label: 'Girl names' },
    { href: '/names?gender=Unisex', label: 'Unisex' },
    { href: '/#rashi', label: 'By rashi' },
    { href: '/#nakshatra', label: 'By nakshatra' },
    { href: '/#a-z', label: 'A–Z' },
];

/** Site-wide top bar: logo plus browse links. On small screens the links become a sideways-scrolling row. */
export default function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FFFDF9]/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between">
                <Link href="/" className="flex items-center gap-2 text-stone-900" aria-label={`${SITE_NAME} – home`}>
                    <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-600 font-serif text-lg text-white">
                        न
                    </span>
                    <span className="font-serif text-xl leading-none">{SITE_NAME}</span>
                </Link>

                <nav aria-label="Main" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
                    <ul className="flex gap-1 whitespace-nowrap text-sm">
                        {NAV.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className="block rounded-lg px-3 py-1.5 font-medium text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    );
}
