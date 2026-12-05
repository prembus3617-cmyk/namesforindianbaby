'use client';

import { useId, useState } from 'react';
import { cityLabel, findCity, searchCities, type BirthCity } from '@/lib/birthCities';
import { BIRTH_PLACES } from '@/lib/birthStar';

/** Where the baby was born, reduced to what the calculation needs: a time zone, plus a label to show. */
export interface BirthPlace { label: string; zone: string }

interface Props {
    place: BirthPlace | null;
    onChange: (place: BirthPlace | null) => void;
    /** What an empty box means, e.g. "India" */
    fallbackLabel: string;
    /** Classes for the input and select, shared with the rest of the form */
    fieldClass: string;
}

const toPlace = (c: BirthCity): BirthPlace => ({ label: cityLabel(c), zone: c.zone });

/**
 * City search for the birth place, with a list of time zones for anywhere not listed. Searching happens in the
 * browser against a built-in list, so nothing typed here is sent anywhere.
 */
export default function BirthCityField({ place, onChange, fallbackLabel, fieldClass }: Props) {
    const id = useId();
    const listId = `${id}-cities`;
    const [text, setText] = useState(place?.label ?? '');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const [byZone, setByZone] = useState(false);
    const matches = open ? searchCities(text) : [];

    function choose(c: BirthCity) {
        const p = toPlace(c);
        setText(p.label);
        onChange(p);
        setOpen(false);
    }

    function onType(value: string) {
        setText(value);
        setActive(0);
        setOpen(true);
        // A city typed out in full counts even without picking it from the list. Other text has no time zone yet,
        // which the form reports, rather than quietly falling back to the default.
        const exact = findCity(value);
        onChange(exact ? toPlace(exact) : value.trim() ? { label: value.trim(), zone: '' } : null);
    }

    function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (!matches.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % matches.length); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); }
        else if (e.key === 'Enter') { e.preventDefault(); choose(matches[active]); }
        else if (e.key === 'Escape') setOpen(false);
    }

    if (byZone) {
        return (
            <div>
                <label htmlFor={`${id}-zone`} className="mb-1 block font-medium text-ink-soft">Born in (country or time zone)</label>
                <select
                    id={`${id}-zone`}
                    value={place?.zone ?? ''}
                    onChange={(e) => {
                        const p = BIRTH_PLACES.find((b) => b.zone === e.target.value);
                        onChange(p ? { label: p.label, zone: p.zone } : null);
                    }}
                    className={fieldClass}
                >
                    <option value="">{fallbackLabel}</option>
                    {BIRTH_PLACES.map((p) => <option key={p.zone} value={p.zone}>{p.label}</option>)}
                </select>
                <button type="button" onClick={() => { setByZone(false); setText(''); onChange(null); }} className="mt-1 text-sm text-marigold-700 underline-offset-4 hover:underline">
                    Search by city instead
                </button>
            </div>
        );
    }

    return (
        <div className="relative">
            <label htmlFor={id} className="mb-1 block font-medium text-ink-soft">
                Birth city <span className="text-ink-faint">(empty = {fallbackLabel})</span>
            </label>
            <input
                id={id}
                type="text"
                role="combobox"
                aria-expanded={matches.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={matches.length ? `${listId}-${active}` : undefined}
                autoComplete="off"
                placeholder="Start typing, e.g. Pune or Houston"
                value={text}
                onChange={(e) => onType(e.target.value)}
                onFocus={() => text && setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={onKeyDown}
                className={fieldClass}
            />
            {matches.length > 0 && (
                <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-mist bg-white py-1 shadow-lg">
                    {matches.map((c, i) => (
                        <li
                            key={c.name + c.region}
                            id={`${listId}-${i}`}
                            role="option"
                            aria-selected={i === active}
                            // mousedown, so the choice lands before the input's blur closes the list
                            onMouseDown={(e) => { e.preventDefault(); choose(c); }}
                            onMouseEnter={() => setActive(i)}
                            className={`cursor-pointer px-3 py-2.5 ${i === active ? 'bg-marigold-50' : ''}`}
                        >
                            <span className="font-medium text-ink">{c.name}</span>
                            <span className="text-ink-faint">, {c.region}</span>
                        </li>
                    ))}
                </ul>
            )}
            {open && text.trim().length > 1 && matches.length === 0 && (
                <p className="mt-1 text-sm text-ink-soft">No city by that name in our list. Try a nearby city, or choose a time zone below.</p>
            )}
            <button type="button" onClick={() => { setByZone(true); onChange(null); }} className="mt-1 py-1.5 text-sm text-marigold-700 underline-offset-4 hover:underline">
                City not listed? Choose a time zone
            </button>
        </div>
    );
}
