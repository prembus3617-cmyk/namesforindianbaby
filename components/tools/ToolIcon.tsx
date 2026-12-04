import { Globe, HeartHandshake, Lightbulb, MoonStar, Shuffle } from 'lucide-react';
import type { ToolIconName } from '@/lib/tools';

const ICONS = { nakshatra: MoonStar, match: HeartHandshake, blender: Shuffle, ideas: Lightbulb, domain: Globe } as const;

/** The tool's icon in a round marigold badge. */
export default function ToolIcon({ name, size = 'md' }: { name: ToolIconName; size?: 'md' | 'lg' }) {
    const Icon = ICONS[name];
    const box = size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
    const icon = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
    return (
        <span aria-hidden className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-marigold-50 text-marigold-700 ring-1 ring-marigold-100`}>
            <Icon className={icon} />
        </span>
    );
}
