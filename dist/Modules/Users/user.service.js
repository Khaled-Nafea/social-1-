// import { deleteOne, findByID, findOneAndUpdate } from "../../DB/DB.repository.js";
// import { UserModel } from "../../DB/Models/users.model.js";
// import { roleEnum } from "../../Utils/enums/user.enum.js";
// import { forbidden, notFound } from "../../Utils/response/error.response.js";
// import successResponse from "../../Utils/response/success.response.js";
export {};
// export const getProfile = async (req, res) => {
//     successResponse(res, 200, req.user, "Profile retrieved successfully");
// };
// export const uploadProfile = async (req, res) => {
//     const user = await findByIDAndUpdate({ model: UserModel, id: req.user._id, 
//         update: { profilePicture: req.file.finalPath } });
//     successResponse(res, 200, user, "Profile uploaded successfully");
// };
// export const uploadMultiplePictures = async (req, res) => {
//     const user = await findByIDAndUpdate({ model: UserModel, id: req.user._id, 
//         update: { coverImages: req.files?.map(file => file.finalPath) || [] } });
//     successResponse(res, 200, user, "Pictures uploaded successfully");
// };
// export const freezeAccount = async (req, res) => {
//    const { userId } = req.params;
//    const targetUserId = userId || req.user._id;
//    if (targetUserId.toString() !== req.user._id.toString() && req.user.role !== roleEnum.ADMIN) {
//     throw forbidden("You are not authorized to freeze this account");
//    }
//    const user = await findOneAndUpdate({ model: UserModel, filter: { _id: targetUserId, freezedAt: {$exists: false} }, 
//     update: { freezedAt: new Date(), freezedBy: req.user._id, freezedByRole: req.user.role,
//          $unset: { restoredBy: true, restoredAt: true } } });
//     if (!user) throw notFound("User not found or already frozen");
//    successResponse(res, 200, user, "Account frozen successfully");
// };
// export const restoreAccount = async (req, res) => {
//     const { userId } = req.params;
//     const targetUserId = userId || req.user._id;
//     const user = await findByID({ model: UserModel, id: targetUserId });
//     if (!user || !user.freezedAt) throw notFound("User not found or not frozen");
//     if (user.freezedByRole === roleEnum.ADMIN) {
//        if (req.user.role !== roleEnum.ADMIN) {
//         throw forbidden("Only admin can restore admin-frozen accounts");
//        }
//     }else{
//       if (targetUserId.toString() !== req.user._id.toString() && req.user.role !== roleEnum.ADMIN) {
//         throw forbidden("You are not authorized to restore this user's account");
//       }
//     }
//     const restoredUser = await findOneAndUpdate({ model: UserModel, filter: { _id: targetUserId }, 
//         update: { restoredAt: new Date(), restoredBy: req.user._id, $unset: { freezedAt: true, freezedBy: true, freezedByRole: true } } });
//     successResponse(res, 200, restoredUser, "Account restored successfully");
// };
// export const hardDeleteAccount = async (req, res) => {
//     const { userId } = req.params;
//     const targetUserId = userId || req.user._id;
//     const result = await deleteOne({ model: UserModel, filter: { _id: targetUserId } });
//     if (!result.deletedCount) throw notFound("User not found");
//     successResponse(res, 200, null, "Account hard deleted successfully");
// };
