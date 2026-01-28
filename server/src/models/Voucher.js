import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Voucher = sequelize.define(
  "Voucher",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    discountType: {
      type: DataTypes.ENUM("percent", "fixed"),
      defaultValue: "fixed",
      field: "discount_type",
    },
    discountValue: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "discount_value",
    },
    maxDiscount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: "max_discount",
    },
    startDate: {
      type: DataTypes.DATE,
      field: "start_date",
    },
    endDate: {
      type: DataTypes.DATE,
      field: "end_date",
    },
    usageLimit: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
      field: "usage_limit",
    },
  },
  {
    timestamps: true,
    tableName: "vouchers",
  },
);

export default Voucher;
