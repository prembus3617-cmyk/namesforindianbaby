/**
 * Draws the site's न mark into every icon the site needs. Run after changing the design: npm run build:icons
 *   app/favicon.ico            16, 32 and 48 px, for browser tabs
 *   app/icon.png               512 px, linked from every page
 *   app/apple-icon.png         180 px, for "Add to Home Screen" on iPhone (iOS rounds the corners itself)
 *   public/icons/*.png         192 and 512 px, plus a maskable 512 px for Android, listed in app/manifest.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

const root = process.cwd();
const mukta = readFileSync(path.join(root, 'assets', 'fonts', 'mukta-devanagari-700-normal.woff'));

/** The mark: gold न on the dark tile from the header logo. `inset` leaves room for Android's mask shapes. */
async function mark(size: number, { rounded = true, inset = 0 } = {}) {
    const glyph = Math.round(size * (1 - inset * 2) * 0.66);
    const res = new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundImage: 'linear-gradient(135deg, #3a3a3c, #000000)',
                    borderRadius: rounded ? size * 0.22 : 0,
                    color: '#e9c27a',
                    fontFamily: 'Mukta',
                    fontWeight: 700,
                    fontSize: glyph,
                    paddingTop: Math.round(glyph * 0.05),
                }}
            >
                न
            </div>
        ),
        { width: size, height: size, fonts: [{ name: 'Mukta', data: mukta, weight: 700, style: 'normal' }] },
    );
    return Buffer.from(await res.arrayBuffer());
}

/** An .ico file holding PNG images (supported by every current browser). */
function ico(images: { size: number; png: Buffer }[]) {
    const header = Buffer.alloc(6 + images.length * 16);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(images.length, 4);
    let offset = header.length;
    images.forEach(({ size, png }, i) => {
        const e = 6 + i * 16;
        header.writeUInt8(size >= 256 ? 0 : size, e);
        header.writeUInt8(size >= 256 ? 0 : size, e + 1);
        header.writeUInt16LE(1, e + 4); // colour planes
        header.writeUInt16LE(32, e + 6); // bits per pixel
        header.writeUInt32LE(png.length, e + 8);
        header.writeUInt32LE(offset, e + 12);
        offset += png.length;
    });
    return Buffer.concat([header, ...images.map((i) => i.png)]);
}

async function main() {
    const out = (rel: string, data: Buffer) => {
        const file = path.join(root, rel);
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, data);
        console.log(`  ${rel} (${data.length} bytes)`);
    };
    out('app/favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await mark(size) })))));
    out('app/icon.png', await mark(512));
    out('app/apple-icon.png', await mark(180, { rounded: false }));
    out('public/icons/icon-192.png', await mark(192));
    out('public/icons/icon-512.png', await mark(512));
    out('public/icons/icon-maskable-512.png', await mark(512, { rounded: false, inset: 0.1 }));
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
