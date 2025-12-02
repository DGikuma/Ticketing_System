"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../db");
const mailer_1 = require("../utils/mailer");
const router = express_1.default.Router();
// 🔹 Request Reset Link
router.post('/requestReset', async (req, res) => {
    try {
        const { email } = req.body;
        // Validate input
        if (!email) {
            return res.status(400).json({
                error: 'Email is required',
                message: 'Email is required'
            });
        }
        // Find user by email
        const result = await db_1.db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            // Don't reveal if email exists (security best practice)
            return res.status(200).json({
                message: 'If an account exists with this email, a password reset link has been sent.'
            });
        }
        const user = result.rows[0];
        // Generate secure random token
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 1000 * 60 * 15); // 15 minutes
        // Delete any existing reset tokens for this user
        await db_1.db.query('DELETE FROM password_resets WHERE user_id = $1', [user.id]);
        // Insert new reset token
        await db_1.db.query('INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)', [user.id, token, expires_at]);
        // Create reset URL
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${token}`;
        // Send email
        try {
            const resetText = `Click to reset your password: ${resetUrl}\n\nThis link will expire in 15 minutes.`;
            const resetHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You requested to reset your password. Click the link below to reset it:</p>
          <p><a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a></p>
          <p>Or copy and paste this URL into your browser:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          <p><strong>This link will expire in 15 minutes.</strong></p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `;
            await (0, mailer_1.sendMail)(email, '🔐 Password Reset Request', resetText, resetHtml);
        }
        catch (emailError) {
            console.error('Error sending email:', emailError);
            // Delete the token if email fails
            await db_1.db.query('DELETE FROM password_resets WHERE token = $1', [token]);
            return res.status(500).json({
                error: 'Failed to send email',
                message: 'Failed to send password reset email. Please try again later.'
            });
        }
        res.json({ message: 'If an account exists with this email, a password reset link has been sent.' });
    }
    catch (error) {
        console.error('Error in requestReset:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to process password reset request. Please try again.'
        });
    }
});
// 🔹 Reset Password
// Frontend sends: POST /api/reset/reset-password with body { token, newPassword }
router.post('/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        // Validate input
        if (!token || !newPassword) {
            return res.status(400).json({
                error: 'Token and newPassword are required',
                message: 'Token and newPassword are required'
            });
        }
        // Validate password length
        if (newPassword.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters',
                message: 'Password must be at least 6 characters'
            });
        }
        // Find reset token in database
        const result = await db_1.db.query('SELECT * FROM password_resets WHERE token = $1 AND expires_at > NOW()', [token]);
        if (result.rows.length === 0) {
            return res.status(400).json({
                error: 'Invalid or expired token',
                message: 'Invalid or expired token'
            });
        }
        const reset = result.rows[0];
        // Hash the new password
        const hashed = await bcryptjs_1.default.hash(newPassword, 10);
        // Update user password and clear must_reset_password flag
        await db_1.db.query('UPDATE users SET password = $1, must_reset_password = FALSE WHERE id = $2', [hashed, reset.user_id]);
        // Delete all reset tokens for this user (security best practice)
        await db_1.db.query('DELETE FROM password_resets WHERE user_id = $1', [reset.user_id]);
        res.json({ message: 'Password updated successfully' });
    }
    catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to reset password. Please try again.'
        });
    }
});
exports.default = router;
//# sourceMappingURL=resetRoutes.js.map