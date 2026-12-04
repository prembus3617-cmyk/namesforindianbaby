/**
 * Self-check for lib/vedicAstrology.ts and lib/nameRecord.ts.  Run: npm run test:astro
 * Exits with code 1 if anything is wrong.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { birthStar, localToUtc, moonTropicalLongitude } from '../lib/birthStar';
import { prepareNameRecord, type NameInput } from '../lib/nameRecord';
import {
    NAKSHATRAS, NAKSHATRA_KEYS, RASHIS, RASHI_KEYS, deriveVedicProfile, nakshatrasForRashi, normalizeNakshatra,
    normalizeRashi, rashisForNakshatra, syllablesForRashi,
} from '../lib/vedicAstrology';

let failed = 0;
const check = (ok: unknown, msg: string) => { if (!ok) { failed++; console.error('  FAIL', msg); } };

// Chart integrity
check(RASHIS.length === 12 && RASHI_KEYS.length === 12, '12 rashis');
check(NAKSHATRAS.length === 27 && NAKSHATRA_KEYS.length === 27, '27 nakshatras');
check(NAKSHATRAS.flatMap((n) => n.padas).length === 108, '108 padas');
for (const r of RASHI_KEYS) check(syllablesForRashi(r).length === 9, `${r} has 9 padas`);
for (const r of RASHI_KEYS) check(nakshatrasForRashi(r).length >= 2, `${r} spans at least 2 nakshatras`);
for (const n of NAKSHATRA_KEYS) check(rashisForNakshatra(n).length <= 2, `${n} spans at most 2 rashis`);

// Known names (expected rashi / nakshatra / syllable)
const cases: [string, string, string, string][] = [
    ['Chetan', 'Mesha', 'Ashwini', 'Che'], ['Lakshmi', 'Mesha', 'Ashwini', 'La'], ['Aarav', 'Mesha', 'Krittika', 'A'],
    ['Ishaan', 'Vrishabha', 'Krittika', 'I'], ['Vihaan', 'Vrishabha', 'Rohini', 'Vi'], ['Kiaan', 'Mithuna', 'Mrigashira', 'Ki'],
    ['Harsh', 'Mithuna', 'Punarvasu', 'Ha'], ['Hriday', 'Karka', 'Punarvasu', 'Hi'], ['Mihir', 'Simha', 'Magha', 'Mi'],
    ['Priya', 'Kanya', 'Uttara Phalguni', 'Pi'], ['Riya', 'Tula', 'Chitra', 'Ri'], ['Nisha', 'Vrishchika', 'Anuradha', 'Ni'],
    ['Bhavya', 'Dhanu', 'Moola', 'Bha'], ['Jatin', 'Makara', 'Uttara Ashadha', 'Ja'], ['Saanvi', 'Kumbha', 'Shatabhisha', 'Sa'],
    ['Shivansh', 'Kumbha', 'Shatabhisha', 'Si'], ['Divya', 'Meena', 'Purva Bhadrapada', 'Di'], ['Chirag', 'Meena', 'Revati', 'Chi'],
];
for (const [name, rashi, nakshatra, syl] of cases) {
    const p = deriveVedicProfile(name);
    check(p.rashi === rashi && p.nakshatra === nakshatra && p.startingSyllable === syl,
        `${name}: expected ${rashi}/${nakshatra}/"${syl}", got ${p.rashi}/${p.nakshatra}/"${p.startingSyllable}"`);
}

// Aliases and bad input
check(normalizeRashi('Mesh') === 'Mesha' && normalizeRashi('aries') === 'Mesha' && normalizeRashi('Meen') === 'Meena', 'rashi aliases');
check(normalizeNakshatra('Mula') === 'Moola' && normalizeNakshatra('shravan') === 'Shravana', 'nakshatra aliases');
check(normalizeRashi('Banana') === null && deriveVedicProfile('').rashi === null, 'unknown input is safe');

// Stored values win; contradictions are not invented
const base = { gender: 'Girl', meaning: 'x', origin: 'x' } as const;
const dimple = prepareNameRecord({ ...base, name: 'Dimple', rashi: 'Kark', nakshatra: 'Ashlesha' });
check(dimple.rashi === 'Karka' && dimple.nakshatra === 'Ashlesha' && dimple.startingSyllable === 'Ḍi' && dimple.astroSource === 'manual', 'Dimple keeps stored retroflex values');
const onlyRashi = prepareNameRecord({ ...base, name: 'Rohan', rashi: 'Aries' });
check(onlyRashi.rashi === 'Mesha' && onlyRashi.nakshatra === null, 'stored rashi never paired with a nakshatra outside it');

// Every name in data/names.json gets all three fields
const names = JSON.parse(readFileSync(path.join(process.cwd(), 'data', 'names.json'), 'utf8')) as NameInput[];
const incomplete = names.map(prepareNameRecord).filter((r) => !r.rashi || !r.nakshatra || !r.startingSyllable);
check(incomplete.length === 0, `names without rashi/nakshatra/syllable: ${incomplete.map((r) => r.name).join(', ')}`);

// Birth star from the moment of birth (lib/birthStar.ts)
const meeus = moonTropicalLongitude(new Date(Date.UTC(1992, 3, 12) - 69_000)); // Meeus example 47.a, 0h TD
check(Math.abs(meeus - 133.162655) < 0.001, `Moon longitude for Meeus 47.a: got ${meeus.toFixed(5)}, expected 133.16266`);
check(localToUtc('2024-07-01', '09:00', 'America/New_York')?.toISOString() === '2024-07-01T13:00:00.000Z', 'New York summer time converts to UTC');
check(localToUtc('2024-02-30', '10:00', 'Asia/Kolkata') === null, 'impossible date is rejected');
// Drik Panchang, New Delhi, 5 March 2024: Mula pada 3 until 10:10 AM, Mula until 4:00 PM, Purva Ashadha pada 1 until 9:47 PM
const ist = (time: string) => birthStar(localToUtc('2024-03-05', time, 'Asia/Kolkata')!, 0);
for (const [time, nak, pada] of [['10:05', 'Moola', 3], ['10:15', 'Moola', 4], ['15:55', 'Moola', 4], ['16:05', 'Purva Ashadha', 1], ['21:40', 'Purva Ashadha', 1], ['21:55', 'Purva Ashadha', 2]] as const) {
    const s = ist(time);
    check(s.nakshatra === nak && s.pada === pada, `5 Mar 2024 ${time} IST: got ${s.nakshatra} ${s.pada}, expected ${nak} ${pada}`);
}
check(birthStar(localToUtc('2024-03-05', '15:50', 'Asia/Kolkata')!).nearChange?.star.nakshatra === 'Purva Ashadha', 'a birth minutes before a pada change is flagged');

console.log(failed ? `\n${failed} check(s) failed.` : `All checks passed (${cases.length} known names, ${names.length} names in data/names.json).`);
process.exitCode = failed ? 1 : 0;
