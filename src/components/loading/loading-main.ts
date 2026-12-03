import { BackdropMain } from "./backdrop";
import { Loading } from "./loading";
import { Spinner, pageLoaderSpinner } from "./spinner";
import type { Modal } from "../modal/modal";

export class LoadingMain extends Loading {
  private listeners: {hide: Array<(trigger?: Modal) => void>, show: Array<() => void>} = {hide: [], show: []}

  constructor(
    protected backdrop: BackdropMain,
    protected spinner: Spinner,
  ) {
    super(backdrop, spinner);
  }

  getBackdrop(): BackdropMain {
    return this.backdrop;
  }

  show(): this {
    this.listeners.show.forEach(listener => listener());
    return super.show();
  }

  hide(): this {
    this.triggerHideListeners();
    return super.hide();
  }

  hideByModal(trigger: Modal): this {
    this.triggerHideListeners(trigger);
    return super.hide();
  }

  onShow(listener: () => void): this {
    this.listeners.show.push(listener);
    return this;
  }

  onHide(listener: (trigger?: Modal) => void): this {
    this.listeners.hide.push(listener);
    return this;
  }

  triggerHideListeners(trigger?: Modal): this {
    this.listeners.hide.forEach(listener => listener(trigger));
    return this;
  }
}

export const instanceLoadingMain = (backdropOptions: {className?: string|string[]} = {}) =>
  new LoadingMain(new BackdropMain(backdropOptions), pageLoaderSpinner);

export const loadingMain: LoadingMain = instanceLoadingMain();