export const visiblePassword = (selector = '.js-visible-password') => {
  document.querySelectorAll<HTMLInputElement>(selector).forEach(input => {
    const button = getInputButton(input);


    button?.addEventListener('click', () => {
      const newType = input.getAttribute('type') === 'text' ? 'password' : 'text';
      input.setAttribute('type', newType);

      const buttonLabel = button.firstElementChild;
      if (buttonLabel?.classList.contains('material-icons')) {
        buttonLabel.innerHTML = newType === 'text' ? 'visibility_off' : 'visibility';
      } else if (buttonLabel) {
        buttonLabel.innerHTML = newType === 'text' ? 'OCULTAR' : 'VER';
      }
    });
  });
};

function getInputButton(input: HTMLInputElement): HTMLButtonElement|null {
  let button = input.nextElementSibling;
  //separata, input dentro de fieldset y button es nextSibling de fieldset
  if (!button) {
    button = input.parentElement ? input.parentElement.nextElementSibling : null;
  }
  return button as HTMLButtonElement|null;
}
