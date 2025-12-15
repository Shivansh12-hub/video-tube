import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponce } from "../utils/ApiRes.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();
    user.refreshToken = refreshToken;
    await user.save({
      validateBeforeSave: false,
    });
    return { accessToken, refreshToken };
  } catch {
    throw new ApiError(403, "something went wrong while generating the token ");
  }
};

const resisterUser = asyncHandler(async (req, res) => {
  // get data from frontend body
  // check for the validation of the data
  // check for the avatar and the images
  // upload them to the cloudinary
  // get the url of the file from the cloudinary
  // create the user object to store the data in the database base
  // remove the password and the access tokens from responce
  // check for the usercreation
  // return res

  const { username, fullName, email, password } = req.body;
  // console.log(req.body);
  // console.log("email", email);
  // console.log("username", username);

  if (
    [fullName, email, password, username].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(400, "All field are required");
  }

  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (existedUser) {
    throw new ApiError(409, "user already exist");
  }

  const avatarLocalPath = req.files?.avatar[0]?.path;
  // const coverimageLocalPath = req.files?.coverimage[0]?.path;
  let coverImageLocalPath;
  if (
    req.files &&
    Array.isArray(req.files.coverimage) &&
    req.files.coverimage.length() > 0
  ) {
    coverImageLocalPath = req.files?.coverimage[0].path;
  }

  console.log(req.files);
  if (!avatarLocalPath) {
    throw new ApiError(402, "Avatar file is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);

  const coverimage = await uploadOnCloudinary(coverImageLocalPath);

  if (!avatar) {
    throw new ApiError(402, "Avatar file is not uplopaded on cloudinary");
  }

  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverimage: coverimage?.url || "",
    email,
    username: username.toLowerCase(),
    password,
  });
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while resistering the user ");
  }
  return res
    .status(200)
    .json(new ApiResponce(200, createdUser, "User resistration"));
});

const loginUser = asyncHandler(async (req, res) => {
  // req body -> data
  // check username and password
  // find the user
  // verify password
  // access and refresh token
  // send cookie

  const { email, username, password } = req.body;
  if (!(email || username) || !password) {
    throw new ApiError(400, "all fields required ");
  }

  const user = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (!user) {
    throw new ApiError(405, "user does not exist please resister frist");
  }

  const verifyPass = await user.isPasswordCorrect(password);
  if (!verifyPass) {
    throw new ApiError(404, "password didn't match");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  user.refreshToken = refreshToken;

  await user.save({
    validateBeforeSave: false,
  });

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  // generating cookie

  const option = {
    httpOnly: true,
    secure: false,
  };

  return res
    .status(202)
    .cookie("refreshToken", refreshToken, option)
    .cookie("accessToken", accessToken, option)
    .json(
      new ApiResponce(
        203,
        {
          accessToken,
          refreshToken,
          loggedInUser,
        },
        "user loggged in successfuly"
      )
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    }
  );

  const options = {
    httpOnly: true,
    secure: false,
  };
  return res
    .status(202)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponce(202, {}, "UserLogged out successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    (await req.cookies.refreshToken) || req.body.refreshToken;
  if (!incomingRefreshToken) {
    throw new ApiError(401, "unauthorised request");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
    const user = await User.findById(decodedToken?._id);
    // console.log(user);
    // console.log(incomingRefreshToken);
    // console.log(user.refreshToken);
    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }
    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(402, "Refresh token is expired or used");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );
    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        new ApiResponce(
          200,
          { accessToken, refreshToken: refreshToken },
          "AccessToken refreshed successfully "
        )
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

const changeOldPassword = asyncHandler(async (req, res) => {
    // console.log(req.body);
    const { oldPassword, newPassword } = req.body;
    

  const user = await User.findById(req.user?._id);
  const isPasswordCorrect = user.isPasswordCorrect(oldPassword);
  if (!isPasswordCorrect) {
    throw new ApiError(
      402,
      "Provided old password is incorrect, provide correct password "
    );
  }
    user.password = newPassword;
    // console.log(user.password);
  await user.save({
    validateBeforeSave: false,
  });
    
  return res
    .status(201)
    .json(new ApiResponce(201, {}, "Password changed Successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  const currentUser = await User.findById(req.user?._id);
  if (!currentUser) {
    throw new ApiError(402, "Login frist ");
  }
  return res.status(203).json(new ApiResponce(202, req.user, "current user fetched "));
});

const updateUser = asyncHandler(async (req, res) => {
  const { newUsername, newFullName } = req.body;
  if (!(newUsername || newFullName)) {
    throw new ApiError(403, "Field is required ");
  }
  const user = await User.findByIdAndUpdate(
    req.body?._id,
    {
      $set: {
        fullName: newFullName,
        username: newUsername,
      },
    },
    { new: true }
  ).select("-password");

  // await User.save({
  //     validateBeforeSave: false       // ye nhi use kiya avi hamne isse user use kiya tha changePassword me but yha me hm mongoose ki property use karre hai "" $ "" -> iise accesss hoti hai upar dekh le ex->"$set"
  // })

  return res
    .status(201)
    .json(new ApiResponce(201, {}, "User updated Successfuly"))
});

const updateAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file.path;
        console.log("avatar local path", avatarLocalPath);

  if (!avatarLocalPath) {
    throw new ApiError(405, "Please provide a avatar");
  }

  const updatedAvatar = await uploadOnCloudinary(avatarLocalPath);
  if (!updatedAvatar.url) {
    throw new ApiError(406, "Failed to update path");
  }
    console.log(updatedAvatar); 
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        avatar: updatedAvatar.url,
      },
    },
    {
      new: true,
    }
  ).select("-password");

  return res
    .status(200)
    .json(new ApiResponce(200, {}, "Avatar Updated Successfully"));
});





const updateCoverImage = asyncHandler(async (req, res) => {
    const coverImageLocalPath = req.file.path;
        console.log("coverimage local path", coverImageLocalPath);

  if (!coverImageLocalPath) {
    throw new ApiError(405, "Please provide a coverimage");
    };

  const updatedCoverImage = await uploadOnCloudinary(coverImageLocalPath);
  if (!updatedCoverImage.url) {
    throw new ApiError(406, "Failed to update path");
  }
    console.log(updatedCoverImage); 
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        avatar: updatedCoverImage.url,
      },
    },
    {
      new: true,
    }
  ).select("-password");

  return res
    .status(200)
    .json(new ApiResponce(200, {}, "coverImage Updated Successfully"));
});





// const updateCoverImage = asyncHandler(async (req, res) => {
//     const coverImageLocalPath = req.file?.coverimage[0].path;
//     console.log(coverImageLocalPath)
//   if (!coverImageLocalPath) {
//     throw new ApiError(405, "Please provide a coverImage");
//   }

//   const updatedCoverImage = await uploadOnCloudinary(coverImageLocalPath);
//   if (!updatedCoverImage.url) {
//     throw new ApiError(406, "Failed to update cover image path");
//   }

//   const user = await User.findByIdAndUpdate(
//     req.user?._id,
//     {
//       $set: {
//         coverimage: updatedCoverImage.url,
//       },
//     },
//     {
//       new: true,
//     }
//   ).select("-password");

//   return res
//     .status(202)
//     .json(new ApiResponce(202, {}, "CoverImage updated successfully"));
// });

const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;
  if (!username?.trim()) {
    throw new ApiError(400, "username is missing");
  }
  const channel = await User.aggregate([
    {
      $match: {
        username: username?.toLowerCase(),
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },

    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: "$subscribers",
        },
        channelSubscribedToCount: {
          $size: "$subscribedTo",
        },
        isSubscribed: {
          $cond: {
            if: { $in: [req.user?._id, "$subscribers.subscriber"] },
            then: true,
            else: false,
          },
        },
      },
    },

    {
      $project: {
        fullName: 1,
        username: 1,
        subscribersCount: 1,
        channelSubscribedToCount: 1,
        isSubscribed: 1,
        coverimage: 1,
        avatar: 1,
      },
    },
  ]);

  if (!channel?.length) {
    throw new ApiError(404, "channel does not exist ");
  }
  return res
    .status(200)
    .json(new ApiResponce(200, channel[0], "User channel profile fetched"));
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id), // ye karna pda kyuki hme id verify karni thi or jab ham directly id lete req.user._id ka use karke toh ham use directy compare nhi kra saktw hai toh hme ye new mongoose vla methord use karna padega
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    username: 1,
                    fullName: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiResponce(
        200,
        user[0].watchHistory,
        "Watch history fetched successfully "
      )
    );
});

export {
  resisterUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeOldPassword,
  getCurrentUser,
  updateUser,
  updateAvatar,
  updateCoverImage,
  getUserChannelProfile,
  getWatchHistory,
};
