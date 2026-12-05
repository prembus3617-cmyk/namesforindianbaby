/** Language tag and direction for a name written in its own script, so browsers and screen readers handle it right. */
const SCRIPTS: [RegExp, string][] = [
    [/[؀-ۿ]/, 'ur'], // Urdu (Arabic script)
    [/[਀-੿]/, 'pa'], // Gurmukhi
    [/[ঀ-৿]/, 'bn'], // Bengali
    [/[઀-૿]/, 'gu'], // Gujarati
    [/[஀-௿]/, 'ta'], // Tamil
    [/[ಀ-೿]/, 'kn'], // Kannada
    [/[ഀ-ൿ]/, 'ml'], // Malayalam
    [/[ऀ-ॿ]/, 'hi'], // Devanagari
];

export function scriptLang(script: string): { lang: string; dir: 'ltr' | 'rtl' } {
    const lang = SCRIPTS.find(([re]) => re.test(script))?.[1] ?? 'hi';
    return { lang, dir: lang === 'ur' ? 'rtl' : 'ltr' };
}
