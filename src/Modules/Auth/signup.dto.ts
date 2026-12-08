import { genderEnum } from "../../Utils/enums/user.enum";

export interface SignupDto {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
    age: number;
    gender: genderEnum;
}