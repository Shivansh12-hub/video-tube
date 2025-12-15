import Router from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.js";
import {
    addVideoToPlayList,
    createPlayList,
    deletePlaylist,
    getPlayListById,
    getUserPlayList,
    removeVideoFromPlayList,
    updatePlaylist
} from "../controllers/playlist.controller.js";
const router = Router();

router.use(verifyJWT);

router.route("/create-playlist").post(upload.none(), createPlayList);

router.route("/user-playlist/:userId").get(getUserPlayList);
router.route("/:playlistId")
    .delete(deletePlaylist);
router.route("/:playListId").patch(upload.none(), updatePlaylist);
router.route("/:playListId").get(getPlayListById);
    
router.route("/add/:videoId/:playListId").post(addVideoToPlayList);

router.route("/remove/:videoId/:playListId").patch(removeVideoFromPlayList);    


export default router