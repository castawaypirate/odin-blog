import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import cron from "node-cron";
import authRouter from "./routes/auth.routes.js";
import postsRouter from "./routes/posts.routes.js";
import commentsRouter from "./routes/comments.routes.js";
import { refreshCleanUp } from "./jobs/refreshCleanUp.js";

const server = express();
const port = process.env.PORT || 8000;

server.use(express.json());
server.use(express.urlencoded({ extended: true }));

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : [];

server.use(
  cors({
    origin: [allowedOrigins],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

server.use(cookieParser());

server.use("/api", authRouter);
// server.use(authRouter);
server.use("/api", postsRouter);
server.use("/api", commentsRouter);

server.use((req, res, next) => {
  return res.status(404).json([{ msg: "Where are you going, bruh?" }]);
});

server.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json([{ msg: "Something went very wrung, bruh!" }]);
});

server.listen(port, (error) => {
  if (error) {
    throw error;
  }

  console.log(`Server listening at port: ${port}`);
});

cron.schedule("*/1 * * * *", async () => {
  await refreshCleanUp();
});
