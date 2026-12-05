'use server';

import { getNameBySlug } from '@/lib/names';
import type { ShortlistItem } from '@/lib/shortlist';

/**
 * The current name, gender and meaning of saved names, so a shortlist saved before a correction shows the corrected
 * details. Only the names' slugs reach the server; names no longer on the site are left out of the answer.
 */
export async function currentShortlistDetails(slugs: string[]): Promise<ShortlistItem[]> {
    const wanted = [...new Set(slugs.filter((s) => typeof s === 'string' && /^[a-z0-9-]{1,60}$/.test(s)))].slice(0, 200);
    const found = await Promise.all(wanted.map((s) => getNameBySlug(s)));
    return found.filter((n) => !!n).map((n) => ({ slug: n!.slug, name: n!.name, gender: n!.gender, meaning: n!.meaning }));
}
