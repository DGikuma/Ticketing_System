"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserTickets = void 0;
const db_1 = require("../../db");
const authMiddleware_1 = require("../../middleware/authMiddleware");
exports.getUserTickets = [
    authMiddleware_1.authMiddleware,
    async (req, res) => {
        try {
            const user = req.user;
            if (!user || !user.email) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            const result = await db_1.db.query('SELECT * FROM tickets WHERE created_by = $1 ORDER BY created_at DESC', [user.email]);
            return res.status(200).json({ tickets: result.rows });
        }
        catch (err) {
            console.error('Failed to fetch tickets:', err);
            return res.status(500).json({ error: 'Server error' });
        }
    }
];
//# sourceMappingURL=users.js.map