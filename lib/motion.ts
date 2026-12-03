/** 'smooth' scrolling, or an instant jump for visitors who've asked their device for less motion. */
export function scrollBehaviour(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
