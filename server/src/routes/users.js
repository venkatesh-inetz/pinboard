import express from "express";

import { requireAuth } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { Post } from "../models/Post.js";

export const usersRouter = express.Router();

usersRouter.get("/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("_id username avatarUrl bio createdAt");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

usersRouter.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const update = {};
    if (Object.prototype.hasOwnProperty.call(body, "avatarUrl")) {
      if (typeof body.avatarUrl !== "string") return res.status(400).json({ error: "Invalid avatarUrl" });
      update.avatarUrl = body.avatarUrl;
    }
    if (Object.prototype.hasOwnProperty.call(body, "bio")) {
      if (typeof body.bio !== "string" || body.bio.length > 160) return res.status(400).json({ error: "Invalid bio" });
      update.bio = body.bio;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: update },
      { new: true }
    ).select("_id username email avatarUrl bio createdAt");
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/posts", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24)));
    const posts = await Post.find({ user: req.params.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    res.json({ posts, page, limit });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/saved", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24)));

    const user = await User.findById(req.params.id).select("savedPosts");
    if (!user) return res.status(404).json({ error: "User not found" });

    const ids = user.savedPosts.slice().reverse();
    const slice = ids.slice((page - 1) * limit, page * limit);
    const posts = await Post.find({ _id: { $in: slice } }).lean();
    const order = new Map(slice.map((id, idx) => [id.toString(), idx]));
    posts.sort((a, b) => order.get(a._id.toString()) - order.get(b._id.toString()));

    res.json({ posts, page, limit });
  } catch (err) {
    next(err);
  }
});
