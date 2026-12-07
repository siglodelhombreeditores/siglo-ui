import BootstrapModal from 'bootstrap/js/dist/modal';
import type { BaseElemento } from "../elemento/base-elemento";
import { ProxyElemento } from "../elemento/proxy-elemento";
import { LoadingMain } from "../loading/loading-main";
import { Loading } from "../loading/loading";
import { getModalSelectors } from '../../services/config/modal';
import { EventDispatcher } from '../../services/event/event-dispatcher';
import type { BootstrapModalEvent, SigloBootstrapModal } from '../../types/bootstrap/bootstrap'
import type { SigloModalEvent } from '../../types/modal'

export class Modal extends ProxyElemento {
  protected readonly dispatcher: EventDispatcher;
  protected _instance: SigloBootstrapModal|null = null;
  protected loadingMain: LoadingMain|null = null;
  private _loadingContent: Loading|null = null;
  private _content: ProxyElemento|null = null;
  private _dialog: ProxyElemento|null = null;
  private _body: ProxyElemento|null = null;
  private onlyModalHid: boolean = false;
  private triggerOpen: HTMLElement|undefined = undefined;

  constructor(selector: string | HTMLElement | null = null, parent: Element | BaseElemento<any> | null = null) {
    super(selector, parent);
    this.dispatcher = new EventDispatcher(this);
  }

  get loadingContent(): Loading {
    return this._loadingContent || (this._loadingContent = this.getLoadingContent());
  }

  get isOnlyModalHid(): boolean {
    return this.onlyModalHid;
  }

  get isShown(): boolean {
    return !!this.instance()?._isShown
  }

  set isShown(value: boolean) {
    const instance = this.instance();
    if (instance) {
      instance._isShown = value;
    }
  }

  get content(): ProxyElemento|null {
    return this._content;
  }

  show(relatedTarget?: HTMLElement): this {
    this.instance()?.show(relatedTarget)
    return this;
  }

  hide(): this {
    if (!this.isShown) {
      this.isShown = true
    }
    this.instance()?.hide();
    this.loadingContent.hide();
    return this;
  }

  onShow(listener: (this: this, e: SigloModalEvent) => void): this {
    this.dispatcher.add('show.bs.modal', listener);
    return this;
  }

  onShown(listener: (this: this, e: SigloModalEvent) => void): this {
    this.dispatcher.add('shown.bs.modal', listener);
    return this;
  }

  onHide(listener: (this: this, e: SigloModalEvent) => void): this {
    this.dispatcher.add('hide.bs.modal', listener);
    return this;
  }

  onHidden(listener: (this: this, e: SigloModalEvent) => void): this {
    this.dispatcher.add('hidden.bs.modal', listener);
    return this;
  }

  useLoadingMain(loadingMain: LoadingMain, bindToLoadingMainEvents: boolean = false): this {
    this.loadingMain = loadingMain;
    if (bindToLoadingMainEvents) {
      // hideOnlyModal no cierra por completo para mantener animación al mostrar otro modal
      loadingMain.onShow(() => this.isShown && this.hideOnlyModal());
      // como se muestra otro modal, al cerrar, asegurar que este quede completamente cerrado tambien
      loadingMain.onHide(trigger => {
        if (this.isOnlyModalHid && trigger && trigger !== this) {
          this.hide();
        }
      })
    }
    return this;
  }

  getContent(): ProxyElemento {
    if (!this._content) {
      const selector = this.loadingContent.isConnected ? '.modal-content.real' : '.modal-content';
      this._content = new ProxyElemento(selector, this);
    }
    return this._content;
  }

  getDialog(): ProxyElemento {
    return this._dialog ? this._dialog : (this._dialog = new ProxyElemento(getModalSelectors().dialog, this));
  }

  getBody(): ProxyElemento {
    return this._body ? this._body : (this._body = new ProxyElemento(getModalSelectors().body, this));
  }

  setContent(content: BaseElemento|HTMLElement|string) {
    this.getContent().empty().append(content)
    return this
  }

  setBody(content: BaseElemento|HTMLElement|string): this {
    this.getBody().replaceChildren(content);
    return this
  };

  setTitle(text: string): this {
    const title = this.querySelector<HTMLElement>(getModalSelectors().headerTitle);
    if (title) {
      title.innerText = text;
    }
    return this;
  }

  getLoadingMain(): LoadingMain|null {
    return this.loadingMain;
  }

  hideOnlyModal(callback?: () => void) {
    if (this.isShown) {
      this.loadingContent.hide();
      if (callback) {
        this.element()?.addEventListener("transitionend", function listener(e: Event) {
          // if (e.target !== e.currentTarget) return;
          e.currentTarget?.removeEventListener(e.type, listener);
          callback();
        });
      }
      this.isShown = false
      this.classList.remove('show')
      this.instance()?._scrollBar.reset()
      this.onlyModalHid = true;
    } else if (callback) {
      callback();
    }
  }

  protected onResolved(): void {
    if (this.getBody().hasListenersPending()) {
      this.getBody().element();
    }
  }

  protected instanceBootstrapModal() {
    this._instance = (new BootstrapModal(this.element() as HTMLElement) as SigloBootstrapModal);
    if (this.loadingMain) {
      this._instance._backdrop = this.loadingMain.getBackdrop().getBootstrapBackdrop();
    }
    for (const eventName of ['show.bs.modal', 'shown.bs.modal', 'hide.bs.modal', 'hidden.bs.modal']) {
      this.addEventListener(eventName, event => this.bootstrapEventHandler(event as BootstrapModalEvent));
    }
  }

  protected getLoadingContent(): Loading {
    const loadingContent = this.instanceLoadingContent();
    if (loadingContent.isConnected) {
      this.onHidden(() => this.loadingContent.hide())
    }
    return loadingContent;
  }

  protected instanceLoadingContent(): Loading {
    return Loading.instance('.loading-content', '.spinner', this);
  }

  protected getBackdrop() {
    return this.instance()?._backdrop
  }

  private instance() {
    if (!this._instance && this.element()) {
      this.instanceBootstrapModal();
    }
    return this._instance;
  }

  private bootstrapEventHandler(event: BootstrapModalEvent) {
    switch (event.type) {
      case 'show.bs.modal':
        this.triggerOpen = event.relatedTarget;
        this.loadingMain?.hideSpinner();
        break;
      case 'hide.bs.modal':
        this.onlyModalHid = false;
        this.loadingMain?.hideSpinner();
        break;
      case 'hidden.bs.modal':
        this.loadingMain?.triggerHideListeners(this);
        break;
    }
    (event as SigloModalEvent).triggerOpen = this.triggerOpen;
    this.dispatcher.dispatch(event.type, event);
    if (event.type === 'hidden.bs.modal') {
      this.triggerOpen = undefined;
    }
  }
}