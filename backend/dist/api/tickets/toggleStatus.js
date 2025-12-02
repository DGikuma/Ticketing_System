"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleStatus = void 0;
const db_1 = require("../../db");
const toggleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.db.query("UPDATE tickets SET status = CASE WHEN status = 'open' THEN 'closed' ELSE 'open' END WHERE id = ?", [id]);
        res.json({ message: "Status toggled" });
    }
    catch (error) {
        res.status(500).json({ message: "Status toggle failed", error });
    }
};
exports.toggleStatus = toggleStatus;
//# sourceMappingURL=toggleStatus.js.map