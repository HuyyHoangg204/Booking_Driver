import User from "./User.js";
import DriverDetails from "./DriverDetails.js";
import Trip from "./Trip.js";
import Voucher from "./Voucher.js";
import RefreshToken from "./RefreshToken.js";

// User <-> DriverDetails
User.hasOne(DriverDetails, { foreignKey: "userId", as: "driverDetails" });
DriverDetails.belongsTo(User, { foreignKey: "userId", as: "user" });

// Trip Interactions
User.hasMany(Trip, { foreignKey: "customerId", as: "tripsAsCustomer" });
Trip.belongsTo(User, { foreignKey: "customerId", as: "customer" });

User.hasMany(Trip, { foreignKey: "driverId", as: "tripsAsDriver" });
Trip.belongsTo(User, { foreignKey: "driverId", as: "driver" });

// Vouchers
Voucher.hasMany(Trip, { foreignKey: "voucherId" });
Trip.belongsTo(Voucher, { foreignKey: "voucherId" });

// Refresh Tokens
User.hasMany(RefreshToken, { foreignKey: "userId", as: "refreshTokens" });
RefreshToken.belongsTo(User, { foreignKey: "userId", as: "user" });

export { User, DriverDetails, Trip, Voucher, RefreshToken };
