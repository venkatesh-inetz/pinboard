import path from "node:path";
import fs from "node:fs/promises";
import express from "express";
import multer from "multer";

import { requireAuth } from "../middleware/auth.js";
import { Post } from "../models/Post.js";
import { User } from "../models/User.js";
import { Comment } from "../models/Comment.js";
import { uploadsDir } from "../config/paths.js";

export const postsRouter = express.Router();

function validateTitle(title) {
  return typeof title === "string" && title.trim().length >= 2 && title.trim().length <= 80;
}
function validateDescription(description) {
  return typeof description === "string" && description.length <= 500;
}
function validateCategory(category) {
  return typeof category === "string" && category.length <= 40;
}

async function safeUnlink(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore missing/locked files
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeExt = [".png", ".jpg", ".jpeg", ".webp"].includes(ext) ? ext : ".jpg";
    cb(null, `${Date.now()}-${Math.random().toString(16).slice(2)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
});

// CRUD: list current user's uploads
postsRouter.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24)));

    const posts = await Post.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "_id username avatarUrl")
      .lean();

    res.json({ posts, page, limit });
  } catch (err) {
    next(err);
  }
});

postsRouter.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 24)));
    const q = (req.query.q || "").toString().trim();
    const category = (req.query.category || "").toString().trim();

    const filter = {};
    if (category) filter.category = category;
    if (q) filter.$text = { $search: q };

    const posts = await Post.find(filter)
      .sort(q ? { score: { $meta: "textScore" }, createdAt: -1 } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "_id username avatarUrl")
      .lean();

    res.json({ posts, page, limit });
  } catch (err) {
    next(err);
  }
});

postsRouter.get("/:id", async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("user", "_id username avatarUrl")
      .lean();
    if (!post) return res.status(404).json({ error: "Post not found" });

    const comments = await Comment.find({ post: post._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("user", "_id username avatarUrl")
      .lean();

    res.json({ post, comments });
  } catch (err) {
    next(err);
  }
});

postsRouter.post("/", requireAuth, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Image is required" });
    const { title, description = "", category = "" } = req.body || {};
    if (!validateTitle(title)) {
      return res.status(400).json({ error: "Invalid title" });
    }
    if (!validateDescription(description)) {
      return res.status(400).json({ error: "Invalid description" });
    }
    if (!validateCategory(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const post = await Post.create({
      user: req.user.id,
      title: title.trim(),
      description,
      category,
      imageUrl,
      imagePath: req.file.path,
      likes: [],
    });

    const populated = await Post.findById(post._id).populate("user", "_id username avatarUrl").lean();
    res.status(201).json({ post: populated });
  } catch (err) {
    next(err);
  }
});

// CRUD: update an upload (and optionally replace the image)
postsRouter.patch("/:id", requireAuth, upload.single("image"), async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.user.toString() !== req.user.id) return res.status(403).json({ error: "Forbidden" });

    const { title, description, category } = req.body || {};
    if (title !== undefined && !validateTitle(title)) return res.status(400).json({ error: "Invalid title" });
    if (description !== undefined && !validateDescription(description)) {
      return res.status(400).json({ error: "Invalid description" });
    }
    if (category !== undefined && !validateCategory(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }

    if (title !== undefined) post.title = title.trim();
    if (description !== undefined) post.description = description;
    if (category !== undefined) post.category = category;

    if (req.file) {
      const oldPath = post.imagePath;
      post.imageUrl = `/uploads/${req.file.filename}`;
      post.imagePath = req.file.path;
      await safeUnlink(oldPath);
    }

    await post.save();
    const populated = await Post.findById(post._id).populate("user", "_id username avatarUrl").lean();
    res.json({ post: populated });
  } catch (err) {
    next(err);
  }
});

postsRouter.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.user.toString() !== req.user.id) return res.status(403).json({ error: "Forbidden" });
    const imagePath = post.imagePath;
    await Comment.deleteMany({ post: post._id });
    await User.updateMany({ savedPosts: post._id }, { $pull: { savedPosts: post._id } });
    await post.deleteOne();
    await safeUnlink(imagePath);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

postsRouter.post("/:id/like", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    const userId = req.user.id;
    const has = post.likes.some((id) => id.toString() === userId);
    if (has) post.likes = post.likes.filter((id) => id.toString() !== userId);
    else post.likes.push(userId);
    await post.save();
    res.json({ liked: !has, likesCount: post.likes.length });
  } catch (err) {
    next(err);
  }
});

postsRouter.post("/:id/save", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select("_id");
    if (!post) return res.status(404).json({ error: "Post not found" });

    const user = await User.findById(req.user.id).select("_id savedPosts");
    if (!user) return res.status(404).json({ error: "User not found" });

    const has = user.savedPosts.some((id) => id.toString() === post._id.toString());
    if (has) user.savedPosts = user.savedPosts.filter((id) => id.toString() !== post._id.toString());
    else user.savedPosts.push(post._id);
    await user.save();

    res.json({ saved: !has });
  } catch (err) {
    next(err);
  }
});

postsRouter.post("/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const { text } = req.body || {};
    if (typeof text !== "string" || !text.trim() || text.length > 500) {
      return res.status(400).json({ error: "Invalid comment" });
    }
    const post = await Post.findById(req.params.id).select("_id");
    if (!post) return res.status(404).json({ error: "Post not found" });

    const comment = await Comment.create({
      post: post._id,
      user: req.user.id,
      text: text.trim(),
    });
    const populated = await Comment.findById(comment._id).populate("user", "_id username avatarUrl").lean();
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
});

postsRouter.delete("/:postId/comments/:commentId", requireAuth, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ error: "Comment not found" });
    if (comment.user.toString() !== req.user.id) return res.status(403).json({ error: "Forbidden" });
    await comment.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
