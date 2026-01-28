import { User, DriverDetails, RefreshToken } from "../models/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";

const register = async (req, res) => {
  try {
    const { name, phone, password, role, ...otherDetails } = req.body;

    // Check existing
    const existingUser = await User.findOne({ where: { phone } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const newUser = await User.create({
      name,
      phone,
      password: hashedPassword,
      role,
    });

    // If Driver, create extra details
    if (role === "driver") {
      await DriverDetails.create({
        userId: newUser.id,
        vehicleBrand: otherDetails.vehicleBrand,
        vehicleModel: otherDetails.vehicleModel,
        licensePlate: otherDetails.licensePlate,
        vehicleType: otherDetails.vehicleType,
      });
    }

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const registerDriver = async (req, res) => {
  try {
    const userId = req.userId; // Get from middleware
    const { vehicleBrand, vehicleModel, licensePlate, vehicleType } = req.body;

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "driver") {
      return res.status(400).json({ message: "Bạn đã là tài xế rồi" });
    }

    // Check if driver details already exist (idempotency)
    const existingDriverDetails = await DriverDetails.findOne({
      where: { userId },
    });

    if (existingDriverDetails) {
      return res
        .status(400)
        .json({ message: "Hồ sơ tài xế đang chờ duyệt hoặc đã tồn tại" });
    }

    // 1. Create Driver Details
    await DriverDetails.create({
      userId: user.id,
      vehicleBrand,
      vehicleModel,
      licensePlate,
      vehicleType,
      isVerified: false,
      status: "offline",
    });

    // 2. Update User Role
    user.role = "driver";
    await user.save();

    // 3. Issue New Tokens with updated role
    const accessToken = jwt.sign(
      { id: user.id, role: "driver" },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "15m" },
    );

    const refreshTokenString = jwt.sign(
      { id: user.id },
      process.env.REFRESH_SECRET || "refresh_secret",
      { expiresIn: "7d" },
    );

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await RefreshToken.create({
      token: refreshTokenString,
      userId: user.id,
      expiresAt: expiresAt,
    });

    res.status(200).json({
      message: "Đăng ký tài xế thành công",
      accessToken,
      refreshToken: refreshTokenString,
      user: {
        id: user.id,
        name: user.name,
        role: "driver",
        phone: user.phone,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ where: { phone } });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "15m" },
    );

    const refreshTokenString = jwt.sign(
      { id: user.id },
      process.env.REFRESH_SECRET || "refresh_secret",
      { expiresIn: "7d" },
    );

    // Save refresh token to Table
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await RefreshToken.create({
      token: refreshTokenString,
      userId: user.id,
      expiresAt: expiresAt,
    });

    res.json({
      accessToken,
      refreshToken: refreshTokenString,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken)
    return res.status(401).json({ message: "Refresh Token required" });

  try {
    // 1. Check in DB
    const tokenRecord = await RefreshToken.findOne({
      where: {
        token: refreshToken,
        revoked: false,
        expiresAt: { [Op.gt]: new Date() }, // Not expired
      },
    });

    if (!tokenRecord)
      return res.status(403).json({ message: "Invalid or Revoked Token" });

    // 2. Verify Signature
    const payload = jwt.verify(
      refreshToken,
      process.env.REFRESH_SECRET || "refresh_secret",
    );
    const user = await User.findByPk(payload.id);

    if (!user) return res.status(403).json({ message: "User not found" });

    // 3. Issue new AccessToken
    const newAccessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "15m" },
    );

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error(err);
    res.status(403).json({ message: "Invalid or Expired Refresh Token" });
  }
};

const logout = async (req, res) => {
  const { refreshToken } = req.body;
  try {
    const tokenRecord = await RefreshToken.findOne({
      where: { token: refreshToken },
    });
    if (tokenRecord) {
      // Mark as revoked instead of delete (Soft Delete logic)
      tokenRecord.revoked = true;
      await tokenRecord.save();
    }
    res.sendStatus(204);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { email, name, avatar, googleId } = req.body;

    if (!email || !googleId) {
      return res.status(400).json({ message: "Invalid Google payload" });
    }

    // 1. Find user by googleId or email
    let user = await User.findOne({
      where: {
        [Op.or]: [{ googleId: googleId }, { email: email }],
      },
    });

    // 2. If not found, create new user
    if (!user) {
      // Password is usually required, so we generate a random secure one for Google Users
      // They can set a password later if they want to login via phone
      const randomPassword =
        Math.random().toString(36).slice(-8) +
        Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        name,
        email,
        googleId,
        password: hashedPassword,
        avatar,
        role: "customer",
      });
    } else {
      // Valid existing user, update googleId or avatar if missing
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.avatar && avatar) {
        user.avatar = avatar;
        updated = true;
      }
      if (updated) await user.save();
    }

    // 3. Generate Tokens (Same as normal login)
    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "15m" },
    );

    const refreshTokenString = jwt.sign(
      { id: user.id },
      process.env.REFRESH_SECRET || "refresh_secret",
      { expiresIn: "7d" },
    );

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await RefreshToken.create({
      token: refreshTokenString,
      userId: user.id,
      expiresAt: expiresAt,
    });

    res.json({
      accessToken,
      refreshToken: refreshTokenString,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        phone: user.phone || "", // Phone might be null for google users initially
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Google Login Error:", error);
    res.status(500).json({ message: "Google Login failed" });
  }
};

export default {
  register,
  registerDriver,
  login,
  googleLogin,
  refreshAccessToken,
  logout,
};
