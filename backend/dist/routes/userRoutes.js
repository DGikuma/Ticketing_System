"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("../db");
const router = express_1.default.Router();
// Fetch all users
router.get('/', async (_, res) => {
    try {
        const result = await db_1.db.query('SELECT id, name, email, role, department, created_at FROM users ORDER BY id DESC');
        res.json(result.rows);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch users', error: err });
    }
});
// Fetch agents only
router.get('/agents', async (_, res) => {
    try {
        const result = await db_1.db.query('SELECT id, name FROM users WHERE role = $1', ['agent']);
        res.json(result.rows);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch agents', error: err });
    }
});
// Fetch single user by ID
router.get('/:id', async (req, res) => {
    try {
        const result = await db_1.db.query('SELECT id, name, email, role FROM users WHERE id = $1', [req.params.id]);
        const user = result.rows[0];
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch user', error: err });
    }
});
exports.default = router;
//# sourceMappingURL=userRoutes.js.map