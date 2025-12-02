"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getComprehensiveReport = exports.getTicketsByAgent = exports.getTicketsByPriority = exports.getTicketsByDepartment = exports.getTicketsByDateRange = void 0;
const db_1 = require("../../../db");
/**
 * Get tickets by date range (daily breakdown)
 */
const getTicketsByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ error: "startDate and endDate are required" });
        }
        const result = await db_1.db.query(`SELECT 
        DATE(created_at) as date,
        COUNT(*) as tickets,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN status != 'closed' THEN 1 END) as active
      FROM tickets
      WHERE created_at >= $1::timestamp AND created_at <= $2::timestamp
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC`, [startDate, endDate]);
        res.json(result.rows);
    }
    catch (error) {
        console.error("Error fetching tickets by date range:", error);
        res.status(500).json({ error: "Failed to fetch tickets by date range" });
    }
};
exports.getTicketsByDateRange = getTicketsByDateRange;
/**
 * Get tickets by department
 */
const getTicketsByDepartment = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `
      SELECT 
        COALESCE(d.name, 'Unassigned') as department,
        COUNT(t.id) as tickets,
        COUNT(CASE WHEN t.status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN t.status != 'closed' THEN 1 END) as active,
        COUNT(CASE WHEN t.priority ILIKE 'high' THEN 1 END) as high_priority,
        COUNT(CASE WHEN t.priority ILIKE 'medium' THEN 1 END) as medium_priority,
        COUNT(CASE WHEN t.priority ILIKE 'low' THEN 1 END) as low_priority
      FROM tickets t
      LEFT JOIN (
        SELECT DISTINCT department_id, 
          CASE 
            WHEN department_id = 1 THEN 'Management'
            WHEN department_id = 2 THEN 'Claims'
            WHEN department_id = 3 THEN 'Underwriting'
            WHEN department_id = 4 THEN 'ICT'
            WHEN department_id = 5 THEN 'Finance & Administration'
            WHEN department_id = 6 THEN 'Operations'
            WHEN department_id = 7 THEN 'HR'
            WHEN department_id = 8 THEN 'Marketing'
            WHEN department_id = 9 THEN 'Business Development'
            WHEN department_id = 10 THEN 'Legal'
            WHEN department_id = 11 THEN 'Sales'
            WHEN department_id = 12 THEN 'Customer Service'
            WHEN department_id = 13 THEN 'Procurement'
            WHEN department_id = 14 THEN 'Product Management'
            WHEN department_id = 15 THEN 'Project Management'
            WHEN department_id = 16 THEN 'Data Analysis'
            ELSE 'Other'
          END as name
        FROM tickets
      ) d ON t.department_id = d.department_id
    `;
        const params = [];
        if (startDate && endDate) {
            query += ` WHERE t.created_at >= $1::timestamp AND t.created_at <= $2::timestamp`;
            params.push(startDate, endDate);
        }
        query += ` GROUP BY COALESCE(d.name, 'Unassigned') ORDER BY tickets DESC`;
        const result = await db_1.db.query(query, params);
        // Get agent breakdown for each department
        const departmentData = await Promise.all(result.rows.map(async (dept) => {
            let agentQuery = `
          SELECT 
            u.id,
            u.name,
            u.email,
            COUNT(t.id) as tickets
          FROM tickets t
          LEFT JOIN users u ON t.assigned_to = u.id
          WHERE COALESCE(
            CASE 
              WHEN t.department_id = 1 THEN 'Management'
              WHEN t.department_id = 2 THEN 'Claims'
              WHEN t.department_id = 3 THEN 'Underwriting'
              WHEN t.department_id = 4 THEN 'ICT'
              WHEN t.department_id = 5 THEN 'Finance & Administration'
              WHEN t.department_id = 6 THEN 'Operations'
              WHEN t.department_id = 7 THEN 'HR'
              WHEN t.department_id = 8 THEN 'Marketing'
              WHEN t.department_id = 9 THEN 'Business Development'
              WHEN t.department_id = 10 THEN 'Legal'
              WHEN t.department_id = 11 THEN 'Sales'
              WHEN t.department_id = 12 THEN 'Customer Service'
              WHEN t.department_id = 13 THEN 'Procurement'
              WHEN t.department_id = 14 THEN 'Product Management'
              WHEN t.department_id = 15 THEN 'Project Management'
              WHEN t.department_id = 16 THEN 'Data Analysis'
              ELSE 'Other'
            END,
            'Unassigned'
          ) = $1
        `;
            const agentParams = [dept.department];
            if (startDate && endDate) {
                agentQuery += ` AND t.created_at >= $2::timestamp AND t.created_at <= $3::timestamp`;
                agentParams.push(startDate, endDate);
            }
            agentQuery += ` GROUP BY u.id, u.name, u.email ORDER BY tickets DESC`;
            const agentResult = await db_1.db.query(agentQuery, agentParams);
            return {
                ...dept,
                agents: agentResult.rows.map((a) => ({
                    name: a.name || 'Unassigned',
                    email: a.email,
                    tickets: parseInt(a.tickets) || 0
                }))
            };
        }));
        res.json(departmentData);
    }
    catch (error) {
        console.error("Error fetching tickets by department:", error);
        res.status(500).json({ error: "Failed to fetch tickets by department" });
    }
};
exports.getTicketsByDepartment = getTicketsByDepartment;
/**
 * Get tickets by priority
 */
const getTicketsByPriority = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `
      SELECT 
        COALESCE(UPPER(priority), 'Unspecified') as priority,
        COUNT(*) as count,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN status != 'closed' THEN 1 END) as active
      FROM tickets
    `;
        const params = [];
        if (startDate && endDate) {
            query += ` WHERE created_at >= $1::timestamp AND created_at <= $2::timestamp`;
            params.push(startDate, endDate);
        }
        query += ` GROUP BY priority ORDER BY 
      CASE priority
        WHEN 'High' THEN 1
        WHEN 'high' THEN 1
        WHEN 'Medium' THEN 2
        WHEN 'medium' THEN 2
        WHEN 'Low' THEN 3
        WHEN 'low' THEN 3
        ELSE 4
      END`;
        const result = await db_1.db.query(query, params);
        res.json(result.rows);
    }
    catch (error) {
        console.error("Error fetching tickets by priority:", error);
        res.status(500).json({ error: "Failed to fetch tickets by priority" });
    }
};
exports.getTicketsByPriority = getTicketsByPriority;
/**
 * Get tickets by agent
 */
const getTicketsByAgent = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.department,
        COUNT(t.id) as tickets,
        COUNT(CASE WHEN t.status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN t.status != 'closed' THEN 1 END) as active,
        COUNT(CASE WHEN t.priority ILIKE 'high' THEN 1 END) as high_priority,
        ROUND(AVG(CASE 
          WHEN t.status = 'closed' 
          THEN EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) / 3600 
        END), 2) as avg_resolution_hours
      FROM users u
      LEFT JOIN tickets t ON u.id = t.assigned_to
      WHERE u.role IN ('agent', 'support')
    `;
        const params = [];
        if (startDate && endDate) {
            query += ` AND t.created_at >= $1::timestamp AND t.created_at <= $2::timestamp`;
            params.push(startDate, endDate);
        }
        query += ` GROUP BY u.id, u.name, u.email, u.department 
               ORDER BY tickets DESC`;
        const result = await db_1.db.query(query, params);
        res.json(result.rows.map((row) => ({
            id: row.id,
            name: row.name || 'Unassigned',
            email: row.email,
            department: row.department,
            tickets: parseInt(row.tickets) || 0,
            closed: parseInt(row.closed) || 0,
            active: parseInt(row.active) || 0,
            high_priority: parseInt(row.high_priority) || 0,
            avg_resolution_hours: parseFloat(row.avg_resolution_hours) || 0
        })));
    }
    catch (error) {
        console.error("Error fetching tickets by agent:", error);
        res.status(500).json({ error: "Failed to fetch tickets by agent" });
    }
};
exports.getTicketsByAgent = getTicketsByAgent;
/**
 * Get comprehensive report data for export
 */
const getComprehensiveReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ error: "startDate and endDate are required" });
        }
        // Get all ticket details
        const ticketsQuery = `
      SELECT 
        t.id,
        t.subject,
        t.description,
        t.status,
        t.priority,
        t.created_at,
        t.updated_at,
        t.created_by,
        u.name as assigned_to_name,
        u.email as assigned_to_email,
        CASE 
          WHEN t.department_id = 1 THEN 'Management'
          WHEN t.department_id = 2 THEN 'Claims'
          WHEN t.department_id = 3 THEN 'Underwriting'
          WHEN t.department_id = 4 THEN 'ICT'
          WHEN t.department_id = 5 THEN 'Finance & Administration'
          WHEN t.department_id = 6 THEN 'Operations'
          WHEN t.department_id = 7 THEN 'HR'
          WHEN t.department_id = 8 THEN 'Marketing'
          WHEN t.department_id = 9 THEN 'Business Development'
          WHEN t.department_id = 10 THEN 'Legal'
          WHEN t.department_id = 11 THEN 'Sales'
          WHEN t.department_id = 12 THEN 'Customer Service'
          WHEN t.department_id = 13 THEN 'Procurement'
          WHEN t.department_id = 14 THEN 'Product Management'
          WHEN t.department_id = 15 THEN 'Project Management'
          WHEN t.department_id = 16 THEN 'Data Analysis'
          ELSE 'Other'
        END as department,
        CASE 
          WHEN t.status = 'closed' 
          THEN EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) / 3600 
          ELSE NULL 
        END as resolution_hours
      FROM tickets t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.created_at >= $1::timestamp AND t.created_at <= $2::timestamp
      ORDER BY t.created_at DESC
    `;
        const ticketsResult = await db_1.db.query(ticketsQuery, [startDate, endDate]);
        // Get summary statistics
        const summaryQuery = `
      SELECT 
        COUNT(*) as total_tickets,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_tickets,
        COUNT(CASE WHEN status != 'closed' THEN 1 END) as active_tickets,
        COUNT(CASE WHEN priority ILIKE 'high' THEN 1 END) as high_priority,
        COUNT(CASE WHEN priority ILIKE 'medium' THEN 1 END) as medium_priority,
        COUNT(CASE WHEN priority ILIKE 'low' THEN 1 END) as low_priority,
        ROUND(AVG(CASE 
          WHEN status = 'closed' 
          THEN EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600 
        END), 2) as avg_resolution_hours
      FROM tickets
      WHERE created_at >= $1::timestamp AND created_at <= $2::timestamp
    `;
        const summaryResult = await db_1.db.query(summaryQuery, [startDate, endDate]);
        res.json({
            summary: summaryResult.rows[0],
            tickets: ticketsResult.rows.map((ticket) => ({
                ...ticket,
                resolution_hours: ticket.resolution_hours ? parseFloat(ticket.resolution_hours) : null
            }))
        });
    }
    catch (error) {
        console.error("Error fetching comprehensive report:", error);
        res.status(500).json({ error: "Failed to fetch comprehensive report" });
    }
};
exports.getComprehensiveReport = getComprehensiveReport;
//# sourceMappingURL=reportsController.js.map