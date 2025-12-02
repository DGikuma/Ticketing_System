"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const adminDashboardKpisController_1 = require("../api/admin/dashboard/adminDashboardKpisController");
const router = (0, express_1.Router)();
// All admin dashboard KPI routes are protected
router.use(authMiddleware_1.authMiddleware);
// GET /api/admin/dashboard/kpis
router.get("/kpis", adminDashboardKpisController_1.getKpis);
exports.default = router;
//# sourceMappingURL=adminDashboardKpisRoutes.js.map