import { Types } from "mongoose";
import { FollowRepository, UserRepository } from "../../DB/DB.repository.js";
import { followStatusEnum } from "../../DB/Models/follow.model.js";
import { genderEnum } from "../../Utils/enums/user.enum.js";
import { BadRequestError, ConflictError, NotFoundError } from "../../Utils/response/error.response.js";
import EncryptionService from "../../Utils/security/encryption.security.js";
import { IUser } from "../../Utils/types/user.types.js";
import { UpdateProfileDto } from "./user.dto.js";

type ListQuery = { page?: unknown; limit?: unknown };
type SearchQuery = ListQuery & { q?: unknown };
type FollowState = "none" | "requested" | "following";

interface LeanUser {
    _id: Types.ObjectId;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    isPrivate?: boolean;
}

interface FollowRow {
    _id: Types.ObjectId;
    follower: LeanUser;
    createdAt: Date;
}

interface FollowEdge {
    following: Types.ObjectId;
    status: string;
}

const PUBLIC_USER_FIELDS = "firstName lastName profilePicture isPrivate";
const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const PHONE_REGEX = /^\+?\d{8,15}$/;

class UserService {
    private userRepository = new UserRepository();
    private followRepository = new FollowRepository();
    private encryptionService = new EncryptionService(process.env.SECRET_KEY as string);

    private parseObjectId(id: string): Types.ObjectId {
        if (!OBJECT_ID_REGEX.test(id)) throw new BadRequestError("Invalid id");
        return new Types.ObjectId(id);
    }

    private parsePagination(query: ListQuery) {
        const page = Math.max(parseInt(String(query.page), 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(String(query.limit), 10) || 10, 1), 50);
        return { page, limit, skip: (page - 1) * limit };
    }

    private toPublicUser(user: LeanUser) {
        return {
            _id: user._id,
            userName: `${user.firstName} ${user.lastName}`,
            profilePicture: user.profilePicture,
            isPrivate: user.isPrivate ?? false,
        };
    }

    private async findActiveUser(id: Types.ObjectId, projection: string): Promise<IUser> {
        const user = await this.userRepository.findByIdDocument({ id, projection });
        if (!user || !user.isEmailVerified) throw new NotFoundError("User not found");
        return user;
    }

    private async getFollowState(viewerId: Types.ObjectId, targetId: Types.ObjectId): Promise<FollowState> {
        const relation = await this.followRepository.findOneDocument({ follower: viewerId, following: targetId });
        if (!relation) return "none";
        return relation.status === followStatusEnum.ACCEPTED ? "following" : "requested";
    }

    private async getCounts(userId: Types.ObjectId) {
        const [followersCount, followingCount] = await Promise.all([
            this.followRepository.countDocuments({ following: userId, status: followStatusEnum.ACCEPTED }),
            this.followRepository.countDocuments({ follower: userId, status: followStatusEnum.ACCEPTED }),
        ]);
        return { followersCount, followingCount };
    }

    private validateName(value: unknown, label: string): string {
        if (typeof value !== "string" || value.trim().length < 2 || value.trim().length > 50) {
            throw new BadRequestError(`${label} must be a string between 2 and 50 characters`);
        }
        return value.trim();
    }

    // 1) Profile retrieval & updates

    async getMyProfile(user: IUser) {
        const counts = await this.getCounts(user._id);
        return {
            _id: user._id,
            userName: user.userName,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone ? this.encryptionService.decrypt(user.phone) : undefined,
            age: user.age,
            gender: user.gender,
            profilePicture: user.profilePicture,
            coverPicture: user.coverPicture,
            isPrivate: user.isPrivate,
            ...counts,
        };
    }

    async updateProfile(user: IUser, body: UpdateProfileDto) {
        const { firstName, lastName, phone, age, gender } = body ?? {};
        const updates: Record<string, unknown> = {};

        if (firstName !== undefined) updates.firstName = this.validateName(firstName, "First name");
        if (lastName !== undefined) updates.lastName = this.validateName(lastName, "Last name");

        if (age !== undefined) {
            if (!Number.isInteger(age) || age < 18 || age > 100) {
                throw new BadRequestError("Age must be an integer between 18 and 100");
            }
            updates.age = age;
        }

        if (gender !== undefined) {
            if (![genderEnum.MALE, genderEnum.FEMALE].includes(gender)) {
                throw new BadRequestError("Invalid gender value");
            }
            updates.gender = gender;
        }

        if (phone !== undefined) {
            if (typeof phone !== "string" || !PHONE_REGEX.test(phone)) {
                throw new BadRequestError("Invalid phone number");
            }
            updates.phone = this.encryptionService.encrypt(phone);
        }

        if (Object.keys(updates).length === 0) throw new BadRequestError("No valid fields to update");

        user.set(updates);
        await user.save();
        return this.getMyProfile(user);
    }

    async getUserProfile(viewer: IUser, targetId: string) {
        const id = this.parseObjectId(targetId);
        if (id.equals(viewer._id)) return this.getMyProfile(viewer);

        const target = await this.findActiveUser(
            id,
            "firstName lastName profilePicture coverPicture gender isPrivate isEmailVerified"
        );
        const [followStatus, counts] = await Promise.all([this.getFollowState(viewer._id, id), this.getCounts(id)]);

        const profile = { ...this.toPublicUser(target as unknown as LeanUser), ...counts, followStatus };

        if (target.isPrivate && followStatus !== "following") return profile;

        return { ...profile, firstName: target.firstName, lastName: target.lastName, coverPicture: target.coverPicture, gender: target.gender };
    }

    // 2) Follow / Unfollow

    async follow(viewer: IUser, targetId: string) {
        const id = this.parseObjectId(targetId);
        if (id.equals(viewer._id)) throw new BadRequestError("You can't follow yourself");

        const target = await this.findActiveUser(id, "isPrivate isEmailVerified");

        const existing = await this.followRepository.findOneDocument({ follower: viewer._id, following: id });
        if (existing) throw new ConflictError("Already following or request already sent");

        const status = target.isPrivate ? followStatusEnum.PENDING : followStatusEnum.ACCEPTED;
        try {
            await this.followRepository.createDocument({ follower: viewer._id, following: id, status });
        } catch (error) {
            if ((error as { code?: number }).code === 11000) throw new ConflictError("Already following or request already sent");
            throw error;
        }

        return { followStatus: (status === followStatusEnum.ACCEPTED ? "following" : "requested") as FollowState };
    }

    async unfollow(viewer: IUser, targetId: string) {
        const id = this.parseObjectId(targetId);
        const result = await this.followRepository.deleteOneDocument({ follower: viewer._id, following: id });
        if (!result.deletedCount) throw new NotFoundError("You don't follow this user");
        return { followStatus: "none" as FollowState };
    }

    async getFollowRequests(user: IUser, query: ListQuery) {
        const { page, limit, skip } = this.parsePagination(query);
        const filter = { following: user._id, status: followStatusEnum.PENDING };

        const [rows, total] = await Promise.all([
            this.followRepository.findDocuments<FollowRow>({
                filter,
                sort: { createdAt: -1 },
                skip,
                limit,
                populate: { path: "follower", select: PUBLIC_USER_FIELDS },
            }),
            this.followRepository.countDocuments(filter),
        ]);

        return {
            requests: rows
                .filter((row) => row.follower)
                .map((row) => ({ requestId: row._id, user: this.toPublicUser(row.follower), requestedAt: row.createdAt })),
            page,
            limit,
            total,
        };
    }

    async respondToFollowRequest(user: IUser, requestId: string, action: "accept" | "reject") {
        const id = this.parseObjectId(requestId);
        const request = await this.followRepository.findOneDocument({
            _id: id,
            following: user._id,
            status: followStatusEnum.PENDING,
        });
        if (!request) throw new NotFoundError("Follow request not found");

        if (action === "accept") {
            request.status = followStatusEnum.ACCEPTED;
            await request.save();
            return { status: "accepted" as const };
        }

        await this.followRepository.deleteOneDocument({ _id: id });
        return { status: "rejected" as const };
    }

    // 3) Search & suggestions

    async searchUsers(viewer: IUser, query: SearchQuery) {
        const q = String(query.q ?? "").trim().toLowerCase();
        if (q.length < 2) throw new BadRequestError("Search query must be at least 2 characters");

        const { page, limit, skip } = this.parsePagination(query);

        const tokens = q.split(/\s+/).slice(0, 3).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        const filter = {
            _id: { $ne: viewer._id },
            isEmailVerified: true,
            $and: tokens.map((t) => ({ $or: [{ firstName: { $regex: `^${t}` } }, { lastName: { $regex: `^${t}` } }] })),
        };

        const [users, total] = await Promise.all([
            this.userRepository.findDocuments<LeanUser>({
                filter,
                projection: PUBLIC_USER_FIELDS,
                sort: { firstName: 1, lastName: 1, _id: 1 },
                skip,
                limit,
            }),
            this.userRepository.countDocuments(filter),
        ]);

        return { users: users.map((u) => this.toPublicUser(u)), page, limit, total };
    }

    async getSuggestions(viewer: IUser, query: ListQuery) {
        const { limit } = this.parsePagination(query);

        const myEdges = await this.followRepository.findDocuments<FollowEdge>({
            filter: { follower: viewer._id },
            projection: "following status",
            limit: 1000,
        });
        const excludeIds: Types.ObjectId[] = [viewer._id, ...myEdges.map((e) => e.following)];
        const followingIds = myEdges.filter((e) => e.status === followStatusEnum.ACCEPTED).map((e) => e.following);

        const mutuals = followingIds.length
            ? await this.followRepository.aggregateDocuments<{ _id: Types.ObjectId; mutualCount: number }>([
                  {
                      $match: {
                          follower: { $in: followingIds },
                          following: { $nin: excludeIds },
                          status: followStatusEnum.ACCEPTED,
                      },
                  },
                  { $group: { _id: "$following", mutualCount: { $sum: 1 } } },
                  { $sort: { mutualCount: -1, _id: 1 } },
                  { $limit: limit },
              ])
            : [];

        const mutualById = new Map(mutuals.map((m) => [String(m._id), m.mutualCount]));
        const mutualIds = mutuals.map((m) => m._id);

        const byMutuals = mutualIds.length
            ? await this.userRepository.findDocuments<LeanUser>({
                  filter: { _id: { $in: mutualIds }, isEmailVerified: true },
                  projection: PUBLIC_USER_FIELDS,
                  limit: mutualIds.length,
              })
            : [];
        byMutuals.sort((a, b) => (mutualById.get(String(b._id)) ?? 0) - (mutualById.get(String(a._id)) ?? 0));

        const fallback =
            byMutuals.length < limit
                ? await this.userRepository.findDocuments<LeanUser>({
                      filter: { _id: { $nin: [...excludeIds, ...mutualIds] }, isEmailVerified: true },
                      projection: PUBLIC_USER_FIELDS,
                      sort: { _id: -1 },
                      limit: limit - byMutuals.length,
                  })
                : [];

        return {
            suggestions: [
                ...byMutuals.map((u) => ({ ...this.toPublicUser(u), mutualFollowers: mutualById.get(String(u._id)) ?? 0 })),
                ...fallback.map((u) => ({ ...this.toPublicUser(u), mutualFollowers: 0 })),
            ],
        };
    }

    // 4) Privacy control

    async updatePrivacy(user: IUser, isPrivate: unknown) {
        if (typeof isPrivate !== "boolean") throw new BadRequestError("isPrivate must be a boolean");

        user.isPrivate = isPrivate;
        await user.save();

        let approvedRequests = 0;
        if (!isPrivate) {
            const result = await this.followRepository.updateManyDocuments(
                { following: user._id, status: followStatusEnum.PENDING },
                { status: followStatusEnum.ACCEPTED }
            );
            approvedRequests = result.modifiedCount;
        }

        return { isPrivate, approvedRequests };
    }
}

export default new UserService();