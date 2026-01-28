<script setup>
import { ref } from "vue";
import { googleTokenLogin } from "vue3-google-login";
import { User, Lock, Phone, ArrowRight, Mail } from "lucide-vue-next";
import Button from "../components/ui/Button.vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import { useToast } from "../composables/useToast";

const router = useRouter();
const authStore = useAuthStore();
const { success, error, warning } = useToast();
const isLogin = ref(true);

const toggleMode = () => {
  isLogin.value = !isLogin.value;
  formData.value = {
    fullName: "",
    phone: "",
    password: "",
    confirmPassword: "",
  };
};

const formData = ref({
  fullName: "",
  phone: "",
  password: "",
  confirmPassword: "",
});

const validateForm = () => {
  if (!formData.value.phone) {
    warning("Vui lòng nhập số điện thoại");
    return false;
  }
  const phoneRegex = /^[0-9]{10,11}$/;
  if (!phoneRegex.test(formData.value.phone)) {
    warning("Số điện thoại không hợp lệ (10-11 số)");
    return false;
  }
  if (!formData.value.password || formData.value.password.length < 6) {
    warning("Mật khẩu phải có ít nhất 6 ký tự");
    return false;
  }

  if (!isLogin.value) {
    if (!formData.value.fullName) {
      warning("Vui lòng nhập họ tên");
      return false;
    }
    if (formData.value.password !== formData.value.confirmPassword) {
      error("Mật khẩu xác nhận không khớp");
      return false;
    }
  }
  return true;
};

const handleAuth = async () => {
  if (!validateForm()) return;

  if (isLogin.value) {
    const isSuccess = await authStore.login(
      formData.value.phone,
      formData.value.password,
    );
    if (isSuccess) {
      success("Đăng nhập thành công!", "Đang chuyển trang...");
      // Delay slightly to let user read the toast
      setTimeout(() => {
        router.push("/");
      }, 1000);
    } else {
      error(authStore.error || "Đăng nhập thất bại");
    }
  } else {
    // Register
    const isSuccess = await authStore.register({
      name: formData.value.fullName,
      phone: formData.value.phone,
      password: formData.value.password,
      role: "customer",
    });

    if (isSuccess) {
      success("Đăng ký thành công!", "Vui lòng đăng nhập để tiếp tục");
      // Delay and switch to Login mode
      setTimeout(() => {
        isLogin.value = true;

        // Optional: Pre-fill phone number for convenience
        const registeredPhone = formData.value.phone;
        formData.value = {
          fullName: "",
          phone: registeredPhone,
          password: "",
          confirmPassword: "",
        };
      }, 1500);
    } else {
      error(authStore.error || "Đăng ký thất bại");
    }
  }
};

const handleGoogleLogin = async () => {
  try {
    const response = await googleTokenLogin();

    // Fetch User Info using the access token
    const userInfoResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${response.access_token}` },
      },
    );

    const userInfo = await userInfoResponse.json();

    // Construct payload for our backend
    const googlePayload = {
      email: userInfo.email,
      name: userInfo.name,
      googleId: userInfo.sub,
      avatar: userInfo.picture,
    };

    const isSuccess = await authStore.loginWithGoogle(googlePayload);

    if (isSuccess) {
      success("Đăng nhập Google thành công!", "Đang chuyển trang...");
      setTimeout(() => {
        router.push("/");
      }, 1000);
    } else {
      error(authStore.error || "Đăng nhập Google thất bại");
    }
  } catch (err) {
    console.error("Google Auth Error:", err);
    error("Đã hủy hoặc xảy ra lỗi khi đăng nhập Google");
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
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop"
          alt="Auth Background"
          class="w-full h-full object-cover opacity-60"
        />
        <div
          class="absolute inset-0 bg-gradient-to-br from-blue-900/80 to-purple-900/80 mix-blend-multiply"
        ></div>
      </div>

      <div class="relative z-10 text-white max-w-lg px-12 space-y-6">
        <h1 class="text-5xl font-bold leading-tight">
          Khởi đầu hành trình <br />
          <span class="text-blue-400">An toàn & Đẳng cấp</span>
        </h1>
        <p class="text-lg text-gray-300 leading-relaxed">
          Tham gia cùng Safeway để trải nghiệm dịch vụ lái xe hộ hàng đầu. An
          tâm trên mọi nẻo đường với đội ngũ tài xế chuyên nghiệp.
        </p>

        <div class="flex items-center gap-4 pt-4">
          <div class="flex -space-x-4">
            <img
              class="w-10 h-10 rounded-full border-2 border-gray-900"
              src="https://i.pravatar.cc/100?img=1"
              alt="User"
            />
            <img
              class="w-10 h-10 rounded-full border-2 border-gray-900"
              src="https://i.pravatar.cc/100?img=2"
              alt="User"
            />
            <img
              class="w-10 h-10 rounded-full border-2 border-gray-900"
              src="https://i.pravatar.cc/100?img=3"
              alt="User"
            />
            <div
              class="w-10 h-10 rounded-full border-2 border-gray-900 bg-gray-700 flex items-center justify-center text-xs font-medium"
            >
              2k+
            </div>
          </div>
          <div class="text-sm font-medium">
            <p>Được tin dùng bởi</p>
            <p class="text-blue-400">2,000+ khách hàng VIP</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Side - Form -->
    <div
      class="w-full lg:w-1/2 flex items-center justify-center bg-white px-4 md:px-12 relative"
    >
      <!-- Mobile decoration -->
      <div
        class="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-purple-600 lg:hidden"
      ></div>

      <div
        class="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700"
      >
        <div class="text-center lg:text-left">
          <h2 class="text-3xl font-bold text-gray-900">
            {{ isLogin ? "Chào mừng trở lại!" : "Tạo tài khoản mới" }}
          </h2>
          <p class="mt-2 text-gray-600">
            {{ isLogin ? "Vui lòng đăng nhập để tiếp tục." : "" }}
          </p>
        </div>

        <div class="space-y-5">
          <!-- Name (Register Only) -->
          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-gray-700 mb-1.5"
              >Họ và tên</label
            >
            <div class="relative group">
              <User
                class="absolute left-3 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors"
              />
              <input
                v-model="formData.fullName"
                type="text"
                placeholder="Nguyễn Văn A"
                class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <!-- Phone/Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5"
              >Số điện thoại</label
            >
            <div class="relative group">
              <Phone
                class="absolute left-3 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors"
              />
              <input
                v-model="formData.phone"
                type="text"
                placeholder="0912 345 678"
                class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-sm font-medium text-gray-700"
                >Mật khẩu</label
              >
              <a
                v-if="isLogin"
                href="#"
                class="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >Quên mật khẩu?</a
              >
            </div>
            <div class="relative group">
              <Lock
                class="absolute left-3 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors"
              />
              <input
                v-model="formData.password"
                type="password"
                placeholder="••••••••"
                class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <!-- Register Confirm Pass -->
          <div v-if="!isLogin">
            <label class="block text-sm font-medium text-gray-700 mb-1.5"
              >Xác nhận lại mật khẩu</label
            >
            <div class="relative group">
              <Lock
                class="absolute left-3 top-3 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors"
              />
              <input
                v-model="formData.confirmPassword"
                type="password"
                placeholder="••••••••"
                class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <Button
          @click="handleAuth"
          :disabled="authStore.isLoading"
          class="w-full h-12 text-lg font-semibold shadow-lg shadow-blue-500/20 rounded-xl flex items-center justify-center gap-2 group cursor-pointer hover:shadow-blue-500/40 transition-all"
        >
          <span v-if="authStore.isLoading">Loading...</span>
          <span v-else>{{ isLogin ? "Đăng Nhập" : "Đăng Ký" }}</span>
          <ArrowRight
            v-if="!authStore.isLoading"
            class="w-5 h-5 group-hover:translate-x-1 transition-transform"
          />
        </Button>

        <div class="relative">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-200"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-white text-gray-500">Hoặc tiếp tục với</span>
          </div>
        </div>

        <div class="mt-6">
          <button
            @click="handleGoogleLogin"
            class="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group"
          >
            <Mail
              class="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform"
            />
            <span class="text-sm font-medium text-gray-700"
              >Tiếp tục với Google</span
            >
          </button>
        </div>

        <div class="text-center">
          <p class="text-gray-600">
            {{ isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?" }}
            <button
              @click="toggleMode"
              class="font-semibold text-blue-600 hover:text-blue-700 ml-1 hover:underline cursor-pointer"
            >
              {{ isLogin ? "Đăng ký ngay" : "Đăng nhập ngay" }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
