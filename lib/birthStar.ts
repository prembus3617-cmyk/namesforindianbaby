/**
 * Birth nakshatra (janma nakshatra) from the moment of birth.
 *
 * The Moon's tropical longitude comes from the main terms of Jean Meeus, "Astronomical Algorithms" (2nd ed.),
 * chapter 47, accurate to about 0.01°. Subtracting the Lahiri (Chitrapaksha) ayanamsa, the one used by the
 * Indian government's Rashtriya Panchang, gives the sidereal longitude used in Vedic astrology. Each nakshatra
 * spans 13°20′ and each pada 3°20′, so the result is far more precise than it needs to be, except for a birth
 * within a few minutes of a pada change, which the caller can flag with `nearChange`.
 *
 * Geocentric, as in standard Indian panchangs, so only the moment of birth matters: the place sets the time zone.
 * Pure functions, no dependencies: safe in client components.
 */
import { NAKSHATRAS, type Nakshatra, type Rashi } from './vedicAstrology';

const RAD = Math.PI / 180;
const norm = (deg: number) => ((deg % 360) + 360) % 360;

/** Julian Day for a UTC instant. */
export const julianDay = (date: Date) => date.getTime() / 86_400_000 + 2_440_587.5;

// [D, M, M′, F, coefficient in 1e-6 degrees]; terms with M are scaled by E^|M| (Meeus table 47.A)
const LONGITUDE_TERMS: [number, number, number, number, number][] = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330], [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294],
];

/** ΔT (TT − UT) in seconds; ~69 s for recent decades. The Moon moves ~0.01° in that time, so a constant is fine. */
const DELTA_T_SECONDS = 69;

/** The Moon's geocentric tropical longitude (degrees, mean equinox of date) at a UTC instant. */
export function moonTropicalLongitude(date: Date): number {
    const jde = julianDay(date) + DELTA_T_SECONDS / 86_400;
    const T = (jde - 2_451_545.0) / 36_525;
    const T2 = T * T, T3 = T2 * T, T4 = T3 * T;

    const Lp = norm(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D = norm(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    const M = norm(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    const Mp = norm(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    const F = norm(93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);
    const A1 = norm(119.75 + 131.849 * T);
    const A2 = norm(53.09 + 479264.29 * T);
    const E = 1 - 0.002516 * T - 0.0000074 * T2;

    let sum = 0;
    for (const [d, m, mp, f, coeff] of LONGITUDE_TERMS) {
        const scale = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
        sum += coeff * scale * Math.sin((d * D + m * M + mp * Mp + f * F) * RAD);
    }
    sum += 3958 * Math.sin(A1 * RAD) + 1962 * Math.sin((Lp - F) * RAD) + 318 * Math.sin(A2 * RAD);

    return norm(Lp + sum / 1_000_000);
}

/** Lahiri ayanamsa (degrees): 23°51′25″ at J2000.0 (Swiss Ephemeris value), growing with precession of about 50.29″ a year. */
export function lahiriAyanamsa(date: Date): number {
    const T = (julianDay(date) - 2_451_545.0) / 36_525;
    return 23.857 + 1.3969 * T + 0.0003 * T * T;
}

export const NAKSHATRA_SPAN = 360 / 27; // 13°20′
export const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20′

export interface BirthStar {
    nakshatra: Nakshatra;
    pada: 1 | 2 | 3 | 4;
    rashi: Rashi;
    /** Traditional first syllable for names in this pada. */
    syllable: string;
    /** The Moon's sidereal longitude, degrees. */
    longitude: number;
}

/** Nakshatra, pada and rashi for a sidereal longitude. */
export function starAtLongitude(longitude: number): BirthStar {
    const lon = norm(longitude);
    const index = Math.min(26, Math.floor(lon / NAKSHATRA_SPAN));
    const pada = (Math.min(3, Math.floor((lon - index * NAKSHATRA_SPAN) / PADA_SPAN)) + 1) as BirthStar['pada'];
    const info = NAKSHATRAS[index];
    const p = info.padas[pada - 1];
    return { nakshatra: info.key, pada, rashi: p.rashi, syllable: p.syllable, longitude: lon };
}

/** The Moon's sidereal (Lahiri) longitude at a UTC instant. */
export const moonSiderealLongitude = (date: Date) => norm(moonTropicalLongitude(date) - lahiriAyanamsa(date));

export interface BirthStarResult extends BirthStar {
    /**
     * Set when the Moon changes pada within `window` minutes either side of the given time, so a small error in
     * the recorded birth time could change the answer. Holds the star on the other side of the change.
     */
    nearChange: { star: BirthStar; minutes: number } | null;
}

/** Birth star for a UTC instant, checking whether a pada change falls within `windowMinutes` of it. */
export function birthStar(date: Date, windowMinutes = 20): BirthStarResult {
    const star = starAtLongitude(moonSiderealLongitude(date));
    let nearChange: BirthStarResult['nearChange'] = null;
    // The Moon moves about 0.5° an hour, so a pada lasts roughly 6–7 hours; stepping a minute at a time is plenty
    for (let m = 1; m <= windowMinutes && !nearChange; m++) {
        for (const sign of [-1, 1]) {
            const other = starAtLongitude(moonSiderealLongitude(new Date(date.getTime() + sign * m * 60_000)));
            if (other.nakshatra !== star.nakshatra || other.pada !== star.pada) {
                nearChange = { star: other, minutes: sign * m };
                break;
            }
        }
    }
    return { ...star, nearChange };
}

// ------------------------------------------------------------------ local time → UTC

/** Offset of an IANA time zone from UTC at an instant, in minutes (e.g. +330 for India). */
function zoneOffsetMinutes(utcMs: number, timeZone: string): number {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(utcMs));
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    return Math.round((asUtc - utcMs) / 60_000);
}

/**
 * The UTC instant for a wall-clock date and time in a time zone ("2024-03-05", "14:30", "Asia/Kolkata").
 * Returns null for an invalid date or time.
 */
export function localToUtc(date: string, time: string, timeZone: string): Date | null {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const t = /^(\d{2}):(\d{2})$/.exec(time);
    if (!d || !t) return null;
    const [y, mo, da, h, mi] = [+d[1], +d[2], +d[3], +t[1], +t[2]];
    const guess = Date.UTC(y, mo - 1, da, h, mi);
    const check = new Date(guess);
    if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== da || h > 23 || mi > 59) return null;
    // Two passes so a date near a daylight-saving change uses the offset in force at the birth time itself
    let utc = guess - zoneOffsetMinutes(guess, timeZone) * 60_000;
    utc = guess - zoneOffsetMinutes(utc, timeZone) * 60_000;
    return new Date(utc);
}

/** Where the baby was born, as a time zone. India first; then countries with large Indian communities. */
export const BIRTH_PLACES = [
    { zone: 'Asia/Kolkata', label: 'India' },
    { zone: 'Asia/Dubai', label: 'UAE / Oman' },
    { zone: 'Asia/Riyadh', label: 'Saudi Arabia / Kuwait / Qatar / Bahrain' },
    { zone: 'Asia/Kathmandu', label: 'Nepal' },
    { zone: 'Asia/Colombo', label: 'Sri Lanka' },
    { zone: 'Asia/Singapore', label: 'Singapore / Malaysia' },
    { zone: 'Europe/London', label: 'United Kingdom' },
    { zone: 'Europe/Berlin', label: 'Germany / France / Netherlands' },
    { zone: 'America/New_York', label: 'USA – Eastern' },
    { zone: 'America/Chicago', label: 'USA – Central' },
    { zone: 'America/Denver', label: 'USA – Mountain' },
    { zone: 'America/Los_Angeles', label: 'USA – Pacific' },
    { zone: 'America/Toronto', label: 'Canada – Eastern (Toronto)' },
    { zone: 'America/Vancouver', label: 'Canada – Pacific (Vancouver)' },
    { zone: 'Australia/Sydney', label: 'Australia – Sydney / Melbourne' },
    { zone: 'Australia/Perth', label: 'Australia – Perth' },
    { zone: 'Pacific/Auckland', label: 'New Zealand' },
    { zone: 'Africa/Johannesburg', label: 'South Africa' },
    { zone: 'Indian/Mauritius', label: 'Mauritius' },
    { zone: 'Pacific/Fiji', label: 'Fiji' },
] as const;
