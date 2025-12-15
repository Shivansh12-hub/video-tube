import Router from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    getChannelSubscriber,
    getSubscribedChannel,
    toggleSubscription
}
    from "../controllers/subscription.controller.js";

const route = Router();


route.use(verifyJWT);
route.route("/channel-subscriber/:channelId").get(getChannelSubscriber);
route.route("/subscribed-channel/:subscriberId").get(getSubscribedChannel);
route.route("/toggle-subscription/:channelId").post((toggleSubscription))


export default route                    