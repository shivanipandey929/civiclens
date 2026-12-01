import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { getJwtSecret } from '../config/jwt.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail
} from '../config/email.js';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), { expiresIn: '30d' });
};

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

// @desc    Register a new user & dispatch verification email
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email address, and password.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const userRole = ['citizen', 'admin', 'field'].includes(role) ? role : 'citizen';

    // Create user as unverified so email verification flow works end to end
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : '',
      password,
      role: userRole,
      isVerified: false
    });

    const verificationRawToken = user.createEmailVerificationToken();
    await user.save();

    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      token: verificationRawToken
    });

    const smtpReady = isSmtpConfigured();

    res.status(201).json({
      success: true,
      message: emailResult.delivered
        ? 'Account registered successfully. Please check your inbox and verify your email to activate your account.'
        : 'Account created! Use the verification link to activate your account.',
      emailDelivered: emailResult.delivered,
      requiresVerification: true,
      email: user.email,
      devVerificationToken:
        !smtpReady || process.env.NODE_ENV !== 'production' ? verificationRawToken : undefined,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify citizen email with security token
// @route   POST /api/auth/verify-email
// @access  Public
export const verifyEmail = async (req, res, next) => {
  try {
    const token = req.body.token || req.query.token;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Verification token is required.'
      });
    }

    // Hash token to compare with database
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token. Please request a new verification email.'
      });
    }

    // Activate user account
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();

    // Send Welcome Email
    sendWelcomeEmail({ to: user.email, name: user.name }).catch((err) =>
      console.warn('Welcome email error:', err.message)
    );

    const authToken = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Your CivicLens account is now active.',
      token: authToken,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
export const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. You can log in directly.'
      });
    }

    // Generate fresh token
    const rawToken = user.createEmailVerificationToken();
    await user.save();

    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      token: rawToken
    });

    res.status(200).json({
      success: true,
      message: emailResult.delivered
        ? 'A new verification link has been sent to your email.'
        : `Verification link generated. Use the verification token to activate your account.`,
      emailDelivered: emailResult.delivered,
      devVerificationToken:
        !isSmtpConfigured() || process.env.NODE_ENV !== 'production' ? rawToken : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const identifier = (email || '').trim();
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { phone: identifier }
      ]
    }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Enforce email verification (seeded demo accounts are pre-verified)
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        message: 'Please verify your email address before signing in. Check your inbox or click Resend verification.',
        email: user.email
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request Password Reset Email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your account email address.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account registered with this email address.'
      });
    }

    // Create reset token
    const resetRawToken = user.createPasswordResetToken();
    await user.save();

    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      token: resetRawToken
    });

    res.status(200).json({
      success: true,
      message: emailResult.delivered
        ? 'A password reset link has been dispatched to your email address.'
        : `Could not send reset email: ${emailResult.error}`,
      emailDelivered: emailResult.delivered,
      devResetToken:
        !isSmtpConfigured() || process.env.NODE_ENV !== 'production' ? resetRawToken : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password with security token
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    // Hash token to compare with database
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link. Please submit a new request.'
      });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const authToken = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You are now logged in with your new credentials.',
      token: authToken,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.'
      });
    }

    res.json({
      success: true,
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details
// @route   PATCH /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change authenticated user password
// @route   PATCH /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password entered is incorrect.'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send 6-digit SMS OTP to verify phone number (Twilio if configured, dev fallback otherwise)
// @route   POST /api/auth/send-phone-otp
// @access  Private
export const sendPhoneOtp = async (req, res, next) => {
  try {
    const rawPhone = (req.body.phone || req.user.phone || '').trim();
    const digitsOnly = rawPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number (e.g. +919876543210).'
      });
    }

    const formattedPhone = rawPhone.startsWith('+')
      ? rawPhone.replace(/\s+/g, '')
      : `+91${digitsOnly.slice(-10)}`;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.phone = formattedPhone;
    user.isPhoneVerified = false;
    const otp = user.createPhoneOtp();
    await user.save();

    const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const fromNumber = process.env.TWILIO_FROM_NUMBER?.trim();

    let smsDelivered = false;
    let smsError = null;

    if (sid && authToken && fromNumber) {
      try {
        const body = new URLSearchParams({
          To: formattedPhone,
          From: fromNumber,
          Body: `CivicLens Verification OTP: ${otp}. Valid for 10 minutes.`
        });
        const twilioRes = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body.toString()
          }
        );
        if (twilioRes.ok) {
          smsDelivered = true;
        } else {
          const errBody = await twilioRes.text();
          smsError = `Twilio SMS failed (${twilioRes.status}): ${errBody}`;
        }
      } catch (err) {
        smsError = err.message;
      }
    } else {
      console.log(`[SMS OTP Dev Mode] To: ${formattedPhone} | OTP: ${otp}`);
    }

    res.status(200).json({
      success: true,
      smsDelivered,
      phone: formattedPhone,
      message: smsDelivered
        ? `A 6-digit OTP was sent via SMS to ${formattedPhone}.`
        : 'Twilio SMS not configured in .env. Use the Dev Mode OTP shown below.',
      smsNotice: smsError || undefined,
      devOtp: !smsDelivered && process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify 6-digit SMS OTP for user's phone number
// @route   POST /api/auth/verify-phone-otp
// @access  Private
export const verifyPhoneOtp = async (req, res, next) => {
  try {
    const otp = (req.body.otp || '').trim();
    if (!otp || otp.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'Please enter the 6-digit OTP.'
      });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    const user = await User.findOne({
      _id: req.user._id,
      phoneOtp: hashedOtp,
      phoneOtpExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP. Please request a new OTP.'
      });
    }

    user.isPhoneVerified = true;
    user.phoneOtp = undefined;
    user.phoneOtpExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Mobile number verified successfully!',
      user: user.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
};
