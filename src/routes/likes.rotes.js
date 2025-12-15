import Router from "express"
import {
    likedVideo,
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike
}
    from "../controllers/like.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(verifyJWT);
router.route("/liked-video").get(likedVideo);
router.route("/toggle-video-like/:videoId").post(toggleVideoLike);
router.route("/toggle-tweet-like/:tweetId").post(toggleTweetLike);
router.route("/toggle-comment-like/:commentId").post(toggleCommentLike);


export default router;