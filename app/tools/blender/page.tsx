import type { Metadata } from 'next';
import NameBlender from '@/components/tools/NameBlender';
import ToolPage from '@/components/tools/ToolPage';

export const metadata: Metadata = {
    title: 'Parent Name Blender: baby names from both parents’ names',
    description: 'Blend syllables from the mother’s and father’s names into new baby name ideas, and find traditional Indian names that carry a sound from each.',
    alternates: { canonical: '/tools/blender' },
};

export default function BlenderPage() {
    return (
        <ToolPage
            title="Parent Name Blender"
            intro="Type both parents’ names. We’ll join the start of one to the end of the other, and find real names that carry a sound from each of you."
        >
            <NameBlender />
        </ToolPage>
    );
}
