import { NextResponse, type NextRequest } from 'next/server';
import { legacyCollectionHref } from '@/lib/legacyUrls';

/** Old list pages from the previous site (/baby-names/tamil-girl/a/) move permanently to the matching list here. */
export async function GET(request: NextRequest, ctx: RouteContext<'/baby-names/[[...path]]'>) {
    const path = (await ctx.params).path ?? [];
    return NextResponse.redirect(new URL(legacyCollectionHref(path), request.url), 308);
}
