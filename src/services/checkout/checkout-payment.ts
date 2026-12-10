/**
 * basedon themes/_core/js/checkout-payment.js
 */
import { loadingMain } from "../../components/loading/loading-main";
import { getCheckoutSelectors } from "../config/checkout";
import { events } from "../event/events";
import { ajax } from '../fetch/ajax';
import { prestashop } from "../prestashop";

export class CheckoutPayment {
  private static _instance: CheckoutPayment;

  static init(): CheckoutPayment {
    return CheckoutPayment._instance ? CheckoutPayment._instance : CheckoutPayment._instance = new CheckoutPayment();
  }

  constructor() {
    prestashop.on(events.orderConfirmationErrors, ({ resp }) => {
      if (resp.cartUrl !== '') {
        location.href = resp.cartUrl;
      }
    });
    const checkoutSelectors = getCheckoutSelectors();
    const body = document.querySelector('body') as HTMLBodyElement;

    body.addEventListener('change', (event) => {
      if (event.target instanceof Element && (
        event.target.matches(checkoutSelectors.conditionsCheckboxes) ||
        event.target.matches(checkoutSelectors.inputPaymentOption))) {
        this.toggleOrderButton();
      }
    });
    // call toggle once on init to handle situation where everything
    // is already ok (like 0 price order, payment already preselected and so on)
    this.toggleOrderButton();

    body.addEventListener('click', (event) => {
      if (event.target instanceof Element) {
        if (event.target.closest(checkoutSelectors.confimationButton)) {
          this.confirm();
        } else {
          const paymentOption = !event.target.matches(checkoutSelectors.inputPaymentOption)
            ? event.target.closest(checkoutSelectors.paymentOption)
            : null;
          paymentOption?.querySelector<HTMLInputElement>(checkoutSelectors.inputPaymentOption)?.click();
        }
      }
    });

    if (!this.getSelectedOption()) {
      this.collapseOptions();
    }

    // payment link terminos redireccione a nueva pestaña
    document.querySelectorAll('.js-terms a').forEach(
      element => element.setAttribute('target', '_blank')
    )
  }

  collapseOptions() {
    const checkoutSelectors = getCheckoutSelectors();
    document.querySelectorAll<HTMLElement>(`${checkoutSelectors.additionalInformaton}, ${checkoutSelectors.optionsForm}`)
      .forEach(el => el.style.display = 'none');
  }

  getSelectedOption() {
    const inputPaymentOptionSelector = getCheckoutSelectors().inputPaymentOption;
    const checkedOption = document.querySelector(`${inputPaymentOptionSelector}:checked`);
    return checkedOption ? checkedOption.id : null;
  }

  haveTermsBeenAccepted() {
    return !!(document.querySelector<HTMLInputElement>(getCheckoutSelectors().termsCheckbox)?.checked);
  }

  toggleOrderButton() {
    const checkoutSelectors = getCheckoutSelectors();
    let show = true;
    document.querySelectorAll<HTMLInputElement>(checkoutSelectors.conditionsCheckboxes)
      .forEach(checkbox => show = !show ? show : checkbox.checked);

    prestashop.emit(events.termsUpdated, { isChecked: show });

    this.collapseOptions();

    const selectedOption = this.getSelectedOption();

    if (!selectedOption) {
      show = false;
    }

    this.setElementDisplay(document.getElementById(`${selectedOption}-additional-information`), 'block');
    this.setElementDisplay(document.getElementById(`pay-with-${selectedOption}-form`), 'block');

    this.setElementDisplay(checkoutSelectors.paymentBinary, 'none');


    if (selectedOption && document.querySelector(`#${selectedOption}`)?.classList.contains('binary')) {
      const paymentOption = this.getPaymentOptionSelector(selectedOption);
      this.setElementDisplay(checkoutSelectors.confirmation, 'none');
      this.setElementDisplay(paymentOption, 'block');

      document.querySelectorAll(`${paymentOption} button, ${paymentOption} input`).forEach((element) => {
        if (show) {
          element.removeAttribute('disabled');
        } else {
          element.setAttribute('disabled', 'disabled');
        }
      });

      if (show) {
        document.querySelector(paymentOption)?.classList.remove('disabled');
      } else {
        document.querySelector(paymentOption)?.classList.add('disabled');
      }
    } else {
      this.setElementDisplay(checkoutSelectors.confirmation, 'block');
      this.enableConfirmationButton(show);
      this.setElementDisplay(checkoutSelectors.conditionsAlert, show ? 'none' : 'block');
    }
  }

  getPaymentOptionSelector(option: string) {
    const moduleName = document.getElementById(option)?.dataset.moduleName;
    return `.js-payment-${moduleName}`;
  }

  showNativeFormErrors() {
    const checkoutSelectors = getCheckoutSelectors();
    document.querySelectorAll<HTMLInputElement>(`${checkoutSelectors.inputPaymentOption}, ${checkoutSelectors.termsCheckbox}`)
      .forEach(el => el.reportValidity());
  }

  enableConfirmationButton(enable: boolean = true) {
    const confirmationButton = document.querySelector<HTMLButtonElement>(getCheckoutSelectors().confimationButton);
    if (confirmationButton) {
      confirmationButton.classList.toggle('disabled', !enable);
      confirmationButton.disabled = !enable;
      if (enable) {
        confirmationButton.blur();
      }
    }
  }

  async confirm() {
    const option = this.getSelectedOption();
    const termsAccepted = this.haveTermsBeenAccepted();

    if (option === undefined || !termsAccepted) {
      this.showNativeFormErrors();
      return;
    }

    loadingMain.show();

    // We ask cart controller, if everything in the cart is still orderable
    let isRedirected = false;
    try {
      const resp = await ajax.post(prestashop.urls.pages.order, {
        ajax: 1,
        action: 'checkCartStillOrderable',
      });
      // We process the information and allow other modules to intercept this
      if (resp.errors === true) {
        prestashop.emit(events.orderConfirmationErrors, { resp, paymentObject: this });
        isRedirected = true;
      }
    } catch (e) {
      isRedirected = true;
    }
    // If there is a redirect, we deny the form submit below, to allow the redirect to complete
    if (isRedirected) {
      loadingMain.hide();
      return;
    }

    const form = document.querySelector<HTMLFormElement>(`#pay-with-${option}-form form`)
    if (form) {
      this.enableConfirmationButton(false);
      form.requestSubmit();
    } else {
      loadingMain.hide();
    }
  }

  private setElementDisplay(selector: string|HTMLElement|null, display: 'none'|'block') {
    if (selector) {
      const element = typeof selector == 'string' ? document.querySelector(selector) as HTMLElement : selector;
      if (element) {
        element.style.display = display;
      }
    }
  }
}