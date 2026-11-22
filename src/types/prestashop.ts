import type { QtyInputType } from "./qty-input";

export type EventUpdateCartPayload = { quantity?: string, reason?: Record<string, any>|DOMStringMap, resp?: any };

export interface PrestashopEventMap {
  handleError: [payload: {eventType?: string; resp?: any}],
  quickviewOpened: [],
  responsiveUpdate: [mobile: boolean];
  updateCart: [payload: EventUpdateCartPayload],
  updatedCart: [],
  updatedDeliveryForm: [],
  // shoppingcart
  showErrorNextToAddtoCartButton: [],
  previewCartResponseModal: [payload: { resp: string }],
  // siglo
  unhandledError: [],
  // qtyInput
  qtyChanged: [payload: QtyInputType.ChangedEvent],
}

export type PrestashopResponsive = { current_width: number, min_width: number, mobile: boolean };

export interface Prestashop {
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