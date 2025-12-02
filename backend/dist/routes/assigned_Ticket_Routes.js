"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const assigned_ticket_controller_1 = require("../api/assigned/assigned_ticket_controller");
const router = (0, express_1.Router)();
// Debug logger for every request
router.use((req, res, next) => {
    console.log(`➡️ [${req.method}] ${req.originalUrl} | Params:`, req.params, "| Query:", req.query);
    next();
});
// ✅ Require authentication
router.use(authMiddleware_1.authMiddleware);
// ✅ Fetch all tickets assigned to the logged-in agent
// Final URL: GET /api/assigned
router.get("/", (req, res) => {
    console.log("🟢 Endpoint hit: GET /api/assigned");
    return (0, assigned_ticket_controller_1.getAssignedTickets)(req, res);
});
// ✅ Get a single assigned ticket
// Final URL: GET /api/assigned/:id
router.get("/:id", (req, res) => {
    console.log("🟢 Endpoint hit: GET /api/assigned/:id");
    return (0, assigned_ticket_controller_1.getTicketById)(req, res);
});
// ✅ Update assigned ticket
// Final URL: PUT /api/assigned/:id
router.put("/:id", (req, res) => {
    console.log("🟢 Endpoint hit: PUT /api/assigned/:id");
    return (0, assigned_ticket_controller_1.updateTicket)(req, res);
});
// ✅ Add comment to assigned ticket
// Final URL: POST /api/assigned/:id/comments
router.post("/:id/comments", (req, res) => {
    console.log("🟢 Endpoint hit: POST /api/assigned/:id/comments");
    return (0, assigned_ticket_controller_1.addComment)(req, res);
});
// ❌ Catch-all for undefined routes under /api/assigned
router.use((req, res) => {
    console.error("❌ Unknown route:", req.originalUrl);
    res.status(404).json({ error: "🔍 Route not found in /api/assigned" });
});
exports.default = router;
//# sourceMappingURL=assigned_Ticket_Routes.js.map