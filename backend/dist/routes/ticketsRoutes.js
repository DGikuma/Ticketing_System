"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const authMiddleware_1 = require("../middleware/authMiddleware");
const ticket_1 = require("../api/tickets/ticket");
const createTicket_1 = require("../api/tickets/createTicket");
const multer_1 = __importDefault(require("multer"));
const notifications_1 = require("../utils/notifications");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({ dest: "uploads/" });
/**
 * ✅ Create new ticket (with file upload support)
 */
router.post("/", authMiddleware_1.authMiddleware, upload.single("file"), createTicket_1.createTicket);
/**
 * ✅ Get all tickets
 */
router.get("/", authMiddleware_1.authMiddleware, ticket_1.getTickets);
/**
 * ✅ Get single ticket details
 */
router.get("/:id", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    try {
        const result = await db_1.db.query("SELECT * FROM tickets WHERE id = $1", [ticketId]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error fetching ticket:", err);
        res.status(500).json({ message: "Failed to fetch ticket" });
    }
});
/**
 * ✅ Assign ticket to an agent
 */
router.patch("/:id/assign", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    const { agentId } = req.body;
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    if (!agentId) {
        return res.status(400).json({ message: "agentId is required" });
    }
    try {
        const ticketRes = await db_1.db.query("SELECT id FROM tickets WHERE id = $1", [ticketId]);
        if (ticketRes.rowCount === 0) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        const agentRes = await db_1.db.query("SELECT id, name FROM users WHERE id = $1 AND role = 'agent'", [agentId]);
        if (agentRes.rowCount === 0) {
            return res.status(404).json({ message: "Agent not found" });
        }
        const updatedTicket = await db_1.db.query("UPDATE tickets SET assigned_to = $1 WHERE id = $2 RETURNING *", [agentId, ticketId]);
        // Notify the assigned agent
        const ticket = updatedTicket.rows[0];
        await (0, notifications_1.notifyTicketAssignment)(ticketId, agentId, ticket.subject);
        res.json({
            assigned_to_name: agentRes.rows[0].name,
            ticket: updatedTicket.rows[0],
        });
    }
    catch (error) {
        console.error("❌ Error assigning ticket:", error);
        res.status(500).json({ message: "Failed to assign ticket" });
    }
});
/**
 * ✅ Escalate ticket
 */
router.patch("/:id/escalate", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    try {
        const result = await db_1.db.query("UPDATE tickets SET needs_escalation = TRUE WHERE id = $1 RETURNING *", [ticketId]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        // Notify about escalation
        const ticket = result.rows[0];
        await (0, notifications_1.notifyEscalation)(ticketId, ticket.subject);
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error escalating ticket:", err);
        res.status(500).json({ message: "Failed to escalate ticket" });
    }
});
/**
 * ✅ Update ticket status
 */
router.patch("/:id/status", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    const { status } = req.body;
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    if (!status) {
        return res.status(400).json({ message: "status is required" });
    }
    try {
        const result = await db_1.db.query("UPDATE tickets SET status = $1 WHERE id = $2 RETURNING *", [status, ticketId]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        // Notify about status change
        const ticket = result.rows[0];
        const userId = req.user?.id;
        if (userId) {
            await (0, notifications_1.notifyStatusChange)(ticketId, status, ticket.subject, userId);
        }
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error updating ticket status:", err);
        res.status(500).json({ message: "Failed to update status" });
    }
});
/**
 * ✅ Add comment to ticket
 */
router.post("/:id/comments", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    const { userId, comment } = req.body;
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    if (!comment) {
        return res.status(400).json({ message: "comment is required" });
    }
    try {
        const ticketRes = await db_1.db.query("SELECT id FROM tickets WHERE id = $1", [ticketId]);
        if (ticketRes.rowCount === 0) {
            return res.status(404).json({ message: "Ticket not found" });
        }
        const result = await db_1.db.query("INSERT INTO comments (ticket_id, user_id, comment, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *", [ticketId, userId, comment]);
        // Get user name and ticket subject for notification
        const userResult = await db_1.db.query("SELECT name FROM users WHERE id = $1", [userId]);
        const ticketResult = await db_1.db.query("SELECT subject FROM tickets WHERE id = $1", [ticketId]);
        if (userResult.rows.length > 0 && ticketResult.rows.length > 0) {
            const { notifyNewComment } = require("../utils/notifications");
            await notifyNewComment(ticketId, userId, userResult.rows[0].name, ticketResult.rows[0].subject);
        }
        res.status(201).json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error adding comment:", err);
        res.status(500).json({ message: "Failed to add comment" });
    }
});
/**
 * ✅ Get comments for a ticket
 */
router.get("/:id/comments", authMiddleware_1.authMiddleware, async (req, res) => {
    const ticketId = parseInt(req.params.id, 10);
    if (isNaN(ticketId)) {
        return res.status(400).json({ message: "Invalid ticket ID" });
    }
    try {
        const result = await db_1.db.query("SELECT c.*, u.name AS user_name FROM comments c JOIN users u ON c.user_id = u.id WHERE c.ticket_id = $1 ORDER BY c.created_at ASC", [ticketId]);
        res.json(result.rows);
    }
    catch (err) {
        console.error("❌ Error fetching comments:", err);
        res.status(500).json({ message: "Failed to fetch comments" });
    }
});
exports.default = router;
//# sourceMappingURL=ticketsRoutes.js.map