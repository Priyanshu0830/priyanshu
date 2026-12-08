const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email must be in valid format!"],
    },

    // Stored as a string so leading zeros are never lost and the
    // value is never treated as a number.
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[0-9]{10}$/, "Phone number must be a 10-digit number!"],
    },

    // select: false keeps the hash out of every query by default.
    // Login must ask for it explicitly with .select("+password").
    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      required: true,
      enum: {
        values: ["Waiter", "Cashier", "Admin"],
        message: "Invalid role.",
      },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  // Only hash when the password is new or changed. Without this early
  // return, every later save() would hash the existing hash again and
  // lock the user out.
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model("User", userSchema);
