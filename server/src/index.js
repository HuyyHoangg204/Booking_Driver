import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import socketHandler from "./socket/index.js";
import sequelize from "./config/database.js";
import "./models/index.js";
import authRoutes from "./routes/authRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/driver", driverRoutes);
app.use("/api/trips", tripRoutes);

// Database Sync
sequelize
  .sync()
  .then(() => console.log("✅ Database synced successfully"))
  .catch((err) => console.error("❌ Database sync failed:", err));

// Socket.io Setup
const io = new Server(httpServer, {
  cors: {
    origin: "*", // In production, replace with specific Client URL
    methods: ["GET", "POST"],
  },
});

// Initialize Socket Logic
socketHandler(io);

// Basic Route
app.get("/", (req, res) => {
  res.send("Ride Booking API is running...");
});

httpServer.listen(PORT, () => {
  console.log(`Server is running entirely on http://localhost:${PORT}`);
  console.log(`Socket.io is ready for connections`);
});
