export type AddToCartArgs = {
  idProduct?: number | string | null,
  qty?: number | string,
  context?: string,
};

export type CartUpdateResponse = {
  quantity: string,
  reason: DOMStringMap,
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
}