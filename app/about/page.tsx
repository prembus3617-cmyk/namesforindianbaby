import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';
import { CONTACT_EMAIL } from '@/lib/contact';
import { getLetterCounts } from '@/lib/names';
import { SITE_NAME, pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
    '/about',
    'About us',
    `${SITE_NAME} is a free Indian baby name finder with meanings, origins, rashi, nakshatra and numerology.`,
);

export const revalidate = 86400;

export default async function AboutPage() {
    const total = Object.values(await getLetterCounts()).reduce((a, b) => a + b, 0);
    return (
        <InfoPage title={`About ${SITE_NAME}`} intro="A free baby name finder for Indian families.">
            <p>
                {SITE_NAME} brings together {total.toLocaleString('en-IN')} names from across India&apos;s languages, regions
                and faiths, each with its meaning, origin, pronunciation, rashi (moon sign), nakshatra (birth star) and numerology.
            </p>

            <h2>What you can do here</h2>
            <ul>
                <li>Search and filter names by gender, first letter, rashi, nakshatra, starting sound, ending, numerology, religion and region.</li>
                <li>Hear how a name is pronounced and read where it comes from.</li>
                <li>Save favourites to a shortlist, share it with family on WhatsApp, and let the family vote on it.</li>
                <li>
                    Use the <Link href="/tools">tools</Link> to find your baby&apos;s birth star, swipe names with your partner
                    or blend both parents&apos; names.
                </li>
            </ul>

            <h2>How we prepare our name information</h2>
            <p>
                Meanings and origins are compiled from traditional and published sources and reviewed before they are added.
                Rashi and nakshatra are worked out from a name&apos;s first syllable using the traditional naming chart, and
                numerology uses the Chaldean system. Names can carry different meanings in different families and regions, so if
                something looks wrong, please <a href={`mailto:${CONTACT_EMAIL}`}>tell us</a>.
            </p>

            <h2>Free to use</h2>
            <p>
                {SITE_NAME} is free and needs no account. Your shortlist stays on your own device unless you start a family vote. Read our{' '}
                <Link href="/privacy-policy">Privacy policy</Link> and <Link href="/disclaimer">Disclaimer</Link> for details.
            </p>
        </InfoPage>
    );
}
