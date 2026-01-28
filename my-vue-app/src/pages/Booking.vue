<script setup>
import { ref, onMounted, watch } from "vue";
import {
  MapPin,
  Navigation,
  Clock,
  CreditCard,
  Search,
  Loader2,
  User,
} from "lucide-vue-next";
import Button from "../components/ui/Button.vue";
import "leaflet/dist/leaflet.css";
import {
  LMap,
  LTileLayer,
  LMarker,
  LPopup,
  LIcon,
  LPolyline,
} from "@vue-leaflet/vue-leaflet";
import L from "leaflet";
import { useGeocoding } from "../composables/useGeocoding";
import { useRouting } from "../composables/useRouting";

const pickup = ref("");
const dropoff = ref("");
const vehicleType = ref("standard"); // standard, premium, luxury
const zoom = ref(15);
const center = ref([10.762622, 106.660172]); // Default: Ho Chi Minh City
const userLocation = ref(null);
const activeField = ref(null);

// Coordinates for routing
const pickupCoords = ref(null);
const dropoffCoords = ref(null);

const { suggestions, searchAddress, isLoading: isSearching } = useGeocoding();
const {
  route,
  distance,
  duration,
  isLoadingRoute,
  getRoute,
  calculatePrice,
  formatDuration,
} = useRouting();

import { socket } from "../services/socket";
import { useAuthStore } from "../stores/auth";
import { useToast } from "../composables/useToast";

const authStore = useAuthStore();
const { error, success } = useToast();

const isScanning = ref(false);
const isInTrip = ref(false); // To track active trip state
const showDriverFound = ref(false);
const assignedDriver = ref(null);
const tripId = ref(null);
const searchRadius = ref(5);
const searchStatus = ref("Đang tìm tài xế...");

// Chat Logic
const messages = ref([]);
const newMessage = ref("");

const sendMessage = () => {
  if (!newMessage.value.trim()) return;
  
  const msg = {
     tripId: tripId.value,
     text: newMessage.value,
     senderRole: 'customer',
     senderId: authStore.user.id
  };
  
  // Local Echo
  messages.value.push(msg);
  
  socket.emit("send_message", msg);
  newMessage.value = "";
};

const cancelTrip = () => {
    // Notify server
    socket.emit("cancel_ride", tripId.value);
    isInTrip.value = false;
    isScanning.value = false;
    showDriverFound.value = false;
    pickupCoords.value = null;
    dropoffCoords.value = null;
    pickup.value = "";
    dropoff.value = "";
    success("Đã hủy chuyến đi");
};

const checkActiveTrip = async () => {
    if (!authStore.isAuthenticated) return;
    try {
        const res = await import("../services/api").then(m => m.default.get("/trips/current"));
        if (res.data.active && res.data.trip) {
            const t = res.data.trip;
            tripId.value = t.id;
            
            // Restore locations
            pickup.value = t.pickupAddress;
            dropoff.value = t.dropoffAddress;
            pickupCoords.value = [parseFloat(t.pickupLat), parseFloat(t.pickupLng)];
            dropoffCoords.value = [parseFloat(t.dropoffLat), parseFloat(t.dropoffLng)];
            
            // Restore Route on Map
            getRoute(pickupCoords.value, dropoffCoords.value);
            
            // Re-join Socket Room
            socket.emit("join_trip", t.id);

            // Restore UI State based on status
            if (t.status === 'pending') {
                isScanning.value = true;
                searchStatus.value = "Đang tìm tài xế (Khôi phục)...";
            } else if (['accepted', 'ongoing'].includes(t.status)) {
                isInTrip.value = true;
                showDriverFound.value = false; // Directly show trip details
                
                // Restore Driver Info if available
                if (t.driver) {
                    assignedDriver.value = t.driver.id; 
                    // In a real app we would populate a 'driverDetails' ref object
                    // For now, the Template uses hardcoded mock data or we can patch it briefly:
                    // But let's just enable the view first.
                }
            }
        }
    } catch (e) {
        console.error("Failed to restore trip session:", e);
    }
};

onMounted(() => {
  getUserLocation();
  checkActiveTrip();
  
  socket.connect();

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });
  
  socket.on("no_drivers_found", () => {
    if (searchRadius.value < 20) {
       searchStatus.value = `Đang mở rộng tìm kiếm (${searchRadius.value + 5}km)...`;
       setTimeout(() => {
          if (!isScanning.value) return; // Stop if cancelled
          searchRadius.value += 5;
          emitRequestRide();
       }, 180000); // Wait 3 minutes before expanding
    } else {
       isScanning.value = false;
       searchStatus.value = "Không tìm thấy tài xế nào gần đây.";
       error("Không tìm thấy tài xế. Vui lòng thử lại sau.");
       error("Không tìm thấy tài xế. Vui lòng thử lại sau.");
    }
  });

  socket.on("trip_completed", () => {
        success("Chuyến đi đã hoàn thành! Cảm ơn bạn đã sử dụng dịch vụ.");
        isInTrip.value = false;
        // Reset form
        pickup.value = "";
        dropoff.value = "";
        pickupCoords.value = null;
        dropoffCoords.value = null;
        distance.value = 0;
        duration.value = 0;
        price.value = 0;
        routeGeometry.value = null;
        activeTripId.value = null;
  });

  socket.on("ride_confirmed", (data) => {
    console.log("Ride Confirmed:", data);
    isScanning.value = false;
    showDriverFound.value = true;
    assignedDriver.value = data.driverId; // In real app, fetch driver details
    success("Tài xế đã nhận chuyến!");
    messages.value = []; // Reset chat for new trip
  });
  
  socket.on("receive_message", (data) => {
     console.log("Chat received:", data);
     // Avoid duplicate if we pushed locally (check by timestamp or crude check)
     // For simple MVP, we just won't push if it's our own message coming back?
     // Or we rely on Local Echo ONLY for us, and socket for others.
     
     if (data.senderId !== authStore.user.id && isInTrip.value) {
        messages.value.push(data);
     }
  });
});

const cancelScanning = () => {
    isScanning.value = false;
    searchStatus.value = "Đã hủy tìm kiếm";
    // Optional: emit socket event to cancel if backend supports it
};

const emitRequestRide = () => {
  if (!pickupCoords.value || !dropoffCoords.value) return;
  
  socket.emit("request_ride", {
    tripId: tripId.value,
    userId: authStore.user.id,
    userInfo: {
      name: authStore.user.name,
      rating: "4.8", // Mock rating
      avatar: authStore.user.avatar || null,
    },
    pickupLat: pickupCoords.value[0],
    pickupLng: pickupCoords.value[1],
    dropoffLat: dropoffCoords.value[0],
    dropoffLng: dropoffCoords.value[1],
    pickupAddress: pickup.value || "Điểm đón", 
    dropoffAddress: dropoff.value || "Điểm đến",
    vehicleType: vehicleType.value,
    distance: distance.value,
    price: calculatePrice(distance.value, vehicleType.value),
    radius: searchRadius.value
  });
};

const handleBookRide = () => {
  if (!authStore.isAuthenticated) {
    error("Vui lòng đăng nhập để đặt xe");
    return;
  }
  
  if (!pickupCoords.value || !dropoffCoords.value) return;

  isScanning.value = true;
  tripId.value = Date.now(); // Mock Trip ID for socket room
  searchRadius.value = 5;
  searchStatus.value = "Đang tìm tài xế (5km)...";
  
  // Join trip room to receive updates
  socket.emit("join_trip", tripId.value);

  emitRequestRide();
};
let timeout;
const handleInput = (type, value) => {
  activeField.value = type;
  if (type === "pickup") pickup.value = value;
  else dropoff.value = value;

  clearTimeout(timeout);
  timeout = setTimeout(() => {
    searchAddress(value);
  }, 500);
};

const selectAddress = (item) => {
  const coords = [parseFloat(item.lat), parseFloat(item.lon)];
  if (activeField.value === "pickup") {
    pickup.value = item.display_name;
    pickupCoords.value = coords;
    center.value = coords;
  } else {
    dropoff.value = item.display_name;
    dropoffCoords.value = coords;
  }
  suggestions.value = [];
  activeField.value = null;

  // Trigger routing if both present
  if (pickupCoords.value && dropoffCoords.value) {
    getRoute(pickupCoords.value, dropoffCoords.value);
  }
};

// Fix for Leaflet Icons
const userIconUrl =
  "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png";
const shadowUrl =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png";
const destIconUrl =
  "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png";

const userIconSize = [25, 41];
const userIconAnchor = [12, 41];

const getUserLocation = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        center.value = [latitude, longitude];
        userLocation.value = [latitude, longitude];
        pickupCoords.value = [latitude, longitude];
        pickup.value = "Vị trí hiện tại của bạn";

        // Retrigger route if dropoff exists
        if (dropoffCoords.value) {
          getRoute(pickupCoords.value, dropoffCoords.value);
        }
      },
      (error) => {
        console.error("Error getting location", error);
      },
    );
  }
};

const radarIcon = L.divIcon({
  className: "custom-radar-container",
  html: `
    <div class="relative flex items-center justify-center">
        <div class="absolute w-[500px] h-[500px] bg-blue-500/20 rounded-full animate-ping opacity-50"></div>
        <div class="absolute w-[300px] h-[300px] bg-blue-500/10 rounded-full animate-pulse"></div>
    </div>
  `,
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

const vehicles = [
  {
    id: "standard",
    name: "Standard",
    desc: "Sedan 4 chỗ, phổ thông",
    capacity: "4",
    basePrice: "50k",
    image: "/images/standard_car.png",
  },
  {
    id: "premium",
    name: "Premium",
    desc: "SUV/Sedan sang trọng",
    capacity: "4",
    basePrice: "80k",
    image: "/images/premium_car.png",
  },
  {
    id: "luxury",
    name: "Luxury",
    desc: "Xe hạng sang, rộng rãi",
    capacity: "7",
    basePrice: "150k",
    image: "/images/luxury_car.png",
  },
];
</script>

<template>
  <div class="h-[calc(100vh-80px)] mt-[80px] flex flex-col md:flex-row">
    <!-- Sidebar / Booking Form -->
    <div
      class="w-full md:w-[400px] bg-white shadow-xl z-20 flex flex-col h-full overflow-y-auto border-r border-gray-200"
    >
      <div class="p-6">
        <h2 class="text-2xl font-bold mb-6 text-gray-800">Đặt xe</h2>

        <!-- Inputs -->
        <div class="space-y-4 relative">
          <!-- Connector Line -->
          <div
            class="absolute left-[15px] top-[40px] bottom-[40px] w-0.5 bg-gray-300 z-0"
          ></div>

          <div class="relative z-10 group">
            <label
              class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block"
              >Điểm đón</label
            >
            <div
              class="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all"
            >
              <div
                class="w-2 h-2 rounded-full bg-blue-600 ring-4 ring-blue-100"
              ></div>
              <input
                :value="pickup"
                @input="(e) => handleInput('pickup', e.target.value)"
                @focus="activeField = 'pickup'"
                type="text"
                placeholder="Vị trí của bạn"
                class="bg-transparent w-full outline-none text-sm font-medium text-gray-900 placeholder:text-gray-400"
              />
              <Navigation
                v-if="!isSearching || activeField !== 'pickup'"
                @click="getUserLocation"
                class="w-4 h-4 text-gray-400 cursor-pointer hover:text-blue-500"
              />
              <Loader2 v-else class="w-4 h-4 text-blue-500 animate-spin" />
            </div>
            <!-- Suggestions Dropdown (Pickup) -->
            <div
              v-if="
                activeField === 'pickup' &&
                (suggestions.length > 0 || isSearching)
              "
              class="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden"
            >
              <div
                v-if="isSearching"
                class="p-3 text-sm text-gray-500 text-center"
              >
                Đang tìm kiếm...
              </div>
              <template v-else>
                <div
                  v-for="item in suggestions"
                  :key="item.place_id"
                  @click="selectAddress(item)"
                  class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 flex items-start gap-3"
                >
                  <MapPin class="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                  <span class="text-sm text-gray-700 line-clamp-2">{{
                    item.display_name
                  }}</span>
                </div>
              </template>
            </div>
          </div>

          <div class="relative z-10 group">
            <label
              class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block"
              >Điểm đến</label
            >
            <div
              class="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all"
            >
              <div
                class="w-2 h-2 rounded-full bg-red-500 ring-4 ring-red-100"
              ></div>
              <input
                :value="dropoff"
                @input="(e) => handleInput('dropoff', e.target.value)"
                @focus="activeField = 'dropoff'"
                type="text"
                placeholder="Nhập điểm đến"
                class="bg-transparent w-full outline-none text-sm font-medium text-gray-900 placeholder:text-gray-400"
              />
              <Loader2
                v-if="isSearching && activeField === 'dropoff'"
                class="w-4 h-4 text-blue-500 animate-spin"
              />
              <Search v-else class="w-4 h-4 text-gray-400" />
            </div>
            <!-- Suggestions Dropdown (Dropoff) -->
            <div
              v-if="activeField === 'dropoff' && suggestions.length > 0"
              class="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden max-h-[300px] overflow-y-auto"
            >
              <div
                v-for="item in suggestions"
                :key="item.place_id"
                @click="selectAddress(item)"
                class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 flex items-start gap-3"
              >
                <MapPin class="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                <span class="text-sm text-gray-700 line-clamp-2">{{
                  item.display_name
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Trip Info -->
        <div
          v-if="distance > 0"
          class="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 flex justify-between items-center animate-in fade-in transition-all"
        >
          <div class="text-sm text-blue-800">
            <p class="font-bold">
              Khoảng cách: {{ (distance / 1000).toFixed(1) }} km
            </p>
            <p>Thời gian: {{ formatDuration(duration) }}</p>
          </div>
        </div>

        <!-- Vehicle Selection -->
        <div class="mt-6">
          <h3 class="font-semibold text-gray-700 mb-3">Chọn loại xe</h3>
          <div class="space-y-3">
            <div
              v-for="v in vehicles"
              :key="v.id"
              @click="vehicleType = v.id"
              :class="[
                'flex items-center justify-between p-4 rounded-xl cursor-pointer border-2 transition-all relative overflow-hidden',
                vehicleType === v.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50',
              ]"
            >
              <!-- Left Side -->
              <div class="flex items-center gap-4">
                <img
                  :src="v.image"
                  class="w-16 h-10 object-contain"
                  alt="Vehicle"
                />
                <div>
                  <div class="flex items-center gap-2">
                    <p class="font-bold text-gray-900 text-lg">{{ v.name }}</p>
                    <span
                      class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 flex items-center gap-1"
                    >
                      <User class="w-3 h-3" /> {{ v.capacity }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-500 font-medium mt-0.5">
                    {{ v.desc }}
                  </p>

                  <div class="flex items-center gap-2 mt-1">
                    <span
                      class="text-xs px-2 py-1 rounded-md bg-white border border-gray-200 text-gray-600 font-medium flex items-center gap-1 shadow-sm"
                    >
                      <Clock class="w-3 h-3" />
                      {{ distance > 0 ? formatDuration(duration) : "3 min" }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Right Side (Price) -->
              <div class="text-right">
                <div class="font-bold text-xl text-blue-600">
                  <span v-if="isLoadingRoute"
                    ><Loader2 class="w-5 h-5 animate-spin text-gray-400"
                  /></span>
                  <span v-else-if="distance > 0">{{
                    calculatePrice(distance, v.id)
                  }}</span>
                  <span v-else class="text-gray-300">--</span>
                </div>
                <div
                  v-if="vehicleType === v.id"
                  class="absolute right-0 top-0 bg-blue-500 text-white text-[10px] px-2 py-1 rounded-bl-lg font-bold"
                >
                  SELECTED
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment Method -->
        <div
          class="mt-8 flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200"
        >
          <div class="flex items-center gap-3">
            <CreditCard class="w-5 h-5 text-gray-600" />
            <span class="font-medium text-sm text-gray-700">Tiền mặt</span>
          </div>
          <button
            class="text-blue-600 text-sm font-medium hover:underline cursor-pointer"
          >
            Hành động
          </button>
        </div>
      </div>

      <div class="mt-auto p-6 border-t border-gray-100 bg-white">
        <Button
          @click="isScanning ? cancelScanning() : handleBookRide()"
          size="lg"
          :variant="isScanning ? 'danger' : 'primary'"
          class="w-full text-lg shadow-lg shadow-blue-500/20 py-4 h-auto cursor-pointer"
          :disabled="!pickupCoords || !dropoffCoords"
        >
          {{ isScanning ? 'Hủy tìm kiếm' : 'Đặt xe ngay' }}
        </Button>
      </div>
      
      <!-- Scanning Overlay -->

      <!-- Driver Found Overlay -->
      <div v-if="showDriverFound" class="absolute inset-0 bg-white z-50 flex flex-col p-6 animate-in slide-in-from-bottom">
         <div class="flex items-center gap-2 mb-6 text-green-600 font-bold bg-green-50 p-3 rounded-lg">
            <User class="w-5 h-5"/> Tài xế đã nhận chuyến!
         </div>
         <div class="flex-1 flex flex-col items-center justify-center text-center space-y-4">
             <div class="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                <span class="text-4xl">🚗</span>
             </div>
             <h3 class="text-xl font-bold">Tài xế VinFast</h3>
             <p class="text-gray-500">VinFast Lux A2.0 - 30A 999.99</p>
             <div class="flex gap-2">
                 <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">5.0 ★</span>
             </div>
         </div>
          <Button class="w-full mt-auto" @click="showDriverFound = false; isInTrip = true">Theo dõi chuyến đi</Button>
      </div>

      <!-- ON TRIP / TRACKING OVERLAY (Replaces Booking Form) -->
      <div v-if="isInTrip" class="absolute inset-0 bg-white z-40 flex flex-col pt-6">
          <div class="px-6 pb-4 border-b border-gray-100">
             <h2 class="text-xl font-bold text-blue-600 flex items-center gap-2">
               <span class="relative flex h-3 w-3">
                 <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                 <span class="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
               </span>
               Tài xế đang đến
             </h2>
             <p class="text-gray-500 text-sm mt-1">Dự kiến đón trong 3 phút</p>
          </div>

          <div class="p-6 space-y-6 overflow-y-auto">
             <!-- Driver Info Card -->
             <div class="bg-gray-50 p-4 rounded-2xl flex items-center gap-4">
                <div class="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-2xl">👨‍✈️</div>
                <div>
                   <h3 class="font-bold text-gray-900">Nguyễn Văn A</h3>
                   <p class="text-xs text-gray-500">VinFast Lux A2.0 • 30A-123.45</p>
                </div>
                <a href="tel:0999999999" class="ml-auto w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 hover:bg-green-200 transition-colors">
                   📞
                </a>
             </div>

             <!-- Trip Info -->
             <div class="space-y-4 relative pl-4 border-l-2 border-dashed border-gray-200 ml-2">
                 <div class="relative">
                   <div class="absolute -left-[23px] top-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow"></div>
                   <p class="text-xs text-gray-400 font-bold uppercase mb-1">Điểm đón</p>
                   <p class="font-medium text-gray-900 text-sm">{{ pickup }}</p>
                 </div>
                 <div class="relative">
                   <div class="absolute -left-[23px] top-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow"></div>
                   <p class="text-xs text-gray-400 font-bold uppercase mb-1">Điểm đến</p>
                   <p class="font-medium text-gray-900 text-sm">{{ dropoff }}</p>
                 </div>
             </div>

             <!-- Price -->
             <div class="flex justify-between items-center p-4 bg-blue-50 rounded-xl border border-blue-100">
                <span class="text-gray-600 font-medium">Cước phí ước tính</span>
                <span class="text-xl font-bold text-blue-600">{{ calculatePrice(distance, vehicleType) }}</span>
             </div>

             <!-- Chat Section -->
             <div class="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <h3 class="font-bold text-gray-700 mb-2">Trò chuyện với tài xế</h3>
                <div class="h-32 overflow-y-auto space-y-2 mb-3 bg-white p-2 rounded-lg border border-gray-100">
                   <div v-for="(msg, idx) in messages" :key="idx" 
                        :class="['flex', msg.senderRole === 'customer' ? 'justify-end' : 'justify-start']">
                      <div :class="['px-3 py-1.5 rounded-lg text-sm max-w-[80%]', 
                           msg.senderRole === 'customer' ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-800']">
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
          
          <div class="mt-auto p-6 border-t border-gray-100">
             <Button variant="danger" class="w-full bg-red-50 hover:bg-red-100 text-red-600 border-none shadow-none" @click="cancelTrip">Hủy chuyến</Button>
          </div>
      </div>
    </div>

    <!-- Map Area -->
    <div class="flex-grow bg-gray-100 relative z-0">
      <l-map
        ref="map"
        v-model:zoom="zoom"
        v-model:center="center"
        :use-global-leaflet="false"
        class="h-full w-full"
      >
        <l-tile-layer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          layer-type="base"
          name="OpenStreetMap"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        ></l-tile-layer>

        <!-- Markers -->
        <l-marker v-if="userLocation && !pickupCoords" :lat-lng="userLocation">
          <l-icon
            :icon-url="userIconUrl"
            :icon-size="userIconSize"
            :icon-anchor="userIconAnchor"
            :shadow-url="shadowUrl"
          />
        </l-marker>

        <l-marker v-if="pickupCoords" :lat-lng="pickupCoords">
          <l-icon
            :icon-url="userIconUrl"
            :icon-size="userIconSize"
            :icon-anchor="userIconAnchor"
            :shadow-url="shadowUrl"
          />
          <l-popup>Điểm đón</l-popup>
        </l-marker>

        <l-marker v-if="dropoffCoords" :lat-lng="dropoffCoords">
          <l-icon
            :icon-url="destIconUrl"
            :icon-size="userIconSize"
            :icon-anchor="userIconAnchor"
            :shadow-url="shadowUrl"
          />
          <l-popup>Điểm đến</l-popup>
        </l-marker>

        <!-- Route Polyline -->
        <l-polyline
          v-if="route"
          :lat-lngs="route"
          color="#3b82f6"
          :weight="5"
          :opacity="0.8"
        />
        <!-- Radar Marker (Pinned to Pickup) -->
        <l-marker v-if="isScanning && pickupCoords" :lat-lng="pickupCoords" :icon="radarIcon" :z-index-offset="1000" />
      </l-map>

      <!-- Map Controls (Overlay) -->
      <div class="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
        <button
          @click="getUserLocation"
          class="bg-white p-3 rounded-lg shadow-md hover:bg-gray-50 text-gray-700 cursor-pointer"
        >
          <Navigation class="w-6 h-6 text-blue-600" />
        </button>
      </div>

      <!-- Status Card (Fixed at Bottom) -->
      <div v-if="isScanning" class="absolute bottom-10 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-md px-6 py-4 rounded-2xl shadow-xl text-center border border-white/50 min-w-[320px]">
          <h3 class="text-lg font-bold text-gray-900 mb-1">{{ searchStatus }}</h3>
          <p class="text-xs text-gray-500 mb-4">Hệ thống đang quét các tài xế gần bạn nhất.</p>
          <button 
            @click="isScanning = false"
            class="text-red-500 font-semibold text-sm hover:underline cursor-pointer"
          >
            Hủy tìm kiếm
          </button>
      </div>
    </div>
  </div>
</template>

<style>
/* Global style update for leaflet div-icon to handle formatting */
.leaflet-div-icon.custom-radar-container {
  background: transparent;
  border: none;
}
</style>

<style scoped>
/* Ensure map takes full height/width correctly */
.leaflet-container {
  z-index: 0;
}
</style>
