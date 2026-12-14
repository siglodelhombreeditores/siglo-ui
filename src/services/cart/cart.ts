import { CartPreview } from "../../components/cart-preview";
import { CartUpdateEvent } from "./cart-update-event";
import { events, eventTypes } from "../event/events";
import { ajax } from "../fetch/ajax";
import { errorToHandleErrorResp, prestashop } from "../prestashop";
import { camelize } from "../string";
import type { CartUpdateEmitResponse, CartUpdateErrorResponse, CartUpdateResponse } from "../../types/cart";

const updateCartHandlers: Array<(event: CartUpdateEvent) => void|Promise<any>> = [];

export const addUpdateCartHandler = (handler: (event: CartUpdateEvent) => void|Promise<any>) =>
  updateCartHandlers.push(handler);

/**
 * Utilizar un solo listener events.updateCart, demas listeners utilizaran custom CartUpdateEvent
 * @param event
 */
export async function updateCartHandler(event: CartUpdateResponse) {
  const cartUpdateEvent = new CartUpdateEvent(event);
  for (const handler of updateCartHandlers) {
    const response = handler(cartUpdateEvent);
    if (response instanceof Promise) {
      await response;
    }
    if (cartUpdateEvent.isStopped()) {
      break;
    }
  }
  if (!cartUpdateEvent.isStopped()) {
    await requestPreviewCart(cartUpdateEvent)
  }
}

// basedon https://github.com/PrestaShop/hummingbird/blob/484309c0b6cc645549a28989ee49b8724b81bf53/src/js/components/UseHandleCartAction.ts#L6
export async function handleEventCartAction(event: Event, target: HTMLAnchorElement, cartAction?: string): Promise<CartUpdateResponse> {
  event.stopPropagation();
  event.preventDefault();

  try {
    const response = await sendCartAction(target.href, target.dataset, null, cartAction);
    prestashop.emit(events.updateCart, {
      reason: target.dataset,
      resp: response,
    })
    return response;
  } catch (e) {
    prestashop.emit(events.handleError, e as any);
    throw e;
  }
}

export function sendCartAction(
  updateUrl: string, dataset: DOMStringMap, formData?: FormData|null, cartAction?: string|undefined
): Promise<CartUpdateResponse> {
  return new Promise((resolve, reject) => {
    formData = formData || new FormData();
    formData.append('ajax', '1');
    formData.append('action', 'update');
    ajax.post(updateUrl, formData)
      .then(data => {
        const response: CartUpdateResponse = { quantity: data.quantity, reason: dataset, resp: data }
        if (data.errors) {
          (response as CartUpdateErrorResponse).errors = data.errors;
          reject(response)
        } else {
          resolve(response)
        }
      })
      .catch(err => {
        let errors = 'Error'
        if (typeof err === 'string') {
          errors = err || errors;
        } else if (err.message !== undefined) {
          errors = err.message
        } else if (err.status !== undefined) {
          errors = `${err.statusText}: ${err.url}`;
        }
        const response: CartUpdateErrorResponse = {
          errors,
          eventType: eventTypes.updateProductInCart,
          errorData: err as Response,
        };
        if (cartAction) {
          response.cartAction = camelize(cartAction)
        }
        reject(response);
      })
  })
}

export const isCartUpdateErrorResponse = (err: unknown): err is CartUpdateErrorResponse =>
  typeof err === "object" && err !== null && "errors" in err;

/**
 * basedon modules/ps_shoppingcart/ps_shoppingcart.js
 */
async function requestPreviewCart(event: CartUpdateEvent) {
  const cartPreview = CartPreview.getInstance();

  let requestData = {};
  if (!event.hasError()) {
    requestData = {
      id_product: event.idProduct,
      id_product_attribute: event.idProductAttribute,
      id_customization: event.idCustomization,
      action: event.linkAction
    }
  } else {
    prestashop.emit(events.showErrorNextToAddtoCartButton, { errorMessage: event.resp.errors.join('<br/>')});
  }

  try {
    const resp = await ajax.post(cartPreview.refreshUrl, requestData);
    cartPreview.replaceWith(resp.preview)
    if (resp.modal) {
      prestashop.emit(events.previewCartResponseModal, {resp: resp.modal, trigger: event.trigger})
    }
  } catch (resp) {
    prestashop.emit(events.handleError, {
      eventType: eventTypes.updateShoppingCart,
      resp: errorToHandleErrorResp(resp),
    })
  }
}

export function emitCartAction(url: string, dataset: DOMStringMap, cartAction?: string) {
  return new Promise((resolve, reject) => ajax.abortPreviousRequest()
      .post<CartUpdateEmitResponse>(url, { ajax: '1', action: 'update'})
      .then(resp => {
        emitUpdateCart(resp, dataset);
        resolve(resp)
      })
      .catch(resp => reject(handleFetchError(resp, eventTypes.updateProductInCart, cartAction)))
  )
}

function handleFetchError(resp: any, eventType: string, cartAction?: string) {
  const handleErrorEventArgs: {resp: any, eventType: string, cartAction?: string} = {resp, eventType}
  if (cartAction) {
    handleErrorEventArgs.cartAction = camelize(cartAction)
  }

  prestashop.emit(events.handleError, handleErrorEventArgs)

  let errorMsg: string = 'Error'
  if (resp.status !== undefined) {
    errorMsg = `${resp.statusText}: ${resp.url}`;
  } else if (resp.message !== undefined) {
    errorMsg = resp.message
  } else if (typeof resp === 'string' && resp) {
    errorMsg = resp
  }
  return new CartError(errorMsg, true, resp)
}

export function emitUpdateCart(resp: CartUpdateEmitResponse|null = null, dataset: DOMStringMap|null = null) {
  const response: CartUpdateEmitResponse = {resp: resp || {}}
  // _core/cart.js necesita
  if (!response.resp.cart) {
    response.resp.cart = null
  }
  if (dataset) {
    response.dataset = dataset;
  }
  prestashop.emit(events.updateCart, response);
}

class CartError extends Error {
  public readonly errors: string[];
  public readonly hasError: boolean;
  public readonly response: any;
  constructor(errors: string[]|string, hasError = true, response = null) {
    const message = errors instanceof Array ? errors.join(' ') : errors
    super(message);
    this.errors = errors instanceof Array ? errors : [errors]
    this.hasError = hasError
    this.response = response
  }
}