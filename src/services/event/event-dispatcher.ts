export class EventDispatcher<T = (...args: any[]) => any> {
  private readonly events: {[eventName: string]: Array<T>}
  private readonly owner: any;
  private eventAddedListeners: {[eventName: string]: Array<() => void>} = {}

  constructor(owner: any = null) {
    this.events = {};
    this.owner = owner
  }

  get(eventName: string): T[] {
    return this.events[eventName] ?? [];
  }

  getEventNamesRegistered(): string[] {
    return Object.keys(this.events);
  }

  has(eventName: string): boolean {
    return typeof this.events[eventName] !== 'undefined'
  }

  add(eventName: string|string[], listenerCallback: T): this {
    for (const event of Array.isArray(eventName) ? eventName : [eventName]) {
      if (!this.events[event]) {
        this.events[event] = [];
        this.eventAddedListeners[event]?.forEach(callback => callback());
      }
      this.events[event].push(listenerCallback);
    }
    return this
  }

  dispatch(eventName: string, ...args: any[]) {
    this.get(eventName).forEach(listener => (listener as (...args: any[]) => any).apply(this.owner, args))
  }
  dispatchOwner(owner: any, eventName: string, ...args: any[]) {
    this.get(eventName).forEach(listener => (listener as (...args: any[]) => any).apply(owner, args))
  }

  dispatchAdded(eventName: string, ...args: any[]) {
    if (this.has(eventName)) {
      this.dispatch(eventName, ...args);
    }
  }

  onEventAdded(eventName: string, listener: () => void): this {
    if (!this.eventAddedListeners[eventName]) {
      this.eventAddedListeners[eventName] = [];
    }
    this.eventAddedListeners[eventName].push(listener);
    return this;
  }

  onEventsAdded(listeners: Record<string, () => void>): this {
    Object.keys(listeners).forEach(eventName => this.onEventAdded(eventName, listeners[eventName]))
    return this;
  }
}