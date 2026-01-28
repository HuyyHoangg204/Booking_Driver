import { Trip } from "../models/index.js";
import { Op } from "sequelize";

const getStats = async (req, res) => {
  try {
    const driverId = req.userId; // From authMiddleware

    // 1. Get today's start and end
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 2. Fetch Completed Trips for Today
    const todayTrips = await Trip.findAll({
      where: {
        driverId: driverId,
        status: "completed",
        updatedAt: {
          [Op.between]: [startOfDay, endOfDay],
        },
      },
      attributes: ["fareFinal"],
    });

    // 3. Calculate Income and Count
    const totalIncome = todayTrips.reduce(
      (sum, trip) => sum + parseFloat(trip.fareFinal),
      0,
    );
    const tripCount = todayTrips.length;

    // 4. Calculate vs Yesterday (Simplified: just mock percentage for now or implement real comparison later)
    // For MVP, we'll return the raw numbers.

    res.json({
      income: totalIncome,
      tripCount: tripCount,
      currency: "VND",
    });
  } catch (error) {
    console.error("Get Driver Stats Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export default {
  getStats,
};
