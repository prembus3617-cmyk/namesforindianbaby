import mongoose, { Schema, type Model } from 'mongoose';
import { GENDERS, prepareNameRecord, type AstroField, type NameRecord } from '@/lib/nameRecord';
import { NAKSHATRA_KEYS, RASHI_KEYS } from '@/lib/vedicAstrology';

/**
 * Baby name document.
 *
 * rashi, nakshatra, pada and startingSyllable are filled automatically from the name's first syllable whenever a
 * document is validated (create / save), unless you set them yourself. Values you set by hand are remembered in
 * `astroOverrides` and kept; calculated ones are recalculated if the name changes.
 *
 * Note: Mongoose runs this hook on create() and save(), not on updateOne()/bulkWrite(). For bulk writes, pass each
 * record through prepareNameRecord() first (scripts/seed-names.ts does this).
 */
const NameSchema = new Schema<NameRecord>(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, index: true },
        letter: { type: String, required: true, index: true },
        gender: { type: String, enum: GENDERS, required: true, index: true },
        meaning: { type: String, required: true, trim: true },
        origin: { type: String, required: true, trim: true },
        pronunciation: String,
        vibe: String,
        rank: { type: Number, index: true },
        similar: { type: [String], default: undefined },
        symbol: String,
        newlyAdded: Boolean,
        religions: { type: [String], default: undefined },
        regions: { type: [String], default: undefined },
        etymology: String,
        script: String,
        numerology: { type: Number, min: 1, max: 9 },

        // Vedic naming astrology
        rashi: { type: String, enum: [...RASHI_KEYS, null], default: null },
        nakshatra: { type: String, enum: [...NAKSHATRA_KEYS, null], default: null },
        pada: { type: Number, enum: [1, 2, 3, 4, null], default: null },
        startingSyllable: { type: String, default: '' },
        astroSource: { type: String, enum: ['derived', 'manual', 'partial'], default: 'derived' },
        astroOverrides: { type: [String], enum: ['rashi', 'nakshatra', 'startingSyllable'], default: [] },
    },
    { timestamps: true },
);

// Explore Names filters: rashi and/or nakshatra, sorted by popularity
NameSchema.index({ rashi: 1, nakshatra: 1, rank: 1 });
NameSchema.index({ gender: 1, rashi: 1, rank: 1 });
NameSchema.index({ name: 'text', meaning: 'text', origin: 'text' }, { weights: { name: 10, meaning: 3, origin: 1 } });

// Fill slug, letter and the Vedic fields before validation (sync hook: works with Mongoose 8 and 9)
NameSchema.pre('validate', function () {
    const overrides = new Set<AstroField>((this.astroOverrides ?? []) as AstroField[]);
    // A value counts as hand-set if it was set by hand before, or is being changed now
    const handSet = (f: AstroField) => overrides.has(f) || (this.isModified(f) && this.get(f) != null && this.get(f) !== '');
    const prepared = prepareNameRecord({
        name: this.name,
        gender: this.gender,
        meaning: this.meaning,
        origin: this.origin,
        rashi: handSet('rashi') ? this.rashi : null,
        nakshatra: handSet('nakshatra') ? this.nakshatra : null,
        startingSyllable: handSet('startingSyllable') ? this.startingSyllable : null,
    });
    this.slug = prepared.slug;
    this.letter = prepared.letter;
    this.rashi = prepared.rashi;
    this.nakshatra = prepared.nakshatra;
    this.pada = prepared.pada;
    this.startingSyllable = prepared.startingSyllable;
    this.astroSource = prepared.astroSource;
    this.astroOverrides = prepared.astroOverrides;
});

export const NameModel: Model<NameRecord> =
    (mongoose.models.Name as Model<NameRecord> | undefined) ?? mongoose.model<NameRecord>('Name', NameSchema);
