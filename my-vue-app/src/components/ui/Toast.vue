<script setup>
import { computed } from "vue";
import { CheckCircle, AlertCircle, X, Info } from "lucide-vue-next";

const props = defineProps({
  id: String,
  title: String,
  message: String,
  type: {
    type: String,
    default: "info", // success, error, warning, info
  },
  onClose: Function,
});

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertCircle,
  info: Info,
};

const styles = {
  success: "bg-green-50 border-green-200 text-green-800",
  error: "bg-red-50 border-red-200 text-red-800",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
  info: "bg-blue-50 border-blue-200 text-blue-800",
};

const iconColors = {
  success: "text-green-500",
  error: "text-red-500",
  warning: "text-yellow-500",
  info: "text-blue-500",
};

const currentIcon = computed(() => icons[props.type]);
</script>

<template>
  <div
    :class="[
      'pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 transition-all duration-300 ease-in-out transform mb-3',
      styles[type],
    ]"
    role="alert"
  >
    <div class="p-4">
      <div class="flex items-start">
        <div class="flex-shrink-0">
          <component
            :is="currentIcon"
            :class="['h-6 w-6', iconColors[type]]"
            aria-hidden="true"
          />
        </div>
        <div class="ml-3 w-0 flex-1 pt-0.5">
          <p class="text-sm font-medium">{{ title }}</p>
          <p class="mt-1 text-sm opacity-90">{{ message }}</p>
        </div>
        <div class="ml-4 flex flex-shrink-0">
          <button
            type="button"
            @click="onClose"
            class="inline-flex rounded-md bg-transparent text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <span class="sr-only">Close</span>
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
