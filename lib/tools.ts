/** The interactive tools, used by the header menu, the /tools page and each tool's page heading. */
export const TOOLS = [
    {
        href: '/tools/nakshatra',
        cta: 'Find the birth star',
        title: 'Birth Nakshatra Finder',
        description: 'Enter the birth date and time to find the nakshatra, lucky syllable and names.',
        icon: 'nakshatra',
    },
    {
        href: '/tools/match',
        cta: 'Start matching',
        title: 'Baby Name Match',
        description: 'Swipe names with your partner and find the ones you both love.',
        icon: 'match',
    },
    {
        href: '/tools/blender',
        cta: 'Blend your names',
        title: 'Parent Name Blender',
        description: 'Blend syllables from both parents’ names into new name ideas.',
        icon: 'blender',
    },
    {
        href: '/tools/ideas',
        cta: 'Find name ideas',
        title: 'Name Idea Finder',
        description: 'Find names from the epics, nature, gods and virtues, by nakshatra.',
        icon: 'ideas',
    },
    {
        href: '/tools/domain',
        cta: 'Check a name',
        title: 'Domain & Social Check',
        description: 'See if .com and .in domains are free, and check social handles.',
        icon: 'domain',
    },
] as const;

export type ToolIconName = (typeof TOOLS)[number]['icon'];
