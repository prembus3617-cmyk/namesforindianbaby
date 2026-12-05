'use server';

import { randomBytes } from 'node:crypto';
import { connectToDatabase, hasDatabase } from '@/lib/mongodb';
import { getNameBySlug } from '@/lib/names';
import type { FamilyVoteName } from '@/models/FamilyVote';

const MAX_NAMES = 30;
const MAX_VOTERS = 60;
const SLUG = /^[a-z0-9-]{1,60}$/;
const ID = /^[A-Za-z0-9]{10}$/;

export interface FamilyVoteResultName extends FamilyVoteName {
    script?: string;
    likedBy: string[];
    dislikedBy: string[];
}

export interface FamilyVoteResults {
    id: string;
    /** Most liked first (likes minus dislikes), then in the order the parent saved them. */
    names: FamilyVoteResultName[];
    voters: string[];
    comments: { voter: string; comment: string }[];
}

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

const UNAVAILABLE = 'Family voting isn’t available right now. Please try again later.';
/** Shown when the site runs without MongoDB (no MONGODB_URI), so the cause is clear to the site owner. */
const NO_DATABASE = 'Family voting isn’t switched on yet: the site isn’t connected to its database.';

/** A short random id for the voting link, e.g. "aZ3kP9qL2m". */
function newId(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    return Array.from(randomBytes(10), (b) => chars[b % chars.length]).join('');
}

/** Starts a family vote on these names (from the visitor's shortlist) and returns its id for the link. */
export async function createFamilyVote(slugs: string[]): Promise<Result<{ id: string }>> {
    if (!hasDatabase()) return { ok: false, error: NO_DATABASE };
    const wanted = [...new Set((Array.isArray(slugs) ? slugs : []).filter((s) => typeof s === 'string' && SLUG.test(s)))].slice(0, MAX_NAMES);
    const found = (await Promise.all(wanted.map((s) => getNameBySlug(s)))).filter((n) => !!n);
    if (found.length < 2) return { ok: false, error: 'Save at least two names to your shortlist to start a family vote.' };
    const names: FamilyVoteName[] = found.map((n) => ({ slug: n!.slug, name: n!.name, gender: n!.gender, meaning: n!.meaning }));
    try {
        await connectToDatabase();
        const { FamilyVoteModel } = await import('@/models/FamilyVote');
        const id = newId();
        await FamilyVoteModel.create({ _id: id, names, ballots: [] });
        return { ok: true, id };
    } catch (err) {
        // Shows in the hosting logs (Vercel → Logs), so a failing database is easy to spot
        console.error('[family-vote] create failed:', err);
        return { ok: false, error: UNAVAILABLE };
    }
}

/** The names, who liked or didn't like each, and the comments. Null when there is no such vote. */
export async function getFamilyVoteResults(id: string): Promise<FamilyVoteResults | null> {
    if (!hasDatabase() || typeof id !== 'string' || !ID.test(id)) return null;
    await connectToDatabase();
    const { FamilyVoteModel } = await import('@/models/FamilyVote');
    const doc = await FamilyVoteModel.findById(id).lean();
    if (!doc) return null;
    const current = await Promise.all(doc.names.map((n) => getNameBySlug(n.slug)));
    const names = doc.names.map((n, i) => ({
        slug: n.slug,
        name: n.name,
        gender: n.gender,
        meaning: current[i]?.meaning ?? n.meaning,
        ...(current[i]?.script && { script: current[i]!.script }),
        likedBy: doc.ballots.filter((b) => b.likes.includes(n.slug)).map((b) => b.voter),
        dislikedBy: doc.ballots.filter((b) => b.dislikes.includes(n.slug)).map((b) => b.voter),
    }));
    const order = new Map(names.map((n, i) => [n.slug, i]));
    const score = (n: FamilyVoteResultName) => n.likedBy.length - n.dislikedBy.length;
    names.sort((a, b) => score(b) - score(a) || order.get(a.slug)! - order.get(b.slug)!);
    return {
        id,
        names,
        voters: doc.ballots.map((b) => b.voter),
        comments: doc.ballots.filter((b) => b.comment).map((b) => ({ voter: b.voter, comment: b.comment! })),
    };
}

/**
 * Saves one relative's votes. Voting again under the same name replaces their earlier votes, so a relative can
 * change their mind. Returns the updated results.
 */
export async function castFamilyVote(
    id: string,
    input: { voter: string; likes: string[]; dislikes: string[]; comment?: string },
): Promise<Result<{ results: FamilyVoteResults }>> {
    if (!hasDatabase() || typeof id !== 'string' || !ID.test(id)) return { ok: false, error: 'This voting link isn’t valid.' };
    const voter = String(input?.voter ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!voter) return { ok: false, error: 'Please type your name, so the family knows who voted.' };
    const comment = String(input?.comment ?? '').trim().slice(0, 300);
    try {
        await connectToDatabase();
        const { FamilyVoteModel } = await import('@/models/FamilyVote');
        const doc = await FamilyVoteModel.findById(id, { names: 1, 'ballots.voterKey': 1 }).lean();
        if (!doc) return { ok: false, error: 'This vote has ended or the link is wrong.' };
        const valid = new Set(doc.names.map((n) => n.slug));
        const pick = (list: unknown) => [...new Set((Array.isArray(list) ? list : []).filter((s): s is string => typeof s === 'string' && valid.has(s)))];
        const likes = pick(input.likes);
        const dislikes = pick(input.dislikes).filter((s) => !likes.includes(s));
        if (!likes.length && !dislikes.length && !comment) return { ok: false, error: 'Tap 👍 or 👎 on at least one name.' };

        const voterKey = voter.toLowerCase();
        const isNew = !doc.ballots.some((b) => b.voterKey === voterKey);
        if (isNew && doc.ballots.length >= MAX_VOTERS) return { ok: false, error: 'This vote already has the most voters it can take.' };
        await FamilyVoteModel.updateOne({ _id: id }, { $pull: { ballots: { voterKey } } });
        await FamilyVoteModel.updateOne(
            { _id: id },
            { $push: { ballots: { voter, voterKey, likes, dislikes, ...(comment && { comment }), at: new Date() } } },
        );
        const results = await getFamilyVoteResults(id);
        return results ? { ok: true, results } : { ok: false, error: 'This vote has ended or the link is wrong.' };
    } catch (err) {
        console.error('[family-vote] vote failed:', err);
        return { ok: false, error: UNAVAILABLE };
    }
}
