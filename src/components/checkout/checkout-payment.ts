/**
 * basedon themes/_core/js/checkout-payment.js
 */
import { loadingMain } from "../loading/loading-main";
import { getCheckoutSelectors } from "../../services/config/checkout";
import { events } from "../../services/event/events";
import { ajax } from '../../services/fetch/ajax';
import { prestashop } from "../../services/prestashop";
import { EventDispatcher } from "../../services/event/event-dispatcher";

export class CheckoutPayment {
  private static initialiazed: boolean = false;
  private static _instance: CheckoutPayment;
  private modules: string[]|false = false;
  private dispatcher: EventDispatcher = new EventDispatcher();

  static init(): void {
    if (!CheckoutPayment.initialiazed) {
      CheckoutPayment.initialiazed = true;
      const instance = CheckoutPayment.instance();
      prestashop.on(events.orderConfirmationErrors, ({ resp }) => {
        if (resp.cartUrl !== '') {
          location.href = resp.cartUrl;
        }
      });
      const checkoutSelectors= getCheckoutSelectors();
      document.addEventListener('change', event => {
        if (event.target instanceof Element) {
          const isConditions = event.target.matches(checkoutSelectors.conditionsCheckboxes);
          const isPaymentOption = event.target.matches(checkoutSelectors.inputPaymentOption);
          if (isConditions || isPaymentOption) {
            instance.toggleOrderButton();
            instance.dispatcher.dispatchOwner(event.target, isConditions ? 'conditionsChange' : 'paymentOptionChange', event);
          }
        }
      });
      // call toggle once on init to handle situation where everything
      // is already ok (like 0 price order, payment already preselected and so on)
      instance.toggleOrderButton();

      document.addEventListener('click', event => {
        if (event.target instanceof Element) {
          if (event.target.closest(checkoutSelectors.confimationButton)) {
            instance.confirm();
          } else {
            const paymentOption = !event.target.matches(checkoutSelectors.inputPaymentOption)
              ? event.target.closest(checkoutSelectors.paymentOption)
              : null;
            paymentOption?.querySelector<HTMLInputElement>(checkoutSelectors.inputPaymentOption)?.click();
          }
        }
      });

      if (!instance.getSelectedOption()) {
        instance.collapseOptions();
      }

      // payment link terminos redireccione a nueva pestaña
      document.querySelectorAll('.js-terms a').forEach(
        element => element.setAttribute('target', '_blank')
      )
    }
  }

  static instance(): CheckoutPayment {
    return CheckoutPayment._instance ? CheckoutPayment._instance : CheckoutPayment._instance = new CheckoutPayment();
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

  getModules(): string[] {
    return this.modules === false
      ? this.modules = Array.from(this.getRadios()).map(radio => radio.dataset.moduleName ?? '')
      : this.modules
  }

  hasModule(moduleName: string) {
    return this.getModules().includes(moduleName)
  }

  hasModuleUnique(moduleName: string) {
    return this.hasModule(moduleName) && this.getModules().length === 1
  }

  querySelector<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null;
  querySelector<T extends Element = Element>(selectors: string): T | null;
  querySelector(selectors: string): Element | null {
    const element = document.querySelector<HTMLElement>(getCheckoutSelectors().paymentStep);
    return element?.querySelector(selectors) ?? null;
  }

  getPaymentConfirmation(): HTMLElement|null {
    return this.querySelector(getCheckoutSelectors().paymentConfirmation);
  }

  getPaymentAdditionalInformation(moduleName: string) {
    for (const radio of this.getRadios()) {
      if (radio.dataset.moduleName === moduleName) {
        return document.querySelector<HTMLElement>(`#${radio.id}-additional-information`)
      }
    }
    return null
  }

  onConditionsChange(listener: (this: HTMLInputElement, e: Event) => void) {
    this.dispatcher.add('conditionsChange', listener);
  }
  onPaymentOptionChange(listener: (this: HTMLInputElement, e: Event) => void) {
    this.dispatcher.add('paymentOptionChange', listener);
  }

  private setElementDisplay(selector: string|HTMLElement|null, display: 'none'|'block') {
    if (selector) {
      const element = typeof selector == 'string' ? document.querySelector(selector) as HTMLElement : selector;
      if (element) {
        element.style.display = display;
      }
    }
  }

  private getRadios() {
    const selectors = getCheckoutSelectors();
    return document.querySelectorAll<HTMLInputElement>(selectors.paymentStep + ' ' + selectors.paymentInputOption)
  }
}