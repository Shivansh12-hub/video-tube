import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials:true
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// import routes // hehe malamal soniye
import userRoutes from './routes/user.routes.js'
import videoRoutes from "./routes/video.routes.js"
import healthCheck from "./routes/healthcheck.routes.js"
import commentRoute from "./routes/comment.routes.js"
import dashboardRoutes from "./routes/dashboard.routes.js"
import tweetRouter from "./routes/tweet.routes.js"
import likeRouter from "./routes/likes.rotes.js"
import subscriptionRoute from "./routes/subscription.route.js"
import playListRouter from "./routes/playlist.routes.js"
// routres declaration 
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/video", videoRoutes);
app.use("/api/v1/health-check", healthCheck);
app.use("/api/v1/comment", commentRoute);
app.use("/api/v1/tweet", tweetRouter);
app.use("/api/v1/like", likeRouter);
app.use("/api/v1/subscription", subscriptionRoute);
app.use("/api/v1/playlist",playListRouter       )

// how it works 
// https://localhost:8000/api/v1/users/resister

export { app };