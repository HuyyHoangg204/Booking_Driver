<script setup>
import { ref } from "vue";
import {
  User,
  Lock,
  Phone,
  ArrowRight,
  Car,
  CreditCard,
  Briefcase,
} from "lucide-vue-next";
import Button from "../components/ui/Button.vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useToast } from "../composables/useToast";

const router = useRouter();
const authStore = useAuthStore();
const { success, error, warning } = useToast();

const formData = ref({
  vehicleBrand: "",
  vehicleModel: "",
  licensePlate: "",
  vehicleType: "car4", // defaulted
});

const vehicleTypes = [
  { value: "motorbike", label: "Xe máy" },
  { value: "car4", label: "Xe 4 chỗ" },
  { value: "car7", label: "Xe 7 chỗ" },
  { value: "luxury", label: "Xe sang" },
];

const validateForm = () => {
  if (
    !formData.value.vehicleBrand ||
    !formData.value.vehicleModel ||
    !formData.value.licensePlate
  ) {
    warning("Vui lòng nhập đầy đủ thông tin xe");
    return false;
  }
  return true;
};

const handleRegister = async () => {
  if (!validateForm()) return;

  const isSuccess = await authStore.registerDriver({
    vehicleBrand: formData.value.vehicleBrand,
    vehicleModel: formData.value.vehicleModel,
    licensePlate: formData.value.licensePlate,
    vehicleType: formData.value.vehicleType,
  });

  if (isSuccess) {
    success("Đăng ký thành công!", "Chào mừng bạn đến với đội ngũ tài xế");
    setTimeout(() => {
      router.push("/");
    }, 1500);
  } else {
    error(authStore.error || "Đăng ký thất bại");
  }
};
</script>

<template>
  <div class="min-h-screen flex w-full">
    <!-- Left Side - Image & Branding -->
    <div
      class="hidden lg:flex w-1/2 bg-gray-900 relative overflow-hidden items-center justify-center"
    >
      <div class="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop"
          alt="Driver Background"
          class="w-full h-full object-cover opacity-60"
        />
        <div
          class="absolute inset-0 bg-gradient-to-br from-blue-900/80 to-indigo-900/80 mix-blend-multiply"
        ></div>
      </div>

      <div class="relative z-10 text-white max-w-lg px-12 space-y-6">
        <h1 class="text-5xl font-bold leading-tight">
          Trở thành đối tác <br />
          <span class="text-blue-400">Tài xế chuyên nghiệp</span>
        </h1>
        <p class="text-lg text-gray-300 leading-relaxed">
          Gia nhập đội ngũ Safeway để tăng thu nhập và làm chủ thời gian của
          bạn. Chúng tôi cam kết mang lại quyền lợi tốt nhất cho đối tác.
        </p>

        <ul class="space-y-4 pt-4">
          <li class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400"
            >
              <Briefcase class="w-4 h-4" />
            </div>
            <span class="font-medium">Thu nhập hấp dẫn, thanh toán nhanh</span>
          </li>
          <li class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400"
            >
              <CreditCard class="w-4 h-4" />
            </div>
            <span class="font-medium">Không phí ẩn, chiết khấu thấp</span>
          </li>
          <li class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400"
            >
              <Car class="w-4 h-4" />
            </div>
            <span class="font-medium"
              >Hỗ trợ bảo hiểm chuyến đi & phương tiện</span
            >
          </li>
        </ul>
      </div>
    </div>

    <!-- Right Side - Form -->
    <div
      class="w-full lg:w-1/2 flex items-center justify-center bg-white px-4 md:px-12 relative overflow-y-auto py-10"
    >
      <div
        class="w-full max-w-lg space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700"
      >
        <div class="text-center lg:text-left">
          <h2 class="text-3xl font-bold text-gray-900">Đăng ký Tài xế</h2>
          <p class="mt-2 text-gray-600">
            Điền thông tin để bắt đầu hành trình cùng Safeway
          </p>
        </div>

        <div class="space-y-5">
          <!-- Section: Personal Info (Read Only) -->
          <div class="space-y-4">
            <h3
              class="text-sm uppercase tracking-wider text-gray-400 font-bold border-b pb-2"
            >
              Thông tin cá nhân
            </h3>
            <div class="bg-blue-50 p-4 rounded-xl flex items-center gap-4">
              <div
                class="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-xl"
              >
                {{ authStore.user?.name?.charAt(0) || "U" }}
              </div>
              <div>
                <p class="font-bold text-gray-900">{{ authStore.user?.name }}</p>
                <p class="text-gray-600">{{ authStore.user?.phone }}</p>
              </div>
            </div>
          </div>

          <!-- Section: Vehicle Info -->
          <div class="space-y-4 pt-2">
            <h3
              class="text-sm uppercase tracking-wider text-gray-400 font-bold border-b pb-2"
            >
              Thông tin phương tiện
            </h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Brand -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5"
                  >Hãng xe</label
                >
                <input
                  v-model="formData.vehicleBrand"
                  type="text"
                  placeholder="Honda, Toyota..."
                  class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <!-- Model -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5"
                  >Mẫu xe</label
                >
                <input
                  v-model="formData.vehicleModel"
                  type="text"
                  placeholder="Vision, Vios..."
                  class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- License Plate -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5"
                  >Biển số xe</label
                >
                <input
                  v-model="formData.licensePlate"
                  type="text"
                  placeholder="29A-123.45"
                  class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all uppercase"
                />
              </div>
              <!-- Vehicle Type -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5"
                  >Loại xe</label
                >
                <select
                  v-model="formData.vehicleType"
                  class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all appearance-none"
                >
                  <option
                    v-for="type in vehicleTypes"
                    :key="type.value"
                    :value="type.value"
                  >
                    {{ type.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <Button
          @click="handleRegister"
          :disabled="authStore.isLoading"
          class="w-full h-12 text-lg font-semibold shadow-lg shadow-blue-500/20 rounded-xl flex items-center justify-center gap-2 group cursor-pointer hover:shadow-blue-500/40 transition-all mt-8"
        >
          <span v-if="authStore.isLoading">Đang xử lý...</span>
          <span v-else>Đăng Ký Đối Tác</span>
          <ArrowRight
            v-if="!authStore.isLoading"
            class="w-5 h-5 group-hover:translate-x-1 transition-transform"
          />
        </Button>

      </div>
    </div>
  </div>
</template>
