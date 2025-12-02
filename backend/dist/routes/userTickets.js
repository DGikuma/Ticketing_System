"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/userTickets.ts
const express_1 = require("express");
const db_1 = require("../db");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.get('/user', authMiddleware_1.authMiddleware, async (req, res) => {
    const user = req.user;
    if (!user?.email) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        const result = await db_1.db.query(`SELECT * FROM tickets WHERE created_by = $1 ORDER BY created_at DESC`, [user.email]);
        res.status(200).json({ tickets: result.rows });
    }
    catch (error) {
        console.error('Error fetching user tickets:', error);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=userTickets.js.map