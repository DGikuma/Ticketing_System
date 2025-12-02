"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportToPDF = exports.exportToExcel = void 0;
const exceljs_1 = __importDefault(require("exceljs"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const db_1 = require("../../../db");
/**
 * Export report to Excel
 */
const exportToExcel = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ error: "startDate and endDate are required" });
        }
        // Get comprehensive report data
        const reportData = await getComprehensiveReportData(startDate, endDate);
        // Create workbook
        const workbook = new exceljs_1.default.Workbook();
        const worksheet = workbook.addWorksheet("Ticket Report");
        // Add header row
        worksheet.columns = [
            { header: "Ticket ID", key: "id", width: 10 },
            { header: "Subject", key: "subject", width: 40 },
            { header: "Status", key: "status", width: 12 },
            { header: "Priority", key: "priority", width: 12 },
            { header: "Department", key: "department", width: 20 },
            { header: "Assigned To", key: "assigned_to_name", width: 20 },
            { header: "Created By", key: "created_by", width: 25 },
            { header: "Created Date", key: "created_at", width: 20 },
            { header: "Updated Date", key: "updated_at", width: 20 },
            { header: "Resolution Hours", key: "resolution_hours", width: 15 },
        ];
        // Style header row
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF4472C4" },
        };
        worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
        // Add summary sheet
        const summarySheet = workbook.addWorksheet("Summary");
        summarySheet.columns = [
            { header: "Metric", key: "metric", width: 30 },
            { header: "Value", key: "value", width: 20 },
        ];
        const summaryData = [
            { metric: "Total Tickets", value: reportData.summary.total_tickets },
            { metric: "Closed Tickets", value: reportData.summary.closed_tickets },
            { metric: "Active Tickets", value: reportData.summary.active_tickets },
            { metric: "High Priority", value: reportData.summary.high_priority },
            { metric: "Medium Priority", value: reportData.summary.medium_priority },
            { metric: "Low Priority", value: reportData.summary.low_priority },
            { metric: "Avg Resolution Hours", value: reportData.summary.avg_resolution_hours || "N/A" },
        ];
        summarySheet.addRows(summaryData);
        summarySheet.getRow(1).font = { bold: true };
        summarySheet.getRow(1).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF4472C4" },
        };
        summarySheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
        // Add ticket data
        reportData.tickets.forEach((ticket) => {
            worksheet.addRow({
                id: ticket.id,
                subject: ticket.subject,
                status: ticket.status,
                priority: ticket.priority || "Unspecified",
                department: ticket.department || "Unassigned",
                assigned_to_name: ticket.assigned_to_name || "Unassigned",
                created_by: ticket.created_by,
                created_at: new Date(ticket.created_at).toLocaleString(),
                updated_at: new Date(ticket.updated_at).toLocaleString(),
                resolution_hours: ticket.resolution_hours ? ticket.resolution_hours.toFixed(2) : "N/A",
            });
        });
        // Apply conditional formatting for status
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) {
                const statusCell = row.getCell(3);
                if (statusCell.value === "closed") {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FF90EE90" },
                    };
                }
                else if (statusCell.value === "open") {
                    statusCell.fill = {
                        type: "pattern",
                        pattern: "solid",
                        fgColor: { argb: "FFFFB6C1" },
                    };
                }
            }
        });
        // Set response headers
        const filename = `ticket-report-${startDate}-to-${endDate}.xlsx`;
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        // Write to response
        await workbook.xlsx.write(res);
        res.end();
    }
    catch (error) {
        console.error("Error exporting to Excel:", error);
        res.status(500).json({ error: "Failed to export to Excel" });
    }
};
exports.exportToExcel = exportToExcel;
/**
 * Export report to PDF
 */
const exportToPDF = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ error: "startDate and endDate are required" });
        }
        // Get comprehensive report data
        const reportData = await getComprehensiveReportData(startDate, endDate);
        // Create PDF document
        const doc = new pdfkit_1.default({ margin: 50 });
        const filename = `ticket-report-${startDate}-to-${endDate}.pdf`;
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        doc.pipe(res);
        // Header
        doc.fontSize(20).text("Ticket Report", { align: "center" });
        doc.moveDown();
        doc.fontSize(12).text(`Period: ${startDate} to ${endDate}`, { align: "center" });
        doc.moveDown(2);
        // Summary section
        doc.fontSize(16).text("Summary", { underline: true });
        doc.moveDown();
        doc.fontSize(11);
        doc.text(`Total Tickets: ${reportData.summary.total_tickets}`);
        doc.text(`Closed Tickets: ${reportData.summary.closed_tickets}`);
        doc.text(`Active Tickets: ${reportData.summary.active_tickets}`);
        doc.text(`High Priority: ${reportData.summary.high_priority}`);
        doc.text(`Medium Priority: ${reportData.summary.medium_priority}`);
        doc.text(`Low Priority: ${reportData.summary.low_priority}`);
        doc.text(`Average Resolution Time: ${reportData.summary.avg_resolution_hours || "N/A"} hours`);
        doc.moveDown(2);
        // Tickets section
        doc.fontSize(16).text("Ticket Details", { underline: true });
        doc.moveDown();
        reportData.tickets.forEach((ticket, index) => {
            if (index > 0 && index % 5 === 0) {
                doc.addPage();
            }
            doc.fontSize(12).text(`Ticket #${ticket.id}: ${ticket.subject}`, { bold: true });
            doc.fontSize(10);
            doc.text(`Status: ${ticket.status} | Priority: ${ticket.priority || "Unspecified"}`);
            doc.text(`Department: ${ticket.department || "Unassigned"}`);
            doc.text(`Assigned To: ${ticket.assigned_to_name || "Unassigned"}`);
            doc.text(`Created By: ${ticket.created_by}`);
            doc.text(`Created: ${new Date(ticket.created_at).toLocaleString()}`);
            if (ticket.resolution_hours) {
                doc.text(`Resolution Time: ${ticket.resolution_hours.toFixed(2)} hours`);
            }
            doc.moveDown();
        });
        doc.end();
    }
    catch (error) {
        console.error("Error exporting to PDF:", error);
        res.status(500).json({ error: "Failed to export to PDF" });
    }
};
exports.exportToPDF = exportToPDF;
/**
 * Helper function to get comprehensive report data
 */
async function getComprehensiveReportData(startDate, endDate, res) {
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
    return {
        summary: summaryResult.rows[0],
        tickets: ticketsResult.rows.map((ticket) => ({
            ...ticket,
            resolution_hours: ticket.resolution_hours ? parseFloat(ticket.resolution_hours) : null,
        })),
    };
}
//# sourceMappingURL=exportController.js.map