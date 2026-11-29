import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Creates and validates the SMTP Transporter
 */
export const createTransporter = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT?.trim() || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass
    },
    // Connection timeout safety
    connectionTimeout: 10000,
    greetingTimeout: 8000,
    socketTimeout: 15000
  });
};

/**
 * Verify transporter configuration on startup
 */
export const verifyTransporter = async () => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log('⚠️ [SMTP Status] SMTP credentials are not configured in environment.');
    console.log('💡 Note: Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in server/.env for live email delivery.');
    return false;
  }

  try {
    await transporter.verify();
    console.log(`✅ [SMTP Status] Connected successfully to mail server: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}`);
    return true;
  } catch (error) {
    console.error(`❌ [SMTP Status] Connection failed to ${process.env.SMTP_HOST}: ${error.message}`);
    return false;
  }
};

/**
 * Generic email sending helper with strict error reporting
 */
export const sendMail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || '"CivicLens Platform" <no-reply@civiclens.org>';

  if (!transporter) {
    const errorMsg = 'SMTP server is not configured in .env (Missing SMTP_HOST, SMTP_USER, or SMTP_PASS).';
    console.warn(`⚠️ [Email Delivery Blocked] To: ${to} | Subject: "${subject}" | Reason: ${errorMsg}`);
    return {
      success: false,
      delivered: false,
      error: errorMsg,
      code: 'SMTP_NOT_CONFIGURED'
    };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html
    });

    console.log(`📧 [Email Sent] MessageId: ${info.messageId} | Recipient: ${to} | Subject: "${subject}"`);
    return {
      success: true,
      delivered: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error(`❌ [Email Delivery Error] Failed sending to ${to}: ${error.message}`);
    return {
      success: false,
      delivered: false,
      error: error.message,
      code: error.code || 'SMTP_SEND_FAILED'
    };
  }
};

/**
 * Send Email Verification Token
 */
export const sendVerificationEmail = async ({ to, name, token }) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verifyUrl = `${clientUrl}/verify-email?token=${token}`;

  const subject = 'Verify your CivicLens citizen account';
  const text = `Hello ${name},\n\nThank you for registering with CivicLens. Please verify your email by clicking the link below:\n\n${verifyUrl}\n\nThis verification link expires in 24 hours.\n\nIf you did not create this account, please ignore this email.\n\nBest regards,\nThe CivicLens Team`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }
        .container { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header { background: #0f172a; padding: 32px 24px; text-align: center; color: #ffffff; }
        .logo { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .logo span { color: #14b8a6; }
        .content { padding: 32px 28px; line-height: 1.6; font-size: 15px; color: #334155; }
        .button-wrap { text-align: center; margin: 32px 0; }
        .button { background-color: #0d9488; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; display: inline-block; }
        .footer { background: #f1f5f9; padding: 20px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
        .code-box { background: #f8fafc; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 8px; word-break: break-all; font-family: monospace; font-size: 12px; color: #475569; margin-top: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Civic<span>Lens</span></div>
          <p style="margin: 6px 0 0; font-size: 13px; color: #94a3b8;">Smart Civic Issue Reporting & Resolution Platform</p>
        </div>
        <div class="content">
          <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Verify your email address</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>Thank you for joining <strong>CivicLens</strong>. To activate your account and start reporting and tracking civic infrastructure defects in your area, please verify your email address.</p>
          <div class="button-wrap">
            <a href="${verifyUrl}" class="button" target="_blank">Verify Email Address</a>
          </div>
          <p style="font-size: 13px; color: #64748b;">This verification link will expire in <strong>24 hours</strong>. If you did not sign up for CivicLens, please safely disregard this email.</p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">If the button above does not work, copy and paste this link into your browser:</p>
          <div class="code-box">${verifyUrl}</div>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CivicLens Civic Technology Platform. Built for transparent community resolution.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to, subject, html, text });
};

/**
 * Send Password Reset Token
 */
export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password?token=${token}`;

  const subject = 'Reset your CivicLens account password';
  const text = `Hello ${name},\n\nYou requested a password reset for your CivicLens account. Please click the link below to set a new password:\n\n${resetUrl}\n\nThis reset link expires in 1 hour.\n\nIf you did not request this, please ignore this email and your password will remain unchanged.\n\nBest regards,\nThe CivicLens Team`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }
        .container { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header { background: #0f172a; padding: 32px 24px; text-align: center; color: #ffffff; }
        .logo { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .logo span { color: #14b8a6; }
        .content { padding: 32px 28px; line-height: 1.6; font-size: 15px; color: #334155; }
        .button-wrap { text-align: center; margin: 32px 0; }
        .button { background-color: #e11d48; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; display: inline-block; }
        .footer { background: #f1f5f9; padding: 20px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
        .code-box { background: #f8fafc; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 8px; word-break: break-all; font-family: monospace; font-size: 12px; color: #475569; margin-top: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Civic<span>Lens</span></div>
          <p style="margin: 6px 0 0; font-size: 13px; color: #94a3b8;">Password Reset Request</p>
        </div>
        <div class="content">
          <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Reset Your Password</h2>
          <p>Hello <strong>${name}</strong>,</p>
          <p>We received a request to reset the password associated with your CivicLens account. Click the button below to choose a new password:</p>
          <div class="button-wrap">
            <a href="${resetUrl}" class="button" target="_blank">Reset Password</a>
          </div>
          <p style="font-size: 13px; color: #64748b;">This security link is valid for <strong>1 hour</strong>. If you did not make this request, your account is secure and you can safely ignore this email.</p>
          <div class="code-box">${resetUrl}</div>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CivicLens Civic Technology Platform.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to, subject, html, text });
};

/**
 * Send Welcome / Activation Confirmation Email
 */
export const sendWelcomeEmail = async ({ to, name }) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const loginUrl = `${clientUrl}/login`;

  const subject = 'Welcome to CivicLens – Your Account is Verified!';
  const text = `Hello ${name},\n\nYour CivicLens account has been successfully verified! You can now log in, submit reports on local issues, track municipal resolution in real-time, and engage with community maps.\n\nLog in here: ${loginUrl}\n\nBest regards,\nThe CivicLens Team`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${subject}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }
        .container { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header { background: #0f172a; padding: 32px 24px; text-align: center; color: #ffffff; }
        .logo { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .logo span { color: #14b8a6; }
        .content { padding: 32px 28px; line-height: 1.6; font-size: 15px; color: #334155; }
        .button-wrap { text-align: center; margin: 32px 0; }
        .button { background-color: #0d9488; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 700; font-size: 15px; display: inline-block; }
        .footer { background: #f1f5f9; padding: 20px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Civic<span>Lens</span></div>
          <p style="margin: 6px 0 0; font-size: 13px; color: #94a3b8;">Account Verified & Activated</p>
        </div>
        <div class="content">
          <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0;">Welcome aboard, ${name}! 🎉</h2>
          <p>Your email has been verified and your CivicLens citizen account is now active.</p>
          <p>You have full access to:</p>
          <ul>
            <li><strong>Report Civic Issues</strong> with photos and precise GPS mapping</li>
            <li><strong>Explainable Priority Scoring</strong> that helps fast-track critical safety hazards</li>
            <li><strong>Transparent Timeline Tracking</strong> to inspect progress as municipal teams respond</li>
          </ul>
          <div class="button-wrap">
            <a href="${loginUrl}" class="button" target="_blank">Access Your Dashboard</a>
          </div>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CivicLens Civic Technology Platform.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendMail({ to, subject, html, text });
};
