"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../../db");
const register = async (req, res) => {
    const { fullname, username, password, email } = req.body;
    try {
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        await db_1.db.query("INSERT INTO users (fullname, username, password, email) VALUES (?, ?, ?, ?)", [fullname, username, hashedPassword, email]);
        res.status(201).json({ message: "User registered successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "Registration error", error });
    }
};
exports.register = register;
//# sourceMappingURL=register.js.map