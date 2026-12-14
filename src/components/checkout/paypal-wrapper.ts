import { CheckoutPayment } from "./checkout-payment";

declare const totPaypalSdkButtons: any;
declare const PAYPAL_MOVE_BUTTON_AT_END: any;
declare const Shortcut: any;

export function paypalWrapper() {
  const payment = CheckoutPayment.instance();
  if (payment.hasModuleUnique('paypal')) {
    waitForPaypalSdk().then(totPaypalSdkButtons => typeof PAYPAL_MOVE_BUTTON_AT_END != 'undefined' && PAYPAL_MOVE_BUTTON_AT_END
      ? fixPaypalButtonMovedAtEnd()
      : replacePaypalButton(totPaypalSdkButtons)
    )
    // si hay otro metodo de pago ademas de paypal solo mostrar el boton de paypal cuando se seleccione
    // asume typeof PAYPAL_MOVE_BUTTON_AT_END != 'undefined' && PAYPAL_MOVE_BUTTON_AT_END
  } else if (payment.hasModule('paypal')) {
    waitForPaypalSdk().then(() => {
      paypalButton.hide();
      payment.onPaymentOptionChange(function() {
        if (this.dataset.moduleName === 'paypal' && this.checked) {
          paypalButton.show();
        } else {
          paypalButton.hide();
        }
      })
    })
  }
}

function waitForPaypalSdk() {
  return new Promise(resolve => {
    if (typeof totPaypalSdkButtons === 'undefined') {
      document.addEventListener('paypal-after-init-shortcut-button', () => {
        if (typeof totPaypalSdkButtons !== 'undefined') {
          resolve(totPaypalSdkButtons)
        }
      })
    } else {
      resolve(totPaypalSdkButtons)
    }
  })
}

/**
 * boton de pago se ubica en posicion indeseada
 * https://github.com/202ecommerce/paypal/issues/156
 * basedon module gc_paypalwrapper /views/js/front/module.js
 */
export function replacePaypalButton (totPaypalSdkButtons: any) {
  const payment = CheckoutPayment.instance();
  const buttonActionObject = totPaypalSdkButtons;
  const buttonAction = buttonActionObject.FUNDING.PAYPAL;
  const buttonPayPal = payment.getPaymentAdditionalInformation('paypal')?.querySelector<HTMLElement>('div[paypal-button-container]')
  if (buttonPayPal) {
    buttonPayPal.style.display = 'none'

    // create new custom button
    const paymentConfirmation = payment.getPaymentConfirmation();
    if (!paymentConfirmation) return;

    const paymentConfirmationNew = paymentConfirmation.cloneNode(true) as HTMLElement;
    paymentConfirmationNew.id = 'payment-confirmation-new';
    paymentConfirmationNew.classList.remove('js-payment-confirmation');
    paymentConfirmation.parentNode?.insertBefore(paymentConfirmationNew, paymentConfirmation);
    // eliminamos original para que _core/checkout-payment no interfiera
    paymentConfirmation.remove()
    const paymentConfirmationNewButton = paymentConfirmationNew.querySelector('button');

    // Create new button paypal in div #payment-confirmation-new, and placed above the custom order confirmation button
    // buttonActionObject - is the paypal sdk method which is connected by the paypal module
    buttonActionObject.Buttons({
      fundingSource: buttonAction,
      style: Shortcut.getStyleSetting(),
      createOrder: function () {
        return Shortcut.getIdOrder();
      },
      onApprove: function (data: any) {
        Shortcut.sendData(data);
      },
    }).render('#payment-confirmation-new');

    payment.onConditionsChange(function () {
      if (this.checked) {
        paymentConfirmationNew.style.pointerEvents = 'all';
        paymentConfirmationNewButton?.removeAttribute('disabled');
        paymentConfirmationNewButton?.classList.remove('disabled');
      } else {
        paymentConfirmationNew.style.pointerEvents = 'none';
        paymentConfirmationNewButton?.setAttribute('disabled', 'disabled');
        paymentConfirmationNewButton?.classList.add('disabled');
      }
    });
  }
}

/**
 * Por alguna razon el boton tiene display:none. Luego de visible removemos el original
 */
function fixPaypalButtonMovedAtEnd() {
  const buttonPayPal = CheckoutPayment.instance().querySelector<HTMLElement>('div[paypal-button-container]')
  if (buttonPayPal) {
    buttonPayPal.style.display = 'block'
    CheckoutPayment.instance().getPaymentConfirmation()?.remove();
  }
}

interface PaypalButton {
  _container: HTMLElement | null | false;
  _buttonContainer: HTMLElement | null | false;
  readonly container: HTMLElement | null;
  readonly buttonContainer: HTMLElement | null;
  hide(): void;
  show(): void;
}

const paypalButton: PaypalButton = {
  _container: false,
  _buttonContainer: false,

  get container(): HTMLElement | null {
    return this._container === false
      ? (this._container = CheckoutPayment.instance().querySelector<HTMLElement>('#paypal-buttons'))
      : this._container;
  },

  get buttonContainer(): HTMLElement | null {
    return this._buttonContainer === false
      ? (this._buttonContainer = CheckoutPayment.instance().querySelector<HTMLElement>('div[paypal-button-container]'))
      : this._buttonContainer;
  },

  hide(): void {
    const { container, buttonContainer } = this;
    if (container && buttonContainer) {
      container.style.display = 'none';
      buttonContainer.style.display = 'none';
      CheckoutPayment.instance().getPaymentConfirmation()?.classList.remove('d-none');
    }
  },

  show(): void {
    const { container, buttonContainer } = this;
    if (container && buttonContainer) {
      container.style.display = 'block';
      buttonContainer.style.display = 'block';
      CheckoutPayment.instance().getPaymentConfirmation()?.classList.add('d-none');
    }
  },
};