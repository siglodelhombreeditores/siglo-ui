type DelegatedHandler<Ev extends Event, De extends Element> = (this: De, ev: Ev, matched: De) => any;
type MatchStrategy = 'closest' | 'matches';
type Handler = DelegatedHandler<any, any>;
type SelectorHandlers = Map<string, Set<Handler>>;

class Documento {
  private readonly readyListeners: Array<() => void> = [];
  private domReady = false;
  private flushingReadyListeners = false;
  private readonly handlers = new Map<string, Record<MatchStrategy, SelectorHandlers>>();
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
  onClosest(type: string, selector: string, handler: Handler): this {
    return this.register('closest', type, selector, handler);
  }

  onMatches<K extends keyof HTMLElementEventMap, De extends Element = HTMLElement>(
    type: K, selector: string, handler: DelegatedHandler<HTMLElementEventMap[K], De>
  ): this;
  onMatches<De extends Element = HTMLElement>(type: string, selector: string, handler: DelegatedHandler<Event, De>): this;
  onMatches(type: string, selector: string, handler: Handler): this {
    return this.register('matches', type, selector, handler);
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


  private register(strategy: MatchStrategy, type: string, selector: string, handler: Handler): this {
    let eventHandlers = this.handlers.get(type);
    if (!eventHandlers) {
      eventHandlers = {closest: new Map(), matches: new Map()};
      this.handlers.set(type, eventHandlers);
      document.addEventListener(type, event => this.eventHandler(event));
    }
    const selectorHandlers = eventHandlers[strategy];
    let handlers = selectorHandlers.get(selector);
    if (!handlers) {
      handlers = new Set();
      selectorHandlers.set(selector, handlers);
    }
    handlers.add(handler);
    return this;
  }

  private eventHandler(event: Event): void {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const eventHandlers = this.handlers.get(event.type);
    if (!eventHandlers) {
      return;
    }
    for (const [selector, handlers] of eventHandlers.closest) {
      const closest = target.closest(selector);
      if (closest) {
        for (const handler of handlers) {
          handler.call(closest, event, closest);
        }
      }
    }
    for (const [selector, handlers] of eventHandlers.matches) {
      if (target.matches(selector)) {
        for (const handler of handlers) {
          handler.call(target, event, target);
        }
      }
    }
  }
}

export const documento = new Documento();