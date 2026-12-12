import { BaseElemento, type DelegatedHandler, type OnHandlerEntry } from './base-elemento';
import { elementFromString } from "../../services/element/element";

interface RegisteredListener {
  type: string;
  listener: EventListenerOrEventListenerObject;
  options?: boolean | AddEventListenerOptions;
}

export class ProxyElemento<E extends HTMLElement = HTMLElement> extends BaseElemento<E> {
  private static disconnectObserver: MutationObserver | null = null;
  private static disconnectWatched = new Set<ProxyElemento>();

  private registeredListeners: RegisteredListener[] = [];
  private listenersPending: RegisteredListener[] = [];
  private disconnectedListeners: Array<() => void> = [];
  private disconnectedListenersPending: Array<() => void> = [];
  private onListenersPending: Record<string, OnHandlerEntry[]> = {};

  private static watchDisconnect(instance: ProxyElemento) {
    ProxyElemento.disconnectWatched.add(instance);

    if (!ProxyElemento.disconnectObserver) {
      ProxyElemento.disconnectObserver = new MutationObserver(ProxyElemento.disconnectCheck);
      ProxyElemento.disconnectObserver.observe(document, { childList: true, subtree: true });
    }
  }

  private static disconnectCheck() {
    for (const instance of ProxyElemento.disconnectWatched) {
      if (!instance.isConnected) {
        ProxyElemento.disconnectWatched.delete(instance);

        instance.disconnectedListeners.forEach(cb => cb());

        if (ProxyElemento.disconnectWatched.size === 0 && ProxyElemento.disconnectObserver) {
          ProxyElemento.disconnectObserver.disconnect();
          ProxyElemento.disconnectObserver = null;
        }
      }
    }
  }

  onDisconnected(callback: () => void): this {
    if (!this.elementResolved) {
      this.disconnectedListenersPending.push(callback);
    } else if (this.element()) {
      this.disconnectedListeners.push(callback);
      ProxyElemento.watchDisconnect(this);
    }
    return this;
  }

  reconnect() {
    this.elementResolved = false;
    this._element = null;
    if (this._selector) {
      this.resolve();
      this.reconnectEvents();
    }
    return this;
  }

  replaceWith(content: E|string) {
    const element = this.element();
    this._element = null;
    if (element) {
      const newEl= typeof content === 'string' ? elementFromString<E|null>(content) : content;
      if (newEl) {
        element.replaceWith(newEl);
        this._element = newEl;
        this.reconnectEvents();
      }
    }
    return this;
  }


  pushEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): this;
  pushEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): this;
  pushEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): this {
    if (this._element) {
      this.addEventListener(type, listener, options);
    } else if (!this.elementResolved) {
      this.listenersPending.push({ type, listener, options })
    }
    return this;
  }

  pushOn<K extends keyof HTMLElementEventMap, De extends Element = HTMLElement>(
    type: K, selector: string, handler: DelegatedHandler<HTMLElementEventMap[K], De>
  ): this;
  pushOn<De extends Element = HTMLElement>(type: string, selector: string, handler: DelegatedHandler<Event, De>): this;
  pushOn(type: string, selector: string, handler: DelegatedHandler<Event, any>): this {
    if (this._element) {
      this.on(type, selector, handler);
    } else if (!this.elementResolved) {
      if (typeof this.onListenersPending[type] === 'undefined') {
        this.onListenersPending[type] = [];
      }
      this.onListenersPending[type].push({ selector, handler });
    }
    return this;
  }

  hasListenersPending(): boolean {
    return this.listenersPending.length > 0 || Object.keys(this.onListenersPending).length > 0;
  }

  proxySelector<K extends keyof HTMLElementTagNameMap>(selector: K): ProxyElemento<HTMLElementTagNameMap[K]>;
  proxySelector<T extends HTMLElement = HTMLElement>(selector: string): ProxyElemento<T>;
  proxySelector(selector: string): ProxyElemento {
    return new ProxyElemento(selector, this);
  }

  protected onResolved(): void {
    while (this.listenersPending.length) {
      const registeredListener = this.listenersPending.shift() as RegisteredListener;
      this.addEventListener(registeredListener.type, registeredListener.listener, registeredListener.options);
    }
    if (this.disconnectedListenersPending.length) {
      while (this.disconnectedListenersPending.length) {
        this.disconnectedListeners.push(this.disconnectedListenersPending.shift() as () => void);
      }
      ProxyElemento.watchDisconnect(this);
    }
    for (const type of Object.keys(this.onListenersPending)) {
      for (const handlerEntry of this.onListenersPending[type]) {
        this.on(type, handlerEntry.selector, handlerEntry.handler);
      }
    }
    this.onListenersPending = {};
  }

  protected onAddEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
    this.registeredListeners.push({ type, listener, options });
  }

  protected reconnectEvents(): this {
    const element = this.element();
    if (element) {
      for (const { type, listener, options } of this.registeredListeners) {
        if (typeof options === "object" && options.signal?.aborted) continue;
        element.addEventListener(type, listener, options);
      }
      if (this.disconnectedListeners.length) {
        ProxyElemento.watchDisconnect(this);
      }
    }
    return this;
  }

  protected hasDisconnectedListener(listener: () => void): boolean {
    return this.disconnectedListeners.reduce((h, i) => h ? h : i === listener, false);
  }
}