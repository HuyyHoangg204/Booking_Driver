<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import Button from "../ui/Button.vue";
import { Menu, X, User, LogOut, ChevronDown } from "lucide-vue-next";
import { useAuthStore } from "../../stores/auth";
import { useToast } from "../../composables/useToast";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const { success } = useToast();

const isScrolled = ref(false);
const isMobileMenuOpen = ref(false);
const isProfileOpen = ref(false);

const checkScroll = () => {
  isScrolled.value = window.scrollY > 20;
};

const isHome = computed(() => route.path === "/");
const headerStyle = computed(() => {
  const isWhite = isScrolled.value || !isHome.value;
  return {
    bg: isWhite
      ? "bg-white/90 backdrop-blur-md shadow-sm py-4"
      : "bg-transparent py-6",
    text: isWhite ? "text-gray-900" : "text-white",
    subText: isWhite ? "text-gray-500" : "text-gray-200",
    navText: isWhite ? "text-gray-700" : "text-white/90 hover:text-white",
    btnVariant: "primary",
  };
});

onMounted(() => {
  window.addEventListener("scroll", checkScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", checkScroll);
});

const handleLogout = async () => {
  await authStore.logout();
  success("Đăng xuất thành công");
  router.push("/auth");
};

const logoLink = computed(() => {
  return authStore.user?.role === "driver" ? "/driver-hub" : "/";
});

const navLinks = computed(() => {
  const links = [
    { name: "Dịch vụ", href: "#services" },
    { name: "Bảng giá", href: "#pricing" },
  ];
  
  if (authStore.user?.role !== "driver") {
     links.push({ name: "Đăng ký tài xế", to: "/register-driver" });
  }
  
  links.push({ name: "Tuyển dụng", href: "#careers" });
  
  return links;
});
</script>

<template>
  <header
    :class="[
      'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
      headerStyle.bg,
    ]"
  >
    <div
      class="container mx-auto px-4 md:px-6 flex items-center justify-between"
    >
      <!-- Logo -->
      <router-link :to="logoLink" class="flex items-center gap-2 group cursor-pointer">
        <div
          class="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg group-hover:shadow-blue-500/50 transition-all"
        >
          S
        </div>
        <div class="flex flex-col">
          <span :class="['font-bold text-2xl leading-none', headerStyle.text]"
            >SAFE<span class="text-blue-500">WAY</span></span
          >
          <span
            :class="[
              'text-xs font-medium tracking-wider uppercase',
              headerStyle.subText,
            ]"
            >Premium Service</span
          >
        </div>
      </router-link>

      <!-- Desktop Nav -->
      <nav class="hidden md:flex items-center gap-8">
        <template v-for="link in navLinks" :key="link.name">
          <router-link
            v-if="link.to"
            :to="link.to"
            :class="[
              'text-base font-medium transition-colors hover:text-blue-500 cursor-pointer',
              headerStyle.navText,
            ]"
          >
            {{ link.name }}
          </router-link>
          <a
            v-else
            :href="link.href"
            :class="[
              'text-base font-medium transition-colors hover:text-blue-500 cursor-pointer',
              headerStyle.navText,
            ]"
          >
            {{ link.name }}
          </a>
        </template>
      </nav>

      <!-- Actions -->
      <div class="hidden md:flex items-center gap-4">
        <div v-if="authStore.isAuthenticated" class="relative">
          <button
            @click="isProfileOpen = !isProfileOpen"
            class="flex items-center gap-2 cursor-pointer focus:outline-none"
            :class="headerStyle.text"
          >
            <div
              class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center border-2 border-white shadow-sm"
            >
              <span class="font-bold text-blue-600 text-lg">{{
                authStore.user?.name?.charAt(0) || "U"
              }}</span>
            </div>
            <div class="flex flex-col items-start">
              <span class="text-sm font-bold">{{ authStore.user?.name }}</span>
              <span class="text-xs opacity-70 capitalize">{{
                authStore.user?.role
              }}</span>
            </div>
            <ChevronDown class="w-4 h-4 ml-1 opacity-70" />
          </button>

          <!-- Dropdown -->
          <div
            v-if="isProfileOpen"
            class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden"
            @click="isProfileOpen = false"
          >
            <div class="py-1">
              <router-link
                to="/profile"
                class="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <User class="mr-3 h-4 w-4" />
                Hồ sơ cá nhân
              </router-link>
              <button
                @click="handleLogout"
                class="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut class="mr-3 h-4 w-4" />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>

        <template v-else>
          <router-link
            to="/auth"
            :class="[
              'text-base font-medium hover:underline cursor-pointer',
              headerStyle.text,
            ]"
          >
            Đăng nhập
          </router-link>
          <Button
            @click="$router.push('/booking')"
            :variant="headerStyle.btnVariant"
            class="shadow-lg shadow-blue-500/30 cursor-pointer"
          >
            Đặt Tài Xế Ngay
          </Button>
        </template>
      </div>

      <!-- Mobile Menu Button -->
      <button
        class="md:hidden text-gray-700"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
      >
        <Menu v-if="!isMobileMenuOpen" :class="headerStyle.text" />
        <X v-else :class="headerStyle.text" />
      </button>
    </div>

    <!-- Mobile Menu -->
    <div
      v-if="isMobileMenuOpen"
      class="absolute top-full left-0 right-0 bg-white shadow-lg p-4 flex flex-col gap-4 md:hidden border-t"
    >
      <div
        v-if="authStore.isAuthenticated"
        class="flex items-center gap-3 p-3 bg-blue-50 rounded-lg"
      >
        <div
          class="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center font-bold text-blue-700"
        >
          {{ authStore.user?.name?.charAt(0) || "U" }}
        </div>
        <div>
          <p class="font-bold text-gray-900">{{ authStore.user?.name }}</p>
          <p class="text-xs text-gray-500 capitalize">
            {{ authStore.user?.role }}
          </p>
        </div>
      </div>

      <template v-for="link in navLinks" :key="link.name">
        <router-link
          v-if="link.to"
          :to="link.to"
          class="text-gray-700 font-medium py-2"
        >
          {{ link.name }}
        </router-link>
        <a
          v-else
          :href="link.href"
          class="text-gray-700 font-medium py-2"
        >
          {{ link.name }}
        </a>
      </template>
      <hr />

      <button
        v-if="authStore.isAuthenticated"
        @click="handleLogout"
        class="w-full text-red-600 font-medium py-2 flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut class="w-4 h-4 cursor-pointer" /> Đăng xuất
      </button>

      <Button v-else @click="$router.push('/auth')" class="w-full">
        Đăng nhập / Đăng ký
      </Button>
    </div>
  </header>
</template>
