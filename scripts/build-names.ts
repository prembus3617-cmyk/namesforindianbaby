/**
 * Builds data/names.json from two sources:
 *   data/curated.json   hand-written records with full detail (pronunciation, vibe, similar, ...). These win.
 *   data/raw/<L>.tsv    bulk names, one per line:  Name|B|meaning|origin   (B = Boy, G = Girl, U = Unisex)
 *                       Blank lines and lines starting with # are ignored.
 *                       End the meaning with " ?" to flag it for human review.
 *
 *   npm run build:names
 *
 * Writes data/names.json and data/needs-review.txt, then prints counts per letter. Fails on malformed
 * lines; duplicates (same slug) are skipped with a note, keeping the first one seen.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { toSlug, type Gender, type NameInput } from '../lib/nameRecord';

const dataDir = path.join(process.cwd(), 'data');
const rawDir = path.join(dataDir, 'raw');
const GENDER: Record<string, Gender> = { B: 'Boy', G: 'Girl', U: 'Unisex' };

const curated = JSON.parse(readFileSync(path.join(dataDir, 'curated.json'), 'utf8')) as NameInput[];
const out: NameInput[] = [];
const seen = new Map<string, string>();
const errors: string[] = [];
const dupes: string[] = [];
const review: string[] = [];

for (const n of curated) {
    seen.set(toSlug(n.name), 'curated.json');
    out.push(n);
}

for (const file of readdirSync(rawDir).filter((f) => f.endsWith('.tsv')).sort()) {
    readFileSync(path.join(rawDir, file), 'utf8').split(/\r?\n/).forEach((line, i) => {
        const where = `${file}:${i + 1}`;
        if (!line.trim() || line.trim().startsWith('#')) return;
        const parts = line.split('|').map((s) => s.trim());
        if (parts.length !== 4 || parts.some((p) => !p)) return void errors.push(`${where}: expected Name|B/G/U|meaning|origin → "${line}"`);
        const [name, g, rawMeaning, origin] = parts;
        const gender = GENDER[g.toUpperCase()];
        if (!gender) return void errors.push(`${where}: bad gender "${g}"`);
        // One word, capitalised, letters only: "Uday Kiran" should be written "Udaykiran".
        if (!/^[A-Z][a-z]+$/.test(name)) return void errors.push(`${where}: odd name "${name}" (one capitalised word, letters only)`);
        const slug = toSlug(name);
        if (seen.has(slug)) return void dupes.push(`${where}: ${name} already in ${seen.get(slug)}`);
        seen.set(slug, where);
        const flagged = rawMeaning.endsWith('?');
        const meaning = rawMeaning.replace(/\s*\?$/, '');
        if (flagged) review.push(`${name} (${gender}, ${origin}): ${meaning}   [${where}]`);
        out.push({ name, gender, meaning, origin });
    });
}

// data/enrich.tsv: script, pronunciation and similar names for popular names. Fills only missing fields.
const bySlug = new Map(out.map((n) => [toSlug(n.name), n]));
const enrichMissing: string[] = [];
let enriched = 0;
readFileSync(path.join(dataDir, 'enrich.tsv'), 'utf8').split(/\r?\n/).forEach((line, i) => {
    const where = `enrich.tsv:${i + 1}`;
    if (!line.trim() || line.trim().startsWith('#')) return;
    const parts = line.split('|').map((s) => s.trim());
    if (parts.length !== 4) return void errors.push(`${where}: expected Name|script|pronunciation|similar → "${line}"`);
    const [name, script, pronunciation, similar] = parts;
    const n = bySlug.get(toSlug(name));
    if (!n) return void errors.push(`${where}: no name "${name}" in the list`);
    if (script !== '-' && !n.script) n.script = script;
    if (pronunciation !== '-' && !n.pronunciation) n.pronunciation = pronunciation;
    if (similar !== '-' && !n.similar?.length) {
        const names = similar.split(',').map((s) => s.trim()).filter(Boolean);
        // Keep only names that have a page, so every link works
        const known = names.filter((s) => bySlug.has(toSlug(s)) && toSlug(s) !== toSlug(name)).map((s) => bySlug.get(toSlug(s))!.name);
        enrichMissing.push(...names.filter((s) => !bySlug.has(toSlug(s))).map((s) => `${name} → ${s}`));
        if (known.length) n.similar = known;
    }
    enriched++;
});
if (enrichMissing.length) console.log(`Similar names not in the list (left out): ${enrichMissing.join(', ')}`);

if (errors.length) {
    console.error(`${errors.length} malformed line(s):\n  ` + errors.join('\n  '));
    process.exit(1);
}

writeFileSync(path.join(dataDir, 'names.json'), JSON.stringify(out, null, 2) + '\n');
writeFileSync(path.join(dataDir, 'needs-review.txt'),
    `# Meanings flagged as uncertain while writing. Check each, fix it in data/raw/, remove the " ?", rebuild.\n\n` + review.join('\n') + '\n');

const perLetter: Record<string, { Boy: number; Girl: number; Unisex: number; total: number }> = {};
for (const n of out) {
    const l = n.name[0].toUpperCase();
    perLetter[l] ??= { Boy: 0, Girl: 0, Unisex: 0, total: 0 };
    perLetter[l][n.gender]++;
    perLetter[l].total++;
}
console.table(Object.fromEntries(Object.entries(perLetter).sort()));
console.log(`Wrote ${out.length} names (${curated.length} curated, ${enriched} enriched). ${dupes.length} duplicate(s) skipped, ${review.length} flagged for review.`);
if (dupes.length && process.argv.includes('--dupes')) console.log('  ' + dupes.join('\n  '));
