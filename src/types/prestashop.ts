import type { FacetRequestResponse } from "./facets";
import type { FormDataItem } from "./form";
import type { UpdateProductEvent, UpdateProductResponse } from "./product";
import type { QtyInputType } from "./qty-input";

export type EventUpdateCartPayload = { quantity?: string, reason?: Record<string, any>|DOMStringMap, resp?: any, trigger?: HTMLElement };
export type HandleErrorResp = { errors?: string[] | string; [k: string]: any };
export type HandleErrorPayload = {eventType?: string; resp?: HandleErrorResp};

export interface PrestashopEventMap {
  changedCheckoutStep: [payoload: { event: Event }],
  handleError: [payload: HandleErrorPayload],
  orderConfirmationErrors: [payload: { resp: {cartUrl: string}, paymentObject?: any}],
  quickviewOpened: [],
  responsiveUpdate: [mobile: boolean];
  termsUpdated: [payoload: { isChecked: boolean }],
  updateCart: [payload: EventUpdateCartPayload],
  updatedCart: [payload?: { eventType: string; resp: any }],
  updatedDeliveryForm: [payload?: { dataForm: FormDataItem[]; deliveryOption: HTMLElement|null; resp: any }],
  updatedProduct: [data: UpdateProductResponse, form: FormDataItem[]],
  updatedProductList: [payload: {data: FacetRequestResponse, trigger?: HTMLElement|null}],
  updateProduct: [payload: UpdateProductEvent],
  // shoppingcart
  showErrorNextToAddtoCartButton: [payload: { errorMessage: string }],
  previewCartResponseModal: [payload: { resp: string, trigger?: HTMLElement }],
  // siglo
  deletedProductFromCart: [payload: { event: Event, reason: DOMStringMap }],
  loadingMainShow: [],
  unhandledError: [],
  // qtyInput
  qtyChanged: [payload: QtyInputType.ChangedEvent],
  // module blockwishlist
  wishlistEventBusInit: [],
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