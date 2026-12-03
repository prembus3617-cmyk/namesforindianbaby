/**
 * Themes for the Name Idea Finder. Each theme is a set of words looked for in a name's meaning (whole words only,
 * so "sun" doesn't match "sunny").
 */
export const IDEA_THEMES = [
    {
        key: 'epics',
        label: 'Epics',
        hint: 'Mahabharata and Ramayana',
        words: ['mahabharata', 'ramayana', 'arjuna', 'arjun', 'pandava', 'pandavas', 'draupadi', 'bhishma', 'karna', 'hanuman', 'lakshmana', 'lakshman', 'sita', 'rama', 'ravana', 'bharata', 'kaurava', 'epic', 'abhimanyu', 'yudhishthira', 'bhima', 'nakula', 'sahadeva', 'kunti', 'gandhari', 'drona', 'ayodhya'],
    },
    {
        key: 'gods',
        label: 'Gods and goddesses',
        hint: 'Shiva, Vishnu, Durga, Lakshmi…',
        words: ['god', 'goddess', 'lord', 'shiva', 'vishnu', 'krishna', 'durga', 'lakshmi', 'parvati', 'ganesha', 'ganesh', 'saraswati', 'kartikeya', 'murugan', 'brahma', 'indra', 'devi', 'divine', 'deity'],
    },
    {
        key: 'nature',
        label: 'Nature',
        hint: 'Rivers, flowers, earth and sky',
        words: ['river', 'ocean', 'sea', 'flower', 'flowers', 'lotus', 'tree', 'earth', 'sky', 'mountain', 'mountains', 'forest', 'rain', 'cloud', 'clouds', 'leaf', 'garden', 'nature', 'water', 'wind', 'spring', 'bloom', 'blossom', 'himalaya', 'himalayas', 'ganga', 'ganges'],
    },
    {
        key: 'light',
        label: 'Light and the heavens',
        hint: 'Sun, moon, stars, dawn',
        words: ['sun', 'moon', 'star', 'stars', 'light', 'ray', 'rays', 'dawn', 'bright', 'shining', 'radiant', 'radiance', 'glow', 'fire', 'lamp', 'brilliant', 'brilliance', 'moonlight', 'sunlight', 'celestial'],
    },
    {
        key: 'virtues',
        label: 'Virtues',
        hint: 'Brave, wise, kind, pure',
        words: ['brave', 'courage', 'courageous', 'wise', 'wisdom', 'kind', 'kindness', 'peace', 'peaceful', 'calm', 'pure', 'truth', 'truthful', 'honest', 'strong', 'strength', 'victory', 'victorious', 'joy', 'joyful', 'happiness', 'love', 'grace', 'gentle', 'compassion', 'intelligent', 'knowledge'],
    },
    {
        key: 'arts',
        label: 'Music and poetry',
        hint: 'Song, melody, verse',
        words: ['music', 'musical', 'song', 'melody', 'melodious', 'poet', 'poetry', 'poem', 'art', 'artistic', 'dance', 'dancer', 'rhythm', 'raga', 'veena', 'flute', 'tune', 'verse', 'singer'],
    },
    {
        key: 'prosperity',
        label: 'Prosperity',
        hint: 'Wealth, fortune, treasure',
        words: ['wealth', 'wealthy', 'prosperity', 'prosperous', 'fortune', 'fortunate', 'lucky', 'precious', 'gem', 'jewel', 'gold', 'golden', 'treasure', 'auspicious', 'abundance', 'rich'],
    },
] as const;

export type IdeaThemeKey = (typeof IDEA_THEMES)[number]['key'];
export const isIdeaTheme = (k: string): k is IdeaThemeKey => IDEA_THEMES.some((t) => t.key === k);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One regex per theme, matching any of its words as a whole word. */
export const THEME_PATTERNS: Record<IdeaThemeKey, RegExp> = Object.fromEntries(
    IDEA_THEMES.map((t) => [t.key, new RegExp(`\\b(${t.words.map(escape).join('|')})\\b`, 'i')]),
) as Record<IdeaThemeKey, RegExp>;

/** A visitor's own word, matched at the start of a word in the meaning ("river" finds "rivers"). */
export function ownWordPattern(word: string): RegExp | null {
    const w = word.trim().toLowerCase().replace(/[^a-z ]/g, '').slice(0, 30);
    return w.length >= 3 ? new RegExp(`\\b${escape(w)}`, 'i') : null;
}
