/**
 * Vedic naming astrology: 12 Rashis, 27 Nakshatras and their auspicious starting syllables.
 *
 * The chart is the traditional Avakahada Chakra: every nakshatra has 4 padas (quarters), each pada has one
 * starting syllable (akshara) and belongs to one rashi. 27 × 4 = 108 padas = 12 rashis × 9 padas.
 *
 * Pure TypeScript with no dependencies, so it works in server components, client components, API routes,
 * Mongoose hooks and seed scripts alike.
 */

// ------------------------------------------------------------------ Rashis

export const RASHI_KEYS = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
    'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
] as const;
export type Rashi = (typeof RASHI_KEYS)[number];

export interface RashiInfo {
    key: Rashi;
    english: string;
    /** Zodiac glyph with the text-presentation selector so it doesn't turn into an emoji. */
    symbol: string;
    /** Ruling planet (Vedic name and English). */
    lord: string;
}

export const RASHIS: readonly RashiInfo[] = [
    { key: 'Mesha', english: 'Aries', symbol: '♈︎', lord: 'Mangal (Mars)' },
    { key: 'Vrishabha', english: 'Taurus', symbol: '♉︎', lord: 'Shukra (Venus)' },
    { key: 'Mithuna', english: 'Gemini', symbol: '♊︎', lord: 'Budh (Mercury)' },
    { key: 'Karka', english: 'Cancer', symbol: '♋︎', lord: 'Chandra (Moon)' },
    { key: 'Simha', english: 'Leo', symbol: '♌︎', lord: 'Surya (Sun)' },
    { key: 'Kanya', english: 'Virgo', symbol: '♍︎', lord: 'Budh (Mercury)' },
    { key: 'Tula', english: 'Libra', symbol: '♎︎', lord: 'Shukra (Venus)' },
    { key: 'Vrishchika', english: 'Scorpio', symbol: '♏︎', lord: 'Mangal (Mars)' },
    { key: 'Dhanu', english: 'Sagittarius', symbol: '♐︎', lord: 'Guru (Jupiter)' },
    { key: 'Makara', english: 'Capricorn', symbol: '♑︎', lord: 'Shani (Saturn)' },
    { key: 'Kumbha', english: 'Aquarius', symbol: '♒︎', lord: 'Shani (Saturn)' },
    { key: 'Meena', english: 'Pisces', symbol: '♓︎', lord: 'Guru (Jupiter)' },
];

// ------------------------------------------------------------------ Nakshatras

export const NAKSHATRA_KEYS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Moola', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati',
] as const;
export type Nakshatra = (typeof NAKSHATRA_KEYS)[number];

export interface Pada {
    /** 1–4 */
    pada: 1 | 2 | 3 | 4;
    /** Syllable as shown to users, e.g. "Chu", "Ju / Khi". Dots mark retroflex sounds (Ḍa, Ṭa, Ṇa). */
    syllable: string;
    rashi: Rashi;
    /**
     * Romanised spellings that match this pada. Retroflex-only syllables have none, because English spellings
     * like "Ta" or "Di" almost always mean the dental sound (त, द) in Indian names. Names with a retroflex start
     * (e.g. Dimple = डिंपल) should store rashi/nakshatra explicitly.
     */
    keys: readonly string[];
}

export interface NakshatraInfo {
    key: Nakshatra;
    /** Vimshottari dasha lord. */
    lord: string;
    padas: readonly [Pada, Pada, Pada, Pada];
}

type Row = [Nakshatra, string, [string, Rashi, string[]][]];
const CHART: Row[] = [
    ['Ashwini', 'Ketu', [['Chu', 'Mesha', ['chu']], ['Che', 'Mesha', ['che']], ['Cho', 'Mesha', ['cho']], ['La', 'Mesha', ['la']]]],
    ['Bharani', 'Shukra (Venus)', [['Li', 'Mesha', ['li']], ['Lu', 'Mesha', ['lu']], ['Le', 'Mesha', ['le']], ['Lo', 'Mesha', ['lo']]]],
    ['Krittika', 'Surya (Sun)', [['A', 'Mesha', ['a']], ['I', 'Vrishabha', ['i']], ['U', 'Vrishabha', ['u']], ['E', 'Vrishabha', ['e']]]],
    ['Rohini', 'Chandra (Moon)', [['O', 'Vrishabha', ['o']], ['Va', 'Vrishabha', ['va']], ['Vi', 'Vrishabha', ['vi']], ['Vu', 'Vrishabha', ['vu']]]],
    ['Mrigashira', 'Mangal (Mars)', [['Ve', 'Vrishabha', ['ve']], ['Vo', 'Vrishabha', ['vo']], ['Ka', 'Mithuna', ['ka']], ['Ki', 'Mithuna', ['ki']]]],
    ['Ardra', 'Rahu', [['Ku', 'Mithuna', ['ku']], ['Gha', 'Mithuna', ['gha']], ['Nga', 'Mithuna', ['ng']], ['Chha', 'Mithuna', ['chha']]]],
    ['Punarvasu', 'Guru (Jupiter)', [['Ke', 'Mithuna', ['ke']], ['Ko', 'Mithuna', ['ko']], ['Ha', 'Mithuna', ['ha']], ['Hi', 'Karka', ['hi']]]],
    ['Pushya', 'Shani (Saturn)', [['Hu', 'Karka', ['hu']], ['He', 'Karka', ['he']], ['Ho', 'Karka', ['ho']], ['Ḍa', 'Karka', []]]],
    ['Ashlesha', 'Budh (Mercury)', [['Ḍi', 'Karka', []], ['Ḍu', 'Karka', []], ['Ḍe', 'Karka', []], ['Ḍo', 'Karka', []]]],
    ['Magha', 'Ketu', [['Ma', 'Simha', ['ma']], ['Mi', 'Simha', ['mi']], ['Mu', 'Simha', ['mu']], ['Me', 'Simha', ['me']]]],
    ['Purva Phalguni', 'Shukra (Venus)', [['Mo', 'Simha', ['mo']], ['Ṭa', 'Simha', []], ['Ṭi', 'Simha', []], ['Ṭu', 'Simha', []]]],
    ['Uttara Phalguni', 'Surya (Sun)', [['Ṭe', 'Simha', []], ['Ṭo', 'Kanya', []], ['Pa', 'Kanya', ['pa']], ['Pi', 'Kanya', ['pi']]]],
    ['Hasta', 'Chandra (Moon)', [['Pu', 'Kanya', ['pu']], ['Sha', 'Kanya', ['sha']], ['Ṇa', 'Kanya', []], ['Ṭha', 'Kanya', []]]],
    ['Chitra', 'Mangal (Mars)', [['Pe', 'Kanya', ['pe']], ['Po', 'Kanya', ['po']], ['Ra', 'Tula', ['ra']], ['Ri', 'Tula', ['ri']]]],
    ['Swati', 'Rahu', [['Ru', 'Tula', ['ru']], ['Re', 'Tula', ['re']], ['Ro', 'Tula', ['ro']], ['Ta', 'Tula', ['ta']]]],
    ['Vishakha', 'Guru (Jupiter)', [['Ti', 'Tula', ['ti']], ['Tu', 'Tula', ['tu']], ['Te', 'Tula', ['te']], ['To', 'Vrishchika', ['to']]]],
    ['Anuradha', 'Shani (Saturn)', [['Na', 'Vrishchika', ['na']], ['Ni', 'Vrishchika', ['ni']], ['Nu', 'Vrishchika', ['nu']], ['Ne', 'Vrishchika', ['ne']]]],
    ['Jyeshtha', 'Budh (Mercury)', [['No', 'Vrishchika', ['no']], ['Ya', 'Vrishchika', ['ya']], ['Yi', 'Vrishchika', ['yi']], ['Yu', 'Vrishchika', ['yu']]]],
    ['Moola', 'Ketu', [['Ye', 'Dhanu', ['ye']], ['Yo', 'Dhanu', ['yo']], ['Bha', 'Dhanu', ['bha']], ['Bhi', 'Dhanu', ['bhi']]]],
    ['Purva Ashadha', 'Shukra (Venus)', [['Bhu', 'Dhanu', ['bhu']], ['Dha', 'Dhanu', ['dha']], ['Pha', 'Dhanu', ['pha']], ['Ḍha', 'Dhanu', []]]],
    ['Uttara Ashadha', 'Surya (Sun)', [['Bhe', 'Dhanu', ['bhe']], ['Bho', 'Makara', ['bho']], ['Ja', 'Makara', ['ja']], ['Ji', 'Makara', ['ji']]]],
    ['Shravana', 'Chandra (Moon)', [['Ju / Khi', 'Makara', ['ju', 'khi']], ['Je / Khu', 'Makara', ['je', 'khu']], ['Jo / Khe', 'Makara', ['jo', 'khe']], ['Kha / Kho', 'Makara', ['kha', 'kho']]]],
    ['Dhanishta', 'Mangal (Mars)', [['Ga', 'Makara', ['ga']], ['Gi', 'Makara', ['gi']], ['Gu', 'Kumbha', ['gu']], ['Ge', 'Kumbha', ['ge']]]],
    ['Shatabhisha', 'Rahu', [['Go', 'Kumbha', ['go']], ['Sa', 'Kumbha', ['sa']], ['Si', 'Kumbha', ['si']], ['Su', 'Kumbha', ['su']]]],
    ['Purva Bhadrapada', 'Guru (Jupiter)', [['Se', 'Kumbha', ['se']], ['So', 'Kumbha', ['so']], ['Da', 'Kumbha', ['da']], ['Di', 'Meena', ['di']]]],
    ['Uttara Bhadrapada', 'Shani (Saturn)', [['Du', 'Meena', ['du']], ['Tha', 'Meena', ['tha']], ['Jha', 'Meena', ['jha']], ['Ña', 'Meena', []]]],
    ['Revati', 'Budh (Mercury)', [['De', 'Meena', ['de']], ['Do', 'Meena', ['do']], ['Cha', 'Meena', ['cha']], ['Chi', 'Meena', ['chi']]]],
];

export const NAKSHATRAS: readonly NakshatraInfo[] = CHART.map(([key, lord, padas]) => ({
    key,
    lord,
    padas: padas.map(([syllable, rashi, keys], i) => ({ pada: (i + 1) as Pada['pada'], syllable, rashi, keys })) as unknown as NakshatraInfo['padas'],
}));

// ------------------------------------------------------------------ lookups

interface ChartHit { nakshatra: Nakshatra; pada: Pada['pada']; rashi: Rashi; syllable: string }
const SYLLABLE_CHART = new Map<string, ChartHit>(); // 'ki' -> Mrigashira pada 4
const CONSONANT_FALLBACK = new Map<string, ChartHit>(); // 'th' -> first pada starting with that consonant
for (const n of NAKSHATRAS) {
    for (const p of n.padas) {
        for (const k of p.keys) {
            const hit: ChartHit = { nakshatra: n.key, pada: p.pada, rashi: p.rashi, syllable: p.syllable };
            SYLLABLE_CHART.set(k, hit);
            const consonant = k.replace(/[aeiou]+$/, '');
            if (consonant && !CONSONANT_FALLBACK.has(consonant)) CONSONANT_FALLBACK.set(consonant, hit);
        }
    }
}

const RASHI_BY_KEY = new Map(RASHIS.map((r) => [r.key, r]));
const NAKSHATRA_BY_KEY = new Map(NAKSHATRAS.map((n) => [n.key, n]));

export const getRashiInfo = (r: Rashi): RashiInfo => RASHI_BY_KEY.get(r)!;
export const getNakshatraInfo = (n: Nakshatra): NakshatraInfo => NAKSHATRA_BY_KEY.get(n)!;
export const isRashi = (v: unknown): v is Rashi => typeof v === 'string' && RASHI_BY_KEY.has(v as Rashi);
export const isNakshatra = (v: unknown): v is Nakshatra => typeof v === 'string' && NAKSHATRA_BY_KEY.has(v as Nakshatra);

/** All starting syllables for a rashi, in chart order (9 padas). */
export function syllablesForRashi(rashi: Rashi): string[] {
    return NAKSHATRAS.flatMap((n) => n.padas.filter((p) => p.rashi === rashi).map((p) => p.syllable));
}

/** The 4 starting syllables of a nakshatra. */
export function syllablesForNakshatra(nakshatra: Nakshatra): string[] {
    return getNakshatraInfo(nakshatra).padas.map((p) => p.syllable);
}

/** Nakshatras with at least one pada in the rashi (2 or 3 per rashi), for dependent dropdowns. */
export function nakshatrasForRashi(rashi: Rashi): Nakshatra[] {
    return NAKSHATRAS.filter((n) => n.padas.some((p) => p.rashi === rashi)).map((n) => n.key);
}

/** Rashis a nakshatra spans (1 or 2). */
export function rashisForNakshatra(nakshatra: Nakshatra): Rashi[] {
    return [...new Set(getNakshatraInfo(nakshatra).padas.map((p) => p.rashi))];
}

// ------------------------------------------------------------------ normalising user/database input

const squash = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');

const RASHI_ALIASES: Record<string, Rashi> = {};
const addRashi = (r: Rashi, ...aliases: string[]) => [r, ...aliases].forEach((a) => (RASHI_ALIASES[squash(a)] = r));
addRashi('Mesha', 'Mesh', 'Aries');
addRashi('Vrishabha', 'Vrishabh', 'Vrushabh', 'Vrushabha', 'Vrishab', 'Taurus');
addRashi('Mithuna', 'Mithun', 'Gemini');
addRashi('Karka', 'Kark', 'Karkata', 'Karkataka', 'Cancer');
addRashi('Simha', 'Sinh', 'Singh', 'Leo');
addRashi('Kanya', 'Virgo');
addRashi('Tula', 'Thula', 'Libra');
addRashi('Vrishchika', 'Vrishchik', 'Vrischik', 'Vruschik', 'Vrushchik', 'Scorpio');
addRashi('Dhanu', 'Dhanus', 'Dhanush', 'Sagittarius');
addRashi('Makara', 'Makar', 'Capricorn');
addRashi('Kumbha', 'Kumbh', 'Aquarius');
addRashi('Meena', 'Meen', 'Mina', 'Pisces');

const NAKSHATRA_ALIASES: Record<string, Nakshatra> = {};
const addNak = (n: Nakshatra, ...aliases: string[]) => [n, ...aliases].forEach((a) => (NAKSHATRA_ALIASES[squash(a)] = n));
NAKSHATRA_KEYS.forEach((n) => addNak(n));
addNak('Ashwini', 'Aswini', 'Asvini');
addNak('Krittika', 'Kritika', 'Karthigai', 'Kruttika');
addNak('Mrigashira', 'Mrigasira', 'Mrigashirsha', 'Mrugashira');
addNak('Ardra', 'Arudra', 'Thiruvathirai');
addNak('Pushya', 'Pushyami', 'Pooyam');
addNak('Ashlesha', 'Aslesha', 'Ayilyam');
addNak('Purva Phalguni', 'Purvaphalguni', 'Pubba', 'Pooram');
addNak('Uttara Phalguni', 'Uttaraphalguni', 'Uttara', 'Uthiram');
addNak('Hasta', 'Hastha', 'Atham');
addNak('Chitra', 'Chitta', 'Chithirai');
addNak('Swati', 'Swathi', 'Svati');
addNak('Vishakha', 'Visakha', 'Vishaka');
addNak('Jyeshtha', 'Jyeshta', 'Jyestha', 'Kettai');
addNak('Moola', 'Mula', 'Moolam');
addNak('Purva Ashadha', 'Purvashadha', 'Poorvashada', 'Pooradam');
addNak('Uttara Ashadha', 'Uttarashadha', 'Uthrashada', 'Uthiradam');
addNak('Shravana', 'Shravan', 'Sravana', 'Thiruvonam');
addNak('Dhanishta', 'Dhanishtha', 'Shravishtha', 'Avittam');
addNak('Shatabhisha', 'Shatabhishak', 'Satabhisha', 'Sadhayam');
addNak('Purva Bhadrapada', 'Purvabhadra', 'Poorvabhadra', 'Pooratathi');
addNak('Uttara Bhadrapada', 'Uttarabhadra', 'Uthrattathi');
addNak('Revati', 'Revathi');

/** Accepts "Mesh", "mesha", "Aries", "Kark", "Meen"… and returns the canonical Rashi, or null. */
export function normalizeRashi(input: unknown): Rashi | null {
    return typeof input === 'string' ? RASHI_ALIASES[squash(input)] ?? null : null;
}

/** Accepts "Mula", "Moola", "Shravan", "Purvabhadra"… and returns the canonical Nakshatra, or null. */
export function normalizeNakshatra(input: unknown): Nakshatra | null {
    return typeof input === 'string' ? NAKSHATRA_ALIASES[squash(input)] ?? null : null;
}

// ------------------------------------------------------------------ deriving from a name

export interface LeadingSyllable {
    /** Chart key, e.g. "ki". */
    key: string;
    /** Leading consonant sound, e.g. "k", "sh", "" for a vowel start. */
    consonant: string;
    /** How the name itself spells it, e.g. "Shri", "Aa". */
    typed: string;
}

/**
 * First syllable (akshara) of a romanised name, normalised to a chart key.
 * Handles digraphs (ch, chh, bh, dh, sh, th…), clusters (Pr-, Shr-, Vy-), long vowels (aa, ee, oo, ai, au)
 * and common spelling swaps (B→V, W→V, F→Ph, Q/X/C→K, Z→Jh).
 */
export function parseLeadingSyllable(name: string): LeadingSyllable | null {
    const s = String(name ?? '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
    if (!s) return null;
    const digraphs = ['chh', 'ksh', 'ch', 'bh', 'dh', 'gh', 'jh', 'kh', 'ph', 'sh', 'th'];
    let consonant = digraphs.find((d) => s.startsWith(d)) ?? ('aeiou'.includes(s[0]) ? '' : s[0]);
    let rest = s.slice(consonant.length);
    let cluster = consonant;
    while (rest && !'aeiou'.includes(rest[0])) { cluster += rest[0]; rest = rest.slice(1); }
    const vowelRaw = (rest.match(/^(aa|ai|au|ee|oo|ou|ei|a|e|i|o|u)/) ?? [''])[0];
    const vowel = ({ aa: 'a', ai: 'e', ei: 'e', au: 'o', ou: 'o', ee: 'i', oo: 'u' } as Record<string, string>)[vowelRaw] ?? (vowelRaw || 'a');
    consonant = ({ b: 'v', w: 'v', f: 'ph', q: 'k', x: 'k', ksh: 'k', z: 'jh', c: 'k' } as Record<string, string>)[consonant] ?? consonant;
    if (consonant === 'sh' && vowel !== 'a') consonant = 's'; // Shi/Shu/She/Sho follow the Sa row
    const typedRaw = s.slice(0, cluster.length + vowelRaw.length) || s[0];
    return { key: consonant + vowel, consonant, typed: typedRaw.charAt(0).toUpperCase() + typedRaw.slice(1) };
}

export type AstroSource = 'derived' | 'manual' | 'partial';

export interface VedicProfile {
    rashi: Rashi | null;
    nakshatra: Nakshatra | null;
    /** Pada (1–4) when the name's sound sits exactly in the chart, otherwise null. */
    pada: Pada['pada'] | null;
    /** Chart syllable the name starts with, e.g. "Ki"; falls back to how the name spells its first syllable. */
    startingSyllable: string;
    /** How the name itself spells its first syllable, e.g. "Shri". */
    typedSyllable: string;
    /** "manual" = stored values used, "derived" = all calculated from the name, "partial" = mix. */
    source: AstroSource;
}

/** Calculates rashi, nakshatra, pada and starting syllable from a name's opening sound. */
export function deriveVedicProfile(name: string): VedicProfile {
    const syl = parseLeadingSyllable(name);
    const hit = syl ? SYLLABLE_CHART.get(syl.key) ?? CONSONANT_FALLBACK.get(syl.consonant) ?? null : null;
    const exact = !!(syl && SYLLABLE_CHART.has(syl.key));
    return {
        rashi: hit?.rashi ?? null,
        nakshatra: hit?.nakshatra ?? null,
        pada: hit && exact ? hit.pada : null,
        startingSyllable: hit ? hit.syllable : syl?.typed ?? '',
        typedSyllable: syl?.typed ?? '',
        source: 'derived',
    };
}

export interface VedicInput {
    name: string;
    rashi?: string | null;
    nakshatra?: string | null;
    startingSyllable?: string | null;
}

/**
 * Resolves the final Vedic fields for a name record. Stored values win (in any common spelling); anything missing
 * is derived from the name. If only the nakshatra is stored, the rashi comes from that nakshatra (its first pada
 * when it spans two rashis). If a stored value is not a real rashi/nakshatra it is ignored and derived instead.
 */
export function resolveVedicProfile(input: VedicInput): VedicProfile {
    const derived = deriveVedicProfile(input.name);
    const storedNak = normalizeNakshatra(input.nakshatra);
    const storedRashi = normalizeRashi(input.rashi);
    const storedSyl = typeof input.startingSyllable === 'string' && input.startingSyllable.trim() ? input.startingSyllable.trim() : null;

    let nakshatra = storedNak ?? derived.nakshatra;
    // A stored rashi with no stored nakshatra: keep the derived nakshatra only if it lies in that rashi,
    // otherwise leave it empty rather than show a pair that contradicts the chart.
    if (storedRashi && !storedNak && nakshatra && !rashisForNakshatra(nakshatra).includes(storedRashi)) nakshatra = null;
    const sameAsDerived = nakshatra !== null && nakshatra === derived.nakshatra;
    let rashi: Rashi | null = storedRashi;
    if (!rashi) rashi = sameAsDerived ? derived.rashi : nakshatra ? getNakshatraInfo(nakshatra).padas[0].rashi : null;

    let startingSyllable = storedSyl ?? (sameAsDerived ? derived.startingSyllable : derived.typedSyllable);
    let pada = sameAsDerived ? derived.pada : null;
    if (!storedSyl && !sameAsDerived && nakshatra) {
        // Stored nakshatra differs from the sound (e.g. retroflex "Ḍi"): use that nakshatra's matching pada if obvious
        const match = getNakshatraInfo(nakshatra).padas.find((p) => squash(p.syllable) === squash(derived.typedSyllable).slice(0, squash(p.syllable).length));
        if (match) { startingSyllable = match.syllable; pada = match.pada; }
    }

    const manualCount = [storedNak, storedRashi, storedSyl].filter(Boolean).length;
    const source: AstroSource = manualCount === 0 ? 'derived' : manualCount === 3 || (storedNak && storedRashi) ? 'manual' : 'partial';
    return { rashi, nakshatra, pada, startingSyllable, typedSyllable: derived.typedSyllable, source };
}

/**
 * When the chart spells a name's first sound with a different letter (it groups B with V, Z with J, F with Ph...),
 * the two letters to explain it, e.g. Balasubramanian, "Va" → { said: "B", chart: "V" }. Null when they match.
 */
export function chartLetterSwap(name: string, syllable: string | null | undefined): { said: string; chart: string } | null {
    if (!syllable) return null;
    const said = squash(name).charAt(0);
    const chart = squash(syllable).charAt(0);
    return said && chart && said !== chart ? { said: said.toUpperCase(), chart: chart.toUpperCase() } : null;
}
