import { events, eventTypes } from "../event/events";
import { ajax } from "../fetch/ajax";
import { prestashop } from "../prestashop";
import { camelize } from "../string";
import type { CartUpdateErrorResponse, CartUpdateResponse } from "../../types/cart";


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
