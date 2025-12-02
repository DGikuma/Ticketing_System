"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("../db");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// GET /api/notifications - Get all notifications for user (or all agent notifications if admin)
router.get("/", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        let result;
        // If admin, get all notifications for agents
        if (userRole === 'admin') {
            result = await db_1.db.query(`SELECT 
          n.id,
          n.user_id,
          n.ticket_id,
          n.type,
          n.message,
          n.read,
          n.created_at,
          n.read_at,
          t.subject as ticket_subject,
          u.name as user_name,
          u.email as user_email,
          u.role as user_role
        FROM notifications n
        LEFT JOIN tickets t ON n.ticket_id = t.id
        LEFT JOIN users u ON n.user_id = u.id
        WHERE u.role IN ('agent', 'support') OR n.user_id = $1
        ORDER BY n.created_at DESC
        LIMIT 500`, [userId]);
        }
        else {
            // Regular users/agents see only their own notifications
            result = await db_1.db.query(`SELECT 
          n.id,
          n.user_id,
          n.ticket_id,
          n.type,
          n.message,
          n.read,
          n.created_at,
          n.read_at,
          t.subject as ticket_subject,
          u.name as user_name,
          u.email as user_email,
          u.role as user_role
        FROM notifications n
        LEFT JOIN tickets t ON n.ticket_id = t.id
        LEFT JOIN users u ON n.user_id = u.id
        WHERE n.user_id = $1
        ORDER BY n.created_at DESC
        LIMIT 100`, [userId]);
        }
        res.json(result.rows);
    }
    catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
// GET /api/notifications/unread-count - Get unread notification count
router.get("/unread-count", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        let result;
        // If admin, count all unread notifications for agents AND admin's own notifications
        if (userRole === 'admin') {
            result = await db_1.db.query(`SELECT COUNT(*) as count
        FROM notifications n
        JOIN users u ON n.user_id = u.id
        WHERE ((u.role IN ('agent', 'support') OR n.user_id = $1) AND n.read = FALSE)`, [userId]);
        }
        else {
            // Regular users/agents see only their own unread count
            result = await db_1.db.query(`SELECT COUNT(*) as count
        FROM notifications
        WHERE user_id = $1 AND read = FALSE`, [userId]);
        }
        const unreadCount = parseInt(result.rows[0].count, 10);
        // Return both formats for compatibility
        res.json({
            unreadCount,
            unread: unreadCount,
            count: unreadCount
        });
    }
    catch (error) {
        console.error("Unread notification error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
// PATCH /api/notifications/mark-read - Mark all notifications as read
// Admins can mark their own notifications as read (not agent notifications)
router.patch("/mark-read", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        // Always mark only the user's own notifications as read
        await db_1.db.query(`UPDATE notifications 
      SET read = TRUE, read_at = NOW()
      WHERE user_id = $1 AND read = FALSE`, [userId]);
        res.json({ message: "All your notifications marked as read" });
    }
    catch (error) {
        console.error("Error marking notifications as read:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
// PATCH /api/notifications/:id/read - Mark single notification as read
router.patch("/:id/read", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const notificationId = parseInt(req.params.id, 10);
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        if (isNaN(notificationId)) {
            return res.status(400).json({ error: "Invalid notification ID" });
        }
        const result = await db_1.db.query(`UPDATE notifications 
      SET read = TRUE, read_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING *`, [notificationId, userId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Notification not found" });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error("Error marking notification as read:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
// DELETE /api/notifications/:id - Delete a notification
router.delete("/:id", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const notificationId = parseInt(req.params.id, 10);
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        if (isNaN(notificationId)) {
            return res.status(400).json({ error: "Invalid notification ID" });
        }
        const result = await db_1.db.query(`DELETE FROM notifications 
      WHERE id = $1 AND user_id = $2
      RETURNING id`, [notificationId, userId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Notification not found" });
        }
        res.json({ message: "Notification deleted" });
    }
    catch (error) {
        console.error("Error deleting notification:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
exports.default = router;
//# sourceMappingURL=notificationsRoutes.js.map