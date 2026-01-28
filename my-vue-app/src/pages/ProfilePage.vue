<script setup>
import { ref, onMounted } from "vue";
import {
  User,
  Phone,
  Shield,
  Car,
  Calendar,
  MapPin,
  Edit3,
  Camera,
} from "lucide-vue-next";
import { useAuthStore } from "../stores/auth";
import Button from "../components/ui/Button.vue";

const authStore = useAuthStore();
const activeTab = ref("profile");

const tabs = [
  { id: "profile", label: "Thông tin cá nhân", icon: User },
  { id: "history", label: "Lịch sử chuyến đi", icon: Calendar },
  { id: "settings", label: "Cài đặt", icon: Shield },
];
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
    <div class="container mx-auto max-w-5xl">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Sidebar -->
        <div class="md:col-span-1 space-y-4">
          <div class="bg-white rounded-2xl shadow-sm p-6 text-center">
            <div class="relative w-24 h-24 mx-auto mb-4 group cursor-pointer">
              <div
                class="w-full h-full rounded-full bg-blue-100 flex items-center justify-center border-4 border-blue-50 overflow-hidden"
              >
                <span
                  v-if="!authStore.user?.avatar"
                  class="text-3xl font-bold text-blue-600"
                  >{{ authStore.user?.name?.charAt(0) }}</span
                >
                <img
                  v-else
                  :src="authStore.user.avatar"
                  class="w-full h-full object-cover"
                />
              </div>
              <div
                class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera class="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 class="font-bold text-xl text-gray-900">
              {{ authStore.user?.name }}
            </h2>
            <p class="text-sm text-gray-500 capitalize">
              {{ authStore.user?.role }}
            </p>
          </div>

          <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                'w-full flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors border-l-4 cursor-pointer',
                activeTab === tab.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-transparent text-gray-600 hover:bg-gray-50',
              ]"
            >
              <component :is="tab.icon" class="w-5 h-5" />
              {{ tab.label }}
            </button>
          </div>
        </div>

        <!-- Main Content -->
        <div class="md:col-span-3">
          <!-- Profile Tab -->
          <div
            v-if="activeTab === 'profile'"
            class="bg-white rounded-2xl shadow-sm p-6 md:p-8 animate-in fade-in duration-500"
          >
            <div class="flex items-center justify-between mb-8">
              <h3 class="text-xl font-bold text-gray-900">
                Thông tin tài khoản
              </h3>
              <Button variant="outline" size="sm" class="gap-2">
                <Edit3 class="w-4 h-4" /> Chỉnh sửa
              </Button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div class="space-y-6">
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1"
                    >Họ và tên</label
                  >
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <User class="w-5 h-5 text-gray-400" />
                    <span class="text-gray-900 font-medium">{{
                      authStore.user?.name
                    }}</span>
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500 mb-1"
                    >Số điện thoại</label
                  >
                  <div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
                  >
                    <Phone class="w-5 h-5 text-gray-400" />
                    <span class="text-gray-900 font-medium">{{
                      authStore.user?.phone
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Driver Info -->
              <div v-if="authStore.isDriver" class="space-y-6">
                <h4 class="font-bold text-gray-900 flex items-center gap-2">
                  <Car class="w-5 h-5 text-blue-600" /> Thông tin xe
                </h4>

                <div
                  class="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3"
                >
                  <div class="flex justify-between">
                    <span class="text-gray-600 text-sm">Loại xe</span>
                    <span class="font-medium text-gray-900 capitalize">{{
                      authStore.user?.driverDetails?.vehicleType ||
                      "Sedan 4 chỗ"
                    }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 text-sm">Biển số</span>
                    <span class="font-medium text-gray-900">{{
                      authStore.user?.driverDetails?.licensePlate ||
                      "30A-123.45"
                    }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 text-sm">Hãng xe</span>
                    <span class="font-medium text-gray-900">{{
                      authStore.user?.driverDetails?.vehicleBrand || "Toyota"
                    }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Placeholder for other tabs -->
          <div
            v-else
            class="bg-white rounded-2xl shadow-sm p-8 text-center py-20"
          >
            <div
              class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <component
                :is="tabs.find((t) => t.id === activeTab).icon"
                class="w-8 h-8 text-gray-400"
              />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">
              Tính năng đang phát triển
            </h3>
            <p class="text-gray-500">
              Mục
              {{ tabs.find((t) => t.id === activeTab).label.toLowerCase() }} sẽ
              sớm ra mắt.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
