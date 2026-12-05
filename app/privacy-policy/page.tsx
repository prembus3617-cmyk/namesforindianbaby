import type { Metadata } from 'next';
import InfoPage from '@/components/InfoPage';
import { CONTACT_EMAIL } from '@/lib/contact';
import { SITE_NAME, pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
    '/privacy-policy',
    'Privacy policy',
    `What information ${SITE_NAME} handles when you use the site, and the choices you have.`,
);

const GA_ON = !!process.env.NEXT_PUBLIC_GA_ID?.trim();

export default function PrivacyPolicyPage() {
    return (
        <InfoPage title="Privacy policy" updated="4 December 2026">
            <p>
                This policy explains what information {SITE_NAME} (namesforindianbaby.com, &ldquo;we&rdquo;) handles when you
                use the site, and the choices you have.
            </p>

            <h2>Information we do not collect</h2>
            <p>
                You don&apos;t need an account. We don&apos;t ask for your name, email address or phone number, and we
                don&apos;t sell personal information.
            </p>

            <h2>Information stored on your device</h2>
            <p>
                To remember your choices, the site saves two items in your browser&apos;s local storage: your shortlist and
                the father&apos;s initial you type into the family monogram. They stay on your device and are not sent to us.
                You can remove them at any time by clearing this site&apos;s data in your browser.
            </p>
            <p>
                Baby Name Match keeps your picks in the link you send your partner, not on our servers. Anyone you share that
                link with can see which names you liked.
            </p>
            <p>
                The Birth Nakshatra Finder works out the birth star in your browser. The birth date, time and place you enter
                are not sent or saved.
            </p>

            <h2>Family vote</h2>
            <p>
                If you start a family vote from your shortlist, we store the shortlisted names on our server so relatives can
                vote on them. Each relative who votes gives a first name or nickname (such as &ldquo;Dadi&rdquo;), their
                👍 and 👎 choices and an optional note; we store these too and show them to everyone who has the voting link.
                Please don&apos;t enter anything you wouldn&apos;t want the family to see. Each vote is deleted automatically
                a year after it was started. The site also remembers in your browser which vote you started and the name you
                voted under.
            </p>

            <h2>Domain check</h2>
            <p>
                When you use the Domain &amp; Social Check, the name you type is sent from our server to the official .com
                registry (Verisign) and the .in registry (NIXI) to see whether those web addresses are taken. Social handle
                links open the platform&apos;s own page in your browser.
            </p>

            <h2>Sharing</h2>
            <p>
                When you share a name or shortlist, the site creates a link or message and hands it to the app you choose, such
                as WhatsApp. What happens next is covered by that app&apos;s own privacy policy.
            </p>

            <h2>Hosting and visitor statistics</h2>
            <p>
                The site is hosted on Vercel, which receives standard technical information such as your IP address and browser
                type when your browser requests a page. We use Vercel Web Analytics to count page views; it doesn&apos;t use
                cookies or identify you personally.
                {GA_ON &&
                    ' We also use Google Analytics to understand how the site is used. Google may set cookies for this; you can block them in your browser or with Google’s opt-out add-on.'}
                {' '}Pronunciation uses your browser&apos;s built-in speech feature.
            </p>

            <h2>Advertising and cookies</h2>
            <p>
                We may show ads to keep the site free. Ads would be provided by third-party vendors, including Google, who use
                cookies to serve ads based on your visits to this and other websites. You can opt out of personalised
                advertising at <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>, and learn more
                at{' '}
                <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
                    How Google uses information from sites that use its services
                </a>
                . You can also block or delete cookies in your browser settings.
            </p>

            <h2>If you email us</h2>
            <p>
                If you write to us, we receive your email address and whatever you include in the message. We use it only to
                reply and to fix the site, keep it no longer than needed for that, and never add you to a mailing list.
            </p>

            <h2>Your rights</h2>
            <p>
                Under India&apos;s Digital Personal Data Protection Act, 2023 and similar laws elsewhere, you can ask us what
                personal data we hold about you, ask us to correct or delete it, and raise a complaint. Because we don&apos;t keep
                accounts, the only personal data we usually hold is an email you sent us. Write to{' '}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we&apos;ll respond within 30 days. If you&apos;re
                not satisfied with our answer, you can contact the Data Protection Board of India.
            </p>

            <h2>Children</h2>
            <p>
                {SITE_NAME} is made for parents and families. It is not directed at children, and we do not knowingly collect
                information from children.
            </p>

            <h2>Changes to this policy</h2>
            <p>If we change how the site handles information, we&apos;ll update this page and the date at the top.</p>

            <h2>Contact</h2>
            <p>
                Questions about privacy? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
        </InfoPage>
    );
}
