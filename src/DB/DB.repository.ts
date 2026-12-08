import { isValidObjectId, Model, PipelineStage, ProjectionType, Types, UpdateQuery } from "mongoose";
import { UserModel } from "../DB/Models/users.model";
import { FollowModel, IFollow } from "../DB/Models/follow.model";
import { IUser } from "../Utils/types/user.types";

type Filter = Record<string, any>;

interface FindOptions<TDocument> {
    filter?: Filter;
    projection?: ProjectionType<TDocument>;
    sort?: Record<string, 1 | -1>;
    skip?: number;
    limit?: number;
    populate?: { path: string; select?: string };
}

export abstract class BaseRepository<TDocument> {
    constructor(protected model: Model<TDocument>) {}

    createDocument(data: Partial<TDocument>): Promise<TDocument> {
        return this.model.create(data);
    }

    findOneDocument(filter: Filter): Promise<TDocument | null> {
        return this.model.findOne(filter).exec();
    }

    findByIdDocument({ id, projection }: { id: Types.ObjectId; projection?: ProjectionType<TDocument> }): Promise<TDocument | null> {
        if (!isValidObjectId(id)) {
           throw new Error("Invalid Id");
        }
        return this.model.findById(id, projection || {});
    }

    async findDocuments<R = TDocument>({
        filter = {},
        projection,
        sort = {},
        skip = 0,
        limit = 20,
        populate,
    }: FindOptions<TDocument>): Promise<R[]> {
        const query = this.model.find(filter, projection).sort(sort).skip(skip).limit(limit);
        if (populate) query.populate(populate);
        return query.lean<R[]>().exec();
    }

    countDocuments(filter: Filter): Promise<number> {
        return this.model.countDocuments(filter).exec();
    }

    updateManyDocuments(filter: Filter, update: UpdateQuery<TDocument>) {
        return this.model.updateMany(filter, update).exec();
    }

    deleteOneDocument(filter: Filter) {
        return this.model.deleteOne(filter).exec();
    }

    aggregateDocuments<R = any>(pipeline: PipelineStage[]): Promise<R[]> {
        return this.model.aggregate<R>(pipeline).exec();
    }
}

export class UserRepository extends BaseRepository<IUser> {
    constructor() {
        super(UserModel);
    }
}

export class FollowRepository extends BaseRepository<IFollow> {
    constructor() {
        super(FollowModel);
    }
}