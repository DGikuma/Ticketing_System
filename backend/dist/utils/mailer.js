"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = exports.mailOptions = exports.transporter = void 0;
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
const nodemailer_1 = __importDefault(require("nodemailer"));
// ===============================
// Load .env from project root
// ===============================
const envPath = path_1.default.resolve(__dirname, "../../.env");
console.log("🔍 Looking for .env at:", envPath);
const result = dotenv_1.default.config({ path: envPath });
if (result.error) {
    console.error("❌ Failed to load .env:", result.error);
}
else {
    console.log("✅ .env loaded successfully");
}
// ===============================
// Debug loaded environment
// ===============================
console.log("EMAIL_HOST =", process.env.EMAIL_HOST);
console.log("EMAIL_PORT =", process.env.EMAIL_PORT);
console.log("EMAIL_USER =", process.env.EMAIL_USER);
console.log("EMAIL_PASSWORD =", process.env.EMAIL_PASSWORD ? "✅ Present" : "❌ Missing");
console.log("EMAIL_FROM =", process.env.EMAIL_FROM);
// ===============================
// Nodemailer Transporter
// ===============================
// Create transporter based on available configuration
let transporterConfig = {};
if (process.env.EMAIL_SERVICE) {
    // Use service-based config (e.g., Gmail)
    transporterConfig = {
        service: process.env.EMAIL_SERVICE, // 'gmail', 'outlook', etc.
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD,
        },
    };
}
else if (process.env.EMAIL_HOST) {
    // Use host-based config (custom SMTP)
    const port = Number(process.env.EMAIL_PORT) || 587;
    const isSecurePort = port === 465;
    transporterConfig = {
        host: process.env.EMAIL_HOST,
        port: port,
        secure: isSecurePort, // SSL if port 465, TLS if port 587
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD,
        },
        authMethod: "LOGIN",
        requireTLS: port === 587, // Require TLS for port 587
        tls: {
            rejectUnauthorized: false, // ⚠ only for dev/testing
            minVersion: 'TLSv1.2'
        },
        // Add connection timeout (reduced for faster failure detection)
        connectionTimeout: 8000, // 8 seconds
        greetingTimeout: 5000, // 5 seconds
        socketTimeout: 8000, // 8 seconds
        // Add retry logic
        pool: false, // Disable connection pooling for better error handling
    };
    // Log configuration for debugging
    console.log(`📧 SMTP Config: ${process.env.EMAIL_HOST}:${port} (${isSecurePort ? 'SSL' : 'TLS'})`);
    // Warn if using non-standard port
    if (port !== 587 && port !== 465 && port !== 25) {
        console.warn(`⚠️ Using non-standard SMTP port ${port}. Standard ports are 587 (TLS) or 465 (SSL).`);
    }
}
else {
    // No email config - create a mock transporter that won't try to connect
    console.warn("⚠️ No email configuration found. Email sending will be disabled.");
    console.warn("⚠️ To enable email, set EMAIL_SERVICE (e.g., 'gmail') or EMAIL_HOST in .env");
    // Create a null transporter that will fail gracefully
    transporterConfig = null;
}
// Add logging for development
if (transporterConfig && process.env.NODE_ENV === 'development') {
    transporterConfig.logger = true;
    transporterConfig.debug = true;
}
// Create transporter only if config exists, otherwise create a mock
exports.transporter = transporterConfig
    ? nodemailer_1.default.createTransport(transporterConfig)
    : {
        sendMail: async () => {
            console.warn("⚠️ Email not configured. Email sending skipped.");
            return { messageId: 'mock-' + Date.now() };
        },
        verify: (callback) => {
            callback(new Error("Email not configured"), false);
        }
    };
// ===============================
// Verify SMTP Connection (only if configured)
// ===============================
if (process.env.EMAIL_HOST || process.env.EMAIL_SERVICE) {
    exports.transporter.verify((err, success) => {
        if (err) {
            console.error("❌ SMTP Connection Failed:", err.message);
            console.warn("⚠️ Email functionality will be limited. Check your EMAIL_* environment variables.");
        }
        else {
            console.log("✅ SMTP ready to send emails");
        }
    });
}
else {
    console.warn("⚠️ Email not configured. Set EMAIL_SERVICE or EMAIL_HOST in .env to enable email.");
}
// ===============================
// Mail Options + Helper
// ===============================
exports.mailOptions = {
    from: process.env.EMAIL_FROM || `"Support" <${process.env.EMAIL_USER}>`,
};
const sendMail = async (to, subject, text, html) => {
    // Check if email is configured
    if (!process.env.EMAIL_HOST && !process.env.EMAIL_SERVICE) {
        console.warn(`⚠️ Email not configured. Would send to ${to}: ${subject}`);
        return { messageId: 'mock-' + Date.now() }; // Return mock response
    }
    try {
        const result = await exports.transporter.sendMail({
            ...exports.mailOptions,
            to,
            subject,
            text,
            html: html || text.replace(/\n/g, '<br>'), // Convert newlines to <br> if no HTML provided
        });
        console.log(`✅ Email sent to ${to}: ${result.messageId}`);
        return result;
    }
    catch (error) {
        console.error(`❌ Failed to send email to ${to}:`, error.message || error);
        throw error; // Re-throw so caller can handle
    }
};
exports.sendMail = sendMail;
//# sourceMappingURL=mailer.js.map