'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { TOOLS } from '@/lib/tools';
import ToolIcon from './ToolIcon';

const itemClass = 'rounded-lg px-3 py-1.5 font-medium text-night-100 hover:bg-white/10 hover:text-marigold-300';

/**
 * "Tools" in the header. On wide screens (1024px and up) it opens a menu of the four tools; on phones (where the nav scrolls
 * sideways and a dropdown would be clipped) it is a plain link to the /tools page.
 */
export default function ToolsMenu() {
    const [open, setOpen] = useState(false);
    const wrap = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const pathname = usePathname();

    // Close after navigating
    const [lastPath, setLastPath] = useState(pathname);
    if (pathname !== lastPath) {
        setLastPath(pathname);
        setOpen(false);
    }

    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <>
            <Link href="/tools" className={`block lg:hidden ${itemClass}`}>Tools</Link>

            <div ref={wrap} className="relative hidden lg:block">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={menuId}
                    onClick={() => setOpen((o) => !o)}
                    className={`flex items-center gap-1 ${itemClass}`}
                >
                    Interactive tools
                    <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                    <div id={menuId} className="absolute right-0 top-full z-50 mt-2 w-[22rem] whitespace-normal rounded-2xl bg-white p-2 text-ink shadow-[0_20px_50px_-15px_rgb(21_19_46/0.5)] ring-1 ring-mist">
                        <ul>
                            {TOOLS.map((t) => (
                                <li key={t.href}>
                                    <Link href={t.href} className="flex items-start gap-3 rounded-xl p-3 hover:bg-marigold-50">
                                        <ToolIcon name={t.icon} />
                                        <span>
                                            <span className="block font-bold leading-snug">{t.title}</span>
                                            <span className="block text-sm leading-snug text-ink-soft">{t.description}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link href="/tools" className="mt-1 block rounded-xl border-t border-mist px-3 py-2.5 text-center text-sm font-bold text-marigold-700 hover:bg-marigold-50">
                            See all tools
                        </Link>
                    </div>
                )}
            </div>
        </>
    );
}
