export type AddToCartArgs = {
  idProduct?: number | string | null,
  qty?: number | string,
  context?: string,
  trigger?: HTMLElement
};

export type CartUpdateResponse = {
  quantity: string,
  reason: DOMStringMap,
  resp: any;
  trigger?: HTMLElement;
};

export type CartUpdateEmitResponse = {
  dataset?: DOMStringMap,
  resp: any;
};


export type CartUpdateErrorResponse = {
  errors: Array<string>|string,
  eventType?: string,
  quantity?:string,
  errorData?: Response,
  cartAction?: string,
  reason?: DOMStringMap,
  resp?: any;
};

export type CartViewResponse = {
  cart_detailed_totals: string,
  cart_summary_items_subtotal: string,
  cart_summary_subtotals_container: string,
  cart_summary_products: string,
  cart_summary_totals: string,
  cart_detailed_actions: string,
  cart_voucher: string,
  cart_detailed: string,
  cart_summary_top: string,
};