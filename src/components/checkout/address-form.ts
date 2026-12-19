import { addressSelectors } from "../../services/config/address";
import { AddressForm } from "../form/address-form";
import { formManager } from "../form/form-manager";

export class CheckoutAddressForm extends AddressForm {

  static init(containerSelector = addressSelectors.container, formSelector = addressSelectors.form) {
    const container = document.querySelector<HTMLElement>(containerSelector)
    if (container) {
      const form = container.closest<HTMLFormElement>(formSelector);
      if (form) {
        formManager.createForm(form, container, CheckoutAddressForm);
      }
    }
  }

  get saveAddress() {
    return this.element()?.querySelector<HTMLInputElement>('input[name="saveAddress"]')?.value
  }

  async post(data: { [k: string]: any }) {
    data.saveAddress = this.saveAddress
    return super.post(data)
  }
}