'use client';

import { useCallback, useState } from 'react';
import type { NameRecord } from '@/lib/nameRecord';
import NameCard from './NameCard';
import NameDetailModal from './NameDetailModal';

/** Grid of name cards with the detail popup. Receives plain records from the server page. `notes` adds a line to a card by slug. */
export default function NameGrid({ names, notes }: { names: NameRecord[]; notes?: Record<string, string> }) {
    const [open, setOpen] = useState<NameRecord | null>(null);
    const close = useCallback(() => setOpen(null), []);

    return (
        <>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {names.map((n) => (
                    <li key={n.slug}>
                        <NameCard name={n} onOpen={setOpen} note={notes?.[n.slug]} />
                    </li>
                ))}
            </ul>
            <NameDetailModal name={open} onClose={close} />
        </>
    );
}
