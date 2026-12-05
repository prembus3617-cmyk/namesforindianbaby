import mongoose, { Schema, type Model } from 'mongoose';

/**
 * A shortlist shared with the family for voting. Whoever has the link can vote; there are no accounts.
 * Each relative's ballot is stored under the name they typed, and voting again under the same name replaces it.
 * Votes are deleted automatically 365 days after the vote was created.
 */
export interface FamilyVoteName {
    slug: string;
    name: string;
    gender: string;
    meaning: string;
}

export interface FamilyBallot {
    /** The relative's name as typed, e.g. "Dadi" */
    voter: string;
    /** Lower-cased voter name, so "Dadi" and "dadi " count as one person */
    voterKey: string;
    /** Slugs of the names this person liked and didn't like; names left out are "no vote". */
    likes: string[];
    dislikes: string[];
    comment?: string;
    at: Date;
}

export interface FamilyVoteDoc {
    _id: string;
    names: FamilyVoteName[];
    ballots: FamilyBallot[];
    createdAt: Date;
}

const NameSchema = new Schema<FamilyVoteName>(
    { slug: { type: String, required: true }, name: String, gender: String, meaning: String },
    { _id: false },
);

const BallotSchema = new Schema<FamilyBallot>(
    {
        voter: { type: String, required: true, maxlength: 40 },
        voterKey: { type: String, required: true },
        likes: { type: [String], default: [] },
        dislikes: { type: [String], default: [] },
        comment: { type: String, maxlength: 300 },
        at: { type: Date, default: Date.now },
    },
    { _id: false },
);

const FamilyVoteSchema = new Schema<FamilyVoteDoc>(
    {
        _id: { type: String, required: true },
        names: { type: [NameSchema], required: true },
        ballots: { type: [BallotSchema], default: [] },
        createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 365 },
    },
    { versionKey: false },
);

export const FamilyVoteModel: Model<FamilyVoteDoc> =
    (mongoose.models.FamilyVote as Model<FamilyVoteDoc> | undefined) ?? mongoose.model<FamilyVoteDoc>('FamilyVote', FamilyVoteSchema);
