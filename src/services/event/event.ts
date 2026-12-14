export function eventTargetClosest<T extends HTMLElement>(target: EventTarget|null, selector: string): T|null {
  return target instanceof Element ? target.closest<T>(selector) : null;
}

export function eventTargetMatches<T extends HTMLElement = HTMLElement>(target: EventTarget|null, selector?: string): T | null {
  return target instanceof HTMLElement && (!selector || target.matches(selector))
    ? target as T
    : null;
}