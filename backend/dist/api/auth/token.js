"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleRefreshToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const handleRefreshToken = (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) {
        return res.status(401).json({ message: 'No refresh token found' });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(refreshToken, REFRESH_TOKEN_SECRET);
        const newAccessToken = jsonwebtoken_1.default.sign({
            id: decoded.id,
            name: decoded.name,
            email: decoded.email,
            role: decoded.role,
        }, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
        return res.status(200).json({ accessToken: newAccessToken });
    }
    catch (err) {
        console.error('Token verification failed:', err);
        return res.status(403).json({ message: 'Invalid refresh token' });
    }
};
exports.handleRefreshToken = handleRefreshToken;
//# sourceMappingURL=token.js.map