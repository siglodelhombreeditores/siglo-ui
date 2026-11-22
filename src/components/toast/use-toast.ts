import Toast from 'bootstrap/js/dist/toast';
import { getToastConfig } from "../../services/config/toast";
import type { ToastInstance, ToastOptions } from "../../types/toast";
import '../../../styles/components/bootstrap/toast.scss';

export function useToast(message: string, options?: ToastOptions): ToastInstance {
  const { defaultOptions, selectors } = getToastConfig();
  let toastInstance: Toast|null = null;
  const toastElement = getToastElement(options?.template);
  const toastElementBody = toastElement ? toastElement.querySelector<HTMLElement>(selectors.body) : null;
  if (toastElement && toastElementBody) {
    toastElementBody.innerHTML = message;

    const clonedOptions = {...defaultOptions, ...options};
    addToastClassList(toastElement, clonedOptions);

    if (clonedOptions.autohide === false) {
      setCloseButtonVisible(toastElement);
    }

    toastInstance = new Toast(toastElement, {autohide: clonedOptions.autohide, delay: clonedOptions.delay});
  }

  return {
    instance: toastInstance,
    element: toastElement,
    content: toastElementBody,
    show: () => {
      if (toastInstance && toastElement?.isConnected) {
        toastInstance.show();
        return true;
      }
      return false;
    },
    hide: () => {
      if (toastInstance && toastElement?.isConnected) {
        toastInstance.hide();
        return true;
      }
      return false;
    },
    dispose: () => {
      if (toastInstance && toastElement?.isConnected) {
        toastInstance.dispose();
        return true;
      }
      return false;
    },
    message: (markup?: string) => {
      if (toastInstance && toastElementBody && toastElement?.isConnected) {
        if (markup) {
          toastElementBody.innerHTML = markup;
        }
        return toastElementBody.innerHTML;
      }
      return false;
    },
    remove: () => {
      if (toastInstance && toastElement?.isConnected) {
        toastElement.remove();
        return true;
      }
      return false;
    },
  };
}


const getToastElement = (template?: string): HTMLElement | null => {
  const toastContainer = document.querySelector<HTMLElement>(getToastConfig().selectors.container);
  if (toastContainer) {
    // If override template is set, append to the container, otherwise, try to clone toast template
    return (template === undefined)
      ? cloneToastTemplate(toastContainer)
      : appendToastTemplate(toastContainer, template);
  }

  return useFallbackToastContainer(template);
};

// We need to use a template, in order to generate the toast markup on the fly
const cloneToastTemplate = (toastContainer: HTMLElement, fallback = true): HTMLElement | null => {
  const toastSelectors = getToastConfig().selectors;
  const toastTemplate = toastContainer.querySelector<HTMLTemplateElement>(toastSelectors.template);
  const toastClone = toastTemplate?.content.cloneNode(true) as DocumentFragment;
  const toastElement = toastClone?.querySelector<HTMLElement>(toastSelectors.toast);
  const toastBody = toastElement?.querySelector<HTMLElement>(toastSelectors.body);

  if (toastElement && toastBody) {
    toastContainer.appendChild(toastElement);

    return toastElement;
  }

  if (fallback) {
    // In case the template doesn't exist on the page, rely on the JS fallback
    const fallbackContainer = getFallbackContainer();

    if (fallbackContainer) {
      toastContainer.innerHTML = fallbackContainer.innerHTML;

      return cloneToastTemplate(toastContainer, false);
    }
  }

  return null;
};

// We can append override toast template to the container without cloning
const appendToastTemplate = (toastContainer: HTMLElement, template: string): HTMLElement | null => {
  const toastSelectors = getToastConfig().selectors;
  const dummyElement = document.createElement('div');
  dummyElement.innerHTML = template;
  const toastElement = dummyElement?.querySelector<HTMLElement>(toastSelectors.toast);
  const toastBody = toastElement?.querySelector<HTMLElement>(toastSelectors.body);

  if (toastElement && toastBody) {
    toastContainer.appendChild(toastElement);

    return toastElement;
  }

  return null;
};

const useFallbackToastContainer = (template?: string): HTMLElement | null => {
  const body = document.querySelector<HTMLBodyElement>('body');
  const fallbackContainer = getFallbackContainer();

  if (body && fallbackContainer) {
    // If override template is set, append to the fallback container
    // Otherwise, try to clone fallback toast template
    const toastElement = (template === undefined)
      ? cloneToastTemplate(fallbackContainer, false)
      : appendToastTemplate(fallbackContainer, template);

    if (toastElement) {
      fallbackContainer.appendChild(toastElement);
      body.appendChild(fallbackContainer);

      return toastElement;
    }
  }

  return null;
};

// Depending on the toast type, we need different classes (success, warning, error...)
const addToastClassList = (toastElement: HTMLElement, options: ToastOptions): void => {
  let bsClassList: string = getToastConfig().theme[options.type];
  const customClassList = options.classlist;

  if (customClassList) {
    bsClassList = bsClassList.concat(' ', customClassList.trim());
  }

  bsClassList.split(' ').forEach((value) => {
    if (value) {
      toastElement.classList.add(value);
    }
  });
};

const setCloseButtonVisible = (toastElement: HTMLElement): void => {
  const toastSelectors = getToastConfig().selectors;
  const closeButton = toastElement.querySelector<HTMLButtonElement>(toastSelectors.close);

  if (closeButton) {
    let toastColor = toastElement.classList.toString().match(/text-\w+/)?.toString();

    if (toastColor) {
      toastColor = toastColor.substring(toastColor.indexOf('-') + 1);

      if (toastColor === 'white' || toastColor === 'light') {
        closeButton.classList.add('btn-close-white');
      }
    }

    closeButton.classList.remove('d-none');
  }
};

const getFallbackContainer = (): HTMLElement | null => {
  const { fallback, selectors } = getToastConfig();
  const dummyElement = document.createElement('div');
  dummyElement.innerHTML = fallback;
  return dummyElement.querySelector<HTMLElement>(selectors.container);
};