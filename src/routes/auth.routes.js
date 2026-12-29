const { Router } = require("express");
const controller = require("../controller/auth.controller");
const requireAuth = require("../middleware/auth.middleware");

const router = Router();
router.post("/register", controller.register);
router.post("/login", controller.login);
router.get("/me", requireAuth, controller.getMe);
router.get("/get-me", requireAuth, controller.getMe);
router.post("/refresh-token", controller.refreshToken);
router.post("/logout", controller.Logout);
router.post("/logout-all", requireAuth, controller.LogoutAllSessions);
router.post("/verify-email", controller.verifyEmail);
router.post("/forgot-password", controller.forgotPassword);
router.post("/reset-password", controller.resetPassword);

module.exports = router;
