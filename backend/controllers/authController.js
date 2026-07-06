const jwt = require("jsonwebtoken");
const Manager = require("../models/Manager");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const sanitizeManager = (manager) => ({
  id: manager._id,
  name: manager.name,
  email: manager.email,
  createdAt: manager.createdAt,
});

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are all required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await Manager.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const manager = await Manager.create({ name, email, password });
    const token = signToken(manager._id);

    res.status(201).json({ token, manager: sanitizeManager(manager) });
  } catch (err) {
    res.status(500).json({ message: "Could not register manager", error: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const manager = await Manager.findOne({ email: email.toLowerCase() }).select("+password");
    if (!manager) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await manager.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(manager._id);
    res.json({ token, manager: sanitizeManager(manager) });
  } catch (err) {
    res.status(500).json({ message: "Could not log in", error: err.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ manager: sanitizeManager(req.manager) });
};
