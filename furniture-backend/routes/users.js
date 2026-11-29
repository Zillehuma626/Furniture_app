const express = require("express");
const User = require("../models/User.js");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const { protect } = require("../middleware/auth");
const router = express.Router();

/**
 * Access tokens are bearer tokens with no refresh route, so a short life
 * meant users were signed out every hour. 7 days is the usual tradeoff for
 * a mobile app storing the token in the device keychain. Override with
 * JWT_EXPIRES_IN. Shorten it again if you add refresh tokens.
 */
const TOKEN_TTL = process.env.JWT_EXPIRES_IN || "7d";

/** The user fields the app is allowed to see. Never includes the password. */
function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
  };
}

// ==================== REGISTER ====================
router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Enter a valid email address"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    body("phone").isMobilePhone().withMessage("Invalid phone number"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, phone, password, address } = req.body;

      // check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // create new user (password will be hashed by pre-save hook)
      const user = new User({ name, email, phone, password, address });
      await user.save();

      // generate JWT
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: TOKEN_TTL }
      );

      res.status(201).json({
        message: "User registered successfully",
        token,
        userId: user._id.toString(),
        user: publicUser(user),
      });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ==================== LOGIN ====================
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    // The request body was being logged in full, which wrote every user's
    // plaintext password into the server log.
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: TOKEN_TTL }
    );

    // Previously returned only id, name and email, so phone and address came
    // back empty on the profile screen after signing in.
    res.status(200).json({
      message: "Login successful",
      token,
      userId: user._id.toString(),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * Update the signed-in user's own profile.
 *
 * The Flutter edit screen only wrote to SharedPreferences, so changes never
 * reached the server and vanished on reinstall. The id comes from the token,
 * so one account cannot edit another.
 *
 * Email is accepted but checked for uniqueness, because it is the sign-in
 * identifier. There is no verification step, so a typo here means signing in
 * with the new address from then on.
 */
router.put(
  "/me",
  protect,
  [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
    body("email").optional().isEmail().withMessage("Enter a valid email address"),
    body("phone").optional().trim(),
    body("address").optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, phone, address } = req.body || {};

      if (email && email !== req.user.email) {
        const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
        if (taken) {
          return res.status(400).json({ message: "That email is already in use" });
        }
        req.user.email = email;
      }

      if (name !== undefined) req.user.name = name;
      if (phone !== undefined) req.user.phone = phone;
      if (address !== undefined) req.user.address = address;

      await req.user.save();

      res.status(200).json({
        message: "Profile updated",
        user: publicUser(req.user),
      });
    } catch (err) {
      console.error("Update profile error:", err);
      res.status(500).json({ message: "Server error while updating the profile" });
    }
  }
);

module.exports = router;
