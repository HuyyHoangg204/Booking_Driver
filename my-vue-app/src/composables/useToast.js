import { ref } from "vue";

const toasts = ref([]);

export function useToast() {
  const addToast = ({ title, message, type = "info", duration = 3000 }) => {
    const id = Date.now().toString();
    toasts.value.push({ id, title, message, type });

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };

  const success = (message, title = "Success") =>
    addToast({ title, message, type: "success" });
  const error = (message, title = "Error") =>
    addToast({ title, message, type: "error" });
  const warning = (message, title = "Warning") =>
    addToast({ title, message, type: "warning" });
  const info = (message, title = "Info") =>
    addToast({ title, message, type: "info" });

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };
}
