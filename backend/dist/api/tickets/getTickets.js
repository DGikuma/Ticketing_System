"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllTickets = void 0;
const db_1 = require("../../db");
const getAllTickets = async (req, res) => {
    try {
        const escalated = req.query.escalated === 'true';
        const query = escalated
            ? "SELECT * FROM tickets WHERE needs_escalation = true"
            : "SELECT * FROM tickets";
        const result = await db_1.db.query(query);
        res.json(result.rows);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch tickets", error });
    }
};
exports.getAllTickets = getAllTickets;
//# sourceMappingURL=getTickets.js.map