/**
 * Old addresses from the previous static site on namesforindianbaby.com, mapped to this app's URLs, so links and
 * Google results keep working after the move (served as permanent 308 redirects).
 *
 *   /name/<slug>/                     one name            -> /names/<slug>
 *   /baby-names/                      all lists           -> /names
 *   /baby-names/<collection>/[<x>/]   a collection, optionally narrowed to a first letter
 *
 * A collection is a dash-joined list such as "tamil-girl", "modern-hindu-boy", "mesh-rashi-boy" or
 * "purva-ashadha-nakshatra". Words this app has no filter for are dropped rather than failing the redirect.
 */
import { exploreHref, nakshatraSlug, type NameFilters } from './exploreUrls';
import type { RegionKey, ReligionKey, ThemeKey } from './nameFacets';
import type { Gender } from './nameRecord';
import { NAKSHATRA_KEYS, type Rashi } from './vedicAstrology';

const GENDER: Record<string, Gender> = { boy: 'Boy', girl: 'Girl', unisex: 'Unisex' };

const RELIGION: Record<string, ReligionKey> = {
    hindu: 'hindu', muslim: 'muslim', sikh: 'sikh', christian: 'christian', jain: 'jain',
};

const REGION: Record<string, RegionKey> = {
    hindi: 'hindi', tamil: 'tamil', telugu: 'telugu', kannada: 'kannada', malayalam: 'malayalam',
    marathi: 'marathi', gujarati: 'gujarati', bengali: 'bengali', punjabi: 'punjabi', odia: 'odia',
};

/** The old site's theme words and the closest theme here. */
const THEME: Record<string, ThemeKey> = {
    spiritual: 'vedic', vedic: 'vedic', traditional: 'traditional', modern: 'modern', nature: 'nature',
    royal: 'royal', short: 'melodic', melodic: 'melodic', trending: 'trending',
};

/** The old site spelled rashis the Hindi way (mesh, kumbh); this app uses the Sanskrit names. */
const RASHI: Record<string, Rashi> = {
    mesh: 'Mesha', mesha: 'Mesha', vrishabh: 'Vrishabha', vrishabha: 'Vrishabha', mithun: 'Mithuna', mithuna: 'Mithuna',
    kark: 'Karka', karka: 'Karka', simha: 'Simha', kanya: 'Kanya', tula: 'Tula', vrishchik: 'Vrishchika',
    vrishchika: 'Vrishchika', dhanu: 'Dhanu', makar: 'Makara', makara: 'Makara', kumbh: 'Kumbha', kumbha: 'Kumbha',
    meen: 'Meena', meena: 'Meena',
};

/** New URL for an old /baby-names/... path (segments after "baby-names"). */
export function legacyCollectionHref(segments: string[]): string {
    const [collection = '', letter] = segments.map((s) => s.toLowerCase());
    const f: NameFilters = {};
    let words = collection.split('-').filter(Boolean);

    if (words.at(-1) === 'nakshatra') {
        const slug = words.slice(0, -1).join('-');
        const nakshatra = NAKSHATRA_KEYS.find((n) => nakshatraSlug(n) === slug);
        if (nakshatra) f.nakshatra = nakshatra;
        words = [];
    }

    const rashiAt = words.indexOf('rashi');
    if (rashiAt > 0 && RASHI[words[rashiAt - 1]]) {
        f.rashi = RASHI[words[rashiAt - 1]];
        words = words.filter((_, i) => i !== rashiAt && i !== rashiAt - 1);
    }

    for (const w of words) {
        if (GENDER[w]) f.gender = GENDER[w];
        else if (RELIGION[w]) f.religion = RELIGION[w];
        else if (REGION[w]) f.region = REGION[w];
        else if (THEME[w]) f.theme = THEME[w];
    }

    if (letter && /^[a-z]$/.test(letter)) f.letter = letter.toUpperCase();
    return exploreHref(f);
}
