import mongoose from 'mongoose';

/**
 * One shared Mongoose connection per server process. In development, Next.js reloads modules on every change,
 * so the connection is cached on globalThis to avoid opening a new one each time.
 */
type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalForMongoose = globalThis as unknown as { __mongoose?: Cache };
const cache: Cache = globalForMongoose.__mongoose ?? (globalForMongoose.__mongoose = { conn: null, promise: null });

export const hasDatabase = (): boolean => Boolean(process.env.MONGODB_URI);

export async function connectToDatabase(): Promise<typeof mongoose> {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set. Add it to .env.local (see .env.example).');
    if (cache.conn) return cache.conn;
    if (!cache.promise) {
        cache.promise = mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined, bufferCommands: false });
    }
    try {
        cache.conn = await cache.promise;
    } catch (err) {
        cache.promise = null;
        throw err;
    }
    return cache.conn;
}
