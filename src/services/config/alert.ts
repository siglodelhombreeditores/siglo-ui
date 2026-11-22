import type { AlertCodePoint, AlertOptions, AlertSelectors, AlertTheme } from "../../types/alert";
import { mergeConfig, type DeepPartial } from "./config";

const alertCodePoint: AlertCodePoint = {
  light: 'e88f',
  dark: 'e88f',
  primary: 'e88f',
  secondary: 'e88f',
  info: 'e88e',
  success: 'e5ca',
  warning: 'e002',
  danger: 'e000',
};

const alertOptions: AlertOptions = {
  type: 'info',
  dismissible: true,
};

const alertSelectors: AlertSelectors = {
  selector: '#notifications .container',
  alert: '.alert',
  heading: '.alert-heading',
  body: '.alert-body',
  icon: '.material-icons',
  close: '.btn-close',
}

const alertTheme: AlertTheme = {
  light: 'alert-light',
  dark: 'alert-dark',
  primary: 'alert-primary',
  secondary: 'alert-secondary',
  info: 'alert-info',
  success: 'alert-success',
  warning: 'alert-warning',
  danger: 'alert-danger',
};

const alertTemplate = `
<article class="alert alert-danger" data-alert="danger">
  <h4 class="alert-heading w-100 d-none"></h4>
  <i class="material-icons flex-shrink-0 me-2"></i>
  <div class="alert-body"></div>
  <button type="button" class="btn-close ms-2" data-bs-dismiss="alert"></button>
</article>
`;

const alertConfig = {
  codePoint: alertCodePoint,
  defaultOptions: alertOptions,
  selectors: alertSelectors,
  template: alertTemplate,
  theme: alertTheme,
}

type AlertConfig = typeof alertConfig;

let current: AlertConfig = alertConfig;

export const configureAlert = (overrides: DeepPartial<AlertConfig>) => {
  current = mergeConfig(alertConfig, overrides);
};

export const getAlertConfig = () => current;

