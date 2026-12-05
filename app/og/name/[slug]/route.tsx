import { getNameBySlug } from '@/lib/names';
import { nameCardImage, pageCardImage } from '@/lib/og/shareCard';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

/** Share image for one name page (/names/<slug>), shown when the link is posted on WhatsApp and elsewhere. */
export async function GET(_request: Request, ctx: RouteContext<'/og/name/[slug]'>) {
    const slug = (await ctx.params).slug.toLowerCase();
    const n = /^[a-z0-9-]+$/.test(slug) ? await getNameBySlug(slug) : null;
    if (!n) return pageCardImage(SITE_NAME, SITE_DESCRIPTION);
    return nameCardImage({ name: n.name, meaning: n.meaning, gender: n.gender, origin: n.origin, rashi: n.rashi, nakshatra: n.nakshatra });
}
