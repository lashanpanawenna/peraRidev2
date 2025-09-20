const ErrorHandler = require("../helpers/ErrorHandler");
const PasswordHashCompare = require("../helpers/PasswordHashCompare");
const JwtHandler = require("../helpers/JwtHandler");
const { passwordStrengthChecker, normalizeEmail } = require("../helpers/Utils");
const emailVerifyEmailTemplate = require("../emailTemplates/emailVerifyEmailTemplate");
const passwordResetEmailTemplate = require("../emailTemplates/passwordResetEmailTemplate");
const { otpSendEmailTypes, mongoDbErrorCodes } = require("../constants/common");
const EmailOtpHandler = require("../helpers/EmailOtpHandler");
const SuccessHandler = require("../helpers/SuccessHandler");
const prisma = require("../lib/prisma-client");

class AuthController {
  //! Method for handling login requests
  async login(req, res) {
    try {
      // get email and password from request body, and check if they are empty, if so, return 401
      const { email, password } = req.body;
      if (!email || !password) {
        return ErrorHandler.handle401("Invalid Credentials", res);
      }

      // find user by email, if not found, return 401
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return ErrorHandler.handle401("Invalid Credentials", res);
      }

      // compare password with hashed password, if not valid, return 401
      const isPasswordValid = await PasswordHashCompare.comparePassword(
        password,
        user.password
      );
      if (!isPasswordValid) {
        return ErrorHandler.handle401("Invalid Credentials", res);
      }

      // check if email is verified, if not, return 401
      if (!user.emailVerified) {
        return ErrorHandler.handle401(
          "Please verify your email before sign in",
          res
        );
      }

      // if all checks pass, generate access token and refresh token and return them
      const accessToken = JwtHandler.getAccessToken(user.id, user.email);
      const refreshToken = JwtHandler.getRefreshToken(user.id);

      res.cookie("refresh", refreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true, // prevent XSS attacks
        sameSite: "strict", // prevent CSRF attacks
        secure: process.env.NODE_ENV === "production", // only send cookie over https in production
      });

      res.cookie("access", accessToken, {
        maxAge: 10 * 60 * 1000, // 10 minutes
        httpOnly: true, // prevent XSS attacks
        sameSite: "strict", // prevent CSRF attacks
        secure: process.env.NODE_ENV === "production", // only send cookie over https in production
      });

      // return success response
      return SuccessHandler.handle200("Login Successfull", null, res);
    } catch (err) {
      console.log("Error while logging in user", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for handling register requests
  async register(req, res) {
    try {
      // get email, password, phone, and confirm password from request body, and check if they are empty, if so, return 400
      const { email, password, phone, confirmPassword } = req.body;
      // const normalize
      if (!email || !password || !phone || !confirmPassword) {
        return ErrorHandler.handle400(
          "Email, Password and Phone number and Confirm password is required",
          res
        );
      }

      // normalize email
      const normalizedEmail = normalizeEmail(email);

      // check if password and confirm password match, if not, return 400
      if (password !== confirmPassword) {
        return ErrorHandler.handle400("Passwords do not match", res);
      }

      // check if email is a university email, if not, return 400
      if (!email.includes("pdn.ac.lk")) {
        return ErrorHandler.handle400(
          "Please use your university email for registration",
          res
        );
      }

      // check if password is strong enough, if not, return 400
      const isPasswordStrength = passwordStrengthChecker(password);
      if (!isPasswordStrength) {
        return ErrorHandler.handle400(
          "Password must contain at least 8 characters, 1 numeric character, 1 lowercase letter, 1 uppercase letter, 1 special character and no whitespace",
          res
        );
      }

      // hash password, save user to database, send email verification OTP, and return 201
      const hashedPassword = await PasswordHashCompare.hashPassword(password);

      // create new user and save to database
      await prisma.user.create({
        data: {
          email: normalizedEmail,
          password: hashedPassword,
          phone,
        },
      });

      // send email verification OTP
      const sixDigitOtp = await EmailOtpHandler.sendOtp(
        email,
        otpSendEmailTypes.email
      );

      // if OTP sending fails, return 500
      if (!sixDigitOtp) {
        return ErrorHandler.handle500AndCustomError(
          { message: "Error sending email verification OTP" },
          res
        );
      }

      // send email
      await EmailOtpHandler.sendEmail(
        email,
        "Email Verification ✔",
        emailVerifyEmailTemplate(email, sixDigitOtp)
      );

      // return success response
      return SuccessHandler.handle201(
        "Registration successfull, Please verify your email to sign in",
        null,
        res
      );
    } catch (err) {
      console.log("Error while registering user", err);
      if (err.code === mongoDbErrorCodes.duplicateKey && err.keyValue.email) {
        return ErrorHandler.handle409("Email is already taken", res); // MongoDB duplicate key error for email
      }
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for sending email verification OTP
  async sendEmailVerificationOtp(req, res) {
    try {
      // get email from request body, and check if it is empty, if so, return 400
      const email = req.body.email;
      if (!email) {
        return ErrorHandler.handle400("Email is required", res);
      }

      // find user by email, if not found, return 404
      const user = await prisma.user.findUnique({
        where: { email: normalizeEmail(email) },
      });
      if (!user) {
        return ErrorHandler.handle404("User not found", res);
      }

      // check if email is already verified, if so, return 400
      if (user.emailVerified) {
        return ErrorHandler.handle400("Email is already verified", res);
      }

      // send email verification OTP, and return 200
      const sixDigitOtp = await EmailOtpHandler.sendOtp(
        email,
        otpSendEmailTypes.email
      );

      // if OTP sending fails, return 500
      if (!sixDigitOtp) {
        return ErrorHandler.handle500AndCustomError(
          { message: "Error sending email verification OTP" },
          res
        );
      }

      // send email
      await EmailOtpHandler.sendEmail(
        email,
        "Email Verification ✔",
        emailVerifyEmailTemplate(email, sixDigitOtp)
      );

      // return success response
      return SuccessHandler.handle200(
        "Email verification OTP has been successfully sent to your email",
        null,
        res
      );
    } catch (err) {
      console.log("Error while sending email verification OTP", err);
      return ErrorHandler.handle500AndCustomError(err.message, res);
    }
  }

  // //! Method for verifying email
  async verifyEmail(req, res) {
    try {
      // get email and OTP from request body, and check if they are empty, if so, return 400
      const { email, otp } = req.body;
      const normalizedEmail = normalizeEmail(email);
      if (!email || !otp) {
        return ErrorHandler.handle400("Email and OTP is required", res);
      }

      // find user by email, if not found, return 404
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (!user) {
        return ErrorHandler.handle404("User not found", res);
      }

      // check if email is already verified, if so, return 400
      if (user.emailVerified) {
        return ErrorHandler.handle400("Email is already verified", res);
      }

      // verify OTP, and return 200
      await EmailOtpHandler.verifyOtp(email, otp, otpSendEmailTypes.email);
      return SuccessHandler.handle200(
        "Email verified successfully, you can sign in now",
        null,
        res
      );
    } catch (err) {
      console.log("Error while verifying email", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // ! Method for sending password reset OTP
  async sendPasswordResetOtp(req, res) {
    try {
      // get email from request body, and check if it is empty, if so, return 400
      const email = req.body.email;
      if (!email) {
        return ErrorHandler.handle400("Email is required", res);
      }

      // save OTP to db and get otp
      const sixDigitOtp = await EmailOtpHandler.sendOtp(
        email,
        otpSendEmailTypes.password
      );

      // check if OTP sending fails, if so, return 500
      if (!sixDigitOtp) {
        return ErrorHandler.handle500AndCustomError(
          { message: "Error sending password reset OTP" },
          res
        );
      }

      // send email
      await EmailOtpHandler.sendEmail(
        email,
        "Passowrd Reset ✔",
        passwordResetEmailTemplate(email, sixDigitOtp)
      );

      // return success response
      return SuccessHandler.handle200(
        "Password reset OTP has been successfully sent to your email",
        null,
        res
      );
    } catch (err) {
      console.log("Error while sending password reset OTP", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for resetting password
  async resetPassword(req, res) {
    try {
      // get email, OTP, new password, and confirm password from request body, and check if they are empty, if so, return 400
      const { email, otp, newPassword, confirmPassword } = req.body;
      const normalizedEmail = normalizeEmail(email);
      if (!email || !otp || !newPassword || !confirmPassword) {
        return ErrorHandler.handle400(
          "Email, OTP and New Password and Confirm Password is required",
          res
        );
      }

      // check if password and confirm password match, if not, return 400
      if (newPassword !== confirmPassword) {
        return ErrorHandler.handle400("Passwords do not match", res);
      }

      // check if password is strong enough, if not, return 400
      const isPasswordStrength = passwordStrengthChecker(newPassword);
      if (!isPasswordStrength) {
        return ErrorHandler.handle400(
          "Password must contain at least 8 characters, 1 numeric character, 1 lowercase letter, 1 uppercase letter, 1 special character and no whitespace",
          res
        );
      }

      // find user by email, if not found, return 404
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (!user) {
        return ErrorHandler.handle404("User not found", res);
      }

      // verify OTP
      await EmailOtpHandler.verifyOtp(email, otp, otpSendEmailTypes.password);

      // hash new password, save to db, and return 200
      const hashedPassword = await PasswordHashCompare.hashPassword(
        newPassword
      );
      // user.password = hashedPassword;
      await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
          password: hashedPassword,
        },
      });

      return SuccessHandler.handle200(
        "Password reset successfully, you can sign in now",
        null,
        res
      );
    } catch (err) {
      console.log("Error while resetting password", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for changing password
  async changePassword(req, res) {
    try {
      // get userId from request, and check if it is empty, if so, return 401
      const userId = req.user.userId;
      if (!userId) {
        return ErrorHandler.handle401("Unauthorized", res);
      }

      // get password, new password, and confirm new password from request body, and check if they are empty, if so, return 400
      const { password, newPassword, confirmNewPassword } = req.body;
      if (!password || !newPassword || !confirmNewPassword) {
        return ErrorHandler.handle400(
          "Password, New Password and Confirm New Password is required",
          res
        );
      }

      // find user by userId, if not found, return 404
      const foundUser = await prisma.user.findUnique({ where: { id: userId } });
      if (!foundUser) {
        return ErrorHandler.handle404("User not found", res);
      }

      // compare password with hashed password, if not valid, return 401
      const isPasswordValid = await PasswordHashCompare.comparePassword(
        password,
        foundUser.password
      );
      if (!isPasswordValid) {
        return ErrorHandler.handle401("Invalid Password", res);
      }

      // check if new password and confirm new password match, if not, return 400
      if (newPassword !== confirmNewPassword) {
        return ErrorHandler.handle400("New Passwords do not match", res);
      }

      // check if new password is strong enough, if not, return 400
      const isPasswordStrength = passwordStrengthChecker(newPassword);
      if (!isPasswordStrength) {
        return ErrorHandler.handle400(
          "New Password must contain at least 8 characters, 1 numeric character, 1 lowercase letter, 1 uppercase letter, 1 special character and no whitespace",
          res
        );
      }

      // hash new password, save to db, and return 200
      const hashedPassword = await PasswordHashCompare.hashPassword(
        newPassword
      );

      // update password and save to db, and return 200
      await prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
        },
      });
      return SuccessHandler.handle200(
        "Password changed successfully",
        null,
        res
      );
    } catch (err) {
      console.log("Error while changing password", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for logging out
  async logout(req, res) {
    try {
      res.clearCookie("refresh", "", { maxAge: 0 });
      res.clearCookie("access", "", { maxAge: 0 });
      return SuccessHandler.handle200("Logged out successfully", null, res);
    } catch (err) {
      console.log("Error while logging out", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }

  // //! Method for refreshing tokens
  async refreshTokens(req, res) {
    try {
      // get userId from request, and check if it is empty, if so, return 401
      const userId = req.user.userId;
      if (!userId) {
        return ErrorHandler.handle401("Unauthorized", res);
      }

      // find user by userId, if not found, return 404
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return ErrorHandler.handle404("User not found", res);
      }

      // generate new access token and refresh token and return them
      const refreshToken = JwtHandler.getRefreshToken(user.id);
      const accessToken = JwtHandler.getAccessToken(user.id, user.email);

      // set cookies
      res.cookie("refresh", refreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true, // prevent XSS attacks
        sameSite: "strict", // prevent CSRF attacks
        secure: process.env.NODE_ENV === "production", // only send cookie over https in production
      });

      res.cookie("access", accessToken, {
        maxAge: 10 * 60 * 1000, // 10 minutes
        httpOnly: true, // prevent XSS attacks
        sameSite: "strict", // prevent CSRF attacks
        secure: process.env.NODE_ENV === "production", // only send cookie over https in production
      });

      // return success response
      return SuccessHandler.handle200(
        "Tokens refreshed successfully",
        null,
        res
      );
    } catch (err) {
      console.log("Error while refreshing tokens", err);
      return ErrorHandler.handle500AndCustomError(err, res);
    }
  }
}

module.exports = new AuthController();
