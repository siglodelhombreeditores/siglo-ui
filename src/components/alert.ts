import Alert from 'bootstrap/js/dist/alert'
import { getAlertConfig } from "../services/config/alert";
import type { AlertInstance, AlertOptions } from "../types/alert";

class Notifications {
  private _element: Element|undefined|null

  constructor(
    private selector: string
  ) {}

  get element() : Element|null {
    if (this._element === undefined) {
      this._element = document.querySelector(this.selector);
    }
    return this._element;
  }

  clear() {
    if (this.element) {
      this.element.innerHTML = '';
    }
    return this
  }

  useAlert(message: string|string[], options?: AlertOptions) {
    message = message instanceof Array ? message.join(' ') : message;
    return useAlert(message, {selector: this.selector, ...getAlertConfig().defaultOptions, ...options})
  }

  has() {
    return !!this.element?.children.length
  }
}

let notifications: Notifications|null = null;
export const getNotifications = () =>
  notifications ? notifications : (notifications = new Notifications(getAlertConfig().selectors.selector))

export function useAlert (message: string, options?: AlertOptions): AlertInstance {
  let alertObject: AlertInstance = {
    // An instance of Bootstrap's Alert, will be used to show, hide and dispose the alert
    instance: null,
    // In case someone wants to access the alert's element afterwhile
    element: null,
    // Reveals the element’s alert
    show: () => false,
    // Hides the element’s alert
    hide: () => false,
    // Hides the element’s alert, element will remain on the DOM but alert won’t show anymore
    dispose: () => false,
    // Gets or sets the HTML markup contained within the alert's header
    title: () => false,
    // Gets or sets the HTML markup contained within the alert's body
    message: () => false,
    // Removes the alert's element from the DOM and alert won’t show anymore
    remove: () => false,
  };

  const alertElement = cloneAlertElement(options);

  if (alertElement) {
    const alertElementHeader = insertAlertTitle(alertElement, options?.title);
    const alertElementBody = insertAlertMessage(alertElement, message);

    const alertInstance = new Alert(alertElement);
    alertObject = {
      instance: alertInstance,
      element: alertElement,
      show: () => {
        if (alertElement.isConnected) {
          alertElement.classList.add('show');
          return true;
        }
        return false;
      },
      hide: () => {
        if (alertElement.isConnected) {
          alertElement.classList.remove('show');
          return true;
        }
        return false;
      },
      dispose: () => {
        if (alertElement.isConnected) {
          alertInstance.dispose();
          return true;
        }
        return false;
      },
      title: (markup?: string) => {
        if (alertElementHeader?.isConnected) {
          if (markup) {
            alertElementHeader.innerHTML = markup;
          }
          return alertElementHeader.innerHTML;
        }
        return false;
      },
      message: (markup?: string) => {
        if (alertElementBody?.isConnected) {
          if (markup) {
            alertElementBody.innerHTML = markup;
          }
          return alertElementBody.innerHTML;
        }
        return false;
      },
      remove: () => {
        if (alertElement.isConnected) {
          alertElement.remove();
          return true;
        }
        return false;
      },
    };
  }

  return alertObject;
}

const cloneAlertElement = (options?: AlertOptions): HTMLElement | null => {

  const { codePoint, defaultOptions, selectors, template, theme } = getAlertConfig();

  const alertOptions = {...defaultOptions, ...options};
  // If selector sent then append alert inside it
  // Otherwise use the notifications container
  const selector = alertOptions.selector ?? selectors.selector;
  const alertSelectorElement = document.querySelector<HTMLElement>(selector);

  if (alertSelectorElement) {
    const dummyElement = document.createElement('div');
    dummyElement.innerHTML = template;
    const alertElement = dummyElement.querySelector<HTMLElement>(selectors.alert);

    if (alertElement) {
      // Style the alert based on corresponding type
      alertElement.classList.add(theme[alertOptions.type]);

      // The icon will be displayed only when alert hasn't title
      const alertElementIcon = alertElement.querySelector<HTMLElement>(selectors.icon);

      if (alertElementIcon) {
        if (alertOptions.title === undefined && alertOptions.icon !== false) {
          // If custom icon sent then use it
          // otherwise use the corresponding icon based on the type
          const codepoint = (alertOptions.icon)
            ? alertOptions.icon
            : codePoint[alertOptions.type];

          alertElementIcon.innerHTML = `&#x${codepoint};`;
        } else {
          alertElement.classList.add('flex-wrap');
          alertElementIcon.classList.add('d-none');
        }
      }

      // By default alert has close button
      if (alertOptions.dismissible === false) {
        const alertElementCloseBtn = alertElement.querySelector<HTMLElement>(selectors.close);
        alertElementCloseBtn?.classList.add('d-none');
      }

      // The custom class list will be added to the alert element
      if (alertOptions.classlist) {
        alertOptions.classlist.split(' ').forEach((value) => {
          if (value) {
            alertElement.classList.add(value);
          }
        });
      }

      alertSelectorElement.appendChild(alertElement);
    }

    return alertElement;
  }

  // The notifications container is not exists in the DOM and the selector not sent as parameter
  console.error('The selector for alert is not valid: %c%o', 'color: white', selector);

  return null;
};

const insertAlertTitle = (alertElement: HTMLElement, title?: string): HTMLElement | null => {
  if (title) {
    const { selectors} = getAlertConfig();
    const alertHeader = alertElement.querySelector<HTMLElement>(selectors.heading);

    if (alertHeader) {
      alertHeader.innerHTML = title;
      alertHeader.classList.remove('d-none');

      return alertHeader;
    }
  }

  return null;
};

const insertAlertMessage = (alertElement: HTMLElement, message: string): HTMLElement | null => {
  const { selectors} = getAlertConfig();
  const alertBody = alertElement.querySelector<HTMLElement>(selectors.body);

  if (alertBody) {
    alertBody.innerHTML = message;
  }

  return alertBody;
};
