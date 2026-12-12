import type { BaseForm } from "../components/form/form";

export type ComboboxOption = { value: string; label: string };

export type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export type FormConstructor<T extends BaseForm> = new (element: HTMLFormElement, parent?: HTMLElement) => T;
export type FormConstructorWithParent<T extends BaseForm> = new (
  element: HTMLFormElement,
  parent: HTMLElement
) => T;

export type FormDataItem = { name: string, value: any };
export type FormInputValues = Record<string, string>;