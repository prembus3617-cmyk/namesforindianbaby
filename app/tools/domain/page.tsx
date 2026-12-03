import type { Metadata } from 'next';
import DomainCheck from '@/components/tools/DomainCheck';
import ToolPage from '@/components/tools/ToolPage';

export const metadata: Metadata = {
    title: 'Baby name domain and social handle check',
    description: 'See whether your baby’s name is free as a .com, .in or .co.in web address, and check Instagram, YouTube, X and Facebook handles.',
    alternates: { canonical: '/tools/domain' },
};

export default function DomainPage() {
    return (
        <ToolPage
            title="Domain & Social Check"
            intro="See whether a name is still free as a .com or .in web address, and check the matching social handles."
        >
            <DomainCheck />
        </ToolPage>
    );
}
