const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Session = require("../models/session.model");
const Otp = require("../models/otp.model");
const PasswordReset = require("../models/password-reset.model");
const config = require("../config/config");
const { sendEmail } = require("../service/email.service");
const { generateOtp, getOtpHtml } = require("../utils/utils");
const passwordRules = require("../../shared/password-rules.json");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const specialCharacterClass = passwordRules.specialCharacters.replace(/[\\\]\-^]/g, "\\$&");
const passwordPattern = new RegExp(`^(?=.*${passwordRules.lowercasePattern})(?=.*${passwordRules.uppercasePattern})(?=.*${passwordRules.numberPattern})(?=.*[${specialCharacterClass}]).{${passwordRules.minimumLength},}$`);
const digest = (value) => crypto.createHash("sha256").update(value).digest("hex");
const publicUser = (user) => ({ id: user._id, name: user.username, username: user.username, email: user.email, verified: user.verified });

function setRefreshCookie(res, token) {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAME_SITE,
    path: "/api/auth",
  });
}

async function issueSession(user, req, res) {
  const refreshToken = jwt.sign({ sub: String(user._id), typ: "refresh" }, config.JWT_SECRET, { expiresIn: "7d" });
  const session = await Session.create({
    userId: user._id,
    refreshToken: digest(refreshToken),
    ip: req.ip || "unknown",
    userAgent: req.get("user-agent") || "unknown",
  });
  const accessToken = jwt.sign({ id: String(user._id), sessionId: String(session._id), typ: "access" }, config.JWT_SECRET, { expiresIn: "15m" });
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

async function register(req, res) {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : typeof req.body.username === "string" ? req.body.username.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    if (!name || !email || !password || !confirmPassword) return res.status(400).json({ message: "Name, email, password, and confirm password are required" });
    if (name.length > 80) return res.status(400).json({ message: "Name must be 80 characters or fewer" });
    if (!emailPattern.test(email) || email.length > 254) return res.status(400).json({ message: "Enter a valid email address" });
    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
    if (!passwordPattern.test(password)) return res.status(400).json({ message: "Password must be at least 8 characters and include lowercase, uppercase, number, and special character" });
    if (await User.findOne({ email })) return res.status(409).json({ message: "An account with this email already exists" });
    if (await User.findOne({ username: name })) return res.status(409).json({ message: "This name is already in use" });

    const user = await User.create({ username: name, email, password: await bcrypt.hash(password, 12), verified: false });
    const otp = generateOtp();
    await Otp.deleteMany({ user: user._id });
    await Otp.create({ email, user: user._id, otpHash: await bcrypt.hash(otp, 10), expiresAt: new Date(Date.now() + 5 * 60 * 1000) });
    try {
      await sendEmail(email, "Verify your email", `Your verification code is: ${otp}`, getOtpHtml(otp));
    } catch (error) {
      await Otp.deleteMany({ user: user._id });
      await User.deleteOne({ _id: user._id, verified: false });
      throw error;
    }
    return res.status(201).json({ message: "Registration successful. Check your email for a verification code.", user: publicUser(user) });
  } catch (error) {
    if (error && error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    console.error("Registration failed:", error.message);
    return res.status(500).json({ message: "Unable to complete registration right now" });
  }
}

async function login(req, res) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    if (!email || typeof password !== "string") return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password" });
    if (!user.verified) return res.status(403).json({ message: "Please verify your email before logging in" });
    const accessToken = await issueSession(user, req, res);
    return res.status(200).json({ message: "Logged in successfully", user: publicUser(user), accessToken });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Unable to log in right now" });
  }
}

async function getMe(req, res) {
  try {
    const user = await User.findById(req.auth.id).select("username email verified");
    if (!user) return res.status(401).json({ message: "Authentication required" });
    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load account" });
  }
}

async function refreshToken(req, res) {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    if (decoded.typ !== "refresh") throw new Error("Wrong token type");
    const session = await Session.findOne({ userId: decoded.sub, refreshToken: digest(token), revoked: false });
    if (!session) return res.status(401).json({ message: "Session expired. Please log in again" });
    const user = await User.findById(decoded.sub).select("username email verified");
    if (!user || !user.verified) return res.status(401).json({ message: "Authentication required" });
    const nextRefresh = jwt.sign({ sub: String(user._id), typ: "refresh" }, config.JWT_SECRET, { expiresIn: "7d" });
    session.refreshToken = digest(nextRefresh);
    await session.save();
    setRefreshCookie(res, nextRefresh);
    const accessToken = jwt.sign({ id: String(user._id), sessionId: String(session._id), typ: "access" }, config.JWT_SECRET, { expiresIn: "15m" });
    return res.status(200).json({ accessToken });
  } catch (error) {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "Session expired. Please log in again" });
  }
}

async function logout(req, res) {
  const token = req.cookies.refreshToken;
  if (token) await Session.updateOne({ refreshToken: digest(token), revoked: false }, { $set: { revoked: true } });
  clearRefreshCookie(res);
  return res.status(200).json({ message: "Logged out successfully" });
}

async function logoutAll(req, res) {
  await Session.updateMany({ userId: req.auth.id, revoked: false }, { $set: { revoked: true } });
  clearRefreshCookie(res);
  return res.status(200).json({ message: "Logged out from all sessions successfully" });
}

async function verifyEmail(req, res) {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
  if (!email || !/^\d{6}$/.test(otp)) return res.status(400).json({ message: "A valid email and six digit code are required" });
  const record = await Otp.findOne({ email, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 });
  if (!record || !(await bcrypt.compare(otp, record.otpHash))) return res.status(400).json({ message: "Invalid or expired verification code" });
  await User.findByIdAndUpdate(record.user, { verified: true });
  await Otp.deleteMany({ user: record.user });
  return res.status(200).json({ message: "Email verified successfully" });
}

async function forgotPassword(req, res) {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email || !emailPattern.test(email)) return res.status(400).json({ message: "Enter a valid email address" });
  const genericMessage = "If an account exists for this email, password reset instructions have been sent";
  try {
    const user = await User.findOne({ email, verified: true });
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      await PasswordReset.deleteMany({ user: user._id });
      await PasswordReset.create({ user: user._id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
      const link = `${config.PASSWORD_RESET_URL}?token=${encodeURIComponent(token)}`;
      await sendEmail(email, "Reset your password", `Use this link within 30 minutes to reset your password: ${link}`, `<p>Use this link within 30 minutes to reset your password:</p><p><a href="${link}">Reset password</a></p>`);
    }
    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    console.error("Password reset email failed:", error.message);
    return res.status(503).json({ message: "Password reset email is temporarily unavailable" });
  }
}

async function resetPassword(req, res) {
  const { token, password, confirmPassword } = req.body;
  if (typeof token !== "string" || token.length !== 64) return res.status(400).json({ message: "A valid reset token is required" });
  if (typeof password !== "string" || typeof confirmPassword !== "string") return res.status(400).json({ message: "Password and confirmation are required" });
  if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
  if (!passwordPattern.test(password)) return res.status(400).json({ message: "Password must be at least 8 characters and include lowercase, uppercase, number, and special character" });
  const reset = await PasswordReset.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } });
  if (!reset) return res.status(400).json({ message: "Reset link is invalid or has expired" });
  await User.findByIdAndUpdate(reset.user, { password: await bcrypt.hash(password, 12) });
  await PasswordReset.deleteMany({ user: reset.user });
  await Session.updateMany({ userId: reset.user, revoked: false }, { $set: { revoked: true } });
  return res.status(200).json({ message: "Password reset successfully. Please log in with your new password" });
}

module.exports = { register, login, getMe, refreshToken, Logout: logout, LogoutAllSessions: logoutAll, verifyEmail, forgotPassword, resetPassword };
