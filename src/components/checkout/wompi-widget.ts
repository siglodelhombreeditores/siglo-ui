import { CheckoutPayment } from "./checkout-payment";
import { loadingMain } from "../loading/loading-main";
import { modalMessage } from "../modal/use-modal";
import { loadScript } from "../../services/element/element";
import { EventDispatcher } from "../../services/event/event-dispatcher";
import { ajax } from "../../services/fetch/ajax";

type WindowMessageListener = (message: MessageEvent<any>) => void;
type WidgetParameters = {redirectUrl: string, [k:string]: any}
type Transaction = { status: string, id: string };

export class WompiWidget extends EventDispatcher<WindowMessageListener> {
  private parameters: WidgetParameters|null = null;

  static init(moduleName: string = 'wompicolombia'): void {
    const attrs = enabled(moduleName);
    if (attrs) {
      loadWidgetScript(attrs.formSelector).then(widgetScriptDomain => {
        const wompiWidet = new WompiWidget(
          attrs.formSelector, attrs.controllerRoute, true, widgetScriptDomain
        );
        wompiWidet.onEscPressed(() => CheckoutPayment.instance().enableConfirmationButton());
        wompiWidet.onWidgetScriptFailed((e) => {
          console.log(e); // TODO send email to admin
        })
      }).catch(e => {
        console.log(e); // TODO send email to admin
        new WompiWidget(attrs.formSelector, attrs.controllerRoute, false);
      })
    }
  }

  constructor(
    private readonly formSelector: string,
    private readonly controllerRoute: string,
    private readonly widgetScriptLoaded: boolean,
    private readonly widgetScriptDomain: null|string = null,
    private onErrorUseExternal: boolean = false,
  ) {
    super();

    this.bindSubmit(() => new Promise(resolve => {
      if (this.widgetScriptLoaded) {
        this.getWidgetParameters().then(paramaters => {
          loadingMain.hide();
          resolve(false);
          this.openWidget(paramaters);
        }).catch(e => {
          this.dispatch('widgetScriptFailed', e);
          this.handlePatchSubmitError(resolve)
        })
      } else {
        this.handlePatchSubmitError(resolve)
      }
    }));
    if (widgetScriptLoaded) {
      window.addEventListener("message", me => {
        if (this.widgetScriptDomain && this.widgetScriptDomain.indexOf(me.origin) >= 0) {
          this.dispatch('windowMessage', me);
          if (['escpressed', 'unprocessabletransaction', 'unsuccessfultransaction', 'finishpayment', 'urlredirect'].includes(me.data.event)) {
            this.dispatch(me.data.event, me)
          }
        }
      });
    }
  }

  private bindSubmit(handler: () => Promise<boolean>) {
    const form = document.querySelector<HTMLFormElement>(this.formSelector);
    form?.addEventListener('submit', e => {
      e.preventDefault();
      handler().then(submit => (submit ? form : null)?.submit())
    });
  }

  private openWidget(parameters: WidgetParameters) {
    // @ts-ignore
    const checkout = new WidgetCheckout(parameters);
    checkout.open((result: ({transaction: Transaction}|undefined)) => {
      if (result && result.transaction) {
        const transaction = result.transaction;
        if (transaction.id && (transaction.status !== "ERROR" && transaction.status !== "DECLINED")) {
          loadingMain.show();
          this.createOrder(transaction);
        }
      }
    });
  }

  private getWidgetParameters(): Promise<WidgetParameters> {
    return new Promise((resolve, reject) => {
      if (this.parameters === null) {
        ajax.get(this.controllerRoute + '/parameters').then((response: WidgetParameters) => {
          this.parameters = response;
          resolve(this.parameters);
        }).catch(e => reject(e));
      } else {
        resolve(this.parameters);
      }
    })
  }

  private createOrder(transaction: Transaction): void {
    ajax.post(`${this.controllerRoute}/order-create`, {id: transaction.id, transaction: transaction})
      .then((response: {redirect: string}) => {
        window.location.replace(response.redirect);
      }).catch((e: {message: string}|string) => {
      // TODO serios problemas: pago realizado pero creación de orden falló
      const message = typeof e === 'string' ? e : e.message;
      loadingMain.hide();
      modalMessage('danger', '<strong>Ofrecemos disulpas</strong> ' +
        'por favor comunicate con nuestra area de soporte para dar pronta solución a este inconveniente' +
        `<br><br><pre>Error : ${message}</pre>`, 'Error desconocido')?.show()
      console.log(e);
    });
  }

  private handlePatchSubmitError(resolve: (submit: boolean) => void) {
    if (!this.onErrorUseExternal) {
      loadingMain.hide();
      CheckoutPayment.instance().enableConfirmationButton();
    }
    resolve(this.onErrorUseExternal)
  }

  onWidgetScriptFailed(callback: (e: any) => void) {
    this.add('widgetScriptFailed', callback);
  }
  onEscPressed(callback: WindowMessageListener) {
    this.add('escpressed', callback);
  }
  onUnprocessableTransaction(callback: WindowMessageListener) {
    this.add('unprocessabletransaction', callback);
  }
  onUnsuccessfulTransaction(callback: WindowMessageListener) {
    this.add('unsuccessfultransaction', callback);
  }
  onFinishPayment(callback: WindowMessageListener) {
    this.add('finishpayment', callback);
  }
  onUrlRedirect(callback: WindowMessageListener) {
    this.add('urlredirect', callback);
  }
}

function enabled (moduleName: string = 'wompicolombia'): {formSelector: string, controllerRoute: string}|null {
  const optionId = Array.from(document.querySelectorAll<HTMLElement>('input[name="payment-option"]'))
    .reduce<string|null>((wompiId, element) =>
      wompiId || (element.dataset.moduleName === moduleName ? element.id : null)
    , null);
  if (optionId) {
    const formSelector = `#pay-with-${optionId}-form form`;
    const controllerRoute = getHiddenValue(formSelector, 'controller');
    if (controllerRoute) {
      return {formSelector, controllerRoute};
    }
  }
  return null;
}

const loadWidgetScript = (formSelector: string): Promise<string|null> => new Promise((resolve, reject) => {
  const widgetScriptSrc = getHiddenValue(formSelector, 'script', 'https://checkout.wompi.co/widget.js') as string;
  const widgetScriptSrcMatch = widgetScriptSrc.match(/^(https?:\/\/[^\/]+)/);
  loadScript(widgetScriptSrc)
    .then(() => resolve(widgetScriptSrcMatch ? widgetScriptSrcMatch[0] : null))
    .catch(e => reject(e))
});

const getHiddenValue = (formSelector: string, name: string, def: null|string = null): null|string =>
  (document.querySelector(`${formSelector} input[name="${name}"]`) as HTMLInputElement|null)?.value || def;