"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyResetToken = exports.generateResetToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateResetToken = (id) => {
    return jsonwebtoken_1.default.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
};
exports.generateResetToken = generateResetToken;
const verifyResetToken = (token) => {
    return jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
};
exports.verifyResetToken = verifyResetToken;
//# sourceMappingURL=generateToken.js.map