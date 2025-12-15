import { Tweet } from "../models/tweets.models.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponce } from "../utils/ApiRes.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createTweet = asyncHandler(async (req, res) =>{
    const { content } = req.body;
    const user=req.user._id
    const userId = await User.findById(user);

    if (!content)
    {
        throw new ApiError(401, "provide a tweet");
    }
    if (!userId) {
        throw new ApiError(402, "unauthorised access");
    }
    
    const tweet = await Tweet.create({
        owner: user,
        content: content
    })

    if (!tweet) {
        throw new ApiError(200,"failed to create tweet")
    }
    
    return res
        .status(200)
        .json(new ApiResponce( 200, { tweet }, "tweet created successfully"));
    
})

const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params
    if (!tweetId) {
        throw new ApiError(401, "can't receive tweetId");
    }
    const tweet = await Tweet.findByIdAndDelete(tweetId);

    if (!tweet) {
        throw new ApiError(402, "can't able to delete the tweet");
    }

    return res
        .status(200)
        .json(new ApiResponce(200, { tweet }, "tweet deleted successfully"));

})

const updateTweet = asyncHandler(async (req, res) => {
    const { newContent } = req.body;
    const { tweetId } = req.params;
    if (!tweetId) {
        throw new ApiError(401, "can't able to fetch tweet id or invalid tweet id ");
    }
    if (!newContent) {
        throw new ApiError(402, "provide tweet to update ");
    }
    const tweet = await Tweet.findByIdAndUpdate(tweetId, {
        content: newContent
    }, {
        new:true
    })

    if (!tweet) {
        throw new ApiError(401, "failed to update tweet");
    }
    return res
        .status(200)
        .json(new ApiResponce(200, { tweet }, "tweet updated successfully"));
});

const getUserTweet = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;   // ye uss bande ki tweets hongi jo tweet karke baitha hoga hamari nhi
    const limit = parseInt(req.query.limit) || 10;

    if (!userId) {
        throw new ApiError(403, "wrong or userId isn't provided");
    }
    const skip = (page - 1) * limit;
    const allTweet = await Tweet.find({ owner: userId })
        .skip(skip)
        .limit(limit)
        .lean();
    
    const totalTweet = await Tweet.countDocuments({ owner: userId });

    return res
        .status(200)
        .json(new ApiResponce(200, { allTweet, totalTweet }, "tweet fetched successfully"));

})



export {
    getUserTweet,
    updateTweet,
    createTweet,
    deleteTweet
}