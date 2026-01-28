import express from "express";
import tripController from "../controllers/tripController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/current", verifyToken, tripController.getCurrentTrip);

export default router;
