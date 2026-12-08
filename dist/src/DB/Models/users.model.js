"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_1 = require("../../Utils/enums/user.enum");
const userSchema = new mongoose_1.default.Schema({
    firstName: { type: String, required: true, trim: true, lowercase: true, maxlength: 50, minlength: [2, "First name must be at least 2 characters long"] },
    lastName: { type: String, required: true, trim: true, lowercase: true, maxlength: 50, minlength: [2, "Last name must be at least 2 characters long"] },
    email: { type: String, required: true, unique: true },
    password: {
        type: String,
        required: function () {
            return this.provider === user_enum_1.providerEnum.SYSTEM;
        },
    },
    gender: { type: Number, enum: [user_enum_1.genderEnum.MALE, user_enum_1.genderEnum.FEMALE], default: user_enum_1.genderEnum.MALE },
    role: { type: Number },
    phone: { type: String },
    age: { type: Number, min: 18, max: 100 },
    isEmailVerified: { type: Boolean, default: false },
    profilePicture: { type: String },
    coverPicture: { type: [String] },
    provider: { type: Number, enum: [user_enum_1.providerEnum.SYSTEM, user_enum_1.providerEnum.GOOGLE], default: user_enum_1.providerEnum.SYSTEM },
    googleSub: { type: String },
}, {
    virtuals: {
        userName: {
            get() {
                return `${this.firstName} ${this.lastName}`;
            },
        },
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    timestamps: true,
});
exports.UserModel = mongoose_1.default.model("User", userSchema);
