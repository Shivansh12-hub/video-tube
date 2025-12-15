import mongoose from "mongoose";
import { Likes } from "../models/like.model.js"
import { Tweet } from "../models/tweets.models.js";
import { User } from "../models/user.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponce } from "../utils/ApiRes.js";
import { asyncHandler } from "../utils/asyncHandler.js"


const likedVideo = asyncHandler(async (req, res) => {
    const user = req.user._id
    console.log(user)
    if (!user) {
        throw new ApiError(401, "can't able to fetch video detail ");
    }
    const pages = parseInt(req.query.pages) || 1;
    const limits = parseInt(req.query.limits) || 10;
    const skip = (pages - 1) * limits;

    const allLikes = await Likes.find({ owner: user,video:{$exists:true} })
        .limit(limits)
        .skip(skip)
        .lean();
    
    const videoLikes = allLikes.map(like => like.video);

    return res
        .status(200)
        .json(new ApiResponce(200, { allLikes,videoLikes},"all liked video fetched"))

})


const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params;
    const user = await User.findById(req.user._id);

    if (!videoId) {
        throw new ApiError(408,"can't able to get the videoId ")
    }

    const videoObjectId = new mongoose.Types.ObjectId(videoId);

    const videoLike = await Likes.findOne({ owner: user._id, video: videoObjectId });

    let result;
    let message;

    if (videoLike) {
        result = null;
        await Likes.findByIdAndDelete(videoLike._id);
         message = "unlike successful"
    }
    else {
         result = await Likes.create({
            owner: user._id,
            video:videoObjectId
        })
         message="like successful"
    }

    return res
        .status(202)
        .json(new ApiResponce(202,{ result },message ));

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params;
    const user = await User.findById(req.user._id);

    if (!tweetId) {
        throw new ApiError(408,"can't able to get the tweetId ")
    }

    const tweetObjectId = new mongoose.Types.ObjectId(tweetId)
    console.log(tweetObjectId)
    const tweetLike = await Likes.findOne({ owner: user._id, tweet: tweetObjectId });

    let result;
    let message;
    console.log(tweetLike);

    if (tweetLike) {
        result = null;
        await Likes.findByIdAndDelete(tweetLike._id);
         message = "unlike successful"
    }
    else {
         result = await Likes.create({
            owner: user._id,
            tweet: tweetObjectId
        })
         message="like successful"
    }

    return res
        .status(207)
        .json(new ApiResponce(207,{ result },message ));
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params;
    const user = await User.findById(req.user._id);

    if (!commentId) {
        throw new ApiError(400, "can't able to get the commentId ");
    }
    const commentLike = await Likes.findOne({ owner: user._id, comment: commentId });

    let result;
    let message;

    if (commentLike) {
        result = null;
        await Likes.findByIdAndDelete(commentLike._id);
         message = "unlike successful"
    }
    else {
         result = await Likes.create({
            owner: user._id,
            comment: commentId
        })
         message="like successful"
    }

    return res
        .status(207)
        .json(new ApiResponce(207,{ result }, message));
})


export {
    likedVideo,
    toggleVideoLike,
    toggleTweetLike,
    toggleCommentLike
}