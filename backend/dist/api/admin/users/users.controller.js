"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.getUsers = getUsers;
exports.getUserById = getUserById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const users_service_1 = require("./users.service");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../../../db");
const mailer_1 = require("../../../utils/mailer");
const UPLOADS_DIR = path_1.default.join(__dirname, "../../uploads");
// CREATE
async function createUser(req, res) {
    try {
        console.log("📥 createUser hit. Body:", req.body, "File:", req.file?.filename);
        const avatar = req.file ? `/uploads/${req.file.filename}` : null;
        const user = await (0, users_service_1.createUser)({ ...req.body, avatar });
        console.log("✅ User created:", user);
        // Generate password reset token for first login
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days for first login
        // Insert reset token
        await db_1.db.query('INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)', [user.id, token, expires_at]);
        // Send welcome email with password reset link
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${token}`;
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
            // Set a timeout for email sending (15 seconds total)
            const emailPromise = (0, mailer_1.sendMail)(user.email, `Welcome to ${process.env.APP_NAME || 'Ticketing System'} - Set Your Password`, welcomeText, welcomeHtml);
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Email send timeout after 15 seconds')), 15000));
            await Promise.race([emailPromise, timeoutPromise]);
            console.log(`✅ Welcome email sent to ${user.email}`);
            res.status(201).json({
                ...user,
                emailSent: true
            });
        }
        catch (emailError) {
            const errorMessage = emailError.message || 'Unknown email error';
            console.error(`❌ Failed to send welcome email to ${user.email}:`, errorMessage);
            console.error(`📋 Reset URL for manual sharing: ${resetUrl}`);
            // Don't fail user creation if email fails - include reset URL in response
            res.status(201).json({
                ...user,
                emailSent: false,
                resetUrl: resetUrl, // Include URL so admin can manually share it
                emailError: errorMessage,
                message: `User created successfully, but email failed. Use the resetUrl to share the password reset link manually.`
            });
        }
    }
    catch (err) {
        console.error("❌ createUser error:", err.message);
        res.status(400).json({ message: err.message });
    }
}
// READ ALL
async function getUsers(_req, res) {
    try {
        const users = await (0, users_service_1.getAllUsers)();
        res.json(users);
    }
    catch (err) {
        res.status(500).json({ message: err.message });
    }
}
// READ ONE
async function getUserById(req, res) {
    try {
        const user = await (0, users_service_1.getUserById)(Number(req.params.id));
        if (!user)
            return res.status(404).json({ message: "User not found" });
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ message: err.message });
    }
}
// UPDATE
async function updateUser(req, res) {
    try {
        console.log("📥 updateUser hit. Params:", req.params, "Body:", req.body, "File:", req.file?.filename);
        const id = Number(req.params.id);
        const oldUser = await (0, users_service_1.getUserById)(id);
        if (!oldUser) {
            console.warn("⚠️ updateUser: User not found", id);
            return res.status(404).json({ message: "User not found" });
        }
        let avatar = oldUser.avatar;
        if (req.file) {
            avatar = `/uploads/${req.file.filename}`;
            console.log("🖼️ New avatar uploaded:", avatar);
        }
        const user = await (0, users_service_1.updateUser)(id, { ...req.body, avatar });
        console.log("✅ User updated:", user);
        res.json(user);
    }
    catch (err) {
        console.error("❌ updateUser error:", err.message);
        res.status(400).json({ message: err.message });
    }
}
// DELETE
async function deleteUser(req, res) {
    try {
        const id = Number(req.params.id);
        const deleted = await (0, users_service_1.deleteUser)(id);
        if (deleted && deleted.avatar) {
            const filePath = path_1.default.join(UPLOADS_DIR, path_1.default.basename(deleted.avatar));
            if (fs_1.default.existsSync(filePath))
                fs_1.default.unlinkSync(filePath);
        }
        res.json({ message: "User deleted" });
    }
    catch (err) {
        res.status(500).json({ message: err.message });
    }
}
//# sourceMappingURL=users.controller.js.map