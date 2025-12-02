"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteComment = void 0;
const db_1 = require("../../../db");
const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.db.query("DELETE FROM comments WHERE id = $1", [id]);
        res.json({ message: "Comment deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to delete comment", error });
    }
};
exports.deleteComment = deleteComment;
//# sourceMappingURL=deleteComment.js.map