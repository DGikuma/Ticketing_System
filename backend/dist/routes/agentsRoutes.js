"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
/**
 * GET /api/agents
 * Fetch all users with role = agent
 */
router.get("/", authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const result = await db_1.db.query("SELECT id, name FROM users WHERE role = 'agent' ORDER BY name ASC");
        res.json(result.rows);
    }
    catch (err) {
        console.error("Error fetching agents:", err);
        res.status(500).json({ message: "Failed to fetch agents" });
    }
});
exports.default = router;
//# sourceMappingURL=agentsRoutes.js.map