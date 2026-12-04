/** The interactive tools, used by the header menu, the /tools page and each tool's page heading. */
export const TOOLS = [
    {
        href: '/tools/nakshatra',
        cta: 'Find the birth star',
        title: 'Birth Nakshatra Finder',
        description: 'Enter the birth date and time to find the nakshatra, lucky syllable and names.',
        icon: 'nakshatra',
        /** What the tool gives you, shown as a short list on the home and tools pages. */
        points: [
            'Birth star and pada from the date, time and place of birth',
            'The lucky first syllable for the naming ceremony',
            'Works even if you don’t know the birth time',
            'Worked out on your phone; nothing is sent or saved',
        ],
    },
    {
        href: '/tools/match',
        cta: 'Start matching',
        title: 'Baby Name Match',
        description: 'Swipe names with your partner and find the ones you both love.',
        icon: 'match',
        points: [
            'You and your partner swipe the same names, each on your own phone',
            'Send your picks on WhatsApp',
            'See only the names you both said yes to',
        ],
    },
    {
        href: '/tools/blender',
        cta: 'Blend your names',
        title: 'Parent Name Blender',
        description: 'Blend syllables from both parents’ names into new name ideas.',
        icon: 'blender',
        points: [
            'Type the mother’s and father’s names',
            'Get new names made from a sound of each',
            'Plus traditional names that carry both your sounds',
        ],
    },
    {
        href: '/tools/ideas',
        cta: 'Find name ideas',
        title: 'Name Idea Finder',
        description: 'Find names from the epics, nature, gods and virtues, by nakshatra.',
        icon: 'ideas',
        points: [
            'Themes like the epics, gods and goddesses, nature and virtues',
            'Names whose meanings match the themes you pick',
            'Narrow them down to your baby’s nakshatra',
        ],
    },
    {
        href: '/tools/domain',
        cta: 'Check a name',
        title: 'Domain & Social Check',
        description: 'See if .com and .in domains are free, and check social handles.',
        icon: 'domain',
        points: [
            'Checks .com and .in addresses live with the official registries',
            'Links to the Instagram, YouTube, X and Facebook handles',
            'Handy before you set up a page or email for your baby',
        ],
    },
] as const;

export type ToolIconName = (typeof TOOLS)[number]['icon'];
