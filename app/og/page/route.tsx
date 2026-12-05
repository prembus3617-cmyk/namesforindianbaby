import type { NextRequest } from 'next/server';
import { pageCardImage } from '@/lib/og/shareCard';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

/** Share image for any other page: /og/page?t=<title>&d=<description>. */
export async function GET(request: NextRequest) {
    const q = request.nextUrl.searchParams;
    return pageCardImage(q.get('t')?.slice(0, 120) || SITE_NAME, q.get('d')?.slice(0, 240) || SITE_DESCRIPTION);
}
