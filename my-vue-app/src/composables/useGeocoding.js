import axios from "axios";
import { ref } from "vue";

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";

export function useGeocoding() {
  const suggestions = ref([]);
  const isLoading = ref(false);

  const searchAddress = async (query) => {
    // Reduced limit to 2 for better UX
    if (!query || query.length < 2) {
      suggestions.value = [];
      return;
    }

    isLoading.value = true;
    try {
      const response = await axios.get(NOMINATIM_BASE_URL, {
        params: {
          q: query,
          format: "json",
          addressdetails: 1,
          limit: 5,
          countrycodes: "vn", // Limit to Vietnam
        },
      });
      suggestions.value = response.data;
    } catch (error) {
      console.error("Geocoding error:", error);
      suggestions.value = [];
    } finally {
      isLoading.value = false;
    }
  };

  return {
    suggestions,
    isLoading,
    searchAddress,
  };
}
