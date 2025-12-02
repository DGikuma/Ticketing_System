"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.addComment = exports.updateTicket = exports.getTicketById = exports.getAssignedTickets = void 0;
const db_1 = require("../../db");
const notifications_1 = require("../../utils/notifications");
// ✅ Helper: normalize ticket ID (accepts string/number)
const normalizeId = (id) => {
    if (!id)
        return null;
    const parsed = parseInt(id, 10);
    return isNaN(parsed) ? null : parsed;
};
// ✅ Get tickets assigned to current user
const getAssignedTickets = async (req, res) => {
    console.log("⏩ getAssignedTickets called");
    console.log("User from middleware:", req.user);
    try {
        const userId = req.user.id;
        console.log("Fetching tickets for userId:", userId);
        const tickets = await db_1.db.query(`SELECT t.id, t.subject, t.status, t.created_at as "createdAt",
              t.description, t.priority,
              u.id as "agentId", u.name as "agentName", u.email as "agentEmail"
       FROM tickets t
       JOIN users u ON u.id = t.assigned_to
       WHERE u.id = $1
       ORDER BY t.created_at DESC`, [userId]);
        console.log("Tickets fetched:", tickets.rows.length);
        res.json({ tickets: tickets.rows });
    }
    catch (err) {
        console.error("❌ Error fetching tickets", err);
        res.status(500).json({ message: "Failed to fetch tickets" });
    }
};
exports.getAssignedTickets = getAssignedTickets;
// ✅ Get single ticket with comments + attachments
const getTicketById = async (req, res) => {
    console.log("⏩ getTicketById called");
    console.log("Request params:", req.params);
    try {
        const ticketId = normalizeId(req.params.id);
        if (!ticketId) {
            console.warn("Invalid ticket ID:", req.params.id);
            return res.status(400).json({ error: "Invalid ticket ID" });
        }
        const ticket = await db_1.db.query(`SELECT t.id, t.subject, t.status, t.created_at as "createdAt",
              t.description, t.priority,
              u.id as "agentId", u.name as "agentName", u.email as "agentEmail"
       FROM tickets t
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.id = $1`, [ticketId]);
        if (ticket.rowCount === 0) {
            console.warn("Ticket not found for ID:", ticketId);
            return res.status(404).json({ error: "Ticket not found" });
        }
        const comments = await db_1.db.query(`SELECT c.id, c.comment, c.created_at as "createdAt",
              u.id as "userId", u.name as "userName"
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.ticket_id = $1
       ORDER BY c.created_at ASC`, [ticketId]);
        const attachments = await db_1.db.query(`SELECT id, file_name as "fileName", file_url as "fileUrl"
       FROM attachments
       WHERE ticket_id = $1`, [ticketId]);
        res.json({
            ...ticket.rows[0],
            comments: comments.rows,
            attachments: attachments.rows,
        });
    }
    catch (err) {
        console.error("❌ Error fetching ticket:", err);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.getTicketById = getTicketById;
// ✅ Update ticket details
const updateTicket = async (req, res) => {
    console.log("⏩ updateTicket called");
    console.log("Request params:", req.params);
    console.log("Request body:", req.body);
    try {
        const ticketId = normalizeId(req.params.id);
        if (!ticketId) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }
        const { subject, description, status, priority, assigned_to } = req.body;
        const updates = {};
        if (subject !== undefined)
            updates.subject = subject;
        if (description !== undefined)
            updates.description = description;
        if (status !== undefined)
            updates.status = status;
        if (priority !== undefined)
            updates.priority = priority;
        let assignedInt = null;
        if (assigned_to !== undefined) {
            assignedInt = normalizeId(assigned_to);
            if (assignedInt) {
                updates.assigned_to = assignedInt;
            }
            else {
                return res.status(400).json({ error: "assigned_to must be a valid integer" });
            }
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "No valid fields to update" });
        }
        const setClauses = Object.keys(updates).map((key, idx) => `${key} = $${idx + 1}`);
        const values = Object.values(updates);
        setClauses.push(`updated_at = now()`);
        const query = `
      UPDATE tickets 
      SET ${setClauses.join(", ")}
      WHERE id = $${values.length + 1}
      RETURNING *;
    `;
        const { rows } = await db_1.db.query(query, [...values, ticketId]);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Ticket not found" });
        }
        const updatedTicket = rows[0];
        // Notify agent if ticket was assigned/reassigned
        if (assigned_to !== undefined && assignedInt) {
            try {
                const { notifyTicketAssignment } = await Promise.resolve().then(() => __importStar(require("../../utils/notifications")));
                await notifyTicketAssignment(ticketId, assignedInt, updatedTicket.subject);
            }
            catch (notifyError) {
                console.error("❌ Failed to notify agent of assignment:", notifyError.message);
                // Don't fail the update if notification fails
            }
        }
        res.json(updatedTicket);
    }
    catch (err) {
        console.error("❌ Error updating ticket:", err);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.updateTicket = updateTicket;
// ✅ Add comment
const addComment = async (req, res) => {
    console.log("⏩ addComment called");
    console.log("Request params:", req.params);
    console.log("Request body:", req.body);
    console.log("User from middleware:", req.user);
    try {
        const ticketId = normalizeId(req.params.id);
        if (!ticketId) {
            return res.status(400).json({ error: "Invalid ticket ID" });
        }
        const userId = req.user.id;
        const { comment } = req.body;
        const result = await db_1.db.query(`INSERT INTO comments (ticket_id, user_id, comment, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, comment, created_at as "createdAt"`, [ticketId, userId, comment]);
        // Get user name and ticket subject for notification
        const userResult = await db_1.db.query("SELECT name FROM users WHERE id = $1", [userId]);
        const ticketResult = await db_1.db.query("SELECT subject FROM tickets WHERE id = $1", [ticketId]);
        if (userResult.rows.length > 0 && ticketResult.rows.length > 0) {
            await (0, notifications_1.notifyNewComment)(ticketId, userId, userResult.rows[0].name, ticketResult.rows[0].subject);
        }
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error adding comment", err);
        res.status(500).json({ message: "Failed to add comment" });
    }
};
exports.addComment = addComment;
//# sourceMappingURL=assigned_ticket_controller.js.map