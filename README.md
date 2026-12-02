This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Names, Rashi & Nakshatra

| Path | What it is |
|---|---|
| `lib/vedicAstrology.ts` | The 12 rashis and 27 nakshatras (108 padas) with their traditional starting syllables, plus `deriveVedicProfile(name)`, `resolveVedicProfile()`, `syllablesForRashi()`, `nakshatrasForRashi()` and spelling-tolerant `normalizeRashi()` / `normalizeNakshatra()` |
| `lib/nameRecord.ts` | `prepareNameRecord()`: fills `slug`, `letter`, `rashi`, `nakshatra`, `pada`, `startingSyllable`, `astroSource` and `astroOverrides` |
| `models/Name.ts` | Mongoose model. A `pre('validate')` hook fills the Vedic fields on create/save unless you set them yourself |
| `lib/names.ts` | `findNames(filters)` / `getNameBySlug()`. Uses MongoDB when `MONGODB_URI` is set, otherwise `data/names.json` |
| `data/curated.json` | Hand-written names with full detail (pronunciation, vibe, similar names). These win over bulk entries |
| `data/raw/<L>.tsv` | Bulk names per letter, one per line: `Name\|B/G/U\|meaning\|origin`. End a meaning with ` ?` to flag it for review |
| `data/names.json` | **Generated** by `npm run build:names` from the two above (about 4,900 names). Don't edit it by hand |
| `data/needs-review.txt` | Generated list of meanings flagged as uncertain |
| `app/names/page.tsx` | Explore Names: search, gender, rashi and nakshatra filters, syllable hint, pagination (`/names?rashi=Mesha&nakshatra=Ashwini`) |
| `app/names/[slug]/page.tsx` | Name page with Rashi & Nakshatra badges |
| `components/VedicBadges.tsx` | Badges (`variant="full"`) and the one-line card version (`variant="inline"`) |

```bash
cp .env.example .env.local   # add your MONGODB_URI
npm install
npm run build:names          # rebuild data/names.json after editing curated.json or data/raw/
npm run test:astro           # checks the chart and all names
npm run seed:dry             # preview what the seed writes (no database needed)
npm run seed                 # upsert data/names.json into MongoDB
npm run dev                  # open http://localhost:3000/names
```

Leave `rashi`, `nakshatra` and `startingSyllable` out of a name and they are calculated from its first syllable.
Set them (any common spelling: "Mesh", "Mesha", "Aries") only when the sound is ambiguous, e.g. retroflex names such as Dimple (डिंपल → Ashlesha / Karka).
