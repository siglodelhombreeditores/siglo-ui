/**
 * basedon themes/_core/js/checkout-delivery.js
 */
import { loadingMain } from "../../components/loading/loading-main";
import { refreshCheckoutPage } from "./checkout";
import { getCheckoutSelectors } from "../config/checkout";
import { events, eventTypes } from "../event/events";
import { ajax } from '../fetch/ajax';
import { normalizeForm, normalizeFormArray } from "../form";
import { errorToHandleErrorResp, prestashop } from "../prestashop";

export function checkoutDelivery() {
  document.querySelectorAll<HTMLInputElement>(getCheckoutSelectors().deliveryFormInput).forEach(input => {
    input.addEventListener('change', updateDeliveryForm)
  })
}

const updateDeliveryForm = async (event: Event) => {
  const checkoutSelectors = getCheckoutSelectors();
  const deliveryMethodForm = document.querySelector<HTMLFormElement>(checkoutSelectors.deliveryForm);
  if (!deliveryMethodForm) return;
  const deliveryAction = deliveryMethodForm.getAttribute('data-url-update');
  if (!deliveryAction) return;
  const requestData = normalizeForm(deliveryMethodForm);
  const inputChecked = event.currentTarget as HTMLInputElement;
  const newDeliveryOption = inputChecked.closest<HTMLElement>(checkoutSelectors.deliveryOption);

  loadingMain.show();

  try {
    const resp = await ajax.post(deliveryAction, requestData);

    const summaryElement = document.querySelector<HTMLElement>(checkoutSelectors.summary);
    if (summaryElement) {
      summaryElement.outerHTML = resp.preview;
    }

    if (document.querySelector(checkoutSelectors.cartPaymentStepRefresh)) {
      // we get the refresh flag : on payment step we need to refresh page to be sure
      // amount is correctly updated on payment modules
      refreshCheckoutPage();
    }
    prestashop.emit(events.updatedDeliveryForm, {
      dataForm: normalizeFormArray(deliveryMethodForm),
      deliveryOption: newDeliveryOption,
      resp,
    });
  } catch (error) {
    prestashop.emit(events.handleError, {
      eventType: eventTypes.updateDeliveryOptions,
      resp: errorToHandleErrorResp(error),
    });
  } finally {
    loadingMain.hide()
  }

};