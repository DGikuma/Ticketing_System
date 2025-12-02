"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const users_controller_1 = require("../api/admin/users/users.controller");
const resendWelcomeEmail_1 = require("../api/admin/users/resendWelcomeEmail");
const router = (0, express_1.Router)();
// Multer config for avatar uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => cb(null, path_1.default.join(__dirname, "../../uploads")),
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueName}${path_1.default.extname(file.originalname)}`);
    },
});
const upload = (0, multer_1.default)({ storage });
// Routes
router.post("/", upload.single("avatar"), users_controller_1.createUser);
router.get("/", users_controller_1.getUsers);
router.get("/:id", users_controller_1.getUserById);
router.put("/:id", upload.single("avatar"), users_controller_1.updateUser);
router.delete("/:id", users_controller_1.deleteUser);
router.post("/:id/resend-welcome", resendWelcomeEmail_1.resendWelcomeEmail);
exports.default = router;
//# sourceMappingURL=adminUsers.js.map