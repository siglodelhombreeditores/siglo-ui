import { addUpdateCartHandler } from "../cart/cart";
import { CartUpdateEvent } from "../cart/cart-update-event";
import { getCartSelectors } from "../config/cart";
import { getCheckoutSelectors } from "../config/checkout";
import { events, eventTypes } from "../event/events";
import { ajax } from "../fetch/ajax";
import { getRequestParameter } from "../window";
import type { CartViewResponse } from "../../types/cart";
import { errorToHandleErrorResp, prestashop } from "../prestashop";

export const bindCheckoutUpdateCartHandler = () => addUpdateCartHandler(checkoutUpdateCartHandler);

/**
 * based on themes/_core/js/cart.js prestashop.on('updateCart', (event) => {
 * actualizar valores en la pagina de carrito
 */
export const checkoutUpdateCartHandler = (event: CartUpdateEvent) => new Promise(async resolve => {
  const cartSelectors = getCartSelectors();
  const checkoutSelectors = getCheckoutSelectors();
  const getCartViewUrl = (document.querySelector(cartSelectors.cart_detailed) as HTMLElement)?.dataset.refreshUrl;
  if (!getCartViewUrl) {
    resolve(true);
    return;
  }
  let requestData = {};

  function replaceWith(key: keyof CartViewResponse, resp: CartViewResponse) {
    const selector = cartSelectors[key];
    const element = document.querySelector<HTMLElement>(selector);
    if (element) {
      element.outerHTML = resp[key];
    }
  }

  try {
    const resp = await ajax.post<CartViewResponse>(getCartViewUrl, requestData);
    const paymentStepRefresh = document.querySelector(checkoutSelectors.cartPaymentStepRefresh);
    if (paymentStepRefresh) {
      // we get the refresh flag : on payment step we refresh page to be sure amount is correct on payment modules
      refreshCheckoutPage();
      event.stopPropagation();
    } else {
      replaceWith('cart_detailed_totals', resp);
      replaceWith('cart_summary_items_subtotal', resp);
      replaceWith('cart_summary_subtotals_container', resp);
      replaceWith('cart_summary_products', resp);
      replaceWith('cart_summary_totals', resp);
      replaceWith('cart_detailed_actions', resp);
      replaceWith('cart_voucher', resp);
      replaceWith('cart_detailed', resp);
      replaceWith('cart_summary_top', resp);

      const productCustomizationId = document.querySelector(cartSelectors.productCustomizationId) as HTMLInputElement;
      if (productCustomizationId) {
        productCustomizationId.value = '0';
      }
      prestashop.emit(events.updatedCart, {eventType: eventTypes.updateCart, resp});
    }
  } catch (resp) {
    prestashop.emit(events.handleError, {eventType: eventTypes.updateCart, resp: errorToHandleErrorResp(resp)});
  }
  resolve(true);
});


/**
 * basedon themes/_core/js/common.js:refreshCheckoutPage
 * on checkout, when we get the refresh flag : on payment step we need to refresh to be sure amount is correctly updated on payment modules
 */
export function refreshCheckoutPage() {
  const queryParams = getRequestParameter();

  // we get the refresh flag : on payment step we need to refresh page to be sure
  // amount is correctly updated on payemnt modules
  if (queryParams.updatedTransaction) {
    window.location.reload();
    return;
  }

  // not set : add it to the url
  queryParams.updatedTransaction = '1';

  const joined = Object.entries(queryParams)
    .map((v) => v.join('='))
    .join('&');
  window.location.href = `${window.location.pathname}?${joined}`;
}