import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { CONTACT_EMAIL } from '@/lib/contact';
import { SITE_NAME, pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
    '/disclaimer',
    'Disclaimer',
    `How to use the name meanings, rashi, nakshatra and tool results on ${SITE_NAME}.`,
);

export default function DisclaimerPage() {
    return (
        <InfoPage title="Disclaimer" updated="4 December 2026">
            <p>
                The information on {SITE_NAME} is provided for general and cultural information only. We work hard to keep it
                accurate, but we make no guarantees about its completeness or accuracy, and you use it at your own discretion.
            </p>

            <h2>Name meanings and origins</h2>
            <p>
                Meanings and origins are compiled from traditional and published sources. A name can have different meanings,
                spellings and pronunciations in different languages, regions and families.
            </p>

            <h2>Rashi, nakshatra and numerology</h2>
            <p>
                A name&apos;s rashi and nakshatra are worked out from its first syllable using the traditional naming chart, and
                numerology uses the Chaldean system. The Birth Nakshatra Finder estimates the birth star from the date, time and
                place you enter. None of this is a personal horoscope or astrological consultation. For naming ceremonies and
                religious guidance, please consult your family priest or a qualified astrologer.
            </p>

            <h2>Tools</h2>
            <p>
                Results from Baby Name Match, the Parent Name Blender and the Name Idea Finder are suggestions for inspiration.
                The Domain &amp; Social Check asks the official registries at the moment you check, but availability can change at
                any time, and social handles are only links: confirm on each platform before relying on them.
            </p>

            <h2>External links and ads</h2>
            <p>
                The site may link to other websites and show ads from third parties. We are not responsible for the content,
                products or policies of those sites.
            </p>

            <h2>Corrections</h2>
            <p>
                If you find an error, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we&apos;ll review it.
            </p>
        </InfoPage>
    );
}
