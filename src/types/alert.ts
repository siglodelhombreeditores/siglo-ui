type AlertCodePointKey = 'light' | 'dark' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger';
export type AlertCodePoint = Record<AlertCodePointKey, string>;

export interface AlertInstance {
  instance: bootstrap.Alert | null;
  element: HTMLElement | null;
  show: () => boolean;
  hide: () => boolean;
  dispose: () => boolean;
  remove: () => boolean;
  title: (markup?: string) => string | false;
  message: (markup?: string) => string | boolean;
}

export interface AlertOptions {
  type: AlertType;
  autohide?: boolean;
  delay?: number;
  classlist?: string;
  title?: string;
  template?: string;
  icon?: string|false;
  selector?: string;
  dismissible?: boolean;
}

type AlertSelectorKey = 'selector' | 'alert' | 'heading' | 'body' | 'icon' | 'close';

export type AlertSelectors = Record<AlertSelectorKey, string>;

export type AlertTheme = Record<AlertType, string>;

export type AlertType = 'light' | 'dark' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger';