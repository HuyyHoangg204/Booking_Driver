import { createRouter, createWebHistory } from "vue-router";
import Home from "../pages/Home.vue";
import Booking from "../pages/Booking.vue";

const routes = [
  {
    path: "/",
    name: "Home",
    component: Home,
  },
  {
    path: "/booking",
    name: "Booking",
    component: Booking,
  },
  {
    path: "/profile",
    name: "Profile",
    component: () => import("../pages/ProfilePage.vue"),
  },
  {
    path: "/auth",
    name: "Auth",
    component: () => import("../pages/AuthPage.vue"),
    meta: { layout: "empty" },
  },
  {
    path: "/login",
    redirect: "/auth",
    meta: { layout: "empty" },
  },
  {
    path: "/register-driver",
    name: "DriverRegistration",
    component: () => import("../pages/DriverRegistration.vue"),
    meta: { layout: "empty" },
  },
  {
    path: "/driver-hub",
    name: "DriverHub",
    component: () => import("../pages/DriverHub.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

router.beforeEach((to, from, next) => {
  const publicPages = ["/", "/auth", "/login", "/register"];
  const authRequired = !publicPages.includes(to.path);
  const loggedIn = localStorage.getItem("accessToken");
  const user = JSON.parse(localStorage.getItem("user"));

  if (authRequired && !loggedIn) {
    return next("/auth");
  }

  // Driver Redirection Logic
  if (loggedIn && user?.role === "driver") {
    // Prevent drivers from accessing Booking page logic or Auth pages
    if (to.path === "/auth" || to.path === "/login" || to.path === "/") {
      return next("/driver-hub");
    }
  }

  next();
});

export default router;
