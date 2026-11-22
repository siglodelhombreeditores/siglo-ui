import BootstrapModal from 'bootstrap/js/dist/modal';
import type { BaseElemento } from "../elemento/base-elemento";
import { ProxyElemento } from "../elemento/proxy-elemento";
import { type BootstrapBackdropType } from "../loading/backdrop";
import { LoadingMain } from "../loading/loading-main";
import { Loading } from "../loading/loading";
import { EventDispatcher } from '../../services/event/event-dispatcher';

export type SigloBootstrapModal = BootstrapModal & {
  _scrollBar: { reset: () => void },
  _backdrop: BootstrapBackdropType,
  _isShown: boolean,
  _isTransitioning: boolean
};

export class Modal extends ProxyElemento {
  protected readonly dispatcher: EventDispatcher;
  protected _instance: SigloBootstrapModal|null = null;
  protected loadingMain: LoadingMain|null = null;
  private _loadingContent: Loading|null = null;
  private _content: ProxyElemento|null = null;

  constructor(element: string|HTMLElement, parent?: HTMLElement|BaseElemento) {
    super(element, parent);
    this.dispatcher = new EventDispatcher(this);
    this.dispatcher.onEventAdded('show', () =>
      this.addEventListener('show.bs.modal', () => this.dispatcher.dispatch('show')))
    this.dispatcher.onEventAdded('shown', () =>
      this.addEventListener('shown.bs.modal', () => this.dispatcher.dispatch('shown')))
    this.dispatcher.onEventAdded('hide', () =>
      this.addEventListener('hide.bs.modal', () => this.dispatcher.dispatch('hide')))
    this.dispatcher.onEventAdded('hidden', () =>
      this.addEventListener('hidden.bs.modal', () => this.dispatcher.dispatch('hidden')))
  }

  get loadingContent(): Loading {
    return this._loadingContent || (this._loadingContent = this.getLoadingContent());
  }

  show(): this {
    this.instance()?.show()
    return this;
  }

  hide(): this {
    // if (!this.isShown) {
    //   this.isShown = true
    // }
    this.instance()?.hide();
    this.loadingMain?.hide();
    return this;
  }

  onShow(listener: () => void): this {
    this.dispatcher.add('show', listener);
    return this;
  }

  onShown(listener: (this: this) => void): this {
    this.dispatcher.add('shown', listener);
    return this;
  }

  onHide(callback: (this: this, e: Event) => void): this {
    this.dispatcher.add('hide', callback)
    return this
  }

  onHidden(listener: () => void): this {
    this.dispatcher.add('hidden', listener);
    return this;
  }

  /**
   * @deprecated
   */
  useLoadingMainBackdrop(loadingMain: LoadingMain): this {
    this.loadingMain = loadingMain;
    return this;
  }

  useLoadingMain(loadingMain: LoadingMain): this {
    this.loadingMain = loadingMain;
    return this;
  }

  getContent(): ProxyElemento {
    if (!this._content) {
      const selector = this.loadingContent.isConnected ? '.modal-content.real' : '.modal-content';
      this._content = new ProxyElemento(selector, this);
    }
    return this._content;
  }

  setContent(content: string|HTMLElement) {
    this.getContent().empty().append(content)
    return this
  }

  protected instanceBootstrapModal() {
    this._instance = (new BootstrapModal(this.element() as HTMLElement) as SigloBootstrapModal);
    if (this.loadingMain) {
      this._instance._backdrop = this.loadingMain.getBackdrop().getBootstrapBackdrop();
      this.onShow(() => (this.loadingMain as LoadingMain).hideSpinner());
      this.onHide(() => (this.loadingMain as LoadingMain).hideSpinner());
    }
  }

  protected getLoadingContent(): Loading {
    const loadingContent = Loading.instance('.loading-content', '.spinner', this);
    if (loadingContent.isConnected) {
      this.onHidden(() => this.loadingContent.hide())
    }
    return loadingContent;
  }

  private instance() {
    if (!this._instance && this.element()) {
      this.instanceBootstrapModal();
    }
    return this._instance;
  }
}