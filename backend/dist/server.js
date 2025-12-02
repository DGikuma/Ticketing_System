"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
// Load environment variables
dotenv_1.default.config();
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASSWORD:", process.env.EMAIL_PASSWORD ? "Loaded ✅" : "❌ MISSING");
// Import Routes
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const resetRoutes_1 = __importDefault(require("./routes/resetRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
const userTickets_1 = __importDefault(require("./routes/userTickets"));
const notificationsRoutes_1 = __importDefault(require("./routes/notificationsRoutes"));
const agentsRoutes_1 = __importDefault(require("./routes/agentsRoutes"));
const ticketsRoutes_1 = __importDefault(require("./routes/ticketsRoutes"));
const authMiddleware_1 = require("./middleware/authMiddleware");
const adminUsers_1 = __importDefault(require("./routes/adminUsers"));
const adminAgents_1 = __importDefault(require("./routes/adminAgents"));
const assigned_Ticket_Routes_1 = __importDefault(require("./routes/assigned_Ticket_Routes"));
const adminDashboardKpisRoutes_1 = __importDefault(require("./routes/adminDashboardKpisRoutes"));
const reportsRoutes_1 = __importDefault(require("./routes/reportsRoutes"));
// Init mailer
require("./utils/mailer");
// DB connection
const db_1 = require("./db");
db_1.db.connect()
    .then(() => console.log("✅ Connected to PostgreSQL database"))
    .catch((err) => {
    console.error("❌ Failed to connect to PostgreSQL:", err.message);
    process.exit(1);
});
const app = (0, express_1.default)();
const PORT = parseInt(process.env.PORT || "4000", 10);
// ✅ Create server instance
const server = http_1.default.createServer(app);
// ✅ Socket.IO setup
const io = new socket_io_1.Server(server, {
    cors: {
        origin: true,
        credentials: true,
    },
});
io.on("connection", (socket) => {
    console.log("🧩 New client connected:", socket.id);
    socket.emit("server-message", "Welcome to Socket.IO!");
    socket.on("disconnect", () => {
        console.log("❌ Client disconnected:", socket.id);
    });
});
// ✅ Middleware
app.use((0, cors_1.default)({
    origin: true,
    credentials: true,
}));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use("/uploads", express_1.default.static("uploads"));
// ✅ API Routes
app.use("/api/auth", authRoutes_1.default);
app.use("/api/tickets", ticketsRoutes_1.default);
app.use("/api/reset", resetRoutes_1.default);
app.use("/api/users", userRoutes_1.default);
app.use("/api/upload", uploadRoutes_1.default);
app.use("/api/user-tickets", userTickets_1.default);
app.use("/api/notifications", notificationsRoutes_1.default);
app.use("/api/agents", agentsRoutes_1.default);
app.use("/api/admin/users", authMiddleware_1.authMiddleware, adminUsers_1.default);
app.use("/api/admin/agents", /*authMiddleware,*/ adminAgents_1.default);
app.use("/api/assigned", assigned_Ticket_Routes_1.default);
app.use("/api/admin/dashboard", adminDashboardKpisRoutes_1.default);
app.use("/api/admin/reports", reportsRoutes_1.default);
// ✅ Route logging
console.log("\n✅ Loaded Routes:");
console.table([
    { Path: "/api/auth", Route: "authRoutes" },
    { Path: "/api/tickets", Route: "ticketsRoutes" },
    { Path: "/api/reset", Route: "resetRoutes" },
    { Path: "/api/users", Route: "userRoutes" },
    { Path: "/api/upload", Route: "uploadRoutes" },
    { Path: "/api/user-tickets", Route: "getUserTickets" },
    { Path: "/api/notifications", Route: "notificationRoutes" },
    { Path: "/api/agents", Route: "agentsRoutes" },
    { Path: "/api/admin/users", Route: "adminUsers" },
    { Path: "/api/admin/agents", Route: "adminAgents" },
    { Path: "/api/assigned", Route: "assigned_Ticket_Routes" },
    { Path: "/api/admin/dashboard", Route: "adminDashboardKpisRoutes" },
]);
// Root Route
app.get("/", (req, res) => {
    res.send("✅ Backend server is running");
});
// 404 Handler
app.use("*", (req, res) => {
    res.status(404).json({ error: "🔍 Route not found" });
});
// ✅ Start Server
server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running at: http://localhost:${PORT}`);
    console.log(`🔗 Socket.IO running on same server`);
});
//# sourceMappingURL=server.js.map