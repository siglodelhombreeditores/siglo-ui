export type UpdateProductEvent = {
  event?: Event;
  eventType?: string;
  reason?: DOMStringMap;
  resp?: any;
};

export type UpdateProductResponse = {
  product_cover_thumbnails: string,
  product_prices: string,
  product_customization: string,
  id_customization?: number,
  product_variants: string,
  product_discounts: string,
  product_additional_info: string,
  product_details: string,
  product_flags: string,
  product_add_to_cart: string,
  product_minimal_quantity: string,
};