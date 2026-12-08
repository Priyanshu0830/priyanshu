const bcrypt = require("bcrypt");
const User = require("../models/userModel");

const seedAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return; // nothing configured, do nothing

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "Admin") {
      await User.updateOne({ _id: existing._id }, { $set: { role: "Admin" } });
      console.log("Existing user promoted to Admin:", email);
    }
    return; // never touch an existing password
  }

  await User.create({
    name: process.env.ADMIN_NAME || "Admin",
    phone: process.env.ADMIN_PHONE || "9999999999",
    email,
    password,
    role: "Admin",
  });

  // Make sure the password is hashed, in case the model has no hashing hook
  const created = await User.findOne({ email });
  const isHashed = await bcrypt.compare(password, created.password).catch(() => false);
  if (!isHashed) {
    const hash = await bcrypt.hash(password, 10);
    await User.updateOne({ _id: created._id }, { $set: { password: hash } });
  }
  console.log("Admin created:", email);
};

module.exports = seedAdmin;
