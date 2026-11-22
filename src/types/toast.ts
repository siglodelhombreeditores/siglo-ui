type ToastType = 'info' | 'dark' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  type: ToastType;
  icon?: string;
  title?: string;
  dismissible?: boolean;
  classlist?: string;
  selector?: string;
  autohide?: boolean;
  template?: string;
  delay?: number;
}

export interface ToastInstance {
  instance: bootstrap.Toast | null;
  element: HTMLElement | null;
  show: () => boolean;
  hide: () => boolean;
  dispose: () => boolean;
  remove: () => boolean;
  message: (markup?: string) => string | boolean;
  content: null | HTMLElement;
}

export type UseToastType = (message: string, options?: ToastOptions) => ToastInstance;