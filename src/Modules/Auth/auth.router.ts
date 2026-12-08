import {Router, Request, Response} from "express";
import authService from "./auth.service.js";
import { responseFormater } from "../../Middleware/response_formater_middleware.js";


const router = Router();

router.post('/signup', responseFormater(async (req:Request, res:Response) => {
        const user = await authService.signup(req.body);
        return {message: 'User created successfully', data: user};
}));

router.post(`/signin`, responseFormater(async (req:Request, res:Response) => {
    const user = await authService.signin(req.body);
    return {message: 'User logged in successfully', data: user};
}));

router.patch(`/verify-email`, responseFormater(async (req:Request, res:Response) => {
    const { email, otp } = req.body;
    const result = await authService.verifyEmail(email, otp);
    return {message: 'Email verified successfully', data: result};
}));

router.post('/refresh', responseFormater(async (req: Request, res: Response) => {
    const tokens = await authService.refresh(req.headers.authorization as string);
    return { message: 'Tokens refreshed', data: tokens };
}));

router.post('/logout', responseFormater(async (req: Request, res: Response) => {
    await authService.logout(req.headers.authorization as string);
    return { message: 'Logged out successfully' };
}));

router.patch('/forgot-password', responseFormater(async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body.email);
    return { message: 'OTP sent to your email', data: result };
}));

router.patch('/reset-password', responseFormater(async (req: Request, res: Response) => {
    const { email, otp, newPassword } = req.body;
    const result = await authService.resetPassword(email, otp, newPassword);
    return { message: 'Password reset successfully', data: result };
}));

export default router;
