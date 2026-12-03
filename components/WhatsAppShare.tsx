import { nameHref } from '@/lib/exploreUrls';
import { SITE_URL } from '@/lib/site';

/** WhatsApp's own share link: opens WhatsApp (app or web) with the message ready to send to anyone. */
export function whatsAppHref(text: string) {
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function WhatsAppIcon() {
    return (
        <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.04c-.24.69-1.42 1.32-1.95 1.37-.5.05-.97.24-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.83 0-1.34.71-2 .96-2.28.25-.27.54-.34.72-.34l.52.01c.17.01.39-.06.61.47.24.55.79 1.9.86 2.04.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.89 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.35Z" />
        </svg>
    );
}

/** Share one name on WhatsApp: the name, its meaning and a link to its page. */
export default function WhatsAppShare({ name, meaning, slug }: { name: string; meaning: string; slug: string }) {
    const text = `${name}: "${meaning}". Found on Names for Indian Baby: ${SITE_URL}${nameHref(slug)}`;
    return (
        <a
            href={whatsAppHref(text)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-4 py-2 font-bold text-white hover:bg-[#187a41]"
        >
            <WhatsAppIcon />
            Share on WhatsApp
        </a>
    );
}
