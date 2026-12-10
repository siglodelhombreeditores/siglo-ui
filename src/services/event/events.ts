import type { PrestashopEventMap } from '../../types/prestashop';

export const events = {
  changedCheckoutStep: 'changedCheckoutStep',
  handleError: 'handleError',
  orderConfirmationErrors: 'orderConfirmationErrors',
  quickviewOpened: 'quickviewOpened',
  responsiveUpdate: "responsiveUpdate",
  termsUpdated: 'termsUpdated',
  updateCart: 'updateCart',
  updatedCart: 'updatedCart',
  updatedDeliveryForm: 'updatedDeliveryForm',
  updatedProduct: 'updatedProduct',
  updatedProductList: 'updatedProductList',
  updateProduct: 'updateProduct',
  // shoppingcart
  showErrorNextToAddtoCartButton: 'showErrorNextToAddtoCartButton',
  previewCartResponseModal: 'previewCartResponseModal',
  // siglo
  deletedProductFromCart: 'deletedProductFromCart',
  loadingMainShow: 'loadingMainShow',
  unhandledError: 'unhandledError',
  // qtyInput
  qtyChanged: 'qtyChanged',
  // module blockwishlist
  wishlistEventBusInit: 'wishlistEventBusInit',
} as const satisfies Record<string, keyof PrestashopEventMap>;

export const eventTypes = {
  addProductToCart: 'addProductToCart',
  clickQuickView: 'clickQuickView', // theme classic
  updateAddressForm: 'updateAddressForm',
  updateCart: 'updateCart',
  updateDeliveryOptions: 'updateDeliveryOptions',
  updateProductInCart: 'updateProductInCart',
  updateProductQuantityInCart: 'updateProductQuantityInCart',
  updatedProductCombination: 'updatedProductCombination',
  updatedProductQuantity: 'updatedProductQuantity',
  updateShoppingCart: 'updateShoppingCart',
}