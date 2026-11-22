import { mergeConfig, type DeepPartial } from "./config";
import type { ToastOptions } from "../../types/toast";

export const toastFallback = `
  <div class="toast-container toast-container--fallback position-fixed top-0 end-0 p-3" id="js-toast-container">
    <template class="js-toast-template">
      <div class="toast toast--fallback" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body"></div>
          <button type="button" class="btn-close me-2 m-auto d-none" data-bs-dismiss="toast"></button>
        </div>
      </div>
    </template>
  </div>
`;

const toastOptions: ToastOptions = {
  type: 'info',
  autohide: true,
  delay: 3000,
};

const toastSelectors = {
  container: '#js-toast-container',
  template: '.js-toast-template',
  toast: '.toast',
  body: '.toast-body',
  close: '.btn-close',
};

const toastTheme = {
  light: 'bg-light text-dark border-1',
  dark: 'bg-dark text-light',
  primary: 'bg-primary text-white',
  secondary: 'bg-secondary text-black',
  info: 'bg-info text-black',
  success: 'bg-success text-white',
  warning: 'bg-warning text-black',
  danger: 'bg-danger text-white',
};

const toastConfig = {
  defaultOptions: toastOptions,
  fallback: toastFallback,
  selectors: toastSelectors,
  theme: toastTheme,
}

type ToastConfig = typeof toastConfig;

let current: ToastConfig = toastConfig;

export const configureToast = (overrides: DeepPartial<ToastConfig>) => {
  current = mergeConfig(toastConfig, overrides);
};

export const getToastConfig = () => current;