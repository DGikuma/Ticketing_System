"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitComment = void 0;
const db_1 = require("../../../db");
const multer_1 = __importDefault(require("multer"));
const notifications_1 = require("../../../utils/notifications");
const upload = (0, multer_1.default)({ dest: "uploads/" });
exports.submitComment = [
    upload.single("file"),
    async (req, res) => {
        try {
            const { ticketId } = req.params;
            const { message, parent_id } = req.body;
            const file = req.file?.filename || null;
            const user = req.user;
            const userId = user.id;
            if (!userId) {
                return res.status(401).json({ message: "Unauthorized: missing user ID" });
            }
            await db_1.db.query("INSERT INTO comments (ticket_id, user_id, comment, message, parent_id, attachment, created_at) VALUES ($1, $2, $3, $4, $5, $6, NOW())", [ticketId, userId, message || '', message, parent_id || null, file]);
            // Get user name and ticket subject for notification
            const userResult = await db_1.db.query("SELECT name FROM users WHERE id = $1", [userId]);
            const ticketResult = await db_1.db.query("SELECT subject FROM tickets WHERE id = $1", [ticketId]);
            if (userResult.rows.length > 0 && ticketResult.rows.length > 0) {
                await (0, notifications_1.notifyNewComment)(parseInt(ticketId), userId, userResult.rows[0].name, ticketResult.rows[0].subject);
            }
            res.json({ message: "Comment added" });
        }
        catch (error) {
            res.status(500).json({ message: "Failed to submit comment", error });
        }
    },
];
//# sourceMappingURL=submitComment.js.map