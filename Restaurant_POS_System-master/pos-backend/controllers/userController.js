const createHttpError = require("http-errors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const config = require("../config/config");

const ROLES = ["Waiter", "Cashier", "Admin"];
// Roles anyone may pick on the public sign-up form. Admin accounts should be
// created by a seed script or by an authenticated admin, never self-service.
const PUBLIC_ROLES = ["Waiter", "Cashier"];

// Keep these in sync with the frontend rules.
const PHONE_REGEX = /^[0-9]{10}$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72; // bcrypt ignores everything past 72 bytes

const TOKEN_TTL = "1d";
const SESSION_MS = 24 * 60 * 60 * 1000; // keep equal to TOKEN_TTL

const isProd = process.env.NODE_ENV === "production";
const cookieBase = {
  httpOnly: true,
  secure: isProd,
  // "none" is only needed when the frontend lives on a different site.
  // If both share a site, "lax" or "strict" is safer.
  sameSite: isProd ? "none" : "lax",
};

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const normalizeEmail = (email) => email.trim().toLowerCase();

// Never send the password hash to the client.
const sanitizeUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...safeUser } = user.toObject();
  return safeUser;
};

const register = async (req, res, next) => {
  try {
    const { name, phone, email, password, role } = req.body;

    if (![name, phone, email, password, role].every(isNonEmptyString)) {
      return next(createHttpError(400, "All fields are required!"));
    }

    if (!PHONE_REGEX.test(phone.trim())) {
      return next(createHttpError(400, "Enter a valid 10-digit phone number."));
    }

    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      return next(
        createHttpError(
          400,
          `Password must be ${PASSWORD_MIN}-${PASSWORD_MAX} characters long.`
        )
      );
    }

    if (!ROLES.includes(role)) {
      return next(createHttpError(400, "Invalid role."));
    }

    if (!PUBLIC_ROLES.includes(role)) {
      return next(
        createHttpError(403, "This role can't be selected at sign-up.")
      );
    }

    const normalizedEmail = normalizeEmail(email);

    const isUserPresent = await User.findOne({ email: normalizedEmail });
    if (isUserPresent) {
      return next(createHttpError(409, "User already exists!"));
    }

    // Password hashing is assumed to happen in a pre-save hook on the model.
    const newUser = await User.create({
      name: name.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "New user created!",
      data: sanitizeUser(newUser),
    });
  } catch (error) {
    // Two requests with the same email can both pass the check above;
    // the unique index on email catches the loser.
    if (error.code === 11000) {
      return next(createHttpError(409, "User already exists!"));
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // typeof checks also block NoSQL injection such as { "email": { "$ne": null } }
    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
      return next(createHttpError(400, "All fields are required!"));
    }

    const user = await User.findOne({ email: normalizeEmail(email) });
    if (!user) {
      return next(createHttpError(401, "Invalid Credentials"));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(createHttpError(401, "Invalid Credentials"));
    }

    const accessToken = jwt.sign({ _id: user._id }, config.accessTokenSecret, {
      expiresIn: TOKEN_TTL,
    });

    res.cookie("accessToken", accessToken, {
      ...cookieBase,
      maxAge: SESSION_MS,
    });

    res.status(200).json({
      success: true,
      message: "User login successfully!",
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const getUserData = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return next(createHttpError(404, "User not found!"));
    }

    res.status(200).json({ success: true, data: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    // Must use the same attributes the cookie was set with.
    res.clearCookie("accessToken", cookieBase);
    res.status(200).json({
      success: true,
      message: "User logout successfully!",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getUserData, logout };
