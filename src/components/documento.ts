import { eventTargetClosest } from "../services/event/event";

type DelegatedHandler<Ev extends Event, De extends Element> = (this: De, ev: Ev, matched: De) => any;

class Documento {
  private readonly readyListeners: Array<() => void> = [];
  private domReady = false;
  private flushingReadyListeners = false;
  private readonly closestHandlers: {[eventName: string]: {[selector: string]: Array<(...args: any[]) => any>}} = {}

  constructor() {
    if (document.readyState === 'loading') {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          this.domReady = true;
          this.flushReadyListeners();
        },
        { once: true }
      );
    } else {
      this.domReady = true;
    }
  }

  onReady(callback: () => void): this {
    this.readyListeners.push(callback);
    if (this.domReady) {
      this.flushReadyListeners();
    }
    return this;
  }

  onClick(handler: (e: MouseEvent) => void): this {
    return this.on('click', handler);
  }

  onClosest<K extends keyof HTMLElementEventMap, De extends Element = HTMLElement>(
    type: K, selector: string, handler: DelegatedHandler<HTMLElementEventMap[K], De>
  ): this;
  onClosest<De extends Element = HTMLElement>(type: string, selector: string, handler: DelegatedHandler<Event, De>): this;
  onClosest(type: string, selector: string, handler: DelegatedHandler<Event, any>): this {
    if (typeof this.closestHandlers[type] === 'undefined') {
      this.closestHandlers[type] = {[selector]: [handler]};
      document.addEventListener(type, event => this.closestEventHandler(event));
    } else if (typeof this.closestHandlers[type][selector] === 'undefined') {
      this.closestHandlers[type][selector] = [handler];
    } else if (!this.closestHandlers[type][selector].reduce((h, i) => h ? h : i === handler, false)) {
      this.closestHandlers[type][selector].push(handler);
    }
    return this;
  }

  on<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): this;
  on(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): this;
  on(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): this {
    document.addEventListener(type, listener, options);
    return this;
  }

  private flushReadyListeners(): void {
    if (this.flushingReadyListeners) return; // ya hay un drenaje en curso; el while lo recogerá
    this.flushingReadyListeners = true;

    try {
      let callback: (() => void) | undefined;
      while ((callback = this.readyListeners.shift())) {
        try {
          callback();
        } catch (error) {
          console.error('Error en callback de onReady:', error);
        }
      }
    } finally {
      this.flushingReadyListeners = false;
    }
  }

  private closestEventHandler(e: Event) {
    const eventType = e.type!;
    for (const selector in this.closestHandlers[eventType]) {
      const closest = eventTargetClosest(e.target, selector);
      if (closest) {
        for (const listener of this.closestHandlers[eventType][selector]) {
          listener(e, closest);
        }
      }
    }
  }
}

export const documento = new Documento();