<script setup>
import Button from "../components/ui/Button.vue";
import { Shield, Clock, Award, Star, ArrowRight } from "lucide-vue-next";
import { useRouter } from "vue-router";

const router = useRouter();

const navigateToBooking = () => {
  router.push("/booking");
};

const features = [
  {
    icon: Shield,
    title: "An Toàn Tuyệt Đối",
    description:
      "Tất cả tài xế đều được xác minh danh tính và kiểm tra kỹ năng lái xe nghiêm ngặt.",
  },
  {
    icon: Clock,
    title: "Đúng Giờ",
    description:
      "Cam kết đón khách đúng giờ. Theo dõi vị trí tài xế theo thời gian thực.",
  },
  {
    icon: Award,
    title: "Chuyên Nghiệp",
    description:
      "Phong cách phục vụ chuẩn 5 sao. Tài xế lịch sự, xe luôn sạch sẽ và thơm tho.",
  },
];
</script>

<template>
  <div class="flex flex-col">
    <!-- Hero Section -->
    <section
      class="relative h-[800px] flex items-center justify-center overflow-hidden"
    >
      <!-- Background Image -->
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop"
          alt="Luxury Car Background"
          class="w-full h-full object-cover"
        />
        <div
          class="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/60 to-transparent"
        ></div>
      </div>

      <!-- Content -->
      <div
        class="container mx-auto px-4 relative z-10 grid md:grid-cols-2 gap-12 items-center"
      >
        <div
          class="text-white space-y-8 animate-in slide-in-from-left duration-700"
        >
          <div
            class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-500/30 rounded-full backdrop-blur-sm"
          >
            <Star class="w-4 h-4 text-blue-400 fill-blue-400" />
            <span class="text-sm font-medium text-blue-100"
              >Dịch vụ lái xe hộ số 1 Việt Nam - Safeway</span
            >
          </div>

          <h1 class="text-5xl md:text-7xl font-bold leading-tight">
            DỊCH VỤ <br />
            <span
              class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300"
              >LÁI XE HỘ</span
            >
          </h1>

          <p class="text-xl text-gray-300 max-w-lg leading-relaxed">
            Để bữa tiệc vui thêm trọn vẹn, hãy để tài xế chuyên nghiệp đưa bạn
            về nhà an toàn. Lựa chọn văn minh, trách nhiệm.
          </p>

          <div class="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              class="rounded-full px-8 text-lg hover:scale-105 transition-transform shadow-lg shadow-blue-500/50"
              @click="navigateToBooking"
            >
              Đặt Tài Xế Ngay
            </Button>
            <Button
              variant="outline"
              size="lg"
              class="rounded-full px-8 text-lg border-white text-white hover:bg-white hover:text-gray-900 bg-transparent"
            >
              Tìm Hiểu Thêm
              <ArrowRight class="w-5 h-5 ml-2" />
            </Button>
          </div>

          <div class="pt-8 flex items-center gap-8 border-t border-gray-700/50">
            <div>
              <h4 class="text-3xl font-bold text-white">50K+</h4>
              <p class="text-sm text-gray-400">Chuyến đi an toàn</p>
            </div>
            <div>
              <h4 class="text-3xl font-bold text-white">24/7</h4>
              <p class="text-sm text-gray-400">Hỗ trợ khách hàng</p>
            </div>
            <div>
              <h4 class="text-3xl font-bold text-white">4.9/5</h4>
              <p class="text-sm text-gray-400">Đánh giá dịch vụ</p>
            </div>
          </div>
        </div>

        <!-- Hero Card / Illustration (Optional) -->
        <div
          class="hidden md:block relative animate-in zoom-in duration-1000 delay-200"
        >
          <!-- Glassmorphism Card -->
          <div
            class="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl skew-y-3 transform hover:skew-y-0 transition-all duration-500"
          >
            <div class="space-y-6">
              <div class="flex items-center gap-4">
                <div
                  class="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center"
                >
                  <Clock class="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 class="text-white font-bold text-lg">Đặt xe siêu tốc</h3>
                  <p class="text-gray-300 text-sm">Tài xế có mặt sau 5 phút</p>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div
                  class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center"
                >
                  <Shield class="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 class="text-white font-bold text-lg">
                    Bảo hiểm trọn gói
                  </h3>
                  <p class="text-gray-300 text-sm">Bồi thường 100% sự cố</p>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div
                  class="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center"
                >
                  <Star class="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 class="text-white font-bold text-lg">Tài xế cao cấp</h3>
                  <p class="text-gray-300 text-sm">Kinh nghiệm trên 5 năm</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Grid -->
    <section id="services" class="py-24 bg-gray-50">
      <div class="container mx-auto px-4">
        <div class="text-center max-w-2xl mx-auto mb-16">
          <h2 class="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
            Tại Sao Chọn Chúng Tôi?
          </h2>
          <p class="text-gray-600 text-lg">
            Dịch vụ đẳng cấp mang lại sự an tâm tuyệt đối cho mọi hành trình của
            bạn.
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow group"
          >
            <div
              class="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors"
            >
              <component
                :is="feature.icon"
                class="w-8 h-8 text-blue-600 group-hover:text-white transition-colors"
              />
            </div>
            <h3 class="text-xl font-bold mb-3 text-gray-900">
              {{ feature.title }}
            </h3>
            <p class="text-gray-500 leading-relaxed">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
