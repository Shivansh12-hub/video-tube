import { Playlist } from "../models/playlist.model.js"
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponce } from "../utils/ApiRes.js";
import { asyncHandler } from "../utils/asyncHandler.js"


const createPlayList = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    if (!name || !description) {
        throw new ApiError (400,"provide name and description of playlist")
    }

    const playList = await Playlist.create({
        name: name,
        description: description,
        owner:req.user._id
    })

    return res
        .status(200)
        .json(new ApiResponce((200, { playList }, "playlist created successfully")));
    

});

const getUserPlayList = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    
    if (!userId) {
        throw new ApiError(400, "provide a userId as params ");
    }

    const playList = await Playlist.find({ owner: userId });

    if (!playList) {
        return res.status(202), json(new ApiResponce(202, {}, "no playlist found"));
    }
    return res
        .status(200).
        json(new ApiResponce(200, { playList }, "User playlist fetched successfully"));

});

const getPlayListById = asyncHandler(async (req, res) => {
    const {playListId} = req.params;
    if (!playListId) {
        throw new ApiError(404, "please provide a playlist id as params");
    }
    const playList = await Playlist.find({ id_: playListId });

    if (!playList) {
        return res.status(202).json( new ApiResponce(202, {}, "no playlist found on provided id"));
    }

    return res
        .status(200)
        .json(new ApiResponce(200, { playList }, "successfully fetched the playlist with playlist id"));
});


const addVideoToPlayList = asyncHandler(async (req, res) => {
    const { videoId,playListId } = req.params

    if (!videoId) {
        throw new ApiError(402, "provide a video id a params");
    }
    if (!playListId) {
        const { name, description } = req.body;
        const videoAddedToPlayList = await Playlist.create({
            owner: req.user._id,
            name: name,
            description: description,
            video:videoId
        },
            {
            new:true
        })
        return res
            .status(200, { videoAddedToPlayList }, "playlist crated and videoSaved successfully");
    }

    const playlist = await Playlist.findByIdAndUpdate(playListId, {
        $addToSet:{video:videoId}
    });

    if (!playlist) {
        throw new ApiError(404, "provided playlist id didn't match with anyone");
    }

    return res
        .status(200)
        .json(new ApiResponce(200, { playlist }, "video added to the playlist successfully"));
    
})

const removeVideoFromPlayList = asyncHandler(async (req, res) => {
const {videoId,playListId} = req.params;
    

    if (!videoId || !playListId) {
        throw new ApiError(404,"able able to fetch params")
    }
    const playlist = await Playlist.findByIdAndUpdate({
        owner: req.user._id,
        _id:playListId
    }, {
        $pull:{video:videoId}
    }, {
        new:true
    });

    if (!playlist) {
        throw new ApiError(400, "playlist not found");
    }
    return res
        .status(400)
        .json(new ApiResponce(200, { playlist }, "video successfully removed from the playlist"));
})

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    if (!playlistId) {
        throw new ApiError(400, "please provide a playlist id");
    }

    const deletePlaylist = await Playlist.findByIdAndDelete(playlistId);

    return res
        .status(200)
        .json(new ApiResponce((200, { deletePlaylist }, "playlist deleted successfully")));

});

const updatePlaylist = asyncHandler(async (req, res) => {
    const { newName, newDescription } = req.body;
    const {playListId} = req.params;
    if (!playListId) {
        throw new ApiError(400, "please provide a playlist id as params");
    }
    const playlistUpdate = await Playlist.findByIdAndUpdate(playListId, {
        name: newName,
        description: newDescription
    });

    return res
        .status(200)
        .json(new ApiResponce(200, { playlistUpdate }, "playList updated successfully"));
});

export {
    createPlayList,
    addVideoToPlayList,
    getPlayListById,
    getUserPlayList,
    removeVideoFromPlayList,        
    deletePlaylist,
    updatePlaylist
}