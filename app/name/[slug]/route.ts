import { NextResponse, type NextRequest } from 'next/server';
import { browsePath, nameHref } from '@/lib/exploreUrls';
import { getNameBySlug } from '@/lib/names';

/**
 * Old name pages from the previous site (/name/shivansh/) move permanently to /names/shivansh.
 * The few old names this app doesn't have go to the list of names with the same first letter.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/name/[slug]'>) {
    const slug = (await ctx.params).slug.toLowerCase();
    const found = /^[a-z0-9-]+$/.test(slug) ? await getNameBySlug(slug) : null;
    const letter = slug.charAt(0);
    const target = found
        ? nameHref(found.slug)
        : /^[a-z]$/.test(letter) ? browsePath({ letter: letter.toUpperCase() })! : '/names';
    return NextResponse.redirect(new URL(target, request.url), 308);
}
