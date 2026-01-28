import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DriverDetails = sequelize.define(
  "DriverDetails",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: "user_id",
    },
    vehicleBrand: {
      type: DataTypes.STRING,
      field: "vehicle_brand",
    },
    vehicleModel: {
      type: DataTypes.STRING,
      field: "vehicle_model",
    },
    licensePlate: {
      type: DataTypes.STRING,
      field: "license_plate",
    },
    vehicleType: {
      type: DataTypes.ENUM("motorbike", "car4", "car7", "luxury"),
      field: "vehicle_type",
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: "is_verified",
    },
    status: {
      type: DataTypes.ENUM("online", "busy", "offline"),
      defaultValue: "offline",
    },
    currentLat: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
      field: "current_lat",
    },
    currentLng: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
      field: "current_lng",
    },
  },
  {
    timestamps: true,
    tableName: "driver_details",
  },
);

export default DriverDetails;
