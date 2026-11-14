import { Backdrop } from "./backdrop";
import { Spinner } from "./spinner";
import { BaseElemento } from "../elemento/base-elemento";

export class Loading {

  static instance<T extends Loading>(
    this: new (backdrop: Backdrop, spinner: Spinner) => T,
    backdrop: HTMLElement|string = '.loading-content',
    spinner: HTMLElement|string = '.spinner',
    parent?: HTMLElement|BaseElemento
  ): T {
    const loadingBackdrop = new Backdrop(backdrop, parent);
    return new this(loadingBackdrop, new Spinner(spinner, loadingBackdrop));
  }

  constructor(
    protected backdrop: Backdrop,
    protected spinner: Spinner,
  ) {}

  get isConnected(): boolean {
    return this.backdrop.isConnected;
  }

  show(): this {
    this.backdrop.show();
    this.spinner.show();
    return this;
  }

  hide(): this {
    this.backdrop.hide()
    this.hideSpinner();
    return this;
  }

  toggle(show?: boolean): this {
    if (show === undefined) {
      show = !this.spinner.isShown();
    }
    return show ? this.show() : this.hide();
  }

  hideSpinner() {
    this.spinner.hide();
  }

  getBackdrop(): Backdrop {
    return this.backdrop;
  }
}

export { Backdrop, Spinner }