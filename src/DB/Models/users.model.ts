import mongoose from "mongoose";
import { IUser } from "../../Utils/types/user.types";
import { genderEnum, providerEnum } from "../../Utils/enums/user.enum";

const userSchema = new mongoose.Schema<IUser>({
    firstName: { type: String, required: true , trim: true, lowercase: true , maxlength: 50 , minlength: [2, "First name must be at least 2 characters long"] },
    lastName: { type: String, required: true , trim: true, lowercase: true , maxlength: 50 , minlength: [2, "Last name must be at least 2 characters long"] },
    email: { type: String, required: true, unique: true },
  password: {
    type: String,
    required: function (this: IUser) {
      return this.provider === providerEnum.SYSTEM;
    },
  },
    gender: {type: Number, enum: [genderEnum.MALE, genderEnum.FEMALE], default: genderEnum.MALE},
    role: { type: Number},
    phone: { type: String },
    age: { type: Number, min: 18, max: 100 },
    isEmailVerified: { type: Boolean, default: false },
    profilePicture: { type: String },
    coverPicture: { type: [String] },
    provider: { type: Number, enum: [providerEnum.SYSTEM, providerEnum.GOOGLE], default: providerEnum.SYSTEM },
    googleSub: { type: String },

    isPrivate: { type: Boolean, default: false },
  },
  {
    virtuals: {
      userName: {
        get(this: IUser) {
          return `${this.firstName} ${this.lastName}`;
        },
      },
    },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    timestamps: true,
  }
);


userSchema.index({ firstName: 1 });
userSchema.index({ lastName: 1 });

export const UserModel = mongoose.model<IUser>("User", userSchema);