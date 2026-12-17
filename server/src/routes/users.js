import { Router } from "express";
import User from "../models/User.js";
import { handleRouteError } from "../utils/errorHandler.js";

const router = Router();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get("/", async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (err) {
    return handleRouteError(err, res);
  }
});

router.post("/", async (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!name || !email) {
      return res
        .status(400)
        .json({ message: "Name and email are required." });
    }

    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "A user with this email already exists." });
    }

    const user = await User.create({ name, email });
    return res.status(201).json(user);
  } catch (err) {
    return handleRouteError(err, res);
  }
});

export default router;
