"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authMiddleware_1 = require("../middleware/authMiddleware");
const db_1 = require("../db");
const router = express_1.default.Router();
// GET /api/users - Fetch all users (admin only)
router.get('/', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const { role } = req.user;
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden: Admins only' });
        }
        const result = await db_1.db.query('SELECT id, name, email, role, department FROM users ORDER BY id DESC');
        res.json(result.rows);
    }
    catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=user.js.map