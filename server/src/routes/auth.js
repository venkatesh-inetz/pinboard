import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = express.Router();

function isEmail(str) {
  return typeof str === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

function isUsername(str) {
  return typeof str === "string" && /^[a-zA-Z0-9_]{3,24}$/.test(str);
}

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET");
  return jwt.sign({}, secret, { subject: userId.toString(), expiresIn: "7d" });
}

authRouter.post("/register", async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};
    if (!isUsername(username)) return res.status(400).json({ error: "Invalid username" });
    if (!isEmail(email)) return res.status(400).json({ error: "Invalid email" });
    if (typeof password !== "string" || password.length < 8 || password.length > 72) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      passwordHash,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, username: user.username, email: user.email, avatarUrl: user.avatarUrl },
    });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ error: "User already exists" });
    return next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!isEmail(email)) return res.status(400).json({ error: "Invalid email" });
    if (typeof password !== "string" || !password) return res.status(400).json({ error: "Invalid password" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: user._id, username: user.username, email: user.email, avatarUrl: user.avatarUrl },
    });
  } catch (err) {
    return next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id username email avatarUrl bio savedPosts createdAt"
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});
