import type { MetadataRoute } from 'next';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

/** Lets phones add the site to the home screen with its own icon and colours. Icons come from npm run build:icons. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: SITE_NAME,
        short_name: 'Baby Names',
        description: SITE_DESCRIPTION,
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#000000',
        lang: 'en-IN',
        categories: ['lifestyle', 'reference'],
        icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
    };
}
