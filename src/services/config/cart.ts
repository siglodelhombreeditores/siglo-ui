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