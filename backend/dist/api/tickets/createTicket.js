"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTicket = void 0;
const db_1 = require("../../db");
const notifications_1 = require("../../utils/notifications");
const createTicket = async (req, res) => {
    const user = req.user; // populated by verifyToken middleware
    if (!user || !user.email) {
        return res.status(401).json({ message: "Unauthorized: missing user data" });
    }
    const { subject, description, priority, status = "open", department_id, assigned_to, } = req.body;
    const created_by = user.email;
    const attachment_url = req.file?.path || null;
    try {
        const result = await db_1.db.query(`INSERT INTO tickets
      (subject, description, priority, status, created_by, department_id, assigned_to, attachment_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`, [
            subject,
            description,
            priority,
            status,
            created_by,
            department_id || null,
            assigned_to || null,
            attachment_url,
        ]);
        const ticketId = result.rows[0].id;
        // Notify assigned agent if ticket was assigned
        if (assigned_to) {
            await (0, notifications_1.notifyTicketAssignment)(ticketId, assigned_to, subject);
        }
        // Always notify admins about new tickets
        await (0, notifications_1.notifyAdminsNewTicket)(ticketId, subject, priority || 'Medium', assigned_to || undefined);
        // Notify admins about high priority tickets
        if (priority && (priority.toLowerCase() === 'high' || priority === 'High')) {
            await (0, notifications_1.notifyAdminsHighPriority)(ticketId, subject);
        }
        res.status(201).json({ message: "Ticket created successfully", ticketId });
    }
    catch (error) {
        console.error("Error creating ticket:", error);
        res.status(500).json({ message: "Error creating ticket", error });
    }
};
exports.createTicket = createTicket;
//# sourceMappingURL=createTicket.js.map