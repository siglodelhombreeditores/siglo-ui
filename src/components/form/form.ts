import { ProxyElemento } from "../elemento/proxy-elemento";
import { FormInput } from "./form-input";
import { loadingMain } from "../loading/loading-main";
import type { FormInputValues } from "../../types/form";

const decorateSelectors = {
  validation : '.js-form-validation',
  loading : '.js-form-loading',
}

export abstract class BaseForm extends ProxyElemento<HTMLFormElement> {

  public static InputClass: typeof FormInput = FormInput;

  protected inputs: FormInput[]|null = null;
  private submitListeners: Array<(e: SubmitEvent) => void> = [];
  private submitBinded: boolean = false;
  private submitDecorated: boolean = false;

  checkValidity() {
    const valid = this.element()?.checkValidity() ?? false;
    this.classList.add('was-validated');
    return valid;
  }

  onSubmit(listener: (e: SubmitEvent) => void): this {
    this.bindSubmit().submitListeners.push(listener);
    return this;
  }

  submit() {
    this.element()?.submit();
  }

  getInputs(): FormInput[] {
    if (this.inputs === null) {
      this.inputs = [];
      const element = this.element();
      if (element) {
        for (const el of Array.from(element)) {
          if (el instanceof HTMLInputElement) {
            this.inputs.push(new Form.InputClass(el))
          }
        }
      }
    }
    return this.inputs;
  }

  getInputValues(): FormInputValues {
    const inputValues: FormInputValues = {};
    this.querySelectorAll<HTMLInputElement>('input').forEach(input => {
      const name = input.getAttribute('name');
      if (name) {
        inputValues[name] = input.value;
      }
    })
    return inputValues;
  }

  setInputValues(inputValues: FormInputValues): this {
    this.querySelectorAll<HTMLInputElement>('input').forEach(input => {
      const name = input.getAttribute('name')
      if (name && typeof inputValues[name] !== 'undefined') {
        input.value = inputValues[name]
      }
    })
    return this;
  }

  getNamedInput(name: string): FormInput|null {
    for (const input of this.getInputs()) {
      if (input.name === name) {
        return input;
      }
    }
    return null;
  }

  namedItem<I extends HTMLElement = HTMLInputElement>(name: string): I | null {
    return this.element()?.elements.namedItem(name) as I | null;
  }

  getFormData(append?: Record<string, string|Blob>): FormData {
    const formData = new FormData(this.element() ?? undefined);
    if (append) {
      for (const key in append) {
        formData.append(key, append[key]);
      }
    }
    return formData;
  }

  clearInputs(): this {
    this.getInputs().forEach(input => input.clear());
    return this;
  }

  setInputsInvalidFeedback(invalidFeedbacks: Record<string, string|false|null>): this {
    this.getInputs().forEach(input => input.setInvalidFeedback(invalidFeedbacks[input.name] ?? false));
    return this;
  }

  decorateSubmission(): this {
    this.bindSubmit().submitDecorated = true;
    return this;
  }

  protected bindSubmit(): this {
    if (!this.submitBinded) {
      this.submitBinded = true;
      this.addEventListener('submit', e => this.submitHandler(e));
    }
    return this;
  }

  protected submitHandler(e: SubmitEvent) {
    for (const submitListener of this.submitListeners) {
      submitListener.call(this, e);
    }
    if (this.submitDecorated) {
      let valid: boolean|null = null;
      if (this.matches(decorateSelectors.validation)) {
        valid = this.checkValidity();
      }
      if (valid === false) {
        e.preventDefault();
        e.stopPropagation();
      } else if (this.matches(decorateSelectors.loading)) {
        loadingMain.show();
      }
    }
  }
}

export class Form extends BaseForm {
  // Narrower return type is allowed (covariant), and it never returns null
  override element(): HTMLFormElement {
    const element = this.resolve();
    if (!element) throw new Error(`element ${this._selector} not found`);
    return element;
  }

  override getNamedInput(name: string): FormInput {
    for (const input of this.getInputs()) {
      if (input.name === name) {
        return input;
      }
    }
    throw new Error(`Form input "${name}" not found`);
  }

  override namedItem<I extends HTMLElement = HTMLInputElement>(name: string): I;
  override namedItem<I extends HTMLElement = HTMLInputElement>(name: string): I | null;
  override namedItem<I extends HTMLElement = HTMLInputElement>(name: string): I {
    const element = super.namedItem<I>(name);
    if (!element) {
      throw new Error(`Form element "${name}" not found`);
    }
    return element;
  }
}

export class ProxyForm extends BaseForm {}