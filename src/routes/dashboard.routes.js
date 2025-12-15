import Router from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    getChannelStats,
    getChannelVideo
 } from "../controllers/dashboard.controller.js";

const router = Router();

router.use(verifyJWT)
router.route("/channel-video").get(getChannelVideo);    
router.route("/channel-stats").get(getChannelStats)

export default router;