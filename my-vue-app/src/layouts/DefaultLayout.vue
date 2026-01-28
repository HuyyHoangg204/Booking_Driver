<script setup>
import { ref, provide } from "vue";
import Header from "../components/common/Header.vue";
import AuthModal from "../components/auth/AuthModal.vue";

const isAuthOpen = ref(false);
const user = ref(null); // Mock user state

const openAuth = () => {
  isAuthOpen.value = true;
};

const handleLoginSuccess = (userData) => {
  user.value = userData;
  // Here we could persist to localStorage
};
</script>

<template>
  <div class="min-h-screen flex flex-col font-sans text-gray-900">
    <Header @open-auth="openAuth" />

    <main class="flex-grow">
      <router-view />
    </main>

    <footer class="bg-gray-900 text-white py-12 border-t border-gray-800">
      <div class="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 class="text-2xl font-bold mb-4">
            SAFE<span class="text-blue-500">WAY</span>
          </h3>
          <p class="text-gray-400">
            Dịch vụ đặt xe & tài xế hộ chuyên nghiệp, uy tín hàng đầu.
          </p>
        </div>
        <div>
          <h4 class="font-bold mb-4 text-lg">Dịch vụ</h4>
          <ul class="space-y-2 text-gray-400">
            <li><a href="#" class="hover:text-blue-400">Đặt xe taxi</a></li>
            <li><a href="#" class="hover:text-blue-400">Thuê tài xế hộ</a></li>
            <li><a href="#" class="hover:text-blue-400">Đưa đón sân bay</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4 text-lg">Hỗ trợ</h4>
          <ul class="space-y-2 text-gray-400">
            <li>
              <a href="#" class="hover:text-blue-400">Trung tâm trợ giúp</a>
            </li>
            <li>
              <a href="#" class="hover:text-blue-400">Chính sách bảo mật</a>
            </li>
            <li>
              <a href="#" class="hover:text-blue-400">Điều khoản sử dụng</a>
            </li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-4 text-lg">Liên hệ</h4>
          <p class="text-gray-400">Hotline: 1900 1234</p>
          <p class="text-gray-400">Email: support@safeway.com</p>
        </div>
      </div>
      <div
        class="container mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-gray-500"
      >
        © 2024 GPUD Group. All rights reserved.
      </div>
    </footer>

    <AuthModal
      :is-open="isAuthOpen"
      @close="isAuthOpen = false"
      @login-success="handleLoginSuccess"
    />
  </div>
</template>
