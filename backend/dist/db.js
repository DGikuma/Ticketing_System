"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// ✅ Warn if any required env vars are missing
[
    'POSTGRES_HOST',
    'POSTGRES_USER',
    'POSTGRES_PASSWORD',
    'POSTGRES_DATABASE'
].forEach((key) => {
    if (!process.env[key]) {
        console.warn(`⚠️ Missing env variable: ${key}`);
    }
});
console.log('📦 DB Config:', {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD ? '****' : '❌ MISSING',
    database: process.env.POSTGRES_DATABASE,
});
// ✅ Create PostgreSQL pool
// Handle password: if not set or empty, use empty string (some PostgreSQL installs don't require password)
const dbPassword = process.env.POSTGRES_PASSWORD !== undefined
    ? String(process.env.POSTGRES_PASSWORD)
    : '';
exports.db = new pg_1.Pool({
    host: process.env.POSTGRES_HOST,
    user: process.env.POSTGRES_USER,
    password: dbPassword, // Always a string (empty string if not set)
    database: process.env.POSTGRES_DATABASE,
    port: Number(process.env.POSTGRES_PORT) || 5432,
});
// ✅ Test the connection on startup
exports.db.connect()
    .then(() => console.log('✅ PostgreSQL connected successfully'))
    .catch((err) => {
    console.error('❌ PostgreSQL connection error:', err); // full object
    process.exit(1);
});
//# sourceMappingURL=db.js.map