import { Request, Response } from "express";
import { db } from "../../db";
import { notifyTicketAssignment, notifyAdminsNewTicket, notifyAdminsHighPriority } from "../../utils/notifications";

export const createTicket = async (req: Request, res: Response) => {
  const user = req.user; // populated by verifyToken middleware

  if (!user || !user.email) {
    return res.status(401).json({ message: "Unauthorized: missing user data" });
  }

  const {
    subject,
    description,
    priority,
    status = "open",
    department_id,
    assigned_to,
  } = req.body;

  const created_by = user.email; 
  const attachment_url = req.file?.path || null;

  try {
    const result = await db.query(
      `INSERT INTO tickets
      (subject, description, priority, status, created_by, department_id, assigned_to, attachment_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        subject,
        description,
        priority,
        status,
        created_by,
        department_id || null,
        assigned_to || null,
        attachment_url,
      ]
    );

    const ticketId = result.rows[0].id;

    // Notify assigned agent if ticket was assigned
    if (assigned_to) {
      await notifyTicketAssignment(ticketId, assigned_to, subject);
    }

    // Always notify admins about new tickets
    await notifyAdminsNewTicket(ticketId, subject, priority || 'Medium', assigned_to || undefined);

    // Notify admins about high priority tickets
    if (priority && (priority.toLowerCase() === 'high' || priority === 'High')) {
      await notifyAdminsHighPriority(ticketId, subject);
    }

    res.status(201).json({ message: "Ticket created successfully", ticketId });
  } catch (error) {
    console.error("Error creating ticket:", error);
    res.status(500).json({ message: "Error creating ticket", error });
  }
};
