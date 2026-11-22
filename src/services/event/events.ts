import type { PrestashopEventMap } from '../../types/prestashop';

export const events = {
  handleError: 'handleError',
  quickviewOpened: 'quickviewOpened',
  responsiveUpdate: "responsiveUpdate",
  updateCart: 'updateCart',
  updatedCart: 'updatedCart',
  updatedDeliveryForm: 'updatedDeliveryForm',
  // shoppingcart
  showErrorNextToAddtoCartButton: 'showErrorNextToAddtoCartButton',
  previewCartResponseModal: 'previewCartResponseModal',
  // siglo
  unhandledError: 'unhandledError',
  // qtyInput
  qtyChanged: 'qtyChanged',
} as const satisfies Record<string, keyof PrestashopEventMap>;

export const eventTypes = {
  updateAddressForm: 'updateAddressForm',
  addProductToCart: 'addProductToCart',
  updateProductInCart: 'updateProductInCart',
  updateProductQuantityInCart: 'updateProductQuantityInCart',
  updatedProductCombination: 'updatedProductCombination',
}