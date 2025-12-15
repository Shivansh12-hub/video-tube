import { asyncHandler } from "../utils/asyncHandler.js"
import { Video } from "../models/video.model.js"
import { Subcription } from "../models/subscription.models.js"
import { Likes } from "../models/like.model.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponce } from "../utils/ApiRes.js"
import {User} from "../models/user.model.js"
const getChannelStats = asyncHandler(async (req, res) => {

  const videos = await Video.find({ owner: req.user._id });

  const totalVideos = await Video.countDocuments({owner:req.user._id})

  const totalViews = videos.reduce((sum, video) => sum + video.views, 0);

  // const subscribers = await Subcription.find({ channel: req.user._id });
  const totalSubscribers = await Subcription.countDocuments({channel:req.user._id});


  const videoIds = videos.map(v => v._id);

  const totalLikes = await Likes.countDocuments({ video: { $in: videoIds } });
  // const totalLikes = await Likes.countDocuments({video:videoIds});

  return res.status(200).json(
    new ApiResponce(
      200,
      {
        totalVideos,
        totalViews,
        totalSubscribers,
        totalLikes,
      },
      "Channel stats fetched successfully"
    )
  );
});


const getChannelVideo = asyncHandler(async (req, res) => {
  
  const user = await User.findById(req.user._id );
  const video = await Video.find({owner:req.user._id}).sort({ created: -1 });
  // console.log(video);
  if (!video) {
    throw new ApiError(400, "video fetching failed");
  }
  return res
    .status(200)
    .json(new ApiResponce(200, { video } , "all video are fetched successfully"));
  
  
})


export {
  getChannelStats ,
  getChannelVideo
}