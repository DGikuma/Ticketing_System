"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.editComment = void 0;
const db_1 = require("../../../db");
const editComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { message } = req.body;
        await db_1.db.query("UPDATE comments SET comment = $1, message = $1, edited_at = NOW() WHERE id = $2", [message, id]);
        res.json({ message: "Comment edited" });
    }
    catch (error) {
        res.status(500).json({ message: "Failed to edit comment", error });
    }
};
exports.editComment = editComment;
//# sourceMappingURL=editComment.js.map