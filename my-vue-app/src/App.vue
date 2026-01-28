<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import DefaultLayout from "./layouts/DefaultLayout.vue";
import EmptyLayout from "./layouts/EmptyLayout.vue";
import ToastContainer from "./components/ui/ToastContainer.vue";

const route = useRoute();

const layout = computed(() => {
  return route.meta.layout === "empty" ? EmptyLayout : DefaultLayout;
});
</script>

<template>
  <div>
    <component :is="layout">
      <router-view />
    </component>
    <ToastContainer />
  </div>
</template>
