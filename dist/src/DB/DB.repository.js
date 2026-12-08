"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = exports.BaseRepository = void 0;
const mongoose_1 = require("mongoose");
const users_model_1 = require("../DB/Models/users.model");
class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    createDocument(data) {
        return this.model.create(data);
    }
    findOneDocument(filter) {
        return this.model.findOne(filter).exec();
    }
    findByIdDocument({ id, projection }) {
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            throw new Error("Invalid Id");
        }
        return this.model.findById(id, projection || {});
    }
}
exports.BaseRepository = BaseRepository;
class UserRepository extends BaseRepository {
    constructor() {
        super(users_model_1.UserModel);
    }
}
exports.UserRepository = UserRepository;
