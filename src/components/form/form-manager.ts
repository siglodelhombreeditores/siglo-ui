import { Form, type BaseForm } from "./form";
import { formDecorateSelectors } from "../../services/config/form";
import type { FormConstructor, FormConstructorWithParent } from "../../types/form";

class FormManager {
  // Registry: one Form instance per HTMLFormElement
  private instances = new WeakMap<HTMLFormElement, BaseForm>();

  /** Get (or create) the singleton Form for a given form element. */
  createForm(element: HTMLFormElement, parent?: HTMLElement): Form;
  createForm<T extends BaseForm>(element: HTMLFormElement, formClass: FormConstructor<T>): T;
  createForm<T extends BaseForm>(element: HTMLFormElement, parent: HTMLElement, formClass: FormConstructorWithParent<T>): T;
  createForm<T extends BaseForm>(
    element: HTMLFormElement, second?: HTMLElement | FormConstructorWithParent<T>, third?: HTMLElement | FormConstructorWithParent<T>
  ): BaseForm {
    let instance = this.instances.get(element);
    if (!instance) {
      let parent: HTMLElement | undefined;
      let formClass: FormConstructorWithParent<BaseForm> | undefined;
      for (const arg of [second, third]) {
        if (typeof arg === "function") {
          formClass = arg;
        } else if (arg instanceof HTMLElement) {
          parent = arg;
        }
      }
      const FormClass = formClass ?? Form;
      instance = new FormClass(element, parent!);
      this.instances.set(element, instance);
    }
    return instance;
  }


  decorateForms() {
    const formsDecorateSelector = Object.values(formDecorateSelectors).join(', ');
    for (const form of document.querySelectorAll<HTMLFormElement>(formsDecorateSelector)) {
      this.decorateForm(form);
    }
  }

  decorateForm(form: HTMLFormElement) {
    this.createForm(form).decorateSubmission();
  }
}

export const formManager = new FormManager();