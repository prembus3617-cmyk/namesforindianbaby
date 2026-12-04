'use client';

import { Volume2 } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';

const noop = () => () => {};
const isSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Pick an Indian voice when the device has one: Hindi first, then Indian English, then the default voice. */
function pickVoice(): SpeechSynthesisVoice | undefined {
    const voices = window.speechSynthesis.getVoices();
    return voices.find((v) => v.lang === 'hi-IN') ?? voices.find((v) => v.lang === 'en-IN');
}

/**
 * Says the name aloud with the browser's built-in speech. Hidden on browsers without speech support.
 * `tone` picks colours for a dark (night) or light background.
 */
export default function ListenButton({ name, tone = 'dark', compact = false }: { name: string; tone?: 'dark' | 'light'; compact?: boolean }) {
    const supported = useSyncExternalStore(noop, isSupported, () => false);
    const [speaking, setSpeaking] = useState(false);

    // Browsers load their voice list late; ask for it now so an Indian voice is ready by the first click
    useEffect(() => {
        if (!supported) return;
        const synth = window.speechSynthesis;
        const load = () => synth.getVoices();
        load();
        synth.addEventListener('voiceschanged', load);
        return () => synth.removeEventListener('voiceschanged', load);
    }, [supported]);

    if (!supported) return null;

    function speak() {
        const synth = window.speechSynthesis;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(name);
        const voice = pickVoice();
        if (voice) u.voice = voice;
        u.lang = voice?.lang ?? 'en-IN';
        u.rate = 0.8;
        u.onend = u.onerror = () => setSpeaking(false);
        setSpeaking(true);
        synth.speak(u);
    }

    const colours = tone === 'dark'
        ? 'bg-marigold-400 text-night-950 hover:bg-marigold-300'
        : 'bg-night-900 text-white hover:bg-night-800';

    return (
        <button
            type="button"
            onClick={speak}
            aria-label={`Listen to how ${name} sounds`}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-bold ${compact ? 'h-10 w-10' : 'px-4 py-2'} ${colours}`}
        >
            <Volume2 aria-hidden className={`h-5 w-5 ${speaking ? 'animate-pulse' : ''}`} />
            {!compact && (speaking ? 'Playing' : 'Listen')}
        </button>
    );
}
