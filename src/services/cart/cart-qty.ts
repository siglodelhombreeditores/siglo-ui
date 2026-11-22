import { getQtyInputConfig } from "../config/qty-input";
import { events } from "../event/events";
import { summary } from "../../components/checkout/summary";
import { getNotifications, useAlert } from "../../components/alert";
import { loadingMain } from "../../components/loading/loading-main";
import { showToast } from "../../components/toast/show-toast";
import { isCartUpdateErrorResponse, sendCartAction } from "./cart";
import { prestashop } from "../prestashop";
import type { CartUpdateResponse, CartUpdateErrorResponse } from "../../types/cart";
import type { QtyInputType } from "../../types/qty-input";

export async function cartQtyChangedHandler(e: QtyInputType.ChangedEvent) {
  const updateUrl = e.qtyInput.updateUrl;
  if (updateUrl) {
    loadingMain.show();
    try {
      sendUpdateQuantityResolveHandler(await sendUpdateQuantityAction(updateUrl, e.quantity, e.qtyInput.dataset), e);
    } catch (response) {
      if (isCartUpdateErrorResponse(response) && typeof response.quantity !== 'undefined') {
        // Exito en cambio de cantidad pero resulto en error (cantidad no disponible)
        const resend = isUpdateQuantityRejectedResendable(response.resp);
        if (resend) {
          try {
            await sendUpdateQuantityAction(resend.updateUrl, resend.quantity, e.qtyInput.dataset);
            showQtyErrors(response.errors, e.qtyInput);
            sendUpdateQuantityResolveHandler(response, e);
          } catch (resendError) {
            showQtyErrors(response.errors, e.qtyInput);
            sendUpdateQuantityResolveHandler(response, e, true, (resendError as any).errors);
          }
        } else {
          prestashop.emit(events.updateCart, response);
          e.qtyInput.setValue(response.quantity);
          sendUpdateQuantityFinalize(e.qtyInput, e.change, true, response.errors);
        }
      } else {
        prestashop.emit(events.handleError, response as any);
        e.qtyInput.resetValue();
        sendUpdateQuantityFinalize(e.qtyInput, e.change, true, (response as any).errors);
      }
    }
  }
}

export function sendUpdateQuantityAction(
  updateUrl: string, quantity: number, dataset: DOMStringMap, cartAction?: string|undefined
): Promise<CartUpdateResponse> {
  const formData = new FormData();
  formData.append('qty', String(Math.abs(quantity)));
  formData.append('op', (quantity > 0) ? 'up' : 'down');
  return sendCartAction(updateUrl, dataset, formData, cartAction);
}

export function showQtyErrors(errors: Array<string>|string, qtyInput: QtyInputType.Class): void {
  if (errors) {
    if (Array.isArray(errors)) {
      const productAlertSelector = resetAlertContainer(qtyInput);
      if (productAlertSelector) {
        errors.forEach(error => useAlert(error, {type: 'danger', selector: productAlertSelector}).show());
      }
    } else {
      showToast(errors, {type: 'danger', autohide: false})
    }
  }
}

function sendUpdateQuantityResolveHandler(
  response: CartUpdateResponse|CartUpdateErrorResponse, event: QtyInputType.ChangedEvent, actionButtonDisabled: boolean = false, notificationErrors?: string|string[]
): void {
  prestashop.emit(events.updateCart, response);
  event.qtyInput.setValue(response.quantity as string);
  sendUpdateQuantityFinalize(event.qtyInput, event.change, actionButtonDisabled, notificationErrors);
}

// TODO probar funcionalidad de este metodo
function isUpdateQuantityRejectedResendable(data: any): null|{updateUrl: string, quantity: number} {
  if (data.cart?.products?.length > 0) {
    const productData = data.cart.products.find(
      (product: Record<string, unknown>) => data.id_product === Number(product.id_product)
        && data.id_product_attribute === Number(product.id_product_attribute));

    if (productData
      && productData.availability === 'unavailable'
      && productData.allow_oosp === 0
      && Number(productData.quantity_wanted) > Number(productData.stock_quantity)
    ) {
      return {
        updateUrl: productData.update_quantity_url,
        quantity: Number(productData.stock_quantity) - Number(productData.quantity_wanted)
      };
    }
  }
  return null;
}

function sendUpdateQuantityFinalize(
  qtyInput: QtyInputType.Class, change: number, actionButtonDisabled: boolean = false, notificationErrors?: string|string[]
) {
  const notifications = getNotifications();
  notifications.clear();
  if (notificationErrors) {
    notifications.useAlert(notificationErrors, {type: 'danger', dismissible: false, icon: false}).show();
  }
  summary.setConfirmCheckoutDisabled(actionButtonDisabled);

  qtyInput.toggleSpinner(change).showSpinButtons();

  loadingMain.hide();
}

const resetAlertContainer = (qtyInput: QtyInputType.Class) => {
  if (qtyInput.alertId) {
    const productAlertSelector = getQtyInputConfig().selectors.alert(qtyInput.alertId);
    const productAlertContainer = document.querySelector<HTMLDivElement>(productAlertSelector);
    if (productAlertContainer) {
      productAlertContainer.innerHTML = '';
    }
    return productAlertSelector;
  }
  return undefined;
};

/**
 * based on themes/_core/js/cart.js
 */
export function getQtyInputsInvalid(inputs: NodeListOf<HTMLInputElement>) {
  const inputsInvalid: HTMLInputElement[] = [];
  for (const input of inputs) {
    if (!isQtyInputValueValid(getQtyInputValue(input), getQtyInputMin(input))) {
      inputsInvalid.push(input);
    }
  }
  return inputsInvalid;
}

export const isQtyInputValueValid = (value: number, min: number) => Number.isInteger(value) && !!value && value >= min;

export const getQtyInputValue = (input: HTMLInputElement) => parseInt(input.value);

export const getQtyInputMin = (input: HTMLInputElement) => input.min ? parseInt(input.min, 10) : 1;