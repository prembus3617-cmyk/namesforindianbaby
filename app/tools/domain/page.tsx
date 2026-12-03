import type { Metadata } from 'next';
import DomainCheck from '@/components/tools/DomainCheck';
import ToolPage from '@/components/tools/ToolPage';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = {
    ...pageMeta('/tools/domain', 'Baby name domain and social handle check', 'See whether your baby’s name is free as a .com, .in or .co.in web address, and check Instagram, YouTube, X and Facebook handles.'),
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
