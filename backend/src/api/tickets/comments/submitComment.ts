import { Request, Response } from "express";
import { db } from "../../../db";
import multer from "multer";
import { notifyNewComment } from "../../../utils/notifications";

const upload = multer({ dest: "uploads/" });

export const submitComment = [
  upload.single("file"),
  async (req: Request, res: Response) => {
    try {
      const { ticketId } = req.params;
      const { message, parent_id } = req.body;
      const file = req.file?.filename || null;
      const user = req.user as any;

      const userId = (user as any).id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized: missing user ID" });
      }

      await db.query(
        "INSERT INTO comments (ticket_id, user_id, comment, message, parent_id, attachment, created_at) VALUES ($1, $2, $3, $4, $5, $6, NOW())",
        [ticketId, userId, message || '', message, parent_id || null, file]
      );

      // Get user name and ticket subject for notification
      const userResult = await db.query("SELECT name FROM users WHERE id = $1", [userId]);
      const ticketResult = await db.query("SELECT subject FROM tickets WHERE id = $1", [ticketId]);
      
      if (userResult.rows.length > 0 && ticketResult.rows.length > 0) {
        await notifyNewComment(
          parseInt(ticketId),
          userId,
          userResult.rows[0].name,
          ticketResult.rows[0].subject
        );
      }

      res.json({ message: "Comment added" });
    } catch (error) {
      res.status(500).json({ message: "Failed to submit comment", error });
    }
  },
];