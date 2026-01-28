import { defineStore } from "pinia";
import api from "../services/api";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: JSON.parse(localStorage.getItem("user")) || null,
    accessToken: localStorage.getItem("accessToken") || null,
    refreshToken: localStorage.getItem("refreshToken") || null,
    isLoading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isDriver: (state) => state.user?.role === "driver",
  },
  actions: {
    async login(phone, password) {
      this.isLoading = true;
      this.error = null;
      try {
        const response = await api.post("/auth/login", { phone, password });
        const { accessToken, refreshToken, user } = response.data;

        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(user));

        return true;
      } catch (err) {
        this.error = err.response?.data?.message || "Login failed";
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    async loginWithGoogle(payload) {
      this.isLoading = true;
      this.error = null;
      try {
        // payload: { email, name, googleId, avatar }
        const response = await api.post("/auth/google-login", payload);

        const { accessToken, refreshToken, user: userData } = response.data;

        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = userData;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(userData));

        return true;
      } catch (err) {
        this.error = err.response?.data?.message || "Google Login failed";
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    async register(userData) {
      this.isLoading = true;
      this.error = null;
      try {
        await api.post("/auth/register", userData);
        return true;
      } catch (err) {
        this.error = err.response?.data?.message || "Registration failed";
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    async registerDriver(driverData) {
      this.isLoading = true;
      this.error = null;
      try {
        const response = await api.post("/auth/register-driver", driverData);
        const { accessToken, refreshToken, user } = response.data;

        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("user", JSON.stringify(user));

        return true;
      } catch (err) {
        this.error =
          err.response?.data?.message || "Driver registration failed";
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    async logout() {
      try {
        if (this.refreshToken) {
          await api.post("/auth/logout", { refreshToken: this.refreshToken });
        }
      } catch (err) {
        console.error(err);
      } finally {
        this.accessToken = null;
        this.refreshToken = null;
        this.user = null;
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        window.location.href = "/auth";
      }
    },
  },
});
