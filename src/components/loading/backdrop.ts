/// <reference path="../../types/bootstrap/backdrop.ts" />
import BootstrapBackdrop from 'bootstrap/js/dist/util/backdrop'
import { ProxyElemento } from "../elemento/proxy-elemento";
import type { BootstrapBackdropType } from '../../types/bootstrap/bootstrap'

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