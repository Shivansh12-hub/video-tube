import { User } from "../models/user.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponce } from "../utils/ApiRes.js";
import {Comment } from "../models/comment.model.js"


const addComment = asyncHandler(async (req, res) => {
    const { comment } = req.body;
    const { videoId } = req.params;
    const user = await User.findById(req.user._id);
    if (!comment) {
        throw new ApiError(404, "please provide a comment");
    }
    if (!videoId) {
        throw new ApiError(401, "please provide a videoId");
    }
    if (!user) {
            throw new ApiError(402, "owner id didn't fetched");
    }
    const publisher = user._id
    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(401, "videoId provided is wrong");
    }
    
    console.log(publisher);
    const savedCommet = await Comment.create({
        content: comment,
        video: video,
        owner: publisher
    })
    return res
        .status(200)
        .json(new ApiResponce(200, { savedCommet }, "Comment is saved successfully"));
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const comment = await Comment.findById(commentId)
    if (!comment) {
        throw new ApiError(401,"provided comment id didn't matched ")
    }
    if (!comment) {
        throw new ApiError(401,"failed to get comment")
    }
    const user = await User.findById(req.user._id);
    const deleted = await Comment.findByIdAndDelete(commentId);
    // console.log(deleted)
    return res
        .status(200)
        .json(new ApiResponce(200, { deleted }, "comment deleted successfully"));

})

const updateComment = asyncHandler(  async (req, res)=> {
    const { commentId } = req.params;
    console.log(commentId);
    if (!commentId) {
        throw new ApiError(401,"failed to get/ match comment id ")
    }
    const { updatedContent } = req.body;
    if (!updatedContent) {
        throw new ApiError(401,"please provide commnet to add")
    }
    const updatedComment = await Comment.findByIdAndUpdate(commentId, {
        $set: {
            content:updatedContent
        }
    },
    {
        new : true
        })
    return res
        .status(200)
    .json(new ApiResponce(200,{updatedComment},"comment is being updated"))
})

const getVideoComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const page = parseInt(req.query.pages) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get paginated comments
    const commentDetail = await Comment.find({ video: videoId })
        .skip(skip)
        .limit(limit)
        .lean();

    const totalComment = await Comment.countDocuments({ video: videoId });

    

    return res
        .status(200)
        .json(
            new ApiResponce(
                200,
                { comments: commentDetail, totalComment, page, limit },
                "Fetched comments successfully"
            )
        );
});


 export {
    getVideoComment,
    updateComment,
    deleteComment,
    addComment
}