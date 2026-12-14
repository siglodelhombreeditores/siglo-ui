import { getCheckoutSelectors } from "../config/checkout";
import { elementIsVisible } from "../element/element";
import { getRequestParameter } from "../window";

export function checkoutAddresses() {
  document.querySelectorAll<HTMLInputElement>(getCheckoutSelectors().addressRadios).forEach(function(radio) {
    radio.addEventListener('click', addressSelectorRadioClickHandler);
  });

  switchConfirmAddressesButtonState(visibleAddressError().length === 0);
}

function addressSelectorRadioClickHandler(e: MouseEvent) {
  const selectors = getCheckoutSelectors();
  document.querySelectorAll(selectors.addressItem).forEach(item =>
    item.classList.remove('selected')
  );
  document.querySelectorAll(selectors.addressItemChecked).forEach(checkedItem =>
    checkedItem.classList.add('selected')
  );

  const radio = e.currentTarget as HTMLInputElement;
  const addressError = document.querySelector(selectors.addressError);
  const addressType = radio.name.split('_').pop();
  const notValidAddresses = (document.querySelector(selectors.addressNotValid) as HTMLInputElement)?.value;
  const addressAlertError = document.querySelector(`${selectors.addressError}[name=alert-${addressType}]`) as HTMLElement;
  // const idFailureAddress = addressError ? addressError.id.split('-').pop() : undefined;
  // switchEditAddressButtonColor(false, idFailureAddress, addressType);
  const editAddress = getRequestParameter('editAddress');
  if (notValidAddresses !== '' && editAddress === null) {
    if (notValidAddresses.split(',').indexOf(radio.value) >= 0) {
      if (addressAlertError) {
        addressAlertError.style.display = 'block';
      }
      // switchEditAddressButtonColor(true, radio.value, addressType);
      if (addressError) {
        addressError.id = `id-failure-address-${radio.value}`;
      }
    } else if (addressAlertError) {
      addressAlertError.style.display = 'none';
    }
  } else if (addressAlertError) {
    addressAlertError.style.display = 'none';
  }

  switchConfirmAddressesButtonState(visibleAddressError().length === 0);
}

/**
 * basedon themes/_core/js/checkout-address.js Enable/disable the continue address button
 */
const switchConfirmAddressesButtonState = (enable: boolean) => {
  const button = document.querySelector('button[name=confirm-addresses]') as HTMLButtonElement;
  if (button) {
    button.disabled = !enable;
  }
}


const visibleAddressError = () => Array.from(
  document.querySelectorAll<HTMLElement>(getCheckoutSelectors().addressError)).filter(e => elementIsVisible(e)
)

/**
 * basedon themes/_core/js/checkout-address.js Change the color of the edit button for the wrong address
 */
const switchEditAddressButtonColor = (enabled: boolean, id?: number|string, type?: string) => {
  const addressBtn = document.querySelector(`#id-address-${type}-address-${id} a.edit-address`);
  const addresses = document.querySelectorAll(`#${type}-addresses a.edit-address`);
  const classToggle = ['text-info', 'address-item-invalid'];

  addresses.forEach(element => classToggle.forEach(className => element.classList.toggle(className, enabled)))
  if (addressBtn) {
    classToggle.forEach(className => addressBtn.classList.toggle(className, enabled));
  }
};