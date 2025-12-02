"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAgents = void 0;
const db_1 = require("../../db");
const getAgents = async (req, res) => {
    try {
        const result = await db_1.db.query("SELECT id, fullname AS name, email FROM users WHERE status = 'agent'");
        res.json(result.rows);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to get agents", error });
    }
};
exports.getAgents = getAgents;
//# sourceMappingURL=getAgents.js.map