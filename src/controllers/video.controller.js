import { Video } from "../models/video.model.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import {User} from "../models/user.model.js"
import { ApiError } from "../utils/apiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponce } from "../utils/ApiRes.js";
import { deleteFileFromCloudinary } from "../utils/cloudnaryDelete.js";



const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body;
    if (!title || !description ) {
        throw new ApiError(402, "all feilds are required");
    }
    const user = await User.findById(req.user._id);
    if (!user) {
        throw new ApiError(405,"get the user details")
    }
    const localVideoPath = req.files?.videoFile[0].path;
    const localThumbnailPath = req.files?.thumbnail[0].path;

    const uploadedVideo = await uploadOnCloudinary(localVideoPath);
    const videoPath = uploadedVideo.url;
    const uploadThumbnail = await uploadOnCloudinary(localThumbnailPath);
    const thumbnailPath = uploadThumbnail.url;
    
    if (!uploadedVideo) {
        throw new ApiError(403, "video uploading failed");
    }
    if (!uploadThumbnail) {
        throw new ApiError(203,"thumbnail uploading failed ")
    }
    console.log(uploadedVideo);
    console.log(uploadThumbnail)
    const savedVideo = await Video.create({
        owner:user._id,
        title,
        description,
        videoFile: videoPath,
        videoPublicId:uploadedVideo.public_id,
        thumbnail: uploadThumbnail.url,
        thumbnailPublicId:uploadThumbnail.public_id
    })

    return res
        .status(200)
        .json(new ApiResponce(200, { videoPath,thumbnailPath }, "Video file uploaded successfully"));

})

const getVideoById = asyncHandler(async (req, res) => {
    const {videoId} = req.params;
    if (!videoId) {
        throw new ApiError(401, "piease provide a Id");
    }
    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(400, "povided Is is invalid ");
    }
    console.log(video);
    const requiredVideo = video.videoFile;
    return res
        .status(202)
        .json(new ApiResponce(202, requiredVideo, "required vedio file is send"));
});


// const updateVideo = asyncHandler(async (req, res) => {
//     const updatedVideoLocalPath = req.file.path;
//     if (!updatedVideoLocalPath) {
//         throw new ApiError(403, "please provide a vedio to update");
//     }
//     const updatedVideo = await uploadOnCloudinary(updatedVideoLocalPath)
//     if (!updatedVideo.url) {
//         throw new ApiError(402, "vedio file is not uploaded to the cloudinaray");
//     }
//     const video = await Video.findByIdAndUpdate(req.user._id, {
//         $set: {
//             videoFile: updatedVideo.url
//         }
//     },
//         {
//             new: true
//         }
//     );

//     return res
//         .status(203)
//         .json(new ApiResponce(203, video, "video file is updated successfully"));
// });

const updateVideoDetails = asyncHandler(async (req, res) => {
    const {videoId} = req.params;
    const { newDescription, newTitle } = req.body;
    if (!(newDescription || newTitle)) {
        throw new ApiError(401, "provide a value to update")
    }
    if (!videoId) {
        throw new ApiError(408, "provide a videoId");
    }
    const video = await Video.findByIdAndUpdate(videoId, {
        $set: {
            description: newDescription,
            title: newTitle
        }
    }, {
        new: true
    }
    )

    return res
        .status(201)
        .json(new ApiResponce(201, video, "video element has been successfully updated"))
});

const deleteVideo = asyncHandler(async(req, res) => {
    const {videoId} = req.params;
    if (!videoId) {
        throw new ApiError(404, "cannot get the vedioId");
    }

    const video = Video.findById(videoId);
    const deletedVideo = await deleteFileFromCloudinary(video.videoPublicId);
    const deletedThumbnail = await deleteFileFromCloudinary(video.thumbnailPublicId);
    const videoDelete = await Video.findByIdAndDelete(videoId);
    if (!video) {
        throw new ApiError(400,"failed to find the video to delete")
    }
    return res.status(200)
        .json(new ApiResponce(200, { deletedVideo,deletedThumbnail,videoDelete }, "video details deleted successfully"));
})

const toggelPublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    
    const video = await Video.findById(videoId);
    const isPublished = video.isPublished
    video.isPublished = !isPublished

    await video.save({
        validateBeforeSave : false
    })

    return res
        .status(200)
        .json(new ApiResponce(200, {}, "Publish Status updated successfully"));
})

export {
    publishAVideo,
    deleteVideo,
    toggelPublishStatus,
    updateVideoDetails,
    getVideoById
}