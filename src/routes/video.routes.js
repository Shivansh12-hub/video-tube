import Router from "express"
import { upload } from "../middlewares/multer.js";
import {
    getVideoById,
    publishAVideo,
    updateVideoDetails,
    deleteVideo,
    toggelPublishStatus
} from "../controllers/video.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/publish-video").post(verifyJWT, upload.fields([
    {
        name: "videoFile",
        maxCount:1
    },
    {
        name: "thumbnail",
        maxCount:1
    }
])
    , publishAVideo);

router.route("/toggle-publish-status:videoId").patch(verifyJWT, toggelPublishStatus);

router.route("/:videoId")
    .get(verifyJWT, getVideoById)
    .patch(verifyJWT, upload.fields([{
        name: "newThumbnail",
        maxCountount: 1
    }]), updateVideoDetails)
    .delete(verifyJWT, deleteVideo);

export default router