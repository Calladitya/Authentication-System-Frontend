const express = require("express");
const controller = require("../controller/auth.controller");
const { Router } = express;

const authRouter = Router();

/**
* POST /api/auth/register - Register a new user
*/
  authRouter.post("/register",controller.register);

/**
 * POST /api/auth/login - Login a user
 */
authRouter.post("/login",controller.login)

/**
 * GET /api/auth/login - Login a user
 */  

authRouter.get("/get-me",controller.getMe)

/**
 * GET/api/auth/refresh-token - Refresh access token
 */
authRouter.get("/refresh-token",controller.refreshToken)

/**
 * GET/api/auth/logout - Logout a user
 */
authRouter.get("/Logout",controller.Logout)

/**
 * POST/api/auth/logout-all - Logout from all sessions
 */
authRouter.post("/logout-all",controller.LogoutAllSessions)

/**
 * POST/api/auth/verify-email - Verify OTP
 */
authRouter.post("/verify-email",controller.verifyEmail)

module.exports = authRouter;
