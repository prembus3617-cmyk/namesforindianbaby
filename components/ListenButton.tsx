'use client';

import { Volume2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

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
export default function ListenButton({ name, tone = 'dark' }: { name: string; tone?: 'dark' | 'light' }) {
    const supported = useSyncExternalStore(noop, isSupported, () => false);
    const [speaking, setSpeaking] = useState(false);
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
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold ${colours}`}
        >
            <Volume2 aria-hidden className={`h-5 w-5 ${speaking ? 'animate-pulse' : ''}`} />
            {speaking ? 'Playing' : 'Listen'}
        </button>
    );
}
