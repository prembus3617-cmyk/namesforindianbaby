'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/**
 * The Idea Finder's form. Ticking a theme or changing a dropdown updates the results straight away; the typed word
 * applies on Enter or the button. Without JavaScript it is a plain GET form, so it still works.
 */
export default function IdeaForm({ children, results, className }: {
    children: React.ReactNode;
    results: React.ReactNode;
    className?: string;
}) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();

    function go(form: HTMLFormElement) {
        const params = new URLSearchParams();
        for (const [k, v] of new FormData(form)) if (typeof v === 'string' && v.trim()) params.append(k, v.trim());
        const qs = params.toString();
        // Replace, not push: each tick isn't a page worth going Back to
        startTransition(() => router.replace(qs ? `/tools/ideas?${qs}` : '/tools/ideas', { scroll: false }));
    }

    return (
        <>
            <form
                method="get"
                action="/tools/ideas"
                className={className}
                onSubmit={(e) => { e.preventDefault(); go(e.currentTarget); }}
                onClick={(e) => {
                    // "Start over": the fields keep their state across this same-page update, so clear them here
                    if (!(e.target as HTMLElement).closest('[data-reset]')) return;
                    e.preventDefault();
                    const form = e.currentTarget;
                    for (const el of Array.from(form.elements)) {
                        if (el instanceof HTMLInputElement) {
                            if (el.type === 'checkbox') el.checked = false;
                            else el.value = '';
                        } else if (el instanceof HTMLSelectElement) el.value = '';
                    }
                    go(form);
                }}
                onChange={(e) => {
                    const t = e.target as EventTarget as HTMLInputElement | HTMLSelectElement;
                    if (t.type === 'checkbox' || t.tagName === 'SELECT') go(e.currentTarget);
                }}
            >
                {children}
            </form>
            <div aria-busy={pending} className={`transition-opacity ${pending ? 'opacity-50' : ''}`}>{results}</div>
        </>
    );
}
