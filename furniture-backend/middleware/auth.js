const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

/**
 * Verifies the bearer token and attaches the signed-in user to req.user.
 *
 * Routes behind this middleware must take the user from req.user, never
 * from the request body, or a client can act on another user's behalf.
 */
const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  const token = header.slice("Bearer ".length).trim();

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    // routes/users.js signs tokens as { userId }, so read that field.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    req.user = user;
    return next();
  } catch (error) {
    // Covers both a tampered token and an expired one (tokens last 1h).
    console.error("Auth error:", error.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

/**
 * Allows only admins through. Must be used after `protect`.
 *
 * No user is an admin by default. To grant it, set the role in MongoDB:
 *   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  return next();
};

module.exports = { protect, requireAdmin };
