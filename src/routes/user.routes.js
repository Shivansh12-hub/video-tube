import { Router } from "express"
import {
    resisterUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeOldPassword,
    getCurrentUser,
    updateUser,
    updateAvatar,
    updateCoverImage,
    getWatchHistory,
    getUserChannelProfile,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
router.route("/resister").post(upload.fields([  // upload.fields middleware hai yha pe      //fields ka use  karke ham mulitiple file ko imput me le re hai
    {
        name: "avatar",
        maxcount:1
    },
    {
        name: "coverimage",
        maxcount:1
    } 
]), resisterUser);


router.route("/login").post(upload.none(), loginUser);

// secured routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/change-password").post(verifyJWT, changeOldPassword);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/update-account").patch(verifyJWT, updateUser);
router.route("/update-avatar").patch(verifyJWT, upload.single("avatar"), updateAvatar);
router.route("/update-coverimage").patch(verifyJWT,upload.single("coverimage"),  updateCoverImage);
router.route("/c/:username").get(verifyJWT, getUserChannelProfile);
router.route("/history").get(verifyJWT, getWatchHistory);
export default router;