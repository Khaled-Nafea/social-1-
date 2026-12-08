import { Router, Request, Response } from "express";
import userService from "./user.service.js";
import { authentication } from "../../Middleware/authentication.middleware.js";
import { responseFormater } from "../../Middleware/response_formater_middleware.js";

const router = Router();


router.use(authentication);


router.get("/me", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Profile fetched successfully", data: await userService.getMyProfile(req.user!) };
}));

router.patch("/me", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Profile updated successfully", data: await userService.updateProfile(req.user!, req.body) };
}));


router.patch("/me/privacy", responseFormater(async (req: Request, _res: Response) => {
    const result = await userService.updatePrivacy(req.user!, req.body?.isPrivate);
    return { message: result.isPrivate ? "Account is now private" : "Account is now public", data: result };
}));

router.get("/me/follow-requests", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Follow requests fetched successfully", data: await userService.getFollowRequests(req.user!, req.query) };
}));

router.patch("/follow-requests/:requestId/accept", responseFormater(async (req: Request, _res: Response) => {
    const result = await userService.respondToFollowRequest(req.user!, req.params.requestId as string, "accept");
    return { message: "Follow request accepted", data: result };
}));

router.delete("/follow-requests/:requestId", responseFormater(async (req: Request, _res: Response) => {
    const result = await userService.respondToFollowRequest(req.user!, req.params.requestId as string, "reject");
    return { message: "Follow request rejected", data: result };
}));


router.get("/search", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Users fetched successfully", data: await userService.searchUsers(req.user!, req.query) };
}));

router.get("/suggestions", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Suggestions fetched successfully", data: await userService.getSuggestions(req.user!, req.query) };
}));

router.get("/:id", responseFormater(async (req: Request, _res: Response) => {
    return { message: "User fetched successfully", data: await userService.getUserProfile(req.user!, req.params.id as string) };
}));

router.post("/:id/follow", responseFormater(async (req: Request, _res: Response) => {
    const result = await userService.follow(req.user!, req.params.id as string);
    return {
        message: result.followStatus === "following" ? "You are now following this user" : "Follow request sent",
        data: result,
    };
}));

router.delete("/:id/follow", responseFormater(async (req: Request, _res: Response) => {
    return { message: "Unfollowed successfully", data: await userService.unfollow(req.user!, req.params.id as string) };
}));

export default router;