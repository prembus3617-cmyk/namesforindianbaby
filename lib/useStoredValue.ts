'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * A string kept in this visitor's browser (localStorage), shared live by every component that reads the same key,
 * across tabs too. Renders the fallback on the server and in the first client render, so there's no hydration
 * mismatch. Storage can be blocked (private mode, strict settings): then the value just isn't remembered.
 */
const EVENT = 'nfib-storage';

function read(key: string): string | null {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeStored(key: string, value: string | null) {
    try {
        if (value === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, value);
    } catch {
        /* storage unavailable: keep going without remembering */
    }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

function subscribe(onChange: () => void) {
    window.addEventListener('storage', onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener(EVENT, onChange);
    };
}

export function useStoredValue(key: string): [string | null, (value: string | null) => void] {
    const value = useSyncExternalStore(subscribe, () => read(key), () => null);
    const set = useCallback((v: string | null) => writeStored(key, v), [key]);
    return [value, set];
}
