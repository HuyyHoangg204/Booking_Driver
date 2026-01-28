<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { socket } from "../services/socket";
import { useAuthStore } from "../stores/auth";
import Button from "../components/ui/Button.vue";
import { MapPin, Navigation, User, DollarSign } from "lucide-vue-next";
import { useToast } from "../composables/useToast";

import api from "../services/api";

const authStore = useAuthStore();
const { success, error } = useToast();

const isOnline = ref(false);
const requests = ref([]);
const activeTrip = ref(null);
const stats = ref({
  income: 0,
  tripCount: 0
});

// Location for Driver
const driverLocation = ref({
  lat: 10.762622,
  lng: 106.660172,
});

const getDriverLocation = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        driverLocation.value = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        };
        // If already online, update socket
        if (isOnline.value) {
            socket.emit("driver_location_update", driverLocation.value);
        }
      },
      (err) => console.error("Driver location error", err)
    );
  }
};

const fetchStats = async () => {
  try {
    const res = await api.get("/driver/stats");
    if (res && res.data) {
        stats.value = res.data;
    }
  } catch (err) {
    console.error("Failed to fetch stats", err);
  }
};

const checkActiveTrip = async () => {
  if (!authStore.isAuthenticated) return;
  try {
      const res = await api.get("/trips/current");
      if (res && res.data && res.data.active && res.data.trip) {
          const t = res.data.trip;
          // ... rest of logic

          
          if (t.status === 'accepted' || t.status === 'ongoing') {
            console.log("Restoring Driver Trip Session:", t);
            
            // Re-construct the activeTrip object structure used in the template
            activeTrip.value = {
                tripId: t.id,
                price: t.fareFinal || t.fareOriginal, // Use available price
                distance: 0, // We might not have distance stored if not in DB, or need to calc. 
                             // Ideally backend sends full details. Let's assume we use what we have.
                             // Or we can just restore basic info.
                userInfo: t.customer ? {
                    name: t.customer.name,
                    rating: '5.0', // Mock if not in DB
                    avatar: t.customer.avatar
                } : {},
                pickupLat: t.pickupLat,
                pickupLng: t.pickupLng,
                dropoffLat: t.dropoffLat,
                dropoffLng: t.dropoffLng
            };
            
            // Re-join Socket Room
            socket.emit("join_trip", t.id);
            isOnline.value = true; // Driver must be online to be in a trip
          }
      }
  } catch (e) {
      console.error("Failed to restore driver trip session:", e);
  }
};

onMounted(() => {
  if (!authStore.isAuthenticated) return;
  
  getDriverLocation();
  fetchStats();
  checkActiveTrip(); // Check for existing session
  
  socket.connect();
  
  socket.on("connect", () => {
     if (activeTrip.value) {
         console.log("Re-joining trip room:", activeTrip.value.tripId);
         socket.emit("join_trip", activeTrip.value.tripId);
     } else {
         // Auto-reconnect if previously online
         const wasOnline = localStorage.getItem('driver_online') === 'true';
         if (wasOnline) {
             isOnline.value = true;
             socket.emit("driver_connect", {
                userId: authStore.user.id,
                lat: driverLocation.value.lat,
                lng: driverLocation.value.lng,
                vehicleType: "standard", 
             });
             success("Đã khôi phục trạng thái trực tuyến");
         }
     }
  });

  socket.on("job_offer", (data) => {
    console.log("Job Offer Received:", data);
    requests.value.push(data);
    
    // Play sound or notification
    new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3").play().catch(() => {});
  });

  socket.on("job_taken", ({ tripId }) => {
    // Remove if taken by someone else
    requests.value = requests.value.filter(r => r.tripId !== tripId);
  });
  
  socket.on("receive_message", (data) => {
     // Use loose equality to handle String vs Number tripId mismatch
     if (activeTrip.value && activeTrip.value.tripId == data.tripId) {
        if (data.senderId !== authStore.user.id) {
            messages.value.push(data);
            if (!showChat.value) success("Tin nhắn mới từ khách hàng!");
        }
     } else {
        console.log("Ignored msg:", data, "Current Trip:", activeTrip.value?.tripId);
     }
  });

  socket.on("ride_cancelled_by_user", () => {
      if (activeTrip.value) {
          success("Khách hàng đã hủy chuyến.");
          activeTrip.value = null;
          showChat.value = false;
          messages.value = [];
          isOnline.value = true; // Ensure driver is online
      }
  });
});

onUnmounted(() => {
  socket.disconnect();
});

const toggleOnline = () => {
  const newState = !isOnline.value;
  isOnline.value = newState;
  
  if (newState) {
    localStorage.setItem('driver_online', 'true'); // Save state
    socket.emit("driver_connect", {
      userId: authStore.user.id,
      lat: driverLocation.value.lat,
      lng: driverLocation.value.lng,
      vehicleType: "standard", // Mock
    });
    success("Bạn đã trực tuyến!");
  } else {
    localStorage.removeItem('driver_online'); // Clear state
    socket.emit("driver_disconnect");
    requests.value = [];
    success("Bạn đã ngoại tuyến");
  }
};


const showChat = ref(false);
const messages = ref([]);
const newMessage = ref("");

const acceptRide = (request) => {
  socket.emit("accept_ride", {
    tripId: request.tripId,
    driverId: authStore.user.id,
    customerSocketId: request.socketId 
  });
  
  // Ensure we join the chat room
  socket.emit("join_trip", request.tripId);
  
  success("Đã nhận chuyến!");
  activeTrip.value = request;
  requests.value = requests.value.filter(r => r.tripId !== request.tripId);
  messages.value = []; // Reset chat
};

const completeTrip = () => {
    if (!activeTrip.value) return;
    
    // Notify Server
    socket.emit("complete_trip", activeTrip.value.tripId);

    success("Chuyến xe hoàn thành!");
    // Update local stats mock (optional, server should handle real stats)
    // activeTrip.value = null; // Wait for server confirmation or optimistic? Optimistic is fine for now but let's keep it clean.
    activeTrip.value = null;
    stats.value.income += parseInt(activeTrip.value?.price || 0) * 1000; // Fake update logic
    stats.value.tripCount += 1;
    showChat.value = false;
    isOnline.value = true; 
};

const sendMessage = () => {
  if (!newMessage.value.trim()) return;
  
  const msgData = {
     tripId: activeTrip.value.tripId,
     text: newMessage.value,
     senderRole: 'driver',
     senderId: authStore.user.id
  };
  
  // Local Echo
  messages.value.push(msgData);
  
  socket.emit("send_message", msgData);
  newMessage.value = "";
};

// Listen for messages handled in onMounted below
</script>



<template>
  <!-- Background with Overlay -->
  <div class="min-h-screen bg-gray-50 pt-[80px] pb-20 relative bg-cover bg-center" 
       style="background-image: url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop');">
    <div class="absolute inset-0 bg-white/80 backdrop-blur-sm z-0"></div>
    
    <div class="max-w-lg mx-auto p-4 space-y-6 relative z-10">

      <!-- MODE: ACTIVE TRIP -->
      <div v-if="activeTrip" class="bg-white rounded-3xl p-6 shadow-2xl border-2 border-blue-500 animate-in slide-in-from-bottom duration-500">
         <div class="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
            <h2 class="text-xl font-bold text-gray-900 flex items-center gap-2">
              <span class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              Đang thực hiện chuyến
            </h2>
            <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{{ activeTrip.price }}</span>
         </div>
         
         <!-- Customer Info -->
         <div class="flex items-center gap-4 mb-6">
             <div class="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-500">
               {{ activeTrip.userInfo?.name?.charAt(0) || 'K' }}
             </div>
             <div>
                <h3 class="font-bold text-lg">{{ activeTrip.userInfo?.name || 'Khách hàng' }}</h3>
                <div class="flex gap-2 text-sm text-gray-500">
                   <span>⭐ {{ activeTrip.userInfo?.rating || '5.0' }}</span>
                   <span>• {{ activeTrip.distance ? (activeTrip.distance/1000).toFixed(1) : 0 }}km</span>
                </div>
             </div>
             <button class="ml-auto w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 hover:bg-green-200">
                <span class="text-xl">📞</span>
             </button>
         </div>

         <!-- Route Details -->
         <div class="space-y-6 pl-4 border-l-2 border-gray-200 ml-2 mb-8">
            <div class="relative">
              <div class="absolute -left-[23px] top-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow"></div>
              <p class="text-xs text-gray-400 font-bold uppercase mb-1">Đón khách tại</p>
              <p class="font-medium text-gray-900">Vị trí khách hàng</p> <!-- Mock for now -->
            </div>
            <div class="relative">
              <div class="absolute -left-[23px] top-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow"></div>
              <p class="text-xs text-gray-400 font-bold uppercase mb-1">Trả khách tại</p>
              <p class="font-medium text-gray-900">Điểm đến đã chọn</p> <!-- Mock for now -->
            </div>
         </div>

         <!-- Actions -->
         <div class="grid grid-cols-2 gap-3">
             <Button class="bg-gray-100 hover:bg-gray-200 text-gray-800 border-none" @click="showChat = !showChat">
                💬 Chat ({{ messages.length }})
             </Button>
             <Button class="bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-500/30"
                     @click="completeTrip">
                 Hoàn thành
             </Button>
         </div>

         <!-- Chat Box -->
         <div v-if="showChat" class="mt-4 bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div class="h-40 overflow-y-auto space-y-2 mb-3 bg-white p-2 rounded-lg border border-gray-100">
               <div v-for="(msg, idx) in messages" :key="idx" 
                    :class="['flex', msg.senderRole === 'driver' ? 'justify-end' : 'justify-start']">
                  <div :class="['px-3 py-1.5 rounded-lg text-sm max-w-[80%]', 
                       msg.senderRole === 'driver' ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-800']">
                     {{ msg.text }}
                  </div>
               </div>
               <div v-if="messages.length === 0" class="text-center text-xs text-gray-400 py-4">Chưa có tin nhắn</div>
            </div>
            <div class="flex gap-2">
               <input v-model="newMessage" @keyup.enter="sendMessage" type="text" placeholder="Nhập tin nhắn..." 
                      class="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-blue-500"/>
               <button @click="sendMessage" class="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">➤</button>
            </div>
         </div>
      </div>

      <!-- MODE: WAITING FOR REQUESTS -->
      <template v-else>
          <!-- Stats Overview -->
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
               <span class="text-sm text-gray-500 mb-1">Thu nhập hôm nay</span>
               <span class="text-2xl font-bold text-gray-900">{{ stats.income.toLocaleString() }}đ</span>
               <span class="text-xs text-green-500 font-medium flex items-center gap-1">
                 +12% <span class="text-gray-400">vs hôm qua</span>
               </span>
            </div>
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
               <span class="text-sm text-gray-500 mb-1">Số chuyến</span>
               <span class="text-2xl font-bold text-gray-900">{{ stats.tripCount }}</span>
               <span class="text-xs text-gray-400">Hoàn thành</span>
            </div>
          </div>

          <!-- Main Status Card -->
          <div class="bg-white rounded-3xl p-6 shadow-xl border border-blue-50 relative overflow-hidden">
            <div class="absolute top-0 right-0 p-4 opacity-10">
              <Navigation class="w-32 h-32 text-blue-500" />
            </div>
            
            <div class="relative z-10 flex flex-col items-center text-center">
               <div class="w-20 h-20 rounded-full mb-4 flex items-center justify-center shadow-inner transition-all duration-500"
                    :class="isOnline ? 'bg-blue-100' : 'bg-gray-100'">
                  <div class="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500"
                       :class="isOnline ? 'bg-blue-600 shadow-blue-400/50 shadow-lg' : 'bg-gray-400'">
                      <Navigation class="w-8 h-8 text-white" :class="{ 'animate-pulse': isOnline }" />
                  </div>
               </div>
               
               <h2 class="text-2xl font-bold text-gray-900 mb-1">
                 {{ isOnline ? "Bạn đang trực tuyến" : "Bạn đang ngoại tuyến" }}
               </h2>
               <p class="text-gray-500 mb-6 text-sm">
                 {{ isOnline ? "Đang tìm kiếm khách hàng quanh đây..." : "Bật trạng thái để nhận chuyến xe mới" }}
               </p>

               <button 
                 @click="toggleOnline"
                 class="px-8 py-3 rounded-xl font-bold text-white shadow-lg transform active:scale-95 transition-all outline-none"
                 :class="isOnline ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30' : 'bg-green-600 hover:bg-green-700 shadow-green-500/30'"
               >
                 {{ isOnline ? "Tắt hoạt động" : "Bắt đầu chạy" }}
               </button>
            </div>
          </div>

          <!-- Incoming Requests List -->
          <div v-if="requests.length > 0" class="space-y-4">
            <div class="flex items-center justify-between px-2">
               <h3 class="font-bold text-gray-800 text-lg">Yêu cầu mới</h3>
               <span class="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">{{ requests.length }}</span>
            </div>
            
            <div v-for="req in requests" :key="req.tripId" class="bg-white rounded-2xl shadow-xl border-l-4 border-blue-600 overflow-hidden animate-in slide-in-from-bottom duration-300">
               <!-- Header with User Info -->
               <div class="p-4 border-b border-gray-100 flex justify-between items-center bg-blue-50/50">
                 <div class="flex items-center gap-3">
                   <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                     {{ req.userInfo?.name?.charAt(0) || 'U' }}
                   </div>
                   <div>
                     <h4 class="font-bold text-gray-900">{{ req.userInfo?.name || 'Khách hàng' }}</h4>
                     <div class="flex items-center gap-1 text-xs text-gray-500">
                       <span class="bg-yellow-100 text-yellow-700 px-1 rounded font-bold flex items-center">
                         {{ req.userInfo?.rating || '5.0' }} ★
                       </span>
                       <span>• {{ req.vehicleType }}</span>
                     </div>
                   </div>
                 </div>
                 <div class="text-right">
                   <div class="font-bold text-xl text-blue-600">{{ req.price }}</div>
                   <div class="text-xs text-gray-400">{{ (req.distance / 1000).toFixed(1) }} km</div>
                 </div>
               </div>
               
               <!-- Body -->
               <div class="p-4 space-y-4">
                  <!-- Actions -->
                  <div class="grid grid-cols-2 gap-3 pt-2">
                    <Button variant="ghost" class="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 border-none">
                      Bỏ qua
                    </Button>
                    <Button class="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30 border-none" @click="acceptRide(req)">
                      Nhận ngay
                    </Button>
                  </div>
               </div>
            </div>
          </div>
      </template>

    </div>
  </div>
</template>
