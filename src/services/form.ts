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