import { ProxyElemento } from "./elemento/proxy-elemento";
import { loadingMain } from "./loading/loading-main";
import { emitCartAction } from "../services/cart/cart";
import { getCartConfig } from "../services/config/cart";
import { elementInsideOf } from "../services/element/element";
import { events } from "../services/event/events";
import { prestashop } from "../services/prestashop";

export class CartPreview extends ProxyElemento {

  private static _singleton: CartPreview | null = null;

  private header: CartPreviewElement;
  private body: CartPreviewElement;
  private mouseMoveListener: ((event: MouseEvent) => void)|null = null
  private clientX: number = 0;
  private clientY: number = 0;
  private deleting: boolean = false

  static getInstance(selector?: string): CartPreview {
    if (!CartPreview._singleton) {
      CartPreview._singleton = new CartPreview(selector).initEvents();
    }
    return CartPreview._singleton;
  }

  static init(selector?: string): void {
    CartPreview.getInstance(selector);
  }

  constructor (selector?: string) {
    if (!selector) {
      selector = getCartConfig().selectors.blockcartPreview;
    }
    super(selector);

    this.header = new CartPreviewElement(selector + ' .header');
    this.body = new CartPreviewElement(selector + ' .body');
  }

  get cartItems(): number {
    return parseInt(this.dataset.cartitems || '0');
  }

  get refreshUrl(): string {
    return this.dataset.refreshUrl || ''
  }

  hide() {
    this.body.hide()
    return this;
  }

  setHovering(isHovering: boolean) {
    this.header.setHovering(isHovering)
    this.body.setHovering(isHovering)
  }

  protected reconnectEvents() {
    super.reconnectEvents()
    this.header.reconnect()
    this.body.reconnect()
    // si se elimina el ultimo producto cart preview ya no es visible, eliminamos posible hovering
    if(!this.body.isVisible()) {
      this.setHovering(false)
    }
    return this;
  }

  private initEvents(): this {
    if (document.body.id !== 'checkout') {
      this.header.initEvents();
      this.body.initEvents();

      this.header.onHoverIn(() => {
        if (this.cartItems > 0) {
          this.body.show();
        }
      });

      this.header.onHoverOut(() => setTimeout(() => {
        if (!this.body.getHovering() && !this.header.getHovering()) {
          this.hide()
        }
      }, 200));

      this.body.onHoverOut(() => setTimeout(() => {
        if (!this.body.getHovering() && !this.header.getHovering() && !this.deleting) {
          this.hide()
        }
      }, 200));

      this.on<'click', HTMLAnchorElement>('click', '[data-link-action="delete-from-cart"]', (e, link) => {
        e.preventDefault();
        this.startDeleting();
        emitCartAction(link.href, link.dataset, link.dataset.linkAction)
          .then(() => prestashop.emit(events.deletedProductFromCart, { event: e, reason: link.dataset}))
          .finally(() => this.stopDeleting())
      })
    }
    return this;
  }

  private startDeleting() {
    if (!this.mouseMoveListener) {
      this.mouseMoveListener = event => {
        this.clientX = event.clientX
        this.clientY = event.clientY
      }
      document.addEventListener('mousemove', this.mouseMoveListener);
    }
    this.deleting = true;
    loadingMain.show()
  }

  private stopDeleting() {
    this.deleting = false
    loadingMain.hide()

    if (this.mouseMoveListener) {
      const elementFromPoint = this.getElementFromPoint();
      if (elementFromPoint && !elementInsideOf(elementFromPoint, this.header.element(), this.body.element())) {
        this.hide()
      }
      document.removeEventListener('mousemove', this.mouseMoveListener);
      this.mouseMoveListener = null
      this.clientX = this.clientY = 0
    }
  }

  private getElementFromPoint() {
    return document.elementFromPoint(this.clientX, this.clientY)
  }
}

class CartPreviewElement extends ProxyElemento {
  private hovering = false;
  private listeners: {hoverIn: Array<(e: MouseEvent) => void>, hoverOut: Array<(e: MouseEvent) => void>} = {hoverIn: [], hoverOut: []};

  onHoverIn(eventHandler: (e: MouseEvent) => void): this {
    this.listeners.hoverIn.push(eventHandler);
    return this;
  }

  onHoverOut(eventHandler: (e: MouseEvent) => void): this {
    this.listeners.hoverOut.push(eventHandler);
    return this;
  }

  initEvents() {
    this.addEventListener('mouseenter', e =>
      this.setHovering(true).listeners.hoverIn.forEach(listener => listener(e))
    );
    this.addEventListener('mouseleave', e =>
      this.setHovering(false).listeners.hoverOut.forEach(listener => listener(e))
    );
  }

  getHovering(): boolean {
    return this.hovering;
  }

  setHovering(isHovering: boolean): this {
    this.hovering = isHovering
    return this;
  }

  show() {
    return this.setStyle({display: 'block'});
  }

  hide() {
    return this.setStyle({display: 'none'});
  }
}