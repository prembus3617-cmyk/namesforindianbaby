'use client';

import Link from 'next/link';
import { Check, Copy, Heart, Undo2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { nameHref } from '@/lib/exploreUrls';
import { GENDER_DOT } from '@/lib/genderStyle';
import { formatLikes, type DeckCard, type MatchGender } from '@/lib/matchDeck';
import { useShortlist } from '@/lib/shortlist';
import { SITE_URL } from '@/lib/site';
import { whatsAppHref } from '../WhatsAppShare';

interface Props {
    deck: DeckCard[];
    gender: MatchGender;
    seed: string;
    /** Positions in the deck your partner liked, when you opened their link. */
    partnerLikes: number[] | null;
}

const SWIPE_DISTANCE = 110;

/** The swipe game: one card at a time, then either "send to partner" or "your matches". */
export default function MatchGame({ deck, gender, seed, partnerLikes }: Props) {
    // One entry per card answered, in order, so the last answer can be undone
    const [answers, setAnswers] = useState<boolean[]>([]);
    const [finished, setFinished] = useState(false);
    const [dx, setDx] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [leaving, setLeaving] = useState<'love' | 'skip' | null>(null);
    const drag = useRef<{ x: number; id: number } | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const index = answers.length;
    const likes = answers.flatMap((love, i) => (love ? [i] : []));
    const done = finished || index >= deck.length;
    const card = deck[index];

    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const answer = useCallback((love: boolean) => {
        if (index >= deck.length || leaving) return;
        const commit = () => {
            setAnswers((a) => [...a, love]);
            setDx(0);
            setLeaving(null);
        };
        // Slide the card off the side it was sent to, unless the visitor prefers less motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return commit();
        setLeaving(love ? 'love' : 'skip');
        setDx(love ? 600 : -600);
        timer.current = setTimeout(commit, 200);
    }, [index, deck.length, leaving]);

    const undo = useCallback(() => {
        if (leaving) return;
        setAnswers((a) => a.slice(0, -1));
    }, [leaving]);

    useEffect(() => {
        if (done) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
            if (e.key === 'ArrowRight') answer(true);
            if (e.key === 'ArrowLeft') answer(false);
            if (e.key === 'Backspace') undo();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [answer, undo, done]);

    if (done) {
        return partnerLikes
            ? <Matches deck={deck} mine={likes} theirs={partnerLikes} />
            : <SendToPartner deck={deck} likes={likes} gender={gender} seed={seed} />;
    }

    const tilt = Math.max(-12, Math.min(12, dx / 12));
    const leaning = leaning_(dx, leaving);

    return (
        <div className="mx-auto max-w-md">
            <div className="mb-3 flex items-center justify-between text-sm text-ink-faint">
                <span aria-live="polite">Name {index + 1} of {deck.length}</span>
                <span>{likes.length} liked</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-mist" aria-hidden>
                <div className="h-full bg-marigold-400 transition-[width]" style={{ width: `${(index / deck.length) * 100}%` }} />
            </div>

            {/* The card: drag it sideways, or use the buttons or arrow keys */}
            <div className="mt-5 overflow-x-clip">
                <div
                    key={index}
                    className="starfield relative flex min-h-80 cursor-grab touch-pan-y select-none flex-col justify-end rounded-3xl p-7 text-white shadow-[0_20px_50px_-20px_rgb(21_19_46/0.6)] active:cursor-grabbing"
                    style={{ transform: `translateX(${dx}px) rotate(${tilt}deg)`, transition: dragging ? 'none' : leaving ? 'transform 200ms ease-in' : 'transform 200ms ease-out' }}
                    onPointerDown={(e) => {
                        if (leaving) return;
                        drag.current = { x: e.clientX, id: e.pointerId };
                        setDragging(true);
                        e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => { if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x); }}
                    onPointerUp={() => {
                        if (!drag.current) return;
                        drag.current = null;
                        setDragging(false);
                        if (Math.abs(dx) > SWIPE_DISTANCE) answer(dx > 0);
                        else setDx(0);
                    }}
                    onPointerCancel={() => { drag.current = null; setDragging(false); setDx(0); }}
                >
                    {leaning && (
                        <span aria-hidden className={`absolute top-6 rounded-full px-4 py-1 font-bold ${leaning === 'love' ? 'right-6 bg-marigold-400 text-night-950' : 'left-6 bg-white/15 text-white'}`}>
                            {leaning === 'love' ? 'Love it' : 'Not for us'}
                        </span>
                    )}
                    <span className="flex items-center gap-2 text-night-100/80">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${GENDER_DOT[card.gender] ?? 'bg-night-300'}`} />
                        {card.gender}, {card.origin}
                    </span>
                    <h2 className="mt-1 break-words font-display text-5xl leading-tight sm:text-6xl">{card.name}</h2>
                    <p className="mt-2 text-lg text-marigold-100">{card.meaning}</p>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-3 items-end justify-items-center">
                <RoundButton label="Undo" onClick={undo} disabled={index === 0} aria-label="Undo last answer" size="sm">
                    <Undo2 aria-hidden className="h-5 w-5" />
                </RoundButton>
                <RoundButton label="Not for us" onClick={() => answer(false)} aria-label={`Not for us: ${card.name}`} size="md">
                    <X aria-hidden className="h-7 w-7" />
                </RoundButton>
                <RoundButton label="Love it" onClick={() => answer(true)} aria-label={`Love it: ${card.name}`} size="lg">
                    <Heart aria-hidden className="h-9 w-9" />
                </RoundButton>
            </div>
            <p className="mt-6 text-center text-sm text-ink-faint">
                Drag the card, or use the ← and → keys.
            </p>
            {index > 0 && (
                <p className="mt-3 text-center">
                    <button type="button" onClick={() => setFinished(true)} className="rounded-full border border-mist bg-white px-4 py-2 text-sm font-bold text-ink-soft hover:border-marigold-400 hover:text-ink">
                        Finish with {likes.length} {likes.length === 1 ? 'pick' : 'picks'}
                    </button>
                </p>
            )}
        </div>
    );
}

function leaning_(dx: number, leaving: 'love' | 'skip' | null) {
    if (leaving) return leaving;
    return dx > 40 ? 'love' : dx < -40 ? 'skip' : null;
}

const ROUND = {
    sm: 'h-12 w-12 border border-mist bg-white text-ink-soft hover:border-ink-faint hover:text-ink',
    md: 'h-16 w-16 border border-mist bg-white text-ink-soft hover:border-ink-faint hover:text-ink',
    lg: 'h-20 w-20 bg-marigold-400 text-night-950 shadow-[0_10px_30px_-10px_rgb(238_154_12/0.8)] hover:bg-marigold-300',
};

/** A round answer button with its name written underneath, so nobody has to guess what an icon means. */
function RoundButton({ label, size, children, ...props }: { label: string; size: keyof typeof ROUND } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <span className="flex flex-col items-center gap-2">
            <button type="button" {...props} className={`flex items-center justify-center rounded-full disabled:opacity-40 ${ROUND[size]}`}>
                {children}
            </button>
            <span aria-hidden className={`text-sm font-medium ${props.disabled ? 'text-ink-faint/60' : 'text-ink-soft'}`}>{label}</span>
        </span>
    );
}

function NameList({ cards }: { cards: DeckCard[] }) {
    const { has, toggle } = useShortlist();
    return (
        <ul className="divide-y divide-mist overflow-hidden rounded-2xl border border-mist bg-white">
            {cards.map((c) => {
                const saved = has(c.slug);
                return (
                    <li key={c.slug} className="flex items-center gap-3 px-5 py-3">
                        <span className="min-w-0 flex-1">
                            <Link href={nameHref(c.slug)} className="font-display text-2xl text-ink hover:text-marigold-700">{c.name}</Link>
                            <span className="block truncate text-sm text-ink-soft">{c.meaning}</span>
                        </span>
                        <button
                            type="button"
                            onClick={() => toggle(c)}
                            aria-pressed={saved}
                            aria-label={saved ? `Remove ${c.name} from shortlist` : `Add ${c.name} to shortlist`}
                            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-kumkum-50"
                        >
                            <Heart aria-hidden className={`h-5 w-5 ${saved ? 'fill-kumkum-500 text-kumkum-500' : 'text-ink-faint'}`} />
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}

function SendToPartner({ deck, likes, gender, seed }: { deck: DeckCard[]; likes: number[]; gender: MatchGender; seed: string }) {
    const [copied, setCopied] = useState(false);
    const link = `${SITE_URL}/tools/match?g=${gender}&s=${seed}&p=${formatLikes(likes)}`;
    const message = `Let's pick our baby's name together! I've swiped through ${deck.length} names. Swipe the same ones and we'll see which we both love: ${link}`;

    async function copy() {
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
        } catch {
            /* clipboard blocked: the link is still shown for selecting by hand */
        }
    }

    return (
        <div className="mx-auto max-w-xl">
            <div className="rounded-3xl bg-marigold-50 p-6 ring-1 ring-marigold-100 sm:p-8">
                <h2 className="font-display text-3xl text-ink">You liked {likes.length} {likes.length === 1 ? 'name' : 'names'}</h2>
                <p className="mt-2 text-ink-soft">
                    Now send your picks to your partner. They&apos;ll swipe the same names without seeing yours, then you&apos;ll both see your matches.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                    <a href={whatsAppHref(message)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-5 py-2.5 font-bold text-white hover:bg-[#187a41]">
                        Send on WhatsApp
                    </a>
                    <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-mist bg-white px-5 py-2.5 font-bold text-ink hover:border-marigold-400">
                        {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
                        {copied ? 'Link copied' : 'Copy link'}
                    </button>
                </div>
                <p className="mt-4 break-all rounded-xl bg-white px-3 py-2 text-sm text-ink-faint ring-1 ring-mist">{link}</p>
            </div>

            {likes.length > 0 && (
                <>
                    <h3 className="mb-3 mt-10 font-display text-2xl text-ink">Your picks</h3>
                    <NameList cards={likes.map((i) => deck[i])} />
                </>
            )}
            <p className="mt-8 text-center">
                <Link href="/tools/match" className="font-medium text-marigold-700 underline">Start a new round</Link>
            </p>
        </div>
    );
}

function Matches({ deck, mine, theirs }: { deck: DeckCard[]; mine: number[]; theirs: number[] }) {
    const both = mine.filter((i) => theirs.includes(i));
    const message = both.length
        ? `We matched on ${both.length} baby ${both.length === 1 ? 'name' : 'names'}:\n${both.map((i) => `• ${deck[i].name}: ${deck[i].meaning}`).join('\n')}\n\nFound with Baby Name Match: ${SITE_URL}/tools/match`
        : '';

    return (
        <div className="mx-auto max-w-xl">
            <div className="starfield rounded-3xl p-6 text-white sm:p-8">
                <h2 className="font-display text-3xl">
                    {both.length ? `You both love ${both.length} ${both.length === 1 ? 'name' : 'names'}` : 'No matches this round'}
                </h2>
                <p className="mt-2 text-night-100/80">
                    You liked {mine.length} and your partner liked {theirs.length} of the same {deck.length} names.
                    {!both.length && ' Try another round with fresh names.'}
                </p>
                {both.length > 0 && (
                    <a href={whatsAppHref(message)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-5 py-2.5 font-bold text-white hover:bg-[#187a41]">
                        Send matches on WhatsApp
                    </a>
                )}
            </div>
            {both.length > 0 && (
                <div className="mt-6">
                    <NameList cards={both.map((i) => deck[i])} />
                </div>
            )}
            <p className="mt-8 text-center">
                <Link href="/tools/match" className="font-medium text-marigold-700 underline">Start a new round</Link>
            </p>
        </div>
    );
}
