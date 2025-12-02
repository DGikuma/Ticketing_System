"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../../db");
const resetPassword = async (req, res) => {
    const { token, password } = req.body;
    if (!token || !password) {
        return res.status(400).json({ message: "Token and password are required." });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.RESET_TOKEN_SECRET);
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        await db_1.db.query("UPDATE users SET password = $1 WHERE id = $2", [
            hashedPassword,
            decoded.id,
        ]);
        return res.status(200).json({ message: "Password has been reset successfully." });
    }
    catch (err) {
        console.error("Error in resetPassword:", err);
        return res.status(400).json({ message: "Invalid or expired token." });
    }
};
exports.resetPassword = resetPassword;
//# sourceMappingURL=reset-password.js.map