/**
 * Extra ways to describe a name, worked out from what every record already has (origin, meaning, name), so the
 * browse filters can offer region, religion, root language, theme and numerology for all ~5,000 names.
 * A value stored on the record (regions, religions, vibe, numerology) always wins over the derived one.
 * No database code here, so client components can import the option lists.
 */
import { nameNumber } from './numerology';

// ------------------------------------------------------------------ option lists

export const REGIONS = [
    { key: 'pan-indian', label: 'Pan-Indian' },
    { key: 'hindi', label: 'Hindi' },
    { key: 'tamil', label: 'Tamil' },
    { key: 'telugu', label: 'Telugu' },
    { key: 'kannada', label: 'Kannada' },
    { key: 'malayalam', label: 'Malayalam' },
    { key: 'marathi', label: 'Marathi' },
    { key: 'gujarati', label: 'Gujarati' },
    { key: 'bengali', label: 'Bengali' },
    { key: 'punjabi', label: 'Punjabi' },
    { key: 'odia', label: 'Odia' },
] as const;
export type RegionKey = (typeof REGIONS)[number]['key'];

export const RELIGIONS = [
    { key: 'hindu', label: 'Hindu' },
    { key: 'sikh', label: 'Sikh' },
    { key: 'muslim', label: 'Muslim' },
    { key: 'christian', label: 'Christian' },
    { key: 'jain', label: 'Jain' },
    { key: 'pan-indian', label: 'Used across faiths' },
] as const;
export type ReligionKey = (typeof RELIGIONS)[number]['key'];

export const THEMES = [
    { key: 'trending', label: 'Trending now' },
    { key: 'vedic', label: 'Vedic and spiritual' },
    { key: 'modern', label: 'Modern and sleek' },
    { key: 'nature', label: 'Nature and elements' },
    { key: 'royal', label: 'Royal and brave' },
    { key: 'traditional', label: 'Traditional and classic' },
    { key: 'melodic', label: 'Melodic and short' },
] as const;
export type ThemeKey = (typeof THEMES)[number]['key'];

/** Root languages, in the order the filter lists them. */
export const ROOTS = [
    'Sanskrit', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Hindi', 'Marathi', 'Gujarati', 'Bengali', 'Punjabi',
    'Odia', 'Arabic', 'Persian', 'Hebrew', 'Greek', 'Latin', 'English',
] as const;
export type Root = (typeof ROOTS)[number];

export const isRegion = (v: unknown): v is RegionKey => REGIONS.some((r) => r.key === v);
export const isReligion = (v: unknown): v is ReligionKey => RELIGIONS.some((r) => r.key === v);
export const isTheme = (v: unknown): v is ThemeKey => THEMES.some((t) => t.key === v);
export const isRoot = (v: unknown): v is Root => ROOTS.includes(v as Root);

export const regionLabel = (k: RegionKey) => REGIONS.find((r) => r.key === k)!.label;
export const religionLabel = (k: ReligionKey) => RELIGIONS.find((r) => r.key === k)!.label;
export const themeLabel = (k: ThemeKey) => THEMES.find((t) => t.key === k)!.label;

// ------------------------------------------------------------------ deriving

const parts = (origin: string) => origin.toLowerCase().split('/').map((s) => s.trim());
const lower = (list?: string[]) => (list ?? []).map((s) => s.toLowerCase());

export function regionOf(origin: string, stored?: string[]): RegionKey {
    for (const s of [...lower(stored), ...parts(origin)]) {
        const hit = REGIONS.find((r) => r.key !== 'pan-indian' && s.startsWith(r.key));
        if (hit) return hit.key;
    }
    return 'pan-indian';
}

export function religionOf(origin: string, stored?: string[]): ReligionKey {
    for (const s of lower(stored)) if (isReligion(s)) return s;
    const p = parts(origin);
    if (p.some((s) => s === 'jain')) return 'jain';
    if (p.some((s) => s === 'sikh' || s === 'punjabi')) return 'sikh';
    if (p.some((s) => s === 'arabic' || s === 'urdu')) return 'muslim';
    if (p.some((s) => ['christian', 'biblical', 'hebrew', 'greek', 'latin', 'english'].includes(s))) return 'christian';
    // Persian names (Roshan, Chirag) are used by families of every faith
    if (p.includes('persian')) return 'pan-indian';
    return 'hindu';
}

export function rootOf(origin: string): Root | null {
    const first = parts(origin)[0];
    return ROOTS.find((r) => first.startsWith(r.toLowerCase())) ?? null;
}

const VIBE_TO_THEME: Record<string, Exclude<ThemeKey, 'trending'>> = {
    'vedic & spiritual': 'vedic',
    'modern & sleek': 'modern',
    'nature & elements': 'nature',
    'royal & classic': 'royal',
    'traditional & classic': 'traditional',
    'melodic & short': 'melodic',
};

const VEDIC = /\b(god|goddess|lord|shiva|vishnu|krishna|rama?|ganesh\w*|lakshmi|durga|parvati|saraswati|divine|sacred|holy|veda\w*|prayer|devot\w*|bless\w*|spiritual|soul|brahma|hanuman|murugan|sage|heaven\w*|celestial|worship\w*|om)\b/i;
const NATURE = /\b(river|flower|lotus|tree|sky|sun|moon|stars?|earth|ocean|sea|rain|cloud|wind|fire|water|mountain|forest|leaf|bird|peacock|dawn|morning|spring|garden|jasmine|rose|pearl|breeze|light|ray)\b/i;
const ROYAL = /\b(king|queen|prince|princess|ruler|emperor|royal|victor\w*|warrior|brave|lion|crown|glor\w*|majestic|noble|courage\w*|hero)\b/i;
const MELODIC = /\b(music|song|melod\w*|tune|raga|rhythm|danc\w*|poe\w*|voice)\b/i;

export function themeOf(name: string, meaning: string, vibe?: string): Exclude<ThemeKey, 'trending'> {
    const stored = vibe && VIBE_TO_THEME[vibe.toLowerCase()];
    if (stored) return stored;
    if (VEDIC.test(meaning)) return 'vedic';
    if (ROYAL.test(meaning)) return 'royal';
    if (NATURE.test(meaning)) return 'nature';
    if (MELODIC.test(meaning) || name.length <= 4) return 'melodic';
    return 'traditional';
}

/** Everything the filters need about one name. */
export interface NameFacetValues {
    num: number | null;
    region: RegionKey;
    religion: ReligionKey;
    root: Root | null;
    theme: Exclude<ThemeKey, 'trending'>;
    trending: boolean;
}

export function facetsFor(n: {
    name: string; meaning: string; origin: string; vibe?: string; numerology?: number;
    regions?: string[]; religions?: string[]; newlyAdded?: boolean;
}): NameFacetValues {
    return {
        num: nameNumber(n.name, n.numerology),
        region: regionOf(n.origin, n.regions),
        religion: religionOf(n.origin, n.religions),
        root: rootOf(n.origin),
        theme: themeOf(n.name, n.meaning, n.vibe),
        trending: n.newlyAdded === true,
    };
}
