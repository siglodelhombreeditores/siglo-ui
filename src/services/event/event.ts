export function eventTargetMatches<T = Element>(event: Event, selector: string, maxRecursion = 10): T|null {
  let targetElement = event.target as Element;
  let i = 0
  let maxRecursionReached = i >= maxRecursion
  while (!maxRecursionReached && targetElement && targetElement !== document.body) {
    if (targetElement.matches(selector)) {
      return targetElement as T
    }
    i++
    maxRecursionReached = i >= maxRecursion
    // Go up the DOM
    targetElement = targetElement.parentNode as Element;
  }
  return null
}

export function eventTargetClosest<T extends HTMLElement>(target: EventTarget|null, selector: string): T|null {
  return target instanceof Element ? target.closest<T>(selector) : null;
}

export function eventCurrentTargetMatches<T extends HTMLElement = HTMLElement>(
  event: Event,
  selector?: string
): T | null {
  return event.currentTarget instanceof HTMLElement && (!selector || event.currentTarget.matches(selector))
    ? event.currentTarget as T
    : null;
}