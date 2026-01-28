import express from "express";
import authController from "../controllers/authController.js";

import { check, validationResult } from "express-validator";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const registerValidation = [
  check("name", "Họ tên là bắt buộc").not().isEmpty(),
  check("phone", "Số điện thoại không hợp lệ")
    .isNumeric()
    .isLength({ min: 10, max: 11 }),
  check("password", "Mật khẩu phải từ 6 ký tự").isLength({ min: 6 }),
  validate,
];

const loginValidation = [
  check("phone", "Số điện thoại là bắt buộc").not().isEmpty(),
  check("password", "Mật khẩu là bắt buộc").not().isEmpty(),
  validate,
];

const registerDriverValidation = [
  check("vehicleBrand", "Hãng xe là bắt buộc").not().isEmpty(),
  check("vehicleModel", "Mẫu xe là bắt buộc").not().isEmpty(),
  check("licensePlate", "Biển số xe là bắt buộc").not().isEmpty(),
  check("vehicleType", "Loại xe là bắt buộc").not().isEmpty(),
  validate,
];

router.post("/register", registerValidation, authController.register);
router.post(
  "/register-driver",
  verifyToken,
  registerDriverValidation,
  authController.registerDriver,
);
router.post("/login", loginValidation, authController.login);
router.post("/google-login", authController.googleLogin);
router.post("/refresh-token", authController.refreshAccessToken);
router.post("/logout", authController.logout);

export default router;
