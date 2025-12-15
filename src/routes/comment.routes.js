import Router from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    addComment,
    deleteComment,
    getVideoComment,
    updateComment
} from "../controllers/comment.controller.js";
import { upload } from "../middlewares/multer.js";

const router = Router();


router.route("/:videoId")
    .post(verifyJWT, upload.none(), addComment)
    .get(verifyJWT, getVideoComment);



router.route("/:commentId")
    .delete(verifyJWT, deleteComment)
    .patch(verifyJWT, upload.none(), updateComment);

export default router