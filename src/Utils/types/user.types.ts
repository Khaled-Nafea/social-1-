import { Document } from 'mongoose';

import { genderEnum, providerEnum } from './../enums/user.enum';

export interface IUser extends Document {
    firstName: string;
    lastName: string;
    userName: string;
    email: string;
    password: string;
    gender: genderEnum;
    role: number;
    phone?: string;
    age?: number;
    isEmailVerified: boolean;
    profilePicture?: string;
    coverPicture?: string[];
    provider: providerEnum;
    googleSub?: string;
    isPrivate: boolean;
}
