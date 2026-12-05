/**
 * Where a name's meaning comes from: its root words and the source that backs them (a dictionary entry, a scripture
 * or a list of a deity's names). Kept in data/meaning-sources.json, keyed by slug, so it works with the database and
 * the JSON fallback alike, and needs no re-seed.
 *
 * Only entries with "verified": true appear on the site. Draft entries stay hidden until a person has checked the
 * root words and the source against the reference (a Sanskrit dictionary, the text itself, or a family priest),
 * so the "Meaning verified" badge always means a human checked it.
 */
import sources from '@/data/meaning-sources.json';

export interface MeaningSource {
    /** The root words, e.g. "शिव (Shiva) + अंश (ansh, a part)" */
    root: string;
    /** What backs the meaning, e.g. "Monier-Williams Sanskrit-English Dictionary" or "Vishnu Sahasranama" */
    source: string;
    /** Who checked it, e.g. "Sanskrit teacher, Pune". Optional. */
    checkedBy?: string;
    verified: boolean;
}

const BY_SLUG = sources as Record<string, MeaningSource>;

/** The checked source for a name, or null when there isn't one yet. */
export function meaningSourceFor(slug: string): MeaningSource | null {
    const s = BY_SLUG[slug];
    return s?.verified ? s : null;
}
