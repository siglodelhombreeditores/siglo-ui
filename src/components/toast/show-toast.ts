import type { ToastOptions } from "../../types/toast";

export function showToast(message: string, options?: ToastOptions) {
  import('./use-toast').then(({ useToast }) =>  useToast(message, options).show());
}