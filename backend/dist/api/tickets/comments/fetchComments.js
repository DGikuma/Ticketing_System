"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchComments = void 0;
const db_1 = require("../../../db");
const fetchComments = async (req, res) => {
    try {
        const { ticketId } = req.params;
        // ✅ PostgreSQL-compatible query
        const result = await db_1.db.query("SELECT * FROM comments WHERE ticket_id = $1 ORDER BY created_at ASC", [ticketId]);
        res.json(result.rows);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch comments", error });
    }
};
exports.fetchComments = fetchComments;
//# sourceMappingURL=fetchComments.js.map