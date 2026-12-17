import { Router } from "express";
import mongoose from "mongoose";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { handleRouteError } from "../utils/errorHandler.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json(posts);
  } catch (err) {
    return handleRouteError(err, res);
  }
});

router.post("/", async (req, res) => {
  try {
    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const content =
      typeof req.body?.content === "string" ? req.body.content.trim() : "";
    const userId =
      typeof req.body?.user === "string" ? req.body.user.trim() : "";

    if (!title || !content || !userId) {
      return res
        .status(400)
        .json({ message: "Title, content, and author are required." });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found." });
    }

    const post = await Post.create({
      title,
      content,
      user: existingUser._id,
    });

    await post.populate("user", "name email");
    return res.status(201).json(post);
  } catch (err) {
    return handleRouteError(err, res);
  }
});

export default router;
