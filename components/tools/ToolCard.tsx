import Link from 'next/link';
import { Check } from 'lucide-react';
import type { TOOLS } from '@/lib/tools';
import ToolIcon from './ToolIcon';

/** A tool with what it does and what you get from it, used on the home page and the /tools page. */
export default function ToolCard({ tool, headingLevel = 'h3' }: { tool: (typeof TOOLS)[number]; headingLevel?: 'h2' | 'h3' }) {
    const Heading = headingLevel;
    return (
        <Link href={tool.href} className="group flex h-full flex-col rounded-2xl border border-mist bg-white p-5 hover:border-marigold-400 hover:bg-marigold-50/40 sm:p-6">
            <span className="flex items-center gap-3">
                <ToolIcon name={tool.icon} size="lg" />
                <Heading className="font-display text-2xl leading-tight text-ink">{tool.title}</Heading>
            </span>
            <span className="flex flex-1 flex-col">
                <span className="mt-3 block text-ink-soft">{tool.description}</span>
                <ul className="mt-3 flex-1 space-y-1.5 text-sm text-ink-soft">
                    {tool.points.map((p) => (
                        <li key={p} className="flex gap-2">
                            <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-marigold-600" />
                            <span>{p}</span>
                        </li>
                    ))}
                </ul>
                <span className="mt-4 inline-block self-start rounded-full bg-marigold-400 px-4 py-1.5 font-bold text-night-950 group-hover:bg-marigold-300">{tool.cta}</span>
            </span>
        </Link>
    );
}
