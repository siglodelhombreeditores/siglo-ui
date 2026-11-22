import { ProxyElemento } from "../elemento/proxy-elemento";

class Summary extends ProxyElemento {
  private confirmCheckoutDisabled = false
  private confirmCheckoutSelector = '.js-cart-detailed-actions .btn';

  setConfirmCheckoutDisabled(disabled: boolean): void {
    if (disabled) {
      this.confirmCheckoutDisabled = true
      this.getConfirmCheckoutButton()?.classList.add('disabled');
    } else {
      this.confirmCheckoutDisabled = false
      this.getConfirmCheckoutButton()?.classList.remove('disabled');
    }
  }

  onConfirmCheckout(listener: (e: MouseEvent, button: HTMLAnchorElement) => void): void {
    this.on('click', this.confirmCheckoutSelector, listener);
  }

  protected resolve(): HTMLElement | null {
    const hadElement = !!this._element;
    const element = super.resolve();
    if (!hadElement && element) {
      this.observeForDisableConfirmCheckout();
    }
    return element;
  }

  private getConfirmCheckoutButton() {
    return this.querySelector<HTMLButtonElement>(this.confirmCheckoutSelector)
  }

  /**
   * evento updatedCart (llamado por acciones eliminar, cambiar cantidad, ...etc) sobreescriben dom via respuesta ajax
   * Observamos cambios en children para refresecar elementos y eventos
   */
  private observeForDisableConfirmCheckout() {
    const actionsContainer = this.querySelector('.js-cart-detailed-actions-container');
    if (actionsContainer) {
      const observer = new MutationObserver( () => {
        this.setConfirmCheckoutDisabled(this.confirmCheckoutDisabled);
      });
      observer.observe(actionsContainer, {attributes: false, childList: true, characterData: false});
    }
  }
}

export const summary = new Summary('.cart-summary');
