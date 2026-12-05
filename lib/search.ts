/**
 * Name search matching, shared by every list and the suggestions shown when nothing matches. Pure functions with no
 * database code, so they are cheap to call for each of the ~5,500 names.
 *
 * Searches forgive the ways people type names: accents ("José" → jose), punctuation ("Mary-Ann", "O'Connor"),
 * capitals and extra spaces. Names written in an Indian script ("राम") match the name's own script spelling.
 */

export interface Searchable {
    name: string;
    meaning: string;
    origin: string;
    /** The name in its own script, e.g. राम */
    script?: string | null;
}

/** Lower case, accents removed, every run of non-letters turned into one space: "  Mary-Ann " → "mary ann". */
export function foldText(s: string): string {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
}

/** A name squeezed to letters only, for comparing names: "Mary-Ann" → "maryann". */
export const foldName = (s: string) => foldText(s).replace(/ /g, '');

/** Letters of an Indian script (Devanagari, Gurmukhi, Tamil...) or Urdu. */
const NON_LATIN = /[\u0900-\u0dff\u0600-\u06ff]/; // Indic scripts (Devanagari to Sinhala), Arabic/Urdu

/**
 * Returns a scorer for one search: lower is a better match, -1 is no match. In order: the name itself, names
 * starting with the search, names containing it, then a word in the meaning or origin. Meanings only match at the
 * start of a word, so "son" finds "son of Rama" but not "person".
 */
export function makeScorer(query: string): (n: Searchable) => number {
    const raw = query.trim();
    // Typed in an Indian script: match the name's own spelling
    if (NON_LATIN.test(raw)) {
        const q = raw.normalize('NFC');
        return (n) => {
            const s = n.script?.normalize('NFC');
            if (!s) return -1;
            return s === q ? 0 : s.startsWith(q) ? 1 : s.includes(q) ? 2 : -1;
        };
    }
    const text = foldText(raw);
    const squeezed = text.replace(/ /g, '');
    if (!squeezed) return () => -1; // only symbols, e.g. "%" or "("
    const wordStart = new RegExp(`(^| )${text}`);
    return (n) => {
        const name = foldName(n.name);
        if (name === squeezed) return 0;
        if (name.startsWith(squeezed)) return 1;
        if (name.includes(squeezed)) return 2;
        if (wordStart.test(foldText(n.meaning))) return 3;
        if (wordStart.test(foldText(n.origin))) return 4;
        return -1;
    };
}

/** The first word of a multi-word search ("aarav sharma" → "aarav"), for when the whole thing finds nothing. */
export function firstWord(query: string): string | null {
    const words = foldText(query).split(' ').filter(Boolean);
    return words.length > 1 && words[0].length >= 2 ? words[0] : null;
}

/** Edit distance between two short strings (insert, delete or change one letter = 1). */
function distance(a: string, b: string): number {
    if (Math.abs(a.length - b.length) > 2) return 3;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) {
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
    }
    return prev[b.length];
}

/**
 * Names spelled close to a search that found nothing ("Arav" → Aarav, "Priyaa" → Priya). Up to two letters
 * different for longer searches, one for short ones. Most popular first among equally close names.
 */
export function closeSpellings<T extends { name: string }>(query: string, names: T[], limit = 5): T[] {
    const q = foldName(query);
    if (q.length < 3) return [];
    const max = q.length <= 4 ? 1 : 2;
    const hits: [number, number, T][] = [];
    names.forEach((n, i) => {
        const d = distance(q, foldName(n.name));
        if (d <= max) hits.push([d, i, n]);
    });
    return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map(([, , n]) => n);
}
