import { type DeepPartial, mergeConfig } from "./config";

const cartActions = {
  deleteFromCart: 'delete-from-cart',
  removeVoucher: 'remove-voucher',
}

const cartSelectors = {
  blockcartPreview: '.blockcart.cart-preview',
  container: '.cart-container',
  deleteLinkAction: 'delete-from-cart',
  discountCode: '.js-discount .js-code',
  discountName: '[name=discount_name]',
  displayPromo: '.display-promo',
  overview: '.cart-overview',
  promoCode: '#promo-code',
  productCustomizationId: '#product_customization_id, .js-product-customization-id',
  cart_detailed: '.js-cart',
  cart_detailed_totals: '.js-cart-detailed-totals',
  cart_summary_items_subtotal: '.cart-summary-items-subtotal, .js-cart-summary-items-subtotal',
  cart_summary_subtotals_container: '.cart-summary-subtotals-container, .js-cart-summary-subtotals-container',
  cart_summary_products: '.cart-summary-products, .js-cart-summary-products',
  cart_summary_totals: '.cart-summary-totals, .js-cart-summary-totals',
  cart_detailed_actions: '.cart-detailed-actions, .js-cart-detailed-actions',
  cart_voucher: '.cart-voucher, .js-cart-voucher',
  cart_summary_top: '.cart-summary-top, .js-cart-summary-top',
};

const cartConfig = {
  actions: cartActions,
  selectors: cartSelectors,
}

type CartConfig = typeof cartConfig;

let current: CartConfig = cartConfig;

export const configureCart = (overrides: DeepPartial<CartConfig>) => {
  current = mergeConfig(cartConfig, overrides);
};

export const getCartConfig = () => current;
export const getCartSelectors = () => current.selectors;