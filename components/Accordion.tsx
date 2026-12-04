'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

/**
 * One collapsible row. The content mounts only when the row is opened, so a closed row costs nothing
 * (the domain check, for example, only looks up addresses once someone taps it).
 */
export default function Accordion({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <div className="border-b border-mist last:border-b-0">
            <h3>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setOpen((o) => !o)}
                    className="flex w-full items-center justify-between gap-3 py-3.5 text-left"
                >
                    <span>
                        <span className="block font-bold text-ink">{title}</span>
                        {hint && <span className="block text-sm text-ink-faint">{hint}</span>}
                    </span>
                    <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
            </h3>
            <div id={id} hidden={!open} className="pb-4">
                {open && children}
            </div>
        </div>
    );
}
