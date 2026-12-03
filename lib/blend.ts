/**
 * Parent Name Blender logic: split romanised Indian names into rough syllables, then join the start of one parent's
 * name to the end of the other's. Pure functions, so they can be tested and run anywhere.
 */

/** Rough syllables: consonants + vowels, keeping a closing consonant when no vowel follows ("Ra-jesh", "Pri-ya"). */
export function syllables(name: string): string[] {
    const s = name.toLowerCase().replace(/[^a-z]/g, '');
    return s.match(/[^aeiou]*[aeiou]+(?:[^aeiou]+$|[^aeiou](?=[^aeiou]))?|[^aeiou]+$/g) ?? [];
}

const tidy = (s: string) => s.replace(/(.)\1\1+/g, '$1$1').replace(/^./, (c) => c.toUpperCase());

/** Name endings to try: the last one or two syllables (or the whole name if it has one syllable). */
function endings(parts: string[]): string[] {
    if (parts.length <= 1) return [parts.join('')];
    const out: string[] = [];
    for (let j = Math.max(1, parts.length - 2); j < parts.length; j++) out.push(parts.slice(j).join(''));
    return out;
}

/** New names made from the start of one parent's name and the end of the other's, both ways round. */
export function blendNames(a: string, b: string, limit = 12): string[] {
    const sa = syllables(a);
    const sb = syllables(b);
    const out = new Set<string>();
    for (const [head, tail] of [[sa, sb], [sb, sa]]) {
        for (let i = 1; i <= Math.min(head.length, 2); i++) {
            for (const end of endings(tail)) {
                const word = tidy(head.slice(0, i).join('') + end);
                if (word.length >= 3 && word.length <= 9) out.add(word);
            }
        }
    }
    // The parents' own names are not new ideas
    out.delete(tidy(a.toLowerCase()));
    out.delete(tidy(b.toLowerCase()));
    return [...out].slice(0, limit);
}

/** The opening sound of a name (its first syllable without a closing consonant), e.g. "Rajesh" → "ra". */
export function openingSound(name: string): string {
    const first = syllables(name)[0] ?? '';
    return first.match(/^[^aeiou]*[aeiou]+/)?.[0] ?? first;
}
