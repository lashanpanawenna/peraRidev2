const sendEmail = require("../services/EmailService");
const { generateOtp, normalizeEmail } = require("./Utils");
const { otpSendEmailTypes } = require("../constants/common");
const { NotFoundError, BadRequestError } = require("../helpers/CustomErrors");
const prisma = require("../lib/prisma-client");

class EmailOtpHandler {
  //! Method for sending email verification OTP
  async sendOtp(email, type) {
    try {
      // Normalize email address
      email = normalizeEmail(email);

      // Find user with email, if not found throw error
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw new NotFoundError(`User with email ${email} not found`);
      }

      // Generate 6 digit OTP
      const sixDigitOtp = generateOtp(6);

      // Prepare update data based on OTP type
      const updateData = {};
      if (type === otpSendEmailTypes.email) {
        updateData.emailVerificationToken = sixDigitOtp;
        updateData.emailVerificationTokenExpires = new Date(
          Date.now() + 1 * 60 * 60 * 1000 // 1 hour
        );
      } else if (type === otpSendEmailTypes.password) {
        updateData.passwordResetToken = sixDigitOtp;
        updateData.passwordResetTokenExpires = new Date(
          Date.now() + 1 * 60 * 60 * 1000 // 1 hour
        );
      }

      // Update user document
      await prisma.user.update({
        where: { email },
        data: updateData,
      });

      // Return the OTP
      return sixDigitOtp;
    } catch (err) {
      console.log("Error while sending OTP", err);
      throw err;
    }
  }

  //! Method for verifying OTP
  async verifyOtp(email, otp, type) {
    try {
      // Normalize email address
      email = normalizeEmail(email);

      // Find user with email, if not found throw error
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw new NotFoundError(`User with email ${email} not found`);
      }

      // Check type of OTP to verify, and verify accordingly
      if (type === otpSendEmailTypes.email) {
        // Verify email OTP
        if (user.emailVerificationToken !== otp) {
          throw new BadRequestError("Invalid OTP");
        }
        if (user.emailVerificationTokenExpires < new Date()) {
          // Remove expired token
          await prisma.user.update({
            where: { email },
            data: {
              emailVerificationToken: null,
              emailVerificationTokenExpires: null,
            },
          });
          throw new BadRequestError("OTP expired");
        }
        // Mark email as verified
        await prisma.user.update({
          where: { email },
          data: {
            emailVerificationToken: null,
            emailVerificationTokenExpires: null,
            emailVerified: true,
          },
        });
        return true;
      } else if (type === otpSendEmailTypes.password) {
        // Verify password reset OTP
        if (user.passwordResetToken !== otp) {
          throw new BadRequestError("Invalid OTP");
        }
        if (user.passwordResetTokenExpires < new Date()) {
          // Remove expired token
          await prisma.user.update({
            where: { email },
            data: {
              passwordResetToken: null,
              passwordResetTokenExpires: null,
            },
          });
          throw new BadRequestError("OTP expired");
        }
        // Clean up tokens after successful verification
        await prisma.user.update({
          where: { email },
          data: {
            passwordResetToken: null,
            passwordResetTokenExpires: null,
          },
        });
        return true;
      } else {
        // Invalid OTP type
        throw new BadRequestError("Invalid OTP type");
      }
    } catch (err) {
      console.error("Error in verifyOtp:", err);
      throw err;
    }
  }

  //! Method for sending email
  async sendEmail(email, subject, html) {
    try {
      await sendEmail({
        email,
        subject: subject,
        html: html,
      });
    } catch (err) {
      console.log("Error while sending email", err);
      throw err;
    }
  }
}

module.exports = new EmailOtpHandler();
