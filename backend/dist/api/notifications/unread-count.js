"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("../../db"); // adjust path based on your structure
const authMiddleware_1 = require("../../middleware/authMiddleware");
const router = express_1.default.Router();
// GET /api/notification/unread-count
router.get('/', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        // Get tickets assigned to this user
        const ticketsResult = await db_1.db.query(`SELECT id FROM tickets WHERE assigned_to = $1`, [userId]);
        const ticketIds = ticketsResult.rows.map(row => row.id);
        if (ticketIds.length === 0) {
            return res.json({ unreadCount: 0 });
        }
        // Count unread comments (exclude agent's own comments)
        const unreadResult = await db_1.db.query(`
      SELECT COUNT(*) FROM comments
      WHERE ticket_id = ANY($1::int[])
        AND user_id != $2
        AND created_at > (
          SELECT COALESCE(MAX(updated_at), '1970-01-01')
          FROM tickets 
          WHERE tickets.id = comments.ticket_id
        )
      `, [ticketIds, userId]);
        const unreadCount = parseInt(unreadResult.rows[0].count, 10);
        return res.json({ unreadCount });
    }
    catch (error) {
        console.error('Unread notifications error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.default = router;
//# sourceMappingURL=unread-count.js.map