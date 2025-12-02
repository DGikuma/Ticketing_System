"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getAllUsers = exports.getUserById = exports.createUser = void 0;
const db_1 = require("../../../db");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const createUser = async (user) => {
    const hashedPassword = await bcryptjs_1.default.hash(user.password, 10);
    const existing = await db_1.db.query("SELECT id FROM users WHERE email = $1", [user.email]);
    if (existing.rows.length > 0) {
        throw new Error("User with this email already exists");
    }
    // Set must_reset_password to TRUE for new users
    const result = await db_1.db.query("INSERT INTO users (name, email, password, role, must_reset_password) VALUES ($1, $2, $3, $4, $5) RETURNING *", [user.name, user.email, hashedPassword, user.role, true]);
    return result.rows[0];
};
exports.createUser = createUser;
const getUserById = async (id) => {
    const result = await db_1.db.query("SELECT id, name, email, role, created_at FROM users WHERE id = $1", [id]);
    return result.rows[0] || null;
};
exports.getUserById = getUserById;
const getAllUsers = async () => {
    const result = await db_1.db.query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC");
    return result.rows;
};
exports.getAllUsers = getAllUsers;
const updateUser = async (id, updates) => {
    const fields = [];
    const values = [];
    let idx = 1;
    if (updates.name) {
        fields.push(`name = $${idx++}`);
        values.push(updates.name);
    }
    if (updates.email) {
        fields.push(`email = $${idx++}`);
        values.push(updates.email);
    }
    if (updates.password) {
        const hashedPassword = await bcryptjs_1.default.hash(updates.password, 10);
        fields.push(`password = $${idx++}`);
        values.push(hashedPassword);
    }
    if (updates.role) {
        fields.push(`role = $${idx++}`);
        values.push(updates.role);
    }
    if (fields.length === 0)
        return (0, exports.getUserById)(id);
    values.push(id);
    const result = await db_1.db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = $${idx} RETURNING id, name, email, role, created_at`, values);
    return result.rows[0] || null;
};
exports.updateUser = updateUser;
const deleteUser = async (id) => {
    const result = await db_1.db.query("DELETE FROM users WHERE id = $1 RETURNING id, name, email, role, created_at", [id]);
    return result.rows[0] || null;
};
exports.deleteUser = deleteUser;
//# sourceMappingURL=users.service.js.map