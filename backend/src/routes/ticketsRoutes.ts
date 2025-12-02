import { Router, Request, Response } from "express";
import { db } from "../db";
import { authMiddleware } from "../middleware/authMiddleware";
import { getTickets } from "../api/tickets/ticket";
import { createTicket } from "../api/tickets/createTicket";
import multer from "multer";
import { notifyTicketAssignment, notifyStatusChange, notifyEscalation } from "../utils/notifications";

const router = Router();
const upload = multer({ dest: "uploads/" });

/**
 * ✅ Create new ticket (with file upload support)
 */
router.post("/", authMiddleware, upload.single("file"), createTicket);

/**
 * ✅ Get all tickets
 */
router.get("/", authMiddleware, getTickets);

/**
 * ✅ Get single ticket details
 */
router.get("/:id", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }

  try {
    const result = await db.query("SELECT * FROM tickets WHERE id = $1", [ticketId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error fetching ticket:", err);
    res.status(500).json({ message: "Failed to fetch ticket" });
  }
});

/**
 * ✅ Assign ticket to an agent
 */
router.patch("/:id/assign", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  const { agentId } = req.body;

  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }
  if (!agentId) {
    return res.status(400).json({ message: "agentId is required" });
  }

  try {
    const ticketRes = await db.query("SELECT id FROM tickets WHERE id = $1", [ticketId]);
    if (ticketRes.rowCount === 0) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const agentRes = await db.query(
      "SELECT id, name FROM users WHERE id = $1 AND role = 'agent'",
      [agentId]
    );
    if (agentRes.rowCount === 0) {
      return res.status(404).json({ message: "Agent not found" });
    }

    const updatedTicket = await db.query(
      "UPDATE tickets SET assigned_to = $1 WHERE id = $2 RETURNING *",
      [agentId, ticketId]
    );

    // Notify the assigned agent
    const ticket = updatedTicket.rows[0];
    await notifyTicketAssignment(ticketId, agentId, ticket.subject);

    res.json({
      assigned_to_name: agentRes.rows[0].name,
      ticket: updatedTicket.rows[0],
    });
  } catch (error) {
    console.error("❌ Error assigning ticket:", error);
    res.status(500).json({ message: "Failed to assign ticket" });
  }
});

/**
 * ✅ Escalate ticket
 */
router.patch("/:id/escalate", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }

  try {
    const result = await db.query(
      "UPDATE tickets SET needs_escalation = TRUE WHERE id = $1 RETURNING *",
      [ticketId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    
    // Notify about escalation
    const ticket = result.rows[0];
    await notifyEscalation(ticketId, ticket.subject);

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error escalating ticket:", err);
    res.status(500).json({ message: "Failed to escalate ticket" });
  }
});

/**
 * ✅ Update ticket status
 */
router.patch("/:id/status", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }
  if (!status) {
    return res.status(400).json({ message: "status is required" });
  }

  try {
    const result = await db.query(
      "UPDATE tickets SET status = $1 WHERE id = $2 RETURNING *",
      [status, ticketId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    
    // Notify about status change
    const ticket = result.rows[0];
    const userId = (req as any).user?.id;
    if (userId) {
      await notifyStatusChange(ticketId, status, ticket.subject, userId);
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error updating ticket status:", err);
    res.status(500).json({ message: "Failed to update status" });
  }
});

/**
 * ✅ Add comment to ticket
 */
router.post("/:id/comments", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  const { userId, comment } = req.body;

  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }
  if (!comment) {
    return res.status(400).json({ message: "comment is required" });
  }

  try {
    const ticketRes = await db.query("SELECT id FROM tickets WHERE id = $1", [ticketId]);
    if (ticketRes.rowCount === 0) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const result = await db.query(
      "INSERT INTO comments (ticket_id, user_id, comment, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [ticketId, userId, comment]
    );

    // Get user name and ticket subject for notification
    const userResult = await db.query("SELECT name FROM users WHERE id = $1", [userId]);
    const ticketResult = await db.query("SELECT subject FROM tickets WHERE id = $1", [ticketId]);
    
    if (userResult.rows.length > 0 && ticketResult.rows.length > 0) {
      const { notifyNewComment } = require("../utils/notifications");
      await notifyNewComment(
        ticketId,
        userId,
        userResult.rows[0].name,
        ticketResult.rows[0].subject
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error adding comment:", err);
    res.status(500).json({ message: "Failed to add comment" });
  }
});

/**
 * ✅ Get comments for a ticket
 */
router.get("/:id/comments", authMiddleware, async (req: Request, res: Response) => {
  const ticketId = parseInt(req.params.id, 10);
  if (isNaN(ticketId)) {
    return res.status(400).json({ message: "Invalid ticket ID" });
  }

  try {
    const result = await db.query(
      "SELECT c.*, u.name AS user_name FROM comments c JOIN users u ON c.user_id = u.id WHERE c.ticket_id = $1 ORDER BY c.created_at ASC",
      [ticketId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching comments:", err);
    res.status(500).json({ message: "Failed to fetch comments" });
  }
});

export default router;
