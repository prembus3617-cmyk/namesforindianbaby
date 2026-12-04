import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';
import { CONTACT_EMAIL } from '@/lib/contact';
import { SITE_NAME, pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
    '/terms',
    'Terms of use',
    `The terms for using ${SITE_NAME}, its name lists and its free tools.`,
);

export default function TermsPage() {
    return (
        <InfoPage title="Terms of use" updated="4 December 2026">
            <p>
                These terms apply when you use {SITE_NAME} (namesforindianbaby.com, &ldquo;the site&rdquo;). By using the site
                you agree to them. If you don&apos;t agree, please don&apos;t use the site.
            </p>

            <h2>Using the site</h2>
            <p>
                The site and its tools are free for personal, non-commercial use: finding a name for your baby, sharing names with
                family, and similar. Please don&apos;t:
            </p>
            <ul>
                <li>copy the name database in bulk, or scrape the site with automated tools;</li>
                <li>republish our lists, meanings or pages as your own, on another website or in an app;</li>
                <li>try to break, overload or get around the security of the site.</li>
            </ul>
            <p>Linking to any page of the site is welcome.</p>

            <h2>Information on the site</h2>
            <p>
                Name meanings, origins, rashi, nakshatra, numerology and tool results are general and cultural information. They
                are not professional, religious or astrological advice. Please read our{' '}
                <Link href="/disclaimer">disclaimer</Link>, and confirm anything important with your family priest, elders or
                another trusted source before the naming ceremony.
            </p>

            <h2>Domain and social handle check</h2>
            <p>
                Domain results come from the public registries at the moment you check and can change at any time. A name being
                free on the site is not a promise that you can register it. Always confirm with a registrar before you rely on it.
            </p>

            <h2>Our content</h2>
            <p>
                The design, text, name lists and tools on the site belong to {SITE_NAME}. Names themselves belong to everyone:
                you are of course free to give any name you find here to your child.
            </p>

            <h2>Links to other sites</h2>
            <p>
                The site links to other services, such as WhatsApp and social networks. We don&apos;t control them and are not
                responsible for their content or how they handle your information.
            </p>

            <h2>No warranty and limits of liability</h2>
            <p>
                The site is provided &ldquo;as is&rdquo;, without warranties of any kind. We don&apos;t promise it will always
                be available, error-free or accurate. To the extent the law allows, we are not liable for any loss arising from
                your use of the site or your reliance on its information.
            </p>

            <h2>Privacy</h2>
            <p>
                How the site handles information is explained in our <Link href="/privacy-policy">privacy policy</Link>.
            </p>

            <h2>Changes to these terms</h2>
            <p>
                We may update these terms from time to time. We&apos;ll change the date at the top of this page when we do.
                Using the site after a change means you accept the new terms.
            </p>

            <h2>Governing law</h2>
            <p>These terms are governed by the laws of India.</p>

            <h2>Contact</h2>
            <p>
                Questions about these terms? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
        </InfoPage>
    );
}
