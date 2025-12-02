"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resendWelcomeEmail = resendWelcomeEmail;
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../../../db");
const mailer_1 = require("../../../utils/mailer");
async function resendWelcomeEmail(req, res) {
    try {
        const { userId } = req.params;
        const userIdNum = Number(userId);
        if (!userIdNum || isNaN(userIdNum)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }
        // Get user details
        const userResult = await db_1.db.query("SELECT id, name, email, must_reset_password FROM users WHERE id = $1", [userIdNum]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        const user = userResult.rows[0];
        // Generate new password reset token
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
        // Delete any existing reset tokens for this user
        await db_1.db.query('DELETE FROM password_resets WHERE user_id = $1', [user.id]);
        // Insert new reset token
        await db_1.db.query('INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)', [user.id, token, expires_at]);
        // Create reset URL
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${token}`;
        // Prepare email content
        const welcomeText = `Welcome to ${process.env.APP_NAME || 'Ticketing System'}!\n\nYour account has been created. Please set your password by clicking the link below:\n\n${resetUrl}\n\nThis link will expire in 7 days.\n\nIf you didn't request this account, please contact your administrator.`;
        const welcomeHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">Welcome to ${process.env.APP_NAME || 'Ticketing System'}!</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="color: #333; font-size: 16px; line-height: 1.6;">Hello ${user.name},</p>
          <p style="color: #333; font-size: 16px; line-height: 1.6;">Your account has been created successfully. To get started, please set your password by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Set Your Password</a>
          </div>
          <p style="color: #666; font-size: 14px; line-height: 1.6;">Or copy and paste this URL into your browser:</p>
          <p style="color: #667eea; font-size: 12px; word-break: break-all; background: #fff; padding: 10px; border-radius: 5px; border: 1px solid #ddd;">${resetUrl}</p>
          <p style="color: #999; font-size: 12px; margin-top: 20px;"><strong>This link will expire in 7 days.</strong></p>
          <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 30px;">If you didn't request this account, please contact your administrator.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `;
        try {
            await (0, mailer_1.sendMail)(user.email, `Welcome to ${process.env.APP_NAME || 'Ticketing System'} - Set Your Password`, welcomeText, welcomeHtml);
            console.log(`✅ Welcome email resent to ${user.email}`);
            res.json({
                message: 'Welcome email sent successfully',
                resetUrl: resetUrl // Include URL in response in case email fails
            });
        }
        catch (emailError) {
            console.error(`❌ Failed to resend welcome email to ${user.email}:`, emailError.message);
            // Return the reset URL even if email fails, so admin can manually share it
            res.status(500).json({
                message: 'Failed to send email, but reset link generated',
                resetUrl: resetUrl,
                error: emailError.message
            });
        }
    }
    catch (err) {
        console.error("❌ resendWelcomeEmail error:", err.message);
        res.status(500).json({ message: err.message });
    }
}
//# sourceMappingURL=resendWelcomeEmail.js.map