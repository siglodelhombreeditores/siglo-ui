// @ts-ignore
import BootstrapBackdrop from 'bootstrap/js/dist/util/backdrop'
import { ProxyElemento } from "../elemento/proxy-elemento";

export type BootstrapBackdropType = {
  _getElement: () => HTMLElement,
  show: (callback?: () => void) => void,
  hide: (callback?: () => void) => void,
};

export class Backdrop extends ProxyElemento {}

export class BackdropMain extends Backdrop {
  private readonly bootstrapBackdrop: BootstrapBackdropType;

  constructor(options: {className?: string|string[]} = {}) {
    const bootstrapBackdrop = new BootstrapBackdrop({isAnimated: true});
    const element = bootstrapBackdrop._getElement();
    super(element);
    this.bootstrapBackdrop = bootstrapBackdrop;
    if (options.className) {
      element.classList.add(...(Array.isArray(options.className) ? options.className : options.className.split(/\s+/)));
    }
  }

  show(): this {
    this.bootstrapBackdrop.show();
    return this;
  }

  hide(): this {
    this.bootstrapBackdrop.hide();
    return this;
  }

  getBootstrapBackdrop(): BootstrapBackdropType {
    return this.bootstrapBackdrop;
  }
}