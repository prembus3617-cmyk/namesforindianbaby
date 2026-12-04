import type { Metadata } from 'next';
import BirthStarFinder from '@/components/tools/BirthStarFinder';
import ToolPage from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta(
        '/tools/nakshatra',
        'Birth nakshatra finder: baby names by birth star',
        'Enter your baby’s date and time of birth to find the birth nakshatra, pada and rashi, the lucky first syllable, and Indian baby names that start with it.',
    ),
};

const FAQ = [
    {
        q: 'How is the birth nakshatra worked out?',
        a: 'From the Moon’s position at the moment of birth. The sky is divided into 27 nakshatras of 13°20′ each, and each nakshatra into 4 padas. We calculate where the Moon was, using the Lahiri ayanamsa that Indian panchangs use, and read off the nakshatra and pada.',
    },
    {
        q: 'Why does the place of birth matter?',
        a: 'Only for the time zone: 10 AM in Delhi and 10 AM in London are different moments. The nakshatra itself is the same for everyone on Earth at the same instant.',
    },
    {
        q: 'What if we don’t know the exact time?',
        a: 'Leave the time empty. You’ll see every pada the Moon passed through that day, with the hours of each, so you can pick the right one once you know roughly when the baby was born.',
    },
];

/** Birth nakshatra finder: date + time + place of birth → nakshatra, pada, rashi, lucky syllable and matching names. */
export default function NakshatraFinderPage() {
    return (
        <ToolPage
            wide
            title="Birth Nakshatra Finder"
            intro="Enter when your baby was born to find the birth star, its lucky first syllable, and names that start with it, ready for the naming ceremony."
        >
            <BirthStarFinder />
            <section aria-labelledby="finder-faq" className="mt-14 max-w-3xl">
                <h2 id="finder-faq" className="font-display text-2xl text-ink">How it works</h2>
                <dl className="mt-4 space-y-5">
                    {FAQ.map((f) => (
                        <div key={f.q}>
                            <dt className="font-bold text-ink">{f.q}</dt>
                            <dd className="mt-1 leading-relaxed text-ink-soft">{f.a}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify({
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
                }) }}
            />
        </ToolPage>
    );
}
