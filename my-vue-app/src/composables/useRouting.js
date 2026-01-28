import axios from "axios";
import { ref } from "vue";

const OSRM_BASE_URL = "https://router.project-osrm.org/route/v1/driving";

export function useRouting() {
  const route = ref(null);
  const distance = ref(0); // in meters
  const duration = ref(0); // in seconds
  const isLoadingRoute = ref(false);

  const getRoute = async (start, end) => {
    // start, end are [lat, lon] arrays
    if (!start || !end) return;

    isLoadingRoute.value = true;
    try {
      // OSRM expects "lon,lat" format
      const startStr = `${start[1]},${start[0]}`;
      const endStr = `${end[1]},${end[0]}`;

      const response = await axios.get(
        `${OSRM_BASE_URL}/${startStr};${endStr}`,
        {
          params: {
            overview: "full",
            geometries: "geojson",
          },
        },
      );

      if (response.data.routes && response.data.routes.length > 0) {
        const result = response.data.routes[0];
        // Convert geojson coordinates [lon, lat] to Leaflet [lat, lon]
        const coordinates = result.geometry.coordinates.map((coord) => [
          coord[1],
          coord[0],
        ]);

        route.value = coordinates;
        distance.value = result.distance;
        duration.value = result.duration;
      }
    } catch (error) {
      console.error("Routing error:", error);
      route.value = null;
    } finally {
      isLoadingRoute.value = false;
    }
  };

  const calculatePrice = (meters, type = "standard") => {
    if (meters === 0) return null;

    // Pricing Configuration
    const prices = {
      standard: { base: 20000, perKm: 10000 },
      premium: { base: 30000, perKm: 15000 },
      luxury: { base: 50000, perKm: 25000 },
    };

    const config = prices[type] || prices.standard;
    const km = meters / 1000;

    let total = config.base;

    // If distance > 2km, add perKm for the extra distance
    if (km > 2) {
      total += (km - 2) * config.perKm;
    }

    // Round to nearest thousands
    return Math.ceil(total / 1000) + "k";
  };

  const formatDuration = (seconds) => {
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  };

  return {
    route,
    distance,
    duration,
    isLoadingRoute,
    getRoute,
    calculatePrice,
    formatDuration,
  };
}
