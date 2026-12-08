import mongoose, { Document, Types } from "mongoose";

export const followStatusEnum = {
    PENDING: "pending",
    ACCEPTED: "accepted",
} as const;

export type FollowStatus = (typeof followStatusEnum)[keyof typeof followStatusEnum];

export interface IFollow extends Document {
    follower: Types.ObjectId;
    following: Types.ObjectId;
    status: FollowStatus;
}

const followSchema = new mongoose.Schema<IFollow>(
    {
        follower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        following: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        status: {
            type: String,
            enum: Object.values(followStatusEnum),
            default: followStatusEnum.ACCEPTED,
        },
    },
    { timestamps: true }
);


followSchema.index({ follower: 1, following: 1 }, { unique: true });
followSchema.index({ following: 1, status: 1, createdAt: -1 });
followSchema.index({ follower: 1, status: 1, createdAt: -1 });

export const FollowModel = mongoose.model<IFollow>("Follow", followSchema);