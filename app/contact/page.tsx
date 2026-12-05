import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { CONTACT_EMAIL } from '@/lib/contact';
import { SITE_NAME, pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta('/contact', 'Contact us', `Contact the ${SITE_NAME} team to suggest a name, correct a meaning or ask a question about the site.`);

export default function ContactPage() {
    return (
        <InfoPage title="Contact us" intro="We'd love to hear from you.">
            <p>
                Email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we&apos;ll reply as soon as we can,
                usually within a few working days.
            </p>

            <h2>Good reasons to write</h2>
            <ul>
                <li>Suggest a name you&apos;d like to see on the site, with its meaning and origin if you know them.</li>
                <li>Report a correction: a meaning, pronunciation, rashi or spelling that looks wrong. Please include the page link.</li>
                <li>Privacy requests or questions about how the site works.</li>
                <li>Partnerships and advertising enquiries.</li>
            </ul>

            <p className="!mt-8">
                <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-block rounded-full bg-ink px-6 py-3 !font-semibold !text-white !no-underline hover:bg-black"
                >
                    Email us
                </a>
            </p>
        </InfoPage>
    );
}
