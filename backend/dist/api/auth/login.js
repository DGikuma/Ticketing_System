"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.post('/', async (req, res) => {
    const { email, password } = req.body;
    // Your login logic
    res.status(200).json({ message: 'Login successful' });
});
exports.default = router;
//# sourceMappingURL=login.js.map