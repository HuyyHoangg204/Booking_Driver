<script setup>
import { ref } from "vue";
import { X, User, Lock, Mail, Phone, Car } from "lucide-vue-next";
import Button from "../ui/Button.vue";
import { useRouter } from "vue-router";

const props = defineProps({
  isOpen: Boolean,
});

const emit = defineEmits(["close", "login-success"]);
const router = useRouter();

const isLogin = ref(true); // Toggle between Login and Register
const role = ref("customer"); // customer | driver

// Form Data
const formData = ref({
  fullName: "",
  phone: "",
  password: "",
  confirmPassword: "",
});

const handleSubmit = () => {
  // Mock login/register logic
  console.log("Submitting:", formData.value);

  // Close modal and redirect or update state
  emit("close");
  emit("login-success", {
    name: isLogin.value ? "Demo User" : formData.value.fullName,
    role: role.value,
  });

  if (role.value === "driver") {
    // Redirect to driver dashboard (future)
  }
};

const toggleMode = () => {
  isLogin.value = !isLogin.value;
};
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <!-- Backdrop -->
    <div
      class="absolute inset-0 bg-black/60 backdrop-blur-sm"
      @click="$emit('close')"
    ></div>

    <!-- Modal Content -->
    <div
      class="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
    >
      <!-- Close Button -->
      <button
        @click="$emit('close')"
        class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X class="w-6 h-6" />
      </button>

      <!-- Header Image/Pattern -->
      <div
        class="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 flex items-center justify-center text-white"
      >
        <div class="text-center">
          <div
            class="bg-white/20 p-3 rounded-full inline-block mb-2 backdrop-blur-md"
          >
            <Car class="w-8 h-8 text-white" />
          </div>
          <h2 class="text-2xl font-bold">
            {{ isLogin ? "Welcome Back" : "Join Our Community" }}
          </h2>
          <p class="text-blue-100 text-sm opacity-90">Safe & Reliable Rides</p>
        </div>
      </div>

      <div class="p-8">
        <!-- Role Selection (Only for Register) -->
        <div v-if="!isLogin" class="flex p-1 bg-gray-100 rounded-xl mb-6">
          <button
            @click="role = 'customer'"
            :class="[
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
              role === 'customer'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700',
            ]"
          >
            Customer
          </button>
          <button
            @click="role = 'driver'"
            :class="[
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
              role === 'driver'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700',
            ]"
          >
            Driver
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Full Name</label
            >
            <div class="relative">
              <User class="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              <input
                v-model="formData.fullName"
                type="text"
                placeholder="John Doe"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Phone Number</label
            >
            <div class="relative">
              <Phone class="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              <input
                v-model="formData.phone"
                type="tel"
                placeholder="0912 345 678"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Password</label
            >
            <div class="relative">
              <Lock class="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              <input
                v-model="formData.password"
                type="password"
                placeholder="••••••••"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                required
              />
            </div>
          </div>

          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Confirm Password</label
            >
            <div class="relative">
              <Lock class="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
              <input
                v-model="formData.confirmPassword"
                type="password"
                placeholder="••••••••"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            class="w-full h-12 text-base font-semibold shadow-lg shadow-blue-500/30"
          >
            {{ isLogin ? "Sign In" : "Sign Up" }}
          </Button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            {{
              isLogin ? "Don't have an account?" : "Already have an account?"
            }}
            <button
              @click="toggleMode"
              class="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              {{ isLogin ? "Create Account" : "Sign In" }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
