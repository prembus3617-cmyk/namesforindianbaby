import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import ShortlistLink from './ShortlistLink';
import ToolsMenu from './tools/ToolsMenu';

const NAV = [
    { href: '/names/boy', label: 'Boy names' },
    { href: '/names/girl', label: 'Girl names' },
    { href: '/names/unisex', label: 'Unisex' },
    { href: '/#rashi', label: 'By rashi' },
    { href: '/#nakshatra', label: 'By nakshatra' },
    { href: '/#a-z', label: 'A–Z' },
];

/** Site-wide top bar on the night-sky colour: logo plus browse links. On small screens the links scroll sideways and the
 * shortlist link sits beside the logo. */
export default function SiteHeader() {
    return (
        <header className="glass-dark sticky top-0 z-40 border-b border-white/10 text-white">
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center justify-between gap-2">
                <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label={`${SITE_NAME} – home`}>
                    <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#3a3a3c] to-black pt-1 font-display text-xl text-marigold-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_0.5px_rgb(255_255_255/0.12)]">
                        न
                    </span>
                    <span className="font-display text-xl leading-none">{SITE_NAME}</span>
                </Link>
                {/* On phones the menu scrolls sideways, so the shortlist stays in reach up here */}
                <div className="shrink-0 lg:hidden"><ShortlistLink compact /></div>
                </div>

                <nav aria-label="Main" className="-mx-4 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,#000_85%,transparent)] lg:mx-0 lg:overflow-visible lg:px-0 lg:[mask-image:none]">
                    <ul className="flex gap-1 whitespace-nowrap text-[0.95rem]">
                        {NAV.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className="press block rounded-full px-3 py-1.5 font-medium text-night-100 hover:bg-white/10 hover:text-white"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                        <li><ToolsMenu /></li>
                        <li className="hidden lg:block"><ShortlistLink /></li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}
