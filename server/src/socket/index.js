import { Trip, User } from "../models/index.js";

const activeDrivers = new Map(); // socketId -> { userId, lat, lng, vehicleType }
const activeRequests = new Map(); // tripId -> tripRequest

// Haversine formula to calculate distance (in km)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (Math.PI / 180) * (lat2 - lat1);
  const dLon = (Math.PI / 180) * (lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((Math.PI / 180) * lat1) *
      Math.cos((Math.PI / 180) * lat2) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Helper to parse price string like "50k" -> 50000
const parsePrice = (priceStr) => {
  if (typeof priceStr === "number") return priceStr;
  if (!priceStr) return 0;

  let str = priceStr.toString().toLowerCase().replace(/,/g, "");
  let multiplier = 1;

  if (str.includes("k")) {
    multiplier = 1000;
    str = str.replace("k", "");
  }

  const val = parseFloat(str);
  return isNaN(val) ? 0 : val * multiplier;
};

const findMatchForDriver = (io, driverSocketId, driver) => {
  activeRequests.forEach((request, tripId) => {
    const dist = calculateDistance(
      parseFloat(request.pickupLat),
      parseFloat(request.pickupLng),
      parseFloat(driver.lat),
      parseFloat(driver.lng),
    );

    const SEARCH_RADIUS = request.radius || 10;

    if (dist <= SEARCH_RADIUS) {
      io.to(driverSocketId).emit("job_offer", {
        ...request,
        distanceToPickup: dist,
      });
    }
  });
};

export default (io) => {
  io.on("connection", (socket) => {
    // Driver goes online
    socket.on("driver_connect", (driverInfo) => {
      activeDrivers.set(socket.id, { ...driverInfo, socketId: socket.id });
      findMatchForDriver(io, socket.id, driverInfo);
    });

    // Driver updates location
    socket.on("driver_location_update", (location) => {
      if (activeDrivers.has(socket.id)) {
        const driver = activeDrivers.get(socket.id);
        activeDrivers.set(socket.id, { ...driver, ...location });
      }
    });

    // Driver goes offline
    socket.on("driver_disconnect", () => {
      activeDrivers.delete(socket.id);
    });

    // User requests a ride
    socket.on("request_ride", async (tripRequest) => {
      // 1. Save to DB
      let trip;
      const numericPrice = parsePrice(tripRequest.price);

      try {
        trip = await Trip.create({
          customerId: tripRequest.userId,
          pickupAddress: tripRequest.pickupAddress || "Unknown Address",
          pickupLat: tripRequest.pickupLat,
          pickupLng: tripRequest.pickupLng,
          dropoffAddress: tripRequest.dropoffAddress || "Unknown Address",
          dropoffLat: tripRequest.dropoffLat,
          dropoffLng: tripRequest.dropoffLng,
          fareOriginal: numericPrice,
          fareFinal: numericPrice,
          paymentMethod: "cash",
          status: "pending",
        });
      } catch (err) {
        console.error("Error saving trip:", err);
        return;
      }

      const tripId = trip.id; // Use DB ID
      const requestWithId = {
        ...tripRequest,
        tripId,
        price: tripRequest.price,
      }; // Keep original price string for UI if needed

      activeRequests.set(tripId, requestWithId);

      // JOIN THE TRIP ROOM IMMEDIATELY
      socket.join(`trip_${tripId}`);

      const { pickupLat, pickupLng, radius } = requestWithId;
      const SEARCH_RADIUS = radius || 5;

      let driversFound = 0;
      activeDrivers.forEach((driver, socketId) => {
        const dist = calculateDistance(
          parseFloat(pickupLat),
          parseFloat(pickupLng),
          parseFloat(driver.lat),
          parseFloat(driver.lng),
        );

        if (dist <= SEARCH_RADIUS) {
          driversFound++;
          io.to(socketId).emit("job_offer", {
            ...requestWithId,
            distanceToPickup: dist,
          });
        }
      });

      if (driversFound === 0) {
        socket.emit("no_drivers_found");
      }
    });

    // Driver accepts ride
    socket.on("accept_ride", async ({ tripId, driverId }) => {
      console.log(`Trip ${tripId} accepted by ${driverId}`);

      // Update DB
      try {
        await Trip.update(
          { driverId: driverId, status: "accepted" },
          { where: { id: tripId } },
        );
      } catch (err) {
        console.error("Error updating trip:", err);
      }

      // Driver MUST join the room to chat
      socket.join(`trip_${tripId}`);

      // Notify Customer (Broadcast to room)
      io.to(`trip_${tripId}`).emit("ride_confirmed", { driverId });

      // Notify other drivers to clear the job
      io.emit("job_taken", { tripId });

      // Remove from active Queue
      activeRequests.delete(tripId);
    });

    // User cancels ride
    socket.on("cancel_ride", async (tripId) => {
      activeRequests.delete(tripId);
      io.emit("job_taken", { tripId });

      // Update DB
      try {
        await Trip.update({ status: "cancelled" }, { where: { id: tripId } });
      } catch (err) {
        console.error("Error cancelling trip:", err);
      }

      // Notify driver if they are already in the trip
      io.to(`trip_${tripId}`).emit("ride_cancelled_by_user");
    });

    // Join a specific trip room
    socket.on("join_trip", (tripId) => {
      socket.join(`trip_${tripId}`);
    });

    // Chat Message
    socket.on("send_message", (data) => {
      const roomName = `trip_${data.tripId}`;
      io.to(roomName).emit("receive_message", data);
    });

    // Trip Completed
    socket.on("complete_trip", async (tripId) => {
      console.log(`Trip ${tripId} completed`);

      try {
        await Trip.update({ status: "completed" }, { where: { id: tripId } });
      } catch (e) {
        console.error("Error completing trip:", e);
      }

      io.to(`trip_${tripId}`).emit("trip_completed");

      // Clean up
      activeRequests.delete(tripId);
    });

    socket.on("disconnect", () => {
      activeDrivers.delete(socket.id);
    });
  });
};
