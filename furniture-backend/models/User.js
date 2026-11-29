const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  // The register route and the order flow both send an address, but the
  // schema had no field for it, so it was silently dropped on save.
  address: { type: String },
  // Never returned unless a query asks for it with .select("+password").
  // This used to be select: true, so every query that did not explicitly
  // exclude it handed back the bcrypt hash.
  password: { type: String, required: true, select: false },
  // There was no notion of an admin, so the product write routes could not
  // be restricted to one. Defaults to a normal user; grant admin
  // deliberately, see README.
  role: { type: String, enum: ["user", "admin"], default: "user" },
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
