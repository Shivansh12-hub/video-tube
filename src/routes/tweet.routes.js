import Router from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    createTweet,
    deleteTweet,
    getUserTweet,
    updateTweet
}
    from "../controllers/tweet.controller.js";
import { upload } from "../middlewares/multer.js";

const router = Router();

router.use(verifyJWT);

router.route("/user-tweet").get(getUserTweet);
router.route("/update-tweet/:tweetId").patch(upload.none(),updateTweet);
router.route("/create-tweet").post(upload.none() ,createTweet);
router.route("/delete-tweet/:tweetId").delete(deleteTweet);

export default router