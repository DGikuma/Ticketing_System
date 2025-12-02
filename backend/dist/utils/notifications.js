"use strict";
/**
 * Notification Utility Functions
 * Creates notifications for various events in the system
 */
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
exports.createNotification = createNotification;
exports.notifyTicketAssignment = notifyTicketAssignment;
exports.notifyNewComment = notifyNewComment;
exports.notifyStatusChange = notifyStatusChange;
exports.notifyEscalation = notifyEscalation;
exports.notifyAdminsNewTicket = notifyAdminsNewTicket;
exports.notifyAdminsHighPriority = notifyAdminsHighPriority;
const db_1 = require("../db");
/**
 * Create a notification for a user
 */
async function createNotification(data) {
    try {
        const result = await db_1.db.query(`INSERT INTO notifications (user_id, ticket_id, type, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id`, [data.userId, data.ticketId || null, data.type, data.message]);
        return result.rows[0]?.id || null;
    }
    catch (error) {
        console.error('Error creating notification:', error);
        return null;
    }
}
/**
 * Notify user when ticket is assigned to them (in-app + email)
 */
async function notifyTicketAssignment(ticketId, assignedToUserId, ticketSubject) {
    // Create in-app notification
    await createNotification({
        userId: assignedToUserId,
        ticketId,
        type: 'assignment',
        message: `🎫 New ticket assigned to you: "${ticketSubject}"`
    });
    // Send email notification
    try {
        // Get agent details and ticket info
        const agentResult = await db_1.db.query("SELECT id, name, email FROM users WHERE id = $1", [assignedToUserId]);
        if (agentResult.rows.length === 0) {
            console.warn(`⚠️ Agent with ID ${assignedToUserId} not found for email notification`);
            return;
        }
        const agent = agentResult.rows[0];
        if (!agent.email) {
            console.warn(`⚠️ Agent ${agent.name} has no email address`);
            return;
        }
        // Get ticket details for email
        const ticketResult = await db_1.db.query("SELECT id, subject, description, priority, status, created_by, created_at FROM tickets WHERE id = $1", [ticketId]);
        if (ticketResult.rows.length === 0) {
            console.warn(`⚠️ Ticket ${ticketId} not found for email notification`);
            return;
        }
        const ticket = ticketResult.rows[0];
        const ticketUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/support/tickets/${ticketId}`;
        const priorityColors = {
            'high': '#ef4444',
            'medium': '#f59e0b',
            'low': '#10b981'
        };
        const priorityColor = priorityColors[ticket.priority?.toLowerCase() || 'medium'] || '#6b7280';
        // Prepare email content
        const emailText = `Hello ${agent.name},\n\nA new ticket has been assigned to you:\n\nTicket ID: #${ticketId}\nSubject: ${ticket.subject}\nPriority: ${ticket.priority || 'Medium'}\nStatus: ${ticket.status}\nCreated by: ${ticket.created_by}\nCreated: ${new Date(ticket.created_at).toLocaleString()}\n\nView ticket: ${ticketUrl}\n\nPlease review and respond to this ticket as soon as possible.\n\nThank you!`;
        const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">🎫 New Ticket Assigned</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="color: #333; font-size: 16px; line-height: 1.6;">Hello <strong>${agent.name}</strong>,</p>
          <p style="color: #333; font-size: 16px; line-height: 1.6;">A new ticket has been assigned to you. Please review and respond as soon as possible.</p>
          
          <div style="background: white; border-left: 4px solid ${priorityColor}; padding: 20px; margin: 20px 0; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="margin-bottom: 15px;">
              <span style="color: #666; font-size: 14px; font-weight: bold;">TICKET ID</span>
              <p style="color: #333; font-size: 18px; margin: 5px 0; font-weight: bold;">#${ticketId}</p>
            </div>
            <div style="margin-bottom: 15px;">
              <span style="color: #666; font-size: 14px; font-weight: bold;">SUBJECT</span>
              <p style="color: #333; font-size: 16px; margin: 5px 0;">${ticket.subject}</p>
            </div>
            <div style="display: flex; gap: 20px; margin-bottom: 15px;">
              <div style="flex: 1;">
                <span style="color: #666; font-size: 14px; font-weight: bold;">PRIORITY</span>
                <p style="color: ${priorityColor}; font-size: 16px; margin: 5px 0; font-weight: bold; text-transform: uppercase;">${ticket.priority || 'Medium'}</p>
              </div>
              <div style="flex: 1;">
                <span style="color: #666; font-size: 14px; font-weight: bold;">STATUS</span>
                <p style="color: #333; font-size: 16px; margin: 5px 0; text-transform: capitalize;">${ticket.status}</p>
              </div>
            </div>
            <div style="margin-bottom: 15px;">
              <span style="color: #666; font-size: 14px; font-weight: bold;">CREATED BY</span>
              <p style="color: #333; font-size: 16px; margin: 5px 0;">${ticket.created_by}</p>
            </div>
            <div style="margin-bottom: 15px;">
              <span style="color: #666; font-size: 14px; font-weight: bold;">CREATED</span>
              <p style="color: #333; font-size: 16px; margin: 5px 0;">${new Date(ticket.created_at).toLocaleString()}</p>
            </div>
            ${ticket.description ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e5e7eb;">
              <span style="color: #666; font-size: 14px; font-weight: bold;">DESCRIPTION</span>
              <p style="color: #333; font-size: 14px; margin: 5px 0; line-height: 1.6;">${ticket.description.substring(0, 200)}${ticket.description.length > 200 ? '...' : ''}</p>
            </div>
            ` : ''}
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${ticketUrl}" style="background-color: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">View Ticket</a>
          </div>

          <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 30px;">Please review and respond to this ticket as soon as possible.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
          <p>This is an automated notification from ${process.env.APP_NAME || 'Ticketing System'}. Please do not reply to this email.</p>
        </div>
      </div>
    `;
        // Send email using mailer utility
        const { sendMail } = await Promise.resolve().then(() => __importStar(require('./mailer')));
        await sendMail(agent.email, `🎫 New Ticket Assigned: ${ticket.subject}`, emailText, emailHtml);
        console.log(`✅ Assignment email sent to ${agent.email} for ticket #${ticketId}`);
    }
    catch (emailError) {
        console.error(`❌ Failed to send assignment email to agent ${assignedToUserId}:`, emailError.message);
        // Don't throw - in-app notification was already created
    }
}
/**
 * Notify ticket creator when a comment is added
 */
async function notifyNewComment(ticketId, commentUserId, commenterName, ticketSubject) {
    try {
        // Get ticket creator, assigned agent, and priority
        const ticketResult = await db_1.db.query(`SELECT created_by, assigned_to, priority FROM tickets WHERE id = $1`, [ticketId]);
        if (ticketResult.rows.length === 0)
            return;
        const ticket = ticketResult.rows[0];
        const notifications = [];
        // Notify ticket creator (if different from commenter)
        if (ticket.created_by) {
            const creatorResult = await db_1.db.query(`SELECT id FROM users WHERE email = $1`, [ticket.created_by]);
            if (creatorResult.rows.length > 0) {
                const creatorId = creatorResult.rows[0].id;
                if (creatorId !== commentUserId) {
                    notifications.push(createNotification({
                        userId: creatorId,
                        ticketId,
                        type: 'comment',
                        message: `💬 ${commenterName} commented on ticket: "${ticketSubject}"`
                    }));
                }
            }
        }
        // Notify assigned agent (if different from commenter)
        if (ticket.assigned_to && ticket.assigned_to !== commentUserId) {
            notifications.push(createNotification({
                userId: ticket.assigned_to,
                ticketId,
                type: 'comment',
                message: `💬 ${commenterName} commented on ticket: "${ticketSubject}"`
            }));
        }
        // Notify admins about comments on high priority or unassigned tickets
        if (!ticket.assigned_to || (ticket.priority && (ticket.priority.toLowerCase() === 'high' || ticket.priority === 'High'))) {
            const adminResult = await db_1.db.query(`SELECT id FROM users WHERE role = 'admin' AND status = 'active' AND id != $1`, [commentUserId]);
            adminResult.rows.forEach((admin) => {
                notifications.push(createNotification({
                    userId: admin.id,
                    ticketId,
                    type: 'comment',
                    message: `💬 ${commenterName} commented on ticket: "${ticketSubject}"`
                }));
            });
        }
        await Promise.all(notifications);
    }
    catch (error) {
        console.error('Error notifying about new comment:', error);
    }
}
/**
 * Notify when ticket status changes
 */
async function notifyStatusChange(ticketId, newStatus, ticketSubject, changedByUserId) {
    try {
        const ticketResult = await db_1.db.query(`SELECT created_by, assigned_to, priority FROM tickets WHERE id = $1`, [ticketId]);
        if (ticketResult.rows.length === 0)
            return;
        const ticket = ticketResult.rows[0];
        const statusMessages = {
            'open': '📝 Ticket opened',
            'in_progress': '🔄 Ticket in progress',
            'closed': '✅ Ticket closed',
            'pending': '⏸️ Ticket pending'
        };
        const message = `${statusMessages[newStatus] || '📋 Status changed'} for ticket: "${ticketSubject}"`;
        const notifications = [];
        // Notify ticket creator
        if (ticket.created_by) {
            const creatorResult = await db_1.db.query(`SELECT id FROM users WHERE email = $1`, [ticket.created_by]);
            if (creatorResult.rows.length > 0) {
                const creatorId = creatorResult.rows[0].id;
                if (creatorId !== changedByUserId) {
                    notifications.push(createNotification({
                        userId: creatorId,
                        ticketId,
                        type: 'status_change',
                        message
                    }));
                }
            }
        }
        // Notify assigned agent
        if (ticket.assigned_to && ticket.assigned_to !== changedByUserId) {
            notifications.push(createNotification({
                userId: ticket.assigned_to,
                ticketId,
                type: 'status_change',
                message
            }));
        }
        // Notify admins about status changes on high priority tickets
        if (ticket.priority && (ticket.priority.toLowerCase() === 'high' || ticket.priority === 'High')) {
            const adminResult = await db_1.db.query(`SELECT id FROM users WHERE role = 'admin' AND status = 'active' AND id != $1`, [changedByUserId]);
            adminResult.rows.forEach((admin) => {
                notifications.push(createNotification({
                    userId: admin.id,
                    ticketId,
                    type: 'status_change',
                    message
                }));
            });
        }
        await Promise.all(notifications);
    }
    catch (error) {
        console.error('Error notifying about status change:', error);
    }
}
/**
 * Notify when ticket is escalated
 */
async function notifyEscalation(ticketId, ticketSubject) {
    try {
        // Notify admins and support managers
        const adminResult = await db_1.db.query(`SELECT id FROM users WHERE role IN ('admin', 'support') AND status = 'active'`);
        const notifications = adminResult.rows.map((user) => createNotification({
            userId: user.id,
            ticketId,
            type: 'escalation',
            message: `🚨 Ticket escalated: "${ticketSubject}"`
        }));
        await Promise.all(notifications);
    }
    catch (error) {
        console.error('Error notifying about escalation:', error);
    }
}
/**
 * Notify admins about new ticket creation
 */
async function notifyAdminsNewTicket(ticketId, ticketSubject, priority, assignedTo) {
    try {
        // Notify all admins about new tickets
        const adminResult = await db_1.db.query(`SELECT id FROM users WHERE role = 'admin' AND status = 'active'`);
        const notifications = adminResult.rows.map((user) => {
            const message = assignedTo
                ? `🎫 New ticket created: "${ticketSubject}" (Priority: ${priority})`
                : `🎫 New unassigned ticket: "${ticketSubject}" (Priority: ${priority})`;
            return createNotification({
                userId: user.id,
                ticketId,
                type: 'info',
                message
            });
        });
        await Promise.all(notifications);
    }
    catch (error) {
        console.error('Error notifying admins about new ticket:', error);
    }
}
/**
 * Notify admins about high priority tickets
 */
async function notifyAdminsHighPriority(ticketId, ticketSubject) {
    try {
        const adminResult = await db_1.db.query(`SELECT id FROM users WHERE role = 'admin' AND status = 'active'`);
        const notifications = adminResult.rows.map((user) => createNotification({
            userId: user.id,
            ticketId,
            type: 'info',
            message: `⚠️ High priority ticket: "${ticketSubject}"`
        }));
        await Promise.all(notifications);
    }
    catch (error) {
        console.error('Error notifying admins about high priority ticket:', error);
    }
}
//# sourceMappingURL=notifications.js.map