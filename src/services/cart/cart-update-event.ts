import type { CartUpdateResponse } from '../../types/cart';

export class CartUpdateEvent {
  public readonly trigger: HTMLElement|undefined;
  private readonly reason: DOMStringMap;
  private propagation: boolean;
  resp: any;

  constructor(event: CartUpdateResponse) {
    event = event || {}
    this.reason = event.reason || {}
    this.resp = event.resp || {}
    this.propagation = true;
    this.trigger = event.trigger;
  }

  get idProduct() {
    return this.reason.idProduct
  }

  get idProductAttribute() {
    return this.reason.idProductAttribute
  }

  get idCustomization() {
    return this.reason.idCustomization
  }

  get linkAction() {
    return this.reason.linkAction
  }

  hasError() {
    return !!this.resp.hasError
  }

  isCartUpdatedWithQuantityError() {
    return this.hasError() && !!this.resp.cartUpdatedWithQuantityError;
  }

  isContext(context?: string) {
    return !!this.resp.context && (typeof context === 'undefined' || this.resp.context === context);
  }

  updateReason(reason: DOMStringMap) {
    Object.assign(this.reason, reason)
    return this
  }

  deleteHasError() {
    delete this.resp.hasError
    return this
  }

  stopPropagation() {
    this.propagation = false;
  }

  isStopped() {
    return !this.propagation;
  }
}