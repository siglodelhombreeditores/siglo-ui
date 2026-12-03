import type { FormDataItem } from "../types/form";

export function appendInput(form: HTMLFormElement, type: string, name: string, value: string) {
  const input = document.createElement('input');
  input.type = type;
  input.name = name;
  input.value = value;

  form.appendChild(input);
}

export function checkValidity(formElement: HTMLFormElement) {
  const valid = formElement.checkValidity();
  formElement.classList.add('was-validated');
  return valid;
}

export function getSelectOptions(select: HTMLSelectElement): {value: string, label: string}[] {
  return Array.from(select.options, option => ({
    value: option.value,
    label: option.textContent ? option.textContent.trim() : ''
  }));
}

export const normalizeForm = <T = {[k: string]: any}>(form: HTMLFormElement, filter?: string[], defaults?: {[k: string]: any}): T => {
  const formData = new FormData(form);
  const normalizedData: {[k: string]: any} = {};

  for (const [key, value] of formData.entries()) {
    if (!filter || filter.includes(key)) {
      normalizedData[key] = value;
    }
  }
  if (defaults) {
    for (const defaultKey in defaults) {
      if (typeof normalizedData[defaultKey] === 'undefined') {
        normalizedData[defaultKey] = defaults[defaultKey];
      }
    }
  }

  return normalizedData as T;
};

export const normalizeFormArray = (form: HTMLFormElement): FormDataItem[] => {
  const formData = new FormData(form);
  const normalizedData: Array<{name: string, value: any}> = [];

  for (const [name, value] of formData.entries()) {
    normalizedData.push({name, value});
  }

  return normalizedData;
};

export const replaceFormInputValue = (form: HTMLFormElement|null|undefined, name: string, value: any) => {
  const input = form ? form[name] as HTMLInputElement : null;
  if (input) {
    input.value = value;
  }
}

export const serializeForm = (form: HTMLFormElement): string => {
  const formData = new FormData(form);
  let serializedData = '';
  for (const [key, value] of formData.entries()) {
    serializedData += (serializedData ? '&' : '') + key + '=' + value;
  }

  return serializedData;
}