import EventEmitter from 'events';
import { type PrestashopEventMap } from "../../constants/events";

export type PrestashopResponsive = { current_width: number, min_width: number, mobile: boolean };

interface Prestashop {
  customer: {
    is_logged: boolean;
  };
  page: {
    page_name: string;
  };
  responsive?: PrestashopResponsive;
  urls: {
    pages: {
      authentication: string;
      cart: string;
      product: string;
      order: string;
    };
  };
  static_token: string;
  token: string;
  on<K extends keyof PrestashopEventMap>(
    name: K,
    fn: (...args: PrestashopEventMap[K]) => void
  ): void;

  emit<K extends keyof PrestashopEventMap>(
    name: K,
    ...args: PrestashopEventMap[K]
  ): void;
}

function init(): Prestashop {
  const prestashop = (window as unknown as { prestashop: Prestashop }).prestashop;
  if (!prestashop.on) {
    // Add all properties and methods from EventEmitter.prototype to prestashop
    Object.assign(prestashop, (EventEmitter as any).prototype);
  }
  return prestashop;
}

export const prestashop: Prestashop = init();