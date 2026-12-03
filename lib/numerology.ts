/**
 * Name numerology using the Chaldean system, the one most Indian numerologists use for names.
 * Letters map to 1–8 (9 is never assigned to a letter), the values are added up and reduced to one digit.
 */
const CHALDEAN: Record<string, number> = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8,
};

/** Ruling planet (graha) of each number in Indian numerology. */
export const NUMBER_PLANETS: Record<number, string> = {
    1: 'Surya (Sun)',
    2: 'Chandra (Moon)',
    3: 'Guru (Jupiter)',
    4: 'Rahu',
    5: 'Budh (Mercury)',
    6: 'Shukra (Venus)',
    7: 'Ketu',
    8: 'Shani (Saturn)',
    9: 'Mangal (Mars)',
};

/** The name's number, 1–9, or null if the name has no Latin letters. A stored value (1–9) wins. */
export function nameNumber(name: string, stored?: number | null): number | null {
    if (stored && stored >= 1 && stored <= 9) return stored;
    let sum = 0;
    for (const ch of name.toUpperCase()) sum += CHALDEAN[ch] ?? 0;
    if (sum === 0) return null;
    while (sum > 9) sum = String(sum).split('').reduce((a, d) => a + Number(d), 0);
    return sum;
}

/** "6 · Shukra" style short label pieces for a name. */
export function numerologyFor(name: string, stored?: number | null) {
    const n = nameNumber(name, stored);
    if (!n) return null;
    const planet = NUMBER_PLANETS[n];
    return { number: n, planet, planetShort: planet.split(' ')[0] };
}

/** The qualities Indian numerology links with each number, in a few plain words. */
export const NUMBER_TRAITS: Record<number, string> = {
    1: 'Confident, independent, a natural leader',
    2: 'Gentle, caring and imaginative',
    3: 'Wise, cheerful and quick to learn',
    4: 'Practical, hard-working and original',
    5: 'Quick-witted, curious and good with words',
    6: 'Loving, artistic and drawn to beauty',
    7: 'Thoughtful, intuitive and spiritual',
    8: 'Patient, disciplined and determined',
    9: 'Energetic, brave and generous',
};
