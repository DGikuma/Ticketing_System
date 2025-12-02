"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addComment = exports.updateTicket = exports.getTicketById = exports.getAssignedTickets = void 0;
const db_1 = require("../../../db");
// ✅ Get tickets assigned to current user
const getAssignedTickets = async (req, res) => {
    console.log("⏩ getAssignedTickets called");
    console.log("User from middleware:", req.user);
    try {
        const userId = req.user.id; // from auth middleware
        console.log("Fetching tickets for userId:", userId);
        const tickets = await db_1.db.query(`SELECT t.id, t.subject, t.status, t.created_at as "createdAt",
              t.description, t.priority, t.assigned_to as "assignedTo"
       FROM tickets t
       WHERE t.assigned_to = $1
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
// ✅ Get single ticket with comments + attachments (supports numeric or string IDs)
const getTicketById = async (req, res) => {
    console.log("⏩ getTicketById called");
    console.log("Request params:", req.params);
    try {
        const { id } = req.params; // Keep as string
        if (!id) {
            console.warn("Missing ticket ID in request params");
            return res.status(400).json({ error: "Ticket ID is required" });
        }
        const ticket = await db_1.db.query(`SELECT t.id, t.subject, t.status, t.created_at as "createdAt",
              t.description, t.priority, t.assigned_to as "assignedTo"
       FROM tickets t
       WHERE t.id = $1`, [id]);
        if (ticket.rowCount === 0) {
            console.warn("Ticket not found for ID:", id);
            return res.status(404).json({ error: "Ticket not found" });
        }
        const comments = await db_1.db.query(`SELECT c.id, c.comment, c.created_at as "createdAt",
              u.id as "userId", u.name as "userName"
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.ticket_id = $1
       ORDER BY c.created_at ASC`, [id]);
        const attachments = await db_1.db.query(`SELECT id, file_name as "fileName", file_url as "fileUrl"
       FROM attachments
       WHERE ticket_id = $1`, [id]);
        console.log("Returning ticket with comments:", comments.rows.length, "attachments:", attachments.rows.length);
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
// ✅ Update ticket details (supports numeric or string IDs)
const updateTicket = async (req, res) => {
    console.log("⏩ updateTicket called");
    console.log("Request params:", req.params);
    console.log("Request body:", req.body);
    try {
        const { id } = req.params; // Keep as string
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
        if (assigned_to !== undefined) {
            const assignedInt = parseInt(assigned_to, 10);
            if (!isNaN(assignedInt)) {
                updates.assigned_to = assignedInt;
            }
            else {
                console.warn("Invalid assigned_to:", assigned_to);
                return res.status(400).json({ error: "assigned_to must be a valid integer" });
            }
        }
        if (Object.keys(updates).length === 0) {
            console.warn("No valid fields to update");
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
        const { rows } = await db_1.db.query(query, [...values, id]);
        if (rows.length === 0) {
            console.warn("Ticket not found for update ID:", id);
            return res.status(404).json({ error: "Ticket not found" });
        }
        console.log("Ticket updated successfully:", rows[0]);
        res.json(rows[0]);
    }
    catch (err) {
        console.error("❌ Error updating ticket:", err);
        res.status(500).json({ error: "Internal server error" });
    }
};
exports.updateTicket = updateTicket;
// ✅ Add comment to a ticket (supports numeric or string IDs)
const addComment = async (req, res) => {
    console.log("⏩ addComment called");
    console.log("Request params:", req.params);
    console.log("Request body:", req.body);
    console.log("User from middleware:", req.user);
    try {
        const { id } = req.params; // Keep as string
        const userId = req.user.id;
        const { comment } = req.body;
        if (!comment || comment.trim() === "") {
            console.warn("Comment is empty");
            return res.status(400).json({ error: "Comment cannot be empty" });
        }
        const result = await db_1.db.query(`INSERT INTO comments (ticket_id, user_id, comment, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, comment, created_at as "createdAt"`, [id, userId, comment]);
        console.log("Comment added:", result.rows[0]);
        res.json(result.rows[0]);
    }
    catch (err) {
        console.error("❌ Error adding comment:", err);
        res.status(500).json({ message: "Failed to add comment" });
    }
};
exports.addComment = addComment;
//# sourceMappingURL=assigned_ticket_controller.js.map