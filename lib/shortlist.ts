'use client';

import { useCallback, useMemo } from 'react';
import { useStoredValue } from './useStoredValue';

/** What the shortlist keeps about each saved name: enough to list it without asking the server. */
export interface ShortlistItem {
    slug: string;
    name: string;
    gender: string;
    meaning: string;
}

const KEY = 'nfib-shortlist';

function parse(raw: string | null): ShortlistItem[] {
    if (!raw) return [];
    try {
        const v = JSON.parse(raw);
        return Array.isArray(v) ? v.filter((x) => x && typeof x.slug === 'string' && typeof x.name === 'string') : [];
    } catch {
        return [];
    }
}

/** The visitor's shortlist, saved in this browser. Newest first. */
export function useShortlist() {
    const [raw, setRaw] = useStoredValue(KEY);
    const items = useMemo(() => parse(raw), [raw]);

    const save = useCallback((next: ShortlistItem[]) => setRaw(next.length ? JSON.stringify(next) : null), [setRaw]);
    const has = useCallback((slug: string) => items.some((i) => i.slug === slug), [items]);
    const remove = useCallback((slug: string) => save(items.filter((i) => i.slug !== slug)), [items, save]);
    /** Adds or removes the name; returns false if the browser wouldn't save the change. */
    const toggle = useCallback(
        (n: ShortlistItem): boolean =>
            has(n.slug)
                ? remove(n.slug)
                : save([{ slug: n.slug, name: n.name, gender: n.gender, meaning: n.meaning }, ...items]),
        [has, items, remove, save],
    );

    /** Brings saved names up to date with the site (corrected meanings), keeping the visitor's order. */
    const refresh = useCallback((current: ShortlistItem[]) => {
        const bySlug = new Map(current.map((c) => [c.slug, c]));
        const next = items.map((i) => bySlug.get(i.slug) ?? i);
        const changed = next.some((n, k) => n.name !== items[k].name || n.gender !== items[k].gender || n.meaning !== items[k].meaning);
        if (changed) save(next);
    }, [items, save]);

    return { items, has, toggle, remove, refresh, clear: () => save([]) };
}
