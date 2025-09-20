const authRouter = require("express").Router();
const AuthController = require("../controllers/AuthController");
const JwtMiddleware = require("../middleware/JwtMiddleware");

// Register a new user
authRouter.post("/register", AuthController.register);

// Login a user
authRouter.post("/login", AuthController.login);

// Send email verification OTP
authRouter.post(
  "/send-email-verification-otp",
  AuthController.sendEmailVerificationOtp
);

// Verify email
authRouter.post("/verify-email", AuthController.verifyEmail);

// Send password reset OTP
authRouter.post(
  "/send-password-reset-otp",
  AuthController.sendPasswordResetOtp
);

// Reset password
authRouter.post("/reset-password", AuthController.resetPassword);

// change password
authRouter.post(
  "/change-password/:userId",
  JwtMiddleware.verifyTokenAndAccountId,
  AuthController.changePassword
);

// logout user
authRouter.post(
  "/logout",
  JwtMiddleware.verifyAccessToken,
  AuthController.logout
);

// refresh tokens
authRouter.post(
  "/refresh-tokens",
  JwtMiddleware.verifyRefreshToken,
  AuthController.refreshTokens
);

/**
 * complete end points for auth
 * 1. register - POST - http://localhost:5000/api/auth/register
 * 2. login - POST - http://localhost:5000/api/auth/login
 * 3. send-email-verification-otp - POST - http://localhost:5000/api/auth/send-email-verification-otp
 * 4. verify-email - POST - http://localhost:5000/api/auth/verify-email
 * 5. send-password-reset-otp - POST - http://localhost:5000/api/auth/send-password-reset-otp
 * 6. reset-password - POST - http://localhost:5000/api/auth/reset-password
 * 7. change-password - POST - http://localhost:5000/api/auth/change-password/:userId
 * 8. logout - POST - http://localhost:5000/api/auth/logout
 * 9. refresh-tokens - POST - http://localhost:5000/api/auth/refresh-tokens
 */

module.exports = authRouter;
