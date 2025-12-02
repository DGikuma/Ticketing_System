"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const router = express_1.default.Router();
const storage = multer_1.default.diskStorage({
    destination: (_, __, cb) => cb(null, 'uploads/'),
    filename: (_, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = (0, multer_1.default)({ storage });
router.post('/file', upload.single('file'), (req, res) => {
    res.json({
        filename: req.file?.filename,
        path: `/uploads/${req.file?.filename}`,
    });
});
exports.default = router;
//# sourceMappingURL=uploadRoutes.js.map