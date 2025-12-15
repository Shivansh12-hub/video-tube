import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Subcription } from "../models/subscription.models.js";
import { ApiResponce } from "../utils/ApiRes.js";



const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    console.log(channelId)
    if (!channelId) {
        throw new ApiError(400, "provide a channel id ");
    }
    const subscription = await Subcription.findOne({
        channel: channelId,
        subscriber: req.user._id
     });

    let result;
    let message;
    if (subscription) {
        result = null;
        await Subcription.findByIdAndDelete(subscription._id);
        message= "unsubscribed"
    }   
    else {
        result = await Subcription.create({
            subscriber: req.user._id,
            channel : channelId
        });
        message="subscribed"
    }

    return res
        .status(200)
    .json(new ApiResponce(200,{result},message))
})

const getChannelSubscriber = asyncHandler(async (req, res) => {
    const {channelId} = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    if (!channelId) {
        throw new ApiError(400, "provide a channel id");
    }
    const skip = (page - 1) * limit;
    const subscriber = await Subcription.find({ channel: channelId })
        .skip(skip)
        .limit(limit)
        .lean();
    const totalSubscribers = await Subcription.countDocuments({ channel: channelId })

    return res
        .status(200)
        .json(new ApiResponce(200, { subscriber, totalSubscribers }, "channel details fetched successfully"));
})

const getSubscribedChannel = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    if (!subscriberId) {
        throw new ApiError(400, "provide a subscriber id");
    }
    const skip = (page - 1) * limit;

    const channels = await Subcription.find({ subscriber: subscriberId })
        .limit(limit)
        .skip(skip)
        .lean();
    
    const totalSubscribedChannel = await Subcription.countDocuments({ subscriber: subscriberId });
    console.log(channels, totalSubscribedChannel)

    return res
        .status(200)
        .json(new ApiResponce(200, { channels, totalSubscribedChannel }, "successfully fetched subscriber"));

})

export {
    getChannelSubscriber,
    getSubscribedChannel,
    toggleSubscription
}