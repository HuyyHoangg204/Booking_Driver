import { Trip, User, DriverDetails } from "../models/index.js";
import { Op } from "sequelize";

const getCurrentTrip = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;

    let whereClause = {
      status: {
        [Op.in]: ["pending", "accepted", "ongoing"],
      },
    };

    if (userRole === "customer") {
      whereClause.customerId = userId;
    } else if (userRole === "driver") {
      // Driver needs to find trips where they are the assigned driver OR
      // if they are just idle, maybe we don't return pending trips (since pending means looking for driver)
      // BUT, if the driver ACCEPTED a trip, it's 'accepted'.
      whereClause.driverId = userId;
    }

    const trip = await Trip.findOne({
      where: whereClause,
      include: [
        {
          model: User,
          as: "customer",
          attributes: ["id", "name", "phone", "avatar"],
        },
        {
          model: User,
          as: "driver",
          attributes: ["id", "name", "phone", "avatar"],
          include: [
            {
              model: DriverDetails,
              as: "driverDetails",
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]], // Get latest if any (though there should ideally be only one active)
    });

    if (!trip) {
      return res.status(200).json({ active: false, trip: null });
    }

    res.status(200).json({
      active: true,
      trip: trip,
    });
  } catch (error) {
    console.error("Error fetching current trip:", error);
    res.status(500).json({ message: "Server error fetching trip state" });
  }
};

export default {
  getCurrentTrip,
};
