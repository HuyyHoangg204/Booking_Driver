import express from "express";
import driverController from "../controllers/driverController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/stats", verifyToken, driverController.getStats);

export default router;
