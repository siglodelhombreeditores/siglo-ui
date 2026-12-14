import { elementAppendChild } from '../../services/element/element';

type ElementOf<T> = T extends BaseElemento<infer E> ? E : never;
export type DelegatedHandler<Ev extends Event, De extends Element> = (this: De, ev: Ev, matched: De) => any;
export type OnHandlerEntry = { selector: string; handler: (this: any, ev: any, matched: any) => any; };

export abstract class BaseElemento<E extends HTMLElement = HTMLElement> {
  protected readonly _selector: string | null = null;
  protected _element: E | null = null;
  protected elementResolved = false;
  private _classList: ElementoClassList | null = null;
  private onHandlers: Record<string, OnHandlerEntry[]> = {};

  static instance<T extends BaseElemento<any>>(
    this: new (elemento: any) => T,
    selector: string | ElementOf<T> | null,
    parent: Element | BaseElemento<any> | ParentNode = document,
  ): T | null {
    const element= typeof selector === 'string' ? parent.querySelector(selector) : selector;
    return element ? new this(element) : null;
  }

  constructor(
    selector: string | E | null = null,
    protected parent: Element | BaseElemento<any> | null = null,
  ) {
    if (typeof selector === 'string') {
      this._selector = selector;
    } else {
      this._element = selector;
    }
  }

  get classList(): ElementoClassList {
    return this._classList ??= new ElementoClassList(this);
  }

  get dataset(): DOMStringMap {
    return this.element()?.dataset || {}
  }

  get isConnected(): boolean {
    return !!(this.element()?.isConnected);
  }

  get selector(): string|null {
    return this._selector;
  }

  set innerHTML(innerHTML: string) {
    const element = this.element();
    if (element) {
      element.innerHTML = innerHTML;
    }
  }

  set innerText(innerText: string) {
    const element = this.element();
    if (element) {
      element.innerText = innerText;
    }
  }

  get previousElementSibling(): Element|null {
    const element = this.element();
    return element ? element.previousElementSibling : null;
  }

  setParent(parent: Element | BaseElemento<any> | null): this {
    this.parent = parent
    return this
  }

  appendChild(child: HTMLElement | BaseElemento): void {
    const element = this.element();
    if (element) {
      const childElement = child instanceof BaseElemento ? child.element() : child;
      if (childElement) {
        element.appendChild(childElement);
      }
    }
  }

  contains(child: Node | BaseElemento): boolean {
    const element = this.element();
    const childElement = element && child instanceof BaseElemento ? child.element() : child;
    return element && childElement ? element.contains(childElement as Node) : false;
  }

  /** Subclasses decide what "not found" means. */
  element(): E | null {
    return this.resolve();
  }

  data(key: string, defaultValue: string = ''): string {
    return this.dataset[key] ?? defaultValue;
  }

  hide(): this {
    this.classList.add('d-none');
    return this;
  }

  show(): this {
    this.classList.remove('d-none');
    return this;
  }

  append(child: BaseElemento|HTMLElement|string): this {
    const element = this.element();
    if (element) {
      const childElement: HTMLElement|string|null = child instanceof BaseElemento ? child.element() : child;
      if (childElement) {
        elementAppendChild(element, childElement);
      }
    }
    return this
  }

  prepend(child: BaseElemento|HTMLElement|string): this {
    const element = this.element();
    if (element) {
      const childElement: HTMLElement|string|null = child instanceof BaseElemento ? child.element() : child;
      if (childElement) {
        element.prepend(childElement)
      }
    }
    return this
  }

  replaceChildren(child: BaseElemento|HTMLElement|string) {
    const element = this.element();
    if (element) {
      if (typeof child === 'string') {
        element.innerHTML = child;
      } else {
        const childElement = child instanceof BaseElemento ? child.element() : child;
        if (childElement) {
          element.replaceChildren(childElement);
        }
      }
    }
    return this
  }

  empty(): this {
    this.element()?.replaceChildren();
    return this
  }

  addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions
  ): this;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): this;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): this {
    const element = this.element();
    if (element) {
      element.addEventListener(type, listener, options);
      this.onAddEventListener(type, listener, options);
    }
    return this;
  }

  on<K extends keyof HTMLElementEventMap>(type: K, listener: (this: HTMLElement, ev: HTMLElementEventMap[K]) => any): this;
  on<K extends keyof HTMLElementEventMap, De extends Element = HTMLElement>(
    type: K, selector: string, handler: DelegatedHandler<HTMLElementEventMap[K], De>
  ): this;
  on(type: string, listener: EventListener): this;
  on<De extends Element = HTMLElement>(type: string, selector: string, handler: DelegatedHandler<Event, De>): this;
  on(type: string, selectorOrListener: string | EventListener, handler?: DelegatedHandler<Event, any>): this {
    if (typeof selectorOrListener !== 'string') {
      this.addEventListener(type, selectorOrListener);
    } else if (this.element()) {
      if (typeof this.onHandlers[type] === 'undefined') {
        this.onHandlers[type] = [];
        this.addEventListener(type, event => this.handleOnEvent(type, event));
      }
      this.onHandlers[type].push({ selector: selectorOrListener, handler: handler! });
    }
    return this;
  }

  querySelector<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null;
  querySelector<K extends keyof SVGElementTagNameMap>(selectors: K): SVGElementTagNameMap[K] | null;
  querySelector<T extends Element = Element>(selectors: string): T | null;
  querySelector(selectors: string): Element | null {
    return this.element()?.querySelector(selectors) ?? null;
  }

  querySelectorAll<K extends keyof HTMLElementTagNameMap>(selectors: K): NodeListOf<HTMLElementTagNameMap[K]>;
  querySelectorAll<T extends Element = Element>(selectors: string): NodeListOf<T>;
  querySelectorAll(selectors: string): NodeListOf<Element> {
    // noinspection CssInvalidHtmlTagReference
    return this.element()?.querySelectorAll(selectors) ?? document.querySelectorAll('nothing-matches-this');
  }

  setAttribute(...args: Parameters<HTMLElement['setAttribute']>): this {
    this.element()?.setAttribute(...args);
    return this;
  }

  removeAttribute(...names: [ ...Parameters<HTMLElement['removeAttribute']>, ...string[] ]): this {
    const element = this.element();
    if (element) {
      names.forEach(name => element.removeAttribute(name));
    }
    return this;
  }

  setStyle(props: Partial<CSSStyleDeclaration>) {
    const element = this.element();
    if (element) {
      Object.assign(element.style, props)
    }
    return this;
  }

  isVisible() {
    const element = this.element()
    return element && (
      element.offsetWidth > 0 && element.offsetHeight > 0 && element.style.display !== "none" &&
      window.getComputedStyle(element).visibility !== "hidden"
    );
  }

  matches(selectors: string): boolean {
    const element = this.element();
    return element ? element.matches(selectors) : false;
  }

  click() {
    this.element()?.click();
  }

  connect(): this {
    this.resolve();
    return this;
  }

  /** Shared lookup + caching. Returns null if not found. */
  protected resolve(): E | null {
    this.elementResolved = true;
    if (this._element || !this._selector) return this._element;
    const found = (this.parent || document).querySelector(this._selector) as E | null;
    if (!found) return null;

    // Cache BEFORE running the hook, so re-entrant calls (children asking their parent for its element) return immediately.
    this._element = found;
    this.onResolved();
    return found;
  }

  /** Runs exactly once per resolved element. Override to resolve children, attach listeners, etc. */
  protected onResolved(): void {}

  protected onAddEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {}

  protected handleOnEvent(eventName: string, e: Event) {
    const root = this.element();
    if (!root) return;

    for (const cb of this.onHandlers[eventName]) {
      const el = (e.target as Element | null)?.closest(cb.selector);
      if (el && root.contains(el)) {
        cb.handler.call(el, e, el);
      }
    }
  }
}

export class ElementoClassList {
  constructor(private owner: BaseElemento<HTMLElement>) {}

  add(...tokens: string[]) {
    this.owner.element()?.classList.add(...tokens);
    return this;
  }
  remove(...tokens: string[]) {
    this.owner.element()?.classList.remove(...tokens);
    return this;
  }
  contains(token: string): boolean {
    return this.owner.element()?.classList.contains(token) ?? false;
  }
  toggle(token: string, force: boolean) {
    this.owner.element()?.classList.toggle(token, force);
    return this;
  }
}