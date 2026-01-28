import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Trip = sequelize.define(
  "Trip",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "customer_id",
    },
    driverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "driver_id",
    },
    voucherId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "voucher_id",
    },
    pickupAddress: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "pickup_address",
    },
    pickupLat: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
      field: "pickup_lat",
    },
    pickupLng: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
      field: "pickup_lng",
    },
    dropoffAddress: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "dropoff_address",
    },
    dropoffLat: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
      field: "dropoff_lat",
    },
    dropoffLng: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
      field: "dropoff_lng",
    },
    fareOriginal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "fare_original",
    },
    fareFinal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "fare_final",
    },
    status: {
      type: DataTypes.ENUM(
        "pending",
        "accepted",
        "ongoing",
        "completed",
        "cancelled",
      ),
      defaultValue: "pending",
    },
    paymentMethod: {
      type: DataTypes.ENUM("cash", "wallet", "banking"),
      defaultValue: "cash",
      field: "payment_method",
    },
  },
  {
    timestamps: true,
    tableName: "trips",
  },
);

export default Trip;
