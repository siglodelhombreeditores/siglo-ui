export function buildSvgIcon(cls: string, points: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.classList.add(cls);
  span.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    `<polyline points="${points}"></polyline>` +
    '</svg>';
  return span;
}

export function datify(values: { [k: string]: any }): string {
  return Object.keys(values).reduce((html, key) => html + `${html ? ' ' : ''}data-${key}="${values[key]}"`, '')
}

export function elementAppendChild(element: HTMLElement, child: string|HTMLElement) {
  if (typeof child === 'string') {
    stringToNodeArray(child).forEach(childElement => element.appendChild(childElement));
  } else {
    element.appendChild(child);
  }
}

export function elementFromString<T extends HTMLElement | null = HTMLElement | null>(string: string): T {
  const tpl = document.createElement('template');
  tpl.innerHTML = string.trim();
  return tpl.content.firstElementChild as T;
}

export function elementInsideOf(child: Node | null, ...parents: (Node | null)[]): boolean {
  return !!child && parents.some(parent => parent?.contains(child));
}

export const elementIsVisible = (element: HTMLElement): boolean =>
  element.offsetWidth > 0 || element.offsetHeight > 0 || element.getClientRects().length > 0;

export function getSiblingsNext<T extends Element>(elem: T | null, selector?: string): T[] {
  const siblings: T[] = [];
  if (!elem) return siblings;

  let next = elem.nextElementSibling as T | null;
  while (next) {
    if (!selector || next.matches(selector)) {
      siblings.push(next);
    }
    next = next.nextElementSibling as T | null;
  }

  return siblings;
}

export function getSiblingsPrevious<T extends Element>(elem: T | null): T[] {
  const siblings: T[] = [];
  if (!elem) return siblings;

  let prev = elem.previousElementSibling as T | null;
  while (prev) {
    siblings.unshift(prev); // keep in document order
    prev = prev.previousElementSibling as T | null;
  }

  return siblings;
}

export function htmlClasses(...args: (string | { [key: string]: boolean })[]): string {
  const activeClasses: string[] = [];

  for (const arg of args) {
    if (typeof arg === 'string') {
      activeClasses.push(arg);
    } else if (typeof arg === 'object' && arg !== null) {
      for (const className in arg) {
        if (arg.hasOwnProperty(className) && arg[className]) {
          activeClasses.push(className);
        }
      }
    }
  }

  return [...new Set(activeClasses)].join(' '); // Use Set to avoid duplicates and then join
}

export function loadScript(src: string, async = true, type = "text/javascript") {
  return new Promise((resolve, reject) => {
    try {
      const scriptEle = document.createElement("script");
      scriptEle.type = type;
      scriptEle.async = async;
      scriptEle.src = src;

      scriptEle.addEventListener("load", (ev) => {
        resolve({ status: true });
      });

      scriptEle.addEventListener("error", (ev) => {
        reject({
          status: false,
          message: `Failed to load the script ${src}`
        });
      });

      document.body.appendChild(scriptEle);
    } catch (error) {
      reject(error);
    }
  });
}


/**
 * tomado de https://stackoverflow.com/a/35997272
 */
export function replaceElementWith(ele: HTMLElement, outerHTML: string): HTMLElement|null {
  //indicate that parentElement has been taken as reference
  let isParent = false;
  // if element that's going to be changed has previousElementSibling, take it as reference. If not, the parentElement will be the reference.
  let refEle = ele.previousElementSibling
  if (!refEle) {
    refEle = ele.parentElement;
    if (!refEle) {
      return null;
    }
    isParent = true;
  }
  //change the outerHTML
  ele.outerHTML = outerHTML;
  //return the correct reference
  return (isParent ? refEle.firstElementChild : refEle.nextElementSibling) as HTMLElement;
}

export function replaceSelectorWith(selector: string, contents: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (element) {
    element.outerHTML = contents;
  }
}

export function requery<T extends HTMLElement>(selector: string|T, parent?: HTMLElement): T {
  const parentElement = parent ?? document;
  const element = typeof selector === 'string' ? (parentElement.querySelector(selector) as T | null) : selector;
  if (!element) {
    throw new Error(`element ${selector} not found`);
  }
  return element;
}

export function stringToNode(string: string) {
  const tmpElement = document.createElement('div');
  tmpElement.innerHTML = string;
  return tmpElement
}

export const stringToNodeArray = (string: string): HTMLElement[] => [].slice.call(stringToNode(string).children)