import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  getTicketsByDateRange,
  getTicketsByDepartment,
  getTicketsByPriority,
  getTicketsByAgent,
  getComprehensiveReport,
} from "../api/admin/reports/reportsController";
import { exportToExcel, exportToPDF } from "../api/admin/reports/exportController";

const router = Router();

// All report routes require admin authentication
router.use(authMiddleware);

// GET /api/admin/reports/date-range?startDate=...&endDate=...
router.get("/date-range", getTicketsByDateRange);

// GET /api/admin/reports/departments?startDate=...&endDate=...
router.get("/departments", getTicketsByDepartment);

// GET /api/admin/reports/priorities?startDate=...&endDate=...
router.get("/priorities", getTicketsByPriority);

// GET /api/admin/reports/agents?startDate=...&endDate=...
router.get("/agents", getTicketsByAgent);

// GET /api/admin/reports/comprehensive?startDate=...&endDate=...
router.get("/comprehensive", getComprehensiveReport);

// GET /api/admin/reports/export/excel?startDate=...&endDate=...
router.get("/export/excel", exportToExcel);

// GET /api/admin/reports/export/pdf?startDate=...&endDate=...
router.get("/export/pdf", exportToPDF);

export default router;

