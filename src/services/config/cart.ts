import { type DeepPartial, mergeConfig } from "./config";

const cartActions = {
  deleteFromCart: 'delete-from-cart',
  removeVoucher: 'remove-voucher',
}

const cartSelectors = {
  container: '.cart-container',
  overview: '.cart-overview',
  discountCode: '.js-discount .js-code',
  discountName: '[name=discount_name]',
  displayPromo: '.display-promo',
  promoCode: '#promo-code',
  deleteLinkAction: 'delete-from-cart',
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