import type { PrestashopEventMap } from '../../types/prestashop';

export const events = {
  handleError: 'handleError',
  quickviewOpened: 'quickviewOpened',
  responsiveUpdate: "responsiveUpdate",
  updateCart: 'updateCart',
  updatedAddressForm: "updatedAddressForm",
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
  updateProductInCart: 'updateProductInCart',
  updateProductQuantityInCart: 'updateProductQuantityInCart',
  updatedProductCombination: 'updatedProductCombination',
  updatedProductQuantity: 'updatedProductQuantity',
  updateShoppingCart: 'updateShoppingCart',
}