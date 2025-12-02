"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const reportsController_1 = require("../api/admin/reports/reportsController");
const exportController_1 = require("../api/admin/reports/exportController");
const router = (0, express_1.Router)();
// All report routes require admin authentication
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/reports/date-range?startDate=...&endDate=...
router.get("/date-range", reportsController_1.getTicketsByDateRange);
// GET /api/admin/reports/departments?startDate=...&endDate=...
router.get("/departments", reportsController_1.getTicketsByDepartment);
// GET /api/admin/reports/priorities?startDate=...&endDate=...
router.get("/priorities", reportsController_1.getTicketsByPriority);
// GET /api/admin/reports/agents?startDate=...&endDate=...
router.get("/agents", reportsController_1.getTicketsByAgent);
// GET /api/admin/reports/comprehensive?startDate=...&endDate=...
router.get("/comprehensive", reportsController_1.getComprehensiveReport);
// GET /api/admin/reports/export/excel?startDate=...&endDate=...
router.get("/export/excel", exportController_1.exportToExcel);
// GET /api/admin/reports/export/pdf?startDate=...&endDate=...
router.get("/export/pdf", exportController_1.exportToPDF);
exports.default = router;
//# sourceMappingURL=reportsRoutes.js.map