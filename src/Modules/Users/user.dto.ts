import { genderEnum } from "../../Utils/enums/user.enum.js";

export interface UpdateProfileDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    age?: number;
    gender?: genderEnum;
}