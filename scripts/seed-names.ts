/**
 * Seeds (or re-syncs) the MongoDB "names" collection from data/names.json.
 *
 *   npm run seed            → upsert every name by slug (safe to run again; nothing is deleted)
 *   npm run seed -- --dry   → only print what would be written
 *
 * Every record goes through prepareNameRecord(), so rashi, nakshatra, pada and startingSyllable are filled in
 * from the name's first syllable unless the JSON sets them. Needs MONGODB_URI in .env.local.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectToDatabase } from '../lib/mongodb';
import { prepareNameRecord, type NameInput, type NameRecord } from '../lib/nameRecord';
import { NameModel } from '../models/Name';

async function main() {
    const dry = process.argv.includes('--dry');
    const file = path.join(process.cwd(), 'data', 'names.json');
    const input = JSON.parse(readFileSync(file, 'utf8')) as NameInput[];

    const records: NameRecord[] = [];
    const problems: string[] = [];
    const seen = new Set<string>();
    input.forEach((raw, i) => {
        try {
            for (const f of ['name', 'gender', 'meaning', 'origin'] as const) if (!raw[f]) throw new Error(`missing "${f}"`);
            const rec = prepareNameRecord(raw);
            if (seen.has(rec.slug)) throw new Error(`duplicate slug "${rec.slug}"`);
            seen.add(rec.slug);
            if (!rec.rashi || !rec.nakshatra) problems.push(`#${i + 1} ${rec.name}: no rashi/nakshatra could be derived (set them in the JSON)`);
            records.push(rec);
        } catch (e) {
            problems.push(`#${i + 1} ${raw?.name ?? '(no name)'}: ${(e as Error).message}`);
        }
    });

    const byRashi = records.reduce<Record<string, number>>((acc, r) => ((acc[r.rashi ?? 'none'] = (acc[r.rashi ?? 'none'] ?? 0) + 1), acc), {});
    console.log(`Prepared ${records.length}/${input.length} names from ${path.relative(process.cwd(), file)}`);
    console.log('By rashi:', byRashi);
    console.log(`Hand-set astro values kept: ${records.filter((r) => r.astroOverrides.length).length}`);
    if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.forEach((p) => console.log('  - ' + p)); }
    if (dry) { console.log('\nDry run: nothing written.'); return; }

    await connectToDatabase();
    await NameModel.syncIndexes();
    const ops = records.map((r) => ({ updateOne: { filter: { slug: r.slug }, update: { $set: r }, upsert: true } }));
    const res = await NameModel.bulkWrite(ops, { ordered: false });
    console.log(`\nMongoDB: ${res.upsertedCount} inserted, ${res.modifiedCount} updated, ${res.matchedCount - res.modifiedCount} unchanged.`);
    console.log(`Collection now has ${await NameModel.countDocuments()} names.`);
}

main()
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
